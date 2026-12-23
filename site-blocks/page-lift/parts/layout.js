// Page lift, part "layout" (prefix plLy / PL_LY_): main-site layout fixes (22 Dec 2026, review items ENG-7 and E2).
// 1. /sold on phones: the 14 sold cards sat in one sideways row (one card on screen, no count). They now stack in a
//    grid on phones, and the cards with the strongest outside photos come first (order on /sold only).
// 2. Computers 1200 px and wider: on long pages whose form sidebar ends early (town agency pages, town auction pages,
//    the glossary, the FAQ and long guides), the right third of the screen was blank for screen after screen. A slim
//    valuation card now sits at the end of that sidebar and stays in view (sticky) until the article ends. It is hidden
//    on phones and tablets, and is only added to the pages listed in PL_LY_CARD_* below (measured at 1440 x 900).
// Plain string work, idempotent (markers "plly-"), never throws (every step returns the input on doubt).
// UNDO: delete this file (nothing else refers to it). Pictures: /mnt/project-files/website-next-dec22/b-and-c/layout/

// ---------- 1. /sold ----------
// Order chosen by looking at each card's first photo (22 Dec 2026): clear outside shots of homes first, then the
// commercial fronts (signs blurred), then the inside-only photos (empty kitchen and rooms) last. A card that is not in
// either list (a new sale added later) keeps its place between the two groups, in its original order.
const PL_LY_SOLD_LEAD = [
  'downing-street-halesowen', // detached house, blue sky, front wall and gate
  'pitcairn-road-smethwick', // white semi, new block-paved drive, blue sky
  'regent-drive-tividale', // white semi with garage, blue sky
  'drayton-road-longton', // bungalow, garden and drive
  'shenstone-valley-road-halesowen', // renovated semi, block-paved drive
  'cradley-park-road-netherton', // house with front garden
  'foley-street-fenton', // terrace, street view
  'mount-pleasant-redditch-hotel', // hotel front (signs blurred)
  'century-way-halesowen', // inside: furnished living room
];
const PL_LY_SOLD_TAIL = [
  'restaurant-stoke-on-trent', // inside: dining room
  'market-street-longton-1-bed', // inside: empty room
  'market-street-longton-3-bed', // inside: empty kitchen
];
// Phones: 2 = two narrow columns (about four cards per screen, chosen), 1 = one big card per row (about 12 screens).
const PL_LY_SOLD_PHONE_COLS = 2;
const PL_LY_SOLD_CSS = '<style id="plly-sold-css">' +
  // phones: undo the sideways scroller that the homepage carousel rule gives every .hx-home grid
  '@media (max-width:700px){html body main.cs .cs-list .hx-ours-grid.plly-sold{display:grid!important;grid-template-columns:repeat(' + (PL_LY_SOLD_PHONE_COLS === 1 ? 1 : 2) + ',minmax(0,1fr))!important;gap:' + (PL_LY_SOLD_PHONE_COLS === 1 ? 16 : 12) + 'px!important;overflow:visible!important;scroll-snap-type:none!important;margin:0!important;padding:0!important;max-width:none!important;justify-content:stretch!important}' +
  'html body main.cs .cs-list .hx-ours-grid.plly-sold>li{flex:none!important;min-width:0;scroll-snap-align:none}}' +
  (PL_LY_SOLD_PHONE_COLS === 1 ? '' : '@media (max-width:700px){' +
  'html body main.cs .cs-list .plly-sold .hx-ours-card{padding:0 0 14px!important}' +
  'html body main.cs .cs-list .plly-sold .hx-ours-img{margin-bottom:12px!important}' +
  'html body main.cs .cs-list .plly-sold .hx-ours-card p{padding:0 12px!important}' +
  'html body main.cs .cs-list .plly-sold .hx-ours-tag{top:10px!important;font-size:11px!important;padding:4px 8px!important}' +
  'html body main.cs .cs-list .plly-sold .hx-sold-price{font-size:21px!important;margin:0 0 4px!important;line-height:1.2!important}' +
  'html body main.cs .cs-list .plly-sold .hx-sold-st{font-size:13px!important;line-height:1.35!important;margin:0 0 4px!important}' +
  'html body main.cs .cs-list .plly-sold .hx-sold-meta{font-size:12px!important;line-height:1.35!important;margin:0!important}' +
  'html body main.cs .cs-list .plly-sold .hx-ours-g{font-size:12px!important;line-height:1.35!important;margin-top:8px!important}}') +
  '</style>';

