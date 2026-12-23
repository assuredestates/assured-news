// ---- Page lift, PENDING part "r4-visual" (plV / PLV_): round 4 changes a visitor would notice (23 Dec 2026) ----
// These are NOT plain bug fixes: each one changes how a page looks, so each waits for the owner's yes. The file lives
// in page-lift/parts-pending/, which build.mjs ignores. To put the agreed ones live: set the switches below (true =
// take it, false = leave it), move this file into page-lift/parts/ and build. Every item works on its own.
// One <style id="plr4v-css"> in the head (both copies on the five older "bundler" pages) and small HTML changes on the
// pages named beside each item. Running the part twice changes nothing; a step that is unsure leaves the page alone.
// The other Workers (reports, news, auction platform, accounts, local data) copy the main site's head and header, so
// the phone menu and the rules marked "all Workers" reach their pages too.
//
//  PLV_MENU      journeys-2  Phone menu (every page): a "Commercial" section with the four links the computer menu
//                            has; "Estate agency or auction?" and "Homes that have sold" join the first section.
//  PLV_MENU_TAP  phone-4     Phone menu: the links inside each section and "Log in" get a 44px tap height.
//  PLV_ROUTE_IMG phone-6     /commercial: the two route-card photos keep their 2:1 shape (they were 700px tall).
//  PLV_SIDE_FORM wide-2      /sell, /fees, /probate-property-auction, /property-auction-solihull and the sample lot,
//                            901 to 1100px wide: the enquiry column goes under the page instead of squeezing it.
//  PLV_LAYOUT    wide-3, others-6 (all Workers)  Guides, town pages and price reports, 981 to 1199px wide: the side
//                            column and the gap narrow so the article keeps a readable width; the form's Phone and
//                            Postcode boxes sit one above the other there. Not on /privacy, /cookies, /complaints
//                            or /bidder-code-of-conduct (PLV_LEAVE): those pages are left as they are.
//  PLV_PROBATE   journeys-9  /probate-property-auction: "around mid 2027" sits under the headline and phones get a
//                            button to the form; the forms on that page and on /sell get Call and WhatsApp buttons.
//  PLV_HERO_3X   speed-20    Main-site hero photos: very sharp phone screens (2.5x and up) take the 800px file
//                            instead of the 1200px one. Report pages build their own photo tag (reports-worker
//                            render.js, pxStatic), so they are not changed from here.
//  PLV_LABELS    forms-22    /sell and /probate-property-auction: a visible label above each box of the side form.
//  PLV_LANDSCAPE phone-11 (all Workers)  Phones held sideways: the hero photo is shorter so the title is on screen.
//  PLV_SOLD_ROW  wide-12     Sold-home pages with a floor plan and a map: that row runs the full width on big screens.
//  PLV_TOC_STICK others-7 (all Workers)  Price reports and local-data pages: "On this page" stays in view on computers.
//  PLV_AUCTION_TICK forms-12 /auctions: the "monthly update on house prices in my area" tick is hidden on the one form
//                            that asks for no postcode.
// UNDO: delete this file (nothing else refers to it).
const PLV_MENU = true;
const PLV_MENU_TAP = true;
const PLV_ROUTE_IMG = true;
const PLV_SIDE_FORM = true;
const PLV_LAYOUT = true;
const PLV_PROBATE = true;
const PLV_HERO_3X = true;
const PLV_LABELS = true;
const PLV_LANDSCAPE = true;
const PLV_SOLD_ROW = true;
const PLV_TOC_STICK = true;
const PLV_AUCTION_TICK = true;

// lifts a rule above the site's link and WhatsApp-button rules (which use up to four :not(#id) parts)
const PLV_NOT = ":not(#plv1):not(#plv2):not(#plv3):not(#plv4):not(#plv5)";
const PLV_OLD_PAGES = ["/sell", "/fees", "/probate-property-auction", "/property-auction-solihull", "/lot-14-32-lode-lane-solihull"];
// The legal pages belong to other work: their page body is left as it is (they still get the shared phone menu).
const PLV_LEAVE = /^\/(?:privacy|cookies|complaints|bidder-code-of-conduct)(?:\.pdf)?\/?$/;

function plVTpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }

