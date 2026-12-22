// ---------- Causes we support (December 2026) ----------
// Thread "Add charities we support to website" (Thanby, 22 Dec 2026): a "Proudly supporting" band at the bottom of
// every page, just above the footer, with the logos of St Basils (Birmingham) and Brighter Futures (Stoke-on-Trent)
// and the line that we donate regularly. The logos are white versions copied from each organisation's own website
// header and are served by this block from /ae-causes/<name>.png, on a tile in that organisation's own colour.
// Also changes the footer line under the logo to name the property auction house, and holds the footer line for
// The Property Ombudsman. It stays OFF until CG_TPO_NUMBER is filled in: never show
// the TPO logo or membership before Assured Estates is actually a member (falsely claiming membership of a scheme is
// a banned practice). To switch it on: put the number in CG_TPO_NUMBER and the logo TPO emails to members (PNG,
// base64) in CG_TPO_LOGO.
// Bundler pages (/sell, /fees, ...) rebuild themselves from a JSON copy of the page, so every insert goes into that
// copy too.
// OFF SWITCH: CG_ON = false. Nothing else needs undoing.
const CG_ON = true;
const CG_TPO_NUMBER = "";
const CG_TPO_LOGO = "";
const CG_LOGOS = {
  "st-basils": "__CG_LOGO_ST_BASILS__",
  "brighter-futures": "__CG_LOGO_BRIGHTER_FUTURES__",
};
const CG_ORGS = [
  { id: "st-basils", name: "St Basils", place: "Birmingham", bg: "#E9333E", w: 420, h: 245, url: "https://stbasils.org.uk/" },
  { id: "brighter-futures", name: "Brighter Futures", place: "Stoke-on-Trent", bg: "#272F69", w: 600, h: 140, url: "https://brighter-futures.org.uk/" },
];
const CG_S = "html body section#ae-give:not(#cg-x1):not(#cg-x2)";
// Slim strip (Thanby 22 Dec 2026 10:27 "needs to be smaller"): one line of text and the two logos, like the portal row.
const CG_CSS = [
  CG_S + "{display:block!important;background:#fff!important;border-top:1px solid #E1E5E9!important;margin:0!important;padding:24px 0!important;font-family:Inter,system-ui,-apple-system,sans-serif!important;color:#1E2328!important;text-align:left!important;clear:both!important}",
  CG_S + " *{box-sizing:border-box!important}",
  CG_S + " .cg-in{max-width:1280px!important;margin:0 auto!important;padding:0 48px!important;display:flex!important;align-items:center!important;justify-content:space-between!important;gap:20px 40px!important;flex-wrap:wrap!important}",
  CG_S + " .cg-txt{flex:1 1 420px!important;min-width:0!important;max-width:640px!important}",
  CG_S + " .cg-eye{margin:0 0 6px!important;padding:0!important;font:600 12px/1.2 Inter,system-ui,sans-serif!important;letter-spacing:.16em!important;text-transform:uppercase!important;color:#5B636B!important}",
  CG_S + " .cg-line{margin:0!important;padding:0!important;font-size:14.5px!important;line-height:1.5!important;color:#3A3D45!important}",
  CG_S + " .cg-logos{display:flex!important;gap:12px!important;flex:none!important;margin:0!important;padding:0!important}",
  CG_S + " a.cg-tile{display:flex!important;align-items:center!important;justify-content:center!important;height:60px!important;padding:0 20px!important;margin:0!important;border:0!important;border-radius:0!important;text-decoration:none!important;background-image:none!important;transition:opacity .2s!important}",
  CG_S + " a.cg-tile:hover{opacity:.88!important}",
  CG_S + " a.cg-tile img{display:block!important;width:auto!important;max-width:none!important;margin:0!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:none!important;opacity:1!important}",
  CG_S + " .cg-st-basils img{height:42px!important}",
  CG_S + " .cg-brighter-futures img{height:26px!important}",
  "@media (max-width:700px){" + CG_S + "{padding:22px 0 24px!important;text-align:center!important}" + CG_S + " .cg-in{padding:0 20px!important;justify-content:center!important;gap:14px!important}" +
    CG_S + " .cg-txt{flex:1 1 100%!important;max-width:none!important;text-align:center!important}" + CG_S + " .cg-line{font-size:14px!important}" +
    CG_S + " a.cg-tile{height:54px!important;padding:0 16px!important}" + CG_S + " .cg-st-basils img{height:38px!important}" + CG_S + " .cg-brighter-futures img{height:23px!important}}",
].join("");
// Footer line for The Property Ombudsman (only when CG_TPO_NUMBER is set)
const CG_TPO_CSS = "html body footer#ae-foot:not(#aef-x1):not(#aef-x2) .aef-tpo{display:flex!important;align-items:center!important;gap:16px!important;flex-wrap:wrap!important;margin:0 0 18px!important;color:rgba(255,255,255,.78)!important;font-size:13.5px!important;line-height:1.5!important}" +
  "html body footer#ae-foot:not(#aef-x1):not(#aef-x2) .aef-tpo a{display:inline-flex!important;align-items:center!important;background:#fff!important;padding:8px 12px!important;line-height:0!important;text-decoration:none!important}" +
  "html body footer#ae-foot:not(#aef-x1):not(#aef-x2) .aef-tpo img{display:block!important;height:40px!important;width:auto!important;max-width:200px!important}";