function plLySold(html) {
  if (html.indexOf('plly-sold') !== -1) return html; // already done
  const open = '<ul class="hx-ours-grid hx-ours-3">';
  const sec = html.indexOf('<section class="hx-ours cs-list">');
  if (sec === -1) return html;
  const a = html.indexOf(open, sec);
  if (a === -1 || a - sec > 200) return html;
  const b = html.indexOf('</ul>', a);
  if (b === -1) return html;
  const inner = html.slice(a + open.length, b);
  const parts = inner.split('<li class="hx-ours-card">');
  if (parts[0].trim() !== '' || parts.length < 3) return html;
  const cards = parts.slice(1).map((s) => '<li class="hx-ours-card">' + s);
  // every card must be one whole <li> with a /sold/<slug> link, or we leave the page alone
  const slugs = cards.map((c) => { const m = /^<li class="hx-ours-card"><a href="\/sold\/([a-z0-9-]+)"/.exec(c); return m && /<\/li>\s*$/.test(c) ? m[1] : null; });
  if (slugs.indexOf(null) !== -1) return html;
  const rank = (s) => { const l = PL_LY_SOLD_LEAD.indexOf(s); if (l !== -1) return l; const t = PL_LY_SOLD_TAIL.indexOf(s); if (t !== -1) return 2000 + t; return 1000; };
  const idx = cards.map((c, i) => i).sort((x, y) => (rank(slugs[x]) - rank(slugs[y])) || (x - y));
  const out = idx.map((i) => cards[i].replace(/\s+$/, '')).join('');
  let h = html.slice(0, a) + '<ul class="hx-ours-grid hx-ours-3 plly-sold">' + out + html.slice(b);
  const head = h.indexOf('</head>');
  h = head === -1 ? h.replace('<ul class="hx-ours-grid hx-ours-3 plly-sold">', PL_LY_SOLD_CSS + '<ul class="hx-ours-grid hx-ours-3 plly-sold">') : h.slice(0, head) + PL_LY_SOLD_CSS + h.slice(head);
  return h;
}

// ---------- 2. Valuation card in the empty right column (computers) ----------
// Pages measured at 1440 x 900 on 22-23 Dec 2026 (FF applied; 149 pages with the article + sidebar layout, 1,273
// screens, 341 of them with x 900-1420 blank). Listed here: every page whose form sidebar (aside.side.gf-side) ends
// early and leaves the right column blank for 2 or more screens (56 pages, 2 to 8 blank screens each, 2,285 to 7,959 px
// of empty column). Not listed: pages with 0 or 1 blank screen (the article ends soon after the sidebar), pages whose
// sidebar follows the reader (sticky "On this page" box), and pages with their own non-form sidebar (/instruct,
// /developers-and-land, the auction explainer pages that part AX restyles, and the legal pages incl. /privacy).
const PL_LY_CARD_RE = /^\/(estate-agents|property-auction)-[a-z-]+$/; // 20 town agency + 19 town auction pages (4-8 blank screens)
const PL_LY_CARD_SKIP = new Set(['/property-auction-solihull']); // bundler page, no sidebar layout
const PL_LY_CARD_PATHS = new Set([
  '/faq', // 8 blank screens
  '/glossary', // 7
  '/auctions', // 3
  '/our-promise', // 3
  '/landlords-and-investors', // 2
  '/guides/auction-seller-fees-compared', // 3
  '/guides/buying-a-rural-home-in-staffordshire', // 3
  '/guides/first-time-buyer-guide', // 3
  '/guides/how-to-buy-a-house-step-by-step', // 3
  '/guides/auction-buyer-fees-compared', // 2
  '/guides/buying-a-home-in-stoke-on-trent', // 2
  '/guides/property-auctions-stoke-on-trent', // 2
  '/guides/selling-a-house-in-stoke-on-trent', // 2
  '/guides/selling-a-rental-or-hmo-in-stoke-on-trent', // 2
  '/guides/stoke-on-trent-house-prices', // 2
  '/guides/traditional-vs-modern-method-auction', // 2
  '/guides/what-is-in-an-auction-legal-pack', // 2
]);
// The card. Wording per the brief: valuations "within 72 hours"; Call + green WhatsApp, no "we reply".
const PL_LY_CARD_HTML = '<div class="plly-card"><p class="plly-k">Free valuation</p>' +
  '<p class="plly-h">What&rsquo;s your home worth?</p>' +
  '<p class="plly-t">A free written valuation within 72 hours.</p>' +
  '<a class="plly-go" href="/sell#form">Get a free valuation</a>' +
  '<a class="plly-call" href="tel:+441218150208">Call 0121 815 0208</a>' +
  '<a class="plly-wa-btn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></div>';
