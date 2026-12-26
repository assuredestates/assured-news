// ---------- Report button: weekly market report PDF in the header (24 Dec 2026) ----------
// Goes just BEFORE Colours 12 in the main Worker. Header: a "Free market report" button on computers and tablets, and a
// full-width button inside the phone menu. The address always gives the newest report in
// reports/ of the assured-news repository. The report is separate from the news (Thanby, 24 Dec 2026). RPB_ON = false takes it off again.
const RPB_ON = true;
const RPB_URL = "/market-report.pdf";
const RPB_SRC = "https://raw.githubusercontent.com/assuredestates/assured-news/main/reports/";
// The download itself. reports/index.json lists the reports, newest first; the first one whose "from" time has passed is served.
async function rpbFile(request) {
  const get = f => fetch(RPB_SRC + f, { headers: { "user-agent": "assured-site" }, cf: { cacheTtl: 300, cacheEverything: true } });
  const sorry = () => new Response("Sorry, the report is not available right now. Please try again in a few minutes.", { status: 503, headers: { "content-type": "text/plain; charset=utf-8", "retry-after": "300", "cache-control": "no-store" } });
  try {
    const list = await get("index.json"); if (!list.ok) return sorry();
    const rep = (await list.json()).reports.find(x => /^[a-z0-9-]+\.pdf$/.test(x.file) && Date.parse(x.from) <= Date.now()); if (!rep) return sorry();
    const pdf = await get(rep.file); if (!pdf.ok) return sorry();
    return new Response(request.method === "HEAD" ? null : pdf.body, { headers: { "content-type": "application/pdf", "content-disposition": 'attachment; filename="assured-estates-' + rep.file + '"', "cache-control": "public, max-age=300", "x-robots-tag": "noindex" } });
  } catch (e) { console.log(String(e)); return sorry(); }
}
const RPB_IC = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7.500 10.500L12 15l4.500-4.500M5 19.500h14"/></svg>';
const RPB_CSS = (() => {
  const N = "html:not(#c1):not(#c2):not(#c3):not(#c4):not(#c5) ";
  return N + ".rpb{display:inline-flex!important;align-items:center;justify-content:center;gap:8px;height:40px;padding:0 16px;background:#F47B20!important;color:#23262B!important;font:600 15px/1 'DM Sans',sans-serif!important;text-decoration:none!important;white-space:nowrap;border:0!important;flex:none;transition:background .2s,transform .2s}"
    // Hover is a deeper orange. The homepage auction card also had a second background behind each line of
    // words, which flashed as pale boxes on hover (Thanby, 24 Dec), so only the card itself is coloured now.
    + N + ".rpb:hover{background:#E8690F!important;transform:translateY(-1px)}"
    + N.trim() + ":not(#c6) .hx-home a.hx-door.hx-door-auc *{background-color:transparent!important;transition:none!important}"
    + N.trim() + ":not(#c6) .hx-home a.hx-door.hx-door-auc:hover{background-color:#E8690F!important}" + N + ".rpb:focus-visible{outline:2px solid #23262B;outline-offset:3px}"
    + N + ".rpb svg{flex:none}"
    + "@media(min-width:1261px) and (max-width:1639px){" + N + ".hx-tools{gap:10px!important}" + N + ".hx-tools .rpb{padding:0 12px;gap:6px}}"
    + "@media(max-width:699px){" + N + ".hx-tools .rpb{display:none!important}}"
    + N + ".rpb-m{height:54px;width:100%;box-sizing:border-box;font-size:16px!important;margin-bottom:10px}"
    // Footer corner (Thanby, 24 Dec 2026: "says free everywhere", "free valuations needs to be the shiny thing"): no report
    // button there; Free valuation is the one big button, with a soft warm glint across it every few seconds.
    + N + ".aef-cta{display:grid!important;grid-template-columns:1fr;gap:10px;max-width:300px}" + N + ".aef-cta>a{width:auto!important;margin:0!important;justify-content:center;text-align:center;white-space:nowrap}"
    + N + ".aef-cta .aef-val{position:relative;isolation:isolate;overflow:hidden;display:flex!important;align-items:center;justify-content:center;gap:10px;height:54px!important;min-height:54px;box-sizing:border-box;font-size:16px!important;font-weight:700!important;line-height:1!important;background:#F47B20!important;box-shadow:none!important;transition:background-color .2s ease}"
    + N + ".aef-cta .aef-wabtn{display:flex!important;align-items:center;justify-content:center;gap:0!important;height:54px!important;min-height:54px;box-sizing:border-box;font-size:16px!important;font-weight:700!important;line-height:1!important;box-shadow:none!important}"
    + N + ".aef-cta .aef-wabtn::before{margin:0 8px 0 0!important;flex:none}"
    + N + ".aef-cta .aef-wabtn::after{content:'';display:block;flex:none;width:1.2em;margin-left:8px;visibility:hidden}"
    + N + ".aef-cta .aef-val:hover{background:#E8690F!important}"
    + "@media(max-width:699px){" + N + ".aef-cta{max-width:none}}"
    + "@media(prefers-reduced-motion:reduce){" + N + ".rpb{transition:none}}";
})();
// Report banner on chosen pages (Thanby, 24 Dec 2026: "in other places", "updated weekly", "available to download anytime").
// Placed in the browser because the news, house price and data pages come from other Workers and share only this <head>.
// Never in the footer, and not on /book-a-valuation or /instant-valuation, where the form is the point. RPB_BAND = false takes the banners off.
const RPB_BAND = true;
const RPB_BAND_CSS = (() => {
  const N = "html:not(#c1):not(#c2):not(#c3):not(#c4):not(#c5) .rpbb";
  return N + "{box-sizing:border-box;width:100%;max-width:1232px;margin:0 auto;padding:40px 24px;container-type:inline-size;font-family:'DM Sans',sans-serif}" + N + " *{box-sizing:border-box}"
    + N + ".rpbb-in{padding-left:0;padding-right:0}"
    + N + "-c{display:flex;align-items:center;gap:36px;background:#23262B!important;color:#fff!important;padding:34px 40px}"
    + N + "-p{flex:none;width:92px;height:124px;background:#FBF7F2!important;padding:12px 11px;transform:rotate(-5deg);box-shadow:0 10px 26px rgba(0,0,0,.45)}"
    + N + "-p i{display:block;width:26px;height:4px;background:#F47B20!important;margin-bottom:9px}"
    + N + "-p b{display:block;font:600 14px/1.12 Fraunces,serif!important;color:#23262B!important}"
    + N + "-p u{display:flex;align-items:flex-end;gap:5px;height:34px;margin-top:13px;text-decoration:none}" + N + "-p s{flex:1;background:#A9ABAE!important}" + N + "-p s:last-child{background:#F47B20!important}"
    + N + "-t{flex:1;min-width:0}"
    + N + "-t h2{margin:0 0 8px!important;padding:0!important;font:500 30px/1.15 Fraunces,serif!important;color:#fff!important;text-align:left!important;letter-spacing:-.01em}"
    + N + "-t p{margin:0!important;font:400 16px/1.5 'DM Sans',sans-serif!important;color:#DEDFE1!important;text-align:left!important;max-width:66ch}"
    + N + "-t p+p{margin-top:8px!important;color:#FF9A45!important;font-weight:600!important}"
    + N + " .rpb{height:52px;padding:0 24px;font-size:16px!important}"
    + "@container (max-width:760px){" + N + "-c{flex-wrap:wrap;gap:22px;padding:28px 24px}" + N + "-p{width:74px;height:102px;padding:10px 9px}" + N + "-p b{font-size:11.5px!important}" + N + "-p u{height:26px;margin-top:9px}" + N + "-t h2{font-size:25px!important}" + N + " .rpb{width:100%}}"
    + "@container (max-width:420px){" + N + "-p{display:none}}"
    + "@media(max-width:699px){" + N + "{padding:28px 20px}" + N + ".rpbb-in{padding-left:0;padding-right:0}}";
})();
const RPB_BAND_JS = '(function(){var P=location.pathname.replace(/\\/+$/,"")||"/";function H(t){var a=document.querySelectorAll("h2"),i;for(i=0;i<a.length;i++)if(a[i].textContent.indexOf(t)===0)return a[i].closest("section");}'
  + 'function Q(s){return document.querySelector(s)}'
  + 'function go(){if(Q(".rpbb"))return;var e=null,n="";'
  + 'if(P==="/")e=Q("#latest");'
  + 'else if(P==="/news"){e=Q(".nw-w>.nw-sechd");n=" rpbb-in"}'
  + 'else if(P==="/price-guide"){e=Q("#gr-qa");n=" rpbb-in"}'
  + 'else if(P.indexOf("/house-prices/")===0)e=Q("nav.rp-next");'
  + 'else if(P.indexOf("/estate-agents-")===0){e=Q("main .layout");e=e&&e.parentNode}'
  + 'else if(P==="/guides")e=Q("section.feeband");'
  + 'else if(P==="/areas")e=H("What is your home worth");'
  + 'else if(P==="/sell")e=H("Questions people ask");'
  + 'if(!e||!e.parentNode)return;var d=document.createElement("aside");d.className="rpbb"+n;d.setAttribute("aria-label","Market report");d.innerHTML=RPBH;e.parentNode.insertBefore(d,e)}'
  + 'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go()})()';
