import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as tk from "../src/track.js";
import * as ml from "../src/mlist.js";
import { monthlyMail } from "../src/monthly.js";

const read = (p) => JSON.parse(readFileSync(new URL("../../" + p, import.meta.url), "utf8"));
const H = read("site-data/reports/hpi/ST4.json");
const D = read("site-data/reports/district/ST4.json");
function fakeKV() {
  const m = new Map();
  return { m,
    async get(k, type) { const e = m.get(k); if (!e) return null; return type === "json" ? JSON.parse(e.v) : e.v; },
    async put(k, v, o = {}) { m.set(k, { v: String(v), ttl: o.expirationTtl || 0 }); },
    async delete(k) { m.delete(k); },
    async list({ prefix, limit = 1000 }) { const keys = [...m.keys()].filter((k) => k.startsWith(prefix)).sort().slice(0, limit); return { keys: keys.map((name) => ({ name })), list_complete: true }; } };
}

test("estimate moves the price paid by the district's change for that type", () => {
  const e = tk.estimate(H, { price: 100000, ym: 201507 }, "S");
  assert.ok(e && e.lo < e.mid && e.mid < e.hi);
  assert.equal(e.key, "S");
  assert.ok(e.mid > 120000 && e.mid < 220000, "plausible: " + e.mid);
  assert.ok(e.hi / e.lo < 1.4);
});
test("a sale in the last year is its own guide", () => {
  const ym = Math.floor(H.latest / 100);
  const e = tk.estimate(H, { price: 150000, ym }, "T");
  assert.equal(e.mid, 150000);
  assert.equal(e.ratio, 0);
});
test("no figure from nonsense", () => {
  assert.equal(tk.estimate(H, { price: 5, ym: 201507 }, "S"), null);
  assert.equal(tk.estimate(H, { price: 100000, ym: 209901 }, "S"), null);
  assert.equal(tk.estimate(null, { price: 100000, ym: 201507 }, "S"), null);
});
test("typical range for a type", () => {
  const t = tk.typical(H, "D");
  assert.ok(t.lo <= t.mid && t.mid <= t.hi && t.n >= 5);
});
test("meter needs PropertyData figures, never scores sales volumes", () => {
  assert.equal(tk.meter(H, 5.9, null), null);
  const m = tk.meter(H, 5.9, { sp: 46, dom: 58, moi: 5.4 });
  assert.equal(m.score, 7); assert.equal(m.word, "Sellers' market");
  assert.ok(!m.parts.some((p) => p.k === "Sales"));
  const low = tk.meter(H, -3, { sp: 10, dom: 120, moi: 12 });
  assert.equal(low.band, 0);
  const html = tk.meterHtml(m, "ST4");
  assert.match(html, /Is now a good time to sell in ST4\?/);
  assert.match(html, /not advice/);
  assert.doesNotMatch(html, /we sold|no referral|buyers pay nothing/i);
});
test("town figures take the middle of their districts", () => {
  assert.deepEqual(tk.liveOf({ A: { sp: 10, dom: 50 }, B: { sp: 30 }, C: { sp: 20 } }, ["A", "B", "C"]), { sp: 20, dom: 50, moi: null });
  assert.equal(tk.liveOf({}, ["A"]), null);
});
test("street match picks the longest street name in the address", () => {
  const sd = read("site-data/reports/street/ST4.json");
  const first = Object.values(sd.streets)[0];
  const st = tk.streetFor(sd, "12 " + first.s);
  assert.equal(st.name, first.s);
  assert.equal(tk.streetFor(sd, "12 Nowhere Lane Zz"), null);
});
test("api result has what the page needs", () => {
  const r = tk.apiResult({ pc: "ST4 2NN", t: "S", sale: { price: 103000, ym: 201507, type: "S" }, home: "68 Fenpark Road", h: H, d: D, sd: read("site-data/reports/street/ST4.json"), live: null });
  assert.equal(r.ok, true); assert.equal(r.d, "ST4"); assert.ok(r.est); assert.equal(r.street.name, "Fenpark Road");
  assert.equal(r.meter, null);
});
test("cleanHome keeps only checked fields", () => {
  const x = tk.cleanHome({ e: "a@b.co", first: "sam <b>", pc: "st42nn", t: "S", home: "68 Fenpark Rd<script>", p: 103000, ym: 201507, extra: 1 });
  assert.deepEqual(Object.keys(x).sort(), ["d", "e", "first", "home", "p", "pc", "t", "ym"]);
  assert.equal(x.pc, "ST4 2NN"); assert.equal(x.first, "Sam"); assert.ok(!x.home.includes("<"));
  assert.equal(tk.cleanHome({ e: "bad", pc: "ST4 2NN" }), null);
});
test("save holds the home 3 days without the email address", async () => {
  const env = { PD: fakeKV() };
  const r = await tk.save(env, new Request("https://x/track-my-home/save", { method: "POST", body: JSON.stringify({ e: "a@b.co", pc: "ST4 2NN", t: "S", p: 103000, ym: 201507, home: "68 Fenpark Road" }) }));
  assert.equal(r.status, 200);
  const k = [...env.PD.m.keys()][0];
  assert.match(k, /^tp:[0-9a-f]{40}$/);
  assert.equal(env.PD.m.get(k).ttl, 3 * 86400);
  assert.ok(!env.PD.m.get(k).v.includes("a@b.co"));
});
test("tracker sign-up: confirm email even when already on the list; confirm moves home to tk; stop removes it", async () => {
  const env = { PD: fakeKV(), PROPERTYDATA_KEY: "k" };
  const sent = []; const send = async (to, mail) => { sent.push({ to, mail }); return true; };
  const h = await ml.hashOf("a@b.co");
  await env.PD.put("ml:" + h, JSON.stringify({ e: "a@b.co", d: "ST4", since: "2026-12-01T00:00:00Z", asked: [] }));
  await env.PD.put("tp:" + h, JSON.stringify({ pc: "ST4 2NN", d: "ST4", t: "S", home: "68 Fenpark Road", p: 103000, ym: 201507 }));
  const body = await ml.seal(env, { e: "a@b.co", pc: "ST4 2NN", t: "stoke-on-trent", src: "signup", w: "signup-v1" }, Date.now());
  const r = await (await ml.signup(env, new Request("https://x", { method: "POST", body }), "https://x.test", send)).json();
  assert.equal(r.state, "sent"); assert.equal(sent.length, 1); assert.match(sent[0].mail.subject, /track your home/);
  const url = new URL(sent[0].mail.text.match(/https:\/\/x\.test\S+/)[0]);
  const c = await ml.confirm(env, new Request(url, { method: "POST" }), url);
  assert.equal(c.state, "done"); assert.ok(c.tracker); assert.ok(await env.PD.get("tk:" + h)); assert.equal(await env.PD.get("tp:" + h), null);
  const stopUrl = new URL(await ml.link(env, "https://x.test", "stop", h));
  await ml.stop(env, stopUrl);
  assert.equal(await env.PD.get("tk:" + h), null);
});
test("monthly email opens with the tracked home", () => {
  const town = read("site-data/reports/town/stoke-on-trent.json");
  const home = tk.homeForMail({ pc: "ST4 2NN", d: "ST4", t: "S", home: "68 Fenpark Road", p: 103000, ym: 201507 }, H);
  home.url = "https://x.test/track-my-home/me?h=1&s=2";
  const m = monthlyMail({ town, district: D, base: "https://x.test", month: "January 2027", news: [], home, sub: { first: "Sam", since: "1 January 2027", stop: "s", change: "c" } });
  assert.match(m.subject, /Your home's value/);
  assert.match(m.text, /68 Fenpark Road, ST4 2NN, is likely worth/);
  assert.match(m.html, /See your home/);
  assert.match(m.text, /track your home's value/);
  const plain = monthlyMail({ town, district: D, base: "https://x.test", month: "January 2027", news: [], sub: { first: "", since: "x", stop: "s", change: "c" } });
  assert.doesNotMatch(plain.text, /Your home/);
});
test("area bar script stays off back offices and keeps the postcode in the browser", () => {
  assert.match(tk.AREA_BAR_JS, /properties\\\/admin/);
  assert.match(tk.AREA_BAR_JS, /localStorage/);
  assert.doesNotMatch(tk.AREA_BAR_JS, /postcode=/);
  new Function(tk.AREA_BAR_JS);   // parses
});
