import test from "node:test";
import assert from "node:assert/strict";
import { commercialRents, parseRent, CR_TOWNS, CR_TYPES } from "../src/comrents.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up rents only.
test("parse: too few adverts gives no figure", () => {
  assert.deepEqual(parseRent({ status: "success", data: { points_analysed: 20, avg_quoting_rent_per_sqft: 6.456 } }), { n: 20, psf: 6.46 });
  assert.deepEqual(parseRent({ status: "success", data: { points_analysed: 3, avg_quoting_rent_per_sqft: 9 } }), { n: 3 });
  assert.deepEqual(parseRent({ status: "error", code: "X14" }), { n: 0 });
});

test("fills four cells per request, then answers from KV; key in a header", async () => {
  const env = { AD: kv(), PROPERTYDATA_KEY: "pd_x" };
  const log = stubFetch([["rents-commercial", () => res(200, { status: "success", data: { points_analysed: 12, avg_quoting_rent_per_sqft: 10 } })]]);
  let v = await commercialRents(env);
  assert.equal(log.length, 4);
  assert.equal(v.pending, CR_TOWNS.length * CR_TYPES.length - 4);
  assert.equal(log[0].headers["X-API-Key"], "pd_x");
  assert.doesNotMatch(log[0].url, /pd_x/);
  for (let i = 0; i < 10 && v.pending; i++) v = await commercialRents(env);
  assert.equal(v.pending, 0);
  assert.equal(v.rows.length, CR_TOWNS.length);
  assert.equal(v.rows[0].offices, 10);
  const n = log.length;
  await commercialRents(env);
  assert.equal(log.length, n, "all fresh: no more calls");
});

test("a failed call is not stored; no key = nothing", async () => {
  const env = { AD: kv(), PROPERTYDATA_KEY: "k" };
  stubFetch([["rents-commercial", () => res(429, { status: "error", code: "X14" })]]);
  const v = await commercialRents(env);
  assert.equal(v.pending, CR_TOWNS.length * CR_TYPES.length);
  assert.equal((await commercialRents({ AD: kv() })).none, true);
});
