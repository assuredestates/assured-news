// node test/forms-w8id.mjs  (after node build.mjs; or PI_ONLY=forms node build.mjs with PI_ONLY=forms)
// W8 consent records (lead decision D4): the main Worker chain "monthly-email block -> this block" with the REAL
// monthly-email block from the repository (site-blocks/monthly-email/src/block.js, meSubmit) as the inner Worker, a
// stand-in registration handler inside it, and a stand-in house price Worker (REPORTS binding) that runs the REAL list
// code (reports-worker/src/mlist.js add/unseal/clean) on an in-memory KV. Posts /register/submit the way the pages do
// and reads the stored list record: the W8 boxes on /register, /contact and /instruct must be recorded as "news-v3",
// whose WORDING text must equal the label the forms part shows. Nothing leaves the machine.
import { readFileSync } from "node:fs";
import { loadBlock } from "../harness/load.mjs";
import * as ml from "../../../reports-worker/src/mlist.js";

let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) pass++; else { fail++; console.log("FAIL", name, extra === undefined ? "" : String(extra).slice(0, 400)); } };

// the monthly-email block, as the main Worker runs it (its inner Worker = the registration handler stand-in)
const meSrc = readFileSync(new URL("../../monthly-email/src/block.js", import.meta.url), "utf8");
let inner = [];
const ME_INNER = { async fetch(req) {
  const u = new URL(req.url);
  if (req.method === "POST" && u.pathname === "/register/submit") { const fd = await req.formData(); inner.push(Object.fromEntries(fd)); return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } }); }
  return new Response("<!doctype html><html><head></head><body>page</body></html>", { headers: { "content-type": "text/html; charset=utf-8" } });
} };
const ME = new Function("ME_INNER", "RG_TS_SECRET", "RG_SCRIPT", "RG_KEY", meSrc.replace(/^export default /m, "return "))(ME_INNER, "ts-secret", "https://script.test/exec", "rg-key");
const B = await loadBlock((req, env, ctx) => ME.fetch(req, env, ctx));

// the house price Worker stand-in: real list code, in-memory KV
const KV = new Map();
const PD = { async get(k, t) { const v = KV.get(k); return v == null ? null : t === "json" ? JSON.parse(v) : v; }, async put(k, v) { KV.set(k, String(v)); }, async delete(k) { KV.delete(k); }, async list({ prefix }) { return { keys: [...KV.keys()].filter((k) => k.startsWith(prefix)).map((name) => ({ name })), list_complete: true }; } };
const towns = JSON.parse(readFileSync(new URL("../../../site-data/reports/index.json", import.meta.url), "utf8")).towns;
const KEY = "test-signing-key";
const seen = [];
const REPORTS = { async fetch(u, o) {
  const req = new Request(u, o); const p = new URL(req.url).pathname;
  if (p === "/house-prices/ml/add") { const body = await req.clone().text(); seen.push(body); return ml.add({ PD, PROPERTYDATA_KEY: KEY }, req, Date.now(), towns); }
  return new Response("nf", { status: 404 });
} };
const ENV = { PROPERTYDATA_KEY: KEY, REPORTS, OTHER: { tag: "other binding" } };

const post = async (fields, ref, env = ENV, path = "/register/submit") => {
  const fd = new FormData(); for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  inner = []; seen.length = 0; globalThis.__piCounts = {};
  const ctx = { waits: [], waitUntil(p) { this.waits.push(p); } };
  const headers = ref === undefined ? {} : { referer: ref.startsWith("http") ? ref : "https://assuredestates.co.uk" + ref };
  const r = await B.worker.fetch(new Request("https://assuredestates.co.uk" + path, { method: "POST", body: fd, headers }), env, ctx);
  await Promise.all(ctx.waits);
  const counts = globalThis.__piCounts; globalThis.__piCounts = null;
  return { status: r.status, j: await r.json().catch(() => null), counts };
};
const rec = async (email) => JSON.parse(KV.get("ml:" + (await ml.hashOf(email))) || "null");
const forms = readFileSync(new URL("../src/forms.js", import.meta.url), "utf8");
const LABEL = /const PF_W8_LABEL = "([^"]*)"/.exec(forms)[1];

// 0. the id and its text
ok(ml.WORDING["news-v3"] === LABEL, "reports-worker WORDING news-v3 is the W8 label word for word", ml.WORDING["news-v3"]);
ok(LABEL === "Also email me our monthly house price update for my area and occasional news (optional). Unsubscribe any time.", "label is wording.md W8");
ok(/const PF_W8_ID = "news-v3";/.test(forms), "PF_W8_ID is news-v3");

