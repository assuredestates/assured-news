import test from "node:test";
import assert from "node:assert/strict";
import { areaCheck, nearestSchools } from "../src/areacheck.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up postcode, schools, flood figures and crimes.
const PT = { postcode: "TE1 1AA", latitude: 52.5, longitude: -1.9, eastings: 410000, northings: 300000, admin_district: "Testshire" };
const SCHOOLS = { schools: [
  { u: 1, n: "Near Primary", p: "P", t: "Academy", e: 410300, no: 300400, o: { od: "2024-01-01", qe: "Good" } },
  { u: 2, n: "Far Primary", p: "P", t: "Community school", e: 416000, no: 300000 },
  { u: 3, n: "Mid Secondary", p: "S", t: "Academy", e: 411000, no: 301000 },
  { u: 4, n: "Private School", p: "S", t: "Independent", e: 410100, no: 300100 },
  { u: 5, n: "All Through", p: "A", t: "Academy", e: 409000, no: 300000 },
] };

test("area check: nearest state schools within 3 miles, by distance", () => {
  const v = nearestSchools([SCHOOLS, SCHOOLS], { e: 410000, n: 300000 });
  assert.deepEqual(v.primary.map((s) => s.n), ["Near Primary", "All Through"]);
  assert.deepEqual(v.secondary.map((s) => s.n), ["All Through", "Mid Secondary"]);
  assert.equal(v.primary[0].m, 500);
});

test("area check: flood, surface water, schools and crime for one postcode, kept", async () => {
  const env = { AD: kv(), DATA_URL: "https://example.test/site-data" };
  const log = stubFetch([
    ["api.postcodes.io/postcodes/", () => res(200, { result: PT })],
    ["/outcodes/TE1/nearest", () => res(200, { result: [{ outcode: "TE1" }, { outcode: "TE2" }] })],
    ["/area/flood/TE1.json", () => res(200, { built: "2026-12-01", pcs: { "TE1 1AA": [0, 2, 5, 0] } })],
    ["/area/schools/", () => res(200, SCHOOLS)],
    ["crimes-street-dates", () => res(200, [{ date: "2026-10" }])],
    ["date=2026-10", () => res(200, [{ category: "burglary" }, { category: "burglary" }, { category: "shoplifting" }])],
    ["date=2025-10", () => res(200, [{ category: "burglary" }])],
    ["rofsw", () => res(200, { features: [{ properties: { risk_band: "Low" } }] })],
  ]);
  const v = await areaCheck(env, "te1 1aa");
  assert.equal(v.pc, "TE1 1AA"); assert.equal(v.council, "Testshire");
  assert.deepEqual(v.rivers, [0, 2, 5, 0]); assert.equal(v.surface, "l");
  assert.equal(v.schools.primary[0].n, "Near Primary");
  assert.equal(v.crime.n, 3); assert.equal(v.crime.prev, 1); assert.deepEqual(v.crime.cats[0], ["Burglary", 2]);
  const calls = log.length;
  await areaCheck(env, "TE1 1AA");
  assert.ok(log.filter((x) => /postcodes\.io|police|rofsw/.test(x.url)).length === log.slice(0, calls).filter((x) => /postcodes\.io|police|rofsw/.test(x.url)).length, "second look uses what was kept");
});

test("area check: bad or unknown postcodes", async () => {
  stubFetch([["api.postcodes.io/postcodes/", () => res(404, { status: 404 })]]);
  assert.deepEqual(await areaCheck({ AD: kv() }, "rubbish"), { none: true, why: "input" });
  assert.deepEqual(await areaCheck({ AD: kv() }, "ZZ9 9ZZ"), { none: true, why: "postcode" });
});
