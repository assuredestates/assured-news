// End to end on a copy: the real house price Worker (reports-worker/src/index.js) and the main-site block, wired to
// each other the way the two Cloudflare bindings are (SITE one way, REPORTS the other), with a fake KV store, the
// repository's own data files, mocked Turnstile and a mocked Apps Script that keeps every email instead of sending.
// No request leaves this machine: anything else (PropertyData included) gets a 503.
//   node harness/e2e.mjs <folder of saved pages>   (needs pageglossary.html, page_home.html)
import { readFileSync, existsSync, writeFileSync, mkdirSync } from "node:fs";
import reports from "../../../reports-worker/src/index.js";
import * as ml from "../../../reports-worker/src/mlist.js";

const dir = process.argv[2] || "/tmp/live";
const repo = new URL("../../../", import.meta.url);
const SITE = "https://assuredestates.co.uk", KEY = "e2e-signing-key";

// the clock everything reads
let clock = Date.parse("2026-12-22T12:00:00Z");
Date.now = () => clock;
const at = (iso) => { clock = Date.parse(iso); };

// fake KV (get/put/delete/list with cursor and limit, like Cloudflare's)
const KV = new Map();
const PD = {
  async get(k, t) { const v = KV.get(k); return v == null ? null : t === "json" ? JSON.parse(v) : v; },
  async put(k, v) { KV.set(k, String(v)); },
  async delete(k) { KV.delete(k); },
  async list({ prefix = "", cursor, limit = 1000 } = {}) {
    const all = [...KV.keys()].filter((k) => k.startsWith(prefix)).sort(), from = cursor ? +cursor : 0, keys = all.slice(from, from + limit);
    const done = from + limit >= all.length;
    return { keys: keys.map((name) => ({ name })), list_complete: done, cursor: done ? undefined : String(from + limit) };
  },
};

// the outside world
const mails = [], blocked = [];
globalThis.fetch = async (u, o = {}) => {
  const s = String(u instanceof Request ? u.url : u);
  if (s.startsWith("https://data.test/")) {
    const f = new URL(s).pathname.slice(1), p = new URL(f, repo);
    return existsSync(p) ? new Response(readFileSync(p), { headers: { "content-type": "application/json" } }) : new Response("nf", { status: 404 });
  }
  if (s.includes("turnstile/v0/siteverify")) return new Response(JSON.stringify({ success: o.body.get("response") === "good" }));
  if (s === "https://script.test/exec") { const b = JSON.parse(o.body); mails.push({ at: clock, ...b }); return new Response(JSON.stringify({ ok: true })); }
  blocked.push(s.replace(/\?.*/, ""));
  return new Response("blocked in test", { status: 503 });
};

// the main site: its original Worker is played by saved pages; the block is the real file
const pages = { "/glossary": "pageglossary.html", "/": "page_home.html" };
for (const k of Object.keys(pages)) pages[k] = readFileSync(dir + "/" + pages[k], "utf8");
const forms = [];
const ME_INNER = { async fetch(req) {
  const u = new URL(req.url);
  if (req.method === "POST" && u.pathname === "/register/submit") { forms.push(Object.fromEntries(await req.formData())); return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } }); }
  if (u.pathname === "/instant-valuation/follow-up") return new Response(JSON.stringify({ ok: true }));
  const p = pages[u.pathname]; return p ? new Response(p, { headers: { "content-type": "text/html; charset=utf-8" } }) : new Response("nf", { status: 404 });
} };
const src = readFileSync(new URL("../src/block.js", import.meta.url), "utf8");
const block = new Function("ME_INNER", "RG_TS_SECRET", "RG_SCRIPT", "RG_KEY", src.replace(/^export default /m, "return "))(ME_INNER, "ts-secret", "https://script.test/exec", "rg-key");

const ctx = { waits: [], waitUntil(p) { this.waits.push(p); } };
const settle = async () => { while (ctx.waits.length) { const w = ctx.waits.splice(0); await Promise.all(w.map((p) => p.catch(() => null))); } };
const asReq = (u, o) => (u instanceof Request ? u : new Request(u, o));
const mainEnv = { PROPERTYDATA_KEY: KEY };
const repEnv = { PD, PROPERTYDATA_KEY: KEY, DATA_URL: "https://data.test/site-data/reports", SITE_ORIGIN: SITE, ML_FROM: "20261030", PD_DAILY_CREDITS: "0", PD_MONTHLY_CREDITS: "0" };
mainEnv.REPORTS = { fetch: (u, o) => reports.fetch(asReq(u, o), repEnv, ctx) };
repEnv.SITE = { fetch: (u, o) => block.fetch(asReq(u, o), mainEnv, ctx) };

