import test from "node:test";
import assert from "node:assert/strict";
import { mainSector, driveForStreet, driveForPlace } from "../src/drive.js";
import { withResults } from "../src/area.js";
import { commercial, ndBand, ndBandOf, ndNewest, ndExtras } from "../src/epc.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up districts, drive times, schools and certificates.
const DRIVE = { built: "2026-12-25", d: [30, 25, 8, "M6 J10"], s: { "1": [20, 15, 4, "M6 J9"], "2": [40, 35, 12, "M54 J1"], "3": [50, 45, 20, "M6 J11"] } };

test("drive times: a street uses the sector most of its postcodes are in", async () => {
  assert.equal(mainSector("TE1", ["TE1 2AA", "TE1 2AB", "TE1 1AA", "TE11 2AA"]), "2");
  assert.equal(mainSector("TE1", []), "");
  stubFetch([["/area/drive/TE1.json", () => res(200, DRIVE)]]);
  const env = { AD: kv(), DATA_URL: "https://example.test/site-data" };
  const v = await driveForStreet(env, "TE1", "Test Street", ["TE1 2AA", "TE1 2AB"]);
  assert.deepEqual([v.city, v.air, v.mway, v.j, v.name], [40, 35, 12, "M54 J1", "Test Street"]);
  const w = await driveForStreet(env, "TE1", "Other Street", ["TE1 9ZZ"]);
  assert.equal(w.j, "M6 J10", "an unknown sector falls back to the district's middle");
});

test("drive times: a place covering some sectors takes the median one; no file means none", async () => {
  stubFetch([["/area/drive/TE1.json", () => res(200, DRIVE)]]);
  const env = { AD: kv(), DATA_URL: "https://example.test/site-data" };
  const v = await driveForPlace(env, { name: "Testville", parts: [{ d: "TE1", sectors: ["1", "2", "3"] }] });
  assert.equal(v.city, 40); assert.equal(v.name, "Testville");
  const all = await driveForPlace(env, { name: "Testville", parts: [{ d: "TE1" }] });
  assert.equal(all.city, 30);
  assert.deepEqual(await driveForPlace(env, { name: "Testshire", county: true, parts: [] }), { none: true });
  stubFetch([]);
  assert.deepEqual(await driveForStreet({ AD: kv(), DATA_URL: "https://example.test/x" }, "TE9", "X", ["TE9 1AA"]), { none: true });
});

test("exam results: attached by URN with the school years", async () => {
  stubFetch([["/area/results.json", () => res(200, { ks4: { y: "2025/26" }, ks2: { y: "2025/26" }, r: { "11": { k: 4, e5: 61, p: 80 }, "12": { k: 2, ex: 70, p: 60 } } })]]);
  const list = [{ u: 11, n: "A" }, { u: 12, n: "B" }, { u: 13, n: "C" }];
  const ry = await withResults({ AD: kv(), DATA_URL: "https://example.test/site-data" }, list);
  assert.deepEqual(ry, { ks4: "2025/26", ks2: "2025/26" });
  assert.equal(list[0].x.e5, 61); assert.equal(list[1].x.ex, 70); assert.equal(list[2].x, undefined);
});

test("commercial EPC: bands from letters or asset ratings, newest per building", () => {
  assert.equal(ndBandOf(-3), "A+"); assert.equal(ndBandOf(25), "A"); assert.equal(ndBandOf(101), "E"); assert.equal(ndBandOf(151), "G");
  assert.equal(ndBand({ currentEnergyEfficiencyBand: "a+" }), "A+");
  assert.equal(ndBand({ assetRating: "130" }), "F");
  const l = ndNewest([
    { uprn: "1", currentEnergyEfficiencyBand: "F", registrationDate: "2015-01-01" },
    { uprn: "1", currentEnergyEfficiencyBand: "C", registrationDate: "2022-01-01" },
    { uprn: "2", currentEnergyEfficiencyBand: "Z" },
  ]);
  assert.equal(l.length, 1); assert.equal(l[0].currentEnergyEfficiencyBand, "C");
  assert.deepEqual(ndExtras({ data: { technicalInformation: { floorArea: "1250.4", buildingEnvironment: "Air Conditioning" }, propertyType: "Offices and Workshop businesses" } }),
    { area: 1250, use: "Offices and Workshop businesses" });
});

test("commercial EPC: one building matched from what was typed, with its floor area", async () => {
  const env = { EPC_TOKEN: "t" };
  stubFetch([
    ["/api/non-domestic/search", () => res(200, { data: [
      { uprn: "9", addressLine1: "Unit 4", addressLine2: "Test Park", postcode: "TE1 1AA", currentEnergyEfficiencyBand: "F", assetRating: 140, registrationDate: "2019-05-01", certificateNumber: "1111-2222" },
      { uprn: "8", addressLine1: "Unit 5", addressLine2: "Test Park", postcode: "TE1 1AA", currentEnergyEfficiencyBand: "C", registrationDate: "2021-05-01", certificateNumber: "3333-4444" },
    ] })],
    ["/api/certificate", () => res(200, { data: { totalFloorArea: 300, propertyType: "B1 Offices and Workshop businesses" } })],
  ]);
  const one = await commercial(env, { pc: "te1 1aa", a: "Unit 4" });
  assert.equal(one.items.length, 1);
  assert.deepEqual([one.items[0].band, one.items[0].rating, one.items[0].until, one.items[0].area], ["F", 140, "2029-05-01", 300]);
  const all = await commercial(env, { pc: "TE1 1AA" });
  assert.equal(all.n, 2); assert.equal(all.items[1].line, "Unit 5, Test Park");
  assert.deepEqual(await commercial(env, { pc: "TE1 1AA", a: "Unit 99" }), { none: true, why: "nomatch", pc: "TE1 1AA", n: 2 });
  assert.deepEqual(await commercial(env, { pc: "nope" }), { none: true, why: "input" });
});
