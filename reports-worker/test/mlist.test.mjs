import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as ml from "../src/mlist.js";
import * as mlp from "../src/mlpages.js";

function fakeKV() {
  const m = new Map();
  return { m,
    async get(k, type) { const e = m.get(k); if (!e) return null; return type === "json" ? JSON.parse(e.v) : e.v; },
    async put(k, v, o = {}) { m.set(k, { v: String(v), ttl: o.expirationTtl || 0 }); },
    async delete(k) { m.delete(k); },
    async list({ prefix, cursor, limit = 1000 }) {
      const all = [...m.keys()].filter((k) => k.startsWith(prefix)).sort(), from = cursor ? +cursor : 0, keys = all.slice(from, from + limit);
      return { keys: keys.map((name) => ({ name })), list_complete: from + limit >= all.length, cursor: String(from + limit) };
    } };
}
const read = (p) => JSON.parse(readFileSync(new URL("../../" + p, import.meta.url), "utf8"));
const INDEX = read("site-data/reports/index.json");
const base = "https://x.test";
// Thursday 3 December 2026, 05:30 UTC: the day the monthly figures refresh.
const NOW = Date.UTC(2026, 11, 3, 5, 30);
const post = (path, body, ct = "application/json") => new Request(base + path, { method: "POST", headers: { "content-type": ct }, body });
const env0 = () => ({ PD: fakeKV(), PROPERTYDATA_KEY: "test-key" });
const tick = (o = {}) => ({ e: "Sam.Smith@Example.com", first: "sam smith", pc: "st4 7lp", src: "enquiry", w: "monthly-v1", ...o });

test("ticked box: only a signed, well-formed message adds someone, and the record says where and what they saw", async () => {
  const env = env0();
  assert.equal((await ml.add(env, post("/house-prices/ml/add", JSON.stringify({ ts: NOW / 1000, item: JSON.stringify(tick()), sig: "x".repeat(43) })), NOW)).status, 403, "bad signature");
  assert.equal((await ml.add({ ...env, PROPERTYDATA_KEY: "other" }, post("/house-prices/ml/add", await ml.seal(env, tick(), NOW)), NOW)).status, 403, "other key");
  assert.equal((await ml.add(env, post("/house-prices/ml/add", await ml.seal(env, tick(), NOW - 600000)), NOW)).status, 403, "old message");
  assert.equal((await ml.add(env, post("/house-prices/ml/add", await ml.seal(env, tick({ w: "made-up" }), NOW)), NOW)).status, 403, "unknown wording");
  assert.equal((await ml.add(env, post("/house-prices/ml/add", await ml.seal(env, tick({ src: "signup", w: "signup-v1" }), NOW)), NOW)).status, 403, "sign-ups must confirm first");
  assert.equal(env.PD.m.size, 0);
  const r = await (await ml.add(env, post("/house-prices/ml/add", await ml.seal(env, tick(), NOW)), NOW)).json();
  assert.deepEqual(r, { ok: true, added: true });
  const rec = JSON.parse(env.PD.m.get("ml:" + (await ml.hashOf("sam.smith@example.com"))).v);
  assert.equal(rec.first, "Sam"); assert.equal(rec.d, "ST4"); assert.equal(rec.asked[0].w, "monthly-v1"); assert.equal(rec.asked[0].src, "enquiry");
  assert.equal(rec.since, new Date(NOW).toISOString());
  assert.equal(env.PD.m.get("ml:" + (await ml.hashOf("sam.smith@example.com"))).ttl, 0, "kept until they unsubscribe");
});

test("a buyer's areas pick their town when there is no postcode", async () => {
  assert.equal(ml.townIn("Stoke, Lichfield", INDEX.towns), "stoke-on-trent");
  assert.equal(ml.townIn("lichfield or sutton coldfield", INDEX.towns), "lichfield");
  assert.equal(ml.townIn("somewhere else", INDEX.towns), "");
  const env = env0();
  await ml.add(env, post("/house-prices/ml/add", await ml.seal(env, { e: "b@example.com", first: "Bo", src: "register", w: "news-v1", areas: "Walsall and Wolverhampton" }, NOW)), NOW, INDEX.towns);
  assert.equal(JSON.parse(env.PD.m.get("ml:" + (await ml.hashOf("b@example.com"))).v).t, "walsall");
});