// Runs fn(text, inTemplate) on page markup: everything outside <script> and <style>, plus the inside of a bundler
// page's JSON template (inTemplate = true). Other scripts and styles are passed through unchanged.
function plVEach(html, fn) {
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

// ---------- PLV_MENU (journeys-2): the phone menu ----------
// The menu is the same 2,126 characters on every page (checked on /about, /fees, /sell, /glossary, /auctions,
// /commercial and the 404 page on 23 Dec). All six swaps must find their place, or the menu is left as it was.
const PLV_MENU_COM = '<li><details><summary><small>02</small>Commercial<b aria-hidden="true"></b></summary><div>' +
  '<a href="/commercial">Commercial property</a><a href="/how-we-market-commercial">How we market your commercial property</a>' +
  '<a href="/landlords-and-investors">Landlords and investors</a><a href="/developers-and-land">Developers and land</a></div></details></li>';
const PLV_MENU_OUT = ['<a href="/how-we-market-commercial">How we market your commercial property</a>', '<a href="/landlords-and-investors">Landlords and investors</a>'];
const PLV_MENU_IN = [
  ['<a href="/fees">Our fees</a>', '<a href="/which-route">Estate agency or auction?</a>'],
  ['<a href="/areas">Areas we cover</a>', '<a href="/sold">Homes that have sold</a>'],
];
function plVMenu(t, tpl) {
  const x = tpl ? plVTpl : String;
  const open = x('<ol class="hx-nav">'), close = x("</ol>"), li = x("</li>");
  const s = t.indexOf(open);
  if (s < 0) return t;
  const e = t.indexOf(close, s);
  if (e < 0 || e - s > 6000) return t;
  let m = t.slice(s, e);
  if (m.indexOf(x('href="/commercial"')) >= 0 || m.indexOf(x('href="/which-route"')) >= 0) return t; // already has them
  const firstEnd = m.indexOf(li);
  if (firstEnd < 0) return t;
  let first = m.slice(0, firstEnd), rest = m.slice(firstEnd + li.length);
  for (const a of PLV_MENU_OUT) { const k = x(a); if (first.split(k).length !== 2) return t; first = first.split(k).join(""); }
  for (const [before, add] of PLV_MENU_IN) { const k = x(before); if (first.split(k).length !== 2) return t; first = first.split(k).join(x(add) + k); }
  m = first + li + x(PLV_MENU_COM) + rest;
  // number the rows again, 01 to 07
  let n = 0;
  m = m.replace(/<small>\d\d(?=<)/g, () => { n++; return "<small>" + (n < 10 ? "0" : "") + n; });
  if (n < 3 || n > 12) return t;
  return t.slice(0, s) + m + t.slice(e);
}

// ---------- the side form on /sell and /probate-property-auction (PLV_PROBATE: journeys-9, PLV_LABELS: forms-22) ----------
// Both pages are "bundler" pages: the browser redraws them from the JSON template, so every change is made to both
// copies as plain text. q(s) writes s the way the copy at hand writes it (quotes escaped and "</" as "<\u002F" in
// the template). The page's own script finds the form by the "Property address" hint and names the boxes by their
// hints, so the hints stay in the markup; with a label above the box they are only hidden from view.
const PLV_FORM_PAGES = ["/sell", "/probate-property-auction"];
const PLV_BOXES = ["Property address", "Postcode", "Your name", "Phone", "Email"];
const PLV_CW = '<p class="plv-cw"><a class="plv-call" href="tel:+441218150208">Call 0121 815 0208</a><a class="plv-wa" href="https://wa.me/441218150208">WhatsApp us</a></p>';
const PLV_CTA = '<a class="plv-cta" href="#plv-form">Ask for a free probate appraisal</a>';
// Where the form starts and ends in this copy: [start of "<form", start of its closing tag], or null.
function plVFormAt(t, q) {
  const k = t.indexOf(q('<input placeholder="Property address"'));
  if (k < 0) return null;
  const s = t.lastIndexOf("<form", k), e = t.indexOf(q("</form>"), k);
  if (s < 0 || e < 0 || k - s > 3000 || e - s > 9000) return null;
  if (t.indexOf(q('<input placeholder="Property address"'), e) >= 0) return null; // two such forms: not the page we know
  return [s, e];
}
function plVForm(path, t, tpl) {
  const q = tpl ? plVTpl : String;
  let at = plVFormAt(t, q);
  if (!at) return t;
  let form = t.slice(at[0], at[1]);
  const before = form;
  // forms-22: a label above each of the five boxes
  if (PLV_LABELS && form.indexOf("plv-lb") < 0) {
    let n = 0;
    const re = tpl ? /<input placeholder=\\"(Property address|Postcode|Your name|Phone|Email)\\"([^<>]*)>/g : /<input placeholder="(Property address|Postcode|Your name|Phone|Email)"([^<>]*)>/g;
    const done = form.replace(re, (m, name, rest) => {
      const i = PLV_BOXES.indexOf(name);
      if (i < 0 || rest.indexOf("id=") >= 0) return m;
      n++;
      return q('<div class="plv-f"><label class="plv-lb" for="plv-b' + i + '">' + name + '</label><input id="plv-b' + i + '" placeholder="' + name + '"') + rest + ">" + q("</div>");
    });
    if (n === 5) form = done; // all five or none
  }
  // journeys-9: Call and WhatsApp under the form, as the valuation form on the other pages has
  if (PLV_PROBATE && form.indexOf("plv-cw") < 0 && form.indexOf("wa.me") < 0) form += q(PLV_CW);
  // journeys-9, probate page: the form gets a name the button at the top can jump to
  let head = "";
  if (PLV_PROBATE && path === "/probate-property-auction") {
    const tagEnd = form.indexOf(">");
    const tag = form.slice(0, tagEnd);
    if (tagEnd > 0 && tag.indexOf("id=") < 0 && t.indexOf("plv-form") < 0) {
      // "Our online auctions start around mid 2027, so ask us now ..." is the last sentence of the opening paragraph
      const re = tpl
        ? / (Our (?:<a\b[^<>]*>)?online auctions(?:<\\u002Fa>)? start [^<.]{3,40}, so ask us now for a free valuation and we will advise on both routes\.)(?=\s*<\\u002Fp>)/
        : / (Our (?:<a\b[^<>]*>)?online auctions(?:<\/a>)? start [^<.]{3,40}, so ask us now for a free valuation and we will advise on both routes\.)(?=\s*<\/p>)/;
      const top = t.slice(0, at[0]);
      const m = re.exec(top);
      const h1 = m ? top.lastIndexOf(q("</h1>"), m.index) : -1;
      if (m && h1 >= 0 && m.index - h1 < 2500 && top.indexOf(q("</h1>")) === h1) {
        const h1e = h1 + q("</h1>").length;
        head = top.slice(0, h1e) + q('<p class="plv-when">') + m[1] + q("</p>") + q(PLV_CTA) + top.slice(h1e, m.index) + top.slice(m.index + m[0].length);
        form = form.slice(0, 5) + q(' id="plv-form"') + form.slice(5);
      }
    }
  }
  if (form === before && !head) return t;
  return (head || t.slice(0, at[0])) + form + t.slice(at[1]);
}

// ---------- PLV_HERO_3X (speed-20): the hero photo on very sharp phone screens ----------
// The photo and its preload must carry the same sizes value, or a phone would fetch two files. So a preload is only
// changed together with the photo that has the same list of files, and a photo whose preload cannot be matched is
// left alone. Both spellings of the test are given, so a browser that knows either one takes the smaller file.
const PLV_SZ = "(max-width: 700px) and (-webkit-min-device-pixel-ratio: 2.5) 67vw, (max-width: 700px) and (min-resolution: 2.5dppx) 67vw, 100vw";
function plVHero(html) {
  const im = /<img\b[^<>]*\ssizes="100vw"[^<>]*>/.exec(html);
  if (!im || im[0].indexOf('fetchpriority="high"') < 0) return html;
  const set = /\ssrcset="([^"]+)"/.exec(im[0]);
  if (!set || set[1].indexOf(" 800w") < 0) return html;
  const pre = /<link rel="preload" as="image"[^<>]*\simagesizes="100vw"[^<>]*>/.exec(html);
  if (pre && (pre.index > im.index || pre[0].indexOf('imagesrcset="' + set[1] + '"') < 0)) return html; // not this photo's preload
  if (!pre && html.indexOf('rel="preload" as="image"') >= 0 && html.indexOf('rel="preload" as="image"') < im.index) return html; // a preload we cannot read
  const img2 = im[0].replace(' sizes="100vw"', ' sizes="' + PLV_SZ + '"');
  let out = html.slice(0, im.index) + img2 + html.slice(im.index + im[0].length);
  if (pre) out = out.slice(0, pre.index) + pre[0].replace(' imagesizes="100vw"', ' imagesizes="' + PLV_SZ + '"') + out.slice(pre.index + pre[0].length);
  return out;
}

