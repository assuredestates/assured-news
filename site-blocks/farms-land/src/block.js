// ---------- Farms, land and smallholdings (25 December 2026) ----------
// Thanby asked on 25 Dec 2026 (thread "Add farms, land and estates service") to add farms and land, with the link
// "under the commercial header", then said "yes add eveything". This block serves /farms-and-land in the older
// contact-page frame (taken from /off-plan-register) with its own content, title, description and structured data, adds it to /sitemap.xml, adds a link in
// the Commercial part of the menus (computer and phone), and one line on /commercial and /developers-and-land.
// The form posts to /register/submit as a seller row whose address starts "LAND:". OFF SWITCH: set FL_ON to false.
const FL_ON = true;
const FL_ORIGIN = "https://assuredestates.co.uk";
const FL_PATH = "/farms-and-land";
const FL_FRAMES = ["/off-plan-register", "/contact"];
const FL_PAGE = __PAGE__;
const flEsc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
function flPage(html) {
  const pg = FL_PAGE, url = FL_ORIGIN + FL_PATH;
  const a = html.indexOf("<main tabindex"), b = html.indexOf('<section class="rs-mapband"'), k = html.indexOf("</style>", a);
  if (a < 0 || k < 0 || b < k) return null;
  let head = html.slice(0, a), missed = false;
  const swap = (re, to) => { if (!re.test(head)) missed = true; head = head.replace(re, to); };
  swap(/<title>[^<]*<\/title>/, () => "<title>" + flEsc(pg.title) + "</title>");
  for (const [attr, v] of [['name="description"', pg.desc], ['property="og:title"', pg.title], ['property="og:description"', pg.desc], ['property="og:url"', url]])
    swap(new RegExp("(<meta " + attr + ' content=")[^"]*(")'), (m, x, y) => x + flEsc(v) + y);
  swap(/(<link rel="canonical" href=")[^"]*(")/, (m, x, y) => x + url + y);
  if (missed) return null;
  // The frame page's own questions and breadcrumb are swapped for this page's.
  head = head.replace(/<script type="application\/ld\+json">(?:(?!<\/script>)[\s\S])*?"FAQPage"[\s\S]*?<\/script>/g, "")
    .replace(/\{"@type":"ListItem","position":2,[^{}]*\}/, () => JSON.stringify({ "@type": "ListItem", position: 2, name: pg.crumb, item: url }))
    .replace("</head>", () => pg.ld.map((x) => '<script type="application/ld+json">' + x + "</script>").join("") + "</head>");
  return head + html.slice(a, k + 8) + pg.main + html.slice(b);
}
// The Commercial menu on every page ("Land and new homes"), computer and phone, after the developers link.
const FL_MENU = '<a class="nv-l" href="/farms-and-land" data-b="Ask for a land valuation" data-img="__IMG__" data-k="Land" data-t="Sell fields, paddocks and smallholdings"><span class="nv-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 20h20M4 20c2-5 5-8 8-8s6 3 8 8M7 16l2-3M12 16v-4M17 16l-2-3M12 8V4M10 6h4"/></svg></span><span><strong>Farms, land and smallholdings</strong><em>Fields, paddocks and homes with land</em></span></a>';
// Marks: the two-row header of 25 Dec 2026 first, then older headers.
const FL_MENU_AFTER = ["<em>Sell your new homes off-plan, with a free price for each</em></span></a>", "<em>Sites, plots and development deals</em></span></a>"];
const FL_PHONE_AFTER = ['<a href="/developers-and-land">Land and development sites</a><a href="/developers">Developers</a>', '<a href="/developers">Sell new homes off-plan</a>', '<a href="/developers-and-land">Developers and land</a>'];
function flAfter(html, marks, add) {
  if (html.includes(add)) return html;
  for (const mark of marks) {
    const at = html.indexOf(mark);
    if (at >= 0) return html.slice(0, at + mark.length) + add + html.slice(at + mark.length);
  }
  return html;
}
function flMenu(html) {
  return flAfter(flAfter(html, FL_MENU_AFTER, FL_MENU), FL_PHONE_AFTER, '<a href="/farms-and-land">Farms, land and smallholdings</a>');
}
const FL_LINE = '<p class="fl-line" style="margin:18px 0 0;font-size:18px;line-height:1.5"><b>Selling fields, paddocks or a smallholding?</b> <a href="/farms-and-land" style="text-decoration:underline;text-underline-offset:3px">See how we sell farms, land and smallholdings</a>, by online auction or private sale.</p>';
function flCommercial(html) {
  if (html.includes('class="fl-line"')) return html;
  const sx = html.indexOf('<p class="sx-new">');
  if (sx >= 0) { const end = html.indexOf("</p>", sx); return end < 0 ? html : html.slice(0, end + 4) + '<p class="sx-new fl-line">Selling fields, paddocks or a smallholding? <a href="/farms-and-land">See how we sell farms and land</a></p>' + html.slice(end + 4); }
  const dv = html.indexOf('<p class="dv-line"');
  if (dv >= 0) { const end = html.indexOf("</p>", dv); return end < 0 ? html : html.slice(0, end + 4) + FL_LINE + html.slice(end + 4); }
  const at = html.indexOf("<b>Tenanted investments</b>"), end = at < 0 ? -1 : html.indexOf("</ul>", at);
  return end < 0 ? html : html.slice(0, end + 5) + FL_LINE + html.slice(end + 5);
}
function flLand(html) {
  return html.replace(/(<h2[^>]*>\s*What we sell\s*<\/h2>)/, (m) => m + '<p><a href="/farms-and-land"><b>Fields, paddocks, smallholdings or woodland?</b></a> See how we sell farms and land.</p>');
}
function flSitemap(xml) {
  const end = xml.lastIndexOf("</urlset>");
  if (end < 0 || xml.includes("<loc>" + FL_ORIGIN + FL_PATH + "</loc>")) return xml;
  return xml.slice(0, end) + "<url><loc>" + FL_ORIGIN + FL_PATH + "</loc><lastmod>__DATE__</lastmod></url>" + xml.slice(end);
}
async function flChange(res, type, change) {
  if (!res || res.status !== 200 || res.headers.get("content-encoding") || !(res.headers.get("content-type") || "").includes(type)) return res;
  const text = await res.text();
  let out = text;
  try { out = change(text) || text; } catch (e) { /* keep the page as it was */ }
  const hd = new Headers(res.headers);
  for (const k of ["content-length", "etag", "last-modified"]) hd.delete(k);
  return new Response(out, { status: 200, headers: hd });
}
async function flFetch(request, env, ctx) {
  const url = new URL(request.url), path = url.pathname;
  if (!FL_ON || (request.method !== "GET" && request.method !== "HEAD")) return FL_INNER.fetch(request, env, ctx);
  if (path === FL_PATH + "/") return Response.redirect(url.origin + FL_PATH + url.search, 301);
  if (path === FL_PATH) {
    // Frame: a page still in the older contact-page layout (/contact itself was rebuilt on 24 Dec 2026).
    for (const frame of FL_FRAMES) {
      const res = await FL_INNER.fetch(new Request(url.origin + frame, { headers: request.headers }), env, ctx);
      let made = false;
      const out = await flChange(res, "text/html", (t) => { const page = flPage(t); made = !!page; return page && flMenu(page); });
      if (made) return request.method === "HEAD" ? new Response(null, { status: 200, headers: out.headers }) : out;
    }
    return FL_INNER.fetch(request, env, ctx);
  }
  const res = await FL_INNER.fetch(request, env, ctx);
  if (request.method !== "GET") return res;
  if (path === "/sitemap.xml") return flChange(res, "xml", flSitemap);
  const own = { "/commercial": flCommercial, "/developers-and-land": flLand }[path];
  return flChange(res, "text/html", (t) => flMenu(own ? own(t) : t));
}
export default Object.assign({}, FL_INNER, { fetch: flFetch });
// ---------- end of Farms, land and smallholdings ----------
