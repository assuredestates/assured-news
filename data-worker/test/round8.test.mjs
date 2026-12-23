import test from "node:test";
import assert from "node:assert/strict";
import { landName, summarisePoints, countrysideForStreet, countrysideFor, circleWkt, offset } from "../src/countryside.js";
import { parseSqf, parseHmo, licenceDate, words, sqfForStreet, hmoForStreet } from "../src/pdstreet.js";
import { tenureSummary } from "../src/tenure.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up places, figures and addresses only.
const GB = { dataset: "green-belt", name: "Sampleshire", "end-date": "" };
const NL = { dataset: "area-of-outstanding-natural-beauty", name: "Test Hills", "end-date": "" };
const NP = { dataset: "national-park", name: "Example Peaks", "end-date": "" };

test("countryside: names, ended entries and point summaries", () => {
  assert.equal(landName(NL), "Test Hills National Landscape");
  assert.equal(landName(NP), "Example Peaks National Park");
  assert.equal(landName({ dataset: "area-of-outstanding-natural-beauty", name: "Test Hills AONB" }), "Test Hills National Landscape");
  const s = summarisePoints([[GB], [GB, NL], [], [NL]]);
  assert.equal(s.gb, 2);
  assert.deepEqual(s.by, ["Sampleshire"]);
  assert.deepEqual(s.inside, [{ n: "Test Hills National Landscape", c: 2 }]);
  const w = circleWkt({ lat: 52.5, lng: -1.9 }, 2);
  assert.match(w, /^POLYGON\(\(/);
  const pts = w.slice(9, -2).split(",");
  assert.equal(pts.length, 17); assert.equal(pts[0], pts[16], "ring is closed");
  const p = offset({ lat: 52.5, lng: -1.9 }, 1, 0);
  assert.ok(Math.abs((p.lat - 52.5) * 111320 - 1609.344) < 1, "one mile north");
});

test("countryside street: green belt count, inside vs nearby landscapes, kept in KV", async () => {
  const log = stubFetch([
    ["/postcodes", () => res(200, { result: [
      { query: "ZZ1 1AA", result: { postcode: "ZZ1 1AA", latitude: 52.5, longitude: -1.9 } },
      { query: "ZZ1 1AB", result: { postcode: "ZZ1 1AB", latitude: 52.501, longitude: -1.9 } }] })],
    [/geometry=/, () => res(200, { entities: [NL, NP] })],
    [/latitude=52\.50000/, () => res(200, { entities: [GB, NL] })],
    [/latitude=52\.50100/, () => res(200, { entities: [{ dataset: "green-belt", name: "Old Belt", "end-date": "2020-01-01" }] })],
  ]);
  const env = { AD: kv() };
  const v = await countrysideForStreet(env, "ZZ1", "sample-road", "Sample Road", ["ZZ1 1AA", "ZZ1 1AB"]);
  assert.equal(v.pcs, 2); assert.equal(v.gb, 1, "ended green belt entries are left out");
  assert.deepEqual(v.inside, [{ n: "Test Hills National Landscape", c: 1 }]);
  assert.deepEqual(v.near, ["Example Peaks National Park"], "a landscape the street is inside is not listed as nearby");
  const n = log.length;
  await countrysideForStreet(env, "ZZ1", "sample-road", "Sample Road", ["ZZ1 1AA", "ZZ1 1AB"]);
  assert.equal(log.length, n, "second look comes from KV");
});

test("countryside street: a failed lookup gives pending and stores nothing", async () => {
  stubFetch([
    ["/postcodes", () => res(200, { result: [{ query: "ZZ1 1AA", result: { postcode: "ZZ1 1AA", latitude: 52.5, longitude: -1.9 } }] })],
    ["planning.data.gov.uk", () => res(503, "busy", "text/plain")],
  ]);
  const env = { AD: kv() };
  const v = await countrysideForStreet(env, "ZZ1", "sample-road", "Sample Road", ["ZZ1 1AA"]);
  assert.equal(v.pending, true);
  assert.equal([...env.AD.m.keys()].some((k) => k.startsWith("cs:")), false);
});

test("countryside town: 16 spots, nearest ring per landscape, counties skipped", async () => {
  let spot = 0;
  stubFetch([
    [/geometry=/, (u) => {
      // rings in order 2, 5, 10, 20 miles: the National Landscape from 5 miles, the park from 20
      const big = decodeURIComponent(u).match(/POLYGON\(\(([-\d.]+) ([-\d.]+)/);
      const dLat = Math.abs(+big[2] - 52.5636) * 69;
      return res(200, { entities: dLat > 15 ? [NL, NP] : dLat > 4 ? [NL] : [] });
    }],
    [/latitude=/, () => res(200, { entities: spot++ % 2 ? [GB] : [] })],
  ]);
  const env = { AD: kv() };
  const v = await countrysideFor(env, { key: "t:sutton-coldfield", name: "Sutton Coldfield" });
  assert.equal(v.of, 16); assert.equal(v.gb, 8);
  assert.deepEqual(v.per, [4, 4]);
  assert.deepEqual(v.land, [{ n: "Test Hills National Landscape", mi: 5 }, { n: "Example Peaks National Park", mi: 20 }]);
  assert.deepEqual(await countrysideFor(env, { key: "c:sampleshire", name: "Sampleshire", county: true }), { none: true });
});

// A made-up PropertyData price-per-square-foot reply.
const SQF = { status: "success", data: { points_analysed: 10, radius: "0.21", date_earliest: "2025-08-01", date_latest: "2026-09-30", average: 301.4,
  "70pc_range": [250, 360], raw_data: [
    ...[300, 320, 340, 360].map((p, i) => ({ type: "semi-detached_house", price_per_sqf: p, sqf: 900 + i * 10, address: "1 Sample Road" })),
    ...[250, 260, 270].map((p) => ({ type: "flat", price_per_sqf: p, sqf: 600, address: "Flat 2, Sample House" })),
    ...[310, 330, 280].map((p) => ({ type: "detached_bungalow", price_per_sqf: p, sqf: 1000 })),
  ] } };

test("price per sq ft: summary only, no addresses", () => {
  const v = parseSqf(SQF);
  assert.equal(v.avg, 301); assert.equal(v.lo, 250); assert.equal(v.hi, 360); assert.equal(v.n, 10);
  assert.equal(v.mi, 0.21); assert.equal(v.from, "2025-08"); assert.equal(v.to, "2026-09");
  assert.deepEqual(v.house, { avg: 320, n: 7 }); assert.deepEqual(v.flat, { avg: 260, n: 3 });
  assert.equal(v.area, 920);
  assert.equal(JSON.stringify(v).includes("Sample"), false);
  assert.equal(parseSqf({ status: "success", data: { points_analysed: 5, average: 300 } }), null, "too few sales");
  assert.equal(parseSqf({ status: "error", code: "X08" }), null);
});

test("price per sq ft street: daily cap, unknown postcode falls back, kept in KV", async () => {
  const asked = [];
  stubFetch([["api.propertydata.co.uk/sold-prices-per-sqf", (u) => {
    asked.push(u);
    return u.includes("ZZ1%201AA") ? res(200, { status: "error", code: "X07" }) : res(200, SQF);
  }]]);
  const env = { AD: kv(), PROPERTYDATA_KEY: "test", SQF_DAY: "3" };
  const v = await sqfForStreet(env, "ZZ1", "sample-road", "Sample Road", ["ZZ1 1AA", "ZZ1 1AB"]);
  assert.equal(v.avg, 301); assert.equal(v.pc, "ZZ1 1AB"); assert.equal(v.name, "Sample Road");
  assert.equal(asked.length, 2);
  await sqfForStreet(env, "ZZ1", "sample-road", "Sample Road", ["ZZ1 1AA", "ZZ1 1AB"]);
  assert.equal(asked.length, 2, "kept");
  const w = await sqfForStreet(env, "ZZ1", "other-road", "Other Road", ["ZZ1 1AC"]);
  assert.equal(w.avg, 301);
  const x = await sqfForStreet(env, "ZZ1", "third-road", "Third Road", ["ZZ1 1AD"]);
  assert.equal(x.pending, true, "over the daily cap of 3");
  assert.deepEqual(await sqfForStreet({ AD: kv() }, "ZZ1", "sample-road", "Sample Road", ["ZZ1 1AB"]), { none: true }, "no key");
});

const HMO = (list) => ({ status: "success", data: { hmos: list } });
const H = (address, mi, occ, exp = "30th June 2027") => ({ address, distance_miles: String(mi), occupancy: String(occ), licence_expiry: exp, licence_holder_name: "A Person" });

test("HMOs: counts on the street and within a quarter mile; expired licences out; no names kept", () => {
  const today = new Date(Date.UTC(2026, 11, 23));
  assert.deepEqual(licenceDate("1st August 2026"), new Date(Date.UTC(2026, 7, 1)));
  assert.equal(words("12a Sample-Road, Testtown"), " 12a sample road testtown ");
  const v = parseHmo(HMO([
    H("1 Sample Road, Testtown", 0.0, 5), H("2 Sample Road, Testtown", 0.0, 6), H("3 Sample Road", 0.0, 7, "1st August 2024"), H("3a Sample Road", 0.0, 6, "1st August 2026"),
    H("4 Other Street", 0.1, 6), H("5 Sample Roadway", 0.2, 8), H("6 Far Lane", 0.6, 5),
  ]), "Sample Road", today);
  assert.equal(v.on, 3, "Sample Roadway does not count; one ended over a year ago is out, a recent one stays");
  assert.equal(v.near, 5); assert.equal(v.got, 6); assert.equal(v.more, false);
  assert.deepEqual(v.occ, [5, 8]);
  assert.equal(JSON.stringify(v).includes("Person") || JSON.stringify(v).includes("Sample"), false);
  const none = parseHmo(HMO([H("9 Far Lane", 0.7, 5), H("10 Far Lane", 1.2, 6)]), "Sample Road", today);
  assert.equal(none.near, 0); assert.equal(none.next, 0.7);
  const full = parseHmo(HMO(Array.from({ length: 10 }, (_, i) => H(i + " Sample Road", 0.05, 6))), "Sample Road", today);
  assert.equal(full.more, true); assert.equal(full.on, 10);
});

test("HMOs street: uses the national HMO register endpoint, 10 results", async () => {
  const asked = [];
  stubFetch([["api.propertydata.co.uk/national-hmo-register", (u) => { asked.push(u); return res(200, HMO([H("1 Sample Road", 0, 5)])); }]]);
  const v = await hmoForStreet({ AD: kv(), PROPERTYDATA_KEY: "test" }, "ZZ1", "sample-road", "Sample Road", ["ZZ1 1AA"]);
  assert.equal(v.on, 1); assert.equal(v.name, "Sample Road");
  assert.match(asked[0], /results=10/);
});

test("tenure: freehold and leasehold by type, leasehold houses and new builds", () => {
  const v = tenureSummary([[202401, 1, "S", "F", 0], [202402, 1, "F", "L", 0], [202503, 1, "F", "L", 1], [202504, 1, "D", "L", 1], [202605, 1, "T", "F", 0], [202606, 1, "O", "F", 0]]);
  assert.equal(v.n, 6); assert.equal(v.l, 3);
  assert.equal(v.flats, 2); assert.equal(v.flatsL, 2);
  assert.equal(v.houses, 3); assert.equal(v.housesL, 1); assert.equal(v.newL, 1);
  assert.equal(v.from, 2024); assert.equal(v.to, 2026);
  assert.equal(tenureSummary([[202401, 1, "S", "F", 0]]), null, "too few sales");
});