// Shown only at 1200 px+ with a mouse/trackpad (not on phones or tablets). The form sidebar is about 1,000-1,400 px tall,
// so the site's own script (class ae-ns) already keeps it static on any window shorter than that, which is why the
// column empties. The sidebar is stretched to the article's height so the card can stay in view (sticky) down the
// column; it stops where the article ends, so it can never cover the article, the band below it or the footer.
// Very tall windows (1,040 px+ high) where the form sidebar fits on screen: the site makes it follow the reader, so the
// column is not empty. The small script below then adds "plly-fit": the sidebar is not stretched and the card is not
// shown, which leaves those windows exactly as they were. It re-checks on resize and every 1.5 s, like the site's own.
const PL_LY_CARD_JS = '<script>(function(){try{if(window.__pllyFit)return;window.__pllyFit=1;' +
  'var a=document.querySelector("aside.plly-on");if(!a||!window.matchMedia)return;' +
  'var mq=matchMedia("(min-width:1200px) and (hover:hover) and (pointer:fine)");' +
  'function nat(){var s=getComputedStyle(a),g=parseFloat(s.rowGap)||0,h=(parseFloat(s.paddingTop)||0)+(parseFloat(s.paddingBottom)||0)+(parseFloat(s.borderTopWidth)||0)+(parseFloat(s.borderBottomWidth)||0),n=0;' +
  'for(var k=a.firstElementChild;k;k=k.nextElementSibling){if(k.classList.contains("plly-card"))continue;var c=getComputedStyle(k);if(c.display==="none"||c.position==="absolute"||c.position==="fixed")continue;h+=k.offsetHeight+(parseFloat(c.marginTop)||0)+(parseFloat(c.marginBottom)||0);n++;}return h+(n>1?g*(n-1):0);}' +
  'function f(){try{var on=a.classList.contains("plly-fit");' +
  'if(!mq.matches){if(on)a.classList.remove("plly-fit");return;}' +
  'var hd=document.querySelector("header"),top=(hd?hd.getBoundingClientRect().height:96)+16,vw=document.documentElement.clientWidth,zone=a.getBoundingClientRect().right>vw-255?92:8;' +
  'var fit=innerHeight>=1040&&nat()+top+zone<=innerHeight;' +
  'if(fit!==on){a.classList.toggle("plly-fit",fit);a.classList.toggle("ae-ns",!fit);}}catch(e){}}' +
  'f();addEventListener("resize",f);addEventListener("load",f);setInterval(f,1500);}catch(e){}})();</script>';
