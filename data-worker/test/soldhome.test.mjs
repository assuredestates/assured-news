import { test } from "node:test";
import assert from "node:assert/strict";
import { splitPostcode, salesAt, matches, pickHome, soldForHome } from "../src/soldhome.js";

// Made-up sales at a made-up postcode.
const HIST = { d: "TE1", y: [1995, 2023], p: { "1AA": {
  "EXAMPLE ROAD": [[202306, 150000, "TF", "12", ""], [200104, 61000, "TF", "12", ""], [201905, 99000, "FL", "10", "FLAT 3"], [201802, 210000, "SF", "14", ""]],
  "SAMPLE LANE": [[201511, 180000, "SF", "12", ""]],
  "": [[200901, 300000, "DF", "ROSE COTTAGE", ""]],
} } };
const RECENT = { d: "TE1", u: 20261030, s: [[20250917, 199950, "1AA", "T", "F", 0, "12", "", "EXAMPLE ROAD", "A"], [20250101, 120000, "2BB", "T", "F", 0, "12", "", "EXAMPLE ROAD", "A"]] };

test("sold home: postcode split", () => {
  assert.deepEqual(splitPostcode("te11aa"), { d: "TE1", s: "1AA", pc: "TE1 1AA" });
  assert.equal(splitPostcode("TE1"), null);
});

test("sold home: both files are read, only this postcode", () => {
  const all = salesAt(HIST, RECENT, "1AA");
  assert.equal(all.length, 7);
  assert.deepEqual(all.find((x) => x.ym === 202509), { street: "EXAMPLE ROAD", paon: "12", saon: "", ym: 202509, price: 199950, code: "TF" });
});

test("sold home: matching an address", () => {
  const s12 = { street: "EXAMPLE ROAD", paon: "12", saon: "" }, flat = { street: "EXAMPLE ROAD", paon: "10", saon: "FLAT 3" };
  assert.equal(matches(s12, "12 Example Road, Testtown"), true);
  assert.equal(matches(s12, "12 Sample Lane"), false);
  assert.equal(matches(s12, "14 Example Road"), false);
  assert.equal(matches(flat, "10 Example Road"), false, "the whole building is not the flat");
  assert.equal(matches(flat, "Flat 3, 10 Example Road"), true);
  assert.equal(matches({ street: "", paon: "ROSE COTTAGE", saon: "" }, "Rose Cottage, Testtown"), true);
  assert.equal(matches(s12, "Example Road"), false, "no number, no name: no match");
});

test("sold home: one home's sales, newest first; several homes or none say so", () => {
  const all = salesAt(HIST, RECENT, "1AA");
  const v = pickHome(all, "12 Example Road");
  assert.equal(v.home, "12 Example Road");
  assert.deepEqual(v.sales.map((x) => x.ym), [202509, 202306, 200104]);
  assert.deepEqual(v.sales[0], { ym: 202509, price: 199950, type: "T", tenure: "F", newBuild: false });
  assert.deepEqual(pickHome(all, "12"), { none: true, why: "several", homes: 2 });
  assert.deepEqual(pickHome(all, "99 Example Road"), { none: true, why: "nomatch", atPostcode: 7 });
});

test("sold home: reads the two files, ignores the postcode inside the typed address", async () => {
  const seen = [];
  const f = async (url) => { seen.push(url); return { ok: true, json: async () => (url.includes("sold-history/") ? HIST : RECENT) }; };
  const v = await soldForHome({ DATA_URL: "https://example.test/site-data" }, "TE1 1AA", "12 Example Road, Testtown, TE1 1AA", f);
  assert.equal(v.home, "12 Example Road"); assert.equal(v.sales.length, 3); assert.equal(v.from, 1995); assert.equal(v.to, 20261030);
  assert.ok(seen.some((u) => u.endsWith("/sold-history/TE1.json")) && seen.some((u) => u.endsWith("/sold/TE1.json")));
  assert.deepEqual(await soldForHome({}, "nonsense", "12 Example Road"), { none: true, why: "input" });
});
