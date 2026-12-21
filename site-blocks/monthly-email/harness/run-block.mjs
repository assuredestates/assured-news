// Tests the main-site block against saved copies of live pages and against the house price Worker's list code.
//   node harness/run-block.mjs <folder of saved pages>
import { readFileSync, existsSync } from "node:fs";
import assert from "node:assert/strict";
import * as ml from "../../../reports-worker/src/mlist.js";

const dir = process.argv[2] || "/tmp/live";
const src = readFileSync(new URL("../src/block.js", import.meta.url), "utf8");
assert.equal((src.match(/^export default /gm) || []).length, 1);
let calls = [];
const pages = {};
const ME_INNER = { async fetch(req) {
  const u = new URL(req.url);
  if (req.method === "POST" && u.pathname === "/instant-valuation/email") { const j = await req.json(); calls.push({ iv: j }); return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } }); }
  if (req.method === "POST" && u.pathname === "/register/submit") { const fd = await req.formData(); calls.push({ inner: Object.fromEntries(fd) }); return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } }); }
  const p = pages[u.pathname]; return p ? new Response(p, { headers: { "content-type": "text/html; charset=utf-8" } }) : new Response("nf", { status: 404 });
} };
const load = new Function("ME_INNER", "RG_TS_SECRET", "RG_SCRIPT", "RG_KEY", src.replace("export default ", "return ") );
const block = load(ME_INNER, "ts-secret", "https://script.test/exec", "rg-key");
const env = { PROPERTYDATA_KEY: "test-key", PD: null };
// a fake house price Worker that runs the real list code
const KV = new Map();
const PD = { async get(k, t) { const v = KV.get(k); return v == null ? null : t === "json" ? JSON.parse(v) : v; }, async put(k, v) { KV.set(k, String(v)); }, async delete(k) { KV.delete(k); }, async list({ prefix }) { return { keys: [...KV.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } };
const repEnv = { PD, PROPERTYDATA_KEY: "test-key" };
env.REPORTS = { async fetch(u, o) { const req = new Request(u, o); const p = new URL(u).pathname;
  if (p === "/house-prices/ml/add") return ml.add(repEnv, req, Date.now(), JSON.parse(readFileSync(new URL("../../../site-data/reports/index.json", import.meta.url), "utf8")).towns);
  if (p === "/house-prices/ml/signup") return ml.signup(repEnv, req, "https://assuredestates.co.uk", async (to, mail) => { calls.push({ confirm: to, mail }); return true; });
  return new Response("nf", { status: 404 }); } };
const realFetch = globalThis.fetch;
globalThis.fetch = async (u, o) => {
  if (String(u).includes("turnstile/v0/siteverify")) { const fd = o.body; return new Response(JSON.stringify({ success: fd.get("response") === "good" })); }
  if (String(u) === "https://script.test/exec") { calls.push({ script: JSON.parse(o.body) }); return new Response(JSON.stringify({ ok: true })); }
  return realFetch(u, o);
};
const ctx = { waits: [], waitUntil(p) { this.waits.push(p); } };
const get = async (path) => { const r = await block.fetch(new Request("https://assuredestates.co.uk" + path), env, ctx); return r.text(); };
let fails = 0; const check = (ok, what) => { console.log((ok ? "ok   " : "FAIL ") + what); if (!ok) fails++; };

// 1. pages
const files = { "/": "page_home.html", "/sell": "pagesell.html", "/fees": "pagefees.html", "/instant-valuation": "pageinstant-valuation.html", "/privacy": "pageprivacy.html", "/probate-property-auction": "pageprobate.html", "/contact": "pagecontact.html", "/register": "pageregister.html", "/news": "pagenews.html", "/buy": "pagebuy.html", "/glossary": null };
for (const [p, f] of Object.entries(files)) if (f && existsSync(dir + "/" + f)) pages[p] = readFileSync(dir + "/" + f, "utf8");
pages["/glossary"] = pages["/fees"].replace(/<form id=\\"gf-form\\"[\s\S]*?<\\u002Fform>/, "");
const count = (s, t) => s.split(t).length - 1;
const home = await get("/");
check(count(home, "data-me value=\"monthly-enquiry\"") === 1 && count(home, 'id="me-shim"') === 1, "home: one tick box on the enquiry form, script once");
check(home.indexOf("data-me value") < home.indexOf('<div class="gf-ts"></div>') && home.indexOf('<div class="gf-ts"></div>') < home.indexOf("Request my free valuation</button>"), "home: box sits above the security check and the button");
const fees = await get("/fees");
check(count(fees, 'data-me value="monthly-enquiry"') === 1 && count(fees, 'data-me value=\\"monthly-enquiry\\"') === 1, "fees (bundler page): box in the page and in its JSON copy");
const tplOf = (h) => /<script type="__bundler\/template">([\s\S]*?)<\/script>/.exec(h);
const parses = (h) => { const t = tplOf(h); if (!t) return false; try { const v = JSON.parse(t[1]); return typeof v === "string" ? v : JSON.stringify(v); } catch (e) { return false; } };
const ft = parses(fees);
check(ft && ft.includes('data-me value="monthly-enquiry"'), "fees: the bundler template still parses and holds the box");
const sell = await get("/sell");
check(count(sell, 'data-me value="monthly-sell"') === 1 && count(sell, 'data-me value=\\"monthly-sell\\"') === 1, "sell: box in both copies of the form");
const st = parses(sell);
check(st && st.includes('data-me value="monthly-sell"'), "sell: the bundler template still parses and holds the box");
const prob = await get("/probate-property-auction");
check(count(prob, 'data-me value="monthly-probate"') === 1 && count(prob, 'data-me value=\\"monthly-probate\\"') === 1, "probate: box in both copies of the form");
const pt = parses(prob);
check(pt && pt.includes('data-me value="monthly-probate"'), "probate: the bundler template still parses and holds the box");
const iv = await get("/instant-valuation");
check(count(iv, 'data-me value="monthly-instant"') === 1 && iv.indexOf('id="iv-follow"') < iv.indexOf('value="monthly-instant"'), "instant valuation: box under the one-week follow-up box");
const priv = await get("/privacy");
check(priv.includes("news and a monthly house price update for your area: <b>consent</b>") && !priv.includes("auction catalogues and news: <b>consent</b>"), "privacy: consent line names the monthly update");
const reg = await get("/register"), con = await get("/contact");
check(!reg.includes("data-me") && !con.includes("data-me"), "register and contact keep their own boxes (no second box)");
const glo = await get("/glossary");
check(count(glo, 'id="me-shim"') === 1, "glossary (the house price pages' shell): script in the head");
for (const [p, s] of Object.entries({ "/": home, "/fees": fees, "/sell": sell, "/instant-valuation": iv })) check(s.length - pages[p].length < 3000, p + ": page grows by " + (s.length - pages[p].length) + " chars");

// 2. /register/submit: ticked box -> on the list; no tick -> not
const sub = async (fields, ref) => { const fd = new FormData(); for (const [k, v] of Object.entries(fields)) fd.append(k, v); calls = []; ctx.waits = [];
  const r = await block.fetch(new Request("https://assuredestates.co.uk/register/submit", { method: "POST", body: fd, headers: ref ? { referer: "https://assuredestates.co.uk" + ref } : {} }), env, ctx); await Promise.all(ctx.waits); return r.json(); };
const before = KV.size;
check((await sub({ form: "seller", name: "Sam Smith", email: "sam@example.com", postcode: "ST4 7LP" })).ok && KV.size === before, "no tick: form goes through, nobody added");
check(calls[0] && calls[0].inner.email === "sam@example.com", "the form itself still reaches the original handler");
await sub({ form: "seller", name: "Sam Smith", email: "sam@example.com", postcode: "ST4 7LP", marketing: "monthly-enquiry" });
const rec = JSON.parse(KV.get("ml:" + (await ml.hashOf("sam@example.com"))) || "null");
check(rec && rec.d === "ST4" && rec.first === "Sam" && rec.asked[0].w === "monthly-v1" && rec.asked[0].src === "enquiry", "tick on the enquiry form: added with postcode area, first name and wording");
await sub({ form: "buyer", name: "Bo", email: "bo@example.com", areas: "Lichfield, Tamworth", marketing: "yes" }, "/register");
const rb = JSON.parse(KV.get("ml:" + (await ml.hashOf("bo@example.com"))) || "null");
check(rb && rb.t === "lichfield" && rb.asked[0].w === "news-v1" && rb.asked[0].src === "register", "existing /register box: added, town from the areas");
await sub({ form: "seller", name: "Cy", email: "cy@example.com", postcode: "B13 9AB", marketing: "yes" }, "/contact");
const rc = JSON.parse(KV.get("ml:" + (await ml.hashOf("cy@example.com"))) || "null");
check(rc && rc.asked[0].src === "contact" && rc.asked[0].w === "news-v2", "existing /contact box: added with the contact wording");

// 2b. step 2 of the instant valuation (JSON to /instant-valuation/email)
const ivPost = async (j) => { calls = []; ctx.waits = []; const r = await block.fetch(new Request("https://assuredestates.co.uk/instant-valuation/email", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(j) }), env, ctx); await Promise.all(ctx.waits); return r.json(); };
await ivPost({ tk: "t", postcode: "WS13 6AA", email: "ivy@example.com", follow: false });
check(calls[0] && calls[0].iv.email === "ivy@example.com" && !KV.get("ml:" + (await ml.hashOf("ivy@example.com"))), "instant valuation without the tick: goes through, nobody added");
await ivPost({ tk: "t", postcode: "WS13 6AA", email: "ivy@example.com", follow: true, me: "monthly-instant" });
const ri = JSON.parse(KV.get("ml:" + (await ml.hashOf("ivy@example.com"))) || "null");
check(calls[0] && calls[0].iv.follow === true && ri && ri.d === "WS13" && ri.asked[0].src === "instant" && ri.asked[0].w === "monthly-v1", "instant valuation with the tick: added with WS13, form and wording; follow-up flag still reaches the handler");
await ivPost({ tk: "t", postcode: "WS13 6AA", email: "ivo@example.com", me: "yes" });
check(!KV.get("ml:" + (await ml.hashOf("ivo@example.com"))), "instant valuation: any other value adds nobody");
const sellPage = await get("/sell");
check(!/data-me value=\\"monthly-sell\\" style=\\"[^"]*!important/.test(sellPage) && /data-me value=\\"monthly-sell\\"/.test(sellPage), "bundler copies carry no !important (the page drops those when it rebuilds)");

