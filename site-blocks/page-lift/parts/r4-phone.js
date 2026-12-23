// ---- Page lift, part "r4-phone" (plR4p / PL_R4P_): round 4 phone layout, contrast and small repairs (23 Dec 2026) ----
// From the 23 Dec search (records in ns/all-verified.json; ids beside each fix). One <style id="plr4p-css"> in the head of
// every page (both copies of a bundler page). The other Workers copy the main site's head, so the rules marked
// "all Workers" reach their pages too. Every step is idempotent (marker "plr4p"), never throws (a step that fails leaves
// the page as it was) and only touches the pages named beside it.
//  1. a11y-1, phone-1, wide-v1 (all Workers): on about 250 postcode-district price pages and small-place agent pages
//     the 7 to 11 fold-out sections added by the live-data script (/ae-data/site.js) copied the fade-in start class
//     "po2-r" from the fold beside them, and nothing ever faded them in: a blank white band 500 to 800px tall. This is
//     the safety net (the cure is in the data service): a data section that carries the waiting class simply shows.
//  2. phone-2   /guides/: the "Read the guide" button was a fixed 326px wide and stuck out of its box on phones under
//     382px (the page slid sideways at 341 to 366px, the button was cut off at 320px). It now fits the box.
//  3. phone-5, links-11 (all Workers): a link to a #section landed with the heading half under the fixed header when the
//     section had not faded in yet (direct loads such as /auctions#a2, and the first tap of a contents link).
//  4. a11y-7    /accessibility (any page with the dark ".cta" band): the phone number linked by the phone part was dark
//     blue on near-black (1.6 to 1). It takes the colour of the words beside it (9.9 to 1) and an underline.
//  5. gaps-3 (all Workers) Windows high-contrast mode: chart bars, the calculator sliders, the instant valuation
//     progress bar, the two lines of the phone menu button and the chat button were painted in the page colour and
//     vanished; a chosen answer looked like the others; solid buttons lost their box. All inside
//     @media (forced-colors:active), so no other visitor sees any change.
//  6. phone-15  Six pages (/auctions and five guides) on 320 to 340px phones: a three-column table was 1 to 18px wider
//     than its box with no swipe hint, so the last column was cut ("CONDITIONA"). Table text is one step smaller there.
//  7. phone-16  /lot-14-32-lode-lane-solihull on 320px phones: the guide price ran under the "Buyer fee" box and two
//     facts touched their answers ("FormatOnline, phone and proxy").
//  8. phone-18  Four bits of cut text on phones. The search hint (every page; script #plr4p-hint, which the other
//     Workers copy with the page foot); the email address in the side box of about 15 pages, on /legal and on
//     /contact; the chosen answer "No, please arrange a valuation" on /instruct, now "No, please arrange one" (the
//     office sees that wording in the enquiry). The areas hint on /account/create belongs to the accounts Worker.
//  9. phone-14  Eight kinds of small text link (home page text links, "See all sold homes", "Change the exact
//     figures", the /guides/ PDF link, the /contact links, two kinds of breadcrumb) get a taller tap area that cannot
//     be seen. Touch screens and widths up to 860px only.
// 10. a11y-17 (all Workers) the pale grey "Too few adverts" notes in the /local-data tables are darker.
// 11. a11y-15 (all Workers) underlines for links that only a slightly different dark colour told apart.
// 12. a11y-16  the "page not found" page: dark writing on its two green WhatsApp buttons, as on every other page.
// 13. left-badges (round 3 left-over)  about 28 guides: a number badge beside only one or two section headings.
// 14. left-faq-twice (round 3 left-over)  /property-auction-stoke-on-trent: its two question blocks become one.
// 15. left-sold-headings (round 3 left-over)  seven town pages: the sold strip no longer names another town.
// UNDO: delete this file (nothing else refers to it).
// one step above the r3-fixes rules for the same tables (its prefix plus one more :not)
const PL_R4P_X = "html body:not(#plr3a):not(#plr3b):not(#plr3c):not(#plr4p)";
const PL_R4P_T = PL_R4P_X + " table.plr3-fit:not(.plr3-c4)";
const PL_R4P_CSS =
  // 1. data sections (.ae-d is only ever made by the live-data script, so the fade-in script never watches them)
  ".ae-d.po2-r{opacity:1!important;translate:none!important}" +
  // 2. /guides/: the button row of the "Our auction buying guide" box may shrink to the box
  "@media (max-width:700px){html.rs .hb-abg>div.hb-abg-act{max-width:100%;min-width:0}}" +
  // 3. jumps to a section that has not faded in yet: it sits 24px low and slides up afterwards, so it gets 24px more
  //    room (zero specificity: every existing scroll-margin rule still wins)
  //    The section named in the address itself does not slide at all, so the browser's own jump (which may run more
  //    than once while the page loads) always finds it in its final place. The two rules never both apply.
  ".po2-r:target{translate:none!important}" +
  ".po2-r:has(:target){translate:none!important}" +
  "@media (prefers-reduced-motion:no-preference){:where(html.po2-m) :where(.po2-r:not(.po2-in):not(:target)),:where(html.po2-m) :where(.po2-r:not(.po2-in)) :where([id]:not(:target)){scroll-margin-top:24px}}" +
  //    Between 861 and 1199px wide the fixed header is 86px tall but the page left only 84px for it (72px header
  //    below that, 108px left above): 98px there, so a heading rests 12px clear as it does on phones.
  "@media (min-width:861px) and (max-width:1199px){html:root:not(#plr4p){scroll-padding-top:98px}}" +
  // 4. the linked phone number in the dark "Need a hand?" band (the phone part's link had no colour for dark bands)
  "html body .cta a.plph-tel-t{color:#C6CDD4!important;text-decoration:underline!important;text-underline-offset:3px}" +
  // 6. fitted tables (r3-fixes, item 7) on phones 340px wide or less: one step smaller so the last column is not cut
  "@media (max-width:340px){" +
    PL_R4P_T + "{font-size:13px!important}" +
    PL_R4P_T + " th," + PL_R4P_T + " td{padding:9px 4px!important}" +
    PL_R4P_T + " th:first-child," + PL_R4P_T + " td:first-child{padding-left:8px!important}" +
    PL_R4P_T + " th:last-child," + PL_R4P_T + " td:last-child{padding-right:8px!important}" +
    PL_R4P_T + " thead th," + PL_R4P_T + " tr.plr3-hd>th{letter-spacing:0!important;font-size:11px!important}" +
  "}" +
  // 8. the email address broke before its last letters ("...co.u" / "k") on the narrowest phones: a touch smaller there
  "@media (max-width:340px){html.rs aside.side .box a[href^='mailto:']{font-size:14px}html.rs .prose li>a[href^='mailto:']{font-size:15px}}" +
  "@media (max-width:359px){html.rs .aec-ways li>a[href^='mailto:']{font-size:4.4vw}}" +
  // 10. a11y-17 (all Workers): the grey "Too few adverts" notes in the /local-data tables were 3 to 1 on white; 5.8 to 1
  ".tp-na{color:#5C6773!important}" +
  // 11. a11y-15 (all Workers): links that differed from the words beside them only by a slightly different dark colour
  //     get an underline: the breadcrumbs on the auction and listings pages, the phone link on /auctions/appraisal, the
  //     link in the /local-data warning note and the "privacy notice" link under the main-site forms
  ".au-crumb a,.au-ap-talk a,.tp-warn a,.ae-page form a[href=\"/privacy\"]{text-decoration:underline!important;text-underline-offset:3px}" +
  // 9. small stand-alone text links: a taller tap area that cannot be seen (an empty layer 10 or 12px above and below
  //    the words), on touch screens and phone widths only so a mouse pointer behaves as before
  "@media (pointer:coarse),(max-width:860px){" +
    "html.rs :is(.px-head>a,.hx-hero-in>a.hx-cta,p.hx-links>a,a.hb-abg-pdf,.aec-ways li>a,details.gc-fine>summary,.hb-crumbs>a,nav.cs-crumbs>a){position:relative}" +
    "html.rs :is(.px-head>a,.hx-hero-in>a.hx-cta,p.hx-links>a,a.hb-abg-pdf,.aec-ways li>a,details.gc-fine>summary,.hb-crumbs>a,nav.cs-crumbs>a)::after{content:'';position:absolute;left:0;right:0;top:-10px;bottom:-10px}" +
    "html.rs:root :is(details.gc-fine>summary,.hb-crumbs>a,nav.cs-crumbs>a)::after{top:-12px;bottom:-12px}" +
  "}" +
  // 5. Windows high-contrast mode (forced colours) only: nothing in this block applies in any other mode
  "@media (forced-colors:active){" +
    // chart bars, key swatches and the valuation progress bar keep their own colours (the browser painted them in the
    // page colour) and get a line in the text colour round them, so they show on a light or a dark background
    ".rp-bar i,.rp-ht i,.rp-seg i,.rp-leg li>i,.rp-dt i,.clch-s,.clch-sw,.amfc-b,.cltw-bar,#iv-bar{forced-color-adjust:none!important;outline:1px solid CanvasText!important;outline-offset:-1px!important}" +
    // drawn with gradients, which the mode removes: the slider tracks and the up/down chart's centre line
    ".gc input[type=range],input.cs,.rp-dt{forced-color-adjust:none!important}" +
    // the on/off switch on /calculators is drawn the same way
    ".cx-chk input[type=checkbox]{forced-color-adjust:none!important;outline:1px solid CanvasText!important}" +
    ".iv-prog{outline:1px solid CanvasText!important}" +
    // the two lines of the round menu button; the header keeps a plain background where it lies over a photo
    ".hx-burger i{background-color:ButtonText!important}" +
    "header.hx-hdr{background-color:Canvas!important}" +
    // the chat button's stand-in (a gradient disc): keeps its picture and gets a ring
    "html .ae-chat-ph{forced-color-adjust:none!important;border:2px solid ButtonText!important}" +
    // the chosen answer, tab or chip
    "[aria-pressed=\"true\"],[aria-selected=\"true\"],.aec-topics label:has(input:checked){forced-color-adjust:none!important;background-color:Highlight!important;color:HighlightText!important}" +
    "[aria-pressed=\"true\"] *,[aria-selected=\"true\"] *{background-color:transparent!important;color:HighlightText!important}" +
    // solid buttons lost their box and read as plain text: a line round them (the focus ring still replaces it)
    ":is(:is(a,button)[class*=\"btn\"],button[type=submit],input[type=submit],a.aef-val,a.gc-go,a.us-go,a.aec-b):not(:focus-visible){outline:1px solid ButtonText!important;outline-offset:-1px!important}" +
  "}";

