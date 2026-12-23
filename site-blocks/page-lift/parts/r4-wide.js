// ---- Page lift, part "r4-wide" (plR4w / PL_R4W_): round 4 tablet, laptop, wide-screen, print and Safari repairs (23 Dec 2026) ----
// From the 23 Dec search (findings wide-N in all-verified.json). One <style id="plr4w-css"> in the head of every
// main-site page (both copies on bundler pages) and one small script before </body>. The other Workers that borrow the
// main site's head (reports, auction platform, news, accounts, local data) get the style too; the Reports Worker also
// borrows the end of the page, so it gets the script. Nothing here changes a page outside the cases listed.
//  wide-1   /fees, 641 to 900px: the four fee cards stack full width (the "Auction sellers" card was a 142px strip).
//  wide-5   /contact, 701 to 1263px: the details and the form keep 32px from the screen edges (they touched them, and
//           the page slid sideways by 8px up to 1000px). From 1264px up nothing changes.
//  wide-16  /contact on windows under 1100px tall: the left column scrolls with the page instead of sticking with its
//           lower rows out of reach.
//  wide-6   Guides, 981 to 1119px: the comparison tables (five guides) get tighter cell padding so they fit the
//           narrow article column instead of sliding under the side column; one that still does not fit (one guide,
//           below 1024px) scrolls inside its own box.
//  wide-7   Header, 1261 to 1379px: "Free valuation" stays on one line, the menu words close up a little so there is
//           room before the search icon, and the three-column Auctions panel ends inside the window. On Windows the
//           page is about 17px narrower than the window (scroll bar), which is why the band runs to 1379px.
//  wide-8   Header menus, 1261px and wider: an invisible bridge over the 14px gap between a menu word and its open
//           panel, so a slow pointer does not lose the menu. It only exists while that panel is open.
//  wide-14  Print: the header prints once (logo only) instead of on every sheet over the text, "Skip to content" and
//           the chat button are not printed, fold-out sections are opened for printing and closed again afterwards,
//           and the hero title prints dark instead of pale grey. Print rules only: nothing on screen changes.
//           Repair of 23 Dec (checker): printing no longer sends the town pages' "Local data opened" statistics
//           (12 false events a print) and no longer removes the phone "Show all N local facts" button.
//  wide-18  Safari (not run here): hides the play button Safari can draw over the home page video in Low Power Mode.
//  wide-19  Safari (not run here): switches off automatic text enlarging on the five pages that missed it.
//  wide-11  Sharper photos on tablets and very wide screens: the home page news cards and the /guides/ "Where to
//           start" cards tell the browser their real drawn size, so it picks a large enough file.
// UNDO: delete this file (nothing else refers to it).
// The comparison tables in guides (class plr3-cards, set by the r3-fixes part). The :not(#…) lifts the cell rule above
// the site's "main table th, td{padding:15px 20px!important}".
const PL_R4W_T = "html body:not(#plr4wa) .layout article table.plr3-cards";
const PL_R4W_CSS =
  // wide-1: the page's own reset for these cards stops at 640px while the grid stays one column up to 900px
  "@media (max-width:900px){html body .ae-page .amf-feegrid>div{grid-column:auto!important}}" +
  // wide-5: side padding that fades out as the 1200px column gains its own margins (0 from 1264px up)
  "@media (min-width:701px){html body .aec-w.aec-two,html body .aec-w.aec-faq{padding-left:clamp(0px,calc(632px - 50vw),32px);padding-right:clamp(0px,calc(632px - 50vw),32px)}}" +
  // wide-16
  "@media (min-width:1001px) and (max-height:1100px){html body .aec-left{position:static}}" +
  "@media (min-width:1001px) and (max-width:1263px) and (max-height:1180px){html body .aec-left{position:static}}" +
  // wide-6
  "@media (min-width:981px) and (max-width:1119px){" +
    PL_R4W_T + "{display:block;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch}" +
    PL_R4W_T + " th," + PL_R4W_T + " td{padding-left:10px!important;padding-right:10px!important}" +
    PL_R4W_T + " th:first-child," + PL_R4W_T + " td:first-child{padding-left:14px!important}" +
    PL_R4W_T + " th:last-child," + PL_R4W_T + " td:last-child{padding-right:14px!important}" +
  "}" +
  // wide-7 (the nav rule out-ranks the older "header nav{gap:10px/18px!important}" rule on purpose)
  "@media (min-width:1261px) and (max-width:1379px){" +
    "html.rs .hx-hdr .hx-val{white-space:nowrap}" +
    "html.rs .nv .nv-p.three{width:min(1100px,calc(100vw - 230px))}" +
    "html body header#hx-hdr nav.hx-words:not(#ae-z):not(#ae-y){gap:clamp(2px,calc(2px + (100vw - 1261px)*.135),18px)!important;margin-left:clamp(28px,calc(28px + (100vw - 1261px)*.236),56px)}" +
  "}" +
  // wide-8
  "@media (min-width:1261px){html.rs .nv-p::before{content:\"\";position:absolute;left:0;right:0;top:-15px;height:15px}}" +
  // wide-18 (two rules, so a browser that does not know one selector still keeps the other)
  "video.hx-hero-vid::-webkit-media-controls-start-playback-button{display:none!important;-webkit-appearance:none}" +
  "video.hx-hero-vid::-webkit-media-controls{display:none!important}" +
  // wide-19
  "html{-webkit-text-size-adjust:100%;text-size-adjust:100%}" +
  // wide-14: print only
  "@media print{" +
    "html body header#hx-hdr{position:absolute!important}" +
    "html body #hx-hdr .hx-tools,html body #hx-hdr .hx-words,html body #hx-panel,html body a.po2-skip,html body elevenlabs-convai{display:none!important}" +
    "html body .px-hero,html body .px-hero .px-hero-in{background:none!important}" +
    "html body .px-hero,html body .px-hero *{color:#1E2328!important}" +
    "html body details>summary{break-after:avoid}" +
    // town pages loaded on a phone: the local facts list is cut short on screen ("Show all N local facts"). Its
    // fold-outs are opened for printing, so the whole list is printed (the screen keeps its short list and button)
    "html body .en-folds.cleg-clamp{max-height:none!important;overflow:visible!important}" +
    "html body .en-folds.cleg-clamp::after,html body .en-folds.cleg-clamp+button.cleg-more{display:none!important}" +
  "}" +
  // wide paper (landscape): the hero photo would sit behind the now dark text, so it is left out there
  "@media print and (min-width:901px){html body .px-hero>img,html body .px-hero::after{display:none!important}html body .px-hero .px-hero-in{min-height:0!important}}";

