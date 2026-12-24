import test from "node:test";
import assert from "node:assert/strict";
import { LHA, LHA_GROUPS, TOWNS, lhaAll, parseDemand, ltTown, sameHome, slimHmo, hmoAnswer, hmoForHome } from "../src/lettings.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up addresses and market figures only (the LHA table is the published government table).

test("lettings: every town has a rate area with five rates, and every area is in the picker", () => {
  const inPicker = new Set(LHA_GROUPS.flatMap(([, a]) => a));
  for (const [slug, t] of Object.entries(TOWNS)) {
    assert.ok(LHA[t[1]], slug + " has rates");
    assert.equal(LHA[t[1]].length, 5);
    assert.ok(inPicker.has(t[1]), t[1] + " is in the picker");
    assert.match(t[3], /^[A-Z]{1,2}\d{1,2}$/);
  }
  assert.equal(Object.keys(TOWNS).length, 42);
  assert.equal(Object.values(TOWNS).filter((t) => t[4]).length, 22, "the 22 new towns are free-only");
  assert.equal(inPicker.size, Object.keys(LHA).length);
  const all = lhaAll();
  assert.equal(all.groups.length, 5);
  assert.deepEqual(all.groups[0].areas[0].r, LHA["Staffordshire North"]);
});

test("lettings: rental demand reply is reduced to the figures we show", () => {
  const v = parseDemand({ status: "success", total_for_rent: 40, total_let_agreed: 12, let_agreed_percentage: "30%", transactions_per_month: 20,
    turnover_per_month: "50%", months_of_inventory: "2.0", days_on_market: 55, rental_demand_rating: "Balanced market" });
  assert.deepEqual(v, { forRent: 40, letAgreed: 12, letPct: 30, perMonth: 20, months: 2, days: 55, rating: "Balanced market" });
  assert.equal(parseDemand({ status: "success", total_for_rent: 4, days_on_market: 9 }), null, "too few homes");
  assert.equal(parseDemand({ status: "error", code: "X08" }), null);
});

test("lettings town: town lookup first, district if the town has too little, kept in KV", async () => {
  const env = { AD: kv(), PROPERTYDATA_KEY: "k" };
  const log = stubFetch([
    ["town=Lichfield", () => res(200, { status: "error", code: "X08" })],
    ["postcode=WS13", () => res(200, { status: "success", total_for_rent: 30, total_let_agreed: 6, let_agreed_percentage: "20%", transactions_per_month: 9, months_of_inventory: "3.3", days_on_market: 70, rental_demand_rating: "Tenant's market" })],
  ]);
  const v = await ltTown(env, "lichfield");
  assert.equal(v.area, "Mid Staffs");
  assert.deepEqual(v.lha, LHA["Mid Staffs"]);
  assert.equal(v.demand.days, 70);
  assert.equal(v.demand.by, "WS13");
  assert.equal(log.length, 2);
  const again = await ltTown(env, "lichfield");
  assert.equal(again.demand.days, 70);
  assert.equal(log.length, 2, "second visit uses KV, no credit");
  assert.equal(await ltTown(env, "nowhere"), null);
});

test("lettings town: the new towns show the free rates and spend no credits until ltpaid is on", async () => {
  const log = stubFetch([["demand-rent", () => res(200, { status: "success", total_for_rent: 30, days_on_market: 40 })], ["rents-hmo", () => res(200, { status: "error" })]]);
  const env = { AD: kv(), PROPERTYDATA_KEY: "k", AD_ON: "lettings,rooms" };
  const v = await ltTown(env, "kidderminster");
  assert.equal(v.name, "Kidderminster");
  assert.equal(v.area, "Worcester North");
  assert.deepEqual(v.lha, LHA["Worcester North"]);
  assert.equal(v.demand, undefined);
  assert.equal(v.rooms, undefined);
  assert.equal(log.length, 0);
  const w = await ltTown({ AD: kv(), PROPERTYDATA_KEY: "k", AD_ON: "lettings,ltpaid" }, "kidderminster");
  assert.equal(w.demand.days, 40);
  assert.equal(log.length, 1);
});

test("lettings town: no key or over the daily cap still gives the rates", async () => {
  const v = await ltTown({ AD: kv() }, "stafford");
  assert.equal(v.area, "Mid Staffs");
  assert.equal(v.demand, undefined);
  const env = { AD: kv(), PROPERTYDATA_KEY: "k", LT_DAY: "0" };
  const log = stubFetch([]);
  const w = await ltTown(env, "stafford");
  assert.ok(w.lha && !w.demand);
  assert.equal(log.length, 0);
});

const REG = { status: "success", data: { hmos: [
  { address: "12 Sample Road, Testville, TE1 1AA", licence_expiry: "30th June 2027", occupancy: "6", distance_miles: 0.01, licence_holder: "Someone" },
  { address: "Flat 2, 40 Sample Road, Testville", licence_expiry: "1st March 2026", occupancy: 5, distance_miles: 0.02 },
  { address: "3 Other Lane, Testville", licence_expiry: "1st January 2020", occupancy: 7, distance_miles: 0.1 },
  { address: "9 Far Street, Testville", licence_expiry: "2nd May 2028", occupancy: 8, distance_miles: 0.6 },
] } };

test("lettings HMO: whole-number matching on the visitor's own address", () => {
  assert.equal(sameHome("12 SAMPLE ROAD TESTVILLE", "12 Sample Road"), true);
  assert.equal(sameHome("112 SAMPLE ROAD TESTVILLE", "12 Sample Road"), false);
  assert.equal(sameHome("12A SAMPLE ROAD", "12 Sample Road"), false);
  assert.equal(sameHome("12 SAMPLE ROAD", "12 Example Road"), false);
  assert.equal(sameHome("12 SAMPLE ROAD", "Sample Road"), false, "no number, no match");
  assert.equal(sameHome("FLAT 2 40 SAMPLE ROAD", "Flat 2, 40 Sample Road"), true);
});