test("sign-up box: confirm email first, on the list only after the Confirm press, one confirm email a day", async () => {
  const env = env0(), sent = [];
  const send = async (to, mail) => { sent.push({ to, mail }); return true; };
  const item = { e: "new@example.com", pc: "", t: "stoke-on-trent", src: "signup", w: "signup-v1" };
  const r = await (await ml.signup(env, post("/house-prices/ml/signup", await ml.seal(env, item, NOW)), base, send, NOW)).json();
  assert.deepEqual(r, { ok: true, state: "sent" });
  assert.equal(sent.length, 1); assert.equal(sent[0].to, "new@example.com");
  const h = await ml.hashOf("new@example.com");
  assert.equal(env.PD.m.has("ml:" + h), false, "not on the list yet");
  assert.equal(env.PD.m.get("mp:" + h).ttl, 3 * 86400);
  const url = new URL(/(https:\/\/x\.test\/house-prices\/ml\/confirm\?[^"\s]+)/.exec(sent[0].mail.text)[1]);
  await ml.signup(env, post("/house-prices/ml/signup", await ml.seal(env, item, NOW + 3600000)), base, send, NOW + 3600000);
  assert.equal(sent.length, 1, "no second confirm email the same day");
  assert.equal((await ml.confirm(env, new Request(url), url, NOW)).state, "ask", "opening the link only shows the button");
  assert.equal(env.PD.m.has("ml:" + h), false);
  assert.equal((await ml.confirm(env, new Request(url, { method: "POST" }), url, NOW)).state, "done");
  assert.equal(JSON.parse(env.PD.m.get("ml:" + h).v).t, "stoke-on-trent");
  const bad = new URL(url); bad.searchParams.set("s", "y".repeat(43));
  assert.equal((await ml.confirm(env, new Request(bad, { method: "POST" }), bad, NOW)).state, "bad");
  assert.match(mlp.confirmPage({ state: "ask" }).main, /<form method="post"/);
  const box = mlp.signupBox("Stoke-on-Trent", "stoke-on-trent", "ST4");
  assert.ok(box.startsWith('<style id="ml-css">') && box.includes(".ml-hp{position:absolute"), "the report-page box brings its own styles (the robot trap stays hidden)");
  assert.match(box, /value="ST4 "/);
});

test("unsubscribe: one tap, never added again by a ticked box, and the change-area page saves", async () => {
  const env = env0();
  await ml.add(env, post("/house-prices/ml/add", await ml.seal(env, tick(), NOW)), NOW);
  const h = await ml.hashOf("sam.smith@example.com");
  const area = new URL(await ml.link(env, base, "area", h));
  const fd = new FormData(); fd.set("t", "lichfield"); fd.set("pc", "ws13 6aa");
  const saved = await ml.area(env, new Request(area, { method: "POST", body: fd }), area, INDEX.towns);
  assert.equal(saved.state, "saved"); assert.equal(saved.rec.t, "lichfield"); assert.equal(saved.rec.d, "WS13");
  const stop = new URL(await ml.link(env, base, "stop", h));
  assert.equal(await ml.stop(env, stop), true);
  assert.equal(env.PD.m.has("ml:" + h), false); assert.equal(env.PD.m.get("mx:" + h).v, "1");
  const again = await (await ml.add(env, post("/house-prices/ml/add", await ml.seal(env, tick(), NOW)), NOW)).json();
  assert.deepEqual(again, { ok: true, added: false, why: "stopped" });
  const forged = new URL(stop); forged.searchParams.set("h", "0".repeat(40));
  assert.equal(await ml.stop(env, forged), false);
});

test("next Tuesday 10am UK, winter and summer", () => {
  const iso = (ms) => new Date(ms).toISOString();
  assert.equal(iso(ml.nextTuesday10(Date.UTC(2027, 0, 3, 5, 0))), "2027-01-05T10:00:00.000Z", "Sunday 3 Jan -> Tue 5 Jan 10:00 GMT");
  assert.equal(iso(ml.nextTuesday10(Date.UTC(2027, 5, 3, 5, 0))), "2027-06-08T09:00:00.000Z", "Thu 3 Jun -> Tue 8 Jun 10:00 BST");
  assert.equal(iso(ml.sendFrom(Date.UTC(2027, 0, 5, 5, 0))), "2027-01-12T10:00:00.000Z", "a Tuesday-morning preview waits a week");
});

test("monthly run: preview to the office first, nothing to customers until Send, then once each from Tuesday 10am", async () => {
  const env = { ...env0(), ML_FROM: "20261030" }, sent = [];
  const deps = { index: INDEX, office: "office@x.test", send: async (to, mail) => { sent.push({ to, mail }); return true; },
    town: async (s) => read("site-data/reports/town/" + s + ".json"), district: async (D) => read("site-data/reports/district/" + D + ".json"), news: async () => [] };
  assert.equal((await ml.run(env, base, deps, NOW)).step, "none", "nobody on the list");
  for (let i = 0; i < 13; i++) await ml.add(env, post("/house-prices/ml/add", await ml.seal(env, tick({ e: "p" + i + "@example.com", pc: i % 2 ? "ST4 7LP" : "WS13 6AA" }), NOW)), NOW);
  assert.equal((await ml.run(env, base, { ...deps, index: { ...INDEX, latest: 20260930 } }, NOW)).step, "not-yet", "before ML_FROM");
  assert.equal((await ml.run(env0(), base, { ...deps, from: "20261031", index: { ...INDEX, latest: 20261030 } }, NOW)).step, "not-yet", "the built-in first month: December 2026 figures are skipped");
  assert.equal((await ml.run(env, base, deps, NOW)).step, "preview");
  assert.equal(sent.length, 1); assert.equal(sent[0].to, "office@x.test"); assert.match(sent[0].mail.subject, /^\[Preview\] /);
  assert.match(sent[0].mail.text, /ready for 13 people/);
  assert.equal((await ml.run(env, base, deps, NOW + 60000)).step, "waiting");
  assert.equal((await ml.run(env, base, deps, NOW + 9 * 86400000)).step, "waiting", "never sends by itself without ML_AUTO");
  const go = new URL(/press Send: (https:\/\/\S+)/.exec(sent[0].mail.text)[1]);
  const ask = await ml.office(env, new Request(go), go, "go", NOW);
  assert.equal(ask.state, "ask"); assert.equal(ask.total, 13);
  const ok = await ml.office(env, new Request(go, { method: "POST" }), go, "go", NOW + 3600000);
  assert.equal(ok.state, "approved"); assert.equal(new Date(ok.from).toISOString(), "2026-12-08T10:00:00.000Z");
  assert.equal((await ml.run(env, base, deps, Date.UTC(2026, 11, 8, 9, 59))).step, "approved", "not before Tuesday 10am");
  const a = await ml.run(env, base, deps, Date.UTC(2026, 11, 8, 10, 1));
  assert.deepEqual([a.step, a.sent], ["sending", 10]);
  const b = await ml.run(env, base, deps, Date.UTC(2026, 11, 8, 10, 6));
  assert.deepEqual([b.step, b.sent], ["done", 3]);
  assert.equal((await ml.run(env, base, deps, Date.UTC(2026, 11, 8, 10, 11))).step, "done");
  const to = sent.slice(1).map((x) => x.to).sort();
  assert.equal(to.length, 13); assert.equal(new Set(to).size, 13, "one each");
  const stoke = sent.find((x) => x.to === "p1@example.com").mail, lich = sent.find((x) => x.to === "p0@example.com").mail;
  assert.equal(stoke.subject, "Stoke-on-Trent house prices: December 2026");
  assert.equal(lich.subject, "Lichfield house prices: December 2026");
  assert.match(stoke.text, /Unsubscribe: https:\/\/x\.test\/house-prices\/ml\/stop\?h=[0-9a-f]{40}&s=/);
});

test("hold stops the month", async () => {
  const env = env0(), sent = [];
  const deps = { index: INDEX, office: "o@x.test", send: async (to, mail) => { sent.push({ to, mail }); return true; },
    town: async (s) => read("site-data/reports/town/" + s + ".json"), district: async (D) => read("site-data/reports/district/" + D + ".json"), news: async () => [] };
  await ml.add(env, post("/house-prices/ml/add", await ml.seal(env, tick(), NOW)), NOW);
  await ml.run(env, base, deps, NOW);
  const hold = new URL(/Hold: (https:\/\/\S+?)\)/.exec(sent[0].mail.text)[1]);
  assert.equal((await ml.office(env, new Request(hold, { method: "POST" }), hold, "hold", NOW)).state, "held");
  assert.equal((await ml.run(env, base, deps, Date.UTC(2026, 11, 8, 11))).step, "held");
  assert.equal(sent.length, 1);
});
