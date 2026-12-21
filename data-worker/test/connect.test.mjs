import test from "node:test";
import assert from "node:assert/strict";
import { connectFor } from "../src/area.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up figures only.
const ENG = { sf: 98.4, u100: 91.6, ff: 84.6, gig: 90.9, nod: 0.1, g4all: 90.4, g4any: 99.7, g5any: 99.2, g5all: 68.8, vall: 91.6 };
const ROW = { n: "Sampletown", p: 1000, sf: 98, u100: 91, ff: 81, gig: 90, nod: 0, g4all: 76, g4any: 99.5, g5any: 100, g5all: 56, vall: 79 };
const CN = { date: "2030-07", england: ENG, la: { E06000099: ROW, E07000098: Object.assign({}, ROW, { n: "Otherplace", ff: 50 }) } };

test("broadband and mobile come from the council at the place's centre, with England and the data month", async () => {
  stubFetch([
    ["/outcodes/ZZ1", () => res(200, { result: { latitude: 52.5, longitude: -1.9 } })],
    ["/postcodes?limit=1", () => res(200, { result: [{ admin_district: "Sampletown", codes: { admin_district: "E06000099" } }] })],
    ["/area/connect.json", () => res(200, CN)],
  ]);
  const env = { AD: kv(), DATA_URL: "https://data.example/site-data" };
  const v = await connectFor(env, { key: "d:ZZ1", name: "ZZ1", parts: [{ d: "ZZ1" }] });
  assert.deepEqual(v, { name: "ZZ1", council: "Sampletown", v: ROW, england: ENG, date: "2030-07" });
});

test("falls back to the council name, and says none for counties, unknown councils or missing data", async () => {
  stubFetch([
    ["/outcodes/ZZ2", () => res(200, { result: { latitude: 52.5, longitude: -1.9 } })],
    ["/postcodes?limit=1", () => res(200, { result: [{ admin_district: "Otherplace", codes: { admin_district: "E07000999" } }] })],
    ["/area/connect.json", () => res(200, CN)],
  ]);
  const env = { AD: kv(), DATA_URL: "https://data.example/site-data" };
  assert.equal((await connectFor(env, { key: "d:ZZ2", name: "ZZ2", parts: [{ d: "ZZ2" }] })).v.ff, 50);
  assert.deepEqual(await connectFor(env, { key: "c:x", name: "X", county: true, parts: [] }), { none: true });
  stubFetch([
    ["/outcodes/ZZ3", () => res(200, { result: { latitude: 52.5, longitude: -1.9 } })],
    ["/postcodes?limit=1", () => res(200, { result: [{ admin_district: "Nowhere", codes: { admin_district: "E06000000" } }] })],
    ["/area/connect.json", () => res(404, {})],
  ]);
  assert.deepEqual(await connectFor({ AD: kv(), DATA_URL: "https://data.example/site-data" }, { key: "d:ZZ3", name: "ZZ3", parts: [{ d: "ZZ3" }] }), { none: true });
});
