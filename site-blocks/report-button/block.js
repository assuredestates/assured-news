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
    + N + ".aef-cta .aef-val{position:relative;isolation:isolate;overflow:hidden;display:flex!important;align-items:center;height:60px!important;min-height:60px;box-sizing:border-box;font-size:19px!important;font-weight:700!important;background:linear-gradient(100deg,#F47B20,#FF9A45 50%,#F47B20)!important;box-shadow:0 6px 22px rgba(244,123,32,.32)}"
    + N + ".aef-cta .aef-val:hover{background:#E8690F!important}"
    + N + ".aef-cta .aef-val::after{content:'';position:absolute;top:0;bottom:0;left:0;z-index:-1;width:32%;background:linear-gradient(100deg,transparent,rgba(255,236,214,.75),transparent);transform:translateX(-120%);animation:rpbShine 5s ease-in-out infinite;pointer-events:none}"
    + "@keyframes rpbShine{0%,55%{transform:translateX(-120%)}85%,100%{transform:translateX(340%)}}"
    + "@media(max-width:699px){" + N + ".aef-cta{max-width:none}}"
    + "@media(prefers-reduced-motion:reduce){" + N + ".aef-cta .aef-val::after{animation:none;display:none}}"
    + "@media(prefers-reduced-motion:reduce){" + N + ".rpb{transition:none}}";
})();
const rpbLink = (c, t) => '<a class="rpb' + c + '" href="' + RPB_URL + '" rel="nofollow" title="Download our market report (PDF)" aria-label="' + t + ' (PDF)" data-umami-event="Market report download">' + RPB_IC + "<span>" + t + "</span></a>";
function rpbPage(s) {
  if (s.includes('class="rpb')) return s;
  const a = s.indexOf('id="hx-hdr"'), h = s.indexOf("</head>"); if (a < 0 || h < 0) return s;
  // It took the place of the "Free valuation" link at the right-hand end (Thanby, 24 Dec 2026); valuations stay in the menus
  const e = s.indexOf("</header>", a), head = s.slice(a, e), out = head.replace(/<a class="hx-val"[^>]*>[^<]*<\/a>/, () => rpbLink("", "Free market report"));
  if (e < 0 || out === head) return s;
  s = s.slice(0, a) + out + s.slice(e);
  s = s.replace('<div class="plph-mm">', m => m + rpbLink(" rpb-m", "Free market report"));
  return s.slice(0, h) + '<style id="rpb-css">' + RPB_CSS + "</style>" + s.slice(h);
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
