import test from "node:test";
import assert from "node:assert/strict";
import { bestDown, totals, placeTotals } from "../src/broadband.js";
import { placeForPath, districtPostcodes, streetInfo } from "../src/sitedata.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up site data in the shape of site-data/ in the repository.
const INDEX = { towns: [{ slug: "testtown", name: "Testtown" }], places: [{ slug: "middleton", name: "Middleton", districts: ["ZZ1"] }], districts: [{ d: "ZZ1", town: "testtown" }, { d: "ZZ2", town: "testtown" }] };
const TOWN = { dists: [{ d: "ZZ1" }, { d: "ZZ2" }] };
const PLACE = { slug: "middleton", sectors: { ZZ1: "12" } };
const sale = (inward, street) => [20260101, 100000, inward, "T", "F", 0, "1", "", street, "A"];
const SOLD = (d) => ({ d, s: [sale("1AA", "TEST STREET"), sale("1AA", "TEST STREET"), sale("1AB", "TEST STREET"), sale("2AB", "OTHER ROAD"), sale("3XY", "FAR LANE"), sale("9ZZ", "BAD")] });
const STREETS = { streets: { "test-street": { s: "Test Street", pc: "ZZ1 1AA" } } };
function siteRoutes() {
  return [
    ["reports/index.json", () => res(200, INDEX)],
    ["reports/town/testtown.json", () => res(200, TOWN)],
    ["reports/place/middleton.json", () => res(200, PLACE)],
    ["reports/street/ZZ1.json", () => res(200, STREETS)],
    [/sold\/(ZZ\d)\.json/, (u) => res(200, SOLD(u.match(/sold\/(ZZ\d)/)[1]))],
  ];
}
const premises = (speeds) => ({ PostCode: "X", Availability: speeds.map((s, i) => ({ UPRN: i, MaxBbPredictedDown: 10, MaxSfbbPredictedDown: s >= 30 ? Math.min(s, 80) : -1, MaxUfbbPredictedDown: s >= 300 ? s : -1, MaxPredictedDown: s })) });

test("best speed per home ignores Ofcom's -1 (no prediction)", () => {
  assert.equal(bestDown({ MaxPredictedDown: -1, MaxSfbbPredictedDown: 80, MaxBbPredictedDown: 12 }), 80);
  assert.equal(bestDown({ MaxPredictedDown: -1 }), -1);
});

test("totals", () => {
  assert.deepEqual(totals([1000, 1000, 330, 80, 8]), { n: 5, gig: 2, ultra: 3, sf: 4, med: 330, top: 1000 });
});

test("pages map to the right places", async () => {
  stubFetch(siteRoutes());
  const env = { DATA_URL: "https://data.example/site-data" };
  assert.deepEqual(await placeForPath(env, "/house-prices/zz1"), { key: "d:ZZ1", name: "ZZ1", parts: [{ d: "ZZ1", sectors: "" }] });
  assert.deepEqual(await placeForPath(env, "/estate-agents-middleton"), { key: "p:middleton", name: "Middleton", parts: [{ d: "ZZ1", sectors: "12" }] });
  assert.deepEqual((await placeForPath(env, "/estate-agents-testtown/")).parts.map((p) => p.d), ["ZZ1", "ZZ2"]);
  assert.equal(await placeForPath(env, "/estate-agents-nowhere"), null);
  assert.equal(await placeForPath(env, "/house-prices/zz1/test-street"), null);
  assert.equal(await placeForPath(env, "/house-prices/zz9"), null);
});

test("postcodes by sales, sectors respected; a street's postcodes", async () => {
  stubFetch(siteRoutes());
  const env = { DATA_URL: "https://data.example/site-data" };
  assert.deepEqual(await districtPostcodes(env, "ZZ1", ""), ["ZZ1 1AA", "ZZ1 1AB", "ZZ1 2AB", "ZZ1 3XY", "ZZ1 9ZZ"]);
  assert.deepEqual(await districtPostcodes(env, "ZZ1", "12"), ["ZZ1 1AA", "ZZ1 1AB", "ZZ1 2AB"]);
  assert.deepEqual(await streetInfo(env, "ZZ1", "test-street"), { name: "Test Street", postcodes: ["ZZ1 1AA", "ZZ1 1AB"] });
  assert.equal(await streetInfo(env, "ZZ1", "no-street"), null);
});

test("a town fills in a few districts per visit, then shows; Ofcom key sent as a header", async () => {
  const env = { DATA_URL: "https://data.example/site-data", OFCOM_KEY: "k3y", AD: kv() };
  const log = stubFetch(siteRoutes().concat([["api-proxy.ofcom.org.uk/broadband/coverage/", () => res(200, premises([1000, 1000, 1000, 350, 70, 20]))]]));
  const place = await placeForPath(env, "/estate-agents-testtown");
  const first = await placeTotals(env, place, 1);
  assert.equal(first.pending, true, "one district of two is not enough");
  const second = await placeTotals(env, place, 1);
  assert.equal(second.pending, undefined);
  assert.equal(second.homes, 60);
  assert.equal(second.gig, 50); assert.equal(second.ultra, 67); assert.equal(second.sf, 83);
  assert.equal(second.top, 1000);
  const ofcom = log.filter((x) => x.url.includes("ofcom"));
  assert.equal(ofcom.length, 10, "five postcodes in each of two districts");
  assert.equal(ofcom[0].headers["ocp-apim-subscription-key"], "k3y");
  assert.match(ofcom[0].url, /coverage\/ZZ11AA$/);
  const n = log.length;
  await placeTotals(env, place, 3);
  assert.equal(log.length, n, "third visit from KV only");
});

test("Ofcom refusing most postcodes: nothing stored or shown", async () => {
  const env = { DATA_URL: "https://data.example/site-data", OFCOM_KEY: "bad", AD: kv() };
  stubFetch(siteRoutes().concat([["api-proxy.ofcom.org.uk", () => res(401, { message: "no" })]]));
  const place = await placeForPath(env, "/house-prices/zz1");
  assert.equal((await placeTotals(env, place, 3)).pending, true);
  assert.equal(env.AD.m.size, 0);
});