// ---------- 12. a11y-16: the "page not found" page only ----------
// Its two green "WhatsApp us" buttons had white writing on #25D366 (2 to 1): this page does not load the stylesheet
// that gives the same buttons dark writing everywhere else. The same rule as that stylesheet (8.3 to 1). The round
// WhatsApp icon in the header and WhatsApp links in sentences are not matched.
const PL_R4P_WA = "html.rs body :is(a[href*=\"wa.me/\"][class*=btn],a.gf-wa,a.us-wa,a.iv-wabtn,a.lb-wabtn,a.ae-mm-wa):not(.hx-wa):not(#po2n1):not(#po2n2):not(#po2n3):not(#po2n4)";
const PL_R4P_CSS404 = PL_R4P_WA + "," + PL_R4P_WA + " *{color:#0B2416!important}";
function plR4pIs404(html) { return html.indexOf("<title>Page not found | Assured Estates</title>") >= 0; }

// ---------- 13. left over from round 3 ("left-badges"): guides only ----------
// The shared script puts a number badge beside a section heading that is followed by a tile list. Where only one or
// two of an article's section headings get one ("1 Land and boundaries" among nine plain headings, or "The rates" then
// "1 Reliefs" and "2 When it is paid"), the number means nothing. Those badges are hidden: an article with a plain
// section heading beside its numbered ones and no third number. Articles numbered 1, 2, 3 keep their badges.
// (Browsers without :has(), before 2022 to 2023, ignore the rule and show the badge as before.)
const PL_R4P_GUIDE_CSS = PL_R4P_X + " .prose:has(>h2:not(.px-stage)):not(:has(>h2.px-stage~h2.px-stage~h2.px-stage))>h2.px-stage>.px-num{display:none!important}";

