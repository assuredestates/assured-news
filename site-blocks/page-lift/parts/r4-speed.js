// ---- Page lift, part "r4-speed" (plR4s / PL_R4S_): round 4 speed repairs (23 Dec 2026) ----
// Nothing here changes what a visitor sees: the same photos, the same words, the same layout. Only what the browser
// fetches, and when, changes. Three steps, each with its own switch in PL_R4S_ON (set one to false to turn it off):
//   tk    (speed-8)  home page: the eight photos of the "A tricky sale?" card are not fetched while the card is hidden
//   crop  (speed-10) four tall town photos are asked for as the slice the page shows, not as the whole tall picture
//   media (speed-11) the older picture script /ae-media.js: no hidden photo downloads, far fewer passes over the page,
//                    and its first line no longer labels the photos (needs PL_TEXT in src/block.js)
// Measured and left out because they gave no measurable gain (see the round 4 report): a preload tag for the home
// page's poster picture (speed-7) and preload tags for the two web fonts (speed-19).
// Every step runs twice without a second change, never throws (a failing step leaves the page as it was), and works
// in both forms the site answers in (shared styles and scripts as files, or pasted into the page).
// UNDO: delete this file (PL_TEXT in block.js is then simply empty and every file goes out as it was).
// NAMES: parts/r4-search.js also uses the prefix PL_R4S_ / plR4S and the element id "plr4s". No name is shared today
// (this file: PL_R4S_ON, PL_R4S_TK, PL_R4S_TALL, PL_R4S_TALL_RE, PL_R4S_K_CARD, PL_R4S_MEDIA, plR4s..., id "plr4s-tk").
// All parts are pasted into one file, so a constant declared twice would stop the whole Worker from loading: check
// both files before adding a name to either.
const PL_R4S_ON = { tk: true, crop: true, media: true };

// speed-8: the "A tricky sale?" list on the home page. The shared script fetches eight photos for the photo card as
// soon as the page opens, also when the card is hidden (screens up to 900px wide). This small script runs before the
// shared one: when the card is hidden it takes the card's class away for a moment, so the shared block finds no card
// and stops before fetching. The class goes back when the page has been read, the first row is marked as before, and
// the rows keep their highlight on hover and focus. If the window is later made wide enough to show the card, the
// card shows the highlighted row at once and follows the rows again, fetching a photo only when its row is shown.
const PL_R4S_TK = '<script id="plr4s-tk">(function(){try{var s=document.querySelector(".tk2"),c=s&&s.querySelector(".tk-card");' +
  'if(!c||getComputedStyle(c).display!=="none")return;c.style.display="none";c.classList.remove("tk-card");' +
  'var ls=s.querySelectorAll("li a");' +
  'function go(l){try{[].forEach.call(ls,function(x){x.classList.toggle("on",x===l)});' +
  'if(getComputedStyle(c).display==="none"||!l.dataset.img||c.getAttribute("href")===l.getAttribute("href"))return;' +
  'var im=c.querySelector("img"),k=l.querySelector(".tk-n"),a=c.querySelector("small"),b=c.querySelector("strong");if(!im||!k||!a||!b)return;' +
  'im.src="https://images.unsplash.com/photo-"+l.dataset.img+"?auto=format&fit=crop&w=720&h=480&q=70";' +
  'c.setAttribute("href",l.getAttribute("href"));a.textContent=k.textContent;b.textContent=l.dataset.t||""}catch(e){}}' +
  'document.addEventListener("DOMContentLoaded",function(){c.classList.add("tk-card");c.style.display="";' +
  'if(ls[0]&&!s.querySelector("li a.on"))ls[0].classList.add("on");' +
  '[].forEach.call(ls,function(l){l.addEventListener("mouseenter",function(){go(l)});l.addEventListener("focus",function(){go(l)})});' +
  'window.addEventListener("resize",function(){var l=s.querySelector("li a.on");if(l)go(l)})})' +
  '}catch(e){}})();</script>';

function plR4sHome(html) {
  let out = html;
  if (PL_R4S_ON.tk && out.indexOf('id="plr4s-tk"') < 0) {
    const a = out.indexOf('<section class="hx-tricky tk2"'), b = a < 0 ? -1 : out.indexOf("</section>", a);
    // straight after the section: the shared script that builds the photo card comes later in the page (as a file, or
    // pasted into the page when the site answers in its "fat" form), so this one always runs first
    if (b > 0 && out.slice(a, b).indexOf("<section", 1) < 0 && out.slice(a, b).indexOf('class="tk-card"') > 0) out = out.slice(0, b + 10) + PL_R4S_TK + out.slice(b + 10);
  }
  return out;
}

