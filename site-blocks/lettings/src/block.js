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
// The free landlord database guide (files/landlord-database-guide.html, printed to PDF).
const LT_PDF = "__PDF__", LT_PDF_ENG = "__PDFENG__";
const ltEsc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
__AREAMAP__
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
  // The frame's own map box goes: /lettings and the rental valuation page carry the drawn map where their areas belong.
  const out = head + html.slice(a, k + 8) + pg.main.replace("<!--AREAMAP-->", () => ltAreaMap("l", "")) + html.slice(b).replace(LT_BAND_RE, "");
  return out;
}
// Asking rents by postcode on the town pages (Thanby, 23 Dec 2026: "use the propoerty data"). The PropertyData figures are
// kept and refreshed about once a month by the report pages' Worker (service binding REPORTS), so this spends no extra
// credits and nothing from PropertyData is saved in the repository. With no binding, a slow answer or too few figures, the
// section is left out and the rest of the page is unchanged.
const LT_RENTS = new Map();
async function ltRents(env, slug) {
  const hit = LT_RENTS.get(slug);
  if (hit && Date.now() - hit.at < 600000) return hit.v;
  let v = "";
  try {
    if (!env || !env.REPORTS) return "";
    const res = await Promise.race([env.REPORTS.fetch("https://assuredestates.co.uk/house-prices/frag/invest/" + slug), new Promise((done) => setTimeout(() => done(null), 2500))]);
    if (!res || (res.status !== 200 && res.status !== 204)) return "";
    if (res.status === 200) v = ltRentTable(await res.text());
  } catch (e) { return ""; }
  LT_RENTS.set(slug, { at: Date.now(), v });
  return v;
}
function ltRentTable(t) {
  const when = (/gi-asof">As at (\d{1,2} [A-Z][a-z]+ \d{4})</.exec(t) || [])[1], rows = [];
  const re = /<tr><td><a href="\/house-prices\/([a-z0-9]+)#now">([A-Z0-9]+)<\/a><\/td><td class="gi-h">([^<]*)<\/td><td class="gi-n">([^<]*)<\/td><td class="gi-n">(&pound;|\u00a3)([\d,]+)<\/td><td class="gi-n">([\d.]+%)<\/td><\/tr>/g;
  let m;
  while ((m = re.exec(t))) rows.push({ u: m[1], d: m[2], n: m[3], ask: m[4], rent: m[6], y: m[7] });
  if (!when || !rows.length) return "";
  const val = (x) => +x.rent.replace(/,/g, ""), hi = rows.slice().sort((a, b) => val(b) - val(a)), lo = hi[hi.length - 1];
  const say = rows.length > 1 && val(hi[0]) > val(lo) ? "<p>The middle asking rent runs from \u00a3" + lo.rent + " a month in " + lo.d + " (" + lo.n + ") to \u00a3" + hi[0].rent + " in " + hi[0].d + " (" + hi[0].n + ").</p>" : "";
  return '<h2 id="asking">Asking rents by postcode</h2><p>These are the homes being advertised to let now, as at ' + when + ". Asking rents are often higher than the official averages above, which also count tenants who moved in some time ago.</p>" + say
    + "<table><thead><tr><th>Postcode</th><th>Middle asking rent a month</th><th>Middle asking price</th><th>Typical yield</th></tr></thead><tbody>"
    + rows.map((x) => '<tr><td><a href="/house-prices/' + x.u + '">' + x.d + "</a> " + x.n + '</td><td data-l="Middle asking rent a month">\u00a3' + x.rent + '</td><td data-l="Middle asking price">' + x.ask + '</td><td data-l="Typical yield">' + x.y + "</td></tr>").join("")
    + '</tbody></table><p class="lg-src">Asking rents and prices are gathered from the main property portals by PropertyData and refreshed about once a month. The yield is before costs.</p>';
}
// The local rent guide on /lettings/rental-valuation: what similar homes near a postcode are advertised to let for
// (PropertyData, through gvPd in the Growth block, which holds the key and caches). Each lookup needs a passed security
// check, so robots cannot use up the monthly allowance. PropertyData gives rents by the week.
const LT_KINDS = { T: "terraced_house", S: "semi-detached_house", D: "detached_house", F: "flat" }, LT_MIN = 5, LT_MILES = 3;
// The postcode districts of the five counties we cover (SY15 and above are in Wales).
const LT_AREA = /^(?:(?:ST|WS|WV|B|DY|CV|TF|WR)\d{1,2}|SY(?:\d|1[0-4])|DE1[345])$/;
function ltRentGuide(j) {
  const raw = j && j.data && j.data.long_let && j.data.long_let.raw_data;
  if (!Array.isArray(raw)) return null;
  const seen = new Set(), homes = [];
  for (const h of raw) {
    const week = +h.price, miles = parseFloat(h.distance);
    if (!(week >= 40 && week <= 2500) || !(miles <= LT_MILES)) continue;
    // The same home is often on two portals: same postcode and same rent counts once.
    const pc = (/[A-Z]{1,2}\d[A-Z\d]? \d[A-Z]{2}$/.exec(String(h.address || "").toUpperCase()) || [])[0], key = pc ? pc + "|" + week : "";
    if (key && seen.has(key)) continue;
    if (key) seen.add(key);
    homes.push({ month: week * 52 / 12, miles });
  }
  if (homes.length < LT_MIN) return null;
  const v = homes.map((h) => h.month).sort((a, b) => a - b), five = (n) => Math.round(n / 5) * 5;
  const q = (f) => { const i = (v.length - 1) * f, lo = Math.floor(i); return v[lo] + (v[Math.ceil(i)] - v[lo]) * (i - lo); };
  return { lo: five(q(0.15)), mid: five(q(0.5)), hi: five(q(0.85)), n: homes.length, miles: Math.max(...homes.map((h) => h.miles)) };
}
async function ltGuideRoute(request, env, url) {
  const reply = (o, st) => new Response(JSON.stringify(o), { status: st || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
  try {
    if (typeof gvPd !== "function" || typeof RG_TS_SECRET !== "string") return reply({ error: "off" }, 503);
    const m = ENG_PC_RE.exec(String(url.searchParams.get("postcode") || "").toUpperCase().replace(/[^A-Z0-9]/g, ""));
    const kind = LT_KINDS[url.searchParams.get("type")], beds = url.searchParams.get("beds");
    if (!m || !kind || !/^[0-5]$/.test(beds || "")) return reply({ error: "postcode" }, 400);
    if (!LT_AREA.test(m[1])) return reply({ error: "area" }, 400);
    const tok = request.headers.get("x-ts") || "";
    if (!tok) return reply({ error: "check" }, 400);
    const tv = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST",
      body: new URLSearchParams({ secret: RG_TS_SECRET, response: tok, remoteip: request.headers.get("CF-Connecting-IP") || "" }) });
    if (!(await tv.json()).success) return reply({ error: "check" }, 400);
    if (!GR_ENV) GR_ENV = env;            // this route answers before the Growth block has seen the request
    const pc = m[1] + " " + m[2], ask = async (type) => ltRentGuide(await gvPd("rents", { postcode: pc, type, bedrooms: beds, points: 20 }, 14));
    let guide = await ask(kind), any = false;
    if (!guide && kind !== "flat") { guide = await ask("house"); any = !!guide; }
    return reply({ ok: true, pc, guide, any });
  } catch (e) { return reply({ error: "server" }, 500); }
}
async function ltFetch(request, env, ctx, inner) {
  if (!LT_ON || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let url;
  try { url = new URL(request.url); } catch (e) { return inner.fetch(request, env, ctx); }
  const path = url.pathname;
  if (path.length > 1 && path.endsWith("/") && LT_PAGES[path.slice(0, -1)]) return Response.redirect(url.origin + path.slice(0, -1), 301);
  if (path === "/lettings/landlord-database-guide.pdf" || path === "/lettings/landlord-database-guide-england.pdf") {
    const eng = path.endsWith("-england.pdf");
    return new Response(request.method === "HEAD" ? null : Uint8Array.from(atob(eng ? LT_PDF_ENG : LT_PDF), (c) => c.charCodeAt(0)), { headers: {
      "content-type": "application/pdf", "content-disposition": 'inline; filename="' + path.split("/").pop() + '"', "cache-control": "public, max-age=3600" } });
  }
  if (path === "/lettings/rent-guide" && request.method === "GET") return ltGuideRoute(request, env, url);
  if (LT_PAGES[path]) {
    try {
      const res = await inner.fetch(new Request(url.origin + "/contact", { method: "GET", headers: request.headers }), env, ctx);
      if (res && res.status === 200 && !res.headers.get("content-encoding") && (res.headers.get("content-type") || "").includes("text/html")) {
        let out = ltPage(await res.text(), path);
        const ask = out && /<!--RENTS:([a-z-]+)-->/.exec(out);
        if (ask) { const frag = await ltRents(env, ask[1]); out = out.replace(ask[0], () => frag); }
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
  const res = await inner.fetch(request, env, ctx);
  if (request.method !== "GET" || !LT_BAND_PATH.test(path) || !res || res.status !== 200 || res.headers.get("content-encoding") || !(res.headers.get("content-type") || "").includes("text/html")) return res;
  const text = await res.text(), hd = new Headers(res.headers);
  let out = text;
  try { out = ltBand(text); } catch (e) { /* keep the page as it was */ }
  hd.delete("content-length"); hd.delete("etag");
  return new Response(out, { status: 200, headers: hd });
}
export default Object.assign({}, LT_INNER, { fetch(request, env, ctx) { return ltFetch(request, env, ctx, LT_INNER); } });
// ---------- end of Lettings page ----------
