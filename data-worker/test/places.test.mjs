import test from "node:test";
import assert from "node:assert/strict";
import { nearestPlaces, placesFor, placesForStreet } from "../src/places.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up places only. One degree of latitude is about 69 miles.
const AT = { lat: 52.5, lng: -1.9 };
const PLACES = {
  built: "2030-01-06", src: "osm",
  s: [["Big Shop", 52.505, -1.9], ["Small Shop", 52.52, -1.9], ["Far Shop", 52.6, -1.9]],
  p: [["Town Park", 52.501, -1.9]],
  ph: [],
  pub: [["The Anchor", 52.502, -1.9], ["The Bell", 52.503, -1.9]],
  ae: [["Sample General Hospital", 52.6, -1.9], ["Far Hospital", 52.95, -1.9], ["County Hospital", 52.62, -1.9]],
};
const NHS = { built: "2030-01-06", g: [["Near Surgery", 52.504, -1.9, "ZZ1 1AA"]], d: [] };

test("nearest places: counted within a mile, nearest first, nothing over 3 miles", () => {
  const v = nearestPlaces(PLACES.s, AT);
  assert.equal(v.n, 1);
  assert.deepEqual(v.near.map((x) => x.n), ["Big Shop", "Small Shop"]);
  assert.ok(v.near[0].mi >= 0.3 && v.near[0].mi <= 0.4);
  assert.deepEqual(nearestPlaces([], AT), { n: 0, near: [] });
});

test("placesFor: towns get all four lists; counties get none", async () => {
  stubFetch([
    ["/outcodes/ZZ1", () => res(200, { result: { latitude: 52.5, longitude: -1.9 } })],
    ["/area/places.json", () => res(200, PLACES)],
  ]);
  const env = { AD: kv(), DATA_URL: "https://data.example/site-data" };
  const v = await placesFor(env, { key: "d:ZZ1", name: "ZZ1", parts: [{ d: "ZZ1" }] });
  assert.equal(v.name, "ZZ1");
  assert.equal(v.pub.n, 2);
  assert.equal(v.p.near[0].n, "Town Park");
  assert.deepEqual(v.ph, { n: 0, near: [] });
  assert.deepEqual(v.ae.map((x) => x.n), ["Sample General Hospital", "County Hospital, Stafford"], "A&E over 25 miles away is left out; town added to plain names");
  assert.deepEqual(await placesFor(env, { key: "c:x", name: "X", county: true, parts: [] }), { none: true });
});

test("placesForStreet: the nearest of each plus the nearest GP, kept 30 days", async () => {
  stubFetch([
    ["/postcodes", () => res(200, { result: [{ query: "ZZ1 1AA", result: { postcode: "ZZ1 1AA", latitude: 52.5, longitude: -1.9 } }] })],
    ["/area/places.json", () => res(200, PLACES)],
    ["/area/nhs.json", () => res(200, NHS)],
  ]);
  const env = { AD: kv(), DATA_URL: "https://data2.example/site-data" };
  const v = await placesForStreet(env, "ZZ1", "sample-road", "Sample Road", ["ZZ1 1AA"]);
  assert.equal(v.name, "Sample Road");
  assert.equal(v.near.s.n, "Big Shop");
  assert.equal(v.near.gp.n, "Near Surgery");
  assert.equal(v.near.ph, undefined);
  assert.equal(v.near.ae.n, "Sample General Hospital", "nearest A&E, up to 25 miles away");
  assert.ok(env.AD.m.has("places3:ZZ1:sample-road"));
});
