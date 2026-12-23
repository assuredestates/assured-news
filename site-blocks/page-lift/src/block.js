// ---------- Page lift (B and C, December 2026) ----------
// Thanby picked "All of A, B and C" on 22 Dec 2026 (23:16 UTC, thread "Find next website improvements"). B makes the
// weakest pages more engaging; C gets more enquiries from phones. Each part lives in site-blocks/page-lift/parts/ in
// the assured-news repository and registers an HTML transform in PL_PARTS (and optional files in PL_ASSETS, served at
// /_pl/...). This block runs them on every main-site HTML page (status 200, and 404 pages so they get the same phone menu) after the blocks before it.
// OFF SWITCH: set PL_ON to false. Nothing else needs undoing.
const PL_ON = true;
const PL_PARTS = [];
const PL_ASSETS = {};
// Round 4 (23 Dec 2026), speed-11: a part may correct one of the site's own small scripts or stylesheets on its way out:
// PL_TEXT["/file.js"] = function (text) { return correctedText; }. The file is served as it was unless the function
// returns a different string (see plFetch). Used by parts/r4-speed.js for the older picture script, /ae-media.js.
const PL_TEXT = {};
__PARTS__
// Round 4 (23 Dec 2026), links-2: one address per page. 54 pages also answered with a slash on the end (/contact/), and a
// few with a doubled slash (//fees) or a %-coded letter (/f%65es). Those forms missed the later blocks, which match the
// plain path, so they showed an older copy of the page. They now get a 301 to the plain address (the query string is
// kept). Left alone: the home page, /guides/ (the only address on the site that really ends in a slash: sitemaps, crawl
// and link check of 23 Dec) and the other Workers' own addresses (the main Worker sends /news?x and /account?x to
// /news/?x and /account/?x, which must never be turned back). OFF SWITCH: set PL_CANON_ON to false.
const PL_CANON_ON = true;
const PL_SLASH_KEEP = ["/guides/"];
const PL_SLASH_OTHER = /^\/(?:news|account|market-reports|house-prices|auctions|properties|local-data|book-a-valuation|ae-data|cdn-cgi)\//;
function plCleanPath(p) {
  let q = String(p);
  // %-coded plain letters, digits and - . _ ~ mean the same address (RFC 3986): write them plainly
  q = q.replace(/%(2[DdEe]|3[0-9]|4[1-9A-Fa-f]|5[0-9AaFf]|6[1-9A-Fa-f]|7[0-9AaEe])/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
  q = q.replace(/\/{2,}/g, "/");
  if (q.length > 1 && q.endsWith("/") && PL_SLASH_KEEP.indexOf(q) < 0 && !PL_SLASH_OTHER.test(q)) q = q.slice(0, -1);
  return q;
}
// Returns the 301 for an address that is not in its plain form, or null to carry on as before.
async function plCanon(request, env, ctx, inner, path) {
  if (!PL_CANON_ON || path.charAt(0) !== "/") return null;
  const clean = plCleanPath(path);
  if (clean === path) return null;
  const u = new URL(request.url);
  u.pathname = clean;
  if (u.pathname === path) return null;
  // Loop guard: ask the Worker inside for the plain address first. If it would send the visitor straight back to the
  // address they asked for (as /guides does to /guides/), that address is the real one and is served as before.
  const probe = await inner.fetch(new Request(u.toString(), request), env, ctx);
  const loc = probe && probe.status >= 300 && probe.status < 400 ? probe.headers.get("location") : null;
  try { if (probe && probe.body) await probe.body.cancel(); } catch (e) { /* nothing to free */ }
  if (loc && new URL(loc, u).pathname === path) return null;
  // Repair round: a plain address that is simply "not found" is never redirected to (the Worker inside then answers
  // the asked address itself, as it did before; for not-found slash addresses that is its own 301).
  if (probe && probe.status === 404) return null;
  return new Response(null, { status: 301, headers: { location: u.toString(), "cache-control": "public, max-age=3600" } });
}
// Round 4, links-9: the auction selling guide (/auctions/selling-guide, in the menu of every page) was in none of the
// sitemaps. It goes in straight after its twin, the buying guide, in the same shape. Nothing is added when the page is
// already listed or the buying guide's entry is not found. Its date then follows site-data/sitemap-dates.json like
// every other page (the daily job reads the pages from the live sitemap, so it picks the page up by itself).
function plSitemapAdd(x) {
  if (typeof x !== "string" || /\/auctions\/selling-guide\s*<\/loc>/.test(x)) return x;
  const m = /<url>\s*<loc>\s*https:\/\/assuredestates\.co\.uk\/auctions\/buying-guide\s*<\/loc>\s*(?:<lastmod>[^<]*<\/lastmod>\s*)?<\/url>/.exec(x);
  if (!m) return x;
  const entry = m[0].replace("/auctions/buying-guide", "/auctions/selling-guide").replace(/<lastmod>[^<]*<\/lastmod>/, "<lastmod>2026-12-23</lastmod>");
  const at = m.index + m[0].length;
  return x.slice(0, at) + entry + x.slice(at);
}
async function plFetch(request, env, ctx, inner) {
  if (!PL_ON || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let path = "/";
  try { path = new URL(request.url).pathname; } catch (e) { return inner.fetch(request, env, ctx); }
  try { const to = await plCanon(request, env, ctx, inner, path); if (to) return to; } catch (e) { /* any doubt: carry on as before */ }
  if (PL_ASSETS[path]) {
    const [type, body] = PL_ASSETS[path];
    return new Response(request.method === "HEAD" ? null : body, { status: 200, headers: { "content-type": type, "cache-control": new URL(request.url).searchParams.has("v") ? "public, max-age=86400" : "public, max-age=3600" } });
  }
  // Smaller video and photo files (parts/r5-media.js). Any fault: the request carries on as before.
  if (typeof plMedia === "function" && path.startsWith("/_pl/m/")) { try { const f = await plMedia(request, path, ctx); if (f) return f; } catch (e) { /* carry on */ } }
  const res = await inner.fetch(request, env, ctx);
  if (request.method !== "GET") return res;
  // Round 4, speed-11: a text file that a part corrects (PL_TEXT). Only a plain 200 answer of a script or stylesheet is
  // looked at, and only an answer the part really changed is replaced; in every other case the code below runs as before.
  if (Object.prototype.hasOwnProperty.call(PL_TEXT, path)) {
    try {
      if (res && res.status === 200 && !res.headers.get("content-encoding") && /javascript|text\/css/.test(res.headers.get("content-type") || "")) {
        const x = await res.clone().text();
        const y = PL_TEXT[path](x);
        if (typeof y === "string" && y !== x && y.length > x.length / 2) {
          const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag"); hd.delete("last-modified");
          return new Response(y, { status: 200, statusText: res.statusText, headers: hd });
        }
      }
    } catch (e) { /* served unchanged */ }
  }
  // /sitemap.xml: this block sees the finished sitemap (blocks after Growth add pages to it), so the real "last changed"
  // dates from the Growth block's grDates() are applied here to every page. Any doubt: the sitemap is served as it was.
  if (path === "/sitemap.xml") {
    try {
      if (res && res.status === 200 && !res.headers.get("content-encoding")) {
        const x = await res.clone().text();
        let y = x;
        try { const a = plSitemapAdd(y); if (typeof a === "string") y = a; } catch (e) { /* the page list stays as it was */ }
        if (typeof grDates === "function") { try { const d = await grDates(y); if (typeof d === "string" && d.includes("</urlset>")) y = d; } catch (e) { /* the dates stay as they were */ } }
        if (typeof y === "string" && y !== x && y.includes("</urlset>") && y.length > x.length / 2) {
          const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
          return new Response(y, { status: 200, statusText: res.statusText, headers: hd });
        }
      }
    } catch (e) { /* served unchanged */ }
    return res;
  }
  try {
    if (!res || (res.status !== 200 && res.status !== 404) || res.headers.get("content-encoding") || !(res.headers.get("content-type") || "").includes("text/html")) return res;
    let text = null;
    try {
      text = await res.text();
      let out = text;
      for (const fn of PL_PARTS) { try { const o = fn(path, out); if (typeof o === "string" && o.length > out.length / 2) out = o; } catch (e) { /* a part that fails leaves the page as it was */ } }
      if (out === text) return new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return text !== null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : res; }
  } catch (e) { return res; }
}
export default Object.assign({}, PL_INNER, { fetch(request, env, ctx) { return plFetch(request, env, ctx, PL_INNER); } });
// ---------- end of Page lift ----------
