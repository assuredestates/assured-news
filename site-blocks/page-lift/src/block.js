// ---------- Page lift (B and C, December 2026) ----------
// Thanby picked "All of A, B and C" on 22 Dec 2026 (23:16 UTC, thread "Find next website improvements"). B makes the
// weakest pages more engaging; C gets more enquiries from phones. Each part lives in site-blocks/page-lift/parts/ in
// the assured-news repository and registers an HTML transform in PL_PARTS (and optional files in PL_ASSETS, served at
// /_pl/...). This block runs them on every main-site HTML page (status 200, and 404 pages so they get the same phone menu) after the blocks before it.
// OFF SWITCH: set PL_ON to false. Nothing else needs undoing.
const PL_ON = true;
const PL_PARTS = [];
const PL_ASSETS = {};
__PARTS__
async function plFetch(request, env, ctx, inner) {
  if (!PL_ON || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let path = "/";
  try { path = new URL(request.url).pathname; } catch (e) { return inner.fetch(request, env, ctx); }
  if (PL_ASSETS[path]) {
    const [type, body] = PL_ASSETS[path];
    return new Response(request.method === "HEAD" ? null : body, { status: 200, headers: { "content-type": type, "cache-control": "public, max-age=3600" } });
  }
  const res = await inner.fetch(request, env, ctx);
  if (request.method !== "GET") return res;
  // /sitemap.xml: this block sees the finished sitemap (blocks after Growth add pages to it), so the real "last changed"
  // dates from the Growth block's grDates() are applied here to every page. Any doubt: the sitemap is served as it was.
  if (path === "/sitemap.xml") {
    try {
      if (res && res.status === 200 && typeof grDates === "function" && !res.headers.get("content-encoding")) {
        const x = await res.clone().text();
        const y = await grDates(x);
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