// 1. the W8 boxes (marketing=yes) from each page that shows the label
const cases = [
  ["/register", { form: "buyer", name: "Bo Buyer", email: "bo@example.com", areas: "Lichfield, Tamworth", marketing: "yes" }, "register"],
  ["/register", { form: "seller", name: "Sid Seller", email: "sid@example.com", postcode: "ST4 7LP", marketing: "yes" }, "register"],
  ["/register", { form: "auction", name: "Al Auction", email: "al@example.com", areas: "Stoke", marketing: "yes" }, "register"],
  ["/register?tab=buyer", { form: "buyer", name: "Tab", email: "tab@example.com", marketing: "yes" }, "register"],
  ["/register/", { form: "buyer", name: "Slash", email: "slash@example.com", marketing: "yes" }, "register"],
  ["/contact", { form: "contact", name: "Cy Contact", email: "cy@example.com", postcode: "B13 9AB", marketing: "yes" }, "contact"],
  ["/instruct", { form: "instruct", name: "In Struct", email: "in@example.com", postcode: "WS13 6AA", marketing: "yes" }, "register"],
];
for (const [ref, f, src] of cases) {
  const r = await post(f, ref);
  const x = await rec(f.email);
  ok(r.status === 200 && r.j && r.j.ok, ref + " " + f.form + ": the form goes through", JSON.stringify(r));
  ok(inner.length === 1 && inner[0].email === f.email && inner[0].marketing === "yes", ref + " " + f.form + ": the registration handler gets the post unchanged", JSON.stringify(inner));
  ok(x && x.asked.length === 1 && x.asked[0].w === "news-v3" && x.asked[0].src === src, ref + " " + f.form + ": list record names news-v3, source " + src, JSON.stringify(x));
  ok(r.counts && r.counts["forms:W8id"] === 1, ref + " " + f.form + ": counted forms:W8id once", JSON.stringify(r.counts));
  const b = JSON.parse(seen[0] || "{}");
  ok(seen.length === 1 && typeof b.ts === "number" && JSON.parse(b.item).w === "news-v3" && JSON.parse(b.item).e === f.email, ref + ": one signed message, same fields, new id", seen[0]);
}
ok((await rec("bo@example.com")).t === "lichfield", "town from the areas still worked out (record otherwise unchanged)");

// 2. left as they are
let r, x;
r = await post({ form: "seller", name: "Mo", email: "mo@example.com", postcode: "ST4 7LP", marketing: "monthly-enquiry" }, "/");
x = await rec("mo@example.com");
ok(x && x.asked[0].w === "monthly-v1" && x.asked[0].src === "enquiry" && !r.counts["forms:W8id"], "monthly tick box (enquiry form): monthly-v1, not touched", JSON.stringify(x));
r = await post({ form: "seller", name: "Mo2", email: "mo2@example.com", postcode: "ST4 7LP", marketing: "monthly-sell" }, "/register");
x = await rec("mo2@example.com");
ok(x && x.asked[0].w === "monthly-v1" && !r.counts["forms:W8id"], "monthly-* value even from /register: monthly-v1, not touched");
r = await post({ form: "buyer", name: "Ot", email: "ot@example.com", marketing: "yes" }, "/buy");
x = await rec("ot@example.com");
ok(x && x.asked[0].w === "news-v1" && !r.counts["forms:W8id"], "marketing=yes from a page without the W8 box (/buy): not touched (news-v1)");
r = await post({ form: "buyer", name: "Nr", email: "nr@example.com", marketing: "yes" });
x = await rec("nr@example.com");
ok(x && x.asked[0].w === "news-v1" && !r.counts["forms:W8id"], "no referer: not touched");
r = await post({ form: "buyer", name: "Nt", email: "nt@example.com" }, "/register");
ok(!(await rec("nt@example.com")) && seen.length === 0 && inner.length === 1, "no tick: nobody added, form goes through");
r = await post({ form: "buyer", name: "Off", email: "off@example.com", marketing: "yes" }, "/register", { REPORTS, OTHER: ENV.OTHER });
ok(inner.length === 1 && seen.length === 0, "no signing key in env: block passes env as is (meSubmit then sends nothing)");
// a message whose signature doesn't check out is passed on untouched (and refused by the list)
const env2 = { PROPERTYDATA_KEY: KEY, REPORTS: { fetch: (u, o) => REPORTS.fetch(u, o) } };
const { piRep } = B; void piRep;
r = await post({ form: "buyer", name: "Wk", email: "wk@example.com", marketing: "yes" }, "/register", { ...env2, PROPERTYDATA_KEY: KEY });
ok((await rec("wk@example.com")).asked[0].w === "news-v3", "plain object env copy works too");

// 3. switches: forms part off -> label not shown -> id not touched
B.PI_PARTS.forms = false;
r = await post({ form: "buyer", name: "Fo", email: "fo@example.com", marketing: "yes" }, "/register");
x = await rec("fo@example.com");
ok(x && x.asked[0].w === "news-v1" && !(r.counts || {})["forms:W8id"], "PI_PARTS.forms=false: id not touched (news-v1)");
B.PI_PARTS.forms = true;

