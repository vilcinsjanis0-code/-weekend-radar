import assert from 'node:assert/strict';
import {readdir, readFile} from 'node:fs/promises';
import {after, before, mock, test} from 'node:test';
import {PGlite} from '@electric-sql/pglite';

const postgres = new PGlite();
mock.module('@netlify/database', {
  exports: {
    getDatabase: () => ({
      driver: 'serverless',
      httpClient: {query: (query, params) => postgres.query(query, params, {rowMode: 'array'})}
    })
  }
});
const {default: handleRequest, config} = await import('../netlify/server/index.mjs');

const offersPath = '/api/affiliate/offers/city_escape_destination/';
const catalogIds = ['gdansk', 'vilnius', 'helsinki', 'copenhagen', 'split', 'tatra'];
const fixtureHost = 'redirect-fixture.invalid';
const partnerName = 'Fixture Partner';
const stays = new Map();
let activePartner;
let inactivePartner;
let activity;

function request(path, options) {
  return handleRequest(new Request(`https://weekend-radar.invalid${path}`, options));
}

async function addPlacement(catalogId, label, {
  category = 'stay', partner = activePartner, offerActive = true,
  placementActive = true, from = null, to = null
} = {}) {
  const {rows: [placement]} = await postgres.query(`
    WITH new_offer AS (
      INSERT INTO offers (partner_id, label, target_url, category, source, external_id, active, valid_from, valid_to)
      VALUES ($1, $2, $3, $4, 'manual', 'fixture-internal-id', $5,
        statement_timestamp() + $6::interval, statement_timestamp() + $7::interval)
      RETURNING id
    )
    INSERT INTO offer_placements (offer_id, catalog_kind, catalog_id, active)
    SELECT id, 'city_escape_destination', $8, $9 FROM new_offer
    RETURNING id
  `, [partner, label, `https://${fixtureHost}/fixture`, category, offerActive, from, to, catalogId, placementActive]);
  return {placementId: placement.id, label, category, partnerName};
}

before(async () => {
  const migrations = new URL('../netlify/database/migrations/', import.meta.url);
  for (const folder of (await readdir(migrations)).sort()) {
    await postgres.exec(await readFile(new URL(`${folder}/migration.sql`, migrations), 'utf8'));
  }
  const {rows} = await postgres.query(`
    INSERT INTO partners (slug, name, allowed_hosts, active)
    VALUES ('fixture-active', $1, ARRAY[$2]::text[], true),
           ('fixture-inactive', $1, ARRAY[$2]::text[], false)
    RETURNING id, active
  `, [partnerName, fixtureHost]);
  activePartner = rows.find(row => row.active).id;
  inactivePartner = rows.find(row => !row.active).id;

  for (const catalogId of catalogIds) {
    stays.set(catalogId, await addPlacement(catalogId, `${catalogId} stay`));
  }
  activity = await addPlacement('gdansk', 'Gdansk activity', {category: 'activity', from: '-1 day', to: '1 day'});
  await addPlacement('gdansk', 'Inactive placement', {placementActive: false});
  await addPlacement('gdansk', 'Inactive offer', {offerActive: false});
  await addPlacement('gdansk', 'Inactive partner', {partner: inactivePartner});
  await addPlacement('gdansk', 'Expired offer', {to: '-1 day'});
  await addPlacement('gdansk', 'Future offer', {from: '1 day'});
  await addPlacement('gdansk', 'Transport offer', {category: 'transport'});

  await postgres.exec(`
    INSERT INTO catalog_targets (kind, catalog_id, active)
    VALUES ('city_escape_destination', 'inactive-fixture', false)
  `);
  await addPlacement('inactive-fixture', 'Offer on an inactive target');
});

after(() => postgres.close());

test('registers the City Escape offers route', () => {
  assert.ok(config.path.includes(`${offersPath}:catalogId`));
});

for (const catalogId of catalogIds) {
  test(`returns only eligible public fields for ${catalogId}`, async () => {
    const response = await request(`${offersPath}${catalogId}?url=https%3A%2F%2Fclient.invalid&catalogId=split`);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'private, no-store');
    assert.equal(response.headers.get('location'), null);
    const data = await response.json();
    const expected = {offers: [stays.get(catalogId)]};
    if (catalogId === 'gdansk') {
      expected.offers.push(activity);
      data.offers.sort((first, second) => second.category.localeCompare(first.category));
    }
    assert.deepEqual(data, expected);
  });
}

test('returns an empty array for an inactive catalog target with an active offer', async () => {
  const response = await request(`${offersPath}inactive-fixture`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {offers: []});
});

test('returns an empty array for an unknown catalog ID', async () => {
  const response = await request(`${offersPath}unknown`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {offers: []});
});

test('rejects a URL in the catalog path and disallows writes', async () => {
  const invalidPath = await request(`${offersPath}https%3A%2F%2Fclient.invalid`);
  assert.equal(invalidPath.status, 404);
  assert.equal(invalidPath.headers.get('cache-control'), 'private, no-store');

  const response = await request(`${offersPath}gdansk`, {method: 'POST'});
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'GET');
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
});

test('returns a safe uncached error when the database query fails', async context => {
  context.mock.method(postgres, 'query', () => { throw new Error('internal database details'); });
  const response = await request(`${offersPath}gdansk`);
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
  assert.deepEqual(await response.json(), {error: 'Affiliate offers are temporarily unavailable'});
});

test('Favorites still saves, reads and removes a City Escape destination', async () => {
  const path = '/api/favorites';
  const put = (saved, headers = {}) => request(path, {
    method: 'PUT',
    headers: {'content-type': 'application/json', 'sec-fetch-site': 'same-origin', ...headers},
    body: JSON.stringify({id: 'gdansk', saved})
  });
  assert.deepEqual(await (await request(path)).json(), {ids: []});
  const saved = await put(true);
  assert.equal(saved.status, 200);
  assert.deepEqual(await saved.json(), {id: 'gdansk', saved: true});
  const cookie = saved.headers.get('set-cookie').split(';')[0];
  const headers = {cookie};
  assert.deepEqual(await (await request(path, {headers})).json(), {ids: ['gdansk']});
  assert.deepEqual(await (await request(path)).json(), {ids: []});
  const removed = await put(false, headers);
  assert.equal(removed.status, 200);
  assert.deepEqual(await removed.json(), {id: 'gdansk', saved: false});
  assert.deepEqual(await (await request(path, {headers})).json(), {ids: []});
});
