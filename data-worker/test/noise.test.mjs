import test from "node:test";
import assert from "node:assert/strict";
import { noiseUrl, noiseAt, summariseNoise, noiseForStreet } from "../src/noise.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up postcodes and levels only.
const P = { lat: 52.5, lng: -1.9 };

test("noise lookups ask the right map for one point, longitude first", () => {
  const u = noiseUrl("road", P);
  assert.ok(u.includes("Road_Noise_Lden_England_Round_4_All"));
  assert.ok(u.includes("CRS=CRS:84"));
  assert.ok(u.includes("BBOX=-1.90010,52.49990,-1.89990,52.50010"));
  assert.ok(noiseUrl("rail", P).includes("Rail_Noise_Lden_England_Round_4_All"));
});

test("a level is rounded, below-the-map is 0, a failed lookup is null", async () => {
  stubFetch([["road-noise", () => res(200, { features: [{ properties: { GRAY_INDEX: 48.13 } }] })],
    ["noise-data", () => res(200, { features: [{ properties: { GRAY_INDEX: 0 } }] })]]);
  assert.equal(await noiseAt("road", P), 48);
  assert.equal(await noiseAt("rail", P), 0);
  stubFetch([["road-noise", () => res(500, "down")]]);
  assert.equal(await noiseAt("road", P), null);
  assert.deepEqual(summariseNoise([null, 50, 60, 52]), { med: 52, max: 60, n: 3 });
  assert.equal(summariseNoise([null, null]), null);
});

test("noiseForStreet: typical and loudest along the street, kept, and not kept when the maps are down", async () => {
  let call = 0;
  stubFetch([
    ["/postcodes", () => res(200, { result: [
      { query: "ZZ1 1AA", result: { postcode: "ZZ1 1AA", latitude: 52.5, longitude: -1.9 } },
      { query: "ZZ1 1AB", result: { postcode: "ZZ1 1AB", latitude: 52.501, longitude: -1.9 } },
      { query: "ZZ1 1AD", result: { postcode: "ZZ1 1AD", latitude: 52.502, longitude: -1.9 } }] })],
    ["road-noise", () => res(200, { features: [{ properties: { GRAY_INDEX: [47.6, 51.2, 63.9][call++ % 3] } }] })],
    ["noise-data", () => res(200, { features: [{ properties: { GRAY_INDEX: 0 } }] })],
  ]);
  const env = { AD: kv() };
  const v = await noiseForStreet(env, "ZZ1", "sample-road", "Sample Road", ["ZZ1 1AA", "ZZ1 1AB", "ZZ1 1AD"]);
  assert.equal(v.name, "Sample Road");
  assert.equal(v.pcs, 3);
  assert.deepEqual(v.road, { med: 51, max: 64, n: 3 });
  assert.deepEqual(v.rail, { med: 0, max: 0, n: 3 });
  stubFetch([]); // everything down: the kept answer is used
  const again = await noiseForStreet(env, "ZZ1", "sample-road", "Sample Road", ["ZZ1 1AA"]);
  assert.deepEqual(again.road, v.road);
  const env2 = { AD: kv() };
  stubFetch([["/postcodes", () => res(200, { result: [{ query: "ZZ1 1AA", result: { postcode: "ZZ1 1AA", latitude: 52.5, longitude: -1.9 } }] })]]);
  assert.deepEqual(await noiseForStreet(env2, "ZZ1", "other-road", "Other Road", ["ZZ1 1AA"]), { pending: true });
  assert.equal(env2.AD.m.has("noise:ZZ1:other-road"), false);
  // After a refusal every street waits: no lookups at all until the pause is over.
  assert.equal(env2.AD.m.has("noise:cool"), true);
  let asked = 0;
  stubFetch([["/postcodes", () => res(200, { result: [{ query: "ZZ1 1AA", result: { postcode: "ZZ1 1AA", latitude: 52.5, longitude: -1.9 } }] })],
    ["noise", () => { asked++; return res(200, { features: [{ properties: { GRAY_INDEX: 50 } }] }); }]]);
  assert.deepEqual(await noiseForStreet(env2, "ZZ1", "third-road", "Third Road", ["ZZ1 1AA"]), { pending: true });
  assert.equal(asked, 0);
});

test("noiseForStreet: a refusal part way along keeps the points already looked up when that is at least half", async () => {
  let n = 0;
  stubFetch([
    ["/postcodes", () => res(200, { result: ["1AA", "1AB", "1AD", "1AE"].map((x, i) => ({ query: "ZZ1 " + x, result: { postcode: "ZZ1 " + x, latitude: 52.5 + i / 1000, longitude: -1.9 } })) })],
    ["road-noise", () => (n++ < 2 ? res(200, { features: [{ properties: { GRAY_INDEX: 55 } }] }) : res(429, "slow down"))],
    ["noise-data", () => res(200, { features: [{ properties: { GRAY_INDEX: 0 } }] })],
  ]);
  const env = { AD: kv() };
  const v = await noiseForStreet(env, "ZZ1", "long-road", "Long Road", ["ZZ1 1AA", "ZZ1 1AB", "ZZ1 1AD", "ZZ1 1AE"]);
  assert.equal(v.pcs, 2);
  assert.equal(v.part, true);
  assert.deepEqual(v.road, { med: 55, max: 55, n: 2 });
});
