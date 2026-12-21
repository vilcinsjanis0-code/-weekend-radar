import {randomUUID} from 'node:crypto';
import {getDatabase} from '@netlify/database';
import {and, eq, gt, inArray, isNull, lte, or, sql} from 'drizzle-orm';
import {drizzle} from 'drizzle-orm/netlify-db';
import {catalogTargets, favorites, offerPlacements, offers, partners} from '../../db/schema.ts';
import {trips} from '../../public/destinations.mjs';
import {localActivities} from '../../public/local-activities.mjs';
import {affiliateClickPath, handleAffiliateClick} from './affiliate-click.mjs';

export const config = {path: [
  '/api/favorites',
  '/api/affiliate/click/:placementId',
  '/api/affiliate/offers/city_escape_destination/:catalogId'
]};
const [favoritesPath] = config.path;
const affiliateOffersPath = '/api/affiliate/offers/city_escape_destination/';

const allowedIds = new Set([...trips, ...localActivities].map(listing => listing.id));
const cookieName = 'weekend_radar_visitor';
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
let db;

function database() {
  return db ??= drizzle({client: getDatabase()});
}

function respond(data, status = 200, headers = {}) {
  return Response.json(data, {status, headers: {'Cache-Control': 'private, no-store', ...headers}});
}

export default function handleRequest(request) {
  const pathname = new URL(request.url).pathname;
  if (pathname === favoritesPath) return handleFavorites(request);
  if (pathname.startsWith(affiliateClickPath)) {
    return handleAffiliateClick(request, pathname.slice(affiliateClickPath.length), database);
  }
  if (pathname.startsWith(affiliateOffersPath)) {
    const catalogId = pathname.slice(affiliateOffersPath.length);
    if (/^[a-z0-9-]+$/.test(catalogId)) return handleAffiliateOffers(request, catalogId);
  }
  return respond({error: 'Not found'}, 404);
}

async function handleAffiliateOffers(request, catalogId) {
  if (request.method !== 'GET') return respond({error: 'Method not allowed'}, 405, {Allow: 'GET'});

  try {
    const time = sql`statement_timestamp()`;
    const eligibleOffers = await database().select({
      placementId: offerPlacements.id,
      label: offers.label,
      category: offers.category,
      partnerName: partners.name
    }).from(offerPlacements)
      .innerJoin(offers, eq(offerPlacements.offerId, offers.id))
      .innerJoin(partners, eq(offers.partnerId, partners.id))
      .innerJoin(catalogTargets, and(
        eq(offerPlacements.catalogKind, catalogTargets.kind),
        eq(offerPlacements.catalogId, catalogTargets.catalogId)
      ))
      .where(and(
        eq(offerPlacements.catalogKind, 'city_escape_destination'), eq(offerPlacements.catalogId, catalogId),
        eq(catalogTargets.active, true), eq(offerPlacements.active, true),
        eq(offers.active, true), eq(partners.active, true),
        inArray(offers.category, ['stay', 'activity']),
        or(isNull(offers.validFrom), lte(offers.validFrom, time)),
        or(isNull(offers.validTo), gt(offers.validTo, time))
      ));
    return respond({offers: eligibleOffers});
  } catch {
    return respond({error: 'Affiliate offers are temporarily unavailable'}, 503);
  }
}

async function handleFavorites(request) {
  const cookie = request.headers.get('cookie')?.split(';').map(part => part.trim())
    .find(part => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
  const visitorId = uuidPattern.test(cookie || '') ? cookie : null;

  try {
    if (request.method === 'GET') {
      if (!visitorId) return respond({ids: []});
      const rows = await database().select({id: favorites.destinationId}).from(favorites)
        .where(eq(favorites.visitorId, visitorId));
      return respond({ids: rows.map(row => row.id)});
    }

    if (request.method !== 'PUT') return respond({error: 'Method not allowed'}, 405, {Allow: 'GET, PUT'});
    const fetchSite = request.headers.get('sec-fetch-site');
    if (fetchSite && fetchSite !== 'same-origin') return respond({error: 'Invalid origin'}, 403);
    if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return respond({error: 'Expected JSON'}, 415);
    }

    const {id, saved} = await request.json().catch(() => null) || {};
    if (!allowedIds.has(id) || typeof saved !== 'boolean') return respond({error: 'Invalid favorite'}, 400);

    if (saved) {
      const owner = visitorId || randomUUID();
      await database().insert(favorites).values({visitorId: owner, destinationId: id}).onConflictDoNothing();
      const attributes = 'Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=31536000';
      const headers = visitorId ? {} : {'Set-Cookie': `${cookieName}=${owner}; ${attributes}`};
      return respond({id, saved}, 200, headers);
    }

    if (visitorId) {
      await database().delete(favorites).where(and(eq(favorites.visitorId, visitorId), eq(favorites.destinationId, id)));
    }
    return respond({id, saved});
  } catch {
    return respond({error: 'Favorites are temporarily unavailable'}, 503);
  }
}
