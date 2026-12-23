// Chart lift part "engage" (23 Dec 2026, prefix clEg / CL_EG_, markers "cleg-"). From the 23 Dec "does the website
// look engaging" review (thread "Judge how engaging the website looks"); the owner said "ok" to the top five changes.
// Runs after the other parts (file name sorts last). What it does:
// 1. /fees: the 40-word headline (it filled a whole iPhone screen) becomes a short one with a one-line intro.
// 2. /auctions: the headline leads with what we do, not with the wait; the fee table (paragraphs inside narrow cells)
//    becomes four fee cards with the detail folded under "Good to know"; the optional extras sentence becomes a
//    price list; on phones the section bar is one swipe row in place of three wrapped rows.
// 3. Main-site town pages (/estate-agents-<town>) on phones only: questions become tap-to-open, the long related-links
//    lists and local-fact lists fold, guides become one swipe row. Every word stays in the page (for readers and Google).
// 4. Every page: where a page already has its own "Related pages" lists, the second site-wide link band under the
//    portal logos is not shown again; on phones the portal logos sit four to a row.
// 5. Wording: the selling guide said "Eight steps" above three, and its description said "agency at 1%".
// Contract: string work only, idempotent, never throws (each step returns its input on doubt). No new fonts or scripts
// from outside. UNDO: delete this file and rebuild.

