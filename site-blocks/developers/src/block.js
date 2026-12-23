// ---------- For developers (23 December 2026) ----------
// Thanby asked on 23 Dec 2026 (22:36 to 22:39 UTC, thread "Win off-plan leads") for off-plan leads, with developers
// contacting us first. This block serves /developers, three short guides and a new-build price table under it, and
// /off-plan-register for buyers. Each uses the /contact page's frame with its own content, title, description and
// structured data. It also adds the pages to /sitemap.xml and one link to /developers on /developers-and-land.
// The forms post to /register/submit: developers as a seller row whose address starts "DEVELOPER scheme:", buyers as a
// buyer row with the position "Off-plan register". OFF SWITCH: set DV_ON to false.
const DV_ON = true;
const DV_ORIGIN = "https://assuredestates.co.uk";
// path -> { title, desc, crumb, main, ld }
const DV_PAGES = __PAGES__;
const dvEsc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
function dvPage(html, path) {
  const pg = DV_PAGES[path], url = DV_ORIGIN + path;
  const a = html.indexOf("<main tabindex"), b = html.indexOf('<section class="rs-mapband"'), k = html.indexOf("</style>", a);
  if (a < 0 || k < 0 || b < k) return null;
  let head = html.slice(0, a), missed = false;
  const swap = (re, to) => { if (!re.test(head)) missed = true; head = head.replace(re, to); };
  swap(/<title>[^<]*<\/title>/, () => "<title>" + dvEsc(pg.title) + "</title>");
  for (const [attr, v] of [['name="description"', pg.desc], ['property="og:title"', pg.title], ['property="og:description"', pg.desc], ['property="og:url"', url]])
    swap(new RegExp("(<meta " + attr + ' content=")[^"]*(")'), (m, x, y) => x + dvEsc(v) + y);
  swap(/(<link rel="canonical" href=")[^"]*(")/, (m, x, y) => x + url + y);
  if (missed) return null;
  const trail = [["For developers", "/developers"], [pg.crumb, path]].slice(path.startsWith("/developers/") ? 0 : 1);
  head = head.replace('{"@type":"ListItem","position":2,"name":"Contact us","item":"' + DV_ORIGIN + '/contact"}', () => trail.map((x, n) => JSON.stringify({ "@type": "ListItem", position: n + 2, name: x[0], item: DV_ORIGIN + x[1] })).join(","))
    .replace("</head>", () => pg.ld.map((x) => '<script type="application/ld+json">' + x + "</script>").join("") + "</head>");
  return head + html.slice(a, k + 8) + pg.main + html.slice(b);
}
// One link on the land page, under its "Selling the homes you build" heading.
function dvLandLink(html) {
  return html.replace(/(<h2[^>]*>\s*Selling the homes you build\s*<\/h2>)/, (m) => m + '<p><a href="/developers"><b>Building now? Get a free price for every home on your scheme</b></a>, and see how we sell off-plan.</p>');
}
function dvSitemap(xml) {
  const end = xml.lastIndexOf("</urlset>");
  if (end < 0) return xml;
  return xml.slice(0, end) + Object.keys(DV_PAGES).filter((p) => !xml.includes("<loc>" + DV_ORIGIN + p + "</loc>")).map((p) => "<url><loc>" + DV_ORIGIN + p + "</loc><lastmod>__DATE__</lastmod></url>").join("") + xml.slice(end);
}
// Changes the text of a good answer. Anything else, or a change that fails, goes out as it came.
async function dvChange(res, type, change) {
  if (!res || res.status !== 200 || res.headers.get("content-encoding") || !(res.headers.get("content-type") || "").includes(type)) return res;
  const text = await res.text();
  let out = text;
  try { out = change(text) || text; } catch (e) { /* keep the page as it was */ }
  const hd = new Headers(res.headers);
  for (const k of ["content-length", "etag", "last-modified"]) hd.delete(k);
  return new Response(out, { status: 200, headers: hd });
}
async function dvFetch(request, env, ctx) {
  const url = new URL(request.url), path = url.pathname;
  if (!DV_ON || (request.method !== "GET" && request.method !== "HEAD")) return DV_INNER.fetch(request, env, ctx);
  if (path.length > 1 && path.endsWith("/") && DV_PAGES[path.slice(0, -1)]) return Response.redirect(url.origin + path.slice(0, -1) + url.search, 301);
  if (DV_PAGES[path]) {
    const res = await DV_INNER.fetch(new Request(url.origin + "/contact", { headers: request.headers }), env, ctx);
    let made = false;
    const out = await dvChange(res, "text/html", (t) => { const page = dvPage(t, path); made = !!page; return page; });
    if (!made) return DV_INNER.fetch(request, env, ctx);
    return request.method === "HEAD" ? new Response(null, { status: 200, headers: out.headers }) : out;
  }
  if (request.method === "GET" && path === "/developers-and-land") return dvChange(await DV_INNER.fetch(request, env, ctx), "text/html", dvLandLink);
  if (request.method === "GET" && path === "/sitemap.xml") return dvChange(await DV_INNER.fetch(request, env, ctx), "xml", dvSitemap);
  return DV_INNER.fetch(request, env, ctx);
}
export default Object.assign({}, DV_INNER, { fetch: dvFetch });
// ---------- end of For developers ----------
