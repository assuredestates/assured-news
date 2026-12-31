import test from "node:test";
import assert from "node:assert/strict";
import { gzipSync } from "node:zlib";
import { decodeAll, districtFrom, bbDistrict, bbForPostcode, bbForStreet, summarise } from "../src/bbpc.js";
import { parsePlanApps, outcome, planForPostcode, planForStreet } from "../src/planapps.js";
import { kv } from "./helpers.mjs";

// All figures here are made up.
const BLOB = { v: "2026-07", pub: "2026-12-01", d: {
  B1: { "1AA": [100, 100, 100, 100, 0], "1AB": [0, 0, 50, 100, 0] },
  B10: { "0AA": [10, 10, 20, 90, 5] },
  WS13: { "6EU": [80, 80, 90, 100, 0], "6EX": [0, 0, 0, 96, 4] },
} };
const b64 = gzipSync(Buffer.from(JSON.stringify(BLOB))).toString("base64");
const env = () => { const AD = kv(); AD.m.set("bbpc:all", b64); return { AD }; };

test("broadband: one district is cut out of the download without mixing up B1 and B10", async () => {
  const txt = await decodeAll(b64);
  assert.deepEqual(districtFrom(txt, "B1").p, BLOB.d.B1);
  assert.deepEqual(districtFrom(txt, "B10").p, BLOB.d.B10);
  assert.equal(districtFrom(txt, "B1").v, "2026-07");
  assert.equal(districtFrom(txt, "ST5"), null);
});

test("broadband: a postcode lookup saves its district as a small key", async () => {
  const e = env();
  const v = await bbForPostcode(e, "ws136eu");
  assert.equal(v.pc, "WS13 6EU");
  assert.deepEqual(v.v, { gig: 80, u300: 80, u100: 90, sf: 100, nod: 0 });
  assert.equal(v.area.gig, 40);
  assert.ok(e.AD.m.has("bbpc:WS13"));
  assert.equal(e.AD.m.has("bbpc:B1"), false);
  assert.equal((await bbForPostcode(e, "WS13 9ZZ")).why, "unknown");
  assert.equal((await bbForPostcode(e, "nonsense")).why, "pc");
  assert.equal((await bbForPostcode({ AD: kv() }, "DE13 0AA")).why, "area");
});

test("broadband: a street averages its own postcodes and ignores other districts", async () => {
  const v = await bbForStreet(env(), "B1", "Test Street", ["B1 1AA", "B1 1AB", "B10 0AA", "junk"]);
  assert.equal(v.pcs.length, 2);
  assert.equal(v.all.gig, 50);
  assert.equal(v.all.allGig, 1);
  assert.equal(v.all.noGig, 1);
  assert.equal((await bbForStreet(env(), "B1", "X", ["B10 0AA"])).none, true);
  assert.equal(summarise([]), null);
});

const PA = { status: "success", data: { planning_applications: [
  { reference: "21/0001/FUL", address: "1 Test Road Lichfield Staffordshire WS13 6EU", proposal: "Single storey rear extension", category: "Home improvement",
    type: "Full", authority: "Lichfield", distance: 0.04, url: "https://planning.example.gov.uk/app/1", status: "Decided",
    decision: { text: "Approved", rating: "positive" }, dates: { received_at: "2025-03-01", decided_at: "2025-05-02" } },
  { reference: "21/0002/FUL", address: "2 Test Road", proposal: "Two new houses", category: "Small residential", distance: "0.2",
    url: "javascript:alert(1)", decision: { text: "Refused", rating: "negative" }, dates: { received_at: "2025-01-01", decided_at: "2025-02-01" } },
  { reference: "21/0003/HH", address: "3 Test Road", proposal: "Loft conversion", category: "Home improvement", url: "http://insecure.example/3",
    decision: {}, dates: { received_at: "2026-11-01", decided_at: null } },
  { reference: "21/0004/HH", address: "4 Test Road", proposal: "Porch", category: "Home improvement", status: "Withdrawn",
    decision: { text: "Withdrawn" }, dates: { received_at: "2026-01-01", decided_at: "2026-02-01" } },
] } };

test("planning applications: outcomes, counts and only https council links", () => {
  const v = parsePlanApps(PA);
  assert.equal(v.n, 4);
  assert.deepEqual([v.a, v.r, v.p, v.w], [1, 1, 1, 1]);
  assert.equal(v.homes, 3);
  assert.equal(v.items[0].addr, "1 Test Road Lichfield");
  assert.equal(v.items[0].url, "https://planning.example.gov.uk/app/1");
  assert.equal(v.items[1].url, null);
  assert.equal(v.items[2].url, null);
  assert.equal(v.items[1].mi, 0.2);
  assert.equal(v.items[1].cat, "New homes, small scheme");
  assert.equal(parsePlanApps({ status: "error" }), null);
  assert.equal(outcome({ decision: { text: "Application withdrawn", rating: "positive" } }), "w");
});

test("planning applications: a postcode lookup stops at the daily cap and is kept", async () => {
  const e = { AD: kv(), PROPERTYDATA_KEY: "k", PLAN_DAY: "1" };
  let calls = 0;
  const f = async () => { calls++; return new Response(JSON.stringify(PA)); };
  const v = await planForPostcode(e, "WS13 6EU", f);
  assert.equal(v.n, 4);
  assert.equal(v.pc, "WS13 6EU");
  assert.equal((await planForPostcode(e, "WS13 6EU", f)).n, 4);
  assert.equal(calls, 1);
  assert.equal((await planForPostcode(e, "WS13 6EX", f)).pending, true);
  assert.equal(calls, 1);
  const x = await planForPostcode({ AD: kv(), PROPERTYDATA_KEY: "k" }, "ZZ1 1ZZ", async () => new Response(JSON.stringify({ status: "error", code: "X07" })));
  assert.equal(x.why, "unknown");
});

test("planning applications: street lookups never read or write the planning box's plan: keys", async () => {
  const AD = kv();
  AD.m.set("plan:B1:test-street", JSON.stringify({ at: Date.now(), v: { name: "Test Street", ca: [], lb: { n: 2 } } }));
  const e = { AD, PROPERTYDATA_KEY: "k" };
  const v = await planForStreet(e, "B1", "test-street", "Test Street", ["B1 1AA"], async () => new Response(JSON.stringify(PA)));
  assert.equal(v.n, 4);
  assert.equal(JSON.parse(AD.m.get("plan:B1:test-street")).v.lb.n, 2);
  assert.ok(AD.m.has("papp:B1:test-street"));
  assert.equal([...AD.m.keys()].some((k) => k.startsWith("plan:") && k !== "plan:B1:test-street"), false);
});
