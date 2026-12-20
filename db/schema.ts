import {sql} from 'drizzle-orm';
import {bigint, boolean, check, foreignKey, index, pgTable, primaryKey, text, timestamp, unique, uuid} from 'drizzle-orm/pg-core';

export const favorites = pgTable('favorites', {
  visitorId: uuid('visitor_id').notNull(),
  destinationId: text('destination_id').notNull()
}, table => [primaryKey({columns: [table.visitorId, table.destinationId]})]);

const hostnameLabel = '[a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?';
const hostname = `(${hostnameLabel}[.])+${hostnameLabel}`;
const approvedHostname = `"(?=[a-z0-9.-]{1,253}")(?![0-9.]+")${hostname}"`;
const approvedHostsPattern = sql.raw(`'^\\[${approvedHostname}(,${approvedHostname})*\\]$'`);
const authorityEnd = '(:|[/?#]|$)';
const outboundUrlPattern = sql.raw(`'^https://(?=[a-z0-9.-]{1,253}${authorityEnd})(?![0-9.]+${authorityEnd})${hostname}(:443)?([/?#]|$)'`);

export const partners = pgTable('partners', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: text('slug').notNull(),
  name: text('name').notNull(),
  allowedHosts: text('allowed_hosts').array().notNull(),
  active: boolean('active').default(false).notNull()
}, table => [
  unique('partners_slug_key').on(table.slug),
  check('partners_allowed_hosts_check', sql`cardinality(${table.allowedHosts}) > 0
    AND array_to_json(${table.allowedHosts})::text COLLATE "C" ~ ${approvedHostsPattern}`)
]);

export const offers = pgTable('offers', {
  id: uuid('id').defaultRandom().primaryKey(),
  partnerId: uuid('partner_id').notNull(),
  label: text('label').notNull(),
  targetUrl: text('target_url').notNull(),
  category: text('category').notNull(),
  source: text('source').notNull(),
  externalId: text('external_id'),
  validFrom: timestamp('valid_from', {withTimezone: true}),
  validTo: timestamp('valid_to', {withTimezone: true}),
  active: boolean('active').default(false).notNull()
}, table => [
  foreignKey({name: 'offers_partner_fk', columns: [table.partnerId], foreignColumns: [partners.id]}).onDelete('restrict').onUpdate('restrict'),
  index('offers_partner_id_idx').on(table.partnerId),
  check('offers_category_check', sql`${table.category} IN ('stay', 'activity', 'transport')`),
  check('offers_source_check', sql`${table.source} IN ('manual', 'api')`),
  check('offers_external_id_check', sql`${table.externalId} <> '' AND ${table.externalId} !~ '^[[:space:]]|[[:space:]]$|[[:cntrl:]]'`),
  check('offers_validity_check', sql`(${table.validFrom} IS NULL OR isfinite(${table.validFrom}))
    AND (${table.validTo} IS NULL OR isfinite(${table.validTo}))
    AND (${table.validFrom} IS NULL OR ${table.validTo} IS NULL OR ${table.validFrom} < ${table.validTo})`),
  check('offers_target_url_check', sql`${table.targetUrl} COLLATE "C" ~* ${outboundUrlPattern}
    AND ${table.targetUrl} !~ '[[:space:][:cntrl:]]' AND strpos(${table.targetUrl}, chr(92)) = 0`)
]);

export const catalogTargets = pgTable('catalog_targets', {
  kind: text('kind').notNull(),
  catalogId: text('catalog_id').notNull(),
  active: boolean('active').default(true).notNull()
}, table => [
  primaryKey({columns: [table.kind, table.catalogId]}),
  check('catalog_targets_kind_check', sql`${table.kind} = 'city_escape_destination'`)
]);

export const offerPlacements = pgTable('offer_placements', {
  id: uuid('id').defaultRandom().primaryKey(),
  offerId: uuid('offer_id').notNull(),
  catalogKind: text('catalog_kind').notNull(),
  catalogId: text('catalog_id').notNull(),
  active: boolean('active').default(false).notNull()
}, table => [
  foreignKey({name: 'offer_placements_offer_fk', columns: [table.offerId], foreignColumns: [offers.id]}).onDelete('restrict').onUpdate('restrict'),
  foreignKey({name: 'offer_placements_catalog_target_fk', columns: [table.catalogKind, table.catalogId], foreignColumns: [catalogTargets.kind, catalogTargets.catalogId]}).onDelete('restrict').onUpdate('restrict'),
  unique('offer_placements_target_offer_key').on(table.catalogKind, table.catalogId, table.offerId),
  index('offer_placements_offer_id_idx').on(table.offerId)
]);

export const clickEvents = pgTable('click_events', {
  id: bigint('id', {mode: 'bigint'}).generatedAlwaysAsIdentity().primaryKey(),
  placementId: uuid('placement_id').notNull(),
  clickedAt: timestamp('clicked_at', {withTimezone: true}).defaultNow().notNull()
}, table => [
  foreignKey({name: 'click_events_placement_fk', columns: [table.placementId], foreignColumns: [offerPlacements.id]}).onDelete('restrict').onUpdate('restrict'),
  index('click_events_placement_time_idx').on(table.placementId, table.clickedAt),
  index('click_events_time_idx').on(table.clickedAt)
]);
