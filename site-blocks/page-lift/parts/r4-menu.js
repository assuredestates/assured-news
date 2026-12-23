// ---- Page lift, part "r4-menu" (plR4m / PL_R4M_): round 4 fixes to the shared header (23 Dec 2026) ----
// Header menus, phone menu, search overlay and skip links: keyboard and touch behaviour. Nothing here restyles the
// header. The site's own header script (the one that starts "if(window.__rs)return", inline on most pages and
// /_po2/b1sdwxs0.*.js on the rest) still opens and closes everything; this part only adds listeners on the document
// that put right what that script leaves behind. One <style id="plr4m-css"> goes in the head and one
// <script id="plr4m-js"> before </body>. The other Workers (reports, news, auction platform, accounts, listings) copy
// the head and the tail of a main-site page (/glossary or /register), so both reach their pages too.
//  1. wide-9, a11y-2  Computer menus: a menu that the Tab key opened closes when focus moves on (the last one, Contact,
//               stayed open over the page), and Escape inside an open menu closes it and puts focus on its menu word.
//  2. wide-10   Large touch screens (1261px and wider): the first tap on a menu word opens its menu, the second tap
//               follows the link, a tap elsewhere closes it. Mouse and keyboard are left alone.
//  3. a11y-5    While the search or the phone menu is open the Tab key stays inside it (it used to wander into the
//               covered page). Escape puts focus back on the Menu or Search button. The search filter buttons say
//               which one is chosen (aria-pressed). When the round wraps, the item that takes focus is brought into
//               view by scrolling the menu (#hx-panel) or the search results (.hx-search-in) only, to the middle as
//               the browser does for the Tab key (show()); the page behind is never scrolled.
//  4. phone-8   Screens 340px wide or less: the page behind the open phone menu no longer scrolls.
//  5. phone-9   The five older pages that redraw themselves (/fees, /sell, /probate-property-auction,
//               /property-auction-solihull, /lot-14-32-lode-lane-solihull): the page behind the open search is locked
//               like everywhere else. Cause: the header script keeps the first <html> element, which those pages
//               replace, so its "hx-searching" class never reached the page. The class is now kept in step with the
//               search (and "hx-open" with the phone menu) on the live <html> element.
//  6. phone-10  The chat button and its label are hidden while the phone menu or the search is open and come back
//               when it closes (the same rule the old menu had).
//  7. gaps-9    Back to a page that was left through the phone menu (browser back cache): the menu is closed.
//  8. a11y-3, links-3  "Skip to content" on pages of the other Workers: when the link's target is missing, the page's
//               <main> gets it (id and tabindex="-1").
//  9. a11y-4    The five older pages had no skip link and no marked main area: both are added, in both copies of
//               the page (plain HTML and the JSON template it redraws from).
// 10. journeys-18  Every WhatsApp link opens the same way: in the same tab, which is what most of them did already
//               (on 30 pages at phone width 110 of the 140 a visitor can reach; the form buttons were the exception).
//               To make them all open a new tab instead, set PL_R4M_WA_NEW_TAB to true.
// Bundler pages: the script listens on document and window only, so it keeps working after the page swaps its
// <html> element. Running the part twice changes nothing. UNDO: delete this file (nothing else refers to it).
const PL_R4M_WA_NEW_TAB = false;
const PL_R4M_OLD_PAGES = ["/fees", "/sell", "/probate-property-auction", "/property-auction-solihull", "/lot-14-32-lode-lane-solihull"];
const PL_R4M_CHAT = ["elevenlabs-convai", ".ae-chat-ph", ".ae-chat-tip", ".ae-chat-fail"];
const PL_R4M_CSS = '<style id="plr4m-css">' +
  // 1. a menu closed with Escape stays closed while focus is still on its menu word
  "html.rs .nv-i.plr4m-esc .nv-p{display:none!important}" +
  // 2. a menu opened by a tap: the same four rules the site has for its own "on" class (the site script takes "on"
  //    off again when the browser reports the pointer gone, which on a touch screen can be straight after the tap)
  "html.rs .nv-i.plr4m-tap .nv-p{display:grid;opacity:1;transform:none}" +
  "html.rs .nv-i.plr4m-tap .nv-h::after{transform:scaleX(1)}" +
  "html.rs .nv-i.plr4m-tap .nv-h i{transform:translateY(1px) rotate(225deg)}" +
  "html.rs .nv-i.plr4m-tap a.nv-h{text-decoration:none!important}" +
  // 4. small phones: a page rule (html,body{overflow-x:clip} at 340px and less) stopped the menu's own lock reaching the screen
  "@media (max-width:340px){html.rs.hx-open{overflow:hidden}}" +
  // 4, 5. a swipe past the end of the menu or of the search results does not move the page behind
  "html.rs .hx-panel,html.rs .hx-search-in{overscroll-behavior:contain}" +
  // 6. the chat button sits out while the phone menu or the search covers the page
  PL_R4M_CHAT.map((s) => "html.hx-open " + s + ",html.hx-searching " + s).join(",") + "{visibility:hidden!important}" +
  "</style>";
