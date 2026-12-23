// ---------- Lettings page (23 December 2026) ----------
// Thanby asked on 23 Dec 2026 (19:09-19:31 UTC, thread "Plan a lettings arm") for a lettings page that is public so Google
// can rank it, but "completely separate and hidden": no menu, footer, News or other page links to it. This block serves
// /lettings (the /contact page's frame with its own content, title, description and questions data) and adds /lettings to
// /sitemap.xml. It changes no other page. The interest form posts to /register/submit as a seller row whose notes start
// "LETTINGS landlord interest". OFF SWITCH: set LT_ON to false; /lettings then answers as before (page not found).
const LT_ON = true;
const LT_TITLE = "Letting Agents in Staffordshire and the Midlands: Launching Soon | Assured Estates";
const LT_DESC = "Lettings and property management for landlords in Stoke-on-Trent, Birmingham, Staffordshire and the Midlands, launching soon. See our fees and register your interest.";
const LT_URL = "https://assuredestates.co.uk/lettings";
const LT_MAIN = __MAIN__;
const LT_FAQ = __FAQ__;
const ltEsc = (s) => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
function ltPage(html) {
  const a = html.indexOf("<main tabindex"), b = html.indexOf('<section class="rs-mapband"');
  if (a < 0 || b < a) return null;
  const k = html.indexOf("</style>", a);
  if (k < 0 || k > b) return null;
  let head = html.slice(0, a);
  if (!/<title>[^<]*<\/title>/.test(head) || head.indexOf('rel="canonical"') < 0) return null;
  head = head.replace(/<title>[^<]*<\/title>/, () => "<title>" + ltEsc(LT_TITLE) + "</title>")
    .replace(/(<meta name="description" content=")[^"]*(")/, (m, x, y) => x + ltEsc(LT_DESC) + y)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, (m, x, y) => x + ltEsc(LT_TITLE) + y)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, (m, x, y) => x + ltEsc(LT_DESC) + y)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, (m, x, y) => x + LT_URL + y)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, (m, x, y) => x + LT_URL + y)
    .replace('"name":"Contact us","item":"https://assuredestates.co.uk/contact"', () => '"name":"Lettings","item":"' + LT_URL + '"')
    .replace("</head>", () => '<script type="application/ld+json">' + LT_FAQ + "</script></head>");
  if (head.indexOf(LT_URL) < 0) return null;
  return head + html.slice(a, k + 8) + LT_MAIN + html.slice(b);
}
async function ltFetch(request, env, ctx, inner) {
  if (!LT_ON || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let url;
  try { url = new URL(request.url); } catch (e) { return inner.fetch(request, env, ctx); }
  if (url.pathname === "/lettings/") return Response.redirect(url.origin + "/lettings", 301);
  if (url.pathname === "/lettings") {
    try {
      const res = await inner.fetch(new Request(url.origin + "/contact", { method: "GET", headers: request.headers }), env, ctx);
      if (res && res.status === 200 && !res.headers.get("content-encoding") && (res.headers.get("content-type") || "").includes("text/html")) {
        const out = ltPage(await res.text());
        if (out) {
          const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag"); hd.delete("last-modified");
          return new Response(request.method === "HEAD" ? null : out, { status: 200, headers: hd });
        }
      }
    } catch (e) { /* fall through to the page as it was */ }
    return inner.fetch(request, env, ctx);
  }
  if (url.pathname === "/sitemap.xml" && request.method === "GET") {
    const res = await inner.fetch(request, env, ctx);
    let text = null;
    try {
      if (!res || res.status !== 200 || res.headers.get("content-encoding")) return res;
      text = await res.text();
      const end = text.lastIndexOf("</urlset>");
      if (end < 0 || text.indexOf("<loc>" + LT_URL + "</loc>") > -1) return new Response(text, { status: 200, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(text.slice(0, end) + "<url><loc>" + LT_URL + "</loc><lastmod>__DATE__</lastmod></url>" + text.slice(end), { status: 200, headers: hd });
    } catch (e) { return text !== null ? new Response(text, { status: 200, headers: res.headers }) : res; }
  }
  return inner.fetch(request, env, ctx);
}
export default Object.assign({}, LT_INNER, { fetch(request, env, ctx) { return ltFetch(request, env, ctx, LT_INNER); } });
// ---------- end of Lettings page ----------
