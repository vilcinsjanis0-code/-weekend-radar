import {pgTable, primaryKey, text, uuid} from 'drizzle-orm/pg-core';

export const favorites = pgTable('favorites', {
  visitorId: uuid('visitor_id').notNull(),
  destinationId: text('destination_id').notNull()
}, table => [primaryKey({columns: [table.visitorId, table.destinationId]})]);