// 4. env given to the inner Worker: every other binding the same object; GET untouched
let gotEnv = null;
const B2 = await loadBlock(async (req, env) => { gotEnv = env; return new Response("{}", { headers: { "content-type": "application/json" } }); });
const fd = new FormData(); fd.append("marketing", "yes");
await B2.worker.fetch(new Request("https://assuredestates.co.uk/register/submit", { method: "POST", body: fd, headers: { referer: "https://assuredestates.co.uk/contact" } }), ENV, {});
ok(gotEnv !== ENV && gotEnv.OTHER === ENV.OTHER && gotEnv.PROPERTYDATA_KEY === KEY && gotEnv.REPORTS !== REPORTS && typeof gotEnv.REPORTS.fetch === "function" && Object.keys(gotEnv).join() === Object.keys(ENV).join(), "POST /register/submit from /contact: inner env = same bindings, REPORTS wrapped");
await B2.worker.fetch(new Request("https://assuredestates.co.uk/register/submit", { method: "POST", body: new FormData(), headers: { referer: "https://assuredestates.co.uk/about" } }), ENV, {});
ok(gotEnv === ENV, "POST from another page: env passed as is");
await B2.worker.fetch(new Request("https://assuredestates.co.uk/contact", { method: "POST", body: new FormData(), headers: { referer: "https://assuredestates.co.uk/contact" } }), ENV, {});
ok(gotEnv === ENV, "POST to another path: env passed as is");
await B2.worker.fetch(new Request("https://assuredestates.co.uk/register/submit", { headers: { referer: "https://assuredestates.co.uk/contact" } }), ENV, {});
ok(gotEnv === ENV, "GET /register/submit: env passed as is");
// the wrapper passes other REPORTS calls through untouched
const calls = [];
const R3 = { fetch: async (u, o) => { calls.push([String(u), o && o.body]); return new Response("{}"); } };
const B3 = await loadBlock(async (req, env) => { await env.REPORTS.fetch("https://assuredestates.co.uk/house-prices/ml/signup", { method: "POST", body: "x" }); await env.REPORTS.fetch("https://assuredestates.co.uk/house-prices/ml/add", { method: "POST", body: "not json" }); return new Response("{}", { headers: { "content-type": "application/json" } }); });
await B3.worker.fetch(new Request("https://assuredestates.co.uk/register/submit", { method: "POST", body: new FormData(), headers: { referer: "https://assuredestates.co.uk/register" } }), { PROPERTYDATA_KEY: KEY, REPORTS: R3 }, {});
ok(calls.length === 2 && calls[0][1] === "x" && calls[1][1] === "not json", "other REPORTS calls and unreadable bodies pass through unchanged", JSON.stringify(calls));
// already news-v3 (if meSubmit is changed to send it itself): not re-signed, not counted
const sealed = await ml.seal({ PROPERTYDATA_KEY: KEY }, { e: "v3@example.com", first: "V", pc: "", areas: "", src: "register", w: "news-v3" }, Date.now());
calls.length = 0; globalThis.__piCounts = {};
const B4 = await loadBlock(async (req, env) => { await env.REPORTS.fetch("https://assuredestates.co.uk/house-prices/ml/add", { method: "POST", headers: { "content-type": "application/json" }, body: sealed }); return new Response("{}", { headers: { "content-type": "application/json" } }); });
await B4.worker.fetch(new Request("https://assuredestates.co.uk/register/submit", { method: "POST", body: new FormData(), headers: { referer: "https://assuredestates.co.uk/register" } }), { PROPERTYDATA_KEY: KEY, REPORTS: R3 }, {});
ok(calls.length === 1 && calls[0][1] === sealed && !globalThis.__piCounts["forms:W8id"], "already news-v3: passed through byte for byte (idempotent)");
// forged signature: passed through as it came
const forged = JSON.stringify({ ...JSON.parse(sealed), item: JSON.parse(sealed).item.replace("news-v3", "news-v1") });
calls.length = 0;
const B5 = await loadBlock(async (req, env) => { await env.REPORTS.fetch("https://assuredestates.co.uk/house-prices/ml/add", { method: "POST", body: forged }); return new Response("{}", { headers: { "content-type": "application/json" } }); });
await B5.worker.fetch(new Request("https://assuredestates.co.uk/register/submit", { method: "POST", body: new FormData(), headers: { referer: "https://assuredestates.co.uk/register" } }), { PROPERTYDATA_KEY: KEY, REPORTS: R3 }, {});
ok(calls.length === 1 && calls[0][1] === forged, "bad signature: not re-signed, passed through as it came");

console.log("forms W8 id tests:", pass, "passed,", fail, "failed");
process.exitCode = fail ? 1 : 0;
