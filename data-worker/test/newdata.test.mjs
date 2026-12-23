import test from "node:test";
import assert from "node:assert/strict";
import { brownfieldSummary, brownfieldForStreet, brownfieldFor } from "../src/brownfield.js";
import { foodFor } from "../src/food.js";
import { busNear, busTiles, transportForStreet } from "../src/transport.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up sites, ratings and stops only.
const AT = { lat: 52.5, lng: -1.9 };
const site = (lat, lng, lo, hi, st, extra = {}) => Object.assign({ dataset: "brownfield-land", point: "POINT(" + lng + " " + lat + ")",
  "site-address": "LAND AT SAMPLE WORKS", "minimum-net-dwellings": String(lo), "maximum-net-dwellings": String(hi), "planning-permission-status": st, "end-date": "" }, extra);

test("brownfield: sites in range with homes, ended ones and far ones left out, biggest first", () => {
  const v = brownfieldSummary([
    site(52.501, -1.9, 10, 12, "permissioned"),
    site(52.502, -1.9, 50, 60, "not-permissioned", { "site-address": "Former Test Depot" }),
    site(52.503, -1.9, "", 8, "pending-decision"),
    site(52.502, -1.9, 0, 0, "not-permissioned"),
    site(52.502, -1.9, 30, 40, "permissioned", { "end-date": "2025-01-01" }),
    site(52.6, -1.9, 100, 100, "permissioned"),
  ], AT, 3000);
  assert.equal(v.n, 3);
  assert.equal(v.lo, 68); assert.equal(v.hi, 80);
  assert.equal(v.ok, 1);
  assert.equal(v.top[0].n, "Former Test Depot");
  assert.equal(v.top[1].n, "Land at Sample Works", "capitals tidied");
  assert.equal(brownfieldSummary([], AT, 3000), null);
});

test("brownfield street: counts only, no site names; kept in KV", async () => {
  const log = stubFetch([
    ["/postcodes", () => res(200, { result: [{ query: "ZZ1 1AA", result: { postcode: "ZZ1 1AA", latitude: 52.5, longitude: -1.9 } }] })],
    ["planning.data.gov.uk", () => res(200, { entities: [site(52.502, -1.9, 5, 9, "permissioned", { "site-address": "12 SAMPLE ROAD" })] })],
  ]);
  const env = { AD: kv() };
  const v = await brownfieldForStreet(env, "ZZ1", "sample-road", "Sample Road", ["ZZ1 1AA"]);
  assert.equal(v.n, 1); assert.equal(v.hi, 9); assert.equal(v.ok, 1);
  assert.equal(JSON.stringify(v).includes("SAMPLE ROAD") || JSON.stringify(v).includes("12 Sample"), false, "no site names on street pages");
  const n = log.filter((x) => x.url.includes("planning.data")).length;
  await brownfieldForStreet(env, "ZZ1", "sample-road", "Sample Road", ["ZZ1 1AA"]);
  assert.equal(log.filter((x) => x.url.includes("planning.data")).length, n, "second visit uses KV");
  assert.deepEqual(await brownfieldFor(env, { key: "c:x", name: "X", county: true, parts: [] }), { none: true });
});

test("food: a place adds up its districts; too few ratings = nothing", async () => {
  stubFetch([["/area/food.json", () => res(200, { built: "2030-01-06", d: { ZZ1: [0, 1, 2, 3, 10, 40], ZZ2: [1, 0, 0, 1, 2, 3], ZZ3: [0, 0, 0, 0, 1, 2] } })]]);
  const env = { DATA_URL: "https://food.example/site-data" };
  const v = await foodFor(env, { key: "t:x", name: "Sampletown", parts: [{ d: "ZZ1" }, { d: "ZZ2" }] });
  assert.deepEqual(v.r, [1, 1, 2, 4, 12, 43]); assert.equal(v.n, 63); assert.deepEqual(v.ds, ["ZZ1", "ZZ2"]); assert.equal(v.name, "Sampletown");
  assert.deepEqual(await foodFor(env, { key: "d:ZZ3", name: "ZZ3", parts: [{ d: "ZZ3" }] }), { none: true });
});

test("bus: stops within 400 m of any postcode, nearest first; tiles cover the edges", () => {
  const v = busNear([["Near Stop (opp)", 52.5005, -1.9], ["Mid Stop", 52.502, -1.9], ["Far Stop", 52.51, -1.9]], [AT]);
  assert.equal(v.n, 2);
  assert.deepEqual(v.near.map((x) => x.n), ["Near Stop (opp)", "Mid Stop"]);
  assert.equal(v.near[0].m, 60);
  assert.deepEqual(busTiles([{ lat: 52.5, lng: -1.95 }], 400).sort(), ["524_-20", "525_-20"]);
});

test("transport street: bus stops alongside stations, from the tile files", async () => {
  stubFetch([
    ["/postcodes", () => res(200, { result: [{ query: "ZZ1 1AA", result: { postcode: "ZZ1 1AA", latitude: 52.55, longitude: -1.95 } }] })],
    ["/area/stations.json", () => res(200, { built: "2030-01-06", s: [["Sample Halt", 52.56, -1.95, "r"]] })],
    ["/area/bus/525_-20.json", () => res(200, { s: [["Sample Stop", 52.551, -1.95]] })],
  ]);
  const v = await transportForStreet({ AD: kv(), DATA_URL: "https://bus.example/site-data" }, "ZZ1", "sample-road", "Sample Road", ["ZZ1 1AA"]);
  assert.equal(v.rail[0].n, "Sample Halt");
  assert.equal(v.bus.n, 1); assert.equal(v.bus.near[0].n, "Sample Stop");
});

test("surface water: highest band at each postcode, very low outside the map, one at a time with a cool-down", async () => {
  const { surfaceForStreet, surfaceUrl } = await import("../src/surface.js");
  const bands = { "52.50000": [{ properties: { risk_band: "Medium" } }, { properties: { risk_band: "Low" } }], "52.51000": [] };
  const log = stubFetch([
    ["/postcodes", () => res(200, { result: [
      { query: "ZZ1 1AA", result: { postcode: "ZZ1 1AA", latitude: 52.5, longitude: -1.9 } },
      { query: "ZZ1 1AB", result: { postcode: "ZZ1 1AB", latitude: 52.51, longitude: -1.9 } }] })],
    ["nafra2-risk-of-flooding-from-surface-water", (u) => {
      const lat = (Number(/BBOX=[^,]+,([^,]+)/.exec(u)[1]) + 0.0001).toFixed(5);
      return res(200, { features: bands[lat] || [] });
    }],
  ]);
  assert.ok(surfaceUrl({ lat: 52.5, lng: -1.9 }).includes("propertyName=risk_band"), "no shapes, only the band");
  const env = { AD: kv() };
  const v = await surfaceForStreet(env, "ZZ1", "sample-road", "Sample Road", ["ZZ1 1AA", "ZZ1 1AB"]);
  assert.deepEqual(v.pcs, [{ pc: "ZZ1 1AA", b: "m" }, { pc: "ZZ1 1AB", b: "vl" }]);
  const n = log.length;
  await surfaceForStreet(env, "ZZ1", "sample-road", "Sample Road", ["ZZ1 1AA", "ZZ1 1AB"]);
  assert.equal(log.length, n, "kept in KV");
});