test("lettings HMO: listed, ended, not listed, counts only (no names leave the Worker)", () => {
  const slim = slimHmo(REG);
  assert.ok(!JSON.stringify(slim).includes("Someone"), "licence holder never kept");
  const today = new Date("2026-12-24T12:00:00Z");
  const a = hmoAnswer(slim, "12 Sample Road", today);
  assert.deepEqual(a, { near: 2, more: false, listed: true, until: "2027-06-30", ended: false, occ: 6 });
  const b = hmoAnswer(slim, "Flat 2, 40 Sample Road", today);
  assert.equal(b.listed, true); assert.equal(b.ended, true);
  const c = hmoAnswer(slim, "14 Sample Road", today);
  assert.deepEqual(c, { near: 2, more: false, listed: false });
  assert.equal(hmoAnswer(slim, "Sample Road", today).listed, null);
  // Ten or more within a few doors and no match: we can't say "not listed".
  const many = Array.from({ length: 10 }, (_, i) => ["" + (100 + i) + " SAMPLE ROAD", "2027-01-01", 5, 0.01]);
  const m = hmoAnswer(many, "14 Sample Road", today);
  assert.equal(m.listed, null); assert.equal(m.many, true); assert.equal(m.more, true);
});

test("lettings HMO: one lookup per postcode, kept, daily cap, unknown postcode", async () => {
  const env = { AD: kv(), PROPERTYDATA_KEY: "k" };
  const log = stubFetch([["national-hmo-register", () => res(200, REG)]]);
  const v = await hmoForHome(env, "te1 1aa", "12 Sample Road");
  assert.equal(v.listed, true); assert.equal(v.pc, "TE1 1AA");
  await hmoForHome(env, "TE1 1AA", "14 Sample Road");
  assert.equal(log.length, 1, "same postcode: no second credit");
  assert.ok(!JSON.stringify(await env.AD.get("lt:hmo:TE11AA")).includes("Someone"));
  assert.deepEqual(await hmoForHome({ AD: kv(), PROPERTYDATA_KEY: "k", LT_HMO_DAY: "0" }, "TE1 1AA", "12 Sample Road"), { none: true, why: "later" });
  stubFetch([["national-hmo-register", () => res(200, { status: "error", code: "X07" })]]);
  assert.deepEqual(await hmoForHome({ AD: kv(), PROPERTYDATA_KEY: "k" }, "TE9 9ZZ", "1 Sample Road"), { none: true, why: "postcode" });
  assert.deepEqual(await hmoForHome(env, "nonsense", "1 Road"), { none: true, why: "input" });
});

import AREAS from "../src/lha.gen.js";
import { areaAt, lhaForPostcode } from "../src/lettings.js";

test("lettings LHA: the hand table matches the generated GOV.UK figures", () => {
  for (const [k, r] of Object.entries(LHA)) assert.deepEqual(AREAS[k] && AREAS[k].r, r, k);
});

test("lettings LHA: town centres fall in the rate areas the town pages name", () => {
  const centres = { "stoke-on-trent": [53.0246, -2.1774], lichfield: [52.6817, -1.8262], tamworth: [52.6336, -1.6958], "burton-upon-trent": [52.8019, -1.6366],
    birmingham: [52.4796, -1.9026], nuneaton: [52.523, -1.4652], telford: [52.6784, -2.4453], rugby: [52.3709, -1.265], worcester: [52.192, -2.22], solihull: [52.4118, -1.7776],
    leek: [53.105, -2.0236], stone: [52.904, -2.147], rugeley: [52.759, -1.936], uttoxeter: [52.898, -1.865], "sutton-coldfield": [52.563, -1.822], stourbridge: [52.456, -2.147],
    halesowen: [52.449, -2.05], warwick: [52.282, -1.585], "stratford-upon-avon": [52.192, -1.707], kenilworth: [52.349, -1.581], bedworth: [52.479, -1.47], kidderminster: [52.388, -2.25],
    redditch: [52.306, -1.945], bromsgrove: [52.335, -2.061], malvern: [52.111, -2.325], evesham: [52.092, -1.947], "droitwich-spa": [52.267, -2.153], oswestry: [52.86, -3.053],
    bridgnorth: [52.535, -2.42], ludlow: [52.367, -2.718], "market-drayton": [52.904, -2.484], whitchurch: [52.969, -2.682] };
  for (const [slug, [la, lo]] of Object.entries(centres)) assert.equal(areaAt(la, lo).area, TOWNS[slug][1], slug);
  assert.equal(areaAt(51.5074, -0.1278), null, "London is outside the areas we carry");
});

test("lettings LHA: postcode point from postcodes.io, kept in KV", async () => {
  const env = { AD: kv() };
  const log = stubFetch([["api.postcodes.io", () => res(200, { result: [{ query: "TE1 1AA", result: { postcode: "TE1 1AA", latitude: 52.4796, longitude: -1.9026 } }] })]]);
  const v = await lhaForPostcode(env, "te11aa");
  assert.equal(v.area, "Birmingham"); assert.deepEqual(v.r, LHA.Birmingham); assert.equal(v.pc, "TE1 1AA");
  await lhaForPostcode(env, "TE1 1AA");
  assert.equal(log.length, 1);
  stubFetch([["api.postcodes.io", () => res(200, { result: [{ query: "ZZ9 9ZZ", result: null }] })]]);
  assert.deepEqual(await lhaForPostcode({ AD: kv() }, "ZZ9 9ZZ"), { none: true, why: "postcode" });
});
