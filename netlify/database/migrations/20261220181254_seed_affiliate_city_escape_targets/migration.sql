INSERT INTO "catalog_targets" ("kind", "catalog_id", "active")
VALUES
  ('city_escape_destination', 'gdansk', true),
  ('city_escape_destination', 'vilnius', true),
  ('city_escape_destination', 'helsinki', true),
  ('city_escape_destination', 'copenhagen', true),
  ('city_escape_destination', 'split', true),
  ('city_escape_destination', 'tatra', true)
ON CONFLICT ("kind", "catalog_id") DO NOTHING;