const CL_EG_CSS = '<style id="cleg-css">' +
  // ---- /auctions fee cards and extras ----
  'html body .cleg-fees{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:18px 0 22px}' +
  'html body .cleg-fee{border:1px solid #D8DDE2;background:#fff;padding:20px 20px 14px;border-top:3px solid #2F6FA0}' +
  'html body .cleg-fee.cleg-buy{border-top-color:#C47A2A}' +
  'html body .cleg-fee .cleg-k{display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#56606A;font-weight:600}' +
  'html body div.cleg-fee strong.cleg-big:not(#x):not(#y){display:block;font-family:Fraunces,"Gilda Display",Georgia,serif!important;font-weight:500;font-size:38px;line-height:1.1;color:#1E2328;margin:8px 0 6px;letter-spacing:-.01em}' +
  'html body .cleg-fee p.cleg-what:not(#x){margin:0 0 10px!important;font-size:15px;line-height:1.45;color:#1E2328;font-weight:600}' +
  'html body .cleg-fee details{border-top:1px solid #E4E8EC;margin:0;padding:0}' +
  'html body .cleg-fee summary{cursor:pointer;list-style:none;padding:10px 0 2px;font-size:13.5px;font-weight:600;color:#2F4558;display:flex;justify-content:space-between;align-items:center}' +
  'html body .cleg-fee summary::-webkit-details-marker{display:none}' +
  'html body .cleg-fee summary::after{content:"+";font-size:18px;font-weight:400;line-height:1}' +
  'html body .cleg-fee details[open] summary::after{content:"\\2212"}' +
  'html body .cleg-fee details p:not(#x){margin:6px 0 6px!important;font-size:14px;line-height:1.5;color:#56606A}' +
  'html body ul.cleg-extras:not(#x){list-style:none;margin:10px 0 18px!important;padding:0!important;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}' +
  'html body ul.cleg-extras:not(#x)>li{margin:0!important;padding:12px 14px!important;background:#F6F8FA;border:1px solid #E4E8EC;font-size:14px;line-height:1.35;color:#1E2328;display:flex;flex-direction:column;gap:2px}' +
  'html body ul.cleg-extras:not(#x)>li::before,html body ul.cleg-extras:not(#x)>li::marker{content:none!important;display:none!important}' +
  'html body ul.cleg-extras b{font-size:19px;font-weight:700;font-variant-numeric:tabular-nums}' +
  'html body ul.cleg-extras b small{font-size:12.5px;font-weight:500;color:#56606A}' +
  '@media (max-width:700px){html body .cleg-fees{grid-template-columns:minmax(0,1fr);gap:12px}' +
  'html body div.cleg-fee strong.cleg-big:not(#x):not(#y){font-size:32px}' +
  'html body ul.cleg-extras:not(#x){grid-template-columns:repeat(2,minmax(0,1fr))}' +
  // the Auctions section bar: one swipe row
  'html body .aup-bar:not(#x){flex-wrap:nowrap!important;overflow-x:auto;-webkit-overflow-scrolling:touch;scrollbar-width:none}' +
  'html body .aup-bar:not(#x)::-webkit-scrollbar{display:none}' +
  'html body .aup-bar:not(#x)>a,html body .aup-bar:not(#x)>b{flex:none!important;white-space:nowrap}' +
  'html body .aup-bar:not(#x)>.sp{display:none!important}}' +
  // ---- page end ----
  'html body.cleg-has-rel nav.gl-band{display:none!important}' +
  '@media (max-width:700px){html.rs body .pt-band-portals .pt-logos:not(#x){display:grid!important;grid-template-columns:repeat(8,minmax(0,1fr))!important;gap:14px 12px!important;align-items:center;justify-items:center}' +
  'html.rs body .pt-band-portals .pt-logos:not(#x)>*{grid-column:span 2!important;max-width:100%!important;height:auto!important;max-height:19px!important;width:auto!important}' +
  // A short last row (one, two or three logos) sits in the middle.
  'html.rs body .pt-band-portals .pt-logos:not(#x)>:nth-child(4n+1):nth-last-child(3){grid-column:2/span 2!important}' +
  'html.rs body .pt-band-portals .pt-logos:not(#x)>:nth-child(4n+1):nth-last-child(2){grid-column:3/span 2!important}' +
  'html.rs body .pt-band-portals .pt-logos:not(#x)>:nth-child(4n+1):last-child{grid-column:4/span 2!important}}' +
  // ---- town pages on phones ----
  '@media (max-width:700px){' +
  'html body.cleg-town .side .box.toc{display:none!important}' +
  'html body.cleg-town section.related .grid:not(#x){display:flex!important;flex-wrap:nowrap!important;overflow-x:auto;gap:12px!important;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;padding-bottom:6px;margin-right:-20px;padding-right:20px}' +
  'html body.cleg-town section.related .grid:not(#x)>a.card{flex:0 0 74%!important;scroll-snap-align:start;min-width:0}' +
  'html body .cleg-clamp{overflow:hidden;position:relative}' +
  'html body .cleg-clamp::after{content:"";position:absolute;left:0;right:0;bottom:0;height:56px;background:linear-gradient(rgba(255,255,255,0),#fff);pointer-events:none}' +
  'html body button.cleg-more:not(#x){display:flex;width:100%;justify-content:space-between;align-items:center;margin:8px 0 22px;padding:13px 16px;border:1px solid #1E2328;background:#fff;color:#1E2328;font:600 15px/1.2 "DM Sans",Helvetica,Arial,sans-serif;border-radius:0;cursor:pointer;text-align:left}' +
  'html body button.cleg-more:not(#x)::after{content:"+";font-size:20px;font-weight:400}' +
  'html body h3.cleg-q:not(#x){display:flex;justify-content:space-between;gap:14px;align-items:flex-start;cursor:pointer;margin:0!important;padding:14px 0!important;border-top:1px solid #DDE2E7;font-size:16.5px!important;line-height:1.35!important}' +
  'html body h3.cleg-q:not(#x)::after{content:"+";flex:none;font:400 21px/1 "DM Sans",Helvetica,Arial,sans-serif;color:#2F4558}' +
  'html body h3.cleg-q[aria-expanded="true"]:not(#x)::after{content:"\\2212"}' +
  'html body h3.cleg-q:not(#x)+p{margin:0 0 14px!important}' +
  'html body section.gl.cleg-rel>h2:not(#x):not(#y):not(#z):not(#w){display:flex;justify-content:space-between;align-items:center;cursor:pointer;border:1px solid #1E2328;padding:13px 16px!important;margin:0 0 8px!important;font:600 15px/1.2 "DM Sans",Helvetica,Arial,sans-serif!important;letter-spacing:0!important;text-transform:none!important;color:#1E2328!important}' +
  'html body section.gl.cleg-rel>h2:not(#x):not(#y):not(#z):not(#w)::after{content:"+";font-size:20px;font-weight:400}' +
  'html body section.gl.cleg-rel>h2[aria-expanded="true"]:not(#x)::after{content:"\\2212"}' +
  'html body section.gl.cleg-rel.cleg-shut>.gl-g:not(#x):not(#y):not(#z):not(#w){display:none!important}' +
  '}' +
  // Report pages (/house-prices/...): the price and quarter labels on the quarterly bar chart were 9 to 10.5px on phones
  // (site review round 4, phone-13 and others-24). 11px is the largest that fits at 360 and below.
  '@media(max-width:600px){html body .rp-chart .rp-bar b,html body .rp-chart .rp-bar span{font-size:12px;letter-spacing:0}}' +
  '@media(max-width:360px){html body .rp-chart .rp-bar b{font-size:11px;letter-spacing:-.02em}html body .rp-chart .rp-bar span{font-size:11px}}' +
  '</style>';

