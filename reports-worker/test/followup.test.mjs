import test from "node:test";
import assert from "node:assert/strict";
import * as fu from "../src/followup.js";
import { stopPage } from "../src/render.js";

function fakeKV() {
  const m = new Map();
  return { m,
    async get(k, type) { const e = m.get(k); if (!e) return null; return type === "json" ? JSON.parse(e.v) : e.v; },
    async put(k, v, o = {}) { m.set(k, { v: String(v), ttl: o.expirationTtl || 0 }); },
    async delete(k) { m.delete(k); },
    async list({ prefix }) { return { keys: [...m.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })) }; } };
}
const NOW = Date.UTC(2026, 11, 21, 10, 0, 0);
const ITEM = { e: "Someone@Example.com", pc: "ZZ1 1ZZ", t: "T", b: "2", lo: 125000, hi: 155000, n: 9, m: 12 };
const post = (body) => new Request("https://x.test/house-prices/fu/add", { method: "POST", headers: { "content-type": "application/json" }, body });

test("follow-up: only a signed, well-formed request books one, and only one per address", async () => {
  const PD = fakeKV(), env = { PD, PROPERTYDATA_KEY: "test-key" };
  assert.equal((await fu.add(env, post(JSON.stringify({ ts: NOW / 1000, item: JSON.stringify(ITEM), sig: "x".repeat(43) })), NOW)).status, 403, "bad signature");
  assert.equal((await fu.add({ PD, PROPERTYDATA_KEY: "other" }, post(await fu.seal(env, ITEM, NOW)), NOW)).status, 403, "signed with another key");
  assert.equal((await fu.add(env, post(await fu.seal(env, ITEM, NOW - 10 * 60 * 1000)), NOW)).status, 403, "old message");
  assert.equal((await fu.add(env, post(await fu.seal(env, { ...ITEM, e: "not an email" }, NOW)), NOW)).status, 403, "bad address");
  assert.equal((await fu.add(env, post(await fu.seal(env, { ...ITEM, note: "<b>hi</b>", lo: "abc" }, NOW)), NOW)).status, 403, "bad number");
  assert.equal(PD.m.size, 0);
  const a = await (await fu.add(env, post(await fu.seal(env, { ...ITEM, note: "free text is dropped" }, NOW)), NOW)).json();
  assert.deepEqual(a, { ok: true, booked: true });
  const key = [...PD.m.keys()].find((k) => k.startsWith("fu:"));
  assert.match(key, /^fu:20261228:[0-9a-f]{16}$/, "due a week later");
  const kept = JSON.parse(PD.m.get(key).v);
  assert.equal(kept.note, undefined); assert.equal(kept.due, NOW / 1000 + 7 * 86400); assert.equal(PD.m.get(key).ttl, 14 * 86400);
  const b = await (await fu.add(env, post(await fu.seal(env, { ...ITEM, e: "someone@example.com " }, NOW)), NOW)).json();
  assert.deepEqual(b, { ok: true, booked: false, why: "have" }, "same address, any capitals: not twice");
  assert.equal([...PD.m.keys()].filter((k) => k.startsWith("fu:")).length, 1);
});

test("follow-up: sent once when due, kept for a retry when sending fails, dropped after three tries", async () => {
  const PD = fakeKV(), env = { PD, PROPERTYDATA_KEY: "test-key" }, base = "https://x.test";
  await fu.add(env, post(await fu.seal(env, ITEM, NOW)), NOW);
  const sent = [];
  const okSend = async (body) => { sent.push(JSON.parse(body)); return true; };
  assert.deepEqual(await fu.run(env, base, okSend, NOW + 6 * 86400 * 1000), { sent: 0, failed: 0 }, "not before the week is up");
  const WEEK = NOW + 7 * 86400 * 1000 + 60000;
  assert.deepEqual(await fu.run(env, base, async () => false, WEEK), { sent: 0, failed: 1 });
  assert.equal([...PD.m.keys()].filter((k) => k.startsWith("fu:")).length, 1, "kept for another try");
  assert.deepEqual(await fu.run(env, base, okSend, WEEK + 1000), { sent: 0, failed: 0 }, "claimed: not twice within ten minutes");
  for (const k of [...PD.m.keys()]) if (k.startsWith("fc:")) PD.m.delete(k);
  assert.deepEqual(await fu.run(env, base, okSend, WEEK + 3600000), { sent: 1, failed: 0 });
  assert.equal(sent.length, 1);
  const item = await fu.unseal(env, sent[0], WEEK + 3600000);
  assert.equal(item.e, "Someone@Example.com"); assert.equal(item.lo, 125000);
  assert.match(item.stop, /^https:\/\/x\.test\/house-prices\/fu\/stop\?h=[0-9a-f]{40}&s=[A-Za-z0-9_-]{43}$/);
  assert.equal([...PD.m.keys()].filter((k) => k.startsWith("fu:") || k.startsWith("fp:")).length, 0, "the address is removed once sent");
  for (const k of [...PD.m.keys()]) if (k.startsWith("fc:")) PD.m.delete(k);
  assert.deepEqual(await fu.run(env, base, okSend, WEEK + 7200000), { sent: 0, failed: 0 }, "never a second email");
  // three failures drop it
  const PD2 = fakeKV(), env2 = { PD: PD2, PROPERTYDATA_KEY: "test-key" };
  await fu.add(env2, post(await fu.seal(env2, ITEM, NOW)), NOW);
  for (let i = 0; i < 3; i++) { await fu.run(env2, base, async () => { throw new Error("down"); }, WEEK + i * 3600000); for (const k of [...PD2.m.keys()]) if (k.startsWith("fc:")) PD2.m.delete(k); }
  assert.equal([...PD2.m.keys()].filter((k) => k.startsWith("fu:")).length, 0);
});

test("follow-up: the unsubscribe link stops a booked email and blocks that address for good", async () => {
  const PD = fakeKV(), env = { PD, PROPERTYDATA_KEY: "test-key" }, base = "https://x.test";
  await fu.add(env, post(await fu.seal(env, ITEM, NOW)), NOW);
  const h = await fu.hashOf("someone@example.com");
  const good = new URL(await fu.stopUrl(env, base, h));
  const bad = new URL(good); bad.searchParams.set("h", await fu.hashOf("other@example.com"));
  assert.equal(await fu.stop(env, bad), false, "a link for another address is refused");
  assert.equal([...PD.m.keys()].filter((k) => k.startsWith("fu:")).length, 1);
  assert.equal(await fu.stop(env, good), true);
  assert.equal([...PD.m.keys()].filter((k) => k.startsWith("fu:") || k.startsWith("fp:")).length, 0);
  assert.ok(!PD.m.get("fx:" + h).v.includes("@"), "only a hash is kept");
  const again = await (await fu.add(env, post(await fu.seal(env, ITEM, NOW + 40 * 86400 * 1000)), NOW + 40 * 86400 * 1000)).json();
  assert.deepEqual(again, { ok: true, booked: false, why: "stopped" });
  const sent = [];
  await fu.run(env, base, async (b) => { sent.push(b); return true; }, NOW + 8 * 86400 * 1000);
  assert.equal(sent.length, 0);
  assert.match(stopPage(true).main, /will not add it again/); assert.equal(stopPage(false).status, 400);
});
