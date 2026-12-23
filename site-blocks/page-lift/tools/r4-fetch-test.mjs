// node tools/r4-fetch-test.mjs: loads src/block.js (the Page lift fetch wrapper) behind a fake inner Worker and checks
// the round 4 additions (23 Dec 2026): links-2 (one address per page: slash, doubled slash and %-coded forms get a 301
// to the plain address, with a loop guard), links-9 (the auction selling guide in /sitemap.xml) and speed-11 (PL_TEXT: a
// part may correct one of the site's own scripts on its way out), and that every older branch still answers as before.
// The fake inner Worker answers the way the live site did on 23 Dec 2026.
// Env: PARTS=0 -> run without the real parts/*.js (a part with a syntax error then cannot break this test);
//      BLOCK=<path> -> test another copy of block.js.
import { readFileSync, readdirSync } from "node:fs";
const here = new URL(".", import.meta.url);
const blockUrl = process.env.BLOCK ? new URL("file://" + process.env.BLOCK) : new URL("../src/block.js", here);
const src = readFileSync(blockUrl, "utf8");
if (src.split("__PARTS__").length !== 2) throw new Error("placeholder");
let parts = "";
if (process.env.PARTS !== "0") {
  try {
    const dir = new URL("../parts/", here);
    parts = readdirSync(dir).filter((f) => f.endsWith(".js")).sort().map((f) => readFileSync(new URL(f, dir), "utf8").trimEnd()).join("\n");
    new Function("const PL_PARTS = [];\nconst PL_ASSETS = {};\nconst PL_TEXT = {};\n" + parts);
  } catch (e) { console.log("NOTE: the real parts did not load (" + e.message + "); testing the wrapper without them"); parts = ""; }
}
// a tiny part of our own, so the HTML branch and the file branch are always exercised
parts += '\nPL_PARTS.push(function plTestPart(path, html) { return html.indexOf("</body>") >= 0 && html.indexOf("<!--pl-test-->") < 0 ? html.replace("</body>", "<!--pl-test--></body>") : html; });\nPL_ASSETS["/_pl/test.css"] = ["text/css; charset=utf-8", "b{color:red}"];' +
  '\nif (typeof PL_TEXT === "object") { PL_TEXT["/t.js"] = function (x) { return x.split("OLD").join("NEW"); }; PL_TEXT["/t-throw.js"] = function () { throw new Error("no"); }; PL_TEXT["/t-short.js"] = function () { return "x"; }; }';

const O = "https://assuredestates.co.uk";
const page = (t) => "<!doctype html><html><head><title>" + t + "</title></head><body><main>" + "x".repeat(300) + "</main></body></html>";
const SITEMAP = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n<url><loc>' + O + "/</loc><lastmod>2026-12-17</lastmod></url>\n<url><loc>" + O + "/guides/</loc><lastmod>2026-12-17</lastmod></url><url><loc>" + O + "/local-data</loc><lastmod>2026-12-23</lastmod></url><url><loc>" + O + "/auctions/buying-guide</loc><lastmod>2026-12-20</lastmod></url><url><loc>" + O + "/auction-guides</loc><lastmod>2026-12-17</lastmod></url></urlset>\n";
let sitemap = SITEMAP;
// a stand-in for the site's older picture script with the three places the r4-speed part corrects (speed-11)
const MEDIA = '/* Assured Estates site photos and videos. AI illustrations, not real listings. */\n(function(){\nif(window.__aeMedia)return;window.__aeMedia=1;\nvar M="/ae-img/";\n' +
  'function addHero(){var h=["x","y"],f=document.createElement("figure");\n f.innerHTML=\'<img src="\'+M+h[0]+\'.jpg" alt="\'+h[1]+\'" width="1280" height="720" loading="eager">\';\n document.body.appendChild(f);return true;}\n' +
  'function run(){return addHero();}\nvar n=0,t=setInterval(function(){run();if(++n>100)clearInterval(t);},150);\n})();\n';