const PL_R4W_STYLE = '<style id="plr4w-css">' + PL_R4W_CSS + "</style>";

// wide-14: fold-out sections (details) are opened just before the page is printed and closed again afterwards. The
// header and phone menus, calculator settings ("Change the exact figures") and "Show N more" list ends stay as they are.
// Opening a fold-out from a script fires its "toggle" event just as a visitor's click does. Town pages count that
// event ("Local data opened", one per fold-out) and, on phones, use it to take away the "Show all N local facts"
// button for good. Neither should happen because of printing, so the toggle events of the fold-outs this script opened
// (list s) are stopped at the document before they reach the fold-out or the boxes around it. Listeners on the
// document itself (the site's scroll-in reveal) still run. The list is emptied 300ms after printing ends, so a
// visitor's own clicks are counted as before.
const PL_R4W_JS = '<script id="plr4w-js">(function(){if(window.__plR4wP)return;window.__plR4wP=1;var o=[],s=[],t=0;' +
  'function a(){try{clearTimeout(t);var d=document.querySelectorAll("details:not([open])"),i,e;for(i=0;i<d.length;i++){e=d[i];if(e.closest("header,nav,footer,form,#hx-panel,.gc-fine,.ae-more"))continue;if(s.indexOf(e)<0)s.push(e);e.open=true;o.push(e)}}catch(x){}}' +
  'function z(){var i;for(i=0;i<o.length;i++){try{o[i].open=false}catch(x){}}o=[];clearTimeout(t);t=setTimeout(function(){s=[]},300)}' +
  'document.addEventListener("toggle",function(e){if(s.indexOf(e.target)>=0)e.stopPropagation()},true);' +
  'window.addEventListener("beforeprint",a);window.addEventListener("afterprint",z)})();</script>';

