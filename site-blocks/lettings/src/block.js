// ---------- Lettings page (23 December 2026) ----------
// Thanby asked on 23 Dec 2026 (19:09-19:57 UTC, thread "Plan a lettings arm") for a lettings page that is public so Google
// can rank it, but "completely separate and hidden": no menu, footer, News or other page links to it. This block serves
// /lettings, the guide hub /lettings/guides and each /lettings/guides/<slug> (the /contact page's frame with their own
// content, title, description and questions data) and adds them to /sitemap.xml. It changes no other page. Guides are
// linked only from /lettings and from each other. The interest form posts to /register/submit as a seller row whose
// notes start "LETTINGS landlord interest". OFF SWITCH: set LT_ON to false; these addresses then answer as before.
const LT_ON = true;
const LT_ORIGIN = "https://assuredestates.co.uk";
// path -> { title, desc, crumb, main, ld }
const LT_PAGES = __PAGES__;
const ltEsc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
function ltPage(html, path) {
  const pg = LT_PAGES[path];
  const a = html.indexOf("<main tabindex"), b = html.indexOf('<section class="rs-mapband"');
  if (!pg || a < 0 || b < a) return null;
  const k = html.indexOf("</style>", a);
  if (k < 0 || k > b) return null;
  const url = LT_ORIGIN + path;
  let head = html.slice(0, a);
  if (!/<title>[^<]*<\/title>/.test(head) || head.indexOf('rel="canonical"') < 0) return null;
  head = head.replace(/<title>[^<]*<\/title>/, () => "<title>" + ltEsc(pg.title) + "</title>")
    .replace(/(<meta name="description" content=")[^"]*(")/, (m, x, y) => x + ltEsc(pg.desc) + y)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, (m, x, y) => x + ltEsc(pg.title) + y)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, (m, x, y) => x + ltEsc(pg.desc) + y)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, (m, x, y) => x + url + y)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, (m, x, y) => x + url + y)
    .replace('{"@type":"ListItem","position":2,"name":"Contact us","item":"https://assuredestates.co.uk/contact"}', () => {
      const trail = [["Lettings", "/lettings"], ["Landlord guides", "/lettings/guides"], [pg.name || pg.crumb, path]].filter((x, n) => n === 2 ? path !== "/lettings" && path !== "/lettings/guides" : n === 0 || path.startsWith(x[1]));
      return trail.map((x, n) => JSON.stringify({ "@type": "ListItem", position: n + 2, name: x[0], item: LT_ORIGIN + x[1] }).replace(/</g, "\\u003C")).join(",");
    })
    .replace("</head>", () => [pg.ld, pg.art].filter(Boolean).map((x) => '<script type="application/ld+json">' + x + "</script>").join("") + "</head>");
  if (head.indexOf(url + '"') < 0) return null;
  return head + html.slice(a, k + 8) + pg.main + html.slice(b);
}
async function ltFetch(request, env, ctx, inner) {
  if (!LT_ON || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let url;
  try { url = new URL(request.url); } catch (e) { return inner.fetch(request, env, ctx); }
  const path = url.pathname;
  if (path.length > 1 && path.endsWith("/") && LT_PAGES[path.slice(0, -1)]) return Response.redirect(url.origin + path.slice(0, -1), 301);
  if (LT_PAGES[path]) {
    try {
      const res = await inner.fetch(new Request(url.origin + "/contact", { method: "GET", headers: request.headers }), env, ctx);
      if (res && res.status === 200 && !res.headers.get("content-encoding") && (res.headers.get("content-type") || "").includes("text/html")) {
        const out = ltPage(await res.text(), path);
        if (out) {
          const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag"); hd.delete("last-modified");
          return new Response(request.method === "HEAD" ? null : out, { status: 200, headers: hd });
        }
      }
    } catch (e) { /* fall through to the page as it was */ }
    return inner.fetch(request, env, ctx);
  }
  if (path === "/sitemap.xml" && request.method === "GET") {
    const res = await inner.fetch(request, env, ctx);
    let text = null;
    try {
      if (!res || res.status !== 200 || res.headers.get("content-encoding")) return res;
      text = await res.text();
      const end = text.lastIndexOf("</urlset>");
      if (end < 0) return new Response(text, { status: 200, headers: res.headers });
      let add = "";
      for (const p of Object.keys(LT_PAGES)) if (text.indexOf("<loc>" + LT_ORIGIN + p + "</loc>") < 0) add += "<url><loc>" + LT_ORIGIN + p + "</loc><lastmod>__DATE__</lastmod></url>";
      if (!add) return new Response(text, { status: 200, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(text.slice(0, end) + add + text.slice(end), { status: 200, headers: hd });
    } catch (e) { return text !== null ? new Response(text, { status: 200, headers: res.headers }) : res; }
  }
  return inner.fetch(request, env, ctx);
}
export default Object.assign({}, LT_INNER, { fetch(request, env, ctx) { return ltFetch(request, env, ctx, LT_INNER); } });
// ---------- end of Lettings page ----------