const PL_LY_CARD_CSS = '<style id="plly-card-css">.plly-card{display:none}' +
  '@media (min-width:1200px) and (hover:hover) and (pointer:fine){' +
  'html body .layout>aside.side.gf-side.plly-on:not(.plly-fit){align-self:stretch}' +
  'html body aside.plly-on>.plly-card{display:block;position:sticky;top:112px;margin-top:8px;background:#1E2328;color:#fff;padding:26px 28px 24px;border-radius:0;font-family:Inter,system-ui,sans-serif}' +
  'html body aside.plly-on.plly-fit>.plly-card{display:none}' +
  'html body .plly-card p{margin:0;padding:0}' +
  'html body .plly-card .plly-k{font:600 12px/1.2 Inter,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#AEB8C2}' +
  // the site forces Inter on every element with !important, so the serif heading needs !important too
  'html body .plly-card .plly-h{font:400 28px/1.15 "Gilda Display",Georgia,serif;font-family:"Gilda Display",Georgia,serif!important;color:#fff;margin-top:10px}' +
  'html body .plly-card .plly-t{font:400 15px/1.5 Inter,system-ui,sans-serif;color:#D8DDE2;margin-top:8px}' +
  'html body .plly-card a{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;min-height:46px;padding:11px 14px;border-radius:0;font:600 15px/1.2 Inter,system-ui,sans-serif;text-decoration:none!important;text-align:center}' +
  'html body .plly-card a.plly-go{margin-top:18px;background:#fff;color:#1E2328!important;border:1px solid #fff}' +
  'html body .plly-card a.plly-go:hover{background:#EEF1F4;border-color:#EEF1F4}' +
  'html body .plly-card a.plly-call{margin-top:8px;background:transparent;color:#fff!important;border:1px solid rgba(255,255,255,.45)}' +
  'html body .plly-card a.plly-call:hover{border-color:#fff;background:rgba(255,255,255,.06)}' +
  'html body .plly-card a.plly-wa-btn{margin-top:8px;background:#25D366;border:1px solid #25D366}' +
  'html body .plly-card a:focus-visible{outline:2px solid #fff;outline-offset:2px}' +
  '}</style>';

function plLyCardWanted(p) {
  if (PL_LY_CARD_SKIP.has(p)) return false;
  return PL_LY_CARD_RE.test(p) || PL_LY_CARD_PATHS.has(p);
}

function plLyCard(html) {
  if (html.indexOf('plly-card') !== -1) return html; // already done
  const tag = '<aside class="side gf-side">';
  const a = html.indexOf(tag);
  if (a === -1 || html.indexOf(tag, a + tag.length) !== -1) return html; // need exactly one form sidebar
  const lay = html.lastIndexOf('<div class="layout">', a);
  if (lay === -1 || html.indexOf('<article', lay) > a || html.indexOf('<article', lay) === -1) return html; // article first, then sidebar
  const b = html.indexOf('</aside>', a);
  if (b === -1 || html.indexOf('<aside', a + tag.length) !== -1 && html.indexOf('<aside', a + tag.length) < b) return html;
  if (html.indexOf('</head>') === -1 || html.indexOf('<main') === -1 || html.indexOf('<main') > lay) return html; // a normal page
  // Style, card and script all go inside the sidebar (inside <main>), not in the head: /glossary is also the "frame"
  // the reports and data Workers copy their head, header and footer from (they replace <main>), so nothing of this
  // card reaches their pages.
  return html.slice(0, a) + '<aside class="side gf-side plly-on">' + html.slice(a + tag.length, b) + PL_LY_CARD_CSS + PL_LY_CARD_HTML + PL_LY_CARD_JS + html.slice(b);
}

PL_PARTS.push(function plLyRun(path, html) {
  try {
    if (typeof html !== 'string' || html.length < 500) return html;
    const p = String(path || '').replace(/\/+$/, '') || '/';
    let o = html;
    if (p === '/sold') o = plLySold(html);
    else if (plLyCardWanted(p)) o = plLyCard(html);
    return typeof o === 'string' && o.length >= html.length ? o : html;
  } catch (e) {
    return html;
  }
});