// wide-11. The photo size hint the site's own code writes on the home news cards and the /guides/ hub cards. It is only
// right on phones: on tablets the photo is drawn almost full width, and on very wide screens wider than 400px.
const PL_R4W_SZ_OLD = "(max-width:700px) 100vw, 400px";
// /guides/ "Where to start" cards (in the page source, files of 480, 800 and 1200px): 95% of the screen from 701 to 980px.
const PL_R4W_SZ_HUB = "(max-width:700px) 100vw, (max-width:980px) 95vw, 300px";
// Home news cards (built in the browser from the news feed, files of 480 and 800px): this script waits for them,
// corrects the hint (92% of the screen from 701 to 900px, 31% above 1500px; phones and 901 to 1500px keep today's
// hint) and, at those two ranges only, adds a 1200px file for the browser to choose. Phones and ordinary laptops
// load exactly the file they load today. It only touches a photo that still carries the old hint, so it stops by
// itself if the site's own code is ever corrected.
const PL_R4W_HOME_JS = '<script id="plr4w-ph">(function(){if(window.__plR4wS)return;window.__plR4wS=1;' +
  'var O="' + PL_R4W_SZ_OLD + '",N="(max-width:700px) 100vw, (max-width:900px) 92vw, (max-width:1500px) 400px, 31vw";' +
  'function f(m){try{if(m.getAttribute("sizes")!==O)return;var s=m.getAttribute("src")||"",t=m.getAttribute("srcset")||"",' +
  'x=/^(https:\\/\\/images\\.unsplash\\.com\\/[^ ,]*[?&]w=)800$/.exec(s);' +
  'if(x&&/ 800w\\s*$/.test(t)&&t.indexOf(" 1200w")<0&&window.matchMedia&&window.matchMedia("(min-width:701px) and (max-width:900px),(min-width:1501px)").matches)m.setAttribute("srcset",t+", "+x[1]+"1200 1200w");' +
  'm.setAttribute("sizes",N)}catch(e){}}' +
  'function g(){var l=document.querySelectorAll("#egh-row img.hx-nph"),i;for(i=0;i<l.length;i++)f(l[i])}' +
  'g();var r=document.getElementById("egh-row");if(r&&window.MutationObserver)new MutationObserver(g).observe(r,{childList:true,subtree:true})})();</script>';
function plR4wTpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }

// Runs fn(text, inTemplate) on page markup: everything outside <script> and <style>, plus the inside of a bundler
// page's JSON template (inTemplate = true). Other scripts and styles are passed through unchanged.
function plR4wEach(html, fn) {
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

PL_PARTS.push(function plR4wRun(path, html) {
  try {
    if (typeof html !== "string" || html.indexOf("</head>") < 0) return html;
    if (html.indexOf('id="plr4w-css"') >= 0) return html; // already done
    // the style goes in the head of the page, and in the head of the second copy that bundler pages carry
    let headDone = false, tplDone = false;
    const out = plR4wEach(html, (t, tpl) => {
      if (tpl && !tplDone) {
        const h = t.indexOf("<\\u002Fhead>");
        if (h >= 0) { tplDone = true; return t.slice(0, h) + plR4wTpl(PL_R4W_STYLE) + t.slice(h); }
      } else if (!tpl && !headDone) {
        const h = t.indexOf("</head>");
        if (h >= 0) { headDone = true; return t.slice(0, h) + PL_R4W_STYLE + t.slice(h); }
      }
      return t;
    });
    if (!headDone) return html;
    // the script goes before the end of the page as it is first sent (its listeners sit on the window, so on bundler
    // pages they are still there after the page has been rebuilt in the browser)
    let res = out;
    const b = res.lastIndexOf("</body>");
    if (b >= 0 && res.indexOf('id="plr4w-js"') < 0) {
      const home = path === "/" && res.indexOf('id="egh-row"') >= 0 ? PL_R4W_HOME_JS : "";
      res = res.slice(0, b) + PL_R4W_JS + home + res.slice(b);
    }
    // wide-11, /guides/ only: the four "Where to start" photos get the corrected size hint
    if (path === "/guides/" || path === "/guides") {
      res = res.replace(/<img class="hb-ph"[^>]*>/g, (tag) => tag.split('sizes="' + PL_R4W_SZ_OLD + '"').join('sizes="' + PL_R4W_SZ_HUB + '"'));
    }
    return res;
  } catch (e) { return html; }
});
