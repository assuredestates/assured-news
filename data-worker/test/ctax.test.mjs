import test from "node:test";
import assert from "node:assert/strict";
import { parseCtax, firstLine, ctaxForStreet, ctaxForHome, spend } from "../src/ctax.js";
import { kv, res, stubFetch } from "./helpers.mjs";

// Made-up streets, homes and charges only.
const reply = (pc, homes) => ({ status: "success", postcode: pc, council: "Middleton", year: "2026/27",
  council_tax: { band_a: "1,000.00", band_b: "1,166.67", band_c: "1,333.33", band_d: "1,500.00", band_e: "1,833.33", band_f: "2,166.67", band_g: "2,500.00", band_h: "3,000.00" },
  properties: homes.map(([a, b]) => ({ address: a + ", MIDDLETON, " + pc, band: b })) });

test("parse: charges as numbers, homes with a band", () => {
  const v = parseCtax(reply("ZZ1 1ZZ", [["1, TEST STREET", "A"], ["2, TEST STREET", "Z"]]));
  assert.equal(v.charges.A, 1000); assert.equal(v.charges.B, 1166.67);
  assert.equal(v.homes.length, 1);
  assert.equal(parseCtax({ status: "error", code: "X08" }), null);
});

test("first line of a typed address", () => {
  assert.equal(firstLine("5, Test Rd, Middleton"), "5 TEST ROAD");
  assert.equal(firstLine("Flat 2, 10 Test St"), "FLAT 2 10 TEST STREET");
  assert.equal(firstLine("12a Test Street, Middleton, ZZ1 1ZZ"), "12A TEST STREET");
});

test("street: counts only, this street's homes only, kept in KV; no key = nothing", async () => {
  const env = { AD: kv(), PROPERTYDATA_KEY: "pd_x" };
  const log = stubFetch([
    ["postcode=ZZ1%201ZZ", () => res(200, reply("ZZ1 1ZZ", [["1, TEST STREET", "A"], ["3, TEST STREET", "A"], ["2, OTHER ROAD", "D"]]))],
    ["postcode=ZZ1%202ZZ", () => res(200, reply("ZZ1 2ZZ", [["5, TEST STREET", "B"]]))],
  ]);
  const v = await ctaxForStreet(env, "ZZ1", "test-street", "Test Street", ["ZZ1 1ZZ", "ZZ1 2ZZ", "ZZ1 3ZZ"]);
  assert.deepEqual(v.bands, { A: 2, B: 1 });
  assert.deepEqual(v.charges, { A: 1000, B: 1166.67 });
  assert.equal(v.n, 3); assert.equal(v.council, "Middleton");
  assert.equal(JSON.stringify(v).includes("TEST STREET"), false, "no addresses leave the Worker");
  assert.equal(log.length, 2, "two postcodes at most");
  assert.equal(log[0].headers["X-API-Key"], "pd_x");
  assert.doesNotMatch(log[0].url, /pd_x/);
  await ctaxForStreet(env, "ZZ1", "test-street", "Test Street", ["ZZ1 1ZZ"]);
  assert.equal(log.length, 2, "second visit uses KV");
  assert.equal((await ctaxForStreet({ AD: kv() }, "ZZ1", "x-street", "X Street", ["ZZ1 1ZZ"])).none, true);
});

test("daily cap stops new lookups", async () => {
  const env = { AD: kv(), PROPERTYDATA_KEY: "k", CTAX_DAY: "2" };
  assert.equal(await spend(env), true);
  assert.equal(await spend(env), true);
  assert.equal(await spend(env), false);
  stubFetch([["council-tax", () => res(200, reply("ZZ1 1ZZ", [["1, TEST STREET", "A"]]))]]);
  assert.equal((await ctaxForStreet(env, "ZZ1", "test-street", "Test Street", ["ZZ1 1ZZ"])).pending, true);
});

test("home: band for the matching home only; whole-number match", async () => {
  const env = { AD: kv(), PROPERTYDATA_KEY: "k" };
  stubFetch([["council-tax", () => res(200, reply("ZZ1 1ZZ", [["12, TEST STREET", "C"], ["112, TEST STREET", "E"], ["12A, TEST STREET", "D"]]))]]);
  assert.equal((await ctaxForHome(env, "zz11zz", "12 Test Street, Middleton")).band, "C");
  assert.equal((await ctaxForHome(env, "ZZ1 1ZZ", "12a Test Street")).band, "D");
  const none = await ctaxForHome(env, "ZZ1 1ZZ", "99 Test Street");
  assert.equal(none.band, undefined);
  assert.deepEqual(none.bands, { C: 1, E: 1, D: 1 });
  assert.equal((await ctaxForHome(env, "nonsense", "1 Test Street")).none, true);
});