const rpbBand = () => '<div class="rpbb-c"><div class="rpbb-p" aria-hidden="true"><i></i><b>Midlands Property Report</b><u><s style="height:45%"></s><s style="height:62%"></s><s style="height:80%"></s><s style="height:100%"></s></u></div>'
  + '<div class="rpbb-t"><h2>The Midlands Property Report</h2><p>House prices, demand and mortgage costs in eight towns, on ten easy pages.</p><p>Updated every week. Free to download any time.</p></div>'
  + rpbLink("", "Download the report").replace('data-umami-event="Market report download"', 'data-umami-event="Market report download" data-umami-event-place="banner"') + "</div>";
const rpbLink = (c, t) => '<a class="rpb' + c + '" href="' + RPB_URL + '" rel="nofollow" title="Download our market report (PDF)" aria-label="' + t + ' (PDF)" data-umami-event="Market report download">' + RPB_IC + "<span>" + t + "</span></a>";
function rpbPage(s) {
  if (s.includes('class="rpb')) return s;
  const a = s.indexOf('id="hx-hdr"'), h = s.indexOf("</head>"); if (a < 0 || h < 0) return s;
  // It took the place of the "Free valuation" link at the right-hand end (Thanby, 24 Dec 2026); valuations stay in the menus
  const e = s.indexOf("</header>", a), head = s.slice(a, e), out = head.replace(/<a class="hx-val"[^>]*>[^<]*<\/a>/, () => rpbLink("", "Free market report"));
  if (e < 0 || out === head) return s;
  s = s.slice(0, a) + out + s.slice(e);
  s = s.replace('<div class="plph-mm">', m => m + rpbLink(" rpb-m", "Free market report"));
  return s.slice(0, h) + '<style id="rpb-css">' + RPB_CSS + (RPB_BAND ? RPB_BAND_CSS : "") + "</style>" + (RPB_BAND ? '<script id="rpb-band">' + RPB_BAND_JS.replace("RPBH", () => JSON.stringify(rpbBand()).replace(/</g, "\\u003c")) + "</script>" : "") + s.slice(h);
}
const RPB_OUT = Object.assign({}, RPB_INNER, {
  async fetch(request, env, ctx) {
    if (RPB_ON && (request.method === "GET" || request.method === "HEAD") && /^\/market-report(\.pdf)?\/?$/.test(new URL(request.url).pathname)) return rpbFile(request);
    const r = await RPB_INNER.fetch(request, env, ctx);
    if (!RPB_ON || !r.body || request.method === "HEAD" || r.status === 206 || r.headers.get("content-encoding") || !/^text\/html/i.test(r.headers.get("content-type") || "")) return r;
    const t = await r.text(), h = new Headers(r.headers); let out = t;
    try { out = rpbPage(t); } catch (e) { console.log(String(e)); }
    if (out !== t) { h.delete("content-length"); h.delete("etag"); }
    return new Response(out, { status: r.status, statusText: r.statusText, headers: h });
  }
});
// ---------- end of Report button ----------