// 3. sign-up box
const signup = async (fields) => { const fd = new FormData(); for (const [k, v] of Object.entries(fields)) fd.append(k, v); calls = []; const r = await block.fetch(new Request("https://assuredestates.co.uk/register/monthly", { method: "POST", body: fd }), env, ctx); return { status: r.status, j: await r.json() }; };
check((await signup({ email: "dee@example.com", t: "stoke-on-trent", "cf-turnstile-response": "bad" })).status === 403, "sign-up: failed security check refused");
const s1 = await signup({ email: "dee@example.com", postcode: "ST1 1AA", t: "stoke-on-trent", "cf-turnstile-response": "good" });
check(s1.j.ok && s1.j.state === "sent" && calls.some((c) => c.confirm === "dee@example.com"), "sign-up: confirm email sent");
check(!KV.has("ml:" + (await ml.hashOf("dee@example.com"))), "sign-up: not on the list until Confirm is pressed");
check((await signup({ email: "x@example.com", t: "stoke-on-trent", website: "spam", "cf-turnstile-response": "good" })).j.ok && !calls.length, "sign-up: robot box filled -> quietly nothing");

// 4. relay
const relay = async (body) => { calls = []; const r = await block.fetch(new Request("https://assuredestates.co.uk/__ml/send", { method: "POST", headers: { "content-type": "application/json" }, body }), env, ctx); return { status: r.status, j: await r.json() }; };
const mailItem = { to: "dee@example.com", subject: "Stoke-on-Trent house prices: January 2027", text: "t", html: "<p>h</p>".repeat(3000) };
const good = await relay(await ml.seal(repEnv, mailItem, Date.now()));
check(good.j.ok && calls[0] && calls[0].script.action === "mail" && calls[0].script.to === "dee@example.com" && calls[0].script.key === "rg-key", "relay: a signed email from the house price Worker is sent through the Apps Script");
check((await relay(await ml.seal({ PROPERTYDATA_KEY: "other" }, mailItem, Date.now()))).status === 403 && !calls.length, "relay: wrong key refused, nothing sent");
check((await relay(await ml.seal(repEnv, mailItem, Date.now() - 900000))).status === 403, "relay: old message refused");
check((await relay(JSON.stringify({ ts: Date.now() / 1000, item: JSON.stringify(mailItem), sig: "x".repeat(43) }))).status === 403, "relay: forged signature refused");

// 5. off switch
const off = new Function("ME_INNER", "RG_TS_SECRET", "RG_SCRIPT", "RG_KEY", src.replace("const ME_ON = true;", "const ME_ON = false;").replace("export default ", "return "))(ME_INNER, "a", "b", "c");
check((await (await off.fetch(new Request("https://assuredestates.co.uk/"), env, ctx)).text()) === pages["/"], "off switch: pages unchanged");
console.log(fails ? fails + " FAILED" : "all passed");
process.exit(fails ? 1 : 0);
