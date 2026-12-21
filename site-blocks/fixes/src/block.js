// ---------- Fixes v1 (20 December 2026) ----------
// Repairs from the whole-site bug check of 20 December 2026. It wraps the finished Worker (the Restyle block and
// everything inside it), so every page passes through it last. Nothing inside the older blocks is edited.
//  1. The phone menu on the five pages that rebuild themselves in the browser (/sell, /fees and three auction pages).
//  2. The homepage postcode box now carries the postcode to the price guide.
//  3. The fee band on the guides page was dark text on a dark band.
//  4. Links inside sentences that were hard to tell from the words around them are underlined.
//  5. An address with a slash on the end that would be "not found" goes to the address without it.
//  6. Calculators with an empty price box say so instead of showing a minus figure or a huge percentage.
//  7. The forms on /register and /instruct ask for a full phone number; the instant valuation tidies the postcode.
//  8. The homepage "Not sure which route?" link opens the one-minute check.
//  9. Sold pages: photos and the floorplan open in a viewer on the page, and the enquiry form is on the page.
// Second round (styles only, same day): 10 button words that could not be seen on six pages; 11 six sold cards on
// the homepage; 12 the old logo tile on the guides page; 13 sold cards lined up with the heading; 14 no "Photos" row
// for a single photo; 15 "Questions people ask" lined up on /sell; 16 square photo on /fees; 17 one call to action
// where the enquiry form follows; 18 less empty space under the footer; 19 no staff link on public auction pages.
// The styles go in the head and one script at the end of the body. On the five pages that rebuild themselves the
// script puts the styles back after the rebuild, so nothing has to be written into those pages' templates.
// Third round (Pictures v1, same day): photo tops, sold homes and picture steps on /estate-agency and the town pages,
// and the new /commercial page. Its own notes and off switch (PX_ON) are further down.
// OFF SWITCH: set FX_ON to false. Nothing else needs undoing.
const FX_ON = true;
const FX_CSS = __CSS__;
const FX_JS = __JS__;
// The page is edited as bytes, never as text: the pieces are slotted in at three fixed points (before the end of the
// head, after the main part, before the end of the body), so the page is not decoded and encoded one more time.
const fxBytes = (s) => new TextEncoder().encode(s);
const FX_HEAD = fxBytes('<style id="fx-css">' + FX_CSS + "</style>"), FX_TAIL = fxBytes("<script>" + FX_JS + "</script>");
const FX_P = { head: fxBytes("</head>"), body: fxBytes("</body>"), main: fxBytes("</main>"), done: fxBytes('<style id="fx-css">'), form: fxBytes('<form id="gf-form"'), css: fxBytes('<style id="gf-css">'),
  route: fxBytes('<a class="hx-circle" href="/contact"><span>Not sure which route?'), routeNew: fxBytes('<a class="hx-circle" href="/which-route"><span>Not sure which route?') };
