// ---------- Report button: weekly market report PDF in the header (24 Dec 2026) ----------
// Goes just BEFORE Colours 12 in the main Worker. Header: "Market report" on wide screens and tablets, "Report" on
// laptops, the icon alone on the narrowest ones, a full-width button inside the phone menu. The address always gives the newest published report
// (news Worker, /news/market-report.pdf). RPB_ON = false takes it off again.
const RPB_ON = true;
const RPB_URL = "/news/market-report.pdf";
const RPB_IC = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 19.500h14"/></svg>';
const RPB_CSS = (() => {
  const N = "html:not(#c1):not(#c2):not(#c3):not(#c4):not(#c5) ";
  return N + ".rpb{display:inline-flex!important;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;background:#F47B20!important;color:#23262B!important;font:600 15px/1 'DM Sans',sans-serif!important;text-decoration:none!important;white-space:nowrap;border:0!important;flex:none;transition:background .2s,transform .2s}"
    + N + ".rpb:hover{background:#FF9340!important;transform:translateY(-1px)}" + N + ".rpb:focus-visible{outline:2px solid #23262B;outline-offset:3px}"
    + N + ".rpb svg{flex:none}" + N + ".rpb i{font-style:normal}"
    + "@media(min-width:1261px) and (max-width:1379px){" + N + ".hx-tools .rpb{width:40px;padding:0}" + N + ".hx-tools .rpb span{display:none}}"
    + "@media(min-width:1380px) and (max-width:1639px){" + N + ".hx-tools .rpb{padding:0 14px}" + N + ".hx-tools .rpb svg," + N + ".hx-tools .rpb i{display:none}" + N + ".hx-tools .rpb span{text-transform:capitalize}" + N + "#hx-hdr .hx-words.nv{margin-left:28px!important}}"
    + "@media(min-width:1261px) and (max-width:1639px){" + N + ".hx-tools{gap:14px!important}}"
    + "@media(max-width:699px){" + N + ".hx-tools .rpb{display:none!important}}"
    + N + ".rpb-m{height:54px;width:100%;box-sizing:border-box;font-size:16px!important;margin-bottom:10px}"
    + "@media(prefers-reduced-motion:reduce){" + N + ".rpb{transition:none}}";
})();
const rpbLink = (c, t) => '<a class="rpb' + c + '" href="' + RPB_URL + '" rel="nofollow" title="Download this week\'s market report (PDF)" aria-label="' + t + ' (PDF)" data-umami-event="Market report download">' + RPB_IC + "<span>" + t + "</span></a>";
function rpbPage(s) {
  if (s.includes('class="rpb')) return s;
  const a = s.indexOf('id="hx-hdr"'), h = s.indexOf("</head>"); if (a < 0 || h < 0) return s;
  const i = s.indexOf('<button class="hx-srch"', a); if (i < 0) return s;
  s = s.slice(0, i) + rpbLink("", "Market report").replace("<span>Market report", "<span><i>Market </i>report") + s.slice(i);
  s = s.replace('<div class="plph-mm">', m => m + rpbLink(" rpb-m", "Download market report"));
  return s.slice(0, h) + '<style id="rpb-css">' + RPB_CSS + "</style>" + s.slice(h);
}
const RPB_OUT = Object.assign({}, RPB_INNER, {
  async fetch(request, env, ctx) {
    const r = await RPB_INNER.fetch(request, env, ctx);
    if (!RPB_ON || !r.body || request.method === "HEAD" || r.status === 206 || r.headers.get("content-encoding") || !/^text\/html/i.test(r.headers.get("content-type") || "")) return r;
    const t = await r.text(), h = new Headers(r.headers); let out = t;
    try { out = rpbPage(t); } catch (e) { console.log(String(e)); }
    if (out !== t) { h.delete("content-length"); h.delete("etag"); }
    return new Response(out, { status: r.status, statusText: r.statusText, headers: h });
  }
});
// ---------- end of Report button ----------