// ---------- CSS for one page only (added to the same style tag on that page) ----------
const PL_R4P_PAGE_CSS = {
  // 7. phone-16: the example lot's side card. Under 344px the "Buyer fee" box goes under the guide price (the price
  //    ran 39px underneath it at 320px); the facts rows keep a gap between the label and its answer, and an answer
  //    that wraps lines up on the right. (This page is re-drawn in the browser and its inline styles then have
  //    spaces, "justify-content: space-between", so the selectors match single words.)
  "/lot-14-32-lode-lane-solihull":
    "@media (max-width:343px){html.rs aside.ae-ns div[style*='space-between'][style*='flex-start']{flex-wrap:wrap}}" +
    "html.rs aside.ae-ns div[style*='grid']>div[style*='space-between']{gap:8px}" +
    "html.rs aside.ae-ns div[style*='grid']>div[style*='space-between']>b{text-align:right}",
};

// ---------- 8a. the search box hint on phones (phone-18) ----------
// "Try a town, a postcode, a street or a topic" needs 326px and the box has 212 to 322px on phones, so it was cut on
// every phone ("Try a town, a postcode, a"). Under 440px wide the hint reads "Town, postcode or topic" (190px). The
// words in the page source are left alone; the script only swaps one known hint for the other, when the width crosses
// 440px, when the page (or a bundler page's second copy) has loaded and at each click.
const PL_R4P_HINT_JS = '<script id="plr4p-hint">(function(){try{var D=document,S="Town, postcode or topic",L="Try a town, a postcode, a street or a topic",' +
  'mq=window.matchMedia("(max-width:439px)");function f(){var q=D.getElementById("hx-search-q");if(!q)return;var p=q.getAttribute("placeholder");' +
  'if(mq.matches){if(p===L)q.setAttribute("placeholder",S)}else if(p===S)q.setAttribute("placeholder",L)}' +
  'D.addEventListener("DOMContentLoaded",f);addEventListener("load",f);D.addEventListener("click",f,true);' +
  'if(mq.addEventListener)mq.addEventListener("change",f);else if(mq.addListener)mq.addListener(f);f()}catch(e){}})();</script>';
