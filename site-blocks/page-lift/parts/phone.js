// ---- Page lift, part "phone" (plPh / PL_PH_): more enquiries from phones, items C13 and C14 (22 Dec 2026) ----
// 1. Tap to call where the number is plain text. The hero fact "Call 0121 815 0208" on the 20 /estate-agents-<town>
//    pages (and any other page whose list item says exactly that) becomes a tel: link that keeps the hero's look, and
//    "call (us on) 0121 815 0208" in a sentence gets the number linked.
// 2. The phone menu (the round menu button, #hx-panel, in the header of every page): a big full-width
//    "Call 0121 815 0208" button and a green "WhatsApp us" button, with the opening hours, above the "Log in" link.
//    They replace the small "0121 815 0208" and "WhatsApp us" text links that were there. The other Workers (/news,
//    /market-reports and /house-prices/*, /auctions/*, /account/*) copy everything before <main> from a main-site page
//    (/register or /glossary) fetched through this Worker, so they get the same menu and its style without a publish.
// Bundler pages (/fees, /sell, ...) are rebuilt in the browser from a JSON template that holds a second copy of the
// whole page, header included: both copies are changed. Running the part twice changes nothing.
const PL_PH_TEL = "tel:+441218150208";
const PL_PH_WA = "https://wa.me/441218150208";
const PL_PH_ICON_TEL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';
const PL_PH_ICON_WA = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 2.9 2.9 0 0 0-.9 2.2 5 5 0 0 0 1.1 2.7 11.6 11.6 0 0 0 4.4 3.9c1.6.7 2.3.8 3.1.6a2.6 2.6 0 0 0 1.7-1.2 2.1 2.1 0 0 0 .2-1.2c-.1-.1-.3-.2-.5-.3Z"/></svg>';
// The buttons that go into the phone menu, just above its foot ("Log in").
const PL_PH_MENU = '<div class="plph-mm"><a class="plph-call" href="' + PL_PH_TEL + '">' + PL_PH_ICON_TEL + '<span>Call 0121 815 0208</span></a>' +
  '<a class="plph-wa" href="' + PL_PH_WA + '">' + PL_PH_ICON_WA + '<span>WhatsApp us</span></a><p>8am to 6pm, Monday to Saturday</p></div>';
// The :not(#plph…) parts lift these rules above the site's WhatsApp-green and link rules (which use up to four of them).
const PL_PH_NOT = ":not(#plph1):not(#plph2):not(#plph3):not(#plph4):not(#plph5)";
const PL_FT_NOT = ":not(#plft1):not(#plft2):not(#plft3):not(#plft4)";
const PL_PH_CSS = '<style id="plph-css">' +
  ".hx-panel .plph-mm{display:grid;gap:10px;margin:30px 0 0}" +
  ".hx-panel .plph-mm a" + PL_PH_NOT + "{display:flex!important;align-items:center;justify-content:center;gap:10px;box-sizing:border-box;width:100%;min-height:54px;margin:0!important;padding:0 18px!important;border:0!important;border-radius:0!important;box-shadow:none!important;font-family:var(--sans,Inter,\"Helvetica Neue\",Arial,sans-serif)!important;font-size:16px!important;font-weight:600!important;line-height:1.2!important;letter-spacing:0!important;text-decoration:none!important;white-space:nowrap}" +
  ".hx-panel .plph-mm a" + PL_PH_NOT + "::before,.hx-panel .plph-mm a" + PL_PH_NOT + "::after{content:none!important;display:none!important}" +
  ".hx-panel .plph-mm a.plph-call" + PL_PH_NOT + "{background:#FFFFFF!important;color:#1E2328!important}" +
  ".hx-panel .plph-mm a.plph-call" + PL_PH_NOT + ":hover{background:#EEF1F4!important}" +
  ".hx-panel .plph-mm a.plph-wa" + PL_PH_NOT + "{background:#25D366!important;color:#0B2416!important}" +
  ".hx-panel .plph-mm a.plph-wa" + PL_PH_NOT + ":hover{background:#1EBE5A!important}" +
  ".hx-panel .plph-mm a" + PL_PH_NOT + " *{color:inherit!important}" +
  ".hx-panel .plph-mm a" + PL_PH_NOT + ":focus-visible{outline:2px solid #FFFFFF!important;outline-offset:3px}" +
  ".hx-panel .plph-mm svg{width:20px;height:20px;flex:none;display:block}" +
  ".hx-panel .plph-mm p" + PL_PH_NOT + "{margin:2px 0 0!important;padding:0!important;font-size:13px!important;line-height:1.4!important;color:rgba(255,255,255,.72)!important;text-align:center;max-width:none}" +
  ".hx-panel .plph-mm+.hx-panel-foot{margin-top:22px}" +
  // the hero fact on town pages: the same words, colour and size as its neighbours, underlined so it reads as a link.
  // It is the last fact in the hero, so its tap area grows downwards (to 44 px) without reaching the fact above it.
  "html body .px-facts a.plph-tel" + PL_PH_NOT + "{color:inherit!important;font:inherit!important;text-decoration:underline!important;text-decoration-thickness:1px!important;text-underline-offset:3px!important;text-decoration-color:currentColor!important;padding:5px 0 19px;margin:-5px 0 -19px;background:none!important}" +
  "@supports (text-decoration-color:color-mix(in srgb,red 50%,transparent)){html body .px-facts a.plph-tel" + PL_PH_NOT + "{text-decoration-color:color-mix(in srgb,currentColor 55%,transparent)!important}}" +
  // Footer on wide screens (Thanby 23 Dec 01:36 UTC: "look at the footer its touching the right side of the screen"). The four
  // link columns were wider than the space beside the brand column, so "Areas we cover" ran past the content edge (and
  // scrolled sideways at 1366 wide). Here the brand column and gaps are a little narrower, and only the Auctions column may
  // shrink, so its "Around mid 2027" label drops under "Property auctions" when there isn't room beside it.
  "@media (min-width:1240px){" +
    "html body footer#ae-foot" + PL_FT_NOT + " .aef-top{grid-template-columns:minmax(0,320px) minmax(0,1fr)!important;gap:clamp(32px,3vw,44px)!important}" +
    "html body footer#ae-foot" + PL_FT_NOT + " .aef-cols{gap:clamp(18px,1.7vw,24px)!important;min-width:0!important}" +
    "html body footer#ae-foot" + PL_FT_NOT + " .aef-col{flex:0 0 auto!important;min-width:0!important}" +
    "html body footer#ae-foot" + PL_FT_NOT + " .aef-col:nth-child(2){flex:0 1 auto!important}" +
    "html body footer#ae-foot" + PL_FT_NOT + " .aef-col:nth-child(2) a{white-space:normal!important}" +
    "html body footer#ae-foot" + PL_FT_NOT + " .aef-areas ul{column-gap:20px!important}" +
  "}" +
  "@media (min-width:1240px) and (max-width:1339px){html body footer#ae-foot" + PL_FT_NOT + " .aef-top{grid-template-columns:minmax(0,280px) minmax(0,1fr)!important;gap:32px!important}}" +
  "</style>";