let FX_BAND = null;
// First place pat starts in b at or after from and before to, or -1. Last place when back is true.
function fxFind(b, pat, from, to, back) {
  const n = pat.length, c = pat[0], end = Math.min(to === undefined ? b.length : to, b.length) - n;
  let i = back ? b.lastIndexOf(c, end) : b.indexOf(c, from || 0);
  while (i !== -1 && (back ? i >= (from || 0) : i <= end)) {
    let k = 1;
    while (k !== n && b[i + k] === pat[k]) k++;
    if (k === n) return i;
    i = back ? (i === 0 ? -1 : b.lastIndexOf(c, i - 1)) : b.indexOf(c, i + 1);
  }
  return -1;
}
// b with each [at, cut, bytes] edit applied: cut bytes removed at "at" and the new bytes put there. Edits in page order.
function fxSplice(b, edits) {
  let size = b.length;
  for (const e of edits) size += e[2].length - e[1];
  const out = new Uint8Array(size);
  let from = 0, to = 0;
  for (const e of edits) {
    out.set(b.subarray(from, e[0]), to); to += e[0] - from;
    out.set(e[2], to); to += e[2].length; from = e[0] + e[1];
  }
  out.set(b.subarray(from), to);
  return out;
}
// Sold pages borrow the frame of an ordinary page, which already carries the enquiry form's styles and script.
// Only the form itself is missing, because it sat in the part of the frame that the sold page replaces.
function fxBand() {
  try { if (!FX_BAND && typeof gfBand === "function") FX_BAND = fxBytes(gfBand("seller")); } catch (e) {}
  return FX_BAND;
}
__PICTURES__
// The page's bytes with the fixes slotted in, or null to leave the page exactly as it is.
function fxPage(b, p, feed) {
  const head = fxFind(b, FX_P.head, 0);
  if (head < 0 || fxFind(b, FX_P.done, 0, head + 1) > -1) return null;
  const body = fxFind(b, FX_P.body, head, undefined, true);
  if (body < 0) return null;
  const edits = [[head, 0, FX_HEAD]];
  if (p === "/") {
    const a = fxFind(b, FX_P.route, head, body);
    if (a > -1 && fxFind(b, FX_P.route, a + 1, body) < 0) edits.push([a, FX_P.route.length, FX_P.routeNew]);
  } else if (p === "/sold" || p.indexOf("/sold/") === 0) {
    const m = fxFind(b, FX_P.main, head, body), band = fxBand();
    if (band && m > -1 && fxFind(b, FX_P.main, m + 1, body) < 0 && fxFind(b, FX_P.css, 0, head) > -1 && fxFind(b, FX_P.form, head, body) < 0) edits.push([m + FX_P.main.length, 0, band]);
  }
  if (PX_ON) {
    try {
      const px = pxEdits(b, p, head, body);
      if (px) { edits.push([head, 0, PX_STYLE]); for (const e of px) edits.push(e); }
    } catch (e) {}
    try { pxLinks(b, head, body, edits); } catch (e) {}
    if (feed) { try { edits.push([body, 0, pxFeed()]); } catch (e) {} }
  }
  edits.push([body, 0, FX_TAIL]);
  edits.sort((x, y) => x[0] - y[0]);
  for (let i = 1; i < edits.length; i++) if (edits[i][0] < edits[i - 1][0] + edits[i - 1][1]) return null;
  return fxSplice(b, edits);
}
async function fxFetch(request, env, ctx, inner) {
  if (!FX_ON) return inner.fetch(request, env, ctx);
  if (PX_ON && (request.method === "GET" || request.method === "HEAD")) {
    try { if (new URL(request.url).pathname === "/commercial") { const r = await pxCommercial(request, env, ctx, inner); if (r) return r; } } catch (e) {}
  }
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || (request.method !== "GET" && request.method !== "HEAD")) return res;
    const url = new URL(request.url), p = url.pathname;
    if (PX_ON && p === "/sitemap.xml" && request.method === "GET" && res.status === 200) {
      const spare = res.clone();
      try { const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag"); return new Response(pxSitemap(await res.text()), { status: 200, headers: hd }); } catch (e) { return spare; }
    }
    if (res.status === 404 && p.length > 1 && p.endsWith("/")) return Response.redirect(url.origin + (p.replace(/\/+$/, "") || "/") + url.search, 301);
    if (request.method !== "GET" || (res.status !== 200 && res.status !== 404)) return res;
    if (!(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
    let buf = null;
    try {
      buf = new Uint8Array(await res.arrayBuffer());
      let out = fxPage(buf, p.length > 1 ? p.replace(/\/+$/, "") : p, p === "/glossary" && request.headers.get("user-agent") === "assured-reports");
      // The search thread's answer box hangs off the picture hero, which only exists after fxPage.
      if (out && p.indexOf("/property-auction-") === 0 && typeof gsAfter === "function") {
        try { const h = new TextDecoder().decode(out); if (h.indexOf('class="gs-wrap"') < 0) { const h2 = gsAfter(h, p); if (h2 && h2 !== h) out = new TextEncoder().encode(h2); } } catch (e) {}
      }
      if (!out) return new Response(buf, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return buf ? new Response(buf, { status: res.status, statusText: res.statusText, headers: res.headers }) : inner.fetch(request, env, ctx); }
  } catch (e) { return res; }
}
const FX_INNER = Object.assign({}, RS_INNER, { fetch(request, env, ctx) { return rsFetch(request, env, ctx, RS_INNER); } });
export default Object.assign({}, FX_INNER, { fetch(request, env, ctx) { return fxFetch(request, env, ctx, FX_INNER); } });
// ---------- end of Fixes v1 ----------
