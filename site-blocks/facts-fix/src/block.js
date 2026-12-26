// ---------- Facts fix (22 December 2026) ----------
// Thanby picked "All of A, B and C" on 22 Dec 2026 (23:16 UTC, thread "Find next website improvements"). Part A is
// wrong facts showing on the site: "late June 2027" (now "around mid 2027"), "combined 20 years" (now "between us we
// have over 50 years of experience"), the selling calculators' "Our fee, 1%" + "VAT on the fee" lines (now one line
// including VAT), "we reply" lines, "auction room", "our solicitors", "HMRC supervises us", the glossary's buyer's
// premium line, "West Midlands" area wording, the example auction lot's old buyer fee, two example auction screens
// and the /estate-agency valuation box that showed white text on white. Also Thanby's 23:16 ask: "Don't say we sold,
// say that have sold". It is the LAST block in the script, so it runs after every other block and only changes what
// they leave. It changes: HTML pages (status 200 or 404) and /llms.txt, /llms-full.txt as text; the shared /_po2
// scripts (pages load them with "&ff=<FF_V>" added, so browsers fetch the corrected copy); and it serves the two
// corrected example screens. Rules: site-blocks/facts-fix/src/rules.js in the assured-news repository.
// OFF SWITCH: set FF_ON to false. Nothing else needs undoing.
const FF_ON = true;
__RULES__
const FF_IMG = __IMAGES__;
const FF_V = (() => { let h = 5381; for (const c of JSON.stringify([FF_RULES, FF_PAGE_RULES].map((x) => JSON.stringify(x, (k, v) => (v instanceof RegExp ? String(v) : v))))) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h.toString(36); })();
const FF_TEXT_PATHS = ["/llms.txt", "/llms-full.txt"];
// Link preview picture (23 Dec 2026): the old one said "Staffordshire and the West Midlands". The corrected picture
// is fetched from the assured-news repository at a fixed commit (not embedded, to keep the script small) and kept in
// the Worker cache. Pages point at /og-share.jpg?v=ae2 (rule in src/more/r4-og.js) so social networks fetch it afresh.
// If the fetch fails the request falls through to the older picture.
const FF_OG_SRC = "https://raw.githubusercontent.com/assuredestates/assured-news/a2771a5c5cf18737f185e6f9049f7a42001e1104/site-blocks/facts-fix/img/og-share-ae2.jpg";
async function ffOg(request, ctx) {
  const key = new Request(new URL(request.url).origin + "/og-share.jpg?ffog=a2771a5");
  let cache = null;
  try { cache = caches.default; const hit = await cache.match(key); if (hit) return hit; } catch (e) {}
  const r = await fetch(FF_OG_SRC, { cf: { cacheTtl: 2592000, cacheEverything: true } });
  if (!r || !r.ok) return null;
  const out = new Response(r.body, { status: 200, headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=2592000, immutable", "x-content-type-options": "nosniff" } });
  try { if (cache) { const put = cache.put(key, out.clone()); if (ctx && ctx.waitUntil) ctx.waitUntil(put); } } catch (e) {}
  return out;
}
async function ffFetch(request, env, ctx, inner) {
  if (!FF_ON || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let url = null;
  try { url = new URL(request.url); } catch (e) { return inner.fetch(request, env, ctx); }
  const path = url.pathname;
  if (path === "/og-share.jpg") {
    try { const og = await ffOg(new Request(request.url, { method: "GET" }), ctx); if (og) return request.method === "HEAD" ? new Response(null, { status: 200, headers: og.headers }) : og; } catch (e) {}
    return inner.fetch(request, env, ctx);
  }
  if (request.method !== "GET") return inner.fetch(request, env, ctx);
  const img = FF_IMG[path] || FF_IMG[path.replace(/-ff\.jpg$/, ".jpg")];
  if (img && /\/sold-media\/auction-examples\/ex[23](?:-ff)?\.jpg$/.test(path)) {
    return new Response(Uint8Array.from(atob(img), (c) => c.charCodeAt(0)), { status: 200, headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=2592000, immutable" } });
  }
  if (path.startsWith("/_po2/") && path.endsWith(".js") && url.searchParams.has("ff")) {
    const plain = new URL(url); plain.searchParams.delete("ff");
    const r = await inner.fetch(new Request(plain.toString(), request), env, ctx);
    if (!r || r.status !== 200 || r.headers.get("content-encoding")) return r;
    let t = null;
    try {
      t = await r.text();
      const o = ffText(t, path);
      const hd = new Headers(r.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(o, { status: 200, statusText: r.statusText, headers: hd });
    } catch (e) { return t !== null ? new Response(t, { status: 200, statusText: r.statusText, headers: r.headers }) : r; }
  }
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || (res.status !== 200 && res.status !== 404) || res.headers.get("content-encoding")) return res;
    const ct = res.headers.get("content-type") || "";
    const html = ct.includes("text/html");
    if (!html && !(ct.includes("text/plain") && FF_TEXT_PATHS.indexOf(path) !== -1)) return res;
    let text = null;
    try {
      text = await res.text();
      const out = html ? ffHtml(text, path, FF_V) : ffText(text, path);
      if (out === text) return new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return text !== null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : res; }
  } catch (e) { return res; }
}
export default Object.assign({}, FF_INNER, { fetch(request, env, ctx) { return ffFetch(request, env, ctx, FF_INNER); } });
// ---------- end of Facts fix ----------
