// ---------- Little bugs (LB_), 27 Dec 2026: two phone layout fixes ----------
// Thread "Find and fix little bugs across the site".
// 1. Town pages: the highlighted town's name on the area map ran off the screen on phones
//    (Burton upon Trent). The label is moved above its dot and kept inside the map.
// 2. /fees: the "What you could keep" boxes were wider than the page on phones.
// Off switch: LB_ON.
const LB_ON = true;
const LB_MAP_RE = /^\/(estate-agents|property-auction)-[a-z-]+$/;
const LB_FEES_CSS = '<style id="lb-fees">@media(max-width:820px){.ws-g{grid-template-columns:minmax(0,1fr)!important}.ws-f,.ws-card{min-width:0;max-width:100%;box-sizing:border-box}.ws-in{min-width:0}.ws-in input{min-width:0;width:100%;box-sizing:border-box}}</style>';
const LB_MAP_JS = '<script id="lb-map">(function(){function fit(){document.querySelectorAll(".acm-m g.here text").forEach(function(t){try{var s=t.ownerSVGElement,w=s.viewBox.baseVal.width,c=t.parentNode.querySelector("circle");if(!c||!w)return;if(!t.hasAttribute("data-x")){t.setAttribute("data-x",t.getAttribute("x"));t.setAttribute("data-y",t.getAttribute("y"));t.setAttribute("data-a",t.getAttribute("text-anchor")||"start")}t.setAttribute("x",t.getAttribute("data-x"));t.setAttribute("y",t.getAttribute("data-y"));t.setAttribute("text-anchor",t.getAttribute("data-a"));var b=t.getBBox();if(!b.width)return;if(b.x+b.width<=w-6&&b.x>=6)return;var cy=+c.getAttribute("cy"),x=b.x<6?6:w-6-b.width;t.setAttribute("text-anchor","start");t.setAttribute("x",x.toFixed(1));t.setAttribute("y",(cy-b.height*0.62).toFixed(1))}catch(e){}})}fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);var k;addEventListener("resize",function(){clearTimeout(k);k=setTimeout(fit,150)})})();</script>';
export default Object.assign({}, LB_PREV, {
  async fetch(request, env, ctx) {
    const res = await LB_PREV.fetch(request, env, ctx);
    if (!LB_ON || request.method !== "GET" || res.status !== 200) return res;
    try {
      const p = new URL(request.url).pathname.replace(/\/+$/, "") || "/";
      const fees = p === "/fees", map = LB_MAP_RE.test(p);
      if (!fees && !map) return res;
      if (!(res.headers.get("content-type") || "").includes("text/html")) return res;
      let h = await res.text();
      const add = fees ? (h.includes("ws-card") ? LB_FEES_CSS : "") : (h.includes("acm-m") ? LB_MAP_JS : "");
      const at = h.lastIndexOf("</body>");
      if (add && at >= 0) h = h.slice(0, at) + add + h.slice(at);
      const hd = new Headers(res.headers);
      hd.delete("content-length"); hd.delete("etag");
      return new Response(h, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return res; }
  },
});
// ---------- end of Little bugs ----------