// The script. Plain ES5, no "</" inside it, listeners on document and window only.
const PL_R4M_JS = '<script id="plr4m-js">' + `(function(){
var W=window,D=document;
if(W.__plR4m)return;
W.__plR4m=1;
var NI="#hx-hdr .nv-i",WA=${PL_R4M_WA_NEW_TAB ? 1 : 0},tap=null,tt=0,
FOC='a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),summary,[tabindex]:not([tabindex="-1"])';
function g(i){return D.getElementById(i)}
function all(s,r){return [].slice.call((r||D).querySelectorAll(s))}
function up(t,s){return t&&t.closest?t.closest(s):null}
function vis(x){return !!x&&!!x.getClientRects().length&&getComputedStyle(x).visibility!=="hidden"}
function lost(a,box){return !a||a===D.body||a===D.documentElement||box.contains(a)||!vis(a)}
function go(x){try{x.focus({preventScroll:true})}catch(e){}}
function show(x){
var e=up(x,"#hx-panel,#hx-search .hx-search-in"),r,q,a,b;
if(!e)return;
r=x.getBoundingClientRect();q=e.getBoundingClientRect();
a=Math.max(q.top,0);b=Math.min(q.bottom,W.innerHeight);
if(r.top<a||r.bottom>b)e.scrollTop+=(r.top+r.bottom-a-b)/2;
}
function skip(){
var a=D.querySelector("a.po2-skip"),h=a&&a.getAttribute("href"),m;
if(!h||h.charAt(0)!=="#"||h.length<2||g(h.slice(1)))return;
m=D.querySelector("main,[role=main]");
if(!m)return;
if(m.id)a.setAttribute("href","#"+m.id);else m.id=h.slice(1);
if(!m.hasAttribute("tabindex"))m.setAttribute("tabindex","-1");
}
function press(){
all("#hx-search .hx-search-tabs button").forEach(function(b){
var v=b.classList.contains("on")?"true":"false";
if(b.getAttribute("aria-pressed")!==v)b.setAttribute("aria-pressed",v);
});
}
function sync(){
var c=D.documentElement.classList,p=g("hx-panel"),s=g("hx-search");
if(p&&c.contains("hx-open")===p.hidden)c.toggle("hx-open",!p.hidden);
if(!s)return;
if(c.contains("hx-searching")===s.hidden)c.toggle("hx-searching",!s.hidden);
if(s.hidden)return;
if(!s.__plR4m&&W.MutationObserver){
s.__plR4m=1;
new MutationObserver(press).observe(s,{subtree:true,childList:true,attributes:true,attributeFilter:["class"]});
}
press();
}
function loop(){
var s=g("hx-search"),p=g("hx-panel"),h=g("hx-hdr");
if(s&&!s.hidden&&vis(s))return all(FOC,s).filter(vis);
if(p&&!p.hidden&&vis(p))return (h?all(FOC,h):[]).concat(all(FOC,p)).filter(vis);
return null;
}
function untap(keep){
all(NI+".plr4m-tap").forEach(function(x){if(x!==keep)x.classList.remove("plr4m-tap")});
}
function esc(it,a){
var h=it.querySelector(".nv-h");
it.classList.add("plr4m-esc");
if(h&&a!==h)go(h);
it.classList.remove("on");
}
D.addEventListener("focusin",function(e){
var it=up(e.target,NI),from=e.relatedTarget;
untap(it);
all(NI+".on,"+NI+".plr4m-esc").forEach(function(x){
if(x!==it){x.classList.remove("on");x.classList.remove("plr4m-esc")}
else if(!(from&&x.contains(from)))x.classList.remove("plr4m-esc");
});
});
D.addEventListener("focusout",function(e){
var it=up(e.target,NI);
if(it&&!e.relatedTarget)it.classList.remove("on");
});
D.addEventListener("mouseover",function(e){
var it=up(e.target,NI);
if(!it)return;
it.classList.remove("plr4m-esc");
if(Date.now()-tt>800)untap(it);
});
D.addEventListener("keydown",function(e){
var a=D.activeElement,f,i,z,it,p,s,po,so;
tap=null;
if(e.key==="Tab"){
if(e.altKey||e.ctrlKey||e.metaKey)return;
f=loop();
if(!f||!f.length)return;
i=f.indexOf(a);z=f.length-1;
if(i<0||(e.shiftKey?i===0:i===z)){e.preventDefault();a=f[e.shiftKey?z:0];go(a);try{show(a)}catch(x){}}
}else if(e.key==="Escape"){
p=g("hx-panel");s=g("hx-search");po=p&&!p.hidden;so=s&&!s.hidden;
it=up(a,NI);
if(it)esc(it,a);
untap(null);
setTimeout(function(){
var b=D.activeElement,m=D.querySelector("#hx-hdr .hx-menu"),k=D.querySelector("#hx-hdr .hx-srch");
if(po&&p.hidden&&lost(b,p)&&vis(m))go(m);
else if(so&&s.hidden&&lost(b,s)&&vis(k))go(k);
sync();
},0);
}
},true);
D.addEventListener("pointerdown",function(e){
var it=up(e.target,NI),h,p;
tap=null;
untap(it);
if(e.pointerType!=="touch"&&e.pointerType!=="pen")return;
tt=Date.now();
if(!it){all(NI+".on").forEach(function(x){x.classList.remove("on")});return}
h=up(e.target,".nv-h");p=it.querySelector(".nv-p");
if(h&&p&&h.parentNode===it)tap={it:it,was:getComputedStyle(p).display!=="none"};
},true);
D.addEventListener("click",function(e){
var k=tap,h,a;
tap=null;
if(k&&!k.was){
h=up(e.target,".nv-h");
if(h&&h.parentNode===k.it){
e.preventDefault();
k.it.classList.remove("plr4m-esc");
k.it.classList.add("plr4m-tap");
untap(k.it);
}
}
a=up(e.target,'a[href^="https://wa.me/"]');
if(a){
if(WA){a.setAttribute("target","_blank");a.setAttribute("rel","noopener")}
else if(a.hasAttribute("target"))a.removeAttribute("target");
}
setTimeout(sync,0);
},true);
W.addEventListener("pageshow",function(e){
if(!e.persisted)return;
var p=g("hx-panel"),m=D.querySelector("#hx-hdr .hx-menu"),a=D.activeElement,it=up(a,NI);
if(p&&!p.hidden){
p.hidden=true;
if(m)m.setAttribute("aria-expanded","false");
if(lost(a,p)&&vis(m))go(m);
}
all(NI+".on").forEach(function(x){x.classList.remove("on")});
untap(null);
if(it)esc(it,a);
sync();
});
try{skip()}catch(e){}
if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",function(){try{skip()}catch(e){}});
})();`.replace(/\n\s*/g, "\n") + "</script>";

