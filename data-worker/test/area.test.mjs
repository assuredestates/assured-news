import test from "node:test";
import assert from "node:assert/strict";
import { countCrimes, monthsBack, crimeFor, schoolsFor, floodSum, floodForStreet, inSectors } from "../src/area.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up figures only.
const place = { key: "p:middleton", name: "Middleton", parts: [{ d: "ZZ1", sectors: "12" }] };

test("months back", () => {
  assert.equal(monthsBack("2026-10", 12), "2025-10");
  assert.equal(monthsBack("2026-01", 1), "2025-12");
});

test("crime counts by type, most common first", () => {
  const t = countCrimes([{ category: "violent-crime" }, { category: "violent-crime" }, { category: "burglary" }]);
  assert.equal(t.n, 3);
  assert.deepEqual(t.cats[0], ["Violence and sexual offences", 2]);
});

test("crime for a place: centre from postcodes.io, this month and a year before, kept in KV", async () => {
  const env = { AD: kv() };
  const calls = [];
  stubFetch([
    [/crimes-street-dates/, () => res(200, [{ date: "2026-10" }, { date: "2026-09" }])],
    [/places\?/, () => res(200, { result: [{ name_1: "Middleton", local_type: "Village", region: "West Midlands", latitude: 52.1, longitude: -2.1 }] })],
    [/all-crime.*date=2026-10/, () => res(200, [{ category: "burglary" }, { category: "drugs" }])],
    [/all-crime.*date=2025-10/, () => res(200, [{ category: "burglary" }])],
  ], calls);
  const v = await crimeFor(env, place);
  assert.equal(v.n, 2); assert.equal(v.prev, 1); assert.equal(v.month, "2026-10");
  const n = calls.length;
  const again = await crimeFor(env, place);
  assert.equal(again.n, 2);
  assert.equal(calls.length, n, "second visit uses the stored totals");
});

test("counties get no crime or schools section", async () => {
  assert.equal((await crimeFor({}, { key: "t:staffs", name: "Staffordshire", county: true, parts: [] })).none, true);
  assert.equal((await schoolsFor({}, { key: "t:staffs", name: "Staffordshire", county: true, parts: [] })).none, true);
});

test("schools: only the place's sectors, secondary first", async () => {
  const data = { schools: [
    { u: 1, n: "Alpha Primary", p: "P", t: "Academy", pc: "ZZ1 1AA", pu: 300 },
    { u: 2, n: "Beta High", p: "S", t: "Council", pc: "ZZ1 2AB", pu: 900 },
    { u: 3, n: "Far Primary", p: "P", t: "Council", pc: "ZZ1 7XY", pu: 100 },
    { u: 4, n: "Gamma Prep", p: "P", t: "Independent", pc: "ZZ1 1AB", pu: 80 },
  ] };
  stubFetch([[/area\/schools\/ZZ1\.json/, () => res(200, data)]]);
  const r = await schoolsFor({ DATA_URL: "https://example.test/site-data" }, place);
  assert.equal(r.n, 3);
  assert.equal(r.schools[0].n, "Beta High");
  assert.equal(r.counts.P, 1); assert.equal(r.counts.S, 1); assert.equal(r.counts.Independent, 1);
  assert.equal(inSectors("ZZ1 7XY", "12"), false);
});

test("flood: adds up the street's postcodes", () => {
  const { sum, atRisk } = floodSum({ "ZZ1 1AA": [1, 2, 3, 0], "ZZ1 1AB": [0, 0, 5, 1] }, ["ZZ1 1AA", "ZZ1 1AB", "ZZ1 1AC"]);
  assert.deepEqual(sum, [1, 2, 8, 1]); assert.equal(atRisk, 2);
});

test("flood for a street with live warnings nearby", async () => {
  stubFetch([
    [/area\/flood\/ZZ1\.json/, () => res(200, { built: "2026-12-21", pcs: { "ZZ1 1AA": [0, 1, 2, 0] } })],
    [/postcodes\/ZZ1/, () => res(200, { result: { latitude: 52.1, longitude: -2.1 } })],
    [/id\/floods/, () => res(200, { items: [{ severity: "Flood alert", severityLevel: 3, description: "Test Brook" }, { severity: "No longer in force", severityLevel: 4 }] })],
  ]);
  const v = await floodForStreet({ DATA_URL: "https://example.test/site-data" }, "ZZ1", "Test Street", ["ZZ1 1AA"]);
  assert.equal(v.m, 1); assert.equal(v.l, 2);
  assert.equal(v.live.w.length, 1); assert.equal(v.live.w[0].a, "Test Brook");
});