// Town pages: phones only. Runs once the page is parsed; a page without JavaScript simply shows everything.
const CL_EG_TOWN_JS = '<script id="cleg-town-js">(function(){try{' +
  'if(!window.matchMedia||!matchMedia("(max-width:700px)").matches)return;' +
  'function run(){try{' +
  'var A=document.querySelector("article");if(!A||A.getAttribute("data-cleg"))return;A.setAttribute("data-cleg","1");' +
  'function more(el,h,label){if(!el||el.getAttribute("data-cleg-m")||el.scrollHeight<h+170)return null;el.setAttribute("data-cleg-m","1");el.classList.add("cleg-clamp");el.style.maxHeight=h+"px";' +
  'var b=document.createElement("button");b.type="button";b.className="cleg-more";b.textContent=label;' +
  'function open(){el.style.maxHeight="none";el.classList.remove("cleg-clamp");b.parentNode&&b.parentNode.removeChild(b);}' +
  'b.addEventListener("click",open);el.parentNode.insertBefore(b,el.nextSibling);return open;}' +
  'function wrap(first,stop){var w=document.createElement("div"),n=first,list=[];while(n&&!stop(n)){list.push(n);n=n.nextElementSibling;}' +
  'if(list.length<2)return null;first.parentNode.insertBefore(w,first);list.forEach(function(x){w.appendChild(x);});return w;}' +
  // questions: tap to open
  'var q=document.getElementById("gr-qa");if(q){[].forEach.call(q.querySelectorAll("h3"),function(h){var p=h.nextElementSibling;if(!p||p.tagName!=="P")return;' +
  'h.classList.add("cleg-q");h.tabIndex=0;h.setAttribute("role","button");h.setAttribute("aria-expanded","false");p.hidden=true;' +
  'function t(){var o=p.hidden;p.hidden=!o;h.setAttribute("aria-expanded",o?"true":"false");}' +
  'h.addEventListener("click",t);h.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();t();}});});}' +
  // related pages: one closed box
  'var r=document.getElementById("gr-rel");var g=r&&r.parentNode;if(g&&g.classList.contains("gl")){g.classList.add("cleg-rel","cleg-shut");r.textContent="Related pages";r.tabIndex=0;r.setAttribute("role","button");r.setAttribute("aria-expanded","false");' +
  'var tg=function(){var o=g.classList.toggle("cleg-shut");r.setAttribute("aria-expanded",o?"false":"true");};' +
  'r.addEventListener("click",tg);r.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();tg();}});}' +
  // where we cover and living in: the opening lines, then "Read more"
  'var s2=document.getElementById("s2");if(s2&&s2.nextElementSibling){var w2=wrap(s2.nextElementSibling,function(n){return /^(H2|FIGURE)$/.test(n.tagName);});if(w2)more(w2,210,"Read more about where we cover");}' +
  'var gl=document.getElementById("en-glance");if(gl&&gl.nextElementSibling&&gl.nextElementSibling.tagName==="P"){var w3=wrap(gl.nextElementSibling,function(n){return n.tagName!=="P";});if(w3)more(w3,190,"Read more about living here");}' +
  // local facts: the first four, then the rest (the list is filled in by a script, so try again once it has loaded)
  'function facts(){var f=document.querySelector(".en-folds");if(!f||f.children.length<7)return;var k=f.children[5];var h=k.getBoundingClientRect().top-f.getBoundingClientRect().top;if(h<120)return;' +
  'var o=more(f,Math.round(h),"Show all "+f.querySelectorAll("details").length+" local facts");if(o)f.addEventListener("toggle",o,true);}' +
  'facts();window.addEventListener("load",function(){facts();setTimeout(facts,1500);});' +
  // latest sales: the first three
  'var u=document.querySelector(".eg-town ul.eg-list");if(u&&u.children.length>4){var k2=u.children[3];var h2=k2.getBoundingClientRect().top-u.getBoundingClientRect().top;if(h2>100)more(u,Math.round(h2),"Show all "+u.children.length+" latest sales");}' +
  '}catch(e){}}' +
  'if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",run);else run();' +
  '}catch(e){}})();</script>';