const cgEsc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// The same text as it sits inside the JSON copy that bundler pages rebuild themselves from.
const cgJson = (html) => JSON.stringify(html).slice(1, -1).replace(/<\//g, "<\\u002F");
const CG_BAND = '<section id="ae-give" class="cg" aria-label="Organisations we support"><style id="ae-give-css">' + CG_CSS + '</style><div class="cg-in"><div class="cg-txt">' +
  '<p class="cg-eye">Proudly supporting</p>' +
  '<p class="cg-line">We donate regularly to St Basils in Birmingham and Brighter Futures in Stoke-on-Trent, who help people who are homeless or at risk of losing their home.</p></div>' +
  '<div class="cg-logos">' + CG_ORGS.map((o) => '<a class="cg-tile cg-' + o.id + '" href="' + o.url + '" target="_blank" rel="noopener" style="background:' + o.bg + '" title="' + cgEsc(o.name) + ', ' + cgEsc(o.place) + '"><img src="/ae-causes/' + o.id + '.png" alt="' + cgEsc(o.name) + '" width="' + o.w + '" height="' + o.h + '" loading="lazy" decoding="async"></a>').join("") +
  '</div></div></section>';
const CG_TPO_LINE = () => '<div class="aef-tpo"><style id="ae-tpo-css">' + CG_TPO_CSS + '</style>' + (CG_TPO_LOGO ? '<a href="https://www.tpos.co.uk/" target="_blank" rel="noopener"><img src="/ae-causes/tpo.png" alt="The Property Ombudsman" loading="lazy" decoding="async"></a>' : "") +
  '<span>Assured Estates is a member of The Property Ombudsman (membership number ' + cgEsc(CG_TPO_NUMBER) + ') and follows its Code of Practice for Residential Estate Agents.</span></div>';
const CG_FOOT = '<footer id="ae-foot"';
// Footer line under the logo (Thanby 22 Dec 2026: it should mention the property auction house too)
const CG_TAG_OLD = '<p class="aef-tag">Estate agents for Staffordshire and the Midlands. First auction late June 2027.</p>';
const CG_TAG_NEW = '<p class="aef-tag">Estate agency and property auction house for Staffordshire and the Midlands. First auction late June 2027.</p>';
const CG_SMALL = '<p class="aef-small">&copy; 2026 Assured Estates.';

function cgHtml(html) {
  if (html.includes('id="ae-give"')) return null;
  let out = html;
  const put = (marker, add) => { if (out.includes(marker)) out = out.split(marker).join(add + marker); };
  put(CG_FOOT, CG_BAND);
  put(cgJson(CG_FOOT), cgJson(CG_BAND));
  const swap = (a, b) => { if (out.includes(a)) out = out.split(a).join(b); };
  swap(CG_TAG_OLD, CG_TAG_NEW); swap(cgJson(CG_TAG_OLD), cgJson(CG_TAG_NEW));
  if (CG_TPO_NUMBER) { put(CG_SMALL, CG_TPO_LINE()); put(cgJson(CG_SMALL), cgJson(CG_TPO_LINE())); }
  return out !== html ? out : null;
}

function cgLogo(name) {
  const b64 = name === "tpo" ? (CG_TPO_NUMBER && CG_TPO_LOGO) : CG_LOGOS[name];
  if (!b64) return null;
  const bin = atob(b64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Response(bytes, { status: 200, headers: { "content-type": "image/png", "cache-control": "public, max-age=2592000", "x-content-type-options": "nosniff" } });
}

async function cgFetch(request, env, ctx, inner) {
  if (!CG_ON) return inner.fetch(request, env, ctx);
  const url = new URL(request.url);
  if ((request.method === "GET" || request.method === "HEAD") && url.pathname.startsWith("/ae-causes/")) {
    const m = url.pathname.match(/^\/ae-causes\/([a-z-]+)\.png$/);
    const res = m && cgLogo(m[1]);
    if (res) return request.method === "HEAD" ? new Response(null, { status: 200, headers: res.headers }) : res;
  }
  if (request.method !== "GET") return inner.fetch(request, env, ctx);
  const res = await inner.fetch(request, env, ctx);
  if (!res || (res.status !== 200 && res.status !== 404) || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
  let html = null;
  try {
    html = await res.text();
    const out = cgHtml(html);
    if (!out) return new Response(html, { status: res.status, statusText: res.statusText, headers: res.headers });
    const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
    return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
  } catch (e) { return html !== null ? new Response(html, { status: res.status, statusText: res.statusText, headers: res.headers }) : inner.fetch(request, env, ctx); }
}
export default Object.assign({}, CG_INNER, { fetch(request, env, ctx) { return cgFetch(request, env, ctx, CG_INNER); } });
// ---------- end of Causes we support ----------