function plR4pHint(html) {
  if (html.indexOf('id="hx-search-q"') < 0 && html.indexOf('id=\\"hx-search-q\\"') < 0) return html;
  if (html.indexOf("plr4p-hint") >= 0) return html;
  let done = false;
  // the second copy of a bundler page first (its script runs after the page has been re-drawn)
  let out = plR4pEach(html, (t, tpl) => {
    if (!tpl) return t;
    const b = t.lastIndexOf("<\\u002Fbody>");
    if (b < 0 || t.indexOf('id=\\"hx-search-q\\"') < 0) return t;
    return t.slice(0, b) + plR4pTpl(PL_R4P_HINT_JS) + t.slice(b);
  });
  const b = out.lastIndexOf("</body>");
  if (b >= 0 && out.indexOf('id="hx-search-q"') >= 0) { out = out.slice(0, b) + PL_R4P_HINT_JS + out.slice(b); done = true; }
  return done ? out : html;
}

// ---------- 8b. /instruct: the chosen answer was cut off at 320px (phone-18) ----------
// "No, please arrange a valuation" needs 220px and the box has 212px less its arrow: "No, please arrange a valua".
function plR4pInstruct(path, html) {
  if (path !== "/instruct") return html;
  return html.split("<option>No, please arrange a valuation</option>").join("<option>No, please arrange one</option>");
}

