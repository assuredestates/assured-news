// ---------- Services and sectors (25 December 2026) ----------
// Thanby asked on 25 Dec 2026 (23:16 UTC, thread "Add services, sectors and ESG pages") for an ESG section and a services
// and sectors list like a big national agency's, but only with what we really do. This block serves /services, /sectors and
// /sustainability and /consultancy (and sends /esg there) inside the /contact page's frame, adds them to /sitemap.xml, and puts two links
// in the Contact menu (computer and phone) and the footer. OFF SWITCH: set SS_ON to false.
const SS_ON = true;
const SS_ORIGIN = "https://assuredestates.co.uk";
const SS_PAGES = __PAGES__;
const SS_ALIAS = __ALIAS__;
const SS_ESG = __ESGLINKS__;
const ssEsc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
// The frame: everything of /contact except its content, which sits from <div id="rb-page"> to the Turnstile script.
function ssPage(html, path) {
  const pg = SS_PAGES[path], url = SS_ORIGIN + path;
  const a = html.indexOf('<div id="rb-page">'), b = html.indexOf('<script src="https://challenges.cloudflare.com/turnstile', a);
  if (a < 0 || b < 0) return null;
  let head = html.slice(0, a), missed = false;
  const swap = (re, to) => { if (!re.test(head)) missed = true; head = head.replace(re, to); };
  swap(/<title>[^<]*<\/title>/, () => "<title>" + ssEsc(pg.title) + "</title>");
  for (const [attr, v] of [['name="description"', pg.desc], ['property="og:title"', pg.title], ['property="og:description"', pg.desc], ['property="og:url"', url]])
    swap(new RegExp("(<meta " + attr + ' content=")[^"]*(")'), (m, x, y) => x + ssEsc(v) + y);
  swap(/(<link rel="canonical" href=")[^"]*(")/, (m, x, y) => x + url + y);
  if (missed) return null;
  head = head.replace('{"@type":"ListItem","position":2,"name":"Contact us","item":"' + SS_ORIGIN + '/contact"}', () => JSON.stringify({ "@type": "ListItem", position: 2, name: pg.crumb, item: url }))
    .replace("</head>", () => pg.ld.map((x) => '<script type="application/ld+json">' + x + "</script>").join("") + "</head>");
  const c = html.indexOf("</script>", b);
  return head + '<div id="rb-page">' + pg.main + "</div>\n" + html.slice(c + 9);
}
// Two links in the Contact menu, after "Our 12 promises", on computer and phone, and two in the footer.
const SS_MENU = __MENU__;
const SS_CMENU = __CMENU__;
// Footer "Services" and "Property we sell" columns (Thanby 25 Dec 2026 23:51 UTC: "add serves and sectors in footer"),
// a full-width row between the footer's top columns and its legal strip, on every page that has footer#ae-foot.
const SS_FOOT = __FOOT__;
function ssFoot(html) {
  if (html.includes('<div class="ssf"')) return html;
  const f = html.indexOf('<footer id="ae-foot"'), at = f < 0 ? -1 : html.indexOf('<div class="aef-bot">', f);
  return at < 0 ? html : html.slice(0, at) + SS_FOOT + html.slice(at);
}
const SS_MARKS = [
  ["<em>Twelve commitments to every seller</em></span></a>", SS_MENU],
  ['<a href="/our-promise">Our 12 promises</a>', SS_ESG ? '<a href="/services">Our services</a><a href="/sustainability">Sustainability (ESG)</a>' : '<a href="/services">Our services</a>'],
  ['<li><a href="/our-promise">Our promise</a></li>', SS_ESG ? '<li><a href="/sustainability">Sustainability (ESG)</a></li>' : ""],
  // Coordinator 26 Dec 2026 00:57 UTC under Thanby's standing yes: "Site map" link at the end of the footer legal row.
  ['<a href="/accessibility">Accessibility</a><a href="/legal">Company information</a>', '<a href="/site-map">Site map</a>'],
].concat(SS_CMENU ? [
  ["<em>Sell your new homes off-plan, with a free price for each</em></span></a>", SS_CMENU],
  ['<a href="/developers">Developers</a>', '<a href="/consultancy">Property consultancy</a>'],
] : []);
// /areas: one more section (same look as its "Worcestershire and Shropshire" one) linking the 23 newer
// /estate-agents-* pages (26 Dec 2026), placed before the page's closing valuation section.
const SS_AREAS = __AREAS__;
function ssAreas(html) {
  if (!SS_AREAS || html.includes('id="more-towns"')) return html;
  const at = html.indexOf('<section class="ar-end" id="sx-end">');
  return at < 0 ? html : html.slice(0, at) + SS_AREAS + html.slice(at);
}
function ssLinks(html, path) {
  if (path === "/areas" || path === "/areas/") html = ssAreas(html);
  for (const [mark, add] of SS_MARKS) {
    const at = html.indexOf(mark);
    if (!add || at < 0 || html.includes(add)) continue;
    html = html.slice(0, at + mark.length) + add + html.slice(at + mark.length);
  }
  return ssFoot(html);
}
function ssSitemap(xml) {
  const end = xml.lastIndexOf("</urlset>");
  if (end < 0) return xml;
  return xml.slice(0, end) + Object.keys(SS_PAGES).filter((p) => !xml.includes("<loc>" + SS_ORIGIN + p + "</loc>")).map((p) => "<url><loc>" + SS_ORIGIN + p + "</loc><lastmod>__DATE__</lastmod></url>").join("") + xml.slice(end);
}
async function ssChange(res, type, change) {
  if (!res || res.status !== 200 || res.headers.get("content-encoding") || !(res.headers.get("content-type") || "").includes(type)) return res;
  const text = await res.text();
  let out = text;
  try { out = change(text) || text; } catch (e) { /* keep the page as it was */ }
  const hd = new Headers(res.headers);
  for (const k of ["content-length", "etag", "last-modified"]) hd.delete(k);
  return new Response(out, { status: 200, headers: hd });
}
async function ssFetch(request, env, ctx) {
  const url = new URL(request.url), path = url.pathname;
  if (!SS_ON || (request.method !== "GET" && request.method !== "HEAD")) return SS_INNER.fetch(request, env, ctx);
  const bare = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
  if (SS_ALIAS[bare]) return Response.redirect(url.origin + SS_ALIAS[bare] + url.search, SS_ESG || bare === "/services-and-sectors" ? 301 : 302);
  if (bare !== path && SS_PAGES[bare]) return Response.redirect(url.origin + bare + url.search, 301);
  if (SS_PAGES[path]) {
    const res = await SS_INNER.fetch(new Request(url.origin + "/contact", { headers: request.headers }), env, ctx);
    let made = false;
    const out = await ssChange(res, "text/html", (t) => { const page = ssPage(t, path); made = !!page; return page && ssLinks(page); });
    if (!made) return SS_INNER.fetch(request, env, ctx);
    return request.method === "HEAD" ? new Response(null, { status: 200, headers: out.headers }) : out;
  }
  const res = await SS_INNER.fetch(request, env, ctx);
  if (request.method !== "GET") return res;
  if (path === "/sitemap.xml") return ssChange(res, "xml", ssSitemap);
  return ssChange(res, "text/html", (t) => ssLinks(t, path));
}
export default Object.assign({}, SS_INNER, { fetch: ssFetch });
// ---------- end of Services and sectors ----------