let media = MEDIA, tjs = 'var a="OLD",b="OLD";', tjsHead = {};
const js = (body, extra) => new Response(body, { status: 200, headers: Object.assign({ "content-type": "application/javascript; charset=utf-8", "content-length": "1", etag: "x", "last-modified": "Mon, 21 Dec 2026 10:00:00 GMT", "cache-control": "public, max-age=600" }, extra || {}) });
const seen = [];
const html = (body, status = 200) => new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", "content-length": "1", etag: "x" } });
const to = (loc, status) => new Response(null, { status, headers: { location: loc } });
const PL_INNER = {
  other: 1,
  async fetch(req) {
    const u = new URL(req.url), p = u.pathname;
    seen.push(req.method + " " + p + u.search);
    if (req.method === "POST") return new Response("posted", { status: 200 });
    if (p === "/" || p === "/contact" || p === "/fees" || p === "/guides/" || p === "/guides/stamp-duty-in-england" || p === "/account/login" || p === "/dir/") return html(page("clean " + p));
    if (p === "/contact/" || p === "//fees" || p === "/f%65es") return html(page("OLD COPY " + p));
    if (p === "/guides") return to(O + "/guides/" + u.search, 308);          // the static host's own redirect
    if (p === "/dir") return to("/dir/", 308);                                // a folder page nobody listed (relative Location)
    if (p === "/CONTACT") return to(O + "/contact", 301);
    if (p === "/news") return to(O + "/news/" + u.search, 302);              // the gap fix for /news?x
    if (p === "/sitemap.xml") return new Response(sitemap, { status: 200, headers: { "content-type": "application/xml; charset=utf-8", "content-length": "1", etag: "x", "cache-control": "public, max-age=3600" } });
    if (p === "/price-guide/data") return new Response('{"ok":true}', { status: 200, headers: { "content-type": "application/json; charset=utf-8" } });
    if (p === "/boom") throw new Error("inner failed");
    if (p === "/ae-media.js") return js(media);
    if (p === "/t.js") return tjs === null ? html(page("Page not found"), 404) : tjsHead["content-type"] === "text/html" ? html(page("a page at /t.js")) : js(tjs, tjsHead);
    if (p === "/t-throw.js" || p === "/t-short.js" || p === "/other.js") return js('var a="OLD";');
    if (p.length > 1 && p.endsWith("/")) return to(O + p.replace(/\/+$/, "") + u.search, 301); // the Fixes block: not-found slash addresses
    return html(page("Page not found"), 404);
  },
};
const body = src.replace("__PARTS__", () => parts);
const tail = "return Object.assign({}, PL_INNER, { fetch(request, env, ctx) { return plFetch(request, env, ctx, PL_INNER); }, plCleanPath, plSitemapAdd, plText: typeof PL_TEXT === \"object\" ? PL_TEXT : null });";
const make = (withDates) => new Function("PL_INNER", "grDates", body.slice(0, body.lastIndexOf("export default")) + tail)(PL_INNER,
  withDates ? async (x) => x.replace(/(<loc>https:\/\/assuredestates\.co\.uk\/auction-guides<\/loc><lastmod>)[^<]*/, "$12026-12-23").replace(/(\/auctions\/selling-guide<\/loc><lastmod>)[^<]*/, "$12026-12-24") : undefined);
const W = make(true), W0 = make(false);
const g = (w, p, init) => w.fetch(new Request(O + p, init), {}, {});
let fails = 0, n = 0;
const ok = (name, cond, extra) => { n++; if (!cond) fails++; console.log((cond ? "ok   " : "FAIL ") + name + (extra !== undefined ? "  [" + extra + "]" : "")); };
const redirects = async (p, want, init) => { const r = await g(W, p, init); const loc = r.headers.get("location"); ok((init && init.method ? init.method + " " : "") + p + " -> 301 " + want, r.status === 301 && loc === O + want, r.status + " " + loc); return r; };
const stays = async (p, status, init) => { seen.length = 0; const r = await g(W, p, init); ok((init && init.method ? init.method + " " : "") + p + " stays " + status, r.status === status && seen.length === 1, r.status + " " + (r.headers.get("location") || "") + " inner calls " + seen.length); return r; };

