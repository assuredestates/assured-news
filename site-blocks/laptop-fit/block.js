// ==== Laptop fit (25 Dec 2026): header fits 1261-1599px (logged in too), homepage cards clear the chat button ====
// Off switch: LF_ON = false. Wraps the previous export default (LF_INNER), keeps its other handlers (scheduled etc).
const LF_ON = true;
const LF_CSS = '@media (min-width:1261px) and (max-width:1599px){html.rs .hx-hdr .hx-words.nv{margin-left:clamp(20px,2.4vw,40px)!important;gap:0!important}html.rs .hx-hdr .nv .nv-h{padding:12px clamp(7px,.75vw,12px)!important;font-size:15px!important;gap:6px!important}html.rs .hx-hdr .nv .nv-h::after{left:clamp(7px,.75vw,12px)!important;right:clamp(7px,.75vw,12px)!important}html.rs .hx-hdr .hx-tools{gap:clamp(10px,1vw,16px)!important}html.rs .hx-hdr .hx-srch{margin-right:-4px!important}}@media (min-width:1261px) and (max-width:1599px){html.rs.ae-in .hx-hdr .hx-acct-t{display:none!important}html.rs.ae-in .hx-hdr a.hx-acct{width:40px!important;padding:0!important;gap:0!important}}@media (min-width:861px){html.rs .hx-home .hx-doors{bottom:96px!important}html.rs .hx-home .hx-hero-in:not(#po2n1){padding-bottom:206px}}@media (min-width:861px) and (max-height:700px){html.rs .hx-home .hx-hero-in:not(#po2n1):not(#po2n2){padding-bottom:252px}}';
const LF_JS = "document.documentElement.classList.toggle('ae-in',/(^|; )ae_in=1/.test(document.cookie))";
const LF = {
  ...LF_INNER,
  async fetch(request, env, ctx) {
    const res = await LF_INNER.fetch(request, env, ctx);
    if (!LF_ON) return res;
    const ct = (res.headers.get('content-type') || '');
    if (!ct.includes('text/html')) return res;
    return new HTMLRewriter().on('head', { element(e) { e.append('<style id="lf-fit">' + LF_CSS + '</style><script>' + LF_JS + '</script>', { html: true }); } }).transform(res);
  }
};
export default LF;
// ==== end Laptop fit ====
