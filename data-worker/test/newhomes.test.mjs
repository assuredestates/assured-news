// Made-up figures only.
import test from "node:test";
import assert from "node:assert/strict";
import { parseNew, parseBuild, newHomes, NH_LOOKUPS, NH_TOWNS, forget } from "../src/newhomes.js";

const sale = (i, o = {}) => ({ date: "2026-0" + (1 + (i % 8)) + "-10", price: 1, lat: 52.8 + i * 0.001, lng: -2.1, type: "detached_house", class: "new_build", sqf: 1000 + i * 10, price_per_sqf: 300 + i, ...o });
const reply = (rows) => ({ status: "success", data: { raw_data: rows } });
const many = (n, o) => Array.from({ length: n }, (_, i) => sale(i, o));
function kv() { const m = new Map(); return { m, get: async (k) => m.get(k) || null, put: async (k, v) => { m.set(k, v); } }; }

test("new homes only, of the right type", () => {
  const v = parseNew(reply([...many(11), ...many(20, { class: "old_stock", price_per_sqf: 100 }), ...many(20, { type: "flat", price_per_sqf: 900 })]), "detached_house");
  assert.deepEqual(v, { p: 305, lo: 303, hi: 308, s: 1050, n: 11, to: "2026-08" });
});
test("too few sales or too spread out shows nothing", () => {
  assert.deepEqual(parseNew(reply(many(9)), "detached_house"), { n: 9 });
  assert.equal(parseNew(reply(many(12).map((r, i) => ({ ...r, lat: 52 + i * 0.1 }))), "detached_house").p, undefined);
  assert.deepEqual(parseNew({ status: "error" }, "flat"), { n: 0 });
});
test("cost to build", () => {
  assert.deepEqual(parseBuild({ status: "success", data: { cost_per_sqf: 173 } }), { c: 173 });
  assert.deepEqual(parseBuild({ status: "success", data: { cost_per_sqf: 0 } }), { n: 0 });
});
test("fills a few at a time, pauses between, then spends nothing until 45 days have passed", async () => {
  const env = { PROPERTYDATA_KEY: "k", AD: kv() }; let calls = 0, now = 1e12;
  const f = async (u) => { calls++; return { json: async () => (u.includes("build-cost") ? { status: "success", data: { cost_per_sqf: 200 } } : u.includes("=flat") ? { status: "error", code: "X08" } : reply(many(12, { type: /type=([^&]+)/.exec(u)[1] }))) }; };
  assert.equal((await newHomes(env, f, now)).pending, NH_LOOKUPS.length - 9);
  await newHomes(env, f, now + 1000); assert.equal(calls, 9);
  let v; for (let i = 0; i < 20; i++) v = await newHomes(env, f, (now += 71000));
  assert.equal(calls, NH_LOOKUPS.length); assert.equal(v.pending, 0);
  assert.equal(Object.keys(v.towns).length, Object.keys(NH_TOWNS).length);
  assert.equal(v.towns.stafford.medium, 200); assert.equal(v.towns.stafford.D.n, 12); assert.equal(v.towns.stafford.F, undefined);
  assert.ok(![...env.AD.m.values()].join().includes("52.8"));
  forget();
  const bad = async () => { calls++; throw new Error("down"); };
  v = await newHomes(env, bad, now + 50 * 86400000); assert.equal(v.towns.stafford.medium, 200);
  v = await newHomes(env, bad, now + 59 * 86400000); assert.deepEqual(v.towns, {});
});
test("a refused lookup does not hold up the rest or lose the figures beside it", async () => {
  forget(); const env = { PROPERTYDATA_KEY: "k", AD: kv() }; let refused = 0, now = 2e12, v;
  const f = async (u) => ({ json: async () => (u.includes("build-cost") ? (refused++, { status: "error", code: "X10" }) : reply(many(12, { type: /type=([^&]+)/.exec(u)[1] }))) });
  for (let i = 0; i < 25; i++) v = await newHomes(env, f, (now += 71000));
  assert.equal(refused, 44); assert.equal(v.pending, 44); assert.equal(v.towns.worcester.F.n, 12);
});
test("no key, no figures", async () => assert.deepEqual(await newHomes({}), { none: true }));
test("the towns match the developers page", async () => {
  const { readFileSync } = await import("node:fs");
  const p = JSON.parse(readFileSync(new URL("../../site-blocks/developers/prices.json", import.meta.url)));
  assert.deepEqual(Object.fromEntries(p.towns.map((t) => [t.slug, "DSTF".split("").filter((k) => t[k]).join("")])), Object.fromEntries(Object.entries(NH_TOWNS).map(([s, v]) => [s, Object.keys(v).join("")])));
});