// E2E_DUMP=<folder> keeps every page and email the run produced, to look at
const DUMP = process.env.E2E_DUMP || ""; let dumps = 0;
// a visitor: house price pages go to the house price Worker (its routes), everything else to the main site
const visit = async (path, o) => {
  const u = path.startsWith("http") ? path : SITE + path, p = new URL(u).pathname;
  const r = /^\/(house-prices|market-reports)(\/|$)/.test(p) ? await reports.fetch(new Request(u, o), repEnv, ctx) : await block.fetch(new Request(u, o), mainEnv, ctx);
  const body = await r.text(); await settle();
  if (DUMP) { mkdirSync(DUMP, { recursive: true }); writeFileSync(DUMP + "/" + String(++dumps).padStart(2, "0") + "-" + (o && o.method === "POST" ? "post-" : "") + p.replace(/^\//, "").replace(/\//g, "_") + ".html", body); }
  return { status: r.status, body };
};
const form = (f) => { const fd = new FormData(); for (const [k, v] of Object.entries(f)) fd.append(k, v); return { method: "POST", body: fd }; };
let fails = 0; const check = (ok, what) => { console.log((ok ? "ok   " : "FAIL ") + what); if (!ok) fails++; };
const linkIn = (text, path) => (new RegExp("https://assuredestates\\.co\\.uk" + path.replace(/\//g, "\\/") + "\\?[^\\s\"<>]+").exec(text) || [])[0];
const rec = async (e) => PD.get("ml:" + (await ml.hashOf(e)), "json");
const unesc = (s) => s && s.replace(/&amp;/g, "&");

// 0. With the box switched off by the Worker variable, the page is as before
repEnv.ML_BOX = "0";
let r = await visit("/house-prices/stoke-on-trent");
check(r.status === 200 && !r.body.includes("ml-box"), "ML_BOX = 0: no box");
delete repEnv.ML_BOX;
// 1. A house price page (box on by default)
r = await visit("/house-prices/stoke-on-trent");
check(r.status === 200 && r.body.includes("Get Stoke-on-Trent house prices by email each month"), "Stoke-on-Trent report: sign-up box shows");
check((r.body.match(/id="me-shim"/g) || []).length === 1, "report page: the tick-box script comes in once with the borrowed head");
check(r.body.indexOf("ml-box") < r.body.indexOf('<h2 id="types">'), "report page: box sits just above the 'by type' section");
check((r.body.match(/id="ml-css"/g) || []).length === 1, "report page: the box brings its own styles, once");
const dr = await visit("/house-prices/st4");
check(dr.status === 200 && dr.body.includes("Get ST4 house prices by email each month"), "ST4 postcode report: sign-up box shows");

// 2. Someone ticks the box on the enquiry form
r = await visit("/register/submit", { ...form({ form: "seller", name: "Sam Smith", email: "sam@example.com", postcode: "ST4 7LP", marketing: "monthly-enquiry" }), headers: { referer: SITE + "/" } });
const sam = await rec("sam@example.com");
check(JSON.parse(r.body).ok && forms.length === 1, "enquiry form goes through as before");
check(sam && sam.d === "ST4" && sam.first === "Sam" && sam.asked[0].w === "monthly-v1" && sam.asked[0].src === "enquiry" && sam.since, "ticked box: Sam is on the list with ST4, the form, the time and the exact wording");
await visit("/register/submit", form({ form: "seller", name: "Nia", email: "nia@example.com", postcode: "WS13 6AA" }));
check(!(await rec("nia@example.com")), "no tick: Nia is not on the list");

// 3. Someone signs up from the report page box (double opt-in)
const n0 = mails.length;
r = await visit("/register/monthly", form({ email: "jo@example.com", postcode: "", t: "lichfield", "cf-turnstile-response": "bad" }));
check(r.status === 403 && mails.length === n0, "sign-up with a failed security check: refused, no email");
r = await visit("/register/monthly", form({ email: "jo@example.com", postcode: "", t: "lichfield", "cf-turnstile-response": "good" }));
const cm = mails[mails.length - 1];
check(r.status === 200 && cm && cm.to === "jo@example.com" && /confirm/i.test(cm.subject) && cm.key === "rg-key", "sign-up: confirm email goes to Jo through the main site's mail script");
check(!(await rec("jo@example.com")), "Jo is not on the list until they confirm");
const confirmUrl = linkIn(cm.text, "/house-prices/ml/confirm");
r = await visit(confirmUrl);
check(r.status === 200 && !(await rec("jo@example.com")), "opening the confirm link shows a Confirm button (a mail scanner opening it adds nobody)");
r = await visit(confirmUrl, { method: "POST" });
const jo = await rec("jo@example.com");
check(jo && jo.t === "lichfield" && jo.asked.some((a) => a.w === "signup-v1"), "pressing Confirm: Jo is on the list for Lichfield");

// 4. The monthly run: preview to the office first
at("2026-12-22T12:10:00Z");
const n1 = mails.length;
await visit("/house-prices/lichfield");
const pv = mails.slice(n1);
check(pv.length === 1 && pv[0].to === "enquiries@assuredestates.co.uk" && pv[0].subject.startsWith("[Preview] "), "after new figures: one preview, to enquiries@ only (" + (pv[0] && pv[0].subject) + ")");
check(pv[0] && pv[0].text.includes("ready for 2 people"), "preview says how many people it will go to");
const go = linkIn(pv[0] ? pv[0].text : "", "/house-prices/ml/go");
at("2026-12-22T12:20:00Z");
await visit("/house-prices/coventry");
check(mails.length === n1 + 1, "while nobody has pressed Send: nothing goes");

// 5. The office presses Send
r = await visit(go);
check(r.status === 200 && !(await PD.get("mm:20261030", "json")).approved, "opening the Send link asks first (nothing approved yet)");
r = await visit(go, { method: "POST" });
check((await PD.get("mm:20261030", "json")).approved && /Tuesday 29 December/.test(r.body), "pressing Send: approved, page says it goes Tuesday 29 December");

// 6. Tuesday 10am
at("2026-12-29T09:50:00Z");
await visit("/house-prices/birmingham");
check(mails.length === n1 + 1, "Tuesday 9:50am: still nothing");
at("2026-12-29T10:05:00Z");
await visit("/house-prices/birmingham");
const out = mails.slice(n1 + 1), toSam = out.find((m) => m.to === "sam@example.com"), toJo = out.find((m) => m.to === "jo@example.com");
check(out.length === 2 && toSam && toJo, "Tuesday 10:05am: one email each to Sam and Jo, nobody else");
check(toSam && toSam.subject === "Stoke-on-Trent house prices: December 2026" && toSam.html.includes("ST4") && /Sam/.test(toSam.text), "Sam's email: Stoke-on-Trent with their ST4 section");
check(toJo && toJo.subject === "Lichfield house prices: December 2026", "Jo's email: Lichfield");
for (const m of [toSam, toJo].filter(Boolean)) {
  check(m.html.includes("utm_source=monthly-email") && m.html.includes("/house-prices/ml/stop?") && m.html.includes("/house-prices/ml/area?") && m.text.includes("/house-prices/ml/stop?"), m.to + ": tagged links, Unsubscribe and Change my area in both parts");
  check(/ticked the box for monthly house price updates on our website on \d{1,2} December 2026/.test(m.text), m.to + ": says why they get it and when they ticked");
}
at("2026-12-29T10:15:00Z");
await visit("/house-prices/birmingham");
check(mails.length === n1 + 3, "next page view: nobody gets a second copy");

// 7. Change my area, then unsubscribe
const area = unesc(linkIn(toJo.text, "/house-prices/ml/area"));
r = await visit(area, form({ t: "tamworth", pc: "B79 7AA" }));
const jo2 = await rec("jo@example.com");
check(r.status === 200 && jo2.t === "tamworth" && jo2.d === "B79", "Change my area: Jo now gets Tamworth / B79");
const stop = unesc(linkIn(toSam.text, "/house-prices/ml/stop"));
r = await visit(stop);
check(r.status === 200 && !(await rec("sam@example.com")) && (await PD.get("mx:" + (await ml.hashOf("sam@example.com")))), "Unsubscribe (one tap): Sam is off the list and kept on the do-not-email list");
await visit("/register/submit", form({ form: "seller", name: "Sam Smith", email: "sam@example.com", postcode: "ST4 7LP", marketing: "monthly-enquiry" }));
check(!(await rec("sam@example.com")), "Sam's address is not put back by a later form");

// 8. Forged mail request straight at the main site
r = await visit("/__ml/send", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ t: Date.now(), s: "x", v: "{}" }) });
check(r.status === 403, "a forged send request to the main site: 403");

if (DUMP) mails.forEach((m, i) => writeFileSync(DUMP + "/mail-" + (i + 1) + "-" + m.to.replace(/@.*/, "") + ".html", m.html));
console.log("calls that would have left the test (all refused):", [...new Set(blocked)].join(", ") || "none");
console.log(fails ? fails + " FAILED" : "all passed");
process.exit(fails ? 1 : 0);