// Text for the JSON page template of bundler pages: quotes escaped, "</" written as "<\u002F" (as the growth block does).
function plPhTpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }

// Runs fn(text, inTemplate) on the parts of the page that are page markup: everything outside <script> and <style>,
// plus the inside of the bundler's JSON template. Other scripts and styles are left as they are.
function plPhEach(html, fn) {
  const re = /<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>/gi;
  let out = "", last = 0, m;
  while ((m = re.exec(html))) {
    out += fn(html.slice(last, m.index), false);
    const blk = m[0];
    if (blk.startsWith('<script type="__bundler/template">')) {
      const a = blk.indexOf(">") + 1, z = blk.length - 9;
      out += blk.slice(0, a) + fn(blk.slice(a, z), true) + blk.slice(z);
    } else out += blk;
    last = re.lastIndex;
  }
  return out + fn(html.slice(last), false);
}

// 1. Plain-text numbers.
function plPhTel(t, tpl) {
  if (t.indexOf("0121 815 0208") < 0) return t;
  const close = tpl ? "<\\u002F" : "</";
  const a = (cls, text) => (tpl ? plPhTpl : String)('<a class="' + cls + '" href="' + PL_PH_TEL + '">' + text + "</a>");
  // a list item that says only "Call 0121 815 0208" (the town-page hero facts)
  t = t.replace(/<li>\s*Call 0121 815 0208\s*<(\\u002F|\/)li>/g, () => "<li>" + a("plph-tel", "Call 0121 815 0208") + close + "li>");
  // "call 0121 815 0208" / "call us on 0121 815 0208" inside a sentence: link the number
  t = t.replace(/(<(?:p|li)>[^<"\\]{0,400}?\b[Cc]all (?:us on )?)0121 815 0208/g, (m0, pre) => pre + a("plph-tel-t", "0121 815 0208"));
  return t;
}

// 2. The phone menu: buttons before its foot, and the small phone and WhatsApp links taken out of the foot.
function plPhMenu(t, tpl) {
  const open = tpl ? '<div class=\\"hx-panel-foot\\">' : '<div class="hx-panel-foot">';
  const s = t.indexOf(open);
  if (s < 0) return t;
  const end = tpl ? "<\\u002Fdiv>" : "</div>";
  const e = t.indexOf(end, s + open.length);
  if (e < 0) return t;
  let foot = t.slice(s + open.length, e);
  if (foot.indexOf("<div") >= 0 || foot.length > 2000) return t; // not the foot we know: leave it alone
  const q = tpl ? '\\\\"' : '"';
  const link = new RegExp("<a\\b[^>]*href=" + q + "(?:tel:|https://wa\\.me/)[^>]*>[\\s\\S]*?<(?:\\\\u002F|/)a>", "g");
  foot = foot.replace(link, "");
  return t.slice(0, s) + (tpl ? plPhTpl(PL_PH_MENU) : PL_PH_MENU) + open + foot + t.slice(e);
}

PL_PARTS.push(function plPhRun(path, html) {
  try {
    if (typeof html !== "string" || html.indexOf("</head>") < 0) return html;
    if (html.indexOf('id="plph-css"') >= 0) return html; // already done
    const hasMenu = html.indexOf("hx-panel-foot") >= 0, hasTel = html.indexOf("0121 815 0208") >= 0;
    if (!hasMenu && !hasTel) return html;
    let headDone = false, tplHeadDone = false;
    const out = plPhEach(html, (t, tpl) => {
      if (!t) return t;
      if (hasMenu && t.indexOf("plph-mm") < 0) t = plPhMenu(t, tpl);
      t = plPhTel(t, tpl);
      if (tpl && !tplHeadDone) {
        const h = t.indexOf("<\\u002Fhead>");
        if (h >= 0) { t = t.slice(0, h) + plPhTpl(PL_PH_CSS) + t.slice(h); tplHeadDone = true; }
      } else if (!tpl && !headDone) {
        const h = t.indexOf("</head>");
        if (h >= 0) { t = t.slice(0, h) + PL_PH_CSS + t.slice(h); headDone = true; }
      }
      return t;
    });
    // Only keep the result if it still looks like the same page (one head, the menu changed at most once per copy).
    if (!headDone || out.length < html.length) return html;
    return out;
  } catch (e) {
    return html;
  }
});
