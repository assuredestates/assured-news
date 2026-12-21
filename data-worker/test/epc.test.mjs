import test from "node:test";
import assert from "node:assert/strict";
import { matchesTyped, newestPerHome, extras, home, streetCounts, records } from "../src/epc.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up certificates in the shape of the register's search answer.
const C = (n, l1, l2, pc, band, date, uprn) => ({ certificateNumber: n, addressLine1: l1, addressLine2: l2, addressLine3: null, addressLine4: null, postcode: pc, postTown: "STOKE-ON-TRENT", currentEnergyEfficiencyBand: band, registrationDate: date, uprn });
const LIST = [
  C("0001-0001-0001-0001-0001", "12 Test Street", null, "ST4 9ZZ", "E", "2012-03-01", 100001),
  C("0001-0001-0001-0001-0002", "12 Test Street", null, "ST4 9ZZ", "D", "2019-03-12", 100001),
  C("0001-0001-0001-0001-0003", "14 Test Street", null, "ST4 9ZZ", "C", "2021-06-01", 100002),
  C("0001-0001-0001-0001-0004", "Flat 2", "16 Test Street", "ST4 9ZZ", "B", "2023-01-05", 100003),
  C("0001-0001-0001-0001-0005", "3 Other Road", null, "ST4 9ZZ", "G", "2015-01-05", 100004),
  C("0001-0001-0001-0001-0006", "121 Test Street", null, "ST4 9ZZ", "F", "2016-01-05", 100005),
];

test("matches what a visitor typed to the right certificate", () => {
  assert.equal(matchesTyped(LIST[1], "12 Test Street"), true);
  assert.equal(matchesTyped(LIST[1], "12, test st"), true);
  assert.equal(matchesTyped(LIST[5], "12 Test Street"), false, "121 is not 12");
  assert.equal(matchesTyped(LIST[3], "Flat 2, 16 Test Street"), true);
  assert.equal(matchesTyped(LIST[2], "12 Test Street"), false);
  assert.equal(matchesTyped(LIST[4], "Street"), false);
});

test("keeps the newest certificate per home", () => {
  const n = newestPerHome(LIST);
  assert.equal(n.length, 5);
  assert.equal(n.find((x) => x.uprn === 100001).currentEnergyEfficiencyBand, "D");
});

test("finds potential rating and floor area in a full certificate, whatever the layout", () => {
  assert.deepEqual(extras({ data: { assessment: { potentialEnergyEfficiencyBand: "c", totalFloorArea: "84.5", propertyType: "House", builtForm: "Mid-Terrace" } } }), { potential: "C", area: 85, ptype: "House", form: "Mid-Terrace" });
  assert.deepEqual(extras({ data: { energy_rating_potential: "B", total_floor_area: 61 } }), { potential: "B", area: 61 });
});

test("search answers in either shape", () => {
  assert.equal(records({ data: LIST }).length, 6);
  assert.equal(records({ data: { assessments: LIST } }).length, 6);
  assert.equal(records(null).length, 0);
});

test("a visitor's home by postcode and typed address", async () => {
  const log = stubFetch([
    ["/api/domestic/search?", () => res(200, { data: LIST, pagination: { totalRecords: 6 } })],
    ["/api/certificate?", () => res(200, { data: { potentialEnergyEfficiencyBand: "B", totalFloorArea: 84 } })],
  ]);
  const env = { EPC_TOKEN: "t0k" };
  const r = await home(env, { pc: "st49zz", a: "12 Test Street" });
  assert.equal(r.band, "D");
  assert.equal(r.date, "2019-03-12");
  assert.equal(r.until, "2029-03-12");
  assert.equal(r.potential, "B");
  assert.equal(r.area, 84);
  assert.equal(r.cert, "0001-0001-0001-0001-0002");
  assert.match(log[0].url, /postcode=ST4\+9ZZ/);
  assert.equal(log[0].headers.authorization, "Bearer t0k");
  assert.equal(log[0].headers.accept, "application/json");
});

test("a visitor's home by UPRN from the address finder", async () => {
  const log = stubFetch([
    ["uprn=000000100002", () => res(200, { data: [LIST[2]] })],
    ["/api/certificate?", () => res(500, "x")],
  ]);
  const r = await home({ EPC_TOKEN: "t" }, { pc: "ST4 9ZZ", u: "100002" });
  assert.equal(r.band, "C");
  assert.equal(log.length, 2);
});

test("no match, or two homes matching, shows nothing", async () => {
  stubFetch([["/api/domestic/search?", () => res(200, { data: LIST })]]);
  assert.deepEqual(await home({ EPC_TOKEN: "t" }, { pc: "ST4 9ZZ", a: "99 Nowhere Lane" }), { none: true, why: "notfound" });
  assert.equal((await home({ EPC_TOKEN: "t" }, { pc: "ST4 9ZZ", a: "Test Street" })).none, true);
  stubFetch([["/api/domestic/search?", () => res(404, {})]]);
  assert.equal((await home({ EPC_TOKEN: "t" }, { pc: "ST4 9ZZ", a: "12 Test Street" })).why, "notfound");
});

test("an old certificate is marked as run out", async () => {
  stubFetch([["/api/domestic/search?", () => res(200, { data: [C("9", "3 Other Road", null, "ST4 9ZZ", "G", "2012-01-05", 7)] })], ["/api/certificate?", () => res(404, {})]]);
  const r = await home({ EPC_TOKEN: "t" }, { pc: "ST4 9ZZ", a: "3 Other Road" });
  assert.equal(r.expired, true);
  assert.equal(r.until, "2022-01-05");
});

test("street counts: only that street, newest per home, counts only, stored", async () => {
  const env = { EPC_TOKEN: "t", AD: kv() };
  const log = stubFetch([["/api/domestic/search?", () => res(200, { data: LIST })]]);
  const v = await streetCounts(env, "ST4", "test-street", "Test Street", ["ST4 9ZZ"]);
  assert.equal(v.n, 4);
  assert.deepEqual(v.counts, { A: 0, B: 1, C: 1, D: 1, E: 0, F: 1, G: 0 });
  assert.equal(v.first, "2016"); assert.equal(v.last, "2023");
  const stored = env.AD.m.get("epc:s:ST4:test-street");
  assert.ok(stored && !/Test Street|ST4 9ZZ|100001/.test(stored), "no addresses kept");
  await streetCounts(env, "ST4", "test-street", "Test Street", ["ST4 9ZZ"]);
  assert.equal(log.length, 1, "second time from KV");
});

test("no token: nothing", async () => {
  assert.equal(await streetCounts({ AD: kv() }, "ST4", "x", "X", ["ST4 9ZZ"]), null);
  assert.deepEqual(await home({}, { pc: "ST4 9ZZ", a: "1 A Road" }), { none: true, why: "notfound" });
});