// ---------- 14. left over from round 3 ("left-faq-twice"): /property-auction-stoke-on-trent ----------
// The page had two question blocks 300px apart: "Questions" (four, the ones in the page's FAQ data) and "Questions
// people ask" (four different ones, a plain list). Nothing is thrown away: the second four join the first block, under
// the one "Questions" heading and in its look, the second heading goes, and the page's FAQ data (JSON-LD) lists all
// eight, so it still says exactly what the page shows. All or nothing: if the page is not built as expected, or the
// FAQ data cannot be read, the page is left as it was.
function plR4pPlain(s) {
  const t = s.replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&pound;/g, "\u00a3").replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  return /&[a-z#0-9]+;/i.test(t) ? null : t;
}
function plR4pFaq(path, html) {
  if (path !== "/property-auction-stoke-on-trent") return html;
  const H2 = '<h2 id="u7">Questions</h2>';
  const m = /(?:<!--gr-->)?<section class="gq" id="gr-qa"[^>]*><h2 id="gr-qa-h">Questions people ask<\/h2>([\s\S]*?)<\/section>(?:<!--\/gr-->)?/.exec(html);
  if (!m || html.indexOf('id="gr-qa"') !== html.lastIndexOf('id="gr-qa"')) return html;
  // the second block must be nothing but question and answer pairs
  const pairs = [], re = /<h3>([\s\S]*?)<\/h3><p>([\s\S]*?)<\/p>/g;
  let q, used = 0;
  while ((q = re.exec(m[1]))) { pairs.push([q[1], q[2]]); used += q[0].length; }
  if (!pairs.length || used !== m[1].length) return html;
  // the first block: its heading, then only question boxes, up to the next heading
  const a = html.indexOf(H2);
  if (a < 0 || a !== html.lastIndexOf(H2) || a > m.index) return html;
  const z = html.indexOf("<h2 ", a + H2.length);
  if (z < 0 || z > m.index) return html;
  const block = html.slice(a + H2.length, z);
  if (!/^\s*(?:<div class="bj-q"><h3>(?:(?!<div|<h3)[\s\S])*?<\/h3><p>(?:(?!<div|<h3)[\s\S])*?<\/p><\/div>\s*)+$/.test(block)) return html;
  const add = pairs.filter((x) => block.indexOf("<h3>" + x[0] + "</h3>") < 0);
  // the FAQ data: one JSON-LD script with a FAQPage that lists the first block's questions
  const ld = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  let s, hit = null;
  while ((s = ld.exec(html))) { if (s[1].indexOf('"FAQPage"') >= 0) { if (hit) return html; hit = s; } }
  if (!hit || hit.index > a) return html;
  let data;
  try { data = JSON.parse(hit[1]); } catch (e) { return html; }
  const nodes = Array.isArray(data) ? data : data && Array.isArray(data["@graph"]) ? data["@graph"] : [data];
  const faq = nodes.filter((n) => n && n["@type"] === "FAQPage");
  if (faq.length !== 1 || !Array.isArray(faq[0].mainEntity)) return html;
  for (const x of add) {
    const name = plR4pPlain(x[0]), text = plR4pPlain(x[1]);
    if (!name || !text) return html;
    if (faq[0].mainEntity.some((e) => e && e.name === name)) continue;
    faq[0].mainEntity.push({ "@type": "Question", name: name, acceptedAnswer: { "@type": "Answer", text: text } });
  }
  const json = JSON.stringify(data).split("</").join("<\\/");
  // put it together, from the end of the page backwards so the positions stay right
  let out = html.slice(0, m.index) + html.slice(m.index + m[0].length);
  out = out.slice(0, z) + add.map((x) => '<div class="bj-q"><h3>' + x[0] + "</h3><p>" + x[1] + "</p></div>\n").join("") + out.slice(z);
  const j = hit.index + hit[0].indexOf(">") + 1;
  return out.slice(0, j) + json + out.slice(j + hit[1].length);
}