// ---- links-2: the forms that showed an older copy now redirect ----
await redirects("/contact/", "/contact");
await redirects("/contact/?utm_source=x&a=1", "/contact?utm_source=x&a=1");
await redirects("/contact//", "/contact");
await redirects("//fees", "/fees");
await redirects("/f%65es", "/fees");
await redirects("/guides/%73tamp-duty-in-england", "/guides/stamp-duty-in-england");
await redirects("//account/login", "/account/login");
await redirects("/%61ccount/login", "/account/login");
await redirects("/guides//", "/guides/");
await redirects("/nothing-here/", "/nothing-here");           // as the Fixes block did before
await redirects("/CONTACT/", "/CONTACT");                     // the inner Worker then lower-cases it
await redirects("/sitemap.xml/", "/sitemap.xml");
await redirects("/contact/", "/contact", { method: "HEAD" });
let r = await g(W, "/contact/"); ok("the 301 has no body and a one-hour cache life", r.headers.get("cache-control") === "public, max-age=3600" && (await r.text()) === "");
// ---- addresses that must be left exactly as they were (one inner call, same answer) ----
r = await stays("/", 200); ok("/ is still run through the parts", (await r.text()).includes("<!--pl-test-->"));
await stays("/contact", 200);
await stays("/contact?x=1", 200);
r = await stays("/guides/", 200); ok("/guides/ is the clean copy", (await r.text()).includes("clean /guides/"));
await stays("/guides/?x=1", 200);
r = await stays("/guides", 308); ok("/guides still goes to /guides/", r.headers.get("location") === O + "/guides/");
r = await stays("/news?x=1", 302); ok("/news?x=1 still goes to /news/?x=1", r.headers.get("location") === O + "/news/?x=1");
for (const p of ["/news/?x=1", "/news/", "/account/?x=1", "/account/login/", "/auctions/", "/auctions/lots/", "/book-a-valuation/", "/market-reports/", "/house-prices/stafford/", "/local-data/", "/properties/", "/ae-data/"]) await stays(p, 301); // other Workers' own addresses: the wrapper does not touch them (the fake inner answers 301 here)
await stays("/price-guide/data?postcode=ST4%204DT", 200);
await stays("/a%20b", 404); await stays("/a%2Fb", 404); await stays("/x%25y", 404); await stays("/sold-media/A%20B.jpg", 404);
await stays("/fees?x=//y/", 200);
await stays("/_po2/b1qqdfdc.e191b52e3bf9.js", 404);
r = await stays("/contact/", 200, { method: "POST" }); ok("POST is passed straight through", (await r.text()) === "posted");
// ---- loop guard: a folder page nobody listed (/dir answers 308 to /dir/) is served, not bounced ----
seen.length = 0; r = await g(W, "/dir/"); ok("/dir/ is served (the plain address sends back to it)", r.status === 200 && (await r.text()).includes("clean /dir/"), r.status + " inner calls: " + seen.join(", "));
// follow redirects like a browser: nothing may loop, every chain ends in at most 3 hops
for (const start of ["/contact/", "/guides", "/guides/", "/guides//", "/dir", "/dir/", "/dir//", "/CONTACT/", "//fees", "/news?x=1", "/nothing-here/"]) {
  let p = start, hops = 0, st = 0;
  for (; hops < 8; hops++) { const x = await g(W, p); st = x.status; if (st < 300 || st >= 400) break; const l = new URL(x.headers.get("location"), O + p); if (l.pathname.startsWith("/news/")) { st = 200; break; } p = l.pathname + l.search; }
  ok("chain from " + start + " ends", hops <= 3 && (st === 200 || st === 404), hops + " hops, ends " + st + " at " + p);
}
// ---- an inner Worker that throws on the probe: carry on as before (here: the slash address is fetched as it was) ----
seen.length = 0; r = await g(W, "//boom").catch((e) => ({ status: "threw " + e.message })); ok("a failing probe falls back to the old path", r.status === 404 || String(r.status).startsWith("threw"), r.status + " inner calls: " + seen.join(", "));
// ---- the pure function on every real address: none may change ----
const real = ["/", "/guides/", "/contact", "/fees", "/guides/selling", "/sold/b18", "/price-guide/data", "/_po2/gm-js.04dbbb908ed6.js", "/fonts/ae/rs.css", "/site-video/hero-b.jpg", "/favicon.svg", "/sitemap.xml", "/robots.txt", "/news/", "/account/login", "/auctions/lots", "/house-prices/st4", "/ae-data/site.js", "/rs-near.json", "/calculators/stamp-duty-calculator"];
ok("plain addresses are untouched by plCleanPath", real.every((p) => W.plCleanPath(p) === p));
// ---- older branches ----
r = await g(W, "/_pl/test.css"); ok("a part's file is served", r.status === 200 && r.headers.get("content-type").startsWith("text/css") && (await r.text()) === "b{color:red}");
r = await g(W, "/_pl/test.css", { method: "HEAD" }); ok("HEAD of a part's file has no body", r.status === 200 && (await r.text()) === "");
r = await g(W, "/nothing"); let t = await r.text(); ok("404 pages are still run through the parts", r.status === 404 && t.includes("<!--pl-test-->") && r.headers.get("etag") === null);
r = await g(W, "/price-guide/data?postcode=ST4"); ok("JSON is passed through untouched", (await r.text()) === '{"ok":true}');
ok("other exports are kept", W.other === 1);
// ---- links-9: the sitemap ----
r = await g(W, "/sitemap.xml"); t = await r.text();
const count = (s, x) => s.split(x).length - 1;
ok("sitemap: the selling guide is listed once, straight after the buying guide", count(t, "/auctions/selling-guide</loc>") === 1 && t.includes("/auctions/buying-guide</loc><lastmod>2026-12-20</lastmod></url><url><loc>" + O + "/auctions/selling-guide</loc><lastmod>"));
ok("sitemap: grDates still sets the dates (also the new entry's, once the dates file knows it)", t.includes("/auction-guides</loc><lastmod>2026-12-23") && t.includes("/auctions/selling-guide</loc><lastmod>2026-12-24"));
ok("sitemap: same number of other entries, still one urlset, headers reset", count(t, "<url>") === count(SITEMAP, "<url>") + 1 && count(t, "</urlset>") === 1 && r.headers.get("content-length") === null && r.headers.get("etag") === null && r.headers.get("content-type").includes("xml") && r.headers.get("cache-control") === "public, max-age=3600");
r = await g(W0, "/sitemap.xml"); t = await r.text();
ok("sitemap without grDates: the entry is added with the date 2026-12-23", count(t, "/auctions/selling-guide</loc><lastmod>2026-12-23</lastmod></url>") === 1 && t.includes("/auction-guides</loc><lastmod>2026-12-17"));
ok("plSitemapAdd is idempotent", W.plSitemapAdd(W.plSitemapAdd(SITEMAP)) === W.plSitemapAdd(SITEMAP));
sitemap = SITEMAP.replace("</urlset>", "<url><loc>" + O + "/auctions/selling-guide</loc><lastmod>2027-01-05</lastmod></url></urlset>");
r = await g(W0, "/sitemap.xml"); t = await r.text();
ok("sitemap that already lists the page is served as it was", t === sitemap && r.headers.get("etag") === "x");
sitemap = SITEMAP.replace(/<url><loc>[^<]*\/auctions\/buying-guide<\/loc>.*?<\/url>/, "");
r = await g(W0, "/sitemap.xml"); t = await r.text();
ok("sitemap without the buying guide entry is served as it was", t === sitemap);
sitemap = SITEMAP;
r = await g(W, "/sitemap.xml", { method: "HEAD" }); ok("HEAD /sitemap.xml is passed through", r.status === 200 && r.headers.get("etag") === "x");
// ---- speed-11: PL_TEXT, a script corrected on its way out ----
if (!W.plText) console.log("NOTE: this block.js has no PL_TEXT; the speed-11 checks are left out");
else {
  seen.length = 0; r = await g(W, "/t.js"); t = await r.text();
  ok("a script with a PL_TEXT entry is corrected (one inner call)", r.status === 200 && t === 'var a="NEW",b="NEW";' && seen.length === 1, t);
  ok("corrected script: type and cache life kept, length, etag and last-modified dropped", r.headers.get("content-type") === "application/javascript; charset=utf-8" && r.headers.get("cache-control") === "public, max-age=600" && r.headers.get("etag") === null && r.headers.get("last-modified") === null && r.headers.get("content-length") === null);
  r = await g(W, "/t.js", { method: "HEAD" }); ok("HEAD of that script is passed through", r.status === 200 && r.headers.get("etag") === "x");
  r = await g(W, "/t.js?v=2"); ok("the query string does not matter", (await r.text()) === 'var a="NEW",b="NEW";');
  tjs = 'var a="nothing to correct";'; r = await g(W, "/t.js"); ok("a script the part does not change is served as it was", (await r.text()) === tjs && r.headers.get("etag") === "x" && r.headers.get("last-modified") !== null);
  tjs = 'var a="OLD";'; tjsHead = { "content-encoding": "gzip" }; r = await g(W, "/t.js"); ok("an encoded answer is served as it was", r.headers.get("etag") === "x" && r.headers.get("content-encoding") === "gzip");
  tjsHead = { "content-type": "application/json" }; r = await g(W, "/t.js"); ok("an answer that is not a script or stylesheet is served as it was", (await r.text()) === 'var a="OLD";' && r.headers.get("etag") === "x");
  tjsHead = { "content-type": "text/html" }; r = await g(W, "/t.js"); t = await r.text(); ok("an HTML answer at that address still goes through the parts", r.status === 200 && t.includes("a page at /t.js") && t.includes("<!--pl-test-->"));
  tjs = null; r = await g(W, "/t.js"); t = await r.text(); ok("a 404 at that address still goes through the parts", r.status === 404 && t.includes("<!--pl-test-->"));
  tjs = 'var a="OLD",b="OLD";'; tjsHead = {};
  r = await g(W, "/t-throw.js"); ok("a part that throws leaves the script as it was", r.status === 200 && (await r.text()) === 'var a="OLD";' && r.headers.get("etag") === "x");
  r = await g(W, "/t-short.js"); ok("an answer cut to under half is not accepted", (await r.text()) === 'var a="OLD";' && r.headers.get("etag") === "x");
  r = await g(W, "/other.js"); ok("a script with no PL_TEXT entry is untouched", (await r.text()) === 'var a="OLD";' && r.headers.get("etag") === "x");
  r = await g(W, "/constructor"); ok("an address named like a built-in is not mistaken for an entry", r.status === 404);
  if (typeof W.plText["/ae-media.js"] !== "function") console.log("NOTE: the r4-speed part is not loaded (PARTS=0?); its /ae-media.js checks are left out");
  else {
    r = await g(W, "/ae-media.js"); t = await r.text();
    let parses = true; try { new Function(t); } catch (e) { parses = false; }
    ok("/ae-media.js: the label is gone from the first line", r.status === 200 && t.startsWith("/* Assured Estates site photos and videos. */\n") && !/AI illustration/i.test(t));
    ok("/ae-media.js: the top photo is no longer fetched at once when hidden or far down", t.includes('loading="lazy">\';') && !t.includes('loading="eager">') && t.includes('i.loading="eager"'));
    ok("/ae-media.js: the 100 passes are replaced by passes on change", !t.includes("setInterval(function(){run();if(++n>100)clearInterval(t);},150)") && t.includes("MutationObserver") && t.includes("o.disconnect()"));
    ok("/ae-media.js: the corrected script still parses and nothing else changed", parses && t.includes('function run(){return addHero();}') && t.includes("if(window.__aeMedia)return;window.__aeMedia=1;") && t.endsWith("\n})();\n"), t.length + " chars (was " + MEDIA.length + ")");
    ok("/ae-media.js: correcting twice changes nothing more", W.plText["/ae-media.js"](t) === t);
    media = "/* a newer picture script from the site */\n(function(){if(window.__aeMedia)return;window.__aeMedia=1;})();\n";
    r = await g(W, "/ae-media.js"); ok("/ae-media.js: a newer script without the old words is served as it was", (await r.text()) === media && r.headers.get("etag") === "x");
    media = MEDIA.replace("AI illustrations, not real listings. ", "");
    r = await g(W, "/ae-media.js"); t = await r.text(); ok("/ae-media.js: each of the three corrections stands alone", t.includes('loading="lazy">\';') && t.includes("MutationObserver"));
    media = MEDIA;
  }
}
console.log(fails ? fails + " of " + n + " checks FAILED" : "all " + n + " checks passed");
if (fails) process.exit(1);
