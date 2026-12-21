// ---------- Engaging pages (21 December 2026) ----------
// Asked 21 Dec 2026: "can you make sure all the pages actually look interesting and engaging, rather than AI slop"
// (thread "Make every page engaging, not generic"). This block wraps the finished Worker, so it sees each page last.
// It links one stylesheet (served by this block at EN_CSS_PATH, cached a year; the name changes with its content) and
// makes exact text swaps on the pages listed for each swap; nothing inside the older blocks is edited.
//   1. Icon-box grids (ul.px-tiles, 126 pages) become numbered, editorial lists without the icons.
//   2. Bullet lists inside guides stay plain lists instead of boxes with random icons.
//   3. Guides open like an article: light header, photo under the title, the short answer as a pull-out.
//   4. The end of each page: related links as plain text (no pills), the calculators strip removed (the same links
//      are in the footer), the long list of site links moved below the portal logos so it reads as part of the footer.
//   5. Text swaps (src/swaps.json in the assured-news repository): stock lines, and guide examples set in Shirley,
//      Olton and Hall Green moved to towns across the area we cover.
//   6. Homepage "What a Friday update looks like" (asked: "show it like an email message"): the small grey note is
//      swapped for an example email (src/friday/ in the repository). The Restyle block still writes the old note.
// The build can make a Friday-box-only version (EN_PORTALS false, only that swap and its CSS); a full build replaces it.
// OFF SWITCH: set EN_ON to false. Undo: delete the block and put `export default ` back where this block's
// `const EN_INNER = ` sits.
const EN_ON = true;
const EN_PORTALS = false;
const EN_CSS = "html body:not(#en-x):not(#en-y):not(#en-z) .hx-steps-r{padding:30px 30px 34px!important}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .hx-steps-r .hx-eyebrow{margin:0 0 16px!important}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail{background:#fff;border:1px solid #D5DAE0;box-shadow:0 18px 40px -18px rgba(30,35,40,.35),0 2px 6px rgba(30,35,40,.06);font-family:Inter,Helvetica,Arial,sans-serif;color:#1E2328;text-align:left}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-bar{display:flex;align-items:center;gap:7px;height:34px;padding:0 14px;background:#ECEFF2;border-bottom:1px solid #D5DAE0}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-bar i{width:10px;height:10px;border-radius:50%;background:#C9D0D7;display:block}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-bar span{margin-left:auto;font-size:12px;font-weight:600;color:#5B6470;letter-spacing:.02em}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-head{display:grid;grid-template-columns:40px 1fr auto;gap:12px;align-items:center;padding:16px 20px 0}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-av{width:40px;height:40px;border-radius:50%;background:#1E2328;color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;letter-spacing:.04em}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-who{display:flex;flex-direction:column;min-width:0;line-height:1.3}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-who b{font-size:15px;font-weight:600}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-who span{font-size:13px;color:#5B6470;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-head time{font-size:12.5px;color:#5B6470;white-space:nowrap}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-subj{margin:14px 20px 0!important;padding:0 0 14px!important;border-bottom:1px solid #E6E9ED;font:400 22px/1.25 \"Gilda Display\",Georgia,serif!important;color:#1E2328!important}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-body{padding:16px 20px 20px}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-body p{margin:0 0 10px!important;font-size:15px!important;line-height:1.55!important;color:#1E2328!important}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin:14px 0 14px!important;padding:0!important;list-style:none!important;border-top:1px solid #E6E9ED;border-bottom:1px solid #E6E9ED}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-stats li{padding:12px 6px 10px 0!important;margin:0!important;display:flex!important;flex-direction:column!important;gap:0!important;border:0!important;background:none!important}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-stats li::before{content:none!important;display:none!important}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-stats li+li{padding-left:14px!important;border-left:1px solid #E6E9ED!important}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-stats b{font:400 32px/1 \"Gilda Display\",Georgia,serif!important;color:#2F4558}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-stats span{font-size:12.5px;color:#5B6470;margin-top:6px;line-height:1.3}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-btn{display:inline-block;margin:4px 0 14px;background:#1E2328;color:#fff;font-size:14px;font-weight:600;padding:10px 16px}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-sig{margin:0!important;padding-top:12px!important;border-top:1px solid #E6E9ED;font-size:14px!important;font-weight:600}\nhtml body:not(#en-x):not(#en-y):not(#en-z) .en-mail-sig small{font-weight:400;color:#5B6470;font-size:13px}\n@media (max-width:900px){\n html body:not(#en-x):not(#en-y):not(#en-z) .hx-steps-r{padding:22px 16px 26px!important}\n html body:not(#en-x):not(#en-y):not(#en-z) .en-mail-head{padding:14px 16px 0}\n html body:not(#en-x):not(#en-y):not(#en-z) .en-mail-subj{margin:12px 16px 0!important;font-size:19px!important}\n html body:not(#en-x):not(#en-y):not(#en-z) .en-mail-body{padding:14px 16px 18px}\n html body:not(#en-x):not(#en-y):not(#en-z) .en-mail-stats b{font-size:28px!important}\n}";
const EN_CSS_PATH = "/_en/en.ay9ai3.css";
const EN_LINK = '<link rel="stylesheet" href="' + EN_CSS_PATH + '" id="en-css">';
// Address -> [[before, after], ...]. Built from src/swaps.json, where each swap lists the pages it was found on.
const EN_SWAPS = new Map([["/",[["<div class=\"hx-msg\"><div><b>Assured Estates</b><span>Friday, 4:02pm</span></div><p>Your listing went live on Tuesday. Two viewings are booked for next week. We will call you on Monday.</p></div>","<div class=\"en-mail\" aria-label=\"Example Friday update email\"><div class=\"en-mail-bar\"><i></i><i></i><i></i><span>Inbox</span></div><div class=\"en-mail-head\"><span class=\"en-mail-av\" aria-hidden=\"true\">AE</span><div class=\"en-mail-who\"><b>Assured Estates</b><span>to Sam</span></div><time>Fri 4:00pm</time></div><p class=\"en-mail-subj\">Your Friday update: 14 Victoria Road</p><div class=\"en-mail-body\"><p>Hello Sam,</p><p>Your home went live on our website on Tuesday. Here is your first week:</p><ul class=\"en-mail-stats\"><li><b>2</b><span>viewings booked</span></li><li><b>5</b><span>website enquiries</span></li><li><b>11</b><span>buyers saved it</span></li></ul><p>Viewings are on Monday at 2:00pm and Wednesday at 10:30am. We will call you on Monday after the first one.</p><span class=\"en-mail-btn\">See your listing</span><p class=\"en-mail-sig\">Assured Estates<br><small>Call or WhatsApp 0121 815 0208</small></p></div></div>"]]]]);
// Text as it sits inside the JSON template of the bundler pages: quotes escaped, "</" written as "<\u002F".
function enTpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }
function enSwap(h, a, b) { return h.indexOf(a) < 0 ? h : h.split(a).join(b); }
// The portal logos go above the long list of site links, so that list sits against the footer.
function enPortals(h) {
  const n0 = h.indexOf('<nav class="gl-band"'); if (n0 < 0) return h;
  const n1 = h.indexOf("</nav>", n0); if (n1 < 0) return h;
  const nEnd = n1 + 6;
  let p0 = nEnd; while (p0 < h.length && /\s/.test(h[p0])) p0++;
  if (!h.startsWith('<section class="pt-band-portals"', p0)) return h;
  const p1 = h.indexOf("</section>", p0); if (p1 < 0) return h;
  const pEnd = p1 + 10;
  if (h.slice(p0 + 8, p1).indexOf("<section") >= 0) return h;
  return h.slice(0, n0) + h.slice(p0, pEnd) + h.slice(nEnd, p0) + h.slice(n0, nEnd) + h.slice(pEnd);
}
function enPage(h, path) {
  if (h.indexOf("</head>") < 0 || h.indexOf('id="en-css"') >= 0) return h;
  const rules = EN_SWAPS.get(path);
  if (rules) for (const r of rules) {
    h = enSwap(h, r[0], r[1]);
    const a = enTpl(r[0]);
    if (a !== r[0]) h = enSwap(h, a, enTpl(r[1]));
  }
  if (EN_PORTALS) h = enPortals(h);
  // Bundler pages (/sell, /fees, ...) rebuild the page from a JSON template: the link goes in there too.
  const t = h.indexOf("<\\u002Fhead>");
  if (t >= 0) h = h.slice(0, t) + enTpl(EN_LINK) + h.slice(t);
  const i = h.indexOf("</head>");
  return h.slice(0, i) + EN_LINK + h.slice(i);
}
async function enFetch(request, env, ctx, inner) {
  if (!EN_ON || request.method !== "GET") return inner.fetch(request, env, ctx);
  const url = new URL(request.url);
  if (url.pathname === EN_CSS_PATH) return new Response(EN_CSS, { headers: { "content-type": "text/css; charset=utf-8", "cache-control": "public, max-age=31536000, immutable" } });
  const path = url.pathname.length > 1 ? url.pathname.replace(/\/+$/, "") : "/";
  // Friday-box-only build: every other page passes straight through, unread.
  if (!EN_PORTALS && !EN_SWAPS.has(path)) return inner.fetch(request, env, ctx);
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
    const text = await res.text();
    let out = text;
    try { out = enPage(text, path); } catch (e) { out = text; }
    const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
    return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
  } catch (e) { return res; }
}
export default Object.assign({}, EN_INNER, { fetch(request, env, ctx) { return enFetch(request, env, ctx, EN_INNER); } });
// ---------- end of Engaging pages ----------
