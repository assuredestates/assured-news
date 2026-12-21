import test from "node:test";
import assert from "node:assert/strict";
import { airFor } from "../src/area.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up figures only.
const AIR = { england: { v: 5.3, y: "2024" }, la: { E06000099: { n: "Sampletown", v: 5.9, y: "2024" }, E07000098: { n: "Otherplace", v: 4.2, y: "2024" } } };

test("air quality comes from the council at the place's centre, and the council is remembered", async () => {
  const log = stubFetch([
    ["/outcodes/ZZ1", () => res(200, { result: { latitude: 52.5, longitude: -1.9 } })],
    ["/postcodes?limit=1", () => res(200, { result: [{ admin_district: "Sampletown", codes: { admin_district: "E06000099" } }] })],
    ["/area/air.json", () => res(200, AIR)],
  ]);
  const env = { AD: kv(), DATA_URL: "https://data.example/site-data" };
  const place = { key: "d:ZZ1", name: "ZZ1", parts: [{ d: "ZZ1" }] };
  const v = await airFor(env, place);
  assert.deepEqual(v, { name: "ZZ1", council: "Sampletown", v: 5.9, year: "2024", england: 5.3, who: 5 });
  const n = log.length;
  await airFor(env, place);
  assert.equal(log.filter((x) => x.url.includes("api.postcodes.io")).length, 2, "centre and council looked up once each");
  assert.ok(log.length >= n);
});

test("falls back to the council name, and says none for counties or unknown councils", async () => {
  stubFetch([
    ["/outcodes/ZZ2", () => res(200, { result: { latitude: 52.5, longitude: -1.9 } })],
    ["/postcodes?limit=1", () => res(200, { result: [{ admin_district: "Otherplace", codes: { admin_district: "E07000999" } }] })],
    ["/area/air.json", () => res(200, AIR)],
  ]);
  const env = { AD: kv(), DATA_URL: "https://data.example/site-data" };
  assert.equal((await airFor(env, { key: "d:ZZ2", name: "ZZ2", parts: [{ d: "ZZ2" }] })).council, "Otherplace");
  assert.deepEqual(await airFor(env, { key: "c:x", name: "X", county: true, parts: [] }), { none: true });
  stubFetch([
    ["/outcodes/ZZ3", () => res(200, { result: { latitude: 52.5, longitude: -1.9 } })],
    ["/postcodes?limit=1", () => res(200, { result: [{ admin_district: "Nowhere", codes: { admin_district: "E06000000" } }] })],
    ["/area/air.json", () => res(200, AIR)],
  ]);
  assert.deepEqual(await airFor({ AD: kv(), DATA_URL: "https://data.example/site-data" }, { key: "d:ZZ3", name: "ZZ3", parts: [{ d: "ZZ3" }] }), { none: true });
});