// ---------- the style ----------
function plVCss(path) {
  let c = "";
  const body = !PLV_LEAVE.test(path); // false on the legal pages: no page-body rule there
  // phone-4: 22px of text + 11px above and below = 44px; the 10px row gap goes, so the links sit 44px apart
  if (PLV_MENU_TAP) c += "html.rs .hx-panel .hx-nav details>div{row-gap:0;padding-bottom:16px}" +
    "html.rs .hx-panel .hx-nav details>div>a{padding:11px 0}" +
    "html.rs .hx-panel .hx-panel-foot a{display:inline-block;padding:12px 0;min-width:44px}";
  // phone-6: the photos carry width and height attributes, so the 2:1 shape in the page's own CSS never applied
  if (PLV_ROUTE_IMG && path === "/commercial") c += "html.rs .px-route img{height:auto}";
  // wide-2: the five older pages keep, from 901 to 1100px, the one-column layout they already have at 900px
  if (PLV_SIDE_FORM && PLV_OLD_PAGES.indexOf(path) >= 0) c +=
    "@media (min-width:901px) and (max-width:1100px){html body .ae-page>section[style*='grid-template-columns: 1fr 4'],html body .ae-page>section[style*='grid-template-columns:1fr 4']{grid-template-columns:minmax(0,1fr)!important}}" +
    // (a rule of its own, so a browser without :has() still gets the one above)
    "@media (min-width:901px) and (max-width:1100px){html body .ae-page>section:has(>.amf-feegrid){grid-template-columns:minmax(0,1fr)!important;gap:28px!important}}" +
    "@media (min-width:1101px) and (max-width:1279px){html body .ae-page article>div[style*='grid-template-columns: 260px 1fr'],html body .ae-page article>div[style*='grid-template-columns:260px 1fr']{grid-template-columns:minmax(0,1fr)!important}}";
  // wide-3, others-6 (all Workers): the article reaches its 680px design width from 1096px; below that the side
  // column (288 to 360px) and the gap (32 to 64px) give way first. 980px and under and 1200px and over are untouched.
  // In that range the form's Phone and Postcode boxes sit one above the other, so a full phone number and postcode
  // still fit in the narrower column.
  if (PLV_LAYOUT && body) c += "@media (min-width:981px) and (max-width:1199px){html body .layout{grid-template-columns:minmax(0,1fr) clamp(288px,calc(100vw - 808px),360px);gap:clamp(32px,calc(100vw - 1136px),64px)}}" +
    "@media (min-width:981px) and (max-width:1199px){html body .layout>aside.side .gf-two{grid-template-columns:minmax(0,1fr)}}";
  // phone-11 (all Workers): a phone on its side
  if (PLV_LANDSCAPE && body) c += "@media (orientation:landscape) and (max-height:500px) and (max-width:900px){html body .px-hero>img{aspect-ratio:auto!important;height:45vh!important;min-height:150px}}";
  // wide-12: only the four pages whose row has two boxes (cs-loc2); a lone map is left as it is
  if (PLV_SOLD_ROW && path.indexOf("/sold/") === 0) c += "@media (min-width:1305px){html body main.cs section.cs-loc.cs-loc2{max-width:none}}";
  // others-7 (all Workers): reports (.rp) and local-data topic pages (article.tp). The form stays where it is; only the
  // "On this page" box, the last box of the side column, follows the reader. A list taller than the window scrolls.
  if (PLV_TOC_STICK && body) c +=
    "@media (min-width:981px){.rp aside.side.ae-ns,.layout:has(>article.tp)>aside.side.ae-ns{align-self:stretch}" +
    ".rp aside.side.ae-ns>.box.toc:last-child,.layout:has(>article.tp)>aside.side.ae-ns>.tp-side:last-child{position:sticky;top:98px;max-height:calc(100vh - 122px);overflow:auto;overscroll-behavior:contain}}" +
    "@media (min-width:1200px){.rp aside.side.ae-ns>.box.toc:last-child,.layout:has(>article.tp)>aside.side.ae-ns>.tp-side:last-child{top:112px;max-height:calc(100vh - 136px)}}";
  // forms-12: the tick has an inline display:flex!important, so it is taken out of view and out of the tab order
  if (PLV_AUCTION_TICK && path === "/auctions") c += "#gf-form[data-v=auction] .me-tick{visibility:hidden!important;position:absolute!important;pointer-events:none!important}";
  if (PLV_FORM_PAGES.indexOf(path) >= 0) {
    // journeys-9: the note under the headline (the look of the fee note on /commercial), the phone button to the
    // form (the look of the form's own button) and the Call and WhatsApp pair (the look of the pair under the
    // valuation form on the other pages). With PLV_SIDE_FORM the form is under the article up to 1100px, so the
    // button shows up to there.
    if (PLV_PROBATE) c += "html body p.plv-when{margin:18px 0 0;padding:12px 14px;background:#F6F8FA;border-left:3px solid #2F4558;font-size:16px;line-height:1.5;color:#1E2328;max-width:none}" +
      "html body p.plv-when a{color:inherit;text-decoration:underline;text-underline-offset:3px}" +
      "html body a.plv-cta{display:none}" +
      "@media (max-width:" + (PLV_SIDE_FORM ? 1100 : 900) + "px){html body a.plv-cta{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;min-height:52px;margin:16px 0 0;padding:8px 18px;background:#2F4558;color:#fff!important;font-weight:700;font-size:16px;line-height:1.25;text-align:center;text-decoration:none!important;border-radius:0}}" +
      // the page already keeps the fixed header clear of a jump target (scroll-padding), so 16px more is enough
      "html body form#plv-form{scroll-margin-top:16px}" +
      "html body p.plv-cw{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 0;padding:0;max-width:none}" +
      "html body p.plv-cw+p.lb-ivl{margin-top:14px}" +
      "html body p.plv-cw a" + PLV_NOT + "{flex:1 1 150px;display:flex;align-items:center;justify-content:center;box-sizing:border-box;min-height:48px;margin:0;padding:10px 8px;font-size:15px;font-weight:700;line-height:1.2;text-align:center;white-space:nowrap;text-decoration:none!important;border-radius:0}" +
      "html body p.plv-cw a" + PLV_NOT + "::before,html body p.plv-cw a" + PLV_NOT + "::after{content:none!important;display:none!important}" +
      "html body p.plv-cw a.plv-call" + PLV_NOT + "{background:#fff!important;color:#1E2328!important;border:1.5px solid #1E2328!important}" +
      "html body p.plv-cw a.plv-wa" + PLV_NOT + "{background:#25D366!important;color:#0B2416!important;border:1.5px solid #25D366!important}" +
      "html body p.plv-cw a" + PLV_NOT + ":hover{filter:brightness(.96)}";
    // forms-22: the label style of the valuation form on the other pages (.gf-form label)
    if (PLV_LABELS) c += "html body .plv-f{display:grid;gap:5px;min-width:0}" +
      "html body .plv-f>label.plv-lb{display:block;margin:0;padding:0;font-size:14px;font-weight:600;line-height:1.3;color:#1E2328;text-align:left;cursor:pointer}" +
      "html body .plv-f>input{min-width:0;width:100%;box-sizing:border-box}" +
      "html body .plv-f>input::placeholder{color:transparent!important}" +
      // The address finder (/ae-data/site.js) keeps its list of suggestions beside the address box. About one load
      // in five the page's redraw leaves that list showing while it is still empty (a thin white box; it sat over
      // the top edge of the address box before this change). An empty list is never shown here.
      "html body .plv-f>ul.ae-ac:empty{display:none!important}";
  }
  return c;
}

