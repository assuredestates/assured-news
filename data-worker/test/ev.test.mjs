import test from "node:test";
import assert from "node:assert/strict";
import { evFor, evSummary, ocmUrl } from "../src/ev.js";
import { kv, res, stubFetch } from "./helpers.mjs";

const C = { lat: 52.5, lng: -1.9 };
// Made-up sites around a made-up centre.
function poi(title, dLat, extra = {}) {
  return Object.assign({ DataProviderID: 1, AddressInfo: { Title: title, Town: "Sampletown", Latitude: C.lat + dLat, Longitude: C.lng }, UsageTypeID: 1, StatusTypeID: 50, NumberOfPoints: 2,
    Connections: [{ PowerKW: 7, Quantity: 2, StatusTypeID: 50 }] }, extra);
}
const LIST = [
  poi("Far car park", 0.02),
  poi("Near library", 0.001),
  poi("Rapid hub", 0.01, { DataProviderID: 18, NumberOfPoints: 4, Connections: [{ PowerKW: 150, Quantity: 4, StatusTypeID: 50 }, { PowerKW: 22, Quantity: 1, StatusTypeID: 50 }] }),
  poi("Staff only", 0.002, { UsageTypeID: 6 }),
  poi("Planned", 0.003, { StatusTypeID: 150 }),
  poi("Too far", 0.2),
  poi("Restricted access to Sample customers", 0.001),
  poi("Hotel", 0.001, { AddressInfo: { Title: "Hotel", AccessComments: "Guests only", Latitude: C.lat, Longitude: C.lng } }),
  { AddressInfo: { Title: "No place" } },
];

test("counts working public sites, nearest first, and spots rapid chargers", () => {
  const v = evSummary(LIST, C, "Sampletown");
  assert.equal(v.sites, 3);
  assert.equal(v.points, 8);
  assert.equal(v.rapid, 1);
  assert.deepEqual(v.near.map((s) => s.n), ["Near library", "Rapid hub", "Far car park"]);
  assert.equal(v.near[1].kw, 150);
  assert.equal(v.near[0].mi, 0.1);
  assert.deepEqual(v.prov, [1, 18]);
  assert.ok(!("dp" in v.near[0]));
  assert.deepEqual(evSummary([], C, "X"), { name: "X", none: true, r: 2 });
});

test("asks Open Charge Map around the place's centre, then keeps the answer", async () => {
  const log = stubFetch([
    ["/outcodes/ZZ1", () => res(200, { result: { latitude: 52.5, longitude: -1.9 } })],
    ["/v3/referencedata", () => res(200, { DataProviders: [{ ID: 1, Title: "Open Charge Map Contributors", License: "CC BY 4.0", WebsiteURL: "https://openchargemap.org" }, { ID: 18, Title: "Sample Registry", License: "Open Government Licence", WebsiteURL: "javascript:x" }] })],
    ["api.openchargemap.io", () => res(200, LIST)],
  ]);
  const env = { AD: kv(), OCM_KEY: "test-key" };
  const place = { key: "d:ZZ1", name: "ZZ1", parts: [{ d: "ZZ1" }] };
  const v = await evFor(env, place);
  assert.equal(v.sites, 3);
  assert.deepEqual(v.src, [{ n: "Open Charge Map Contributors", l: "CC BY 4.0", u: "https://openchargemap.org" }, { n: "Sample Registry", l: "Open Government Licence", u: "" }]);
  assert.ok(!("prov" in v));
  const ocm = log.filter((x) => x.url.includes("openchargemap") && x.url.includes("/poi"));
  assert.equal(ocm.length, 1);
  assert.match(ocm[0].url, /latitude=52\.50000&longitude=-1\.90000&distance=2&distanceunit=Miles/);
  await evFor(env, place);
  assert.equal(log.filter((x) => x.url.includes("openchargemap")).length, 2, "second answer from KV, providers fetched once");
});

test("nothing without a key, for counties, or when Open Charge Map fails", async () => {
  const place = { key: "d:ZZ2", name: "ZZ2", parts: [{ d: "ZZ2" }] };
  assert.deepEqual(await evFor({ AD: kv() }, place), { none: true });
  assert.deepEqual(await evFor({ AD: kv(), OCM_KEY: "k" }, { key: "c:x", name: "X", county: true, parts: [] }), { none: true });
  stubFetch([["/outcodes/ZZ2", () => res(200, { result: { latitude: 52.5, longitude: -1.9 } })], ["api.openchargemap.io", () => res(500, "no")]]);
  assert.deepEqual(await evFor({ AD: kv(), OCM_KEY: "k" }, place), { none: true });
  assert.match(ocmUrl(C, "a b"), /key=a%20b$/);
});