// Text for the JSON page template of bundler pages: quotes escaped, "</" written as "<\u002F" (as the other parts do).
function plR4mTpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }

// 9. The older pages: a skip link as the first thing in the body, and the content block marked as the main area.
// Each anchor text is on the page exactly once per copy (plain HTML before the template, escaped inside it); a copy
// that does not have both anchors exactly once is left alone, so a skip link never appears without its target.
const PL_R4M_SKIP = '<a class="po2-skip" href="#po2-main">Skip to content</a>';
const PL_R4M_MAIN = ' id="po2-main" role="main" tabindex="-1"';
// [anchor text, how far into it the new text goes, new text]
const PL_R4M_ANCHORS = [
  ['<body><header class="hx-hdr', 6, PL_R4M_SKIP],
  ['<div class="ae-page" style="position:relative;', 20, PL_R4M_MAIN],
];
const PL_R4M_ANCHORS_TPL = PL_R4M_ANCHORS.map(([a, n, t]) => [plR4mTpl(a), plR4mTpl(a.slice(0, n)).length, plR4mTpl(t)]);
// Returns the insertions [[position, text], ...] for one copy: from..to is the part of the page that holds it.
function plR4mOld(html, anchors, from, to) {
  const out = [];
  for (const [a, n, t] of anchors) {
    const i = html.indexOf(a, from);
    if (i < 0 || i >= to) return [];
    const j = html.indexOf(a, i + 1);
    if (j >= 0 && j < to) return [];
    out.push([i + n, t]);
  }
  return out;
}

PL_PARTS.push(function plR4mRun(path, html) {
  try {
    if (typeof html !== "string") return html;
    const h = html.indexOf("</head>"), b = html.lastIndexOf("</body>");
    if (h < 0 || b < h) return html;
    if (html.lastIndexOf('id="plr4m-css"', h) >= 0) return html; // already done
    if (html.indexOf('id="hx-hdr"', h) < 0) return html; // not a page with the shared header
    // every change is an insertion at a place found in the page as it came in; the page is put together once at the end
    const ins = [[h, PL_R4M_CSS], [b, PL_R4M_JS]];
    // bundler pages: the same style in the head of the JSON template (the script is not needed there: its listeners
    // are on document and window, which the redraw keeps)
    const t = html.indexOf('<script type="__bundler/template">', h);
    const te = t < 0 ? -1 : html.indexOf("</script>", t);
    if (t >= 0 && te > t) {
      const th = html.indexOf("<\\u002Fhead>", t);
      if (th >= 0 && th < te) ins.push([th, plR4mTpl(PL_R4M_CSS)]);
    }
    const p = typeof path === "string" && path.length > 1 ? path.replace(/\/+$/, "") : "/";
    if (PL_R4M_OLD_PAGES.indexOf(p) >= 0 && t >= 0 && te > t && html.indexOf("<main") < 0 && html.indexOf('class="po2-skip"') < 0 && html.indexOf('class=\\"po2-skip\\"') < 0) {
      for (const x of plR4mOld(html, PL_R4M_ANCHORS, h, t)) ins.push(x);
      for (const x of plR4mOld(html, PL_R4M_ANCHORS_TPL, t, te)) ins.push(x);
    }
    ins.sort((x, y) => x[0] - y[0]);
    const parts = [];
    let last = 0;
    for (const [at, text] of ins) { parts.push(html.slice(last, at), text); last = at; }
    parts.push(html.slice(last));
    return parts.join("");
  } catch (e) { return html; }
});
