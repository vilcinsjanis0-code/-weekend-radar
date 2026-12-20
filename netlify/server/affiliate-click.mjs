import {and, eq, gt, inArray, isNull, lte, or, sql} from 'drizzle-orm';
import {catalogTargets, clickEvents, offerPlacements, offers, partners} from '../../db/schema.ts';

export const affiliateClickPath = '/api/affiliate/click/';

const placementIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const urlCharacters = /^[A-Za-z0-9._~:/?#\[\]@!$&'()*+,;=%-]+$/;
const httpsAuthority = /^https:\/\/([a-z0-9.-]+)(?::443)?(?=[/?#]|$)/i;
const hostnameLabel = /^[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?$/;
const purposeHeaders = ['sec-purpose', 'purpose', 'x-purpose', 'x-moz'];
const knownBot = /bot\b|crawler|spider|slurp|facebookexternalhit|headless|preview|curl\/|wget\//i;
const clickLimit = 60;

function approvedDestination(targetUrl, allowedHosts) {
  if (!urlCharacters.test(targetUrl) || /%(?![0-9a-f]{2})|%(?:[01][0-9a-f]|5c|7f)/i.test(targetUrl)) return null;
  const rawHostname = httpsAuthority.exec(targetUrl)?.[1].toLowerCase();
  if (!rawHostname || rawHostname.length > 253 || /^[0-9.]+$/.test(rawHostname)) return null;
  const labels = rawHostname.split('.');
  if (labels.length < 2 || !labels.every(label => hostnameLabel.test(label))) return null;

  const destination = URL.parse(targetUrl);
  if (!destination || destination.protocol !== 'https:' || destination.hostname !== rawHostname ||
      destination.username || destination.password || destination.port || !allowedHosts.includes(destination.hostname)) return null;
  return targetUrl;
}

function shouldRecordClick(request) {
  return request.method === 'GET' && !knownBot.test(request.headers.get('user-agent') ?? '') &&
    !purposeHeaders.some(header => /\b(?:prefetch|prerender|preview)\b/i.test(request.headers.get(header) ?? ''));
}

async function resolvePlacement(db, placementId) {
  const time = sql`statement_timestamp()`;
  const [placement] = await db.select({targetUrl: offers.targetUrl, allowedHosts: partners.allowedHosts})
    .from(offerPlacements)
    .innerJoin(offers, eq(offerPlacements.offerId, offers.id))
    .innerJoin(partners, eq(offers.partnerId, partners.id))
    .innerJoin(catalogTargets, and(eq(offerPlacements.catalogKind, catalogTargets.kind), eq(offerPlacements.catalogId, catalogTargets.catalogId)))
    .where(and(
      eq(offerPlacements.id, placementId),
      eq(offerPlacements.active, true), eq(offers.active, true), eq(partners.active, true), eq(catalogTargets.active, true),
      inArray(offers.category, ['stay', 'activity', 'transport']), inArray(offers.source, ['manual', 'api']),
      or(isNull(offers.validFrom), lte(offers.validFrom, time)),
      or(isNull(offers.validTo), gt(offers.validTo, time))
    ));
  return placement;
}

async function recordClick(db, placementId) {
  await db.transaction(async transaction => {
    await transaction.execute(sql`SET LOCAL statement_timeout = '2s'`);
    const [placement] = await transaction.select({id: offerPlacements.id}).from(offerPlacements)
      .where(eq(offerPlacements.id, placementId)).for('update');
    if (!placement) return;

    await transaction.execute(sql`
      INSERT INTO ${clickEvents} (placement_id, clicked_at)
      SELECT ${placementId}::uuid, statement_timestamp()
      WHERE NOT EXISTS (
        SELECT 1 FROM ${clickEvents}
        WHERE ${clickEvents.placementId} = ${placementId}
          AND ${clickEvents.clickedAt} > statement_timestamp() - interval '1 minute'
        LIMIT 1 OFFSET ${clickLimit - 1}
      )
    `);
  }, {isolationLevel: 'read committed'});
}

export async function handleAffiliateClick(request, placementId, database) {
  const headers = {'Cache-Control': 'private, no-store', 'Referrer-Policy': 'no-referrer'};
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, {status: 405, headers: {...headers, Allow: 'GET, HEAD'}});
  }
  if (!placementIdPattern.test(placementId)) return new Response(null, {status: 404, headers});

  let db;
  let placement;
  try {
    db = database();
    placement = await resolvePlacement(db, placementId);
  } catch {
    return new Response(null, {status: 503, headers});
  }

  const destination = placement && approvedDestination(placement.targetUrl, placement.allowedHosts);
  if (!destination) return new Response(null, {status: 404, headers});
  if (shouldRecordClick(request)) {
    try {
      await recordClick(db, placementId);
    } catch {
      console.warn('Affiliate click recording failed');
    }
  }

  return new Response(null, {status: 302, headers: {...headers, Location: destination}});
}