// speed-10: four town photos are tall pictures (Coventry, Walsall, Lichfield, Shrewsbury). The pages asked the photo
// host for them by width only, so the whole tall picture came down and most of it was cropped away on the page. The
// same photo is now asked for as the slice the page shows: the tag says where the page looks (object-position:50% N%)
// and the photo host cuts that slice (crop=focalpoint). The slice is always a little taller than the box it fills, so
// the visible part of the photo is exactly what it was (measured on every page that uses these photos, at 24 window
// sizes from 280 to 2560 px wide, 23 Dec 2026):
//   top photo of town, auction-town and calculator pages: box at most 16:9 (0.5625 tall) -> slice 0.58 tall
//   top photo of guides: box up to 0.786 tall on the narrowest phones (it is never under 220 px high) -> slice 0.80
//   area cards (/areas, town pages, home page): box 4:3 (0.75) -> slice 0.77
// Only tags that carry the position and one of the known "sizes" values are touched, a top photo only inside a page
// frame measured above, and its preload link gets the same addresses as the photo itself (or neither is touched).
// Not touched: /commercial (tall box) and the four older pages that are rebuilt in the browser.
// value: height / width of the photo as the host holds it
const PL_R4S_TALL = { "1597585444434": 1.5, "1653478344992": 4 / 3, "1775883513933": 4 / 3, "1790412573638": 1.5 };
const PL_R4S_TALL_RE = /<(img|link)\b[^>]{0,3000}images\.unsplash\.com\/photo-(1597585444434|1653478344992|1775883513933|1790412573638)-[^>]{0,3000}>/g;
const PL_R4S_K_CARD = 0.77;
function plR4sKind(tag) {
  if (/\b(?:image)?sizes="100vw"/.test(tag)) return "hero";
  if (/\bsizes="\(max-width: ?900px\) 46vw, (?:300px|22vw)"/.test(tag)) return "card";
  return "";
}
// how tall the slice of a top photo must be, from the page frame the photo sits in (0 = a frame not measured: leave it)
function plR4sHeroK(before) {
  const m = /<section class="px-hero((?: px-[a-z0-9-]+)*)">\s*$/.exec(before);
  if (!m) return 0;
  const c = " " + m[1].trim() + " ";
  if (c.indexOf(" px-k-gd ") >= 0) return 0.8;
  if (c.indexOf(" px-k-town ") >= 0 || c.indexOf(" px-k-auc ") >= 0 || c.indexOf(" px-k-calc ") >= 0) return 0.58;
  return 0;
}
function plR4sPos(tag) { const m = /\bstyle="[^"]*object-position:\s*50% (\d{1,3}(?:\.\d+)?)%/.exec(tag); const p = m ? +m[1] / 100 : -1; return p >= 0 && p <= 1 ? p : -1; }
function plR4sSlice(tag, id, k, p) {
  const h0 = PL_R4S_TALL[id];
  if (!h0 || !(k > 0) || k >= h0 || !(p >= 0 && p <= 1)) return tag;
  const f = ((p * (h0 - k) + k / 2) / h0).toFixed(4);
  return tag.replace(/\?w=(\d{2,4})(&(?:amp;)?)q=\d+&(?:amp;)?auto=format&(?:amp;)?fit=crop(?=[ "])/g, (u, w, amp) => u + amp + "h=" + Math.round(+w * k) + amp + "crop=focalpoint" + amp + "fp-x=0.5" + amp + "fp-y=" + f);
}
function plR4sCrop(html) {
  let hit = false;
  for (const id in PL_R4S_TALL) if (html.indexOf("images.unsplash.com/photo-" + id + "-") >= 0) { hit = true; break; }
  if (!hit || html.indexOf("__bundler/template") >= 0) return html;
  // first look: where each top photo is positioned and which frame it sits in (from its img tag), so that the
  // preload link in the head can follow it. Two top photos of the same picture that disagree: neither is touched.
  const hero = {};
  html.replace(PL_R4S_TALL_RE, (tag, el, id, at) => {
    if (el === "img" && plR4sKind(tag) === "hero") {
      const v = plR4sPos(tag) + "|" + plR4sHeroK(html.slice(Math.max(0, at - 160), at));
      hero[id] = id in hero && hero[id] !== v ? "-1|0" : v;
    }
    return tag;
  });
  return html.replace(PL_R4S_TALL_RE, (tag, el, id) => {
    if (tag.indexOf("crop=focalpoint") >= 0 || /[?&;]h=\d/.test(tag)) return tag; // already a slice
    const kind = plR4sKind(tag);
    if (kind === "hero") {
      if (!(id in hero)) return tag;
      const v = hero[id].split("|"), p = +v[0], k = +v[1];
      return p >= 0 && k > 0 ? plR4sSlice(tag, id, k, p) : tag;
    }
    if (kind === "card" && el === "img") return plR4sSlice(tag, id, PL_R4S_K_CARD, plR4sPos(tag));
    return tag;
  });
}

// speed-11: the older picture script (/ae-media.js, loaded by every page; it belongs to the base site, no block serves
// it). Three exact swaps in its text, made as the file goes out (see PL_TEXT in block.js). Each swap is made only
// while the script still holds the old words exactly once, so a newer script from the site is never overwritten:
//  a. its first line called the photos "AI illustrations", which the house rules do not allow in public text;
//  b. the top photo it adds under a page's heading was always fetched at once, also where newer styling hides it
//     (/estate-agency, /estate-agents-stoke-on-trent, /auctions) or where it sits far down the page (the seven guide
//     hubs, e.g. /guides/selling). It is now fetched at once only when it is on show within 1.2 screens of the top,
//     and otherwise when the visitor comes near it (never, while it is hidden);
//  c. it went through the whole page every 150 ms for 15 seconds (101 times). For the first 6 seconds it still does
//     exactly that (41 times: while the page is being drawn nothing about its timing changes, and the photo boxes of
//     /sell and /probate-property-auction are filled right after those pages rebuild themselves, as before). Only
//     after that does it stop going round: from then on it goes through the page on a tick after the page has changed
//     (elements added or removed, text changed, class / style / hidden changed), plus two set times (9 and 15 s).
//     (Repair round, 23 Dec: the first version watched the page from the start. In the checker's runs the main
//     picture of /estate-agency then tended to appear about 0.2 s later, cause not found, so the watcher now starts
//     only after 6 seconds and the first 6 seconds run as they always did.)
// The script is cached for 10 minutes by browsers, so the change reaches everyone within 10 minutes of going live.
const PL_R4S_MEDIA = [
  ["/* Assured Estates site photos and videos. AI illustrations, not real listings. */", "/* Assured Estates site photos and videos. */"],
  ['\'" width="1280" height="720" loading="eager">\';', '\'" width="1280" height="720" loading="lazy">\';setTimeout(function(){try{var i=f.querySelector("img");if(i&&f.offsetParent&&f.getBoundingClientRect().top<(window.innerHeight||800)*1.2)i.loading="eager"}catch(e){}},0);'],
  ["var n=0,t=setInterval(function(){run();if(++n>100)clearInterval(t);},150);", 'var n=0,d=1,o=null,t=setInterval(function(){if(n===40){try{o=new MutationObserver(function(){d=1});o.observe(document,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:["class","style","hidden"]})}catch(e){o=null}}if(n<=40||!o||d||n===60||n===100){d=0;run()}if(++n>100){clearInterval(t);if(o)o.disconnect()}},150);'],
];
function plR4sMedia(text) {
  if (!PL_R4S_ON.media || typeof text !== "string" || text.indexOf("__aeMedia") < 0) return text;
  let out = text;
  for (const [a, b] of PL_R4S_MEDIA) { const i = out.indexOf(a); if (i >= 0 && out.indexOf(a, i + 1) < 0) out = out.slice(0, i) + b + out.slice(i + a.length); }
  return out;
}
if (typeof PL_TEXT === "object" && PL_TEXT) PL_TEXT["/ae-media.js"] = plR4sMedia;

PL_PARTS.push(function plR4sRun(path, html) {
  try {
    if (typeof html !== "string" || html.indexOf("</head>") < 0) return html;
    let out = html;
    const step = (fn) => { try { const o = fn(out); if (typeof o === "string" && o.length > out.length / 2) out = o; } catch (e) { /* this step leaves the page as it was */ } };
    if (path === "/") step(plR4sHome);
    if (PL_R4S_ON.crop) step(plR4sCrop);
    return out;
  } catch (e) { return html; }
});