const CL_EG_FEES_H1_OLD = 'Our fees: 1.2% for homes, 2.4% for commercial property, and at auction a \u00a3350 entry fee plus 1.5% (traditional), or a \u00a3350 entry fee and no commission (conditional). Every fee is on this page.';
const CL_EG_FEES_H1_NEW = 'Our fees, all on one page';
const CL_EG_FEES_P_NEW = 'Every fee we charge sellers and buyers, on the open market and at auction, with VAT included. Worked examples and a calculator are below.';

function clEgEsc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
function clEgStrip(s) { return String(s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }

// Adds the style block once, before </head> (and to a bundler template's head copy, where </ is written <\u002F).
function clEgCss(html) {
  if (html.indexOf('id="cleg-css"') !== -1) return html;
  const i = html.indexOf('</head>');
  if (i === -1) return html;
  return html.slice(0, i) + CL_EG_CSS + html.slice(i);
}

function clEgFees(html) {
  const b = html.indexOf('<body');
  if (b === -1 || html.indexOf(CL_EG_FEES_H1_OLD, b) === -1) return html;
  let body = html.slice(b);
  body = body.split(CL_EG_FEES_H1_OLD).join(CL_EG_FEES_H1_NEW);
  // the intro under the headline (plain text, the same in the page and in its template copy)
  body = body.replace(/On the open market, [^<"\\]{60,520}?Every amount is below\./g, CL_EG_FEES_P_NEW);
  return html.slice(0, b) + body;
}

function clEgAuctionCards(html) {
  if (html.indexOf('class="cleg-fees"') !== -1) return html;
  const h = html.indexOf('<h2 id="a2">');
  if (h === -1) return html;
  const a = html.indexOf('<table', h);
  if (a === -1 || a - h > 200) return html;
  const z = html.indexOf('</table>', a);
  if (z === -1) return html;
  const rows = html.slice(a, z).split(/<tr[^>]*>/).slice(1).map((r) => r.split(/<td[^>]*>/).slice(1).map((c) => c.replace(/<\/td>[\s\S]*$/, '')));
  const data = rows.filter((r) => r.length === 3);
  if (data.length !== 4) return html;
  const cards = [];
  for (const [k, fee, note] of data) {
    const label = clEgStrip(k), what = clEgStrip(fee);
    if (!label || !what || !note) return html;
    let big = '';
    let m;
    if (/^Sellers, traditional/.test(label) && (m = what.match(/^(\u00a3[\d,]+) entry fee, then ([\d.]+%)/))) big = m[1] + ' + ' + m[2];
    else if (/^Sellers, conditional/.test(label) && (m = what.match(/^(\u00a3[\d,]+) entry fee, no commission/))) big = m[1];
    else if (/^Buyers, traditional/.test(label) && (m = what.match(/flat (\u00a3\d[\d,]*\d)/))) big = m[1];
    else if (/^Buyers, conditional/.test(label) && (m = what.match(/fee of ([\d.]+%)/))) big = m[1];
    if (!big) return html;
    cards.push('<div class="cleg-fee' + (/^Buyers/.test(label) ? ' cleg-buy' : '') + '"><span class="cleg-k">' + clEgEsc(label) + '</span><strong class="cleg-big">' + big + '</strong><p class="cleg-what">' + fee + '</p><details><summary>Good to know</summary><p>' + note + '</p></details></div>');
  }
  return html.slice(0, a) + '<div class="cleg-fees">' + cards.join('') + '</div>' + html.slice(z + 8);
}

function clEgAuctionExtras(html) {
  if (html.indexOf('class="cleg-extras"') !== -1) return html;
  const start = '<p>Optional extras for sellers: ';
  const a = html.indexOf(start);
  if (a === -1) return html;
  const z = html.indexOf('</p>', a);
  if (z === -1 || z - a > 1500) return html;
  const text = html.slice(a + start.length, z);
  if (text.indexOf('<') !== -1) return html;
  const dot = text.indexOf('. ');
  if (dot === -1) return html;
  const items = text.slice(0, dot).split(/,\s+(?:and\s+)?/);
  if (items.length < 4) return html;
  const lis = [];
  for (const it of items) {
    const m = it.trim().match(/^(?:an?\s+)?(.+?)\s+(?:at\s+)?(\u00a3[\d,]+)(\s+a month)?$/);
    if (!m) return html;
    let name = m[1].replace(/\s+as a featured lot$/, ', as a featured lot');
    name = name.charAt(0).toUpperCase() + name.slice(1);
    lis.push('<li><b>' + m[2] + (m[3] ? '<small>' + m[3] + '</small>' : '') + '</b>' + clEgEsc(name) + '</li>');
  }
  return html.slice(0, a) + '<p>Optional extras for sellers:</p><ul class="cleg-extras">' + lis.join('') + '</ul><p>' + text.slice(dot + 2) + html.slice(z);
}

function clEgAuctions(html) {
  let out = html;
  const h1 = '<h1>First auction: around mid 2027</h1><p class="aup-lede">';
  const a = out.indexOf(h1);
  if (a !== -1) {
    const z = out.indexOf('</p>', a);
    if (z !== -1 && z - a < 600) {
      out = out.slice(0, a) + '<h1>Sell or buy at our online property auctions</h1><p class="aup-lede">Homes, commercial property and land across Staffordshire and the Midlands. Entries are open now, and our first auction is around mid 2027.' + out.slice(z);
    }
  }
  out = clEgAuctionCards(out);
  out = clEgAuctionExtras(out);
  return out;
}

function clEgGuide(html) {
  return html
    .split('Eight steps from valuation to completion, and the fee for each route.').join('Three stages from valuation to completion, and the fee for each route.')
    .split('The eight steps from free valuation to completion').join('The three stages from free valuation to completion')
    .split('how to choose between agency at 1% and auction').join('how to choose between estate agency at 1.2% and auction');
}

function clEgBodyClass(html, cls) {
  const m = html.match(/<body([^>]*)>/);
  if (!m || m[0].indexOf(cls) !== -1) return html;
  const tag = /class="/.test(m[1]) ? m[0].replace('class="', 'class="' + cls + ' ') : '<body class="' + cls + '"' + m[1] + '>';
  return html.replace(m[0], () => tag);
}

// ---- Three look changes from the site review (owner's yes, 23 Dec 2026 20:40): street photo in place of the gavel on
// /how-we-market-auction, a pause button on the homepage film, and the fee notes shown under their bars on touch screens.
const CL_EG_GAVEL = '1769029265788-d7921a103403', CL_EG_STREET = '1584132214649-86e5d5f185c9';
function clEgPhoto(html) {
  if (html.indexOf(CL_EG_GAVEL) === -1) return html;
  return html.split(CL_EG_GAVEL).join(CL_EG_STREET).split('alt="A wooden auction gavel resting on its block"').join('alt="Red-brick terraced houses in Burslem, Stoke-on-Trent"');
}

const CL_EG_FILM = '<style id="cleg-film-css">.cleg-film{position:absolute;z-index:6;right:20px;top:84px;width:44px;height:44px;padding:0;margin:0;border:1px solid rgba(255,255,255,.75);border-radius:0;background:rgba(30,35,40,.55);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}' +
  '.cleg-film:hover{background:rgba(30,35,40,.85)}.cleg-film:focus-visible{outline:2px solid #fff;outline-offset:2px}.cleg-film svg{display:block;width:16px;height:16px;fill:currentColor}' +
  '@media (min-width:900px){.cleg-film{right:60px;top:104px}}@media (prefers-reduced-motion:reduce){.cleg-film{display:none}}</style>' +
  '<script id="cleg-film-js">(function(){try{var v=document.querySelector("video.hx-hero-vid");if(!v||!v.parentElement||document.querySelector(".cleg-film"))return;' +
  'var K="clegFilmOff",b=document.createElement("button"),off=false;try{off=sessionStorage.getItem(K)==="1"}catch(e){}' +
  'b.type="button";b.className="cleg-film";' +
  'function draw(){b.setAttribute("aria-label",off?"Play the background film":"Pause the background film");b.innerHTML=\'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="\'+(off?"M4 2l10 6-10 6z":"M3 2h3.500v12H3zM9.500 2H13v12H9.500z")+\'"/></svg>\'}' +
  'function set(){if(off){v.pause()}else{var p=v.play();if(p&&p.catch)p.catch(function(){})}}' +
  // other scripts on the page restart the film (when it comes back into view, on a first touch): the visitor's choice wins
  'v.addEventListener("play",function(){if(off)v.pause()});' +
  'b.addEventListener("click",function(){off=!off;try{sessionStorage.setItem(K,off?"1":"0")}catch(e){}draw();set()});' +
  'draw();v.insertAdjacentElement("afterend",b);if(off)set()}catch(e){}})();</script>';
function clEgFilm(html) {
  if (html.indexOf('id="cleg-film-js"') !== -1 || html.indexOf('hx-hero-vid" autoplay') === -1) return html;
  const i = html.lastIndexOf('</body>');
  return i === -1 ? html : html.slice(0, i) + CL_EG_FILM + html.slice(i);
}

const CL_EG_TIPS = '<style id="cleg-tips">@media (hover:none){html body .amfc-row .amfc-tip{display:block;position:static;background:none;color:#56606A;box-shadow:none;padding:4px 0 0;max-width:none}}</style>';
// /fees swaps its whole document for the JSON template, so the style goes into the head of both copies.
function clEgTips(html) {
  if (html.indexOf('id="cleg-tips"') !== -1 || html.indexOf('amfc-tip') === -1) return html;
  const h = html.indexOf('</head>');
  let out = html.slice(0, h) + CL_EG_TIPS + html.slice(h);
  const o = out.indexOf('<script type="__bundler/template">');
  if (o === -1) return out;
  const end = out.indexOf('</script>', o), th = out.indexOf('<\\u002Fhead>', o);
  if (end === -1 || th === -1 || th > end) return html;
  return out.slice(0, th) + JSON.stringify(CL_EG_TIPS).slice(1, -1).split('</').join('<\\u002F') + out.slice(th);
}

CL_PARTS.push(function clEgRun(path, html) {
  try {
    if (typeof html !== 'string' || html.indexOf('</head>') === -1 || html.indexOf('<body') === -1) return html;
    let out = clEgCss(html);
    if (out.indexOf('id="gr-rel"') !== -1 && out.indexOf('class="gl-band"') !== -1) out = clEgBodyClass(out, 'cleg-has-rel');
    if (path === '/fees') out = clEgTips(clEgFees(out));
    else if (path === '/how-we-market-auction') out = clEgPhoto(out);
    else if (path === '/') out = clEgFilm(out);
    else if (path === '/auctions') out = clEgAuctions(out);
    else if (path === '/guides/how-to-sell-your-house-step-by-step') out = clEgGuide(out);
    else if (/^\/estate-agents-[a-z-]+$/.test(path) && out.indexOf('id="living"') !== -1 && out.indexOf('id="cleg-town-js"') === -1) {
      out = clEgBodyClass(out, 'cleg-town');
      const i = out.lastIndexOf('</body>');
      if (i !== -1) out = out.slice(0, i) + CL_EG_TOWN_JS + out.slice(i);
    }
    return out;
  } catch (e) { return html; }
});
