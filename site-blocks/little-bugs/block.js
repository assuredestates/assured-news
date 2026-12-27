// ---------- Little bugs (LB_), 27 Dec 2026: two phone layout fixes ----------
// Thread "Find and fix little bugs across the site".
// 1. Town pages: the highlighted town's name on the area map ran off the screen on phones
//    (Burton upon Trent). The label is moved above its dot and kept inside the map.
// 2. /fees: the "What you could keep" boxes were wider than the page on phones.
// 3. /contact (27 Dec, round 2): the "It takes about 2 minutes" note sat inside the two-column card as a
//    column of its own on computers, leaving a big blank area and pushing "From" underneath. It now spans the top.
// 4. Two lettings guides: a heading id repeated another id on the page, so its "On this page" link jumped
//    to the wrong place ("The main differences" went to the page top, "Before you buy" shared "questions").
// Off switch: LB_ON.
const LB_ON = true;
const LB_MAP_RE = /^\/(estate-agents|property-auction)-[a-z-]+$/;
const LB_FEES_CSS = '<style id="lb-fees">@media(max-width:820px){.ws-g{grid-template-columns:minmax(0,1fr)!important}.ws-f,.ws-card{min-width:0;max-width:100%;box-sizing:border-box}.ws-in{min-width:0}.ws-in input{min-width:0;width:100%;box-sizing:border-box}}</style>';
// Other Workers borrow their frame (everything outside <main>) from a main-site page: news from /accessibility,
// properties and auctions from /register, reports and data pages from /glossary. A style added there reaches them.
const LB_FRAME_CSS = '<style id="lb-frame">@media(max-width:820px){.nw-opts select{font-size:16px!important}a.au-btn.sm[href="/auctions/appraisal"]{min-height:44px;box-sizing:border-box}}</style>';
const LB_TAP_CSS = '<style id="lb-tap">@media(max-width:820px){.hx-cta{padding-top:9px!important;margin-top:11px!important;position:relative}.hx-cta::after{content:"";position:absolute;left:0;right:0;top:100%;height:9px}.vf-link{padding-top:10px!important;padding-bottom:10px!important;margin-top:2px!important;margin-bottom:-10px!important}}</style>';
const LB_CONTACT_CSS = '<style id="lb-contact">#aec-form>.vf-2m{grid-column:1/-1;margin:0;padding:22px 48px 0}@media(max-width:900px){#aec-form>.vf-2m{padding:16px 20px 0}}</style>';
const LB_IDS = {
  "/lettings/guides/buy-to-let-limited-company-or-own-name": [['<h2 id="main"><span>The main differences', '<h2 id="main-differences"><span>The main differences'], ['href="#main">The main differences', 'href="#main-differences">The main differences']],
  "/lettings/guides/landlord-insurance-what-you-need": [['<h2 id="questions"><span>Before you buy', '<h2 id="before-you-buy"><span>Before you buy'], ['href="#questions">Before you buy', 'href="#before-you-buy">Before you buy']],
};
const LB_MAP_JS = '<script id="lb-map">(function(){function fit(){document.querySelectorAll(".acm-m g.here text").forEach(function(t){try{var s=t.ownerSVGElement,w=s.viewBox.baseVal.width,c=t.parentNode.querySelector("circle");if(!c||!w)return;if(!t.hasAttribute("data-x")){t.setAttribute("data-x",t.getAttribute("x"));t.setAttribute("data-y",t.getAttribute("y"));t.setAttribute("data-a",t.getAttribute("text-anchor")||"start")}t.setAttribute("x",t.getAttribute("data-x"));t.setAttribute("y",t.getAttribute("data-y"));t.setAttribute("text-anchor",t.getAttribute("data-a"));var b=t.getBBox();if(!b.width)return;if(b.x+b.width<=w-6&&b.x>=6)return;var cy=+c.getAttribute("cy"),x=b.x<6?6:w-6-b.width;t.setAttribute("text-anchor","start");t.setAttribute("x",x.toFixed(1));t.setAttribute("y",(cy-b.height*0.62).toFixed(1))}catch(e){}})}fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);var k;addEventListener("resize",function(){clearTimeout(k);k=setTimeout(fit,150)})})();</script>';
export default Object.assign({}, LB_PREV, {
  async fetch(request, env, ctx) {
    const res = await LB_PREV.fetch(request, env, ctx);
    if (!LB_ON || request.method !== "GET" || res.status !== 200) return res;
    try {
      const p = new URL(request.url).pathname.replace(/\/+$/, "") || "/";
      const fees = p === "/fees", map = LB_MAP_RE.test(p), contact = p === "/contact", ids = LB_IDS[p], tap = p === "/" || p === "/valuation", frame = p === "/glossary" || p === "/accessibility" || p === "/register";
      if (!fees && !map && !contact && !ids && !tap && !frame) return res;
      if (!(res.headers.get("content-type") || "").includes("text/html")) return res;
      let h = await res.text();
      if (ids) for (const [a, b] of ids) h = h.split(a).join(b);
      const add = frame ? LB_FRAME_CSS : tap ? (h.includes("hx-cta") || h.includes("vf-link") ? LB_TAP_CSS : "") : fees ? (h.includes("ws-card") ? LB_FEES_CSS : "") : contact ? (h.includes("vf-2m") ? LB_CONTACT_CSS : "") : map && h.includes("acm-m") ? LB_MAP_JS : "";
      const at = h.lastIndexOf("</body>");
      if (add && at >= 0) h = h.slice(0, at) + add + h.slice(at);
      const hd = new Headers(res.headers);
      hd.delete("content-length"); hd.delete("etag");
      return new Response(h, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return res; }
  },
});
// ---------- end of Little bugs ----------
