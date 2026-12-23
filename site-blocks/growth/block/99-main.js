// ---- Growth v1: the two entry points wired into the Worker ----
function grPath(p) { p = String(p || "/").replace(/\.html$/, ""); return p.length > 1 ? p.replace(/\/$/, "") : p; }
async function grFrame(request) {
  const url = new URL(request.url), src = new Request(url.origin + "/price-guide", { headers: request.headers });
  const res = await nxAfter(src, await AE_MAIN.fetch(src));
  return res && res.status === 200 ? res : null;
}
function grReply(res, body, type) {
  const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
  if (type) hd.set("content-type", type);
  return new Response(body, { status: 200, headers: hd });
}
async function grRoute(request) {
  const url = new URL(request.url), p = grPath(url.pathname);
  if (request.method === "POST" && p === "/instant-valuation/email") return geRoute(request);
  if (request.method === "POST" && p === "/instant-valuation/follow-up") return gfuRoute(request);
  if (request.method !== "GET") return null;
  let m;
  if (p === "/instant-valuation/estimate") return gvRoute(request, url);
  if (p === "/instant-valuation") {
    const res = await lbRoute(request);
    if (!res || res.status !== 200) return res;
    const html = await res.text();
    return grReply(res, gvPage(html) || html);
  }
  if ((m = /^\/calculators\/([a-z-]+)$/.exec(p)) && GC_PAGES[m[1]]) {
    if (url.pathname !== p) return Response.redirect(url.origin + p, 301);
    const res = await grFrame(request);
    if (!res) return null;
    const html = gcPageHtml(await res.text(), m[1]);
    return html ? grReply(res, html) : null;
  }
  // The report pages have their own Worker on exact addresses, which Cloudflare does not match once a "?" follows
  // (a tracking code, say). Those land here: send them to the plain address.
  if ((p === "/market-reports" || p === "/house-prices") && url.search) return new Response(null, { status: 301, headers: { location: "/market-reports", "cache-control": "public, max-age=3600" } });
  if (p === "/robots.txt" && GR_REPORTS) {
    const res = await AE_MAIN.fetch(request, GR_ENV);
    if (!res || res.status !== 200) return res;
    let t = await res.text();
    const line = "Sitemap: https://assuredestates.co.uk/house-prices/sitemap.xml";
    if (/^Sitemap:/m.test(t) && !t.includes(line)) t = t.replace(/\s*$/, "\n" + line + "\n");
    try { t = gzRobots(t); } catch (e) {}
    return grReply(res, t);
  }
  if (p === "/llms.txt") {
    let idx = null; try { idx = await grIndex(); } catch (e) {}
    return new Response(gzLlms(idx), { status: 200, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
  }
  if (p === "/sitemap.xml") {
    const res = await lbRoute(request);
    if (!res || res.status !== 200) return res;
    let x = await res.text();
    const add = Object.keys(GC_PAGES).map((s) => "/calculators/" + s).filter((u) => !x.includes(u + "</loc>"))
      .map((u) => "<url><loc>https://assuredestates.co.uk" + u + "</loc><lastmod>2026-12-20</lastmod></url>").join("");
    if (add && x.includes("</urlset>")) x = x.replace("</urlset>", add + "</urlset>");
    try { x = await grDates(x); } catch (e) {}
    return grReply(res, x);
  }
  return null;
}
// Real "last changed" dates for /sitemap.xml: site-data/sitemap-dates.json is kept by tools/sitemap-dates/update.py
// (daily GitHub Action), which moves a page's date only when the words on it change. Pages it does not list keep
// the date they had. If the file cannot be read, the sitemap is served unchanged.
let GR_DATES = { at: 0, v: null };
async function grDates(x) {
  const now = Date.now();
  if (!GR_DATES.v || now - GR_DATES.at > 3600000) {
    let v = null;
    try {
      const r = await Promise.race([fetch(GR_DATA.replace(/reports\/$/, "") + "sitemap-dates.json", { cf: { cacheTtl: 3600, cacheEverything: true } }),
        new Promise((done) => setTimeout(() => done(null), 1500))]);
      const j = r && r.ok ? await r.json() : null;
      if (j && typeof j === "object" && Object.keys(j).length > 50) v = j;
    } catch (e) { v = null; }
    if (v || !GR_DATES.v) GR_DATES = { at: v ? now : now - 3300000, v: v || GR_DATES.v };
  }
  const d = GR_DATES.v;
  if (!d) return x;
  return x.replace(/<url>\s*<loc>\s*https:\/\/assuredestates\.co\.uk([^<\s]*)\s*<\/loc>\s*<lastmod>[^<]*<\/lastmod>/g, (m, p) => {
    const e = d[p || "/"];
    return e && /^\d{4}-\d{2}-\d{2}$/.test(e.d) ? m.replace(/<lastmod>[^<]*<\/lastmod>/, "<lastmod>" + e.d + "</lastmod>") : m;
  });
}
async function grAfter(html, path) {
  try {
    if (typeof html !== "string" || html.indexOf("</body>") < 0) return html;
    const p = grPath(path);
    let h = html, idx = null;
    try { idx = await grIndex(); } catch (e) {}
    try { h = gqAfter(h, p); } catch (e) {}
    try { h = await gcAfter(h, p, idx); } catch (e) {}
    try { h = gfAfter(h, p); } catch (e) {}
    try { h = gxAfter(h, p); } catch (e) {}
    try { h = await giAfter(h, p); } catch (e) {}
    try { h = glAfter(h, p, idx); } catch (e) {}
    try { h = gfuPrivacy(h, p); } catch (e) {}
    try { h = gsAfter(h, p); } catch (e) {}
    try { h = await gkAfter(h, p); } catch (e) {}
    try { h = guAfter(h, p); } catch (e) {}
    try { h = gzAfter(h, p); } catch (e) {}
    try { h = gmAfter(h); } catch (e) {}
    return h;
  } catch (e) { return html; }
}
