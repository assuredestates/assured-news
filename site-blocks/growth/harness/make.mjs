// Builds dist/growth-block.js (the block that goes into the site's Worker) and dist/test-worker.mjs (the block plus
// stand-ins for the parts of the live Worker it leans on, for local tests).
import fs from "node:fs";
const root = new URL("..", import.meta.url).pathname;
const parts = fs.readdirSync(root + "block").filter((f) => /^\d\d-.*\.js$/.test(f)).sort();
const block = parts.map((f) => fs.readFileSync(root + "block/" + f, "utf8").trimEnd()).join("\n\n") + "\n// ---------- end of Growth v1 ----------\n";
fs.writeFileSync(root + "dist/growth-block.js", block);
// The same block with the links to the house price report pages switched off, for use while those pages are not live.
if (block.split("const GR_REPORTS = true;").length !== 2) throw new Error("GR_REPORTS line not found");
fs.writeFileSync(root + "dist/growth-block-noreports.js", block.replace("const GR_REPORTS = true;", "const GR_REPORTS = false;"));
const eng = fs.readFileSync("/mnt/project-files/website-engagement/code/eng-block.js", "utf8");
const lb = fs.readFileSync("/mnt/project-files/website-lead-boost/lead-boost-block.js", "utf8");
const stubs = `
const LIVE = "https://assuredestates.co.uk";
const __cache = new Map();
async function __live(path, init) {
  if (!init && __cache.has(path)) return __cache.get(path).clone();
  const r = await fetch(LIVE + path, Object.assign({ redirect: "manual" }, init || {}));
  if (!init && r.status === 200) { const b = await r.arrayBuffer(); const c = new Response(b, { status: 200, headers: r.headers }); __cache.set(path, c); return c.clone(); }
  return r;
}
const AE_MAIN = { fetch: (req) => { const u = new URL(req.url); return __live(u.pathname + u.search); } };
async function nxAfter(req, res) {
  const type = res.headers.get("content-type") || "";
  if (res.status !== 200 || !type.includes("text/html")) return res;
  const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("content-encoding");
  // The live page already carries the live copy of the calculator: take it out so the copy under test is used.
  let h = await res.text();
  const cut = (a, z) => { let i; while ((i = h.indexOf(a)) >= 0) { const k = h.indexOf(z, i); if (k < 0) break; h = h.slice(0, i) + h.slice(k + z.length); } };
  cut('<!--gr--><section class="gc"', "<!--/gr-->"); cut('<style id="gc-css">', "</style>"); cut("<script>(function GC_SCRIPT(C)", "</script>");
  return new Response(await grAfter(h, new URL(req.url).pathname), { status: 200, headers: hd });
}
const RG_TS_SECRET = "test-secret";
const RG_SCRIPT = "https://script.test/exec", RG_KEY = "test-shared-key";
globalThis.__MAIL = globalThis.__MAIL || [];
const __realFetch = globalThis.fetch;
globalThis.__PD = { calls: [], fail: false };
// Made-up PropertyData replies, dated relative to today, so the tests keep working. Real replies are never kept in
// the repository (PropertyData's terms). Sales and asking prices further than 0.25 miles away are priced absurdly
// high: if one ever reaches the estimate, the tests fail.
function __pdFake(path, q) {
  const ago = (m) => { const d = new Date(); d.setUTCDate(15); d.setUTCMonth(d.getUTCMonth() - m); return d.toISOString().slice(0, 10); };
  const type = q.get("type") || "semi-detached_house", row = (i, price, dist, months, beds) => ({ date: ago(months), address: (i + 1) + " Example Road, Testtown", price, lat: 53.0, lng: -2.18, bedrooms: beds, type, tenure: "Freehold", class: "A", distance: dist.toFixed(2), url: "https://example.com/" + i });
  if (path === "/sold-prices") {
    const near = [[150000, 0.03, 1, 3], [158000, 0.06, 2, 3], [162000, 0.09, 4, 3], [171000, 0.12, 6, 3], [176000, 0.18, 8, 3], [185000, 0.25, 10, 3], [140000, 0.2, 5, null], [199000, 0.22, 9, 4], [149000, 0.1, 15, 3], [155000, 0.15, 20, 2], [166000, 0.21, 26, 3], [172000, 0.05, 31, 3]];
    const far = [[900000, 0.26, 2, 3], [910000, 0.3, 3, 3], [920000, 0.33, 5, 3], [930000, 0.36, 7, 3], [940000, 0.38, 9, 3], [950000, 0.4, 11, 3]];
    const raw = near.concat(far).map((r, i) => row(i, r[0], r[1], r[2], r[3])).sort((a, b) => a.distance - b.distance);
    return { status: "success", postcode: q.get("postcode"), data: { points_analysed: raw.length, radius: "0.40", raw_data: raw } };
  }
  if (path === "/prices") {
    const raw = [[170000, 0.04], [180000, 0.11], [195000, 0.24], [950000, 0.27], [975000, 0.35]].map((r, i) => ({ address: "Example Close, Testtown", price: r[0], bedrooms: +q.get("bedrooms") || 3, type, distance: r[1].toFixed(2), days_on_market: 20 + i, sstc: 0, portal: "example.com", url: "https://example.com/a" + i }));
    return { status: "success", postcode: q.get("postcode"), data: { points_analysed: raw.length, radius: "0.35", raw_data: raw } };
  }
  if (path === "/demand") return { status: "success", postcode: q.get("postcode"), total_for_sale: 40, total_sstc: 12, sstc_percentage: "30%", average_sales_per_month: 7, months_of_inventory: "5.7", days_on_market: 61, demand_rating: "Balanced market" };
  return null;
}
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input.url;
  if (url.startsWith("https://challenges.cloudflare.com/turnstile/v0/siteverify")) { const ok = !String(init && init.body).includes("response=BAD"); return new Response(JSON.stringify({ success: ok }), { headers: { "content-type": "application/json" } }); }
  if (url.startsWith("https://script.test/")) { globalThis.__MAIL.push(JSON.parse(init.body)); return new Response(JSON.stringify({ ok: true }), { headers: { "content-type": "application/json" } }); }
  if (url.startsWith("https://api.propertydata.co.uk/") && process.env.PD_LIVE !== "1") {
    const u = new URL(url); globalThis.__PD.calls.push(u.pathname + u.search);
    const fake = globalThis.__PD.fail ? null : __pdFake(u.pathname, u.searchParams);
    if (!fake) return new Response(JSON.stringify({ status: "error", code: "X99" }), { status: 400 });
    return new Response(JSON.stringify(fake), { headers: { "content-type": "application/json" } });
  }
  return __realFetch(input, init);
};
`;
const tail = `
export { grRoute, grAfter, gvEstimate, gvFigure, gcPick, glGroups, GQ, GC_PAGES, geTicket, geCheck, geMail, gxAfter };
export default {
  async fetch(request, env) {
    GR_ENV = env || {};
    const early = (await grRoute(request)) || (await lbRoute(request)) || (await engRoute(request)); if (early) return early;
    const u = new URL(request.url);
    if (request.method !== "GET") return new Response("blocked in tests", { status: 599 });
    return nxAfter(request, await __live(u.pathname + u.search));
  },
};
`;
fs.writeFileSync(root + "dist/test-worker.mjs", stubs + "\n" + eng + "\n" + lb + "\n" + block.split("/assured-news/main/site-data/reports/").join("/assured-news/claude/project-thread-f1sg7v/site-data/reports/") + tail);
console.log("built", parts.join(", "), block.length, "chars");