PL_PARTS.push(function plVRun(path, html) {
  try {
    if (typeof html !== "string" || html.indexOf("</head>") < 0) return html;
    if (html.indexOf('id="plr4v-css"') >= 0) return html; // already done
    const p = typeof path === "string" ? path : "";
    const formPage = (PLV_PROBATE || PLV_LABELS) && PLV_FORM_PAGES.indexOf(p) >= 0;
    const css = '<style id="plr4v-css">' + plVCss(p) + "</style>";
    // One pass over the page markup. Bundler pages carry a second copy of the page (head included) in their JSON
    // template: the menu, the form and the style are changed in both. A step that throws leaves its text as it was.
    let headDone = false, tplDone = false;
    const safe = (fn, t) => { try { const o = fn(t); return typeof o === "string" && o.length >= t.length ? o : t; } catch (e) { return t; } };
    let out = plVEach(html, (t, tpl) => {
      if (!t) return t;
      if (PLV_MENU && t.indexOf("hx-nav") >= 0) t = safe((x) => plVMenu(x, tpl), t);
      if (formPage && t.indexOf("Property address") >= 0) t = safe((x) => plVForm(p, x, tpl), t);
      if (tpl && !tplDone) {
        const h = t.indexOf("<\\u002Fhead>");
        if (h >= 0) { tplDone = true; t = t.slice(0, h) + plVTpl(css) + t.slice(h); }
      } else if (!tpl && !headDone) {
        const h = t.indexOf("</head>");
        if (h >= 0) { headDone = true; t = t.slice(0, h) + css + t.slice(h); }
      }
      return t;
    });
    if (!headDone) return html;
    if (PLV_HERO_3X && !PLV_LEAVE.test(p) && out.indexOf(' sizes="100vw"') >= 0) { try { const o = plVHero(out); if (typeof o === "string" && o.length >= out.length) out = o; } catch (e) { /* the photo stays as it was */ } }
    return out;
  } catch (e) { return html; }
});