// ---------- 15. left over from round 3 ("left-sold-headings"): seven town pages ----------
// The sold-homes strip on these pages was headed "Recently sold in Stoke-on-Trent" (homes in Longton and Fenton), on
// pages about another town 4 to 40 miles away. It now carries the heading the strip has on the pages that are not
// about one town (/about, the calculators): "Recently sold", "Homes that have sold across Staffordshire and the
// Midlands." The Stoke-on-Trent pages keep the Stoke heading; the homes shown are not changed. (The same strip on the
// /house-prices/ town reports is drawn by the Reports Worker and is not touched here.)
const PL_R4P_SOLD_PAGES = ["/estate-agents-newcastle-under-lyme", "/property-auction-newcastle-under-lyme", "/property-auction-burton-upon-trent",
  "/property-auction-cannock", "/property-auction-lichfield", "/property-auction-stafford", "/property-auction-tamworth"];
function plR4pSold(path, html) {
  if (PL_R4P_SOLD_PAGES.indexOf(path) < 0) return html;
  // the line under the heading is matched both as the Facts-fix block words it ("Homes that have sold in ...") and as
  // the inner block writes it ("Homes sold in ..."), so the step does not depend on which of the two blocks runs first
  const re = /<div class="px-head"><div><h2>Recently sold in Stoke-on-Trent<\/h2><p>Homes (?:that have )?sold in Longton and Fenton\.<\/p><\/div>/g;
  const to = '<div class="px-head"><div><h2>Recently sold</h2><p>Homes that have sold across Staffordshire and the Midlands.</p></div>';
  const m = re.exec(html);
  if (!m || re.exec(html)) return html; // not there, or there more than once
  const i = m.index, from = m[0];
  // only inside the sold strip
  const sec = html.lastIndexOf("<section", i);
  if (sec < 0 || html.slice(sec, sec + 40).indexOf('class="px-sold') < 0) return html;
  return html.slice(0, i) + to + html.slice(i + from.length);
}

function plR4pTpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }

// Runs fn(text, inTemplate) on page markup: everything outside <script> and <style>, plus the inside of a bundler
// page's JSON template (inTemplate = true). Other scripts and styles are passed through unchanged.
function plR4pEach(html, fn) {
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

PL_PARTS.push(function plR4pRun(path, html) {
  try {
    if (typeof html !== "string" || html.indexOf("</head>") < 0) return html;
    if (html.indexOf('id="plr4p-css"') >= 0) return html; // already done
    let out = html;
    const step = (fn) => { try { const o = fn(out); if (typeof o === "string" && o.length > out.length / 2) out = o; } catch (e) { /* this step leaves the page as it was */ } };
    const p = typeof path === "string" ? path : "";
    step((h) => plR4pHint(h));
    step((h) => plR4pInstruct(p, h));
    step((h) => plR4pFaq(p, h));
    step((h) => plR4pSold(p, h));
    const own = Object.prototype.hasOwnProperty.call(PL_R4P_PAGE_CSS, p) ? PL_R4P_PAGE_CSS[p] : "";
    const guide = p.indexOf("/guides/") === 0 && p.length > 8 ? PL_R4P_GUIDE_CSS : "";
    const css = '<style id="plr4p-css">' + PL_R4P_CSS + own + guide + (plR4pIs404(out) ? PL_R4P_CSS404 : "") + "</style>";
    // bundler pages carry a second copy of the page (head included) in their JSON template: the style goes in both
    let headDone = false, tplDone = false;
    const done = plR4pEach(out, (t, tpl) => {
      if (tpl && !tplDone) {
        const h = t.indexOf("<\\u002Fhead>");
        if (h >= 0) { tplDone = true; return t.slice(0, h) + plR4pTpl(css) + t.slice(h); }
      } else if (!tpl && !headDone) {
        const h = t.indexOf("</head>");
        if (h >= 0) { headDone = true; return t.slice(0, h) + css + t.slice(h); }
      }
      return t;
    });
    return headDone ? done : html;
  } catch (e) { return html; }
});
