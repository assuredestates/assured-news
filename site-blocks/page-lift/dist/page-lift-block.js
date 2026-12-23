// ---------- Page lift (B and C, December 2026) ----------
// Thanby picked "All of A, B and C" on 22 Dec 2026 (23:16 UTC, thread "Find next website improvements"). B makes the
// weakest pages more engaging; C gets more enquiries from phones. Each part lives in site-blocks/page-lift/parts/ in
// the assured-news repository and registers an HTML transform in PL_PARTS (and optional files in PL_ASSETS, served at
// /_pl/...). This block runs them on every main-site HTML page (status 200, and 404 pages so they get the same phone menu) after the blocks before it.
// OFF SWITCH: set PL_ON to false. Nothing else needs undoing.
const PL_ON = true;
const PL_PARTS = [];
const PL_ASSETS = {};
// Round 4 (23 Dec 2026), speed-11: a part may correct one of the site's own small scripts or stylesheets on its way out:
// PL_TEXT["/file.js"] = function (text) { return correctedText; }. The file is served as it was unless the function
// returns a different string (see plFetch). Used by parts/r4-speed.js for the older picture script, /ae-media.js.
const PL_TEXT = {};
// ---- part: ax-auction-pages.js ----
// ===== Page lift, part AX: the three auction explainer pages (22 Dec 2026) =====
// Pages: /traditional-or-conditional-auction, /auction-guides, /auction-help. They are built by the main Worker's
// "auction methods" block from the /auction-terms shell (plain server HTML, not bundler pages: no JSON template copy).
// What this part adds (look and feel only; every existing sentence, link and id stays):
//   1. a photo band at the top: the page's own breadcrumb, h1 and lede move into it, plus a primary button
//      (Free auction appraisal) and a secondary one;
//   2. a timeline graphic of how an auction sale runs, with the traditional and conditional routes side by side
//      (stacked on phones);
//   3. fee cards (sellers and buyers, traditional and conditional, all including VAT);
//   4. on phones the comparison tables become stacked cards, each value labelled Traditional / Conditional, so
//      nothing needs sideways scrolling (today the "Conditional" column is cut off at 390 px). On computers the same
//      tables keep their layout but get square corners and no shadow, to match the cards, and they always fit their
//      column (the site's 520 px minimum width cut them off when the column is narrower, e.g. 504 px at 1024 wide).
// String work only, no DOM. Idempotent: the marker is id="plax-css". Never throws: on any doubt the input is returned.
// UNDO: delete this file (nothing else refers to it).

const PL_AX_IMG = (id, w) => "https://images.unsplash.com/photo-" + id + "?auto=format&amp;fit=crop&amp;w=" + w + "&amp;q=70";

// Photos: real UK homes from Unsplash (free licence, no credit shown). Each was opened and checked (22 Dec 2026):
// no readable number plates, no shop or agent boards, nothing AI-made.
const PL_AX_PAGES = {
  "/traditional-or-conditional-auction": {
    img: "1562235366-71082ae38803", pos: "50% 40%", alt: "A row of red-brick Victorian terraced houses",
    b2: ["Call 0121 815 0208", "tel:+441218150208", ""],
    tl: ["before", '<h2 id="t1"'], fees: ["after", '<h2 id="t4"'],
  },
  "/auction-guides": {
    img: "1596292748295-1ab106b1f5a2", pos: "50% 62%", alt: "Red-brick 1930s houses behind a hedge on a wide road",
    b2: ["Register to bid", "/account/create?for=auctions", ""],
    tl: ["before", '<h2 id="h2"'], fees: ["after", '<h2 id="h5"'],
  },
  "/auction-help": {
    img: "1776163656886-825a1923c743", pos: "50% 58%", alt: "A row of red-brick cottages facing a village green",
    b2: ["WhatsApp us", "https://wa.me/441218150208", " plax-wa"],
    tl: ["before", '<h2 id="a1"'], fees: ["before", '<h2 id="a4"'],
  },
};

const PL_AX_CSS = [
  // photo band
  "main>section.plax-hero{position:relative;display:grid;grid-template-columns:minmax(48px,1fr) minmax(0,620px) minmax(0,484px) minmax(48px,1fr);background:#1E2328;color:#fff;margin:-12px 0 0;overflow:hidden}",
  "main>section.plax-hero>img.plax-hero-img{grid-column:3/5;grid-row:1;position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;display:block;-webkit-mask-image:linear-gradient(90deg,transparent 0,#000 34%);mask-image:linear-gradient(90deg,transparent 0,#000 34%)}",
  "main>section.plax-hero>.plax-hero-in{grid-column:2/3;grid-row:1;position:relative;z-index:1;padding:38px 36px 48px 0;min-height:440px;display:flex;flex-direction:column;box-sizing:border-box}",
  "main>section.plax-hero .plax-crumbs:not(#plaxz){font-size:13px;line-height:1.6;color:rgba(255,255,255,.74);margin:0 0 auto;padding:0 0 34px}",
  "main>section.plax-hero .plax-crumbs:not(#plaxz) a{color:rgba(255,255,255,.86)!important;text-decoration:underline;text-decoration-color:rgba(255,255,255,.4)!important;text-underline-offset:3px}",
  "main>section.plax-hero .plax-crumbs:not(#plaxz) span{margin:0 7px;opacity:.6}",
  "main>section.plax-hero p.plax-kick:not(#plaxz){font:600 12px/1.4 var(--sans,Inter,Arial,sans-serif);letter-spacing:.14em;text-transform:uppercase;color:rgba(255,255,255,.72);margin:0 0 14px}",
  "html body main>section.plax-hero h1:not(#plaxa):not(#plaxb):not(#plaxc){font:400 clamp(34px,3.7vw,52px)/1.08 var(--serif,'Gilda Display',Georgia,serif)!important;letter-spacing:-.015em!important;color:#fff!important;margin:0 0 16px!important;max-width:15em;text-wrap:balance}",
  "html body main>section.plax-hero p.lede:not(#plaxa):not(#plaxb){font:400 18px/1.6 var(--sans,Inter,Arial,sans-serif)!important;color:rgba(255,255,255,.88)!important;margin:0 0 26px!important;max-width:34em}",
  "main>section.plax-hero .plax-btns{display:flex;flex-wrap:wrap;gap:12px;margin:0}",
  "html body main>section.plax-hero a.plax-btn:not(#plaxa):not(#plaxb){display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 26px;box-sizing:border-box;font:600 16px/1.2 var(--sans,Inter,Arial,sans-serif);text-decoration:none!important;border:1px solid #fff;border-radius:0!important;transition:background-color .2s,color .2s,border-color .2s}",
  "html body main>section.plax-hero a.plax-b1:not(#plaxa):not(#plaxb){background:#fff!important;color:#1E2328!important}",
  "html body main>section.plax-hero a.plax-b1:not(#plaxa):not(#plaxb):hover{background:#DDE2E7!important;border-color:#DDE2E7!important}",
  "html body main>section.plax-hero a.plax-b2:not(.plax-wa):not(#plaxa):not(#plaxb){background:transparent!important;color:#fff!important;border-color:rgba(255,255,255,.7)!important}",
  "html body main>section.plax-hero a.plax-b2:not(.plax-wa):not(#plaxa):not(#plaxb):hover{background:#2F4558!important;border-color:#2F4558!important}",
  "html body main>section.plax-hero a.plax-wa:not(#plaxa):not(#plaxb){border-color:#25D366!important}",
  // keyboard focus: the site's navy ring is too faint on the dark band, so it is white here
  "html body main>section.plax-hero a:focus-visible:not(#plaxa):not(#plaxb){outline:2px solid #fff!important;outline-offset:3px!important}",
  "main>section.plax-hero ul.plax-facts{list-style:none;margin:24px 0 auto;padding:0;display:flex;flex-wrap:wrap;gap:6px 22px;font-size:14px;color:rgba(255,255,255,.8)}",
  "main>section.plax-hero ul.plax-facts li{margin:0;padding:0 0 0 14px;position:relative}",
  "main>section.plax-hero ul.plax-facts li::before{content:'';position:absolute;left:0;top:.55em;width:6px;height:6px;background:rgba(255,255,255,.7)}",
  "main>section.plax-hero+.wrap>.layout{padding-top:34px}",
  "@media (max-width:1199px){main>section.plax-hero{grid-template-columns:48px minmax(0,56fr) minmax(0,44fr) 0}}",
  "@media (max-width:980px){main>section.plax-hero{grid-template-columns:22px minmax(0,56fr) minmax(0,44fr) 0}}",
  "@media (max-width:820px){main>section.plax-hero{grid-template-columns:22px minmax(0,1fr) 22px}" +
    "main>section.plax-hero>img.plax-hero-img{grid-column:1/-1;grid-row:1;position:static;height:clamp(190px,40vw,320px);-webkit-mask-image:none;mask-image:none}" +
    "main>section.plax-hero>.plax-hero-in{grid-column:2/3;grid-row:2;min-height:0;padding:16px 0 30px}" +
    "main>section.plax-hero .plax-crumbs:not(#plaxz){padding:0 0 16px}" +
    "main>section.plax-hero p.plax-kick:not(#plaxz){margin-bottom:10px}" +
    "html body main>section.plax-hero p.lede:not(#plaxa):not(#plaxb){font-size:16px!important;margin-bottom:20px!important}" +
    "html body main>section.plax-hero a.plax-btn:not(#plaxa):not(#plaxb){min-height:50px;font-size:16px}" +
    "main>section.plax-hero ul.plax-facts{margin-top:18px;font-size:13px;gap:4px 16px}" +
    "main>section.plax-hero+.wrap>.layout{padding-top:24px}}",
  "@media (max-width:560px){main>section.plax-hero .plax-btns{flex-direction:column;gap:10px}" +
    "html body main>section.plax-hero a.plax-btn:not(#plaxa):not(#plaxb){width:100%}}",
  // inside the article (divs, not p: the site forces 17px on every ".prose p"; and Inter on everything unless !important)
  ".prose .plax-serif{font-family:var(--serif,'Gilda Display',Georgia,serif)!important;font-weight:400}",
  // timeline
  ".prose .plax-tl{margin:40px 0 36px}",
  ".prose>.plax-tl:first-child{margin-top:30px}",
  ".prose .plax-tl>h2{margin-top:0}",
  ".prose .plax-tl-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 18px;margin:18px 0 0}",
  ".prose .plax-st{position:relative;padding:0}",
  ".prose .plax-st::after{content:'';position:absolute;top:15px;left:42px;right:-12px;height:2px;background:#C9D1D8}",
  ".prose .plax-st:last-child::after{right:0}",
  ".prose .plax-n{display:flex;align-items:center;justify-content:center;width:32px;height:32px;background:#2F4558;color:#fff;font-size:15px;font-weight:600;line-height:1;margin:0 0 12px}",
  ".prose .plax-st b{display:block;font-size:16px;line-height:1.35;color:#1E2328;margin:0 0 4px}",
  ".prose .plax-d{display:block;font-size:14px;line-height:1.5;color:#56606A}",
  ".prose .plax-fork{display:flex;align-items:center;gap:12px;margin:26px 0 16px;font-size:13px;line-height:1.4;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#56606A;text-align:center}",
  ".prose .plax-fork::before,.prose .plax-fork::after{content:'';flex:1;height:1px;background:#D8DDE2}",
  ".prose .plax-routes{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}",
  ".prose .plax-rt{border:1px solid #DDE2E7;background:#F6F8FA;padding:18px 18px 16px;display:flex;flex-direction:column}",
  ".prose .plax-rt-t{border-top:3px solid #1E2328}",
  ".prose .plax-rt-c{border-top:3px solid #2F4558}",
  ".prose .plax-rt-h{font-size:26px;line-height:1.15;color:#1E2328;margin:0 0 14px}",
  ".prose .plax-rs{position:relative;padding:0 0 16px 24px}",
  ".prose .plax-rs::before{content:'';position:absolute;left:0;top:5px;width:10px;height:10px;background:#2F4558}",
  ".prose .plax-rs::after{content:'';position:absolute;left:4px;top:17px;bottom:2px;width:2px;background:#C9D1D8}",
  ".prose .plax-rs-last::after{display:none}",
  ".prose .plax-rs-last{padding-bottom:6px}",
  ".prose .plax-when{display:block;font-size:11.5px;line-height:1.4;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#56606A;margin:0 0 2px}",
  ".prose .plax-rs b{display:block;font-size:16px;line-height:1.35;color:#1E2328}",
  ".prose .plax-rs .plax-d{margin-top:2px}",
  ".prose .plax-wk{margin-top:auto;padding-top:14px}",
  ".prose .plax-wk-bar{position:relative;height:10px;background:#E3E8ED}",
  ".prose .plax-wk-bar i{position:absolute;top:0;bottom:0;left:0;display:block}",
  ".prose .plax-wk-x{background:repeating-linear-gradient(135deg,#2F4558 0 4px,#8DA2B5 4px 8px)}",
  ".prose .plax-wk-s{background:#2F4558}",
  ".prose .plax-wk-t{background:#1E2328}",
  ".prose .plax-wk-sc{display:flex;justify-content:space-between;font-size:12px;line-height:1.4;color:#56606A;margin-top:6px}",
  ".prose .plax-wk-key{display:flex;flex-wrap:wrap;gap:4px 16px;font-size:12px;line-height:1.4;color:#56606A;margin-top:8px}",
  ".prose .plax-wk-key span{display:inline-flex;align-items:center;gap:6px}",
  ".prose .plax-wk-key i{display:inline-block;width:14px;height:8px}",
  // fee cards
  ".prose .plax-fees{margin:22px 0 30px;border:1px solid #DDE2E7;background:#fff;padding:22px 22px 20px}",
  ".prose .plax-fees-top{display:flex;justify-content:space-between;align-items:center;gap:10px 12px;flex-wrap:wrap;margin:0 0 18px}",
  ".prose .plax-fees-h{font-size:28px;line-height:1.15;color:#1E2328}",
  ".prose .plax-vat{font-size:13px;line-height:1.4;font-weight:600;color:#2F4558;background:#EEF1F4;padding:5px 10px}",
  ".prose .plax-fg{font-size:12px;line-height:1.4;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#56606A;margin:0 0 8px}",
  ".prose .plax-fg-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}",
  ".prose .plax-fee{border:1px solid #DDE2E7;background:#F6F8FA;padding:16px 16px 14px;display:flex;flex-direction:column}",
  ".prose .plax-fee.plax-dark{background:#1E2328;border-color:#1E2328;color:#fff}",
  ".prose .plax-fee-k{font-size:14px;line-height:1.4;font-weight:600;color:#2F4558}",
  ".prose .plax-dark .plax-fee-k{color:rgba(255,255,255,.8)}",
  ".prose .plax-fee-n{font-size:42px;line-height:1.1;color:#1E2328;margin:6px 0 4px}",
  ".prose .plax-dark .plax-fee-n{color:#fff}",
  ".prose .plax-fee-s{font-size:14px;line-height:1.45;color:#1E2328}",
  ".prose .plax-dark .plax-fee-s{color:#fff}",
  ".prose .plax-fee-x{font-size:14px;line-height:1.45;color:#56606A;margin-top:auto;padding-top:8px;border-top:1px solid #DDE2E7}",
  ".prose .plax-fee-s{margin-bottom:10px}",
  ".prose .plax-dark .plax-fee-x{color:rgba(255,255,255,.8);border-top-color:rgba(255,255,255,.22)}",
  ".prose .plax-note{font-size:14px;line-height:1.5;color:#56606A;margin:10px 0 22px}",
  ".prose .plax-note-last{margin-bottom:0}",
  ".prose .plax-note a{color:#2F4558;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px;text-decoration-color:rgba(47,69,88,.45)}",
  "@media (max-width:640px){.prose .plax-tl-steps{grid-template-columns:1fr;gap:0}" +
    ".prose .plax-st{display:grid;grid-template-columns:32px 1fr;gap:0 14px;padding:0 0 18px}" +
    ".prose .plax-st::after{top:38px;bottom:4px;left:15px;right:auto;width:2px;height:auto}" +
    ".prose .plax-st:last-child::after{display:none}" +
    ".prose .plax-st:last-child{padding-bottom:4px}" +
    ".prose .plax-n{margin:0}" +
    ".prose .plax-st b{padding-top:5px}" +
    ".prose .plax-routes{grid-template-columns:1fr;gap:12px}" +
    ".prose .plax-fees{padding:18px 14px 16px}" +
    ".prose .plax-fees-h{font-size:24px}" +
    ".prose .plax-fg-row{gap:8px}" +
    ".prose .plax-fee{padding:14px 12px 12px}" +
    ".prose .plax-fee-n{font-size:34px}" +
    ".prose .plax-fee-s,.prose .plax-fee-x{font-size:13px}}",
  "@media (max-width:340px){.prose .plax-fg-row{grid-template-columns:1fr}}",
  // comparison tables as cards on phones (every value labelled, nothing to scroll sideways)
  "html body main .ah-tab table.plax-tb:not(#plaxa):not(#plaxb){border-radius:0!important;box-shadow:none!important;border-color:#DDE2E7!important;min-width:0!important;width:100%!important}",
  "html body main .ah-tab table.plax-tb:not(#plaxa):not(#plaxb) th,html body main .ah-tab table.plax-tb:not(#plaxa):not(#plaxb) td{border-radius:0!important}",
  "@media (max-width:640px){html body main .ah-tab{overflow:visible!important}" +
    "html body main .ah-tab table.plax-tb:not(#plaxa):not(#plaxb){display:block!important;min-width:0!important;width:100%!important;overflow:visible!important;border:0!important;border-radius:0!important;box-shadow:none!important;background:transparent!important;font-size:14px!important;margin:20px 0 24px!important}" +
    "html body main .ah-tab table.plax-tb:not(#plaxa):not(#plaxb) thead{display:none!important}" +
    "html body main .ah-tab table.plax-tb:not(#plaxa):not(#plaxb) tbody{display:block!important}" +
    "html body main .ah-tab table.plax-tb:not(#plaxa):not(#plaxb) tr{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr);border:1px solid #DDE2E7!important;background:#fff!important;margin:0 0 10px!important}" +
    "html body main .ah-tab table.plax-tb:not(#plaxa):not(#plaxb) tr td{display:block!important;border:0!important;border-radius:0!important;background:#fff!important;padding:10px 12px 12px!important;font-size:14px!important;line-height:1.45!important;color:#1E2328!important}" +
    "html body main .ah-tab table.plax-tb:not(#plaxa):not(#plaxb) tr td.plax-rl{grid-column:1/-1;background:#F6F8FA!important;border-bottom:1px solid #DDE2E7!important;padding:10px 12px!important;font-size:15px!important}" +
    "html body main .ah-tab table.plax-tb:not(#plaxa):not(#plaxb) tr td[data-label]+td[data-label]{border-left:1px solid #EEF1F4!important}" +
    "html body main .ah-tab table.plax-tb:not(#plaxa):not(#plaxb) tr td[data-label]::before{content:attr(data-label);display:block;font:600 11px/1.4 var(--sans,Inter,Arial,sans-serif);letter-spacing:.1em;text-transform:uppercase;color:#56606A;margin:0 0 4px}" +
    "html body main .ah-tab table.plax-tb:not(#plaxa):not(#plaxb) tr td small{display:block;color:#56606A;font-size:13px;line-height:1.4;margin-top:2px}" +
    "html body main .ah-tab+.ae-swipe,html body main .ah-tab .ae-swipe{display:none!important}}",
  "@media (max-width:340px){html body main .ah-tab table.plax-tb:not(#plaxa):not(#plaxb) tr{grid-template-columns:1fr}" +
    "html body main .ah-tab table.plax-tb:not(#plaxa):not(#plaxb) tr td[data-label]+td[data-label]{border-left:0!important;border-top:1px solid #EEF1F4!important}}",
].join("");

const plAxEsc = (s) => String(s).replace(/&(?![a-z#0-9]+;)/gi, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function plAxHero(cfg, crumbs, h1, lede) {
  const src = (w) => PL_AX_IMG(cfg.img, w);
  const img = '<img class="plax-hero-img" src="' + src(1280) + '" srcset="' + [640, 960, 1280, 1600].map((w) => src(w) + " " + w + "w").join(", ") +
    '" sizes="(max-width: 820px) 100vw, 60vw" alt="' + plAxEsc(cfg.alt) + '" width="1280" height="853" loading="eager" fetchpriority="high" decoding="async" style="object-position:' +
    cfg.pos + '" onerror="this.remove()">';
  return '<section class="plax-hero">' + img + '<div class="plax-hero-in"><div class="crumbs plax-crumbs">' + crumbs + '</div><p class="plax-kick">Timed online auctions</p>' +
    h1 + lede + '<div class="plax-btns"><a class="plax-btn plax-b1" href="/auctions/appraisal">Free auction appraisal</a><a class="plax-btn plax-b2' + cfg.b2[2] + '" href="' +
    cfg.b2[1] + '">' + cfg.b2[0] + '</a></div><ul class="plax-facts"><li>Staffordshire and the Midlands</li><li>First auction around mid 2027</li><li>All our fees include VAT</li></ul></div></section>';
}

function plAxTimeline() {
  const st = (n, b, d) => '<div class="plax-st" role="listitem"><span class="plax-n" aria-hidden="true">' + n + '</span><div><b>' + b + '</b><span class="plax-d">' + d + "</span></div></div>";
  const rs = (when, b, d, last) => '<div class="plax-rs' + (last ? " plax-rs-last" : "") + '" role="listitem"><span class="plax-when">' + when + "</span><b>" + b + "</b>" + (d ? '<span class="plax-d">' + d + "</span>" : "") + "</div>";
  const key = (cls, t) => '<span><i class="' + cls + '"></i>' + t + "</span>";
  const wk = (bars, keys) => '<div class="plax-wk" aria-hidden="true"><div class="plax-wk-bar">' + bars + '</div><div class="plax-wk-sc"><span>Bidding ends</span><span>4 weeks</span><span>8 weeks</span></div><div class="plax-wk-key">' + keys + "</div></div>";
  return '<div class="plax-tl" id="plax-how"><h2>How an auction sale runs</h2><div class="plax-tl-steps" role="list">' +
    st(1, "Free auction appraisal", "We look at your property and recommend traditional or conditional.") +
    st(2, "Catalogue and legal pack", "Your lot goes into our online catalogue, with the legal pack from your own solicitor.") +
    st(3, "Bidding online", "Timed bidding from a phone or computer, up to a set closing time.") +
    '</div><div class="plax-fork">Then the two kinds differ</div><div class="plax-routes">' +
    '<div class="plax-rt plax-rt-t"><div class="plax-rt-h plax-serif">Traditional</div><div role="list">' +
    rs("When bidding ends", "The sale is binding", "Contracts are exchanged there and then.") +
    rs("By noon the next working day", "Deposit and fees paid", "A holding deposit and our fees by card when bidding ends, then the rest of the deposit, usually 10%.") +
    rs("About 28 days later", "Completion", "", true) + "</div>" + wk('<i class="plax-wk-t" style="width:50%"></i>', key("plax-wk-t", "To completion")) + "</div>" +
    '<div class="plax-rt plax-rt-c"><div class="plax-rt-h plax-serif">Conditional</div><div role="list">' +
    rs("When bidding ends", "Reservation fee paid", "The highest bidder pays a reservation fee on top of the price.") +
    rs("Within 28 days", "The buyer exchanges contracts", "The deposit is paid when contracts are exchanged.") +
    rs("About 8 weeks from the auction", "Completion", "", true) + "</div>" + wk('<i class="plax-wk-x" style="width:50%"></i><i class="plax-wk-s" style="left:50%;width:50%"></i>', key("plax-wk-x", "To exchange") + key("plax-wk-s", "Then to completion")) + "</div>" +
    "</div></div>";
}

function plAxFees() {
  const card = (k, n, s, x, dark) => '<div class="plax-fee' + (dark ? " plax-dark" : "") + '"><div class="plax-fee-k">' + k + '</div><div class="plax-fee-n plax-serif">' + n + '</div><div class="plax-fee-s">' + s + '</div><div class="plax-fee-x">' + x + "</div></div>";
  return '<div class="plax-fees" id="plax-fees"><div class="plax-fees-top"><div class="plax-fees-h plax-serif">Our auction fees</div><div class="plax-vat">All our fees include VAT</div></div>' +
    '<div class="plax-fg">Sellers</div><div class="plax-fg-row">' +
    card("Traditional", "1.5%", "commission, minimum £2,100, paid on completion", "plus a £350 entry fee") +
    card("Conditional", "0%", "commission", "only a £350 entry fee", true) +
    '</div><div class="plax-note">No entry fee if your home is already on the market with our estate agency.</div>' +
    '<div class="plax-fg">Buyers</div><div class="plax-fg-row">' +
    card("Traditional", "£2,400", "buyer fee", "plus the £235 admin fee") +
    card("Conditional", "3.6%", "reservation fee, minimum £6,000, on top of the price", "plus the £235 admin fee") +
    '</div><div class="plax-note plax-note-last">Every buyer pays a £235 admin fee. Every figure is on our <a href="/fees">fees page</a>.</div></div>';
}

// Adds class="plax-tb" to the table and labels each value cell with its column heading (for the phone cards).
function plAxTable(t) {
  if (!/^<table>/.test(t)) return t;
  const th = /<thead>([\s\S]*?)<\/thead>/.exec(t);
  if (!th) return t;
  const heads = [];
  th[1].replace(/<th(?:\s[^>]*)?>([\s\S]*?)<\/th>/g, (m, c) => { heads.push(c.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()); return m; });
  if (heads.length < 3 || heads.slice(1).some((h) => !h)) return t;
  const body = t.slice(th.index + th[0].length).replace(/<tr>([\s\S]*?)<\/tr>/g, (m, row) => {
    let i = 0;
    return "<tr>" + row.replace(/<td>/g, () => { const k = i++; return k === 0 ? '<td class="plax-rl">' : heads[k] ? '<td data-label="' + plAxEsc(heads[k]) + '">' : "<td>"; }) + "</tr>";
  });
  return '<table class="plax-tb">' + t.slice(7, th.index + th[0].length) + body;
}

// Inserts `add` before or after the element that starts with `start` (after = after its closing tag), searching from `from`.
function plAxPut(html, from, where, start, add) {
  const i = html.indexOf(start, from);
  if (i < 0) return html;
  if (where === "before") return html.slice(0, i) + add + html.slice(i);
  const tag = /^<([a-z0-9]+)/i.exec(start)[1];
  const j = html.indexOf("</" + tag + ">", i);
  if (j < 0 || j - i > 2000) return html;
  const k = j + tag.length + 3;
  return html.slice(0, k) + add + html.slice(k);
}

// <main …><div class="wrap"> <div class="crumbs">…</div> <div class="layout"><article> <h1>…</h1> <p class="lede">…</p>
const PL_AX_TOP = /^(<main[^>]*>)(\s*<div class="wrap">\s*)<div class="crumbs">([\s\S]*?)<\/div>(\s*<div class="layout">\s*<article>\s*)(<h1>[\s\S]*?<\/h1>)\s*(<p class="lede">[\s\S]*?<\/p>)/;

function plAxPage(path, html) {
  const cfg = PL_AX_PAGES[path];
  if (!cfg || html.indexOf('id="plax-css"') >= 0) return html;
  const m0 = html.indexOf('<main tabindex="-1" id="po2-main">');
  if (m0 < 0) return html;
  const mEnd = html.indexOf("</main>", m0);
  if (mEnd < 0) return html;
  let main = html.slice(m0, mEnd);
  const head = html.slice(0, m0), tail = html.slice(mEnd);

  // 1. photo band: breadcrumb, h1 and lede move into it (the page top must look exactly as expected, else no change)
  const top = PL_AX_TOP.exec(main.slice(0, 6000));
  if (!top || /<\/?div/.test(top[3]) || top[5].length > 400 || top[6].length > 2000) return html;
  main = top[1] + plAxHero(cfg, top[3], top[5], top[6]) + top[2] + top[4] + main.slice(top[0].length);

  // 2 and 3. timeline and fee cards (each only if its anchor is found)
  const pr = main.indexOf('<div class="prose">');
  if (pr >= 0) {
    main = plAxPut(main, pr, cfg.tl[0], cfg.tl[1], plAxTimeline());
    main = plAxPut(main, pr, cfg.fees[0], cfg.fees[1], plAxFees());
  }

  // 4. comparison tables: labels for the phone cards
  main = main.replace(/(<div class="ah-tab">)(<table>[\s\S]*?<\/table>)/g, (m, a, t) => a + plAxTable(t));

  // styles: in the head when it is where we expect, else at the top of main
  const css = '<style id="plax-css">' + PL_AX_CSS + "</style>";
  const hd = head.indexOf("</head>");
  if (hd >= 0) return head.slice(0, hd) + css + head.slice(hd) + main + tail;
  return head + main.replace(/^(<main[^>]*>)/, "$1" + css) + tail;
}

PL_PARTS.push(function plAxRun(path, html) {
  try {
    if (typeof html !== "string" || typeof path !== "string") return html;
    const p = path.length > 1 ? path.replace(/\/+$/, "") : path;
    if (!PL_AX_PAGES[p]) return html;
    const out = plAxPage(p, html);
    return typeof out === "string" && out.length >= html.length ? out : html;
  } catch (e) {
    return html;
  }
});
// ---- part: layout.js ----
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
// ---- part: phone.js ----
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
  // The wide-screen footer rules that were here (23 Dec 01:48) are gone: the Restyle block now lays the footer out as a grid.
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
// ---- part: r3-fixes.js ----
// ---- Page lift, part "r3-fixes" (plR3 / PL_R3_): round 3 layout and behaviour bug fixes (23 Dec 2026) ----
// From the 23 Dec readthrough (rt-rows.json; items named <area>#<i>). Each fix is a small string change on the HTML
// the earlier blocks send, plus one <style id="plr3-css"> in the head. Every step is idempotent (markers "plr3"),
// never throws (each step returns its input on doubt) and only touches the pages named beside it.
//  1. core#11   Calculators (gc): the "Who is buying?" drop-down (and the non-resident tick box where the page also has
//               Yes/No buttons) repeated the buttons above it, and the drop-down text was cut off. The repeats are
//               hidden (the buttons still drive them) and the small print under the calculator gets its own small style
//               back (a page rule made it 17px and flush against the inputs). The auction buying calculator's
//               read-only "Buyer fee" box (cut off beside "Deposit") goes under it.
//  2. guides1#5 The two commercial guides used the residential buy-to-let yield calculator, which charged residential
//               higher-rate stamp duty (£8,000 on a £150,000 unit instead of £0). There it becomes a commercial
//               variant: yearly rent, stamp duty at non-residential rates (0% to £150,000, 2% to £250,000, 5% above),
//               worked out by a small inline script (#plr3-cy); the shared calculator script no longer runs its sums.
//               Its button goes to the commercial enquiry form (/commercial#gf), not the home-buyer form.
//  3. core#6    /fees hid its commercial fee card. A fourth fee tile "Commercial property 2.4%" (minimum £6,000) now
//               sits under the 1.2% tile in the same style (both copies of this bundler page). /commercial shows the
//               fee in its "Private treaty sale" card and /how-we-market-commercial links to it (it said "on the
//               questions page"). Links to /fees#commercial-fee land on the tile (script #plr3-hash, see plR3Hash).
//  4. core#12   /which-route: "Commercial or mixed use" and "Land or a building plot" now get their own four questions
//               (let or empty, lease, condition, timing / planning, access, services, timing) and a result that points
//               to /commercial or /developers-and-land and their guides, instead of the house questions and house advice.
//  5. core#13   /price-guide (the town pages' postcode box sends people there): a part postcode such as "ST3 1" is looked up
//               as ST3, with a line saying so. A code typed without the space is looked up as typed; only when it is not a
//               real district and the shorter one has prices ("ST31") does the message offer "Did you mean ST3 1?" with
//               a button (B60, DY10, WV16 and the other real districts outside our area still say so). When only a
//               postcode district is shown, the second tile repeated the first one's figure: it is dropped and the first
//               tile names the area. This works while /price-guide serves the script inline (see the note at step 5).
//  6. guides2#5 Icon lists (px-tiles, built in the browser by a shared script): bold text inside a sentence stays
//               inline, a body that follows a lifted "Label:" starts with a capital, and a list item that starts with
//               bold words but carries on as one sentence ("A valid EPC before the home is marketed.") stays one item.
//  7. Tables on phones (guides1#17, #18, guides2#24, auction-town#10, #11): plain tables of 2 to 4 short columns are
//               tightened to fit a 390px screen (no sideways scroll, no false "Swipe to see more"); wide tables (5
//               columns, 3 to 4 columns of long text such as the /auctions fees table, or words too long to fit the
//               phone screen side by side) become one card per row on
//               phones, with each value labelled; the "rents and yields" table on the 19 auction town pages fits too.
//               The swipe hint now needs more than 24px of hidden table (was 8px).
//  8. guides2#25 Guide hub search (7 hubs): "No guides match that" with a link to all guides when nothing matches, in a
//               live region that is always on the page, so screen readers announce it.
//  9. auction-town#17 /property-auction-<place>: "On this page" follows the page order, "How it works" points at the
//               section that exists (#px-how, it pointed at a missing #u5), and the calculator and the rents and yields
//               sections are listed.
// 10. 404 pages: other#7 no town map band ("Map of Nowhere"); other#18 phone numbers in text never break across lines
//               (site-wide, links in text only); other#6 the 404 template's header gets the menu button label "Menu"
//               and the auction menu links of the other pages, plus their skip link and footer legal links (checked
//               against /about on 23 Dec: header and footer links now match). The footer social icons are left alone:
//               another thread owns them.
// UNDO: delete this file (nothing else refers to it).
const PL_R3_NOT = ":not(#plr3a):not(#plr3b):not(#plr3c)";
const PL_R3_X = "html body" + PL_R3_NOT;

function plR3Tpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }
function plR3Attr(s) { return String(s).replace(/&(?!(?:[a-z]+|#\d+|#x[0-9a-f]+);)/gi, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
function plR3Text(h) { return String(h).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(); }
function plR3Gbp(n) { const neg = n < 0; n = Math.round(Math.abs(n)); return (neg ? "-£" : "£") + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }

// Runs fn(text, inTemplate) on page markup: everything outside <script> and <style>, plus the inside of a bundler
// page's JSON template (inTemplate = true). Other scripts and styles are passed through unchanged.
function plR3Each(html, fn) {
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
// Replaces every plain inline <script> (no attributes) whose code contains `mark` with fn(code). Other scripts, and
// everything inside a bundler page's JSON template, are left alone.
function plR3Script(html, mark, fn) {
  if (html.indexOf(mark) < 0) return html;
  return html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, (blk) => {
    if (!blk.startsWith("<script>") || blk.indexOf(mark) < 0) return blk;
    const code = blk.slice(8, -9), o = fn(code);
    return typeof o === "string" && o.length > code.length / 2 ? "<script>" + o + "</script>" : blk;
  });
}
// All-or-nothing list of exact replacements: returns null when one of them is missing.
function plR3Swap(s, pairs) {
  for (const [from, to] of pairs) {
    const i = s.indexOf(from);
    if (i < 0) return null;
    s = s.slice(0, i) + to + s.slice(i + from.length);
  }
  return s;
}

// ---------- CSS (one <style id="plr3-css"> on every page) ----------
const PL_R3_CSS =
  // 1. calculators: hidden repeats, small print style back (the guide pages' ".bj-body p" made it 17px, no top margin)
  PL_R3_X + " .gc .plr3-dup{display:none!important}" +
  PL_R3_X + " .gc .gc-two.plr3-one{grid-template-columns:minmax(0,1fr)!important}" +
  PL_R3_X + " .gc p.gc-small{font-size:12.5px!important;line-height:1.45!important;color:#56606A!important;margin:16px 0 0!important}" +
  // 6. icon lists: inline bold stays inline; a lifted label's body starts with a capital
  PL_R3_X + " .px-tiles li>span b," + PL_R3_X + " .px-tiles li>span strong{display:inline!important;font-size:inherit!important;margin:0!important;color:#1E2328!important;font-weight:600!important;line-height:inherit!important}" +
  PL_R3_X + " .px-tiles li>b+span::first-letter{text-transform:uppercase}" +
  ".plr3-s{display:none!important}" +
  // 10. phone numbers in running text never split ("0121 815" / "0208")
  PL_R3_X + " main :is(p,li,td,dd) a[href^=\"tel:\"]:not([class*=btn]){white-space:nowrap}" +
  // 7. tables on phones
  "@media (max-width:700px){" +
    PL_R3_X + " table.plr3-fit{font-size:13.5px!important}" +
    PL_R3_X + " table.plr3-fit th," + PL_R3_X + " table.plr3-fit td{min-width:0!important;padding:10px 8px!important;overflow-wrap:break-word}" +
    PL_R3_X + " table.plr3-fit th:first-child," + PL_R3_X + " table.plr3-fit td:first-child{padding-left:12px!important}" +
    PL_R3_X + " table.plr3-fit th:last-child," + PL_R3_X + " table.plr3-fit td:last-child{padding-right:12px!important}" +
    PL_R3_X + " table.plr3-fit thead th," + PL_R3_X + " table.plr3-fit tr.plr3-hd>th{letter-spacing:.03em!important;font-size:11.5px!important}" +
    PL_R3_X + " table.plr3-fit.plr3-c4{font-size:13px!important}" +
    PL_R3_X + " table.plr3-fit.plr3-c4 th," + PL_R3_X + " table.plr3-fit.plr3-c4 td{padding:10px 6px!important}" +
    PL_R3_X + " table.plr3-fit.plr3-c4 th:first-child," + PL_R3_X + " table.plr3-fit.plr3-c4 td:first-child{padding-left:10px!important}" +
    PL_R3_X + " table.plr3-fit.plr3-c4 th:last-child," + PL_R3_X + " table.plr3-fit.plr3-c4 td:last-child{padding-right:10px!important}" +
    PL_R3_X + " .gi table th," + PL_R3_X + " .gi table td{min-width:0!important;padding:9px 7px!important}" +
    PL_R3_X + " .gi table th{letter-spacing:.02em!important;font-size:11.5px!important}" +
    PL_R3_X + " .gi table th:first-child," + PL_R3_X + " .gi table td:first-child{padding-left:10px!important}" +
  "}" +
  "@media (max-width:600px){" +
    PL_R3_X + " table.plr3-cards{display:block!important;width:auto!important;border:0!important;border-radius:0!important;background:none!important;overflow:visible!important;box-shadow:none!important;font-size:14.5px!important}" +
    PL_R3_X + " table.plr3-cards>thead," + PL_R3_X + " table.plr3-cards tr.plr3-hd{display:none!important}" +
    PL_R3_X + " table.plr3-cards>tbody{display:block!important}" +
    PL_R3_X + " table.plr3-cards tr{display:block!important;border:1px solid #DDE2E7!important;border-radius:0!important;background:#fff!important;margin:0 0 12px!important}" +
    PL_R3_X + " table.plr3-cards td{display:block!important;min-width:0!important;width:auto!important;padding:11px 14px!important;border:0!important;border-top:1px solid #EEF1F4!important;border-radius:0!important;background:#fff!important;text-align:left!important;line-height:1.5!important}" +
    PL_R3_X + " table.plr3-cards td:first-child{border-top:0!important;background:#F6F8FA!important;font-weight:700!important;color:#1E2328!important}" +
    PL_R3_X + " table.plr3-cards td[data-l]::before{content:attr(data-l);display:block;margin:0 0 3px;font-size:11.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:#56606A}" +
    PL_R3_X + " table.plr3-cards td.plr3-key{font-weight:700!important;color:#1E2328!important}" +
  "}" +
  // 8. guide hubs: nothing matches
  PL_R3_X + " p.plr3-none{margin:4px 0 28px!important;padding:16px 18px!important;border:1px solid #DDE2E7;background:#F6F8FA;color:#1E2328!important;font-size:16px!important;line-height:1.5!important;max-width:none}" +
  PL_R3_X + " p.plr3-none a{color:#1E2328!important;text-decoration:underline!important;text-underline-offset:3px}" +
  // 5. price guide: two tiles when only a district is shown (one column on phones, as before)
  "@media (min-width:701px){" + PL_R3_X + " .eg-tiles.plr3-t2{grid-template-columns:repeat(2,minmax(0,1fr))!important}}" +
  PL_R3_X + " .eg-msg button.plr3-alt{display:block;margin:10px 0 0;font:inherit;font-size:15px;font-weight:700;line-height:1.3;background:#fff;color:#1E2328!important;border:1px solid #1E2328;border-radius:0;padding:12px 16px;cursor:pointer;text-align:left;width:auto}" +
  PL_R3_X + " .eg-msg button.plr3-alt:hover{background:#F6F8FA}" +
  // 3. /commercial: the fee line in the "Private treaty sale" card
  PL_R3_X + " .px-route p.plr3-cfee{margin:0 0 16px!important;padding:12px 14px!important;background:#F6F8FA;border-left:3px solid #2F4558;color:#1E2328!important;font-size:15px!important;line-height:1.5!important}" +
  PL_R3_X + " .px-route p.plr3-cfee b{font-weight:700}" +
  PL_R3_X + " .px-route p.plr3-cfee a{color:#1E2328!important;text-decoration:underline!important;text-underline-offset:3px;white-space:nowrap}";
// 404 pages only: the skip link's style (the 404 template does not load the stylesheet that has it)
const PL_R3_CSS404 = ".po2-skip{position:fixed;left:12px;top:-80px;z-index:2147483000;background:#1E2328;color:#fff!important;padding:14px 20px;font:600 15px/1 \"DM Sans\",Inter,system-ui,sans-serif;text-decoration:none!important;border-radius:0}.po2-skip:focus{top:12px}";

// ---------- 1. calculators: hide the repeated controls ----------
function plR3Calc(html) {
  if (html.indexOf('<select id="gc-t">') < 0 || html.indexOf('data-gc-for="t"') < 0 || html.indexOf("plr3-dup") >= 0) return html;
  let out = html.replace('<label>Who is buying?<select id="gc-t">', '<label class="plr3-dup">Who is buying?<select id="gc-t">');
  if (out.indexOf('data-gc-for="nr"') >= 0) out = out.replace('<label class="gc-chk"><input type="checkbox" id="gc-nr">', '<label class="gc-chk plr3-dup"><input type="checkbox" id="gc-nr">');
  // a "Change the exact figures" panel left with nothing visible in it is hidden too
  out = out.replace(/<details class="gc-fine"><summary>([^<]*)<\/summary><div>([\s\S]*?)<\/div><\/details>/, (all, sum, inner) => {
    const left = inner.replace(/<label class="(?:gc-chk )?plr3-dup">[\s\S]*?<\/label>/g, "").trim();
    return left === "" ? '<details class="gc-fine plr3-dup"><summary>' + sum + "</summary><div>" + inner + "</div></details>" : all;
  });
  return out;
}
// The auction buying calculator's read-only "Buyer fee" box ("£2,400 + £235 admin") was cut off beside "Deposit":
// that pair of boxes goes one under the other.
function plR3FeeRow(html) {
  const k = html.indexOf('<input type="text" id="gc-fu" value="');
  if (k < 0 || html.indexOf("plr3-one") >= 0) return html;
  const two = '<div class="gc-two">', s = html.lastIndexOf(two, k);
  if (s < 0 || k - s > 600 || html.slice(s, k).indexOf("</div>") >= 0) return html;
  return html.slice(0, s) + '<div class="gc-two plr3-one">' + html.slice(s + two.length);
}

// ---------- 2. commercial guides: commercial yield calculator ----------
const PL_R3_CY_PATHS = ["/guides/commercial-property-costs-tax-and-checks", "/guides/buying-commercial-property-use-classes-and-leases"];
const PL_R3_CY_DEF = { p: 150000, r: 10500, v: 2, c: 1000, l: 2000 };
function plR3CySdlt(p) { const b = [[150000, 0], [250000, 0.02], [Infinity, 0.05]]; let t = 0, lo = 0; for (let i = 0; i < b.length && p > lo; i++) { const s = Math.min(p, b[i][0]) - lo; if (s > 0) t += s * b[i][1]; lo = b[i][0]; } return Math.floor(t + 1e-6); }
function plR3CyRows(d) {
  const sd = plR3CySdlt(d.p), got = d.r * (52 - d.v) / 52, net = got - d.c, cost = d.p + sd + d.l;
  const minus = (n) => (Math.round(n) ? "-" + plR3Gbp(n) : plR3Gbp(0));
  const rows = [["A full year's rent", plR3Gbp(d.r)], ["Lost to empty weeks", minus(d.r - got)], ["Running costs", minus(d.c)], ["Net income a year", plR3Gbp(net), 1], ["Stamp duty, non-residential rates", plR3Gbp(sd)], ["Total cost to buy", plR3Gbp(cost)]];
  return { g: d.p ? (d.r / d.p * 100).toFixed(2) + "%" : "0%", n: d.p && cost ? (net / cost * 100).toFixed(2) + "%" : "0%", rows: rows.map((r) => "<li" + (r[2] ? ' class="t"' : "") + "><span>" + r[0] + "</span><b>" + r[1] + "</b></li>").join("") };
}
const PL_R3_CY_JS = '<script id="plr3-cy">(function(){if(window.__plr3cy)return;window.__plr3cy=1;var D=document;' +
  'function $(i){return D.getElementById("gc-"+i)}' +
  'function num(i){var e=$(i);if(!e)return 0;var v=parseFloat(String(e.value).replace(/[^0-9.]/g,""));return isFinite(v)&&v>0?v:0}' +
  'function gbp(n){var neg=n<0;n=Math.round(Math.abs(n));return (neg?"-\\u00a3":"\\u00a3")+String(n).replace(/\\B(?=(\\d{3})+(?!\\d))/g,",")}' +
  'function minus(n){return Math.round(n)?"-"+gbp(n):gbp(0)}' +
  'function pct(n){return (isFinite(n)?n:0).toFixed(2)+"%"}' +
  'function sdlt(p){var b=[[150000,0],[250000,0.02],[Infinity,0.05]],t=0,lo=0;for(var i=0;i<b.length&&p>lo;i++){var s=Math.min(p,b[i][0])-lo;if(s>0)t+=s*b[i][1];lo=b[i][0]}return Math.floor(t+1e-6)}' +
  'function set(i,t){var e=$(i);if(e)e.textContent=t}' +
  'function calc(){var g=D.getElementById("gc");if(!g||g.getAttribute("data-k")!=="cyield")return;' +
  'var p=num("p"),rent=num("r"),v=Math.min(num("v"),52),c=num("c"),l=num("l"),sd=$("sd")&&$("sd").checked?sdlt(p):0,got=rent*(52-v)/52,net=got-c,cost=p+sd+l;' +
  'set("g",p?pct(rent/p*100):"0%");set("n",p&&cost?pct(net/cost*100):"0%");' +
  'var ul=$("rows");if(!ul)return;ul.textContent="";' +
  '[["A full year\'s rent",gbp(rent)],["Lost to empty weeks",minus(rent-got)],["Running costs",minus(c)],["Net income a year",gbp(net),1],["Stamp duty, non-residential rates",gbp(sd)],["Total cost to buy",gbp(cost)]].forEach(function(r){var li=D.createElement("li"),s=D.createElement("span"),b=D.createElement("b");if(r[2])li.className="t";s.textContent=r[0];b.textContent=r[1];li.appendChild(s);li.appendChild(b);ul.appendChild(li)})}' +
  'function later(){setTimeout(calc,0)}' +
  '["input","change","click","focusout"].forEach(function(t){D.addEventListener(t,later)});' +
  'if(D.readyState==="loading")D.addEventListener("DOMContentLoaded",calc);else calc();setTimeout(calc,1600)})();</script>';
function plR3CYield(path, html) {
  if (PL_R3_CY_PATHS.indexOf(path) < 0 || html.indexOf("plr3-cy") >= 0) return html;
  const s = html.indexOf('<section class="gc" id="gc" data-k="yield"');
  if (s < 0) return html;
  const e = html.indexOf("</section>", s);
  if (e < 0) return html;
  const d = PL_R3_CY_DEF, f = plR3CyRows(d);
  const sec = plR3Swap(html.slice(s, e + 10), [
    ['data-k="yield"', 'data-k="cyield"'],
    ['<h2 class="gc-h" id="gc-title">Investing with us: the rental yield</h2>', '<h2 class="gc-h" id="gc-title">Commercial property: the rental yield</h2>'],
    ['<p class="gc-p">Slide to the price and the rent. Before mortgage costs and income tax.</p>', '<p class="gc-p">Slide to the price and the yearly rent. Stamp duty is at the non-residential rates. Before mortgage costs and tax.</p>'],
    ['<span>Monthly rent <b data-gc-show="r" data-gc-money="1"></b></span><input type="range" data-gc-for="r" min="300" max="3000" step="25" value="850">', '<span>Yearly rent <b data-gc-show="r" data-gc-money="1">' + plR3Gbp(d.r) + '</b></span><input type="range" data-gc-for="r" min="2000" max="60000" step="500" value="' + d.r + '">'],
    ['<label>Monthly rent<span class="gc-in"><span>&pound;</span><input type="text" inputmode="numeric" id="gc-r" value="850" data-m="1">', '<label>Yearly rent<span class="gc-in"><span>&pound;</span><input type="text" inputmode="numeric" id="gc-r" value="' + plR3Gbp(d.r).slice(1) + '" data-m="1">'],
    ["<span>Include stamp duty at the additional property rate</span>", "<span>Include stamp duty at non-residential rates</span>"],
    ['<b id="gc-g">0%</b>', '<b id="gc-g">' + f.g + "</b>"],
    ['<b id="gc-n">0%</b>', '<b id="gc-n">' + f.n + "</b>"],
    ['<ul class="gc-rows" id="gc-rows"></ul>', '<ul class="gc-rows" id="gc-rows">' + f.rows + "</ul>"],
  ]);
  if (!sec) return html;
  // the "on its own page" link opens the residential calculator, so it goes; the small print names the rates; the
  // button went to the home-buyer form (/buy#gf): it goes to the commercial enquiry form instead
  let s2 = sec.replace('<a href="/calculators/rental-yield-calculator">Open this calculator on its own page</a> &middot; ', "");
  s2 = s2.replace('<a class="gc-go" id="gc-go" href="/buy#gf">Tell us what you are looking for</a>', '<a class="gc-go" id="gc-go" href="/commercial#gf">Ask about commercial property</a>');
  s2 = s2.replace('<p class="gc-small">A guide, not advice or a quote. Before mortgage costs and income tax.', '<p class="gc-small">A guide, not advice or a quote. Stamp duty on commercial property in England: 0% up to £150,000, 2% from £150,001 to £250,000 and 5% above. Before mortgage costs and tax.');
  return html.slice(0, s) + s2 + PL_R3_CY_JS + html.slice(e + 10);
}

// ---------- 3. commercial fee: /fees tile, /commercial card line, /how-we-market-commercial link ----------
const PL_R3_COM_TILE = '<div class="plr3-com" id="commercial-fee" style="background:#fff;border:1px solid #D8DDE2;border-radius:0;padding:28px;grid-column:span 2;display:grid;grid-template-columns:auto 1fr;gap:24px;align-items:center">' +
  '<div style="font-family:DM Sans,Helvetica,Arial,sans-serif;font-weight:700;font-size:48px;line-height:1">2.4%</div>' +
  '<div><p style="font-weight:700;font-size:15px">Commercial property, with our estate agency</p>' +
  '<p style="font-size:14px;color:#56606A;margin-top:4px;line-height:1.5">of the sale price, including VAT, paid by the seller on completion. <b style="color:#1E2328">Minimum £6,000.</b> No sale, no fee. A 26-week sole agency agreement, then a four-week notice period. Example: a £400,000 sale costs £9,600.</p></div></div>';
function plR3Fees(path, html) {
  if (path !== "/fees" || html.indexOf("plr3-com") >= 0) return html;
  const anchor = '<div style="background:#fff;border:1px solid #D8DDE2;border-radius:0;padding:28px"><p style="font-weight:700;font-size:15px">Auction sellers';
  return plR3Each(html, (t, tpl) => {
    const enc = tpl ? plR3Tpl : String, a = enc(anchor), i = t.indexOf(a);
    if (i < 0) return t;
    const g = t.lastIndexOf("amf-feegrid", i);
    if (g < 0 || i - g > 5000) return t;
    return t.slice(0, i) + enc(PL_R3_COM_TILE) + t.slice(i);
  });
}
// /fees is a bundler page: once loaded it swaps in the copy of the page from its JSON template, and the browser's jump to
// "#commercial-fee" (or "#fee-comparison") is lost, so a link from /commercial landed at the top (on a phone the tile is
// a screen and a half down). A small script in the template copy only (it runs after the swap) scrolls to the target,
// below the fixed header, unless the reader has already scrolled or the target is already in place.
const PL_R3_HASH_JS = '<script id="plr3-hash">(function(){if(window.__plr3hash)return;window.__plr3hash=1;var D=document,h="";' +
  'try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}if(!/^[A-Za-z][A-Za-z0-9_-]{0,60}$/.test(h))return;var moved=0;' +
  'function stop(){moved=1}["wheel","touchstart","keydown"].forEach(function(t){addEventListener(t,stop,{passive:true,once:true})});' +
  'function go(){var e=D.getElementById(h);if(moved||!e)return;var hd=D.querySelector("header"),cs=hd&&getComputedStyle(hd),' +
  'top=(cs&&(cs.position==="fixed"||cs.position==="sticky")?hd.getBoundingClientRect().height:0)+16,r=e.getBoundingClientRect().top;' +
  'if(Math.abs(r-top)>24)scrollTo(0,Math.max(0,r+pageYOffset-top))}' +
  'go();setTimeout(go,350);setTimeout(go,1200);addEventListener("load",go)})();</script>';
function plR3Hash(path, html) {
  if (path !== "/fees" || html.indexOf("plr3-hash") >= 0) return html;
  let done = false;
  const out = plR3Each(html, (t, tpl) => {
    if (!tpl || done) return t;
    const b = t.lastIndexOf("<\\u002Fbody>");
    if (b < 0) return t;
    done = true;
    return t.slice(0, b) + plR3Tpl(PL_R3_HASH_JS) + t.slice(b);
  });
  return done ? out : html;
}
function plR3ComPages(path, html) {
  if (path === "/commercial" && html.indexOf("plr3-cfee") < 0) {
    return html.replace("<h3>Private treaty sale</h3>", () => '<h3>Private treaty sale</h3><p class="plr3-cfee">Our fee: <b>2.4% including VAT, minimum £6,000</b>, paid on completion. <a href="/fees#commercial-fee">See our fees</a></p>');
  }
  if (path === "/how-we-market-commercial") {
    return html.replace('Our commercial fee is on the <a href="/faq">questions page</a>.', () => 'Our commercial fee is 2.4% including VAT, with a minimum of £6,000, paid on completion. Every fee is on our <a href="/fees#commercial-fee">fees page</a>.');
  }
  return html;
}

// ---------- 4. /which-route: commercial and land branches ----------
const PL_R3_EQ_DEFS = "/*plr3-eq*/var plr3Q0=Q.slice(1)," +
  "plr3T=['How soon do you need it sold?',[['No rush, the best price matters most','',{g:2}],['In the next few months','',{}],['As soon as possible, on a fixed date','',{a:2,fast:1}]]]," +
  "plr3QC=[['Is it empty or let?',[['Empty, or it will be when sold','',{vac:1,a:1}],['Let to a tenant','One or more tenants paying rent',{let:1,g:1}],['Partly let','For example a shop that is let, with an empty flat above',{let:1}]]]," +
  "['If it is let, how long is left on the lease?',[['Five years or more','',{g:2}],['Less than five years, or the tenant is leaving','',{a:1,short:1}],['It is not let','',{}]]]," +
  "['What condition is it in?',[['In good order, ready to use','',{g:2}],['Needs some updating','',{}],['Needs major work or has a known problem','Structural problems, fire or flood damage, no working services',{a:2,work:1}]]],plr3T]," +
  "plr3QL=[['Does it have planning permission?',[['Yes, outline or full planning','',{g:2,plan:1}],['Applied for, or pre-application advice','',{}],['No planning','Garden land, a paddock or farmland',{a:1,noplan:1}]]]," +
  "['Can it be reached from a public road?',[['Yes, directly','',{g:1}],['Through a shared drive or a right of way','',{}],['No clear access, or not sure','',{a:2}]]]," +
  "['Are mains services close by?',[['Yes, at or near the boundary','Water, power and drainage',{g:1}],['Some of them, or not sure','',{}],['No, they would need bringing in','',{a:1}]]],plr3T];" +
  "function plr3Br(o){Q=[Q[0]].concat(o&&o.com?plr3QC:o&&o.land?plr3QL:plr3Q0)}" +
  "function plr3Res(){var s={},g=0,a=0;ans.forEach(function(o){for(var k in o){s[k]=(s[k]||0)+o[k]}});g=s.g||0;a=s.a||0;el('eq-step').textContent='Your result';el('eq-bar').style.width='100%';" +
  "var com=!!s.com,kind=a-g>=3?'au':g-a>=3?'ag':'both',why=[],rd,cta;" +
  "if(com){if(kind==='ag')why.push('Let investments and commercial property with a clear market price usually suit a private treaty sale on the open market, advertised on CoStar and NovaLoca to occupiers, investors and developers.');" +
  "if(kind==='au')why.push('Vacant units, short leases and property that needs work often suit auction, where buyers compete on a fixed date.');" +
  "why.push('Commercial and mixed-use property sells through either route. Rent, leases and use class drive the price.');" +
  "rd=[['/guides/commercial-property-costs-tax-and-checks','Commercial property: costs and checks','2 to 3 minute read'],['/guides/commercial-land-and-property-types','Commercial and land guides','Every guide on commercial property and land'],['/how-we-market-commercial','How we market commercial property','Our service']];" +
  "cta=['/commercial#gf','Ask for a free commercial appraisal','/fees#commercial-fee','See our commercial fee']}" +
  "else{if(kind==='ag')why.push('Most plots and small sites suit the open market: we market the site at a guide price and talk to buyers one by one, which leaves time for offers that depend on planning.');" +
  "if(kind==='au')why.push('Land that is hard to value or to mortgage often suits auction, where buyers compete on a set date.');" +
  "why.push('Planning, access and services move the price of land more than the size of the plot.');" +
  "rd=[['/guides/selling-land-without-planning','Selling land without planning','2 to 3 minute read'],['/guides/selling-a-development-site-with-planning','Selling a site with planning','2 to 3 minute read'],['/developers-and-land','Developers and land','How we sell sites']];" +
  "cta=['/developers-and-land#gf','Ask for a free land appraisal','/guides/commercial-land-and-property-types','Commercial and land guides']}" +
  "if(kind==='au'&&s.fast)why.push('A traditional auction gives a fixed timetable: contracts are exchanged when bidding ends and completion usually follows within 28 days.');" +
  "if(kind==='both')why.push('Your answers point both ways. A valuation for both routes, side by side, is the quickest way to decide.');" +
  "var T={ag:['Estate agency looks like your best route','Open market'],au:['Auction is worth a serious look','Auction'],both:['Both routes could work for you','Agency or auction']};" +
  "var h='<div class=\"eq-res\"><span class=\"eq-tag\">'+T[kind][1]+'</span><h3>'+T[kind][0]+'</h3><ul>'+why.map(function(w){return '<li>'+w+'</li>'}).join('')+'</ul>';" +
  "h+='<p class=\"eg-sub\" style=\"font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#56606A;margin:0 0 8px\">Worth reading next</p><div class=\"eq-read\">'+rd.map(function(r){return '<a href=\"'+r[0]+'\">'+r[1]+'<span>'+r[2]+'</span></a>'}).join('')+'</div>';" +
  "h+='<div class=\"eq-cta\"><a href=\"'+cta[0]+'\">'+cta[1]+'</a><a class=\"s\" href=\"'+cta[2]+'\">'+cta[3]+'</a></div>';" +
  "h+='<p class=\"eq-small\">'+(kind!=='ag'?'Our online auctions start around mid 2027. ':'')+'This is a rough guide from five answers, not advice. We look at the property first, then recommend one route in writing, free and with no obligation.</p><button type=\"button\" class=\"eq-back\" id=\"eq-again\">Start again</button></div>';" +
  "box.innerHTML=h;el('eq-again').addEventListener('click',function(){ans=[];q(0)});try{if(window.umami)umami.track('Route check',{result:kind,type:com?'commercial':'land'})}catch(e){}}";
function plR3Route(path, html) {
  if (path !== "/which-route") return html;
  return plR3Script(html, "var Q=[", (code) => {
    if (code.indexOf("/*plr3-eq*/") >= 0) return code;
    const o = plR3Swap(code, [
      ["var el=function(i){return document.getElementById(i)},ans=[],box=el('eq-body');", PL_R3_EQ_DEFS + "var el=function(i){return document.getElementById(i)},ans=[],box=el('eq-body');"],
      ["ans[i]=Q[i][1][+b.getAttribute('data-k')][2];", "ans[i]=Q[i][1][+b.getAttribute('data-k')][2];if(!i)plr3Br(ans[0]);"],
      ["function res(){var s={},g=0,a=0;", "function res(){if(ans[0]&&(ans[0].com||ans[0].land))return plr3Res();var s={},g=0,a=0;"],
    ]);
    return o || code;
  });
}

// ---------- 5. price guide box: part postcodes and the repeated tile ----------
// The price guide script is the same on every page that has the box. Today /price-guide (the only page that looks prices
// up; the town pages' boxes send people there) serves it inline, so this part can change it. The /_po2 optimiser can also
// serve it as the linked bundle /_po2/b1qqdfdc.<hash>.js (it does on the home page and on repeat loads of town pages),
// which Page lift cannot change: if /price-guide ever gets the bundle, this fix stops working. PL_R3_PG_A and PL_R3_PG_B
// are written as Facts fix rules for that reason (no new quote, backslash or tag; each one stops matching once it has run),
// so the same list can go into FF_RULES and then fixes both the inline copy and the bundle. The "/*plr3-pg*/" marker
// makes this part skip a script that Facts fix has already changed.
// No guessing for codes typed without a space: "ST31" or "B60" is looked up as typed. Only when that answer is "outside
// our area", the code is not a real district (B60 Bromsgrove, DY10 Kidderminster, WV16 Bridgnorth and the other real
// districts next to ours are listed, checked against the data service on 23 Dec 2026) and the shorter district has prices
// (ST3) does the message add "Did you mean ST3 1?" with a button; nothing loads until it is pressed.
const PL_R3_PG_REAL = " B40 B48 B49 B50 B60 B61 B80 B95 B96 B97 B98 B99 ST55 WV15 WV16 WV98 WV99 DY10 DY11 DY12 DY13 DY14 CV13 CV36 SY14 SY15 SY16 SY17 SY18 SY19 SY20 SY21 SY22 SY23 SY24 SY25 ";
const PL_R3_PG_ALT = "/*plr3-pg*/function plr3Alt(box,v){var m=box.querySelector('.eg-msg'),k=/^([A-Z]{1,2}[0-9])([0-9])$/.exec(v),said=m?m.textContent:'';" +
  "if(!m||!k||'" + PL_R3_PG_REAL + "'.indexOf(' '+v+' ')>=0)return;" +
  "fetch('/price-guide/data?postcode='+encodeURIComponent(k[1])).then(function(x){return x.json()}).then(function(d){if(!d||d.error||m.textContent!==said)return;" +
  "var alt=k[1]+' '+k[2],btn=document.createElement('button');m.textContent='There is no '+v+' postcode district in our area. Did you mean '+alt+'?';" +
  "btn.type='button';btn.className='plr3-alt';btn.textContent='Show sold prices for '+k[1]+(d.name?' ('+d.name+')':'');" +
  "btn.addEventListener('click',function(){var i=box.querySelector('input');if(i)i.value=alt;run(box,alt)});m.appendChild(btn)}).catch(function(){})}";
// [pattern, replacement] in Facts fix form ($1, $2 = the captured text). A: the look-up, B: the tiles.
const PL_R3_PG_A = [
  [/(window\.__eg=1;)(?!\/\*plr3-pg\*\/)/, "$1" + PL_R3_PG_ALT],
  [/v=v\.toUpperCase\(\)\.replace\(\/\[\^A-Z0-9\]\/g,''\);/, "var plr3In=String(v).toUpperCase().replace(/[^A-Z0-9]+/g,' ').trim(),plr3P=/^([A-Z]{1,2}[0-9][A-Z0-9]?) [0-9][A-Z]?$/.exec(plr3In),plr3Was=plr3P?plr3In:'';v=plr3P?plr3P[1]:plr3In.split(' ').join('');"],
  [/say\(''\);m\.className='eg-msg';render\(box,d\);/, "say(plr3Was?'Showing sold prices for all of '+v+(d.name?' ('+d.name+')':'')+'. For prices near you, enter your full postcode.':'');m.className='eg-msg';render(box,d);"],
  [/(Please try again in a minute\.',true\);)(return\})/, "$1if(d.error==='area')plr3Alt(box,v);$2"],
];
const PL_R3_PG_B = [
  [/(h\+='<div class=")eg-tiles("><div><span>Middle price ')/, "$1eg-tiles'+(st===d.sec?'':' plr3-t2')+'$2"],
  [/('in '\+esc\(stName\))(\)\+', last 12 months<\/span>)/, "$1+' ('+esc(d.name)+')'$2"],
  [/(?<!if\(st===d\.sec\))(h\+='<div><span>Middle price in '\+esc\(d\.district\)\+' \('\+esc\(d\.name\)\+'\)<\/span>)/, "if(st===d.sec)$1"],
];
// Applies a rule list all-or-nothing (null when one pattern is missing).
function plR3Rules(s, list) {
  for (const [re, to] of list) {
    if (!re.test(s)) return null;
    s = s.replace(re, to);
  }
  return s;
}
function plR3Price(html) {
  return plR3Script(html, "window.__eg=1;", (code) => {
    if (code.indexOf("/*plr3-pg*/") >= 0) return code;
    let c = code;
    const look = plR3Rules(c, PL_R3_PG_A);
    if (look) c = look;
    const tiles = plR3Rules(c, PL_R3_PG_B);
    if (tiles) c = tiles;
    if (c === code) return code;
    return c.indexOf("/*plr3-pg*/") >= 0 ? c : "/*plr3-pg*/" + c;
  });
}

// ---------- 6. icon lists on guides: keep a sentence that starts in bold together ----------
function plR3Bold(path, html) {
  if (path.indexOf("/guides/") !== 0 || html.indexOf("<li><b>") < 0) return html;
  return plR3Each(html, (t, tpl) => {
    if (tpl || t.indexOf("<li><b>") < 0) return t;
    // <li><b>Words</b> carrying on in lower case (no "." ":" "!" "?" ending the bold words): one sentence, so the icon
    // list keeps it as one body (an empty first element stops it lifting the bold words into a title)
    return t.replace(/<li>(\s*)<b>([^<]{1,160})<\/b>(?=\s*[a-z(,;])/g, (all, sp, b) => (/[.:!?]\s*$/.test(b) ? all : "<li>" + sp + '<span class="plr3-s"></span><b>' + b + "</b>"));
  });
}

// ---------- 7. tables on phones ----------
function plR3Table(attrs, body) {
  if (/\bclass=/.test(attrs) || body.indexOf("<table") >= 0 || /\b(?:colspan|rowspan)=/.test(body)) return null;
  const rows = body.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/g);
  if (!rows || rows.length < 2) return null;
  const cellsOf = (r) => { const c = []; r.replace(/<(t[hd])\b([^>]*)>([\s\S]*?)<\/t[hd]>/g, (all, tag, at, inner) => { c.push({ tag, at, inner }); return all; }); return c; };
  const head = cellsOf(rows[0]);
  if (head.length < 2 || head.some((c) => c.tag !== "th")) return null;
  const n = head.length;
  // the longest cell, and a rough width the table needs on a phone: the longest word of each column (13px text, about
  // 7.3px a letter, 7.8px in the bold first column, 8.4px in the capitals of the header) plus the cell padding
  const wordOf = (h) => plR3Text(h).split(/[\s\u2010-\u2014-]+/).reduce((m, w) => Math.max(m, w.length), 0);
  const longest = head.map((c) => wordOf(c.inner) * 8.4);
  let maxLen = 0;
  for (let i = 1; i < rows.length; i++) {
    const c = cellsOf(rows[i]);
    if (c.length !== n) return null;
    c.forEach((x, col) => { maxLen = Math.max(maxLen, plR3Text(x.inner).length); longest[col] = Math.max(longest[col], wordOf(x.inner) * (col ? 7.3 : 7.8)); });
  }
  const need = longest.reduce((a, b) => a + b, 0) + n * (n >= 4 ? 12 : 16) + 8;
  // cards: 5 or more columns, 3 or more columns of long text, or words too long to fit the 344px text column at 390
  const cards = n >= 5 || (n >= 3 && (maxLen > 140 || need > 340));
  const labels = head.map((c) => plR3Attr(plR3Text(c.inner)));
  let k = 0;
  const out = body.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/g, (r) => {
    const idx = k++;
    if (idx === 0) {
      if (/^<tr\b[^>]*class=/.test(r)) return r;
      return r.replace(/^<tr\b/, '<tr class="plr3-hd"');
    }
    if (!cards) return r;
    let j = 0;
    return r.replace(/<td\b([^>]*)>/g, (all, at) => {
      const col = j++;
      if (col === 0 || !labels[col] || /data-l=/.test(at)) return all;
      const key = /^(fee|cost\b)/i.test(labels[col]) ? ' class="plr3-key"' : "";
      return "<td" + (key && !/class=/.test(at) ? key : "") + ' data-l="' + labels[col] + '"' + at + ">";
    });
  });
  return { cls: cards ? "plr3-cards" : "plr3-fit" + (n >= 4 ? " plr3-c4" : ""), body: out };
}
function plR3Tables(html) {
  if (html.indexOf("<table") < 0 || html.indexOf("plr3-fit") >= 0 || html.indexOf("plr3-cards") >= 0) return html;
  return plR3Each(html, (t, tpl) => {
    if (tpl || t.indexOf("<table") < 0) return t;
    return t.replace(/<table\b([^>]*)>([\s\S]*?)<\/table>/g, (all, attrs, body, off) => {
      // tables that have their own phone layout (rents and yields, local data, news) are left to it
      if (/class="(?:gi-sc|tp-scroll|nw-tw)"/.test(t.slice(Math.max(0, off - 300), off))) return all;
      const r = plR3Table(attrs, body);
      return r ? '<table class="' + r.cls + '"' + attrs + ">" + r.body + "</table>" : all;
    });
  });
}
// The "Swipe to see more" hint (inline script #ae-ipf) showed for 8px of hidden table: now only for more than 24px.
function plR3Hint(html) {
  const from = "need=m.matches&&e.scrollWidth>e.clientWidth+8;";
  return html.indexOf(from) < 0 ? html : html.split(from).join("need=m.matches&&e.scrollWidth>e.clientWidth+24;");
}

// ---------- 8. guide hubs: "No guides match" ----------
// The message sits in a live region that is always on the page (empty until nothing matches), so screen readers
// announce it when the text arrives (a region that appears at the same moment as its text is often not read out).
const PL_R3_HUB_JS = '<script id="plr3-hub">(function(){if(window.__plr3hub)return;window.__plr3hub=1;var D=document,live=D.querySelector(".plr3-live");if(!live)return;' +
  'function show(on){if(!on){if(live.firstChild)live.textContent="";return}if(live.firstChild)return;' +
  'var p=D.createElement("p"),a=D.createElement("a");p.className="plr3-none";a.href="/guides/";a.textContent="see all our guides";' +
  'p.appendChild(D.createTextNode("No guides match that. Try another word, or "));p.appendChild(a);p.appendChild(D.createTextNode("."));live.appendChild(p)}' +
  '[].forEach.call(D.querySelectorAll("input[data-filter]"),function(inp){inp.addEventListener("input",function(){setTimeout(function(){' +
  'var q=inp.value.trim(),any=[].some.call(D.querySelectorAll(".card[data-t]"),function(c){return !c.classList.contains("hidden")});show(!!q&&!any)},0)})})})();</script>';
function plR3Hub(html) {
  if (html.indexOf("<input data-filter") < 0 || html.indexOf("plr3-live") >= 0) return html;
  const out = html.replace(/(<div class="search"><input data-filter[^>]*><\/div>)/, (all) => all + '<div class="plr3-live" role="status" aria-live="polite"></div>');
  if (out === html) return html;
  const b = out.lastIndexOf("</body>");
  return b < 0 ? out + PL_R3_HUB_JS : out.slice(0, b) + PL_R3_HUB_JS + out.slice(b);
}

// ---------- 9. /property-auction-<place>: "On this page" in page order ----------
function plR3Toc(path, html) {
  if (path.indexOf("/property-auction-") !== 0 || html.indexOf("plr3-toc") >= 0) return html;
  const open = '<div class="box toc"><h3 style="font-size:18px">On this page</h3>';
  const s = html.indexOf(open);
  if (s < 0 || html.indexOf(open, s + 1) >= 0) return html;
  const e = html.indexOf("</div>", s + open.length);
  if (e < 0) return html;
  const inner = html.slice(s + open.length, e), re = /<a href="#([A-Za-z0-9_-]+)">([^<]*)<\/a>/g, items = [];
  let m;
  while ((m = re.exec(inner))) items.push({ id: m[1], text: m[2] });
  if (items.length < 3 || inner.replace(re, "").trim() !== "") return html;
  const pos = (id) => html.indexOf(' id="' + id + '"');
  for (const it of items) if (pos(it.id) < 0 && /^How it works$/i.test(it.text.trim()) && pos("px-how") >= 0) it.id = "px-how";
  const has = (id) => items.some((x) => x.id === id);
  if (pos("gc") >= 0 && !has("gc") && html.indexOf('id="gc" data-k="route"') >= 0) items.push({ id: "gc", text: "Agency or auction: which leaves you more?" });
  const gi = /<h2 id="gi-t">(Buying to let in [^<:]{1,60}):/.exec(html);
  if (gi && pos("invest") >= 0 && !has("invest")) items.push({ id: "invest", text: gi[1] });
  items.forEach((it, k) => { it.p = pos(it.id); it.k = k; });
  items.sort((a, b) => (a.p < 0 ? 1e12 + a.k : a.p) - (b.p < 0 ? 1e12 + b.k : b.p));
  return html.slice(0, s) + open.replace('class="box toc"', 'class="box toc plr3-toc"') + items.map((it) => '<a href="#' + it.id + '">' + it.text + "</a>").join("") + html.slice(e);
}

// ---------- 10. 404 pages ----------
function plR3Is404(html) { return html.indexOf("<title>Page not found | Assured Estates</title>") >= 0; }
function plR3404(html) {
  if (!plR3Is404(html)) return html;
  let out = html;
  // other#7: no town map band on a mistyped town address
  out = out.replace(/<section class="rs-mapband"[^>]*>[\s\S]*?<\/section>/g, "");
  // other#6: the same header and footer links as every other page (social icons left alone)
  const swaps = [
    ['<button class="hx-menu" type="button" aria-expanded="false"', '<button class="hx-menu" type="button" aria-label="Menu" aria-expanded="false"'],
    ["<a href=/auctions#a-near>Auctions near you</a><a href=/auction-terms>Auction terms</a>", "<a href=/auctions#a-near>Auctions near you</a><a href=/auction-guides>Auction guide hub</a><a href=/auction-terms>Auction terms</a>"],
    ["<a href=/auctions/appraisal>Free auction valuation</a><a href=/guides/is-auction-right-for-my-property>", "<a href=/auctions/appraisal>Free auction valuation</a><a href=/auctions/selling-guide>How selling at auction works</a><a href=/guides/is-auction-right-for-my-property>"],
    ["<a href=/guides/how-to-buy-at-auction-step-by-step>How to buy at auction</a><a href=/guides/registering-to-bid>Registering to bid</a><a href=/guides/legal-pack-checklist-for-buyers>", "<a href=/auctions/buying-guide>How to buy at auction</a><a href=/guides/registering-to-bid>Registering to bid</a><a href=/bidder-code-of-conduct>Bidder code of conduct</a><a href=/auction-help>Auction help centre</a><a href=/guides/legal-pack-checklist-for-buyers>"],
    ["<a href=/guides/auction-basics>Auction guides</a>", "<a href=/auction-guides>Auction guides</a>"],
    ['<a href="/auction-terms">Auction terms</a><a href="/privacy">Privacy</a>', '<a href="/auction-terms">Auction terms</a><a href="/bidder-code-of-conduct">Bidder code of conduct</a><a href="/acceptable-use">Acceptable use</a><a href="/privacy">Privacy</a>'],
  ];
  for (const [a, b] of swaps) if (out.indexOf(a) >= 0) out = out.split(a).join(b);
  // the skip link that every other page has
  if (out.indexOf("po2-skip") < 0 && out.indexOf('id="po2-main"') < 0) {
    const bi = out.indexOf("<body>"), mi = bi < 0 ? -1 : out.indexOf("<main>", bi);
    if (bi >= 0 && mi >= 0) out = out.slice(0, bi) + '<body><a class="po2-skip" href="#po2-main">Skip to content</a>' + out.slice(bi + 6, mi) + '<main tabindex="-1" id="po2-main">' + out.slice(mi + 6);
  }
  return out;
}

PL_PARTS.push(function plR3Run(path, html) {
  try {
    if (typeof html !== "string" || html.indexOf("</head>") < 0) return html;
    if (html.indexOf('id="plr3-css"') >= 0) return html; // already done
    let out = html;
    const step = (fn) => { try { const o = fn(out); if (typeof o === "string" && o.length > out.length / 2) out = o; } catch (e) { /* this step leaves the page as it was */ } };
    const p = typeof path === "string" ? path : "";
    step((h) => plR3404(h));
    step((h) => plR3Calc(h));
    step((h) => plR3FeeRow(h));
    step((h) => plR3CYield(p, h));
    step((h) => plR3Fees(p, h));
    step((h) => plR3Hash(p, h));
    step((h) => plR3ComPages(p, h));
    step((h) => plR3Route(p, h));
    step((h) => plR3Price(h));
    step((h) => plR3Bold(p, h));
    step((h) => plR3Tables(h));
    step((h) => plR3Hint(h));
    step((h) => plR3Hub(h));
    step((h) => plR3Toc(p, h));
    const css = '<style id="plr3-css">' + PL_R3_CSS + (plR3Is404(out) ? PL_R3_CSS404 : "") + "</style>";
    // bundler pages carry a second copy of the page (head included) in their JSON template: the style goes in both
    let headDone = false, tplDone = false;
    const done = plR3Each(out, (t, tpl) => {
      if (tpl && !tplDone) {
        const h = t.indexOf("<\\u002Fhead>");
        if (h >= 0) { tplDone = true; return t.slice(0, h) + plR3Tpl(css) + t.slice(h); }
      } else if (!tpl && !headDone) {
        const h = t.indexOf("</head>");
        if (h >= 0) { headDone = true; return t.slice(0, h) + css + t.slice(h); }
      }
      return t;
    });
    return headDone ? done : html;
  } catch (e) { return html; }
});
// ---- part: r4-calcstate.js ----
// Page lift part, round 4 (finding forms-8, 23 Dec 2026): the calculators keep their figures in the address.
// On /calculators and /calculators/* a small script writes every box that differs from its starting value into the
// address (history.replaceState, for example ?gc-p=425000&gc-t=ftb) and reads the values back on load. So a refresh,
// and a link made by "Share this result", show the visitor's own figures instead of the starting example. Back at the
// starting values the address is clean again; anything unexpected in the address is ignored (a number box only takes a number). The canonical link stays
// the plain address. The other half of the fix is the Facts fix rule in facts-fix/src/more/r4-share.js.
const PL_R4CS_JS = "(function(){\n  if(!/^\\/calculators(\\/|$)/.test(location.pathname))return;\n  var RE=/^(gc|sd|sc|av|ab|ry|mg)-[a-z-]+$/,def={},fmt={},t,ready=false;\n  function all(){return [].filter.call(document.querySelectorAll('input[id],select[id]'),function(e){return RE.test(e.id)&&!e.readOnly&&!e.disabled&&e.type!=='hidden'})}\n  function val(e){return e.type==='checkbox'?(e.checked?'1':'0'):String(e.value).replace(/[\\u00a3,\\s]/g,'')}\n  function fire(e,n){e.dispatchEvent(new Event(n,{bubbles:true}))}\n  function write(){if(!ready)return;var q=[];all().forEach(function(e){var v=val(e);if(v!==def[e.id])q.push(e.id+'='+encodeURIComponent(v))});\n    var u=location.pathname+(q.length?'?'+q.join('&'):'')+location.hash;\n    if(u!==location.pathname+location.search+location.hash){try{history.replaceState(history.state,'',u)}catch(x){}}}\n  function later(){clearTimeout(t);t=setTimeout(write,400)}\n  function read(){location.search.slice(1).split('&').forEach(function(kv){var i=kv.indexOf('=');if(i<1)return;var id=kv.slice(0,i),v;try{v=decodeURIComponent(kv.slice(i+1))}catch(x){return}\n    if(!RE.test(id)||!/^[\\w.\\-]{1,12}$/.test(v))return;var e=document.getElementById(id);if(!e||e.readOnly||e.disabled||e.type==='hidden')return;\n    if(e.type==='checkbox'){if(e.checked!==(v==='1')){e.checked=v==='1';fire(e,'input');fire(e,'change')}}\n    else if(e.tagName==='SELECT'){if([].some.call(e.options,function(o){return o.value===v})){e.value=v;fire(e,'input');fire(e,'change')}}\n    else{if(/^\\d*\\.?\\d*$/.test(def[id]||'')&&!/^\\d+(\\.\\d+)?$/.test(v))return;e.value=fmt[id]&&/^\\d+$/.test(v)?Number(v).toLocaleString('en-GB'):v;fire(e,'input');fire(e,'change')}})}\n  function start(){if(ready)return;all().forEach(function(e){def[e.id]=val(e);fmt[e.id]=/\\d,\\d/.test(e.value)});if(location.search)read();ready=true;\n    document.addEventListener('input',later,true);document.addEventListener('change',later,true);document.addEventListener('click',later,true)}\n  if(document.readyState==='complete')setTimeout(start,300);else window.addEventListener('load',function(){setTimeout(start,300)});\n})();\n";
const PL_R4CS_V = (() => { let h = 5381; for (let i = 0; i < PL_R4CS_JS.length; i++) h = (h * 33 + PL_R4CS_JS.charCodeAt(i)) >>> 0; return h.toString(36); })();
PL_ASSETS["/_pl/r4-calcstate.js"] = ["text/javascript; charset=utf-8", PL_R4CS_JS];
PL_PARTS.push(function plR4CSRun(path, html) {
  try {
    if (typeof html !== "string" || !/^\/calculators(\/[a-z0-9-]+)?$/.test(path)) return html;
    if (html.indexOf("/_pl/r4-calcstate.js") >= 0) return html; // already done
    const b = html.lastIndexOf("</body>");
    if (b < 0) return html;
    return html.slice(0, b) + '<script defer src="/_pl/r4-calcstate.js?v=' + PL_R4CS_V + '"></script>' + html.slice(b);
  } catch (e) { return html; }
});
// ---- part: r4-forms.js ----
// ---- Page lift, part "r4-forms" (plR4f / PL_R4F_): round 4 form and tool behaviour fixes (23 Dec 2026) ----
// From the 23 Dec improvement search (finding ids in brackets). Each fix is a small script before </body> (one
// <script id="plr4f-js"> per page, holding only the pieces that page needs; on the five bundler pages the
// security-check piece is a second script, id="plr4f-js0", in the loading shell), one small <style id="plr4f-css">
// on the two kinds of page that need it, and one exact swap of the shared "Swipe to see more" script. Running the
// part twice changes nothing, a step that is unsure leaves the page as it was, and nothing here sends a form.
//  1. Swipe hint (speed-12, speed-v1), every page. The inline script that puts "Swipe to see more" above wide tables on
//     phones watched the whole page and measured every table again after every change to the page, and printed the
//     hint two or three times when another script had added a class to it. The script is swapped for one that reads
//     all tables first and writes afterwards, measures again only when a table is added, a table changes size, the
//     window is resized or the page finishes loading, and knows its own hint whatever classes it has been given.
//     The swap is exact (only the "how many hidden pixels" number may differ): if the script on the page is not the
//     one known here, it is left alone. The other Workers copy the page frame, so they get it with the frame.
//  2. Security check that cannot load (gaps-1), every page with the valuation form (#gf-form), the instant
//     valuation (#iv-2) and the form on /sell and /probate-property-auction (class lb-form). The form waited 10 to
//     12 seconds and then asked the visitor to complete a check that was not on
//     the screen. Now, when the check's script has failed to load, the visitor is told at once to call or WhatsApp
//     (both are links; the WhatsApp link opens the way the r4-menu part makes every WhatsApp link open); when the wait
//     ends with no check loaded, the same message replaces the old sentence. The old sentence stays for the case it
//     fits: the check is on the screen and waiting.
//  3. /which-route (a11y-8, forms-19, journeys-7): the answers are a named group ("Question 2 of 5" and the
//     question), so a screen reader reads the question when focus lands on the first answer; the keyboard goes to the
//     result heading when the result appears and to the first answer after "Start again" or "Back"; and "Our online
//     auctions start around mid 2027." moves from the small print under the buttons to just under the result
//     heading, in the same small style.
//  4. /commercial (journeys-v2): a link to /commercial#gf landed above the form, because the rents table is added
//     after the browser has jumped. The page now settles on the form until the visitor scrolls, taps or types.
//  5. /contact, /instruct, /register (forms-6, forms-18, forms-v2, forms-20, forms-17 and links-v1): before a send
//     the postcode must be a full UK postcode (the valuation form's own pattern and words) and is tidied to
//     "ST4 5AB"; /contact checks the phone as the valuation form does (/register and /instruct keep their own phone
//     check); a visit day that is a Sunday or outside the days the date box allows stops the send, with the reason
//     under the box; an error under a box that has been put right is cleared; /register follows #buyer, #seller and
//     #auction when only that part of the address changes.
//  6. /fees and /sell (forms-19): the fee box tells screen readers its new answer about a second after the last
//     change ("Total fee £3,300. You receive £271,700."), through one hidden status line.
//  7. Town pages (a11y-10): the hidden tick box behind "Show all postcodes" sits at the foot of the chart beside its
//     visible label, so the browser scrolls the label and its focus ring into view.
// UNDO: delete this file (nothing else refers to it).

// ---------- 1. swipe hint ----------
// The script as the site sends it today, cut at the number of hidden pixels that earn a hint (8, or 24 after r3-fixes).
const PL_R4F_HINT_A = "(function(){if(window.__aeIpf)return;window.__aeIpf=1;try{var m=window.matchMedia('(max-width:600px)'),t=0;function go(){t=0;var c=document.querySelectorAll('elevenlabs-convai'),b=document.querySelectorAll('table'),i,e,p,has,need;for(i=0;i<c.length;i++){e=c[i];if(m.matches){if(e.getAttribute('variant')!=='tiny')e.setAttribute('variant','tiny')}else if(e.getAttribute('variant')==='tiny')e.removeAttribute('variant')}for(i=0;i<b.length;i++){e=b[i];p=e.previousElementSibling;has=!!p&&p.className==='ae-swipe';need=m.matches&&e.scrollWidth>e.clientWidth+";
const PL_R4F_HINT_B = ";if(need&&!has){p=document.createElement('p');p.className='ae-swipe';p.setAttribute('aria-hidden','true');p.textContent='Swipe to see more \u2192';e.parentNode.insertBefore(p,e)}else if(!need&&has){p.parentNode.removeChild(p)}}}function q(){if(!t)t=setTimeout(go,150)}new MutationObserver(q).observe(document.documentElement,{childList:true,subtree:true});window.addEventListener('resize',q);window.addEventListener('load',q);q()}catch(e){}})();";
// The replacement. No double quote, backslash or closing tag in it, so the same text is right inside the JSON
// template of a bundler page. go() reads every table before it writes anything; q() asks for one go() 150ms later.
const PL_R4F_HINT_NEW_A = "(function(){if(window.__aeIpf)return;window.__aeIpf=1;try{var m=window.matchMedia('(max-width:600px)'),t=0,seen=typeof WeakSet==='function'?new WeakSet():null,ro=seen&&typeof ResizeObserver==='function'?new ResizeObserver(q):null;" +
  "function mine(p){return !!p&&!!p.classList&&p.classList.contains('ae-swipe')}" +
  "function go(){t=0;var c=document.querySelectorAll('elevenlabs-convai'),b=document.querySelectorAll('table'),i,e,p,has,w=[];" +
  "for(i=0;i<c.length;i++){e=c[i];if(m.matches){if(e.getAttribute('variant')!=='tiny')e.setAttribute('variant','tiny')}else if(e.getAttribute('variant')==='tiny')e.removeAttribute('variant')}" +
  "for(i=0;i<b.length;i++){e=b[i];w.push(m.matches&&e.scrollWidth>e.clientWidth+";
const PL_R4F_HINT_NEW_B = ");if(ro&&!seen.has(e)){seen.add(e);ro.observe(e)}}" +
  "for(i=0;i<b.length;i++){e=b[i];p=e.previousElementSibling;has=mine(p);while(has&&mine(p.previousElementSibling))p.parentNode.removeChild(p.previousElementSibling);" +
  "if(w[i]&&!has){p=document.createElement('p');p.className='ae-swipe';p.setAttribute('aria-hidden','true');p.textContent='Swipe to see more \u2192';e.parentNode.insertBefore(p,e)}else if(!w[i]&&has){p.parentNode.removeChild(p)}}}" +
  "function q(){if(!t)t=setTimeout(go,150)}" +
  "function hit(r){for(var i=0;i<r.length;i++){var g=r[i].target,k=g?g.nodeName:'',a=r[i].addedNodes,j,n;if(k==='TBODY'||k==='TR'||k==='TABLE'||k==='THEAD'){q();return}" +
  "for(j=0;j<a.length;j++){n=a[j];if(n.nodeType===1&&(n.nodeName==='TABLE'||n.nodeName==='ELEVENLABS-CONVAI'||(n.firstElementChild&&n.querySelector('table,elevenlabs-convai')))){q();return}}}}" +
  "new MutationObserver(hit).observe(document,{childList:true,subtree:true});window.addEventListener('resize',q);window.addEventListener('load',q);q()}catch(e){}})();";
// at: where the script first starts in the page (from indexOf). Every copy is swapped (a bundler page has two).
function plR4fHint(html, at) {
  let out = "", pos = 0, n = 0;
  while (at >= 0) {
    const s = at + PL_R4F_HINT_A.length;
    let e = s;
    while (e < s + 3 && html.charCodeAt(e) >= 48 && html.charCodeAt(e) <= 57) e++;
    if (e > s && html.startsWith(PL_R4F_HINT_B, e)) {
      out += html.slice(pos, at) + PL_R4F_HINT_NEW_A + html.slice(s, e) + PL_R4F_HINT_NEW_B;
      pos = e + PL_R4F_HINT_B.length;
      n++;
    } // else: not the script known here, left as it was
    at = html.indexOf(PL_R4F_HINT_A, s);
  }
  return n ? out + html.slice(pos) : html;
}

// ---------- 2. the security check could not load ----------
const PL_R4F_TS_JS = String.raw`(function(){var W=window,D=document;if(W.__plr4fTs)return;W.__plr4fTs=1;
var OLD='Please complete the security check above the button, then press it again.',bad=0;
function link(m,h,t){var a=D.createElement('a');a.href=h;a.textContent=t;m.appendChild(a)}
function put(m){var x=D.createDocumentFragment();x.appendChild(D.createTextNode('We could not run the security check in your browser. Call '));link(x,'tel:+441218150208','0121 815 0208');
x.appendChild(D.createTextNode(' or '));link(x,'https://wa.me/441218150208','WhatsApp us');x.appendChild(D.createTextNode(' and we will take your details.'));m.textContent='';m.appendChild(x);m.hidden=false;
try{var r=m.getBoundingClientRect();if(r.top<96||r.bottom>W.innerHeight-12)m.scrollIntoView({block:'center'})}catch(e){}}
function ours(f){return !!f&&(f.id==='gf-form'||f.id==='iv-2'||(!!f.classList&&f.classList.contains('lb-form')))}
function box(f){return f.id==='iv-2'?D.getElementById('iv-m2'):f.querySelector('.gf-msg,.lb-msg')}
function watch(m){if(m.__plr4f||!W.MutationObserver)return;m.__plr4f=1;new MutationObserver(function(){if(m.textContent===OLD&&!W.turnstile){bad=1;put(m)}}).observe(m,{childList:true,characterData:true,subtree:true})}
W.addEventListener('error',function(e){var s=e&&e.target;if(s&&s.tagName==='SCRIPT'&&String(s.src||'').indexOf('challenges.cloudflare.com/turnstile')>-1)bad=1},true);
W.addEventListener('submit',function(e){try{var f=e.target;if(!ours(f))return;var m=box(f);if(!m)return;
if(bad&&!W.turnstile){e.preventDefault();e.stopImmediatePropagation();put(m);return}
watch(m)}catch(x){}},true)})();`;

// ---------- 3. /which-route ----------
const PL_R4F_EQ_JS = String.raw`(function(){var D=document,b=D.getElementById('eq-body');if(!b||!window.MutationObserver||b.__plr4f)return;b.__plr4f=1;
var first=1,WHEN='Our online auctions start around mid 2027.';
function lost(){var a=D.activeElement;return !a||a===D.body||a===D.documentElement||!a.isConnected}
function foc(x){try{x.focus({preventScroll:true})}catch(e){try{x.focus()}catch(e2){}}}
var kb=0;D.addEventListener('keydown',function(){kb=1},true);D.addEventListener('pointerdown',function(){kb=0},true);
function show(x){try{if(!kb)return;var r=x.getBoundingClientRect(),e=D.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!e||!(e===x||x.contains(e)))x.scrollIntoView({block:'center'})}catch(e2){}}
function f(){try{var q=b.querySelector('.eq-q'),o=b.querySelector('.eq-opts'),r=b.querySelector('.eq-res'),h,s,n,w,x;
if(q&&o){if(!q.id)q.id='eq-qh';if(!o.getAttribute('role')){o.setAttribute('role','group');o.setAttribute('aria-labelledby','eq-step '+q.id)}
if(!first&&lost()){x=o.querySelector('button');if(x){foc(x);show(x)}}}
if(r){h=r.querySelector('h3');if(h&&!h.hasAttribute('tabindex')){h.setAttribute('tabindex','-1');
s=r.querySelector('p.eq-small');n=s&&s.firstChild;
if(n&&n.nodeType===3&&n.nodeValue.indexOf(WHEN)===0&&!r.querySelector('.plr4f-when')){w=D.createElement('p');w.className='eq-small plr4f-when';w.textContent=WHEN;h.parentNode.insertBefore(w,h.nextSibling);n.nodeValue=n.nodeValue.slice(WHEN.length).replace(/^\s+/,'')}
if(!first&&lost())foc(h)}}
first=0}catch(e){}}
new MutationObserver(f).observe(b,{childList:true});f()})();`;

// ---------- 4. /commercial#gf ----------
const PL_R4F_HASH_JS = String.raw`(function(){var W=window,D=document;if(W.__plr4fHash)return;W.__plr4fHash=1;var h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}
if(!/^[A-Za-z][A-Za-z0-9_-]{0,60}$/.test(h))return;try{var nv=W.performance&&performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];if(nv&&nv.type&&nv.type!=='navigate')return}catch(e){}var moved=0,ro=null;
function stop(){moved=1;if(ro){try{ro.disconnect()}catch(e){}ro=null}}
['wheel','touchstart','keydown','mousedown'].forEach(function(t){W.addEventListener(t,stop,{passive:true,once:true})});
function go(){var e=D.getElementById(h);if(moved||!e)return;var m=(parseFloat(getComputedStyle(e).scrollMarginTop)||0)+(parseFloat(getComputedStyle(D.documentElement).scrollPaddingTop)||0),r=e.getBoundingClientRect().top;if(Math.abs(r-m)>24)e.scrollIntoView()}
setTimeout(go,350);setTimeout(go,1200);W.addEventListener('load',function(){go();setTimeout(go,600)});
try{if(W.ResizeObserver&&D.body){ro=new ResizeObserver(function(){setTimeout(go,60)});ro.observe(D.body)}}catch(e){}
setTimeout(stop,10000)})();`;

// ---------- 5. /contact, /instruct, /register ----------
const PL_R4F_FORM_JS = String.raw`(function(){var W=window,D=document;if(W.__plr4fFm)return;W.__plr4fFm=1;
var FORMS='form.rg-form,#bj-instruct,#aec-form',WRAP='.rg-f,.bj-ff,.aec-ff',MSG='.rg-err,em',EMAIL=/^[^@\s]+@[^@\s]+\.[^@\s]+$/,
PC=/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/,PCMSG='Please enter the full postcode of the property, for example ST4 5AB.';
function wrap(i){return i&&i.closest?i.closest(WRAP):null}
function note(w){return w?w.querySelector(MSG):null}
[].forEach.call(D.querySelectorAll(FORMS),function(f){[].forEach.call(f.querySelectorAll(MSG),function(m){m.__o=m.textContent})});
function mark(i,msg){var w=wrap(i),m=note(w);if(w)w.classList.add('bad');if(m&&msg)m.textContent=msg;i.setAttribute('aria-invalid','true')}
var day=D.getElementById('s-vday'),dw=wrap(day),dm=note(dw),SUN=dm?dm.textContent:'';
function days(){var n=60;try{var p=day.max.split('-'),t=new Date();n=Math.round((new Date(+p[0],p[1]-1,+p[2])-new Date(t.getFullYear(),t.getMonth(),t.getDate()))/864e5)||60}catch(e){}return n}
function dayBad(){if(!day||!day.value)return '';var p=day.value.split('-');if(p.length!==3)return '';
if((day.min&&day.value<day.min)||(day.max&&day.value>day.max))return 'out';return new Date(+p[0],p[1]-1,+p[2]).getDay()===0?'sun':''}
function dayShow(){var b=dayBad();if(dw)dw.classList.toggle('bad',!!b);if(dm){dm.textContent=b==='out'?'Please pick a day within the next '+days()+' days, Monday to Saturday.':SUN;dm.style.display=b?'block':''}
if(b)day.setAttribute('aria-invalid','true');else day.removeAttribute('aria-invalid');return b}
if(day&&dw)day.addEventListener('change',dayShow);
W.addEventListener('submit',function(e){try{var f=e.target;if(!f||!f.matches||!f.matches(FORMS))return;
if(f.id==='aec-form'){var c=f.querySelector('input[name=topic]:checked');if(c&&c.value==='else')return}
var stop=false,ph=f.querySelector('input[name=phone]'),pc=f.querySelector('input[name=postcode]'),n,x;
[].forEach.call(f.querySelectorAll('[required]'),function(i){if(i.disabled)return;var w=wrap(i),m=note(w),v=String(i.value||'').trim();if(!w)return;
if(m&&m.__o!=null)m.textContent=m.__o;w.classList.toggle('bad',!v||(i.type==='email'&&!EMAIL.test(v)));i.removeAttribute('aria-invalid')});
if(ph&&!ph.disabled&&ph.value.trim()){n=ph.value.replace(/\D/g,'').length;
if(f.id==='aec-form'){if(n<10){mark(ph,'Please check your phone number.');stop=true}}
else if(n<10||n>15){mark(ph,'Please enter a full phone number, including the area code.');stop=true}}
if(pc&&!pc.disabled&&pc.value.trim()){x=pc.value.trim();
if(PC.test(x)){x=x.toUpperCase().replace(/\s+/g,'');pc.value=x.slice(0,-3)+' '+x.slice(-3)}else{mark(pc,PCMSG);stop=true}}
if(day&&dw&&f.contains(day)&&dayShow())stop=true;
if(stop){e.preventDefault();e.stopImmediatePropagation();var first=f.querySelector('.bad input:not([disabled]),.bad select:not([disabled]),.bad textarea:not([disabled])');if(first)first.focus()}}catch(x){}},true);
W.addEventListener('hashchange',function(){try{var h=(location.hash||'').slice(1);if(['buyer','seller','auction'].indexOf(h)<0)return;var b=D.querySelector('.rg-tab[data-t='+h+']');if(!b)return;
if(b.getAttribute('aria-selected')!=='true')b.click();b.scrollIntoView({block:'center'})}catch(e){}})})();`;

// ---------- 6. /fees and /sell: the fee box says its new answer ----------
const PL_R4F_FEE_JS = String.raw`(function(){var W=window,D=document;if(W.__plr4fFee)return;W.__plr4fFee=1;
var SEL='input[aria-label="Price in pounds"],input[aria-label="Expected sale price in pounds"]',t=0;
function sec(){var i=D.querySelector(SEL);return i&&i.closest?i.closest('section'):null}
function live(s){var l=D.getElementById('plr4f-fee');if(l&&!s.contains(l)){l.parentNode.removeChild(l);l=null}
if(!l){l=D.createElement('p');l.id='plr4f-fee';l.setAttribute('role','status');l.setAttribute('aria-live','polite');l.style.cssText='position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0';s.appendChild(l)}return l}
function say(){try{var s=sec();if(!s)return;var l=live(s),was=l.textContent,x,a,b,o;x=String(s.innerText||'').replace(/\s+/g,' ');if(was)x=x.split(was).join(' ');
a=/Total fee\s*(-?\u00a3-?[\d,]+)/.exec(x);b=/You receive\s*(-?\u00a3-?[\d,]+)/.exec(x);o=b?((a?'Total fee '+a[1]+'. ':'')+'You receive '+b[1]+'.'):'';
if(o!==was)l.textContent=o}catch(e){}}
function later(e){try{var x=e.target,s=sec();if(!s||!x||!s.contains(x))return;if(e.type==='click'&&!(x.closest&&x.closest('button')))return;live(s);clearTimeout(t);t=setTimeout(say,900)}catch(e2){}}
D.addEventListener('input',later);D.addEventListener('click',later)})();`;

// ---------- CSS ----------
// /which-route: no focus ring on the result heading (focus is put there for screen readers; it is not a control: the
// same as the site does for #po2-main after the skip link), and
// the spacing of the "mid 2027" line under it. Town pages: the hidden "Show all postcodes" tick box goes to the foot
// of the chart, where its visible label is.
const PL_R4F_CSS_EQ = "html .eq .eq-res h3:focus,html .eq .eq-res h3:focus-visible{outline:none!important;box-shadow:none!important}.eq .eq-res p.eq-small.plr4f-when{margin:-6px 0 16px}";
const PL_R4F_CSS_TOWN = "figure.cltw:has(>input.cltw-tg){position:relative}figure.cltw>input.cltw-tg{top:auto!important;bottom:0!important;left:0!important}";

// Text for the JSON page template of bundler pages: quotes escaped, "</" written as "<\u002F".
function plR4fTpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }
// Where the bundler page's JSON template starts and ends ([-1, -1] on every other page).
function plR4fTplSpan(html) {
  const open = '<script type="__bundler/template">', a = html.indexOf(open);
  if (a < 0) return [-1, -1];
  const z = html.indexOf("</script>", a);
  return z < 0 ? [-1, -1] : [a + open.length, z];
}
// Puts a script before the end of the page. On a bundler page (span = its template) it goes at the end of the JSON
// template, whose scripts run once the real page has replaced the loading shell; on every other page before the
// last </body>.
function plR4fBody(html, add, span) {
  if (span[0] >= 0) {
    const b = html.lastIndexOf("<\\u002Fbody>", span[1]);
    if (b > span[0]) return html.slice(0, b) + plR4fTpl(add) + html.slice(b);
  }
  const b = html.lastIndexOf("</body>");
  return b < 0 ? html : html.slice(0, b) + add + html.slice(b);
}

// Speed: this runs on every page view, so the page is searched as little as possible. The swipe-hint script sits in
// the footer; everything this part adds to the body comes after it, so "already done" is looked for from there on,
// and the form is looked for in the body only. A bundler page is known by the loader named in its first lines.
PL_PARTS.push(function plR4fRun(path, html) {
  try {
    if (typeof html !== "string") return html;
    const head = html.indexOf("</head>");
    if (head < 0) return html;
    let out = html, at = html.indexOf(PL_R4F_HINT_A);
    if (at >= 0) { try { const o = plR4fHint(html, at); if (typeof o === "string" && o.length > html.length / 2) out = o; } catch (e) { out = html; } }
    else at = html.indexOf(PL_R4F_HINT_NEW_A);
    if (html.indexOf("plr4f-js", at < 0 ? 0 : at) >= 0) return out; // already done
    const p = typeof path === "string" && path.length > 1 ? path.replace(/\/+$/, "") : "/";
    const bundler = html.lastIndexOf("__bundler", 8192) >= 0;
    const js = [];
    let css = "";
    // The forms that wait for the security check: the valuation form (#gf-form), the instant valuation (#iv-2) and
    // the form on /sell and the probate auction page (given the class lb-form by its own script).
    const lb = bundler && (html.lastIndexOf("lb-form", 8192) >= 0 || ((p === "/sell" || p === "/probate-property-auction") && html.indexOf("lb-form", 8192) >= 0));
    const ts = lb || html.indexOf('id="gf-form"', head) >= 0 || (bundler && html.indexOf('id=\\"gf-form\\"', head) >= 0) || (p === "/instant-valuation" && html.indexOf('id="iv-2"', head) >= 0);
    if (ts && !bundler) js.push(PL_R4F_TS_JS);
    if (p === "/which-route" && html.indexOf('id="eq-body"', head) >= 0) { js.push(PL_R4F_EQ_JS); css += PL_R4F_CSS_EQ; }
    if (p === "/commercial") js.push(PL_R4F_HASH_JS);
    if (p === "/contact" || p === "/instruct" || p === "/register") js.push(PL_R4F_FORM_JS);
    if (p === "/fees" || p === "/sell") js.push(PL_R4F_FEE_JS);
    if (/^\/estate-agents-[a-z-]+$/.test(p)) css += PL_R4F_CSS_TOWN;
    if (ts && bundler) {
      // On a bundler page the security-check piece goes in the loading shell, not in the page template: it only
      // listens on the window (which outlives the swap of the page) and it has to be listening before the form's own
      // script, which starts inside the template.
      const b = out.lastIndexOf("</body>");
      if (b >= 0) out = out.slice(0, b) + '<script id="plr4f-js0">' + PL_R4F_TS_JS + "</script>" + out.slice(b);
      else js.unshift(PL_R4F_TS_JS);
    }
    if (js.length) {
      const o = plR4fBody(out, '<script id="plr4f-js">' + js.join("\n") + "</script>", bundler ? plR4fTplSpan(out) : [-1, -1]);
      if (o.length > out.length) out = o;
    }
    // the style goes at the end of the head (the head comes before everything changed above, so "head" still points at it)
    if (css && html.lastIndexOf("plr4f-css", head) < 0 && out.startsWith("</head>", head)) out = out.slice(0, head) + '<style id="plr4f-css">' + css + "</style>" + out.slice(head);
    return out;
  } catch (e) { return html; }
});
// ---- part: r4-menu.js ----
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
// ---- part: r4-phone.js ----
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
// ---- part: r4-search.js ----
// ---- Page lift, part "r4-search" (plR4Q / PL_R4Q_): the header search finds the page people mean (23 Dec 2026) ----
// Round 4 findings journeys-3, journeys-4, forms-10, a11y-v1 and a11y-v2 (gaps-6 is the index: tools/search-index.mjs).
// The search box in the header is drawn by an older script of the main Worker (it starts "if(window.__rs)return;").
// That script ranks only by "title starts with / holds the words", shows the groups in a fixed order with "Pages"
// last, and knows nothing of postcodes, spelling slips or Enter. Its source is not in this repository, so this part
// does not edit it. It serves one small script, /_pl/r4-search.js, and adds a loader of a few lines before </body>
// that fetches it the first time someone reaches for the search button (no cost to page views that never search).
// The script reads the same two files as the old one (/search-index.json and /house-prices/sitemap.xml, both cached
// by the browser) and redraws the results each time the old script has drawn them, in the same markup and classes:
//  1. Ranking: an exact title, then a title that starts with the words, then one that holds them, then keywords
//     ("w" in the index), then the description. A "Best match" group comes first on "All": the pages (three at most)
//     that list exactly what was typed among their keywords ("fees" -> Our fees, "auction" -> /auctions, "sold
//     prices" -> price guide, "opening hours" -> contact, "login" -> Log in). The keywords are set in
//     tools/search-index.mjs. A page is listed once (the old script listed 28 reports twice).
//  2. Report pages from the sitemap get their real names ("Estate agent fees in Rugby", not "Estate Agent Fees Rugby").
//  3. A full postcode (ST4 4DT, st44dt) or the start of its second half (B14 7) shows the report for that district
//     and, when the price guide covers it (one GET to /price-guide/data per district typed), "Sold prices around
//     ST4 4DT", which opens the price guide with the postcode filled in (/price-guide?pc=...).
//  4. Nothing found: one wrong, missing, extra or swapped letter in a word of five letters or more, or a missing
//     space, is put right ("valution", "aucton", "stampduty") and the count line says so in plain words ("Nothing
//     found for valution. Showing 41 results for valuation"); after that little words are dropped ("how much does it
//     cost to sell" is looked up as "cost sell"). The words it may be put right to are those of the main pages and
//     the town and district pages, never street names, and the first letter must already be right, so a town we do
//     not cover is not swapped for a street that looks like it ("leeds" is not "needs", "bolton" is not "olton").
//  5. A word that ends in "s" also matches the same word without it (dentists, fees).
//  6. Enter in the box opens the first result, passing over the "Sold property" group unless nothing else is
//     listed ("stoke" opens a page about Stoke-on-Trent, not one sold shop). Tab and Shift+Tab stay inside the
//     open search.
//  7. Filters: the count line gives the number in the list shown ("4 results in Sold property"), the chosen filter
//     keeps the keyboard focus (the old script rebuilt the buttons, which threw focus to the page behind), and Escape
//     returns focus to the search button if it had been lost. "See all" on a list with no filters puts focus on the
//     first result, not in the text box (on a phone the keyboard would open over the list just asked for).
// Round 4 repair (23 Dec 2026, after the checker's report): the two rules in 4, the "Sold property" rule in 6, the
// "See all" focus in 7, "new" is not "news" and an exact keyword comes before its plural in "Best match", and this
// script draws only once it has BOTH lists (a failed read of the report sitemap is tried once more).
// If the script, the index or the report sitemap cannot be loaded, the old search carries on as before. The other
// Workers (/news, /house-prices/*, /auctions/*, /account/*, /local-data) copy the end of a main-site page, so they
// get the loader too.
// Bundler pages (/fees, /sell, ...) hold a second copy of the page in a JSON template: the loader goes into both.
// Names: the constants and functions here start PL_R4Q_ / plR4Q (r4-speed.js has PL_R4S_ / plR4s). The marker id
// "plr4s" and the page flags __plr4s / __plr4sL are kept as first written (r4-speed's marker is "plr4s-tk").
// UNDO: delete this file (nothing else refers to it).
function plR4QClient() {
  var W = window, D = document;
  if (W.__plr4s) return;
  W.__plr4s = 1;
  var SO = ["Sold property", "Areas", "House prices", "Calculators", "Guides", "Auctions", "News", "Pages"];
  var NAMES = { "estate-agents": "Estate agents in ", "house-valuation": "House valuation in ", "sell-house-fast": "Sell your house fast in ", "sell-my-house-fast": "Sell your house fast in ", "estate-agent-fees": "Estate agent fees in ", "list-my-house": "List your house for sale in ", "cash-house-buyers": "Cash house buyers in " };
  var ONE = { "probate-valuation": "Probate valuation of a house or flat", "sell-at-auction": "Selling a property at auction" };
  var STOP = " a an and any are at be can do does for from get have how i in is it me much my need of on or our should the there this to we what when where which who why will with you your ";
  var A = null, B = null, ALL = null, VOC = null, VER = 0, STARTED = false;
  var SK = "", LASTQ = null, SIG = "", DRAWN = -1, TABN = -1, PG = {}, MO = null, MOEL = null, BUSY = false;

  function box() { return D.getElementById("hx-search"); }
  function norm(s) { return String(s == null ? "" : s).toLowerCase().replace(/[^a-z0-9\u00a3 ]+/g, " ").replace(/ +/g, " ").replace(/^ | $/g, ""); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function nice(s) { return s.split("-").map(function (w, i) { return i && /^(on|upon|under|in|le|the|of|and)$/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1); }).join(" "); }
  function place(s) { return nice(s).replace(/ (on|under) /g, "-$1-"); }
  function plural(n, k) { return n + (n === 1 ? " result" : " results") + (k || ""); }

  // ---- the two lists ----
  function prep(x) {
    x.T = norm(x.t);
    x.W = x.w ? "|" + norm(String(x.w).replace(/\|/g, " zzsep ")).replace(/ ?zzsep ?/g, "|") + "|" : "";
    x.s = " " + norm(x.t + " " + (x.d || "") + " " + x.p.replace(/[\/-]/g, " ") + " " + (x.w || "")) + " ";
    x.deep = x.p.split("/").length > 3 ? 0.5 : 0;
    return x;
  }
  function rep(p) {
    var a = p.split("/").filter(Boolean), t, k = "House prices", m;
    if (a[0] === "house-prices" && a[1]) {
      t = a[2] ? nice(a[2]) + ", " + a[1].toUpperCase() + ": sold prices" : "House prices in " + (/^[a-z]{1,2}\d/.test(a[1]) ? a[1].toUpperCase() : place(a[1]));
    } else {
      m = /^(estate-agents|house-valuation|sell-house-fast|sell-my-house-fast|estate-agent-fees|list-my-house|cash-house-buyers)-(.+)$/.exec(a[0] || "");
      t = m ? NAMES[m[1]] + place(m[2]) : (ONE[a[0]] || nice(a.join(" ")));
      k = m ? "Areas" : "Pages";
    }
    return prep({ p: p, t: t, k: k, d: "" });
  }
  function merge() {
    if (!A || !B) return; // both lists or nothing: with the index alone, districts and streets would vanish from the list
    var seen = Object.create(null);
    A.forEach(function (x) { seen[x.p] = 1; });
    ALL = A.concat((B || []).filter(function (x) { return !seen[x.p]; }));
    VOC = null; VER++;
    render();
  }
  // The old script asks for the same two files when the search opens. This waits (a second and a half at most) until
  // its request for a file has finished, so the browser's cache answers this one and nothing is downloaded twice.
  function grab(url, n) {
    return new Promise(function (go) {
      (function wait() {
        var ready = true;
        try { ready = ++n > 25 || !W.performance || !performance.getEntriesByName || performance.getEntriesByName(location.origin + url).length > 0; } catch (e) {}
        if (ready) go(fetch(url)); else setTimeout(wait, 60);
      })();
    });
  }
  function load() {
    var b = box();
    if (STARTED || !b || b.hidden) return;
    STARTED = true;
    grab("/search-index.json", 0).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (a) {
      var out = [];
      (Array.isArray(a) ? a : []).forEach(function (x) { if (x && typeof x.p === "string" && typeof x.t === "string" && x.p.charAt(0) === "/") out.push(prep({ p: x.p, t: x.t, k: SO.indexOf(x.k) >= 0 ? x.k : "Pages", d: typeof x.d === "string" ? x.d : "", w: typeof x.w === "string" ? x.w : "" })); });
      if (!out.length) throw 0;
      A = out; merge();
    }).catch(function () { /* no index: this script stays out and the old search carries on */ });
    reports(0);
  }
  // The district and street reports. A failed read is tried once more after a second. If that fails too, this script
  // stays out, as it does without the index: the old list, which has the reports, carries on.
  function reports(again) {
    grab("/house-prices/sitemap.xml", 0).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (x) {
      var out = [];
      (x.match(/<loc>[^<]+/g) || []).forEach(function (l) { var p = l.slice(5).replace(/^https?:\/\/[^\/]+/, ""); if (p && p.charAt(0) === "/" && p !== "/market-reports") out.push(rep(p)); });
      return out;
    }).then(function (out) { B = out; merge(); }, function () { if (!again) setTimeout(function () { reports(1); }, 1000); });
  }

  // ---- matching ----
  // s starts and ends with a space. A word that ends in "s" also matches the same word without it ("dentists" finds
  // "dentist"), as a whole word only, so "news" does not find "Newcastle".
  // "news" and "mews" are not plurals: without this, "news" would also bring every "New Road" and "New Street".
  function has(s, w) { return s.indexOf(w) >= 0 || (w.length > 3 && w !== "news" && w !== "mews" && w.charAt(w.length - 1) === "s" && s.indexOf(" " + w.slice(0, -1) + " ") >= 0); }
  function find(q) {
    var w = q.split(" ");
    return ALL.filter(function (x) { for (var i = 0; i < w.length; i++) if (!has(x.s, w[i])) return false; return true; });
  }
  function rank(hit, q) {
    var w = q.split(" ");
    hit.forEach(function (x) {
      var T = x.T, i = T.indexOf(q), r, j;
      if (T === q) r = 0;
      else if (i === 0) r = 1;
      else if ((" " + T).indexOf(" " + q) >= 0) r = 2;
      else if (i > 0) r = 3;
      else {
        r = 4;
        for (j = 0; j < w.length; j++) if (!has(" " + T + " ", w[j])) { r = 6; break; }
        if (r === 6) { r = 5; for (j = 0; j < w.length; j++) if (!has(" " + T + " " + x.W.replace(/\|/g, " ") + " ", w[j])) { r = 6; break; } }
      }
      x.r = r + x.deep;
    });
    hit.sort(function (a, b) { return a.r - b.r || a.t.length - b.t.length || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0); });
    return hit;
  }
  // The pages that list exactly what was typed among their keywords ("w" in the index), a final "s" more or less
  // ("auction" finds the page whose keyword is "auctions"; but "new", on the way to "newcastle", is not "news").
  // A page that lists the words as typed comes before one that lists them with the "s" changed ("office": Contact,
  // then Commercial property, whose keyword is "offices"). After that, the earlier the keyword in a page's list, the higher.
  function best(hit, q) {
    var v = [q, q.length > 3 && q.charAt(q.length - 1) === "s" ? q.slice(0, -1) : q === "new" ? q : q + "s"], out = [];
    hit.forEach(function (x, n) {
      var pos = -1, i, at, alt = 0;
      for (i = 0; i < 2 && pos < 0; i++) { at = x.W ? x.W.indexOf("|" + v[i] + "|") : -1; if (at >= 0) { pos = x.W.slice(0, at).split("|").length - 1; alt = i; } }
      if (pos >= 0) out.push({ x: x, pos: pos, n: n, alt: alt });
    });
    out.sort(function (a, b) { return a.alt - b.alt || a.pos - b.pos || a.n - b.n; });
    return out.slice(0, 3).map(function (o) { return o.x; });
  }
  // One letter wrong, missing, extra or swapped with its neighbour.
  function near(a, b) {
    var la = a.length, lb = b.length, i = 0;
    if (la - lb > 1 || lb - la > 1) return false;
    while (i < la && i < lb && a.charAt(i) === b.charAt(i)) i++;
    if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a.charAt(i) === b.charAt(i + 1) && a.charAt(i + 1) === b.charAt(i) && a.slice(i + 2) === b.slice(i + 2));
    return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }
  // The words a slip may be put right to: those in the names and keywords of the main pages and of the town and
  // district pages. The 1,600 street reports are left out, and the first letter has to be right already: with street
  // names in the list a town we do not cover was swapped for a street ("manchester" for Lanchester Way, "leeds" for
  // "needs", "bolton" for Olton).
  function mend(q) {
    var k, ch = false, o;
    if (!VOC) {
      VOC = Object.create(null);
      ALL.forEach(function (x) {
        if (/^\/house-prices\/[^\/]+\/./.test(x.p)) return; // a street report
        (x.T + " " + x.W.replace(/\|/g, " ")).split(" ").forEach(function (t) { if (t.length > 2 && !/\d/.test(t)) VOC[t] = 1; });
      });
    }
    o = q.split(" ").map(function (x) {
      var i;
      if (VOC[x] || x.length < 5 || /\d/.test(x)) return x;
      for (i = 3; i <= x.length - 3; i++) if (VOC[x.slice(0, i)] && VOC[x.slice(i)]) { ch = true; return x.slice(0, i) + " " + x.slice(i); }
      for (k in VOC) if (k.length > 4 && k.charAt(0) === x.charAt(0) && near(x, k)) { ch = true; return k; }
      return x;
    });
    return ch ? o.join(" ") : "";
  }
  // What to show for the words typed: { hit, best, note, was, wait }. "was" is set when a slip was put right: the
  // words as typed, for the count line ("Nothing found for buxton. Showing 6 results for burton").
  function look(q) {
    var full = /^([a-z]{1,2}\d[a-z\d]?) ?(\d[a-z]{2})$/.exec(q), part = full ? null : /^([a-z]{1,2}\d[a-z\d]?) (\d[a-z]?)$/.exec(q);
    var m = full || part, hit, top = [], note = "", was = "", wait = false, fix, w2, d, D2, pc;
    if (m) {
      d = m[1]; D2 = d.toUpperCase();
      hit = rank(ALL.filter(function (x) { return x.s.indexOf(" " + d + " ") >= 0; }), d);
      hit.forEach(function (x) { if (x.p === "/house-prices/" + d) top.push(x); });
      if (full) {
        pc = D2 + " " + m[2].toUpperCase();
        if (PG[d] === undefined) {
          PG[d] = 0;
          fetch("/price-guide/data?postcode=" + encodeURIComponent(D2)).then(function (r) { PG[d] = r.ok ? 1 : -1; VER++; render(); }).catch(function () { PG[d] = -1; VER++; render(); });
        }
        if (PG[d] === 1) top.push({ p: "/price-guide?pc=" + pc.replace(" ", "+"), t: "Sold prices around " + pc, k: "", d: "What homes near this postcode sold for, from HM Land Registry" });
        wait = PG[d] === 0;
      }
      return { hit: hit, best: top, note: hit.length || top.length ? " for " + D2 : "", was: "", wait: wait };
    }
    hit = find(q);
    if (!hit.length) { fix = mend(q); if (fix) { hit = find(fix); if (hit.length) { note = " for " + fix; was = q; q = fix; } } }
    if (!hit.length) {
      w2 = q.split(" ").filter(function (x) { return STOP.indexOf(" " + x + " ") < 0; });
      if (w2.length && w2.length < q.split(" ").length) {
        q = w2.join(" "); hit = find(q);
        if (!hit.length) { fix = mend(q); if (fix) { hit = find(fix); if (hit.length) { note = " for " + fix; was = q; q = fix; } } }
      }
    }
    rank(hit, q);
    return { hit: hit, best: best(hit, q), note: note, was: was, wait: false };
  }

  // ---- drawing (the old script's markup and classes) ----
  function row(x) { return '<a href="' + esc(x.p) + '"><b>' + esc(x.t) + "</b>" + (x.d ? "<span>" + esc(x.d) + "</span>" : "") + "</a>"; }
  function group(res, label, html) {
    var g = D.createElement("div");
    g.className = "hx-search-g"; g.setAttribute("data-r4", "1");
    g.innerHTML = "<p>" + esc(label) + "</p>" + html;
    res.appendChild(g);
  }
  function watch(res) {
    if (!W.MutationObserver || MOEL === res) return;
    if (MO) MO.disconnect();
    MOEL = res;
    MO = new MutationObserver(function () { if (!BUSY) render(); });
    MO.observe(res, { childList: true });
  }
  function ours(res, tabs) {
    return DRAWN >= 0 && !res.querySelector(".hx-search-g:not([data-r4]),.hx-search-0:not([data-r4])") && res.querySelectorAll("[data-r4]").length === DRAWN &&
      tabs.children.length === TABN && (!TABN || tabs.firstElementChild.hasAttribute("data-r4k"));
  }
  function render() {
    var b = box(), inp, res, tabs, n, pop, q, sig;
    if (!b || b.hidden || !ALL) return; // not open, or the lists are not here yet: the old script's results stay
    inp = D.getElementById("hx-search-q"); res = b.querySelector(".hx-search-res"); tabs = b.querySelector(".hx-search-tabs"); n = b.querySelector(".hx-search-n");
    if (!inp || !res || !tabs || !n) return;
    pop = res.querySelector(".hx-search-pop");
    watch(res);
    q = norm(inp.value);
    if (q !== LASTQ) { SK = ""; LASTQ = q; } // new words start on "All", as before
    sig = q + "\n" + SK + "\n" + VER;
    if (sig === SIG && ours(res, tabs)) return;
    BUSY = true;
    try { draw(res, tabs, n, pop, q); SIG = q + "\n" + SK + "\n" + VER; } catch (e) { DRAWN = -1; }
    BUSY = false;
    if (MO) MO.takeRecords();
  }
  function draw(res, tabs, n, pop, q) {
    var L, by = {}, ks, total, list, say, focusTab, cur, i, want;
    [].forEach.call(res.querySelectorAll(".hx-search-g,.hx-search-0"), function (e) { e.remove(); });
    DRAWN = 0;
    if (q.length < 2) {
      if (pop && pop.hidden) pop.hidden = false;
      if (tabs.firstChild) tabs.innerHTML = "";
      if (n.textContent) n.textContent = "";
      TABN = 0;
      return;
    }
    if (pop && !pop.hidden) pop.hidden = true;
    L = look(q);
    L.hit.forEach(function (x) { (by[x.k] = by[x.k] || []).push(x); });
    ks = SO.filter(function (k) { return by[k]; });
    if (SK && !by[SK]) SK = "";
    total = L.hit.length + L.best.filter(function (x) { return L.hit.indexOf(x) < 0; }).length;
    // filter buttons: changed in place when the same ones are wanted, so the one just pressed keeps the focus
    want = ks.length > 1 ? [["", "All (" + total + ")"]].concat(ks.map(function (k) { return [k, k + " (" + by[k].length + ")"]; })) : [];
    cur = tabs.querySelectorAll("button[data-r4k]");
    if (cur.length !== want.length || tabs.children.length !== want.length || want.some(function (t, j) { return cur[j].getAttribute("data-r4k") !== t[0]; })) {
      focusTab = tabs.contains(D.activeElement);
      tabs.innerHTML = want.map(function (t) { return '<button type="button" data-r4k="' + esc(t[0]) + '"></button>'; }).join("");
      cur = tabs.querySelectorAll("button[data-r4k]");
    }
    for (i = 0; i < want.length; i++) {
      if (cur[i].textContent !== want[i][1]) cur[i].textContent = want[i][1];
      cur[i].classList.toggle("on", want[i][0] === SK);
      cur[i].setAttribute("aria-pressed", want[i][0] === SK ? "true" : "false");
    }
    TABN = want.length;
    if (focusTab && tabs.querySelector("button.on")) tabs.querySelector("button.on").focus();
    say = !total ? (L.wait ? "Searching\u2026" : "") : SK ? plural(by[SK].length, " in " + SK) : (L.was ? "Nothing found for " + L.was + ". Showing " : "") + plural(total, L.note);
    if (n.textContent !== say) n.textContent = say;
    if (!total) {
      if (!L.wait) {
        i = D.createElement("p"); i.className = "hx-search-0"; i.setAttribute("data-r4", "1");
        i.innerHTML = 'Nothing found for that. Try a town, a postcode such as ST4, or a topic such as probate. Or <a href="/contact">ask us</a>.';
        res.appendChild(i); DRAWN = 1;
      }
      return;
    }
    if (!SK && L.best.length) { group(res, "Best match", L.best.map(row).join("")); DRAWN++; }
    (SK ? [SK] : ks).forEach(function (k) {
      var lim = SK ? 60 : 6, a = SK ? by[k] : by[k].filter(function (x) { return L.best.indexOf(x) < 0; });
      if (!a.length) return;
      group(res, k, a.slice(0, lim).map(row).join("") + (a.length > lim ? '<button type="button" class="hx-search-more" data-r4k="' + esc(k) + '">' + (SK ? "Showing the first " + lim : "See all " + by[k].length) + "</button>" : ""));
      DRAWN++;
    });
  }

  // ---- events ----
  D.addEventListener("input", function (e) { if (e.target && e.target.id === "hx-search-q") { load(); render(); } });
  D.addEventListener("click", function (e) {
    var t = e.target, k = t && t.closest ? t.closest("#hx-search .hx-search-tabs button,#hx-search .hx-search-more") : null, b, bx;
    if (t && t.closest && t.closest(".hx-srch")) { setTimeout(function () { load(); render(); }, 0); return; }
    if (!k) return;
    if (k.hasAttribute("data-r4k")) {
      if (SK === k.getAttribute("data-r4k") && !k.classList.contains("on")) return; // "Showing the first 60": only a note
      SK = k.getAttribute("data-r4k"); render();
      b = box(); bx = b && b.querySelector(".hx-search-in");
      if (bx) bx.scrollTop = 0;
    }
    // a filter or "See all" button that was rebuilt loses the focus: put it on the chosen filter. A list with one
    // group has no filters: there it goes to the first result (in the text box a phone would open its keyboard over
    // the list that was just asked for).
    setTimeout(function () {
      var s = box(), on;
      if (!s || s.hidden || (D.activeElement && D.activeElement !== D.body && s.contains(D.activeElement))) return;
      on = s.querySelector(".hx-search-tabs button.on") || s.querySelector(".hx-search-res .hx-search-g a[href]") || D.getElementById("hx-search-q");
      if (on) on.focus();
    }, 0);
  }, true);
  D.addEventListener("keydown", function (e) {
    var b = box(), a, f, i, sb;
    if (!b || b.hidden || e.defaultPrevented) return;
    if (e.key === "Enter" && e.target && e.target.id === "hx-search-q" && !e.isComposing) {
      // the first result, but not one from "Sold property" (the first group) while another group has a result:
      // "stoke" then opens a page about Stoke-on-Trent, not the one sold shop that happens to be listed first
      f = [].filter.call(b.querySelectorAll(".hx-search-res .hx-search-g a[href]"), function (x) { return x.getClientRects().length; });
      a = f.filter(function (x) { var g = x.closest ? x.closest(".hx-search-g") : null, p = g && g.querySelector("p"); return !p || p.textContent !== "Sold property"; })[0] || f[0];
      if (a) { e.preventDefault(); a.click(); }
    } else if (e.key === "Tab") {
      f = [].filter.call(b.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'), function (x) { return x.getClientRects().length; });
      if (!f.length) return;
      i = f.indexOf(D.activeElement);
      if (i < 0 || (e.shiftKey && i === 0) || (!e.shiftKey && i === f.length - 1)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    } else if (e.key === "Escape") {
      sb = [].filter.call(D.querySelectorAll(".hx-srch"), function (x) { return x.getClientRects().length; })[0];
      setTimeout(function () { var s = box(); if (sb && s && s.hidden && (!D.activeElement || D.activeElement === D.body)) sb.focus(); }, 0);
    }
  }, true);
  load();
  render();
}
const PL_R4Q_JS = "(" + plR4QClient.toString() + ")();\n";
const PL_R4Q_V = (() => { let h = 5381; for (let i = 0; i < PL_R4Q_JS.length; i++) h = (h * 33 + PL_R4Q_JS.charCodeAt(i)) >>> 0; return h.toString(36); })();
PL_ASSETS["/_pl/r4-search.js"] = ["text/javascript; charset=utf-8", PL_R4Q_JS];
// The loader: fetches the script the first time the search button (or the open search) is touched, focused or clicked.
const PL_R4Q_TAG = '<script id="plr4s">(function(){if(window.__plr4sL)return;window.__plr4sL=1;var d=document,ev=["pointerdown","focusin","click"],on=0;' +
  'function go(e){var t=e.target;if(on||!t||!t.closest||!t.closest(".hx-srch,#hx-search"))return;on=1;ev.forEach(function(n){d.removeEventListener(n,go,true)});' +
  'var s=d.createElement("script");s.src="/_pl/r4-search.js?v=' + PL_R4Q_V + '";(d.head||d.documentElement).appendChild(s)}' +
  "ev.forEach(function(n){d.addEventListener(n,go,true)})})();</script>";

PL_PARTS.push(function plR4QRun(path, html) {
  try {
    if (typeof html !== "string" || html.indexOf('id="plr4s"') >= 0) return html; // already done
    if (html.indexOf('id="hx-search"') < 0) return html; // no header search on this page
    const b = html.lastIndexOf("</body>");
    if (b < 0) return html;
    let out = html.slice(0, b) + PL_R4Q_TAG + html.slice(b);
    // bundler pages: the same loader at the end of the page copy inside the JSON template
    const open = '<script type="__bundler/template">';
    const t0 = out.indexOf(open), t1 = t0 < 0 ? -1 : out.indexOf("</script>", t0);
    if (t1 > t0) {
      const tb = out.lastIndexOf("<\\u002Fbody>", t1);
      if (tb > t0 && out.slice(t0, t1).indexOf('id=\\"plr4s\\"') < 0) out = out.slice(0, tb) + JSON.stringify(PL_R4Q_TAG).slice(1, -1).split("</").join("<\\u002F") + out.slice(tb);
    }
    return out;
  } catch (e) { return html; }
});
// ---- part: r4-speed.js ----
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
// ---- part: r4-tools.js ----
// ---- Page lift, part "r4-tools" (plR4T / PL_R4T_): round 4 behaviour fixes in tools (23 Dec 2026) ----
// From the 23 Dec search for improvements (findings "forms-5", "forms-23", "forms-9"). Each fix is one small inline
// script before </body> of the page it names; nothing else on the page changes and there is no new style. The sums
// themselves (deposit minimum, stamp duty) are fixed in site-blocks/facts-fix/src/more/r4-tools.js, not here.
//  1. forms-5  /fees and /sell, the fee box ("Price in pounds" / "Expected sale price in pounds"). The box kept only
//              the digits of what was typed, so pence became pounds (250000.75 turned into 25,000,075, a pasted
//              "£250,000.00" into 25,000,000) and "250k" was read as £250. The script tidies the box before the page
//              reads it: pence are dropped, "250k" becomes 250,000 and "1.5m" 1,500,000. Plain typing is not touched
//              (the box is only rewritten when there is a point or a k/m to deal with). After a typed point the next
//              two digits are the pence and are dropped; a space typed before the unit ("1.2 m") keeps them
//              pending, so it gives 1,200,000 (repair after the checker's test: it gave 1,000,000). Both pages are
//              bundler pages: the script is in both copies and listens on window, which the swap to the template
//              copy keeps.
//  2. forms-23 /calculators, the monthly payment calculator. A rate over 25% or a term over 40 years was capped in
//              the sum while the box still showed what was typed, "-3" was worked as 3, and "4,5" as 45 (so 25%).
//              On leaving the rate or term box, the box now shows the figure the calculator uses; a comma between
//              digits ("4,5", also "4, 5") is read as a decimal point. The caps (25 and 40) are the calculator's own.
//  3. forms-9  /price-guide. When the exact postcode has no sales the result opened on the empty tab ("In B1 1AA
//              (0)") with the nearby sales one tab along: it now opens on the first tab that has sales. And a
//              refresh (or Back) lost the result: the postcode is now kept in the page's history entry
//              (history.state, not the address: "The postcode is never put in the address bar", engagement block)
//              and looked up again when that same entry is loaded again. A new visit to the page starts empty as before.
// Idempotent (script ids "plr4t-…"), never throws, and only acts on the pages named above.
// UNDO: delete this file (nothing else refers to it).
const PL_R4T_FEE_JS = "(function(){if(window.__plr4fee)return;window.__plr4fee=1;var SEL='input[aria-label=\"Price in pounds\"],input[aria-label=\"Expected sale price in pounds" +
  "\"]';var desc=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value');if(!desc||!desc.set)return;" +
  "function unit(n,u){return String(Math.round(parseFloat(n)*(u.toLowerCase()==='k'?1e3:1e6)))}window.addEventListener('input',function(e){var i=e.target;" +
  "if(!i||!i.matches||!i.matches(SEL))return;var raw=String(i.value).replace(/[\\u00a3,\\s]/g,''),st=i.__plr4p,out=null,m,x,t;" +
  "if(st&&raw===st.d&&/\\s$/.test(i.value))return;if(!st)raw=raw.replace(/^0+(?=\\d)/,'');" +
  "if(st&&(m=/^(\\d+)([km]?)$/i.exec(raw))&&m[1].indexOf(st.d)===0&&(m[1].length>st.d.length||m[2])){x=m[1].slice(st.d.length);" +
  "if(m[2]){out=unit(st.d+'.'+(st.f+x||'0'),m[2]);i.__plr4p=null}else if(st.f.length>1&&!st.t)i.__plr4p=null;else{st.f+=x;" +
  "if(st.t&&st.f.length>2){out=i.__plr4j=st.d+st.f;i.__plr4p=null}else out=st.d}}else if((m=/^(\\d+)\\.(\\d*)$/.exec(raw))){t=/^[1-9]\\d{0,2}$/.test(m[1])||m" +
  "[1]===i.__plr4j;if(t&&m[2].length===3){i.__plr4p=null;i.__plr4j=m[1]+m[2]}else{out=m[1];" +
  "i.__plr4p=m[2]?null:{d:m[1],f:'',t:t}}}else{i.__plr4p=i.__plr4j=null;" +
  "if((m=/^(\\d+(?:\\.\\d+)?)([km])$/i.exec(raw)))out=unit(m[1],m[2])}if(out!==null&&out!==i.value)desc.set.call(i,out);},true);" +
  "window.addEventListener('blur',function(e){var i=e.target;if(i&&i.matches&&i.matches(SEL))i.__plr4p=i.__plr4j=null},true);})();";
const PL_R4T_MORT_JS = "(function(){if(window.__plr4mg)return;window.__plr4mg=1;document.addEventListener('change',function(e){var t=e.target,id=t&&t.id;" +
  "if(id!=='mg-r'&&id!=='mg-y')return;var s=String(t.value).trim();if(s==='')return;s=s.replace(/(\\d),\\s*(\\d)/,'$1.$2');" +
  "var v=parseFloat(s.replace(/[^0-9.]/g,''));if(!isFinite(v)||v<0)v=0;var max=id==='mg-r'?25:40;if(v>max)v=max;var out=String(+v.toFixed(2));" +
  "if(out!==t.value)t.value=out;},true);})();";
const PL_R4T_PG_JS = "(function(){if(window.__plr4pg)return;window.__plr4pg=1;var D=document,box=D.querySelector('.eg-box[data-eg=pg]');if(!box)return;" +
  "var res=box.querySelector('.eg-res'),inp=box.querySelector('input'),fm=box.querySelector('form'),btn=box.querySelector('button');" +
  "if(!res||!inp||!fm)return;function keep(v){try{var s=history.state,o={},k;if(s&&typeof s==='object'){for(k in s)o[k]=s[k]}else if(s!=null)return;" +
  "if(v){if(o.aePg===v)return;o.aePg=v}else{if(!('aePg' in o))return;delete o.aePg;k=null;for(k in o)break;" +
  "if(k===null)o=null}history.replaceState(o,'')}catch(x){}}function seen(){if(res.hidden){keep('');return}var tl=res.querySelector('.eg-tabs');" +
  "if(!tl||tl.__plr4)return;tl.__plr4=1;var tb=tl.querySelectorAll('button'),none=/\\(0\\)\\s*$/,i;if(tb.length>1&&none.test(tb[0].textContent)){for(i=1;" +
  "i<tb.length;i++)if(!none.test(tb[i].textContent)){tb[i].click();break}}keep(String(inp.value).trim().toUpperCase().slice(0,8));" +
  "}try{new MutationObserver(seen).observe(res,{childList:true,attributes:true,attributeFilter:['hidden']})}catch(x){return}if(!res.hidden)seen();" +
  "function back(){try{var s=history.state,v=s&&typeof s==='object'&&typeof s.aePg==='string'?s.aePg:'',now=String(inp.value).trim().toUpperCase();" +
  "if(v&&res.hidden&&(!now||now===v)&&!(btn&&btn.disabled)&&/^[A-Z0-9 ]{2,8}$/.test(v)){inp.value=v;" +
  "fm.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}))}}catch(x){}}if(D.readyState==='complete')setTimeout(back,0);" +
  "else window.addEventListener('load',function(){setTimeout(back,0)});})();";

// Text for the JSON page template of bundler pages: quotes escaped, "</" written as "<\u002F".
function plR4TTpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }

// Puts <script id=…> before </body>; on a bundler page also before the </body> of the copy in its JSON template.
function plR4TAdd(html, id, js) {
  if (html.indexOf(id) >= 0) return html; // already there
  const tag = '<script id="' + id + '">' + js + "</script>";
  const end = html.lastIndexOf("</body>");
  if (end < 0) return html;
  let out = html.slice(0, end) + tag + html.slice(end);
  const open = '<script type="__bundler/template">', a = out.indexOf(open);
  if (a >= 0 && a < end) {
    const z = out.indexOf("</script>", a), b = z < 0 ? -1 : out.lastIndexOf("<\\u002Fbody>", z);
    if (b > a) out = out.slice(0, b) + plR4TTpl(tag) + out.slice(b);
  }
  return out;
}

PL_PARTS.push(function plR4Tools(path, html) {
  try {
    if (typeof html !== "string" || typeof path !== "string") return html;
    if ((path === "/fees" || path === "/sell") && html.indexOf("rice in pounds") >= 0) return plR4TAdd(html, "plr4t-fee", PL_R4T_FEE_JS);
    if (path === "/calculators" && html.indexOf('id="mg-r"') >= 0) return plR4TAdd(html, "plr4t-mort", PL_R4T_MORT_JS);
    if (path === "/price-guide" && html.indexOf('data-eg="pg"') >= 0) return plR4TAdd(html, "plr4t-pg", PL_R4T_PG_JS);
    return html;
  } catch (e) { return html; }
});
// ---- part: r4-visual.js ----
// ---- Page lift part "r4-visual" (plV / PLV_): round 4 changes a visitor would notice (23 Dec 2026) ----
// Approved: Thanby's card "Put the 12 page changes in the pictures live?" = "Yes, all 12" (23 Dec 2026, 20:31 UTC).
// Every item has its own switch below and works on its own.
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
// ---- part: r4-wide.js ----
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
// ---- part: r5-media.js ----
// ---- Page lift part "r5-media" (plM / PLM_): smaller homepage video and sold home photos (23 Dec 2026) ----
// Thanby's card "Use the smaller homepage video and sold home photos?" = "Yes, both" (23 Dec 2026, 20:31 UTC).
// The files are in site-media/small/ (video: libx264 CRF 26 / VP9 CRF 36; photos: NN-m.jpg 780px, NN-t.jpg 400px) and are
// served from this site at /_pl/m/<first 7 letters of the commit>/..., with byte ranges, which Safari needs for video.
//  * Home page: the three <source> addresses of the top video point at the smaller files.
//  * /sold/<home>: phones (up to 700px) take the 780px main photo and the 400px gallery photos. Computers keep the files
//    they have today, and tapping a photo still opens the full-size one.
// OFF SWITCHES: PLM_VIDEO, PLM_PHOTOS. The old files stay where they were, so switching off needs nothing else.
const PLM_VIDEO = true;
const PLM_PHOTOS = true;
const PLM_SHA = "ef112c819275c442506aad272af9bf2a1f0d5055";
const PLM_BASE = "/_pl/m/" + PLM_SHA.slice(0, 7) + "/";
const PLM_RAW = "https://raw.githubusercontent.com/assuredestates/assured-news/" + PLM_SHA + "/site-media/small/";
// every photo that has smaller copies: home -> { number: width of the full-size file }
const PLM_SOLD = {"century-way-halesowen":{"01":1024,"02":1024,"03":1024,"04":1024,"05":1024,"06":1024,"07":1024,"09":1024,"10":1024,"11":1024,"12":1024,"13":1024,"14":1024,"15":1024,"16":1024,"17":1024},"takeaway-unit-basford":{"01":1024,"02":1024,"03":1024,"04":1024,"05":1024},"market-street-longton-3-bed":{"01":1600,"02":1600,"03":1600,"04":1600,"05":1600,"06":1600,"07":1600,"08":1600},"mount-pleasant-redditch-hotel":{"01":1024,"02":1024,"03":1024,"04":1024,"05":1024,"06":576,"07":1024,"08":1024,"09":1024,"10":768,"11":576,"12":576,"13":576,"14":576},"cradley-park-road-netherton":{"01":1200,"02":1200,"03":1200,"04":1200,"05":1200,"06":1200},"shenstone-valley-road-halesowen":{"01":1024,"02":1024,"03":1024,"04":1024,"05":1024,"06":1024,"07":1024,"08":1024,"09":1024,"10":1024,"11":1024},"drayton-road-longton":{"01":1400,"02":1400,"03":1400,"04":1400,"05":1400,"06":1400,"07":1400},"regent-drive-tividale":{"01":1024,"02":1024,"03":1024,"04":1024,"05":1024,"06":1024,"07":1024,"08":1024,"09":1024,"10":1024,"11":1024,"12":1024,"13":1024,"14":1024,"15":1024,"16":1024},"market-street-longton-1-bed":{"01":1600,"02":1600,"03":1600,"04":1600,"05":1600,"06":1600},"foley-street-fenton":{"01":1400,"02":1400,"03":1400,"04":1400,"05":1400,"06":1400},"commercial-building-cradley-heath":{"01":1360},"pitcairn-road-smethwick":{"01":1024,"02":1024,"03":1024,"04":1024,"05":1024,"06":1024,"07":1024,"08":1024,"09":1024,"10":1024,"11":1024,"12":1024,"13":1024},"downing-street-halesowen":{"01":1200,"02":1200,"03":1200,"04":1200,"05":1200,"06":1200,"07":1200,"08":1200,"09":1200,"10":1200,"11":1200},"restaurant-stoke-on-trent":{"01":800,"02":800,"03":800,"04":800,"05":800,"06":800,"07":800,"08":800,"09":800,"10":800,"11":800,"12":800,"13":800}};
const PLM_TYPES = { mp4: "video/mp4", webm: "video/webm", jpg: "image/jpeg" };
// Serves a small file; returns null when the address is not one of ours.
async function plMedia(request, path, ctx) {
  if (path.indexOf(PLM_BASE) !== 0) return null;
  const rel = path.slice(PLM_BASE.length);
  let m = /^video\/(?:hero-b|hero-b-phone)\.(mp4|webm)$/.exec(rel), ext = m && m[1];
  if (!m) { m = /^sold\/([a-z0-9-]+)\/([a-z0-9]+)-[mt]\.jpg$/.exec(rel); if (m && PLM_SOLD[m[1]] && PLM_SOLD[m[1]][m[2]]) ext = "jpg"; }
  if (!ext) return new Response("Not found", { status: 404 });
  const base = { "content-type": PLM_TYPES[ext], "cache-control": "public, max-age=2592000, immutable", "accept-ranges": "bytes", "x-content-type-options": "nosniff" };
  const key = new Request(new URL(request.url).origin + path);
  let cache = null, full = null;
  try { cache = caches.default; full = await cache.match(key); } catch (e) { /* no cache here */ }
  if (!full) {
    const r = await fetch(PLM_RAW + rel, { cf: { cacheTtl: 2592000, cacheEverything: true } });
    if (!r.ok) return new Response("Not available", { status: 502, headers: { "cache-control": "no-store" } });
    full = new Response(await r.arrayBuffer(), { status: 200, headers: base });
    try { if (cache) { const put = cache.put(key, full.clone()); if (ctx && ctx.waitUntil) ctx.waitUntil(put); } } catch (e) { /* served anyway */ }
  }
  if (request.method === "HEAD") return new Response(null, { status: 200, headers: full.headers });
  const rg = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
  if (!rg || (rg[1] === "" && rg[2] === "")) return full;
  const buf = await full.arrayBuffer(), n = buf.byteLength;
  const a = rg[1] === "" ? Math.max(0, n - Number(rg[2])) : Number(rg[1]);
  const b = rg[1] !== "" && rg[2] !== "" ? Math.min(Number(rg[2]), n - 1) : n - 1;
  if (a >= n || a > b) return new Response(null, { status: 416, headers: { "content-range": "bytes */" + n } });
  return new Response(buf.slice(a, b + 1), { status: 206, headers: Object.assign({}, base, { "content-range": "bytes " + a + "-" + b + "/" + n, "content-length": String(b - a + 1) }) });
}
PL_PARTS.push(function plMPages(path, html) {
  if (PLM_VIDEO && path === "/") {
    return html.replace(/(<source\b[^>]*\bsrc=")\/site-video\/(hero-b(?:-phone)?\.(?:mp4|webm))(?:\?v=\d+)?"/g, (m, a, f) => a + PLM_BASE + "video/" + f + '"');
  }
  if (!PLM_PHOTOS || path.indexOf("/sold/") !== 0) return html;
  // the sizes are set so that phones, whatever their sharpness, take the smaller file, and wider screens the one they have today
  const add = (slug, no, small, big, bw, phone) => ' srcset="' + PLM_BASE + "sold/" + slug + "/" + no + small + ".jpg " + (small === "-m" ? 780 : 400) + "w, " + big + " " + bw + 'w" sizes="(max-width:700px) ' + phone + ', 100vw"';
  html = html.replace(/(<figure class="cs-hero"><img\b)( src="(\/sold-media\/([a-z0-9-]+)\/([a-z0-9]+)\.jpg)")(?![^>]*\bsrcset=)/g, (m, a, s, big, slug, no) => {
    const w = PLM_SOLD[slug] && PLM_SOLD[slug][no];
    return w > 800 ? a + add(slug, no, "-m", big, w, "260px") + ' fetchpriority="high"' + s : m;
  });
  return html.replace(/(<a href="\/sold-media\/[a-z0-9-]+\/[a-z0-9]+\.jpg"><img\b)( src="(\/sold-media\/([a-z0-9-]+)\/([a-z0-9]+)-s\.jpg)")(?![^>]*\bsrcset=)/g, (m, a, s, big, slug, no) =>
    PLM_SOLD[slug] && PLM_SOLD[slug][no] ? a + add(slug, no, "-t", big, 800, "130px") + s : m);
});
// ---- part: search-index.js ----
// ---- Page lift part: header search index (built 2026-12-23 by tools/search-index.mjs; 254 pages) ----
// Serves /search-index.json from the Worker so header search shows today's titles, fees and wording (the old static
// copy had drifted). Rebuild with: node site-blocks/page-lift/tools/search-index.mjs
PL_ASSETS["/search-index.json"] = ["application/json; charset=utf-8", "[{\"p\":\"/\",\"t\":\"Estate Agents and Property Auctions\",\"k\":\"Pages\",\"d\":\"Estate agents for homes and commercial property, and a property auction house, across…\",\"w\":\"homepage|home page|assured estates\"},{\"p\":\"/about\",\"t\":\"About Assured Estates: Why We Started It\",\"k\":\"Pages\",\"d\":\"Started by three landlords. Between us we have over 30 years of experience in property.…\",\"w\":\"about|about us|who we are|team|our team\"},{\"p\":\"/acceptable-use\",\"t\":\"Acceptable use rules for accounts and bidding\",\"k\":\"Pages\",\"d\":\"The rules for everyone with an account on our website or online auction platform: one…\"},{\"p\":\"/accessibility\",\"t\":\"Accessibility statement\",\"k\":\"Pages\",\"d\":\"Our accessibility statement: how the website is built to be usable by everyone, what we…\",\"w\":\"accessibility\"},{\"p\":\"/account/login\",\"t\":\"Log in\",\"k\":\"Pages\",\"d\":\"Log in to your Assured Estates account.\",\"w\":\"login|log in|sign in|signin|account|my account|password\"},{\"p\":\"/anti-harassment\",\"t\":\"Anti-sexual harassment policy and third-party statement\",\"k\":\"Pages\",\"d\":\"Our anti-sexual harassment policy and third-party statement: zero tolerance, what we…\"},{\"p\":\"/anti-money-laundering\",\"t\":\"Anti-money laundering and ID checks\",\"k\":\"Pages\",\"d\":\"Why we check the identity of sellers and buyers under the Money Laundering Regulations,…\"},{\"p\":\"/bidder-code-of-conduct\",\"t\":\"Bidder code of conduct\",\"k\":\"Pages\",\"d\":\"How Assured Estates expects everyone who registers and bids at its timed online property…\"},{\"p\":\"/book-a-valuation\",\"t\":\"Book a Free Valuation Visit\",\"k\":\"Pages\",\"d\":\"Pick a time for a free valuation visit, Monday to Saturday, 8am to 6pm. We send a written…\",\"w\":\"valuation|free valuation|book a valuation|book valuation|valuation visit|home visit\"},{\"p\":\"/buy\",\"t\":\"Buy a Property in Staffordshire and the Midlands\",\"k\":\"Pages\",\"d\":\"Register as a buyer and hear first about new homes and auction lots in Staffordshire and…\",\"w\":\"buy|buying|buyers|register as a buyer\"},{\"p\":\"/commercial\",\"t\":\"Commercial property sales in Staffordshire and the Midlands\",\"k\":\"Pages\",\"d\":\"Sell a shop, office, mixed-use building, land or going concern. A free written appraisal,…\",\"w\":\"commercial|commercial property|shops|offices\"},{\"p\":\"/complaints\",\"t\":\"Complaints procedure\",\"k\":\"Pages\",\"d\":\"Assured Estates complaints procedure: how to complain, our timescales, and how to take…\",\"w\":\"complaints|complain|complaints procedure\"},{\"p\":\"/contact\",\"t\":\"Contact Us: Phone, WhatsApp and Email\",\"k\":\"Pages\",\"d\":\"Phone number 0121 815 0208, WhatsApp or email. Opening hours 8am to 6pm, Monday to Saturday.\",\"w\":\"contact|contact us|phone|phone number|telephone|telephone number|call|call us|opening hours|opening times|hours|email|email address|whatsapp|address|office\"},{\"p\":\"/cookies\",\"t\":\"Cookie notice\",\"k\":\"Pages\",\"d\":\"Cookie notice for the Assured Estates website: no advertising or tracking cookies, the few…\",\"w\":\"cookies|cookie policy\"},{\"p\":\"/developers-and-land\",\"t\":\"Sell Land and Development Sites\",\"k\":\"Pages\",\"d\":\"Sell land, development sites, conversions and new homes across Staffordshire and the…\",\"w\":\"land|developers|development sites|plots\"},{\"p\":\"/estate-agency\",\"t\":\"Estate Agency: Sell on the Open Market, Every Fee Published\",\"k\":\"Pages\",\"d\":\"Sell your home on the open market with every fee published and no sale, no fee. Free…\",\"w\":\"estate agency|estate agents|open market\"},{\"p\":\"/fees\",\"t\":\"Our fees\",\"k\":\"Pages\",\"d\":\"Estate agency 1.2%, no sale no fee. Auction: from £350 for sellers; buyer fees shown on…\",\"w\":\"fees|our fees|estate agent fees|costs|commission|charges|price list|how much|vat|withdrawal fee|buyer fee|admin fee\"},{\"p\":\"/how-we-market\",\"t\":\"How we market your home\",\"k\":\"Pages\",\"d\":\"Photos, a floor plan, viewings and a Friday update. We use the major property portals,…\"},{\"p\":\"/how-we-market-auction\",\"t\":\"How we market your property at auction\",\"k\":\"Pages\",\"d\":\"Photographs, a legal pack, your own page in our online catalogue and viewings for buyers.…\"},{\"p\":\"/how-we-market-commercial\",\"t\":\"How we market your commercial property\",\"k\":\"Pages\",\"d\":\"Professional photographs, details written for commercial buyers and a Friday update. We…\"},{\"p\":\"/instruct\",\"t\":\"Instruct us online: start your sale\",\"k\":\"Pages\",\"d\":\"Ready to sell your home in Staffordshire or the Midlands? Instruct us online in a few…\",\"w\":\"instruct|instruct us|start my sale\"},{\"p\":\"/landlords-and-investors\",\"t\":\"Selling a Rental Property or Portfolio\",\"k\":\"Pages\",\"d\":\"Selling a rental, an HMO or a portfolio, with tenants in place or vacant, in Staffordshire…\",\"w\":\"landlords|investors\"},{\"p\":\"/legal\",\"t\":\"Company information\",\"k\":\"Pages\",\"d\":\"Company information for Assured Estates, a trading name of Assured Estates Group Limited:…\",\"w\":\"company information|company number|registered office\"},{\"p\":\"/local-data\",\"t\":\"Local Area Facts for Staffordshire and the Midlands\",\"k\":\"Pages\",\"d\":\"Schools and Ofsted results, stations, crime, council tax, air quality, mortgage rates and…\",\"w\":\"local data|local area|local area facts|area facts\"},{\"p\":\"/local-data/air-quality\",\"t\":\"Air Quality by Council in Staffordshire and the Midlands\",\"k\":\"Pages\",\"d\":\"Fine-particle pollution (PM2.5) for 29 council areas across Staffordshire, the West…\",\"w\":\"air quality|pollution\"},{\"p\":\"/local-data/broadband-and-mobile\",\"t\":\"Broadband and Mobile Signal in Staffordshire and the Midlands\",\"k\":\"Pages\",\"d\":\"How many homes can get full fibre, gigabit and superfast broadband, and 4G and 5G signal,…\",\"w\":\"broadband|mobile signal|mobile|internet|fibre|5g|4g\"},{\"p\":\"/local-data/census\",\"t\":\"Census 2021 Town Profiles for Staffordshire and the Midlands\",\"k\":\"Pages\",\"d\":\"Population, median age, homes by type, owning and renting, qualifications and travel to…\",\"w\":\"census|population\"},{\"p\":\"/local-data/commercial-rents\",\"t\":\"Commercial Rents in Birmingham and the Midlands\",\"k\":\"Pages\",\"d\":\"Typical asking rents per square foot for offices, retail and industrial units in…\",\"w\":\"commercial rents|office rents|shop rents\"},{\"p\":\"/local-data/council-tax\",\"t\":\"Council Tax Bands and Charges in Staffordshire and the Midlands\",\"k\":\"Pages\",\"d\":\"This year's council tax for every band, A to H, in 29 council areas across Staffordshire,…\",\"w\":\"council tax|council tax bands\"},{\"p\":\"/local-data/crime\",\"t\":\"Crime by Town in Staffordshire and the Midlands\",\"k\":\"Pages\",\"d\":\"Crimes recorded by police within a mile of 24 town centres in Staffordshire and the…\",\"w\":\"crime|crime rates|police\"},{\"p\":\"/local-data/gps-and-dentists\",\"t\":\"GPs and Dentists in Staffordshire and the Midlands\",\"k\":\"Pages\",\"d\":\"The nearest GP practices and NHS dental practices to the centre of 24 towns across…\",\"w\":\"dentists|gps|gp|doctors|nhs dentists|gp surgery\"},{\"p\":\"/local-data/mortgage-rates\",\"t\":\"Mortgage Rates Today and the Bank of England Base Rate\",\"k\":\"Pages\",\"d\":\"The Bank of England base rate and typical 2-year, 3-year and 5-year fixed mortgage rates…\",\"w\":\"mortgage rates|base rate|interest rates\"},{\"p\":\"/local-data/schools\",\"t\":\"Schools and Ofsted Results in Staffordshire and the Midlands\",\"k\":\"Pages\",\"d\":\"State secondary and primary schools in 24 towns across Staffordshire and the Midlands,…\",\"w\":\"schools|ofsted\"},{\"p\":\"/local-data/stations\",\"t\":\"Train Stations Near Towns in Staffordshire and the Midlands\",\"k\":\"Pages\",\"d\":\"The nearest train stations and West Midlands Metro tram stops to the centre of 24 towns in…\",\"w\":\"stations|train stations|trains|trams|tram stops\"},{\"p\":\"/our-promise\",\"t\":\"Our Promise: 12 Commitments to Every Seller\",\"k\":\"Pages\",\"d\":\"Twelve commitments to every seller: a written valuation, published fees, no sale no fee, a…\",\"w\":\"promise|our promise|commitments\"},{\"p\":\"/privacy\",\"t\":\"Privacy notice\",\"k\":\"Pages\",\"d\":\"Our privacy notice: the personal data we collect from sellers, buyers, bidders and account…\",\"w\":\"privacy|privacy notice|privacy policy|data protection\"},{\"p\":\"/probate-property-auction\",\"t\":\"Probate Property Auction for Inherited Homes\",\"k\":\"Pages\",\"d\":\"How a probate property auction works, selling before the grant, what it costs and the…\"},{\"p\":\"/properties\",\"t\":\"Homes for sale\",\"k\":\"Pages\",\"d\":\"Houses and flats for sale across Staffordshire and the Midlands, with Assured Estates.\"},{\"p\":\"/properties/commercial\",\"t\":\"Commercial property for sale\",\"k\":\"Pages\",\"d\":\"Shops, offices, industrial units, mixed-use buildings and land for sale across…\"},{\"p\":\"/register\",\"t\":\"Register as a Buyer or Seller\",\"k\":\"Pages\",\"d\":\"Tell us what you want to buy, book a free valuation, or register your interest in our…\",\"w\":\"register|sign up|signup|create an account|create account\"},{\"p\":\"/sell\",\"t\":\"Sell your house in Staffordshire & the Midlands\",\"k\":\"Pages\",\"d\":\"Free valuation within 72 hours of our visit. Estate agency with every fee published and no…\",\"w\":\"sell|selling|sell my house|sell my home|sell house\"},{\"p\":\"/sold\",\"t\":\"Recently sold homes and commercial property\",\"k\":\"Pages\",\"d\":\"Homes that have sold and projects delivered by our founders across Staffordshire and the…\",\"w\":\"sold|recently sold|sold property|sold homes\"},{\"p\":\"/terms\",\"t\":\"Website terms of use\",\"k\":\"Pages\",\"d\":\"Terms of use for the Assured Estates website: who runs it, accounts and online bidding,…\"},{\"p\":\"/terms-of-business\",\"t\":\"Terms of business for sellers\",\"k\":\"Pages\",\"d\":\"Our terms for sellers: 1.2% estate agency on a 12-week agreement, auction from £350, and…\",\"w\":\"terms of business\"},{\"p\":\"/traditional-or-conditional-auction\",\"t\":\"Traditional or conditional auction? Pros and cons\",\"k\":\"Pages\",\"d\":\"How traditional and conditional property auctions differ, what each is good and bad at for…\"},{\"p\":\"/areas\",\"t\":\"Areas we cover: Staffordshire and the Midlands\",\"k\":\"Areas\",\"d\":\"Areas we cover across Staffordshire and the Midlands, with local sold prices and every fee…\",\"w\":\"areas|areas we cover|area|where do you cover\"},{\"p\":\"/estate-agents-birmingham\",\"t\":\"Estate agents in Birmingham: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Selling a home in Birmingham? We sell on the open market with every fee published and no…\"},{\"p\":\"/estate-agents-burton-upon-trent\",\"t\":\"Estate agents in Burton upon Trent: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Burton upon Trent, Branston and Uttoxeter. Every fee published and a free…\"},{\"p\":\"/estate-agents-cannock\",\"t\":\"Estate agents in Cannock: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Cannock, Hednesford and Rugeley. Sell your home with every fee published…\"},{\"p\":\"/estate-agents-coventry\",\"t\":\"Estate agents in Coventry: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Selling a home in Coventry? We sell on the open market with every fee published and no…\"},{\"p\":\"/estate-agents-dudley\",\"t\":\"Estate agents in Dudley: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Dudley, Stourbridge, Halesowen and Sedgley. Every fee published and a…\"},{\"p\":\"/estate-agents-leamington-spa\",\"t\":\"Estate agents in Leamington Spa: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Leamington Spa, Warwick and Whitnash. Every fee published and a free…\"},{\"p\":\"/estate-agents-lichfield\",\"t\":\"Estate agents in Lichfield: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Lichfield, Burntwood and the villages. Sell your home with every fee…\"},{\"p\":\"/estate-agents-newcastle-under-lyme\",\"t\":\"Estate agents in Newcastle-under-Lyme: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Newcastle-under-Lyme, Kidsgrove and Keele. Every fee published and a free…\"},{\"p\":\"/estate-agents-nuneaton\",\"t\":\"Estate agents in Nuneaton: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Nuneaton and Bedworth. Sell your home with every fee published and no…\"},{\"p\":\"/estate-agents-rugby\",\"t\":\"Estate agents in Rugby: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Rugby, Bilton, Hillmorton and the villages. Sell your home with every fee…\"},{\"p\":\"/estate-agents-solihull\",\"t\":\"Estate agents in Solihull: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Selling a home in Solihull? We sell on the open market with every fee published and no…\"},{\"p\":\"/estate-agents-stafford\",\"t\":\"Estate agents in Stafford: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Stafford and Stone. Every fee published, a free written valuation and one…\"},{\"p\":\"/estate-agents-staffordshire\",\"t\":\"Independent estate agents in Staffordshire\",\"k\":\"Areas\",\"d\":\"Independent estate agents across Staffordshire. Every fee published, local sold prices and…\"},{\"p\":\"/estate-agents-stoke-on-trent\",\"t\":\"Independent estate agents in Stoke-on-Trent\",\"k\":\"Areas\",\"d\":\"Selling a home in Stoke-on-Trent or Staffordshire? We sell on the open market with every…\"},{\"p\":\"/estate-agents-sutton-coldfield\",\"t\":\"Estate agents in Sutton Coldfield: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Sutton Coldfield, Four Oaks, Walmley and Boldmere. Sell your home with…\"},{\"p\":\"/estate-agents-tamworth\",\"t\":\"Estate agents in Tamworth: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Tamworth, Wilnecote and Fazeley. Sell your home with every fee published,…\"},{\"p\":\"/estate-agents-walsall\",\"t\":\"Estate agents in Walsall: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Selling a home in Walsall? We sell on the open market with every fee published and no…\"},{\"p\":\"/estate-agents-warwickshire\",\"t\":\"Estate agents in Warwickshire: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Selling in Warwickshire? Every fee published, local sold prices and a free valuation…\"},{\"p\":\"/estate-agents-west-bromwich\",\"t\":\"Estate agents in West Bromwich: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in West Bromwich and Sandwell, from Great Barr to Oldbury. Sell your home…\"},{\"p\":\"/estate-agents-wolverhampton\",\"t\":\"Estate agents in Wolverhampton: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Selling in Wolverhampton? Every fee published, local sold prices and a free valuation…\"},{\"p\":\"/property-auction-birmingham\",\"t\":\"Sell your house at auction in Birmingham\",\"k\":\"Areas\",\"d\":\"Sell your house or flat at auction in Birmingham. Free appraisal, first auction around mid…\"},{\"p\":\"/property-auction-burton-upon-trent\",\"t\":\"Sell your house at auction in Burton upon Trent\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Burton upon Trent or Uttoxeter. Free appraisal, first…\"},{\"p\":\"/property-auction-cannock\",\"t\":\"Sell your house at auction in Cannock\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Cannock, Hednesford or Rugeley. Free appraisal, first…\"},{\"p\":\"/property-auction-coventry\",\"t\":\"Sell your house at auction in Coventry\",\"k\":\"Areas\",\"d\":\"Sell your house, flat or HMO at auction in Coventry. Free appraisal, first auction around…\"},{\"p\":\"/property-auction-dudley\",\"t\":\"Sell your house at auction in Dudley\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Dudley, Stourbridge, Halesowen or Brierley Hill. Free…\"},{\"p\":\"/property-auction-leamington-spa\",\"t\":\"Sell your house at auction in Leamington Spa\",\"k\":\"Areas\",\"d\":\"Sell your flat, house or HMO at auction in Leamington Spa, Warwick or Kenilworth. Free…\"},{\"p\":\"/property-auction-lichfield\",\"t\":\"Sell your house at auction in Lichfield\",\"k\":\"Areas\",\"d\":\"Sell your property at auction in Lichfield, Burntwood or the villages. Free appraisal,…\"},{\"p\":\"/property-auction-newcastle-under-lyme\",\"t\":\"Sell your house at auction in Newcastle-under-Lyme\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Newcastle-under-Lyme, Kidsgrove or near Keele. Free…\"},{\"p\":\"/property-auction-nuneaton\",\"t\":\"Sell your house at auction in Nuneaton\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Nuneaton, Bedworth or Bulkington. Free appraisal, first…\"},{\"p\":\"/property-auction-rugby\",\"t\":\"Sell your house at auction in Rugby\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Rugby, Dunchurch or the villages. Free appraisal, first…\"},{\"p\":\"/property-auction-solihull\",\"t\":\"Sell your house at auction in Solihull\",\"k\":\"Areas\",\"d\":\"Sell or buy at auction in Solihull in about eight to ten weeks, or sell on the open market…\"},{\"p\":\"/property-auction-stafford\",\"t\":\"Sell your house at auction in Stafford\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Stafford, Stone or Eccleshall. Free appraisal, first auction…\"},{\"p\":\"/property-auction-staffordshire\",\"t\":\"Sell your house at auction in Staffordshire\",\"k\":\"Areas\",\"d\":\"Sell your property at auction in Staffordshire: houses, cottages, barns and land. Free…\"},{\"p\":\"/property-auction-stoke-on-trent\",\"t\":\"Sell your house at auction in Stoke-on-Trent\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Stoke-on-Trent. Free appraisal, first auction around mid…\"},{\"p\":\"/property-auction-sutton-coldfield\",\"t\":\"Sell your house at auction in Sutton Coldfield\",\"k\":\"Areas\",\"d\":\"Sell your house, bungalow or retirement flat at auction in Sutton Coldfield. Free…\"},{\"p\":\"/property-auction-tamworth\",\"t\":\"Sell your house at auction in Tamworth\",\"k\":\"Areas\",\"d\":\"Sell your house or maisonette at auction in Tamworth. Free appraisal, first auction around…\"},{\"p\":\"/property-auction-walsall\",\"t\":\"Sell your house at auction in Walsall\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Walsall, Bloxwich, Willenhall or Aldridge. Free appraisal,…\"},{\"p\":\"/property-auction-warwickshire\",\"t\":\"Sell your house at auction in Warwickshire\",\"k\":\"Areas\",\"d\":\"Sell your property at auction in Warwickshire: period homes, cottages and land. Free…\"},{\"p\":\"/property-auction-west-bromwich\",\"t\":\"Sell your house at auction in West Bromwich\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in West Bromwich, Smethwick, Oldbury or Tipton. Free appraisal,…\"},{\"p\":\"/property-auction-wolverhampton\",\"t\":\"Sell your house at auction in Wolverhampton\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Wolverhampton. Free appraisal, first auction around mid…\"},{\"p\":\"/auction-guides\",\"t\":\"Auction guides: buying and selling at auction\",\"k\":\"Guides\",\"d\":\"Every Assured Estates auction guide in one place: traditional and conditional auctions…\"},{\"p\":\"/auction-help\",\"t\":\"Auction help centre: answers for bidders\",\"k\":\"Guides\",\"d\":\"Quick answers for bidders at our online property auctions: accounts, ID checks, card…\"},{\"p\":\"/faq\",\"t\":\"Frequently asked questions\",\"k\":\"Guides\",\"d\":\"Answers to common questions: our 1.2% fee, no sale no fee, our 12-week agreement,…\",\"w\":\"faq|faqs|questions|frequently asked questions|how long does it take to sell\"},{\"p\":\"/glossary\",\"t\":\"Property Glossary: Selling, Buying and Auction Terms\",\"k\":\"Guides\",\"d\":\"A plain-English glossary of property terms for sellers and buyers, from agreement in…\",\"w\":\"glossary|jargon\"},{\"p\":\"/guides/\",\"t\":\"Property Guides: Selling, Buying and Auctions\",\"k\":\"Guides\",\"d\":\"Free, plain-English guides to selling, buying and property auctions in Staffordshire and…\",\"w\":\"guides|property guides|advice\"},{\"p\":\"/guides/after-the-hammer-falls\",\"t\":\"After Bidding Ends: Deposit, Exchange and Completion\",\"k\":\"Guides\",\"d\":\"What happens after you win or sell at auction: the 10% deposit, exchange of contracts,…\"},{\"p\":\"/guides/auction-basics\",\"t\":\"Auction basics: how property auctions work\",\"k\":\"Guides\",\"d\":\"How a property auction works, from free valuation and legal pack to auction day and…\"},{\"p\":\"/guides/auction-buyer-fees-compared\",\"t\":\"Auction Buyer Fees Compared: Admin Fees and Buyer Premiums\",\"k\":\"Guides\",\"d\":\"What you pay on top of the winning bid: our buyer fees compared with typical admin fees,…\"},{\"p\":\"/guides/auction-id-checks\",\"t\":\"ID checks at auction: who is checked\",\"k\":\"Guides\",\"d\":\"Who is ID-checked at our auctions, what you need, how long it takes and what it costs: we…\"},{\"p\":\"/guides/auction-seller-fees-compared\",\"t\":\"Auction Fees for Sellers: Auctioneer Commission Compared\",\"k\":\"Guides\",\"d\":\"What it costs to sell at auction: our seller fees compared with typical auction houses.\"},{\"p\":\"/guides/beware-of-quick-sale-companies\",\"t\":\"Quick House Sale Companies: Risks and Alternatives\",\"k\":\"Guides\",\"d\":\"Thinking of a \\\"we buy any house\\\" offer? The risks of quick-sale companies, the checks to…\"},{\"p\":\"/guides/bridging-loans-and-auction-finance\",\"t\":\"Bridging Loans and Auction Finance Explained\",\"k\":\"Guides\",\"d\":\"How bridging loans fund auction purchases and unmortgageable homes: common uses, costs,…\"},{\"p\":\"/guides/buying\",\"t\":\"Buying guides: auction and open market\",\"k\":\"Guides\",\"d\":\"Guides for buyers across Staffordshire and the Midlands, at auction and on the open…\"},{\"p\":\"/guides/buying-a-home-in-stoke-on-trent\",\"t\":\"Buying a home in Stoke-on-Trent and North Staffordshire\",\"k\":\"Guides\",\"d\":\"A buyer's guide to Stoke-on-Trent and North Staffordshire: the six towns, nearby areas…\"},{\"p\":\"/guides/buying-a-rural-home-in-staffordshire\",\"t\":\"Buying a rural home in Staffordshire\",\"k\":\"Guides\",\"d\":\"What to check before buying a rural home in Staffordshire: septic tanks, private water,…\"},{\"p\":\"/guides/buying-at-auction-with-a-mortgage\",\"t\":\"Buying at auction with a mortgage\",\"k\":\"Guides\",\"d\":\"Buying at auction with a mortgage: traditional or conditional lots, what to arrange before…\"},{\"p\":\"/guides/buying-commercial-property-use-classes-and-leases\",\"t\":\"Buying Commercial Property: Use Classes and Leases\",\"k\":\"Guides\",\"d\":\"Buying commercial property: planning use classes, what to check in a commercial lease,…\"},{\"p\":\"/guides/capital-gains-tax-when-you-sell\",\"t\":\"Capital Gains Tax When You Sell a Rental or Inherited Home\",\"k\":\"Guides\",\"d\":\"Capital Gains Tax when selling a rental, inherited or second home: the 18% and 24% rates,…\"},{\"p\":\"/guides/choosing-an-estate-agent\",\"t\":\"How to Choose an Estate Agent: Beyond the Fee\",\"k\":\"Guides\",\"d\":\"Choosing an estate agent: what to ask about fees, tie-in periods, sole agency, portals and…\"},{\"p\":\"/guides/choosing-the-right-survey\",\"t\":\"Which House Survey Do I Need? RICS Levels Explained\",\"k\":\"Guides\",\"d\":\"RICS Level 1, 2 and 3 surveys compared, why a lender's valuation is not a survey, and…\"},{\"p\":\"/guides/coal-mining-searches-stoke-on-trent\",\"t\":\"Coal mining searches in Stoke-on-Trent\",\"k\":\"Guides\",\"d\":\"Why coal mining searches are standard in Stoke-on-Trent and North Staffordshire, what the…\"},{\"p\":\"/guides/commercial-land-and-property-types\",\"t\":\"Commercial, land and property types guides\",\"k\":\"Guides\",\"d\":\"Development sites, commercial property, and houses vs flats vs HMOs: plain-English guides…\"},{\"p\":\"/guides/commercial-property-costs-tax-and-checks\",\"t\":\"Commercial Property Costs, Tax and Building Checks\",\"k\":\"Guides\",\"d\":\"The costs and checks when buying commercial property: VAT and TOGC, Stamp Duty, business…\"},{\"p\":\"/guides/conveyancing-costs-and-delays\",\"t\":\"How Much Does Conveyancing Cost and What Causes Delays?\",\"k\":\"Guides\",\"d\":\"What a conveyancing quote should include for a sale or purchase, the common causes of…\"},{\"p\":\"/guides/conveyancing-for-buyers\",\"t\":\"The Conveyancing Process for Buyers Explained Step by Step\",\"k\":\"Guides\",\"d\":\"Conveyancing for buyers: instructing a solicitor, searches, enquiries, mortgage offer,…\"},{\"p\":\"/guides/conveyancing-for-sellers\",\"t\":\"The Conveyancing Process for Sellers Explained Step by Step\",\"k\":\"Guides\",\"d\":\"Conveyancing for sellers: instructing early, the property forms, documents to provide,…\"},{\"p\":\"/guides/cost-of-holding-an-empty-property\",\"t\":\"What Does an Empty House Cost Each Month?\",\"k\":\"Guides\",\"d\":\"The monthly cost of holding an empty inherited or project property: council tax premiums,…\"},{\"p\":\"/guides/divorce-options-for-the-family-home\",\"t\":\"The Family Home in a Divorce: Sell, Buy Out or Delay\",\"k\":\"Guides\",\"d\":\"The four options for the family home when a couple separates: sell and split, buy out,…\"},{\"p\":\"/guides/do-i-have-to-disclose-problems\",\"t\":\"Do I Have to Disclose Problems When Selling a House?\",\"k\":\"Guides\",\"d\":\"What sellers must disclose: the property information form, the agent's duty to share…\"},{\"p\":\"/guides/estate-agent-fees-solihull-compared\",\"t\":\"Estate Agent Fees in Solihull Compared\",\"k\":\"Guides\",\"d\":\"What estate agents charge in Solihull: our 1.2%, no sale no fee rate compared with…\"},{\"p\":\"/guides/exchange-and-completion-explained\",\"t\":\"Exchange and Completion Explained: What Happens and How Long\",\"k\":\"Guides\",\"d\":\"What exchange and completion mean, how long conveyancing takes, why auction sales complete…\"},{\"p\":\"/guides/finance-and-tax\",\"t\":\"Finance and tax guides for property\",\"k\":\"Guides\",\"d\":\"How buyers fund a purchase, from mortgages to bridging loans, and the tax sellers need to…\"},{\"p\":\"/guides/first-time-auction-buyer-mistakes\",\"t\":\"First-time auction buyer mistakes\",\"k\":\"Guides\",\"d\":\"Ten avoidable mistakes first-time property auction buyers make, from skipping the legal…\"},{\"p\":\"/guides/first-time-buyer-guide\",\"t\":\"What Is a First-Time Buyer? A Plain-English Guide\",\"k\":\"Guides\",\"d\":\"A first-time buyer guide for England: deposits, the Lifetime ISA, 95% mortgages, shared…\"},{\"p\":\"/guides/freehold-leasehold-at-auction\",\"t\":\"Freehold and leasehold at auction\",\"k\":\"Guides\",\"d\":\"Freehold, leasehold and share of freehold explained for auction buyers: lease length,…\"},{\"p\":\"/guides/funding-options-at-a-glance\",\"t\":\"Property Finance Compared: Cash, Mortgage or Bridging\",\"k\":\"Guides\",\"d\":\"Seven ways to fund a property purchase compared, from cash and residential mortgages to…\"},{\"p\":\"/guides/guide-price-vs-reserve-price\",\"t\":\"Guide Price vs Reserve Price at Property Auctions Explained\",\"k\":\"Guides\",\"d\":\"What is a guide price and a reserve price at a property auction? How they differ, the 10%…\"},{\"p\":\"/guides/handling-offers\",\"t\":\"How to Handle Offers on Your House\",\"k\":\"Guides\",\"d\":\"How to judge offers on your house: chain position, proof of funds or mortgage in…\"},{\"p\":\"/guides/how-a-property-auction-works-solihull\",\"t\":\"How a Property Auction Works in Solihull\",\"k\":\"Guides\",\"d\":\"The six stages of a property auction in Solihull, from free appraisal and legal pack to…\"},{\"p\":\"/guides/how-to-buy-a-house-step-by-step\",\"t\":\"How to Buy a House in England: Step by Step\",\"k\":\"Guides\",\"d\":\"A plain-English guide to buying a house in England: budget, viewings, offers,…\"},{\"p\":\"/guides/how-to-buy-at-auction-step-by-step\",\"t\":\"Buying at Auction Step by Step: From Catalogue to Keys\",\"k\":\"Guides\",\"d\":\"A practical step-by-step guide to buying property at auction, from the catalogue and legal…\"},{\"p\":\"/guides/how-to-sell-a-property-fast\",\"t\":\"How to Sell Your House Fast: Four Routes Compared\",\"k\":\"Guides\",\"d\":\"Need to sell a house quickly? Traditional auction, conditional auction, a priced-to-sell…\"},{\"p\":\"/guides/how-to-sell-your-house-step-by-step\",\"t\":\"How to Sell Your House: Step by Step\",\"k\":\"Guides\",\"d\":\"The three stages from free valuation to completion, how to choose between estate agency…\"},{\"p\":\"/guides/if-an-auction-sale-falls-through\",\"t\":\"If an auction sale falls through\",\"k\":\"Guides\",\"d\":\"What happens when a buyer or seller pulls out after a property auction, at a traditional…\"},{\"p\":\"/guides/inheriting-with-siblings\",\"t\":\"Selling an Inherited House With Siblings: How to Agree\",\"k\":\"Guides\",\"d\":\"Inherited a house with brothers, sisters or other relatives? How joint owners agree a…\"},{\"p\":\"/guides/is-auction-right-for-my-property\",\"t\":\"Should I Sell at Auction or With an Estate Agent?\",\"k\":\"Guides\",\"d\":\"Which properties sell best at auction and which do better through an estate agent. We…\"},{\"p\":\"/guides/landlords-selling-up-2026\",\"t\":\"Landlords Selling Up: The 2026 Rule Changes\",\"k\":\"Guides\",\"d\":\"Selling a buy-to-let after the Renters' Rights Act: the end of Section 21, the new ground…\"},{\"p\":\"/guides/leasehold-flats-extra-checks\",\"t\":\"Buying a Leasehold Flat: Lease, Ground Rent and Charges\",\"k\":\"Guides\",\"d\":\"The extra checks when buying a leasehold flat: lease length and the 80-year rule, ground…\"},{\"p\":\"/guides/legal-checks\",\"t\":\"Legal checks: legal packs and conveyancing\",\"k\":\"Guides\",\"d\":\"Legal packs, special conditions, disclosure and conveyancing, explained in plain English…\"},{\"p\":\"/guides/legal-pack-checklist-for-buyers\",\"t\":\"Auction Legal Pack Checklist: 10 Checks Before You Bid\",\"k\":\"Guides\",\"d\":\"A ten-point legal pack checklist for auction buyers: title, covenants, access, searches,…\"},{\"p\":\"/guides/paperwork-before-marketing\",\"t\":\"Documents You Need to Sell a House\",\"k\":\"Guides\",\"d\":\"The paperwork to gather before selling a house: EPC, ID, title, planning and building…\"},{\"p\":\"/guides/pre-auction-offers-and-unsold-lots\",\"t\":\"Pre-Auction Offers and Buying Unsold Lots Explained\",\"k\":\"Guides\",\"d\":\"Can you make an offer before an auction, and what happens to lots that do not sell? How…\"},{\"p\":\"/guides/preparing-your-home-for-viewings\",\"t\":\"Preparing Your Home for Viewings\",\"k\":\"Guides\",\"d\":\"How to prepare your home for viewings: declutter, small repairs, light and warmth, photos…\"},{\"p\":\"/guides/probate-sales-steps-for-executors\",\"t\":\"Selling a Probate Property: Steps for Executors\",\"k\":\"Guides\",\"d\":\"A step-by-step guide for executors selling a house: securing it, insurance, the probate…\"},{\"p\":\"/guides/property-auctions-stoke-on-trent\",\"t\":\"Property Auctions in Stoke-on-Trent: Is It Right for You?\",\"k\":\"Guides\",\"d\":\"Property auctions in Stoke-on-Trent: which homes suit auction, local sold prices, how long…\"},{\"p\":\"/guides/questions-to-ask-the-estate-agent\",\"t\":\"Questions to Ask an Estate Agent When Viewing a House\",\"k\":\"Guides\",\"d\":\"The questions to ask an estate agent at a viewing: why the sellers are moving, the chain,…\"},{\"p\":\"/guides/red-flags-when-buying\",\"t\":\"Red Flags When Buying a House: Six Warning Signs\",\"k\":\"Guides\",\"d\":\"Six red flags when buying a home: frequent sales, unapproved extensions, fresh paint on…\"},{\"p\":\"/guides/refurbishment-and-development-finance\",\"t\":\"Refurbishment and Development Finance Explained\",\"k\":\"Guides\",\"d\":\"How refurbishment and development finance work: staged drawdowns, light and heavy…\"},{\"p\":\"/guides/registering-to-bid\",\"t\":\"How to Register to Bid at a Property Auction: ID and Funds\",\"k\":\"Guides\",\"d\":\"What you need to register for a property auction: ID and proof of funds for anti-money…\"},{\"p\":\"/guides/reservation-agreement-explained\",\"t\":\"The reservation agreement explained\",\"k\":\"Guides\",\"d\":\"What the reservation agreement at a conditional auction says, what the reservation fee…\"},{\"p\":\"/guides/residential-and-buy-to-let-mortgages\",\"t\":\"Residential vs Buy-to-Let Mortgages: How Lenders Decide\",\"k\":\"Guides\",\"d\":\"Residential and buy-to-let mortgages explained: what lenders assess, agreement in…\"},{\"p\":\"/guides/selling\",\"t\":\"Selling guides: estate agency and auction\",\"k\":\"Guides\",\"d\":\"Guides for sellers across Staffordshire and the Midlands, with agency and auction fees…\"},{\"p\":\"/guides/selling-a-development-site-with-planning\",\"t\":\"Selling Land With Planning Permission\",\"k\":\"Guides\",\"d\":\"How to sell a development site with planning permission: the documents buyers ask for,…\"},{\"p\":\"/guides/selling-a-house-during-divorce\",\"t\":\"Selling a House in a Divorce: Consent and Equity\",\"k\":\"Guides\",\"d\":\"How to sell a jointly owned home during divorce or separation: consent and home rights,…\"},{\"p\":\"/guides/selling-a-house-flat-or-hmo\",\"t\":\"Selling a House, Flat or HMO: What Each Sale Involves\",\"k\":\"Guides\",\"d\":\"How selling a freehold house, a leasehold flat and an HMO differ: the buyers, documents,…\"},{\"p\":\"/guides/selling-a-house-in-stoke-on-trent\",\"t\":\"Selling a house in Stoke-on-Trent: a local guide\",\"k\":\"Guides\",\"d\":\"Selling a house in Stoke-on-Trent: local prices from the UK House Price Index, the checks…\"},{\"p\":\"/guides/selling-a-house-with-structural-problems\",\"t\":\"Selling a House With Structural Problems\",\"k\":\"Guides\",\"d\":\"Selling a house with subsidence, cracks, damp, wall tie failure or Japanese knotweed: what…\"},{\"p\":\"/guides/selling-a-property-that-needs-refurbishment\",\"t\":\"Selling a House That Needs Renovation\",\"k\":\"Guides\",\"d\":\"How to sell an unmodernised or unmortgageable house: who buys renovation projects, why…\"},{\"p\":\"/guides/selling-a-rental-or-hmo-in-stoke-on-trent\",\"t\":\"Selling a rental property or HMO in Stoke-on-Trent\",\"k\":\"Guides\",\"d\":\"Selling a buy-to-let or HMO in Stoke-on-Trent: the city-wide Article 4 Direction, HMO…\"},{\"p\":\"/guides/selling-an-hmo-birmingham\",\"t\":\"Selling an HMO in Birmingham: Licensing and Article 4\",\"k\":\"Guides\",\"d\":\"How to sell an HMO in Birmingham: licensing, the city-wide Article 4 direction, the…\"},{\"p\":\"/guides/selling-an-inherited-property\",\"t\":\"Selling an Inherited Property: Keep, Let or Sell?\",\"k\":\"Guides\",\"d\":\"Inherited a house? Your three options once it is in your name, the tax position, selling a…\"},{\"p\":\"/guides/selling-at-auction-solihull\",\"t\":\"Selling a Property at Auction in Solihull: How It Works\",\"k\":\"Guides\",\"d\":\"How selling at auction works with us: free appraisal, legal pack, marketing, auction day,…\"},{\"p\":\"/guides/selling-before-probate-is-granted\",\"t\":\"Can I Sell a House Before Probate Is Granted?\",\"k\":\"Guides\",\"d\":\"What executors can do before the grant of probate: valuing, marketing and agreeing a sale,…\"},{\"p\":\"/guides/selling-land-without-planning\",\"t\":\"Selling Land Without Planning: Hope Value and Overage\",\"k\":\"Guides\",\"d\":\"How to sell garden land, plots and sites without planning permission: hope value, selling…\"},{\"p\":\"/guides/selling-situations\",\"t\":\"Selling Situations: Divorce, Probate and More\",\"k\":\"Guides\",\"d\":\"Divorce, probate, inheritance, landlords leaving the market, selling fast and problem…\"},{\"p\":\"/guides/should-i-renovate-before-selling\",\"t\":\"Should I Renovate Before Selling My House?\",\"k\":\"Guides\",\"d\":\"Should you renovate before selling? Which improvements pay for themselves, which do not,…\"},{\"p\":\"/guides/special-conditions-and-hidden-costs\",\"t\":\"Special Conditions and Hidden Auction Costs\",\"k\":\"Guides\",\"d\":\"The hidden costs in auction special conditions: seller's legal fees, search costs, buyer's…\"},{\"p\":\"/guides/stamp-duty-in-england\",\"t\":\"Stamp Duty Rates in England 2026: What Buyers Pay\",\"k\":\"Guides\",\"d\":\"Stamp Duty Land Tax rates in England, first-time buyer relief, the surcharge on additional…\"},{\"p\":\"/guides/stoke-on-trent-house-prices\",\"t\":\"Stoke-on-Trent house prices: what the official figures say\",\"k\":\"Guides\",\"d\":\"Average house prices in Stoke-on-Trent and North Staffordshire from the official UK House…\"},{\"p\":\"/guides/tenants-in-situ-or-vacant-possession\",\"t\":\"Tenants in Situ or Vacant Possession: Which Sells Better?\",\"k\":\"Guides\",\"d\":\"Should you sell a rental with the tenant in place or empty? The trade-offs on price, speed…\"},{\"p\":\"/guides/tips-for-a-successful-auction-sale\",\"t\":\"Five Tips for a Successful Property Auction Sale\",\"k\":\"Guides\",\"d\":\"How to get the best price at auction: setting the guide price, having the legal pack…\"},{\"p\":\"/guides/traditional-vs-modern-method-auction\",\"t\":\"Traditional vs Modern Method of Auction\",\"k\":\"Guides\",\"d\":\"Traditional and modern method auctions compared: when contracts exchange, deposits and…\"},{\"p\":\"/guides/viewing-an-auction-property\",\"t\":\"Viewing an Auction Property: What to Check Before You Bid\",\"k\":\"Guides\",\"d\":\"How to get the most from viewing an auction lot: what to check, who to bring, and when a…\"},{\"p\":\"/guides/what-happens-on-auction-day\",\"t\":\"What Happens on Property Auction Day: Bidding and Winning\",\"k\":\"Guides\",\"d\":\"A buyer&#x27;s guide to auction day: reading the addendum, how bidding works, sticking to…\"},{\"p\":\"/guides/what-is-in-an-auction-legal-pack\",\"t\":\"What Is in an Auction Legal Pack? Every Document Explained\",\"k\":\"Guides\",\"d\":\"What is in an auction legal pack: title, searches, TA6 and TA10 forms, the lease, EPC,…\"},{\"p\":\"/guides/what-to-check-at-a-viewing\",\"t\":\"What to Check at a Viewing: A Checklist for Buyers\",\"k\":\"Guides\",\"d\":\"A viewing checklist for house buyers: what to check outside and inside, local points like…\"},{\"p\":\"/calculators\",\"t\":\"Property calculators: stamp duty, selling costs and yield\",\"k\":\"Calculators\",\"d\":\"Free property calculators for England: stamp duty, what you keep when you sell, auction or…\",\"w\":\"calculators|calculator\"},{\"p\":\"/calculators/auction-buying-costs\",\"t\":\"Auction buying costs calculator: fees, deposit and stamp duty\",\"k\":\"Calculators\",\"d\":\"Work out what you pay when you win and the full cost of buying a property at auction:…\"},{\"p\":\"/calculators/auction-or-estate-agent\",\"t\":\"Auction or estate agent calculator: which leaves you more?\",\"k\":\"Calculators\",\"d\":\"Compare what you would keep selling a house at auction or through an estate agent,…\"},{\"p\":\"/calculators/cost-of-selling-a-house\",\"t\":\"Cost of selling a house calculator: what you walk away with\",\"k\":\"Calculators\",\"d\":\"Work out what it costs to sell a house and what you would walk away with after the estate…\"},{\"p\":\"/calculators/rental-yield-calculator\",\"t\":\"Rental yield calculator: gross and net yield on a buy-to-let\",\"k\":\"Calculators\",\"d\":\"Work out the gross and net rental yield on a buy-to-let, including empty weeks, running…\",\"w\":\"rental yield|yield|yield calculator\"},{\"p\":\"/calculators/stamp-duty-calculator\",\"t\":\"Stamp duty calculator for England: 2026 rates\",\"k\":\"Calculators\",\"d\":\"Work out Stamp Duty Land Tax on a home in England at the current rates, for home movers,…\",\"w\":\"stamp duty|stamp duty calculator|sdlt\"},{\"p\":\"/instant-valuation\",\"t\":\"Instant online valuation: free house price estimate\",\"k\":\"Calculators\",\"d\":\"Free instant online valuation for homes in Staffordshire and the Midlands. An estimate…\",\"w\":\"valuation|instant valuation|online valuation|house valuation|what is my house worth|how much is my house worth|value my house\"},{\"p\":\"/price-guide\",\"t\":\"Instant price guide: what homes in your postcode sold for\",\"k\":\"Calculators\",\"d\":\"Enter a postcode to see what homes on your street and nearby sold for, from HM Land…\",\"w\":\"sold prices|price guide|sold house prices|house prices|what homes sold for\"},{\"p\":\"/which-route\",\"t\":\"Estate agency or auction? A one-minute check\",\"k\":\"Calculators\",\"d\":\"Not sure whether to sell through an estate agent or at auction? Answer five quick…\",\"w\":\"which route|auction or estate agent|estate agency or auction\"},{\"p\":\"/auction-terms\",\"t\":\"Auction terms for buyers and bidders\",\"k\":\"Auctions\",\"d\":\"Assured Estates auction terms for buyers: registering to bid, ID checks, buyer fees, guide…\"},{\"p\":\"/auctions\",\"t\":\"Property Auctions in Staffordshire and the Midlands\",\"k\":\"Auctions\",\"d\":\"Our online property auctions start around mid 2027. Book a free auction appraisal or…\",\"w\":\"auctions|property auctions|online auctions|auction house|next auction|auction date|auction dates\"},{\"p\":\"/auctions/appraisal\",\"t\":\"Free auction appraisal\",\"k\":\"Auctions\",\"d\":\"Free, no-obligation auction appraisal for property in Staffordshire and the Midlands. Find…\",\"w\":\"auction appraisal|appraisal\"},{\"p\":\"/auctions/buying-guide\",\"t\":\"Online auction buying guide: how to buy a property at auction\",\"k\":\"Auctions\",\"d\":\"How to buy a property at an Assured Estates online auction, traditional or conditional:…\",\"w\":\"buying guide|buy at auction|how to bid|bidding|proxy bid|phone bid|telephone bid|holding deposit\"},{\"p\":\"/auctions/commercial\",\"t\":\"Commercial auction lots\",\"k\":\"Auctions\",\"d\":\"Commercial property auction lots across Staffordshire and the Midlands. Shops, offices,…\"},{\"p\":\"/auctions/lots\",\"t\":\"Auction catalogue: current property lots\",\"k\":\"Auctions\",\"d\":\"Bid online on property auctions across Staffordshire and the Midlands. See every cost…\",\"w\":\"lots|auction lots|catalogue|auction catalogue\"},{\"p\":\"/auctions/residential\",\"t\":\"Residential auction lots\",\"k\":\"Auctions\",\"d\":\"Residential property auction lots across Staffordshire and the Midlands. Houses, flats and…\"},{\"p\":\"/auctions/results\",\"t\":\"Auction results\",\"k\":\"Auctions\",\"d\":\"Results of Assured Estates property auctions: what every lot sold for, how many lots sold…\",\"w\":\"auction results|results\"},{\"p\":\"/auctions/selling-guide\",\"t\":\"Online auction selling guide: traditional and conditional auctions for sellers\",\"k\":\"Auctions\",\"d\":\"How selling a property at an Assured Estates online auction works, by traditional or…\",\"w\":\"selling guide|sell at auction\"},{\"p\":\"/house-prices/birmingham\",\"t\":\"Birmingham house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Birmingham sold for a middle price of £232,000 in the year to October 2026, up…\"},{\"p\":\"/house-prices/bromsgrove\",\"t\":\"Bromsgrove house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Bromsgrove sold for a middle price of £325,000 in the year to October 2026, up…\"},{\"p\":\"/house-prices/burton-upon-trent\",\"t\":\"Burton upon Trent house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Burton upon Trent sold for a middle price of £235,000 in the year to October…\"},{\"p\":\"/house-prices/cannock\",\"t\":\"Cannock house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Cannock sold for a middle price of £230,000 in the year to October 2026, down…\"},{\"p\":\"/house-prices/coventry\",\"t\":\"Coventry house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Coventry sold for a middle price of £232,000 in the year to October 2026, up…\"},{\"p\":\"/house-prices/dudley\",\"t\":\"Dudley house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Dudley sold for a middle price of £225,000 in the year to October 2026, up 2.3%.…\"},{\"p\":\"/house-prices/kidderminster\",\"t\":\"Kidderminster house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Kidderminster sold for a middle price of £240,000 in the year to October 2026,…\"},{\"p\":\"/house-prices/leamington-spa\",\"t\":\"Leamington Spa house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Leamington Spa sold for a middle price of £330,000 in the year to October 2026,…\"},{\"p\":\"/house-prices/lichfield\",\"t\":\"Lichfield house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Lichfield sold for a middle price of £335,000 in the year to October 2026, down…\"},{\"p\":\"/house-prices/newcastle-under-lyme\",\"t\":\"Newcastle-under-Lyme house prices and sold prices\",\"k\":\"House prices\",\"d\":\"Homes in Newcastle-under-Lyme sold for a middle price of £195,000 in the year to October…\"},{\"p\":\"/house-prices/nuneaton\",\"t\":\"Nuneaton house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Nuneaton sold for a middle price of £237,750 in the year to October 2026, down…\"},{\"p\":\"/house-prices/redditch\",\"t\":\"Redditch house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Redditch sold for a middle price of £259,000 in the year to October 2026, down…\"},{\"p\":\"/house-prices/rugby\",\"t\":\"Rugby house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Rugby sold for a middle price of £280,250 in the year to October 2026, down 8.1%.…\"},{\"p\":\"/house-prices/shrewsbury\",\"t\":\"Shrewsbury house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Shrewsbury sold for a middle price of £272,200 in the year to October 2026, up…\"},{\"p\":\"/house-prices/shropshire\",\"t\":\"Shropshire house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Shropshire sold for a middle price of £262,000 in the year to October 2026, up…\"},{\"p\":\"/house-prices/solihull\",\"t\":\"Solihull house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Solihull sold for a middle price of £365,000 in the year to October 2026, up…\"},{\"p\":\"/house-prices/stafford\",\"t\":\"Stafford house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Stafford sold for a middle price of £250,000 in the year to October 2026, down…\"},{\"p\":\"/house-prices/staffordshire\",\"t\":\"Staffordshire house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Staffordshire sold for a middle price of £242,500 in the year to October 2026,…\"},{\"p\":\"/house-prices/stoke-on-trent\",\"t\":\"Stoke-on-Trent house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Stoke-on-Trent sold for a middle price of £165,000 in the year to October 2026,…\"},{\"p\":\"/house-prices/sutton-coldfield\",\"t\":\"Sutton Coldfield house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Sutton Coldfield sold for a middle price of £377,500 in the year to October 2026,…\"},{\"p\":\"/house-prices/tamworth\",\"t\":\"Tamworth house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Tamworth sold for a middle price of £250,000 in the year to October 2026, down…\"},{\"p\":\"/house-prices/telford\",\"t\":\"Telford house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Telford sold for a middle price of £215,100 in the year to October 2026, down…\"},{\"p\":\"/house-prices/walsall\",\"t\":\"Walsall house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Walsall sold for a middle price of £210,000 in the year to October 2026, down…\"},{\"p\":\"/house-prices/warwickshire\",\"t\":\"Warwickshire house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Warwickshire sold for a middle price of £307,000 in the year to October 2026,…\"},{\"p\":\"/house-prices/west-bromwich\",\"t\":\"West Bromwich house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in West Bromwich sold for a middle price of £225,000 in the year to October 2026.…\"},{\"p\":\"/house-prices/wolverhampton\",\"t\":\"Wolverhampton house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Wolverhampton sold for a middle price of £237,750 in the year to October 2026, up…\"},{\"p\":\"/house-prices/worcester\",\"t\":\"Worcester house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Worcester sold for a middle price of £275,000 in the year to October 2026. Sold…\"},{\"p\":\"/house-prices/worcestershire\",\"t\":\"Worcestershire house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Worcestershire sold for a middle price of £285,000 in the year to October 2026,…\"},{\"p\":\"/market-reports\",\"t\":\"House price reports: Staffordshire and the Midlands\",\"k\":\"House prices\",\"d\":\"Free house price reports for 28 towns and counties and 205 postcodes across Staffordshire…\",\"w\":\"house prices|house price reports|market reports|price reports\"},{\"p\":\"/sold/century-way-halesowen\",\"t\":\"Century Way, Halesowen: sold for £285,000\",\"k\":\"Sold property\",\"d\":\"A four-bedroom town house over three floors in Halesowen, sold for £285,000.\"},{\"p\":\"/sold/commercial-building-cradley-heath\",\"t\":\"Cradley Heath, West Midlands: sold for £350,000\",\"k\":\"Sold property\",\"d\":\"A two-storey commercial building in Cradley Heath, sold for £350,000.\"},{\"p\":\"/sold/cradley-park-road-netherton\",\"t\":\"Cradley Park Road, Netherton: sold for £220,000\",\"k\":\"Sold property\",\"d\":\"A well-kept terraced house with a landscaped garden in Netherton, Dudley, sold for £220,000.\"},{\"p\":\"/sold/downing-street-halesowen\",\"t\":\"Downing Street, Halesowen: sold for £285,000\",\"k\":\"Sold property\",\"d\":\"A three-bedroom house in Halesowen, sold for £285,000.\"},{\"p\":\"/sold/drayton-road-longton\",\"t\":\"Drayton Road, Longton: sold for £120,000\",\"k\":\"Sold property\",\"d\":\"A semi-detached bungalow in Longton, Stoke-on-Trent, sold for £120,000.\"},{\"p\":\"/sold/foley-street-fenton\",\"t\":\"Foley Street, Fenton: sold for £85,000\",\"k\":\"Sold property\",\"d\":\"A two-bedroom terraced house in Fenton, Stoke-on-Trent, sold for £85,000.\"},{\"p\":\"/sold/market-street-longton-1-bed\",\"t\":\"Market Street, Longton: sold for £80,000\",\"k\":\"Sold property\",\"d\":\"A bright one-bedroom flat close to Longton town centre, sold for £80,000, the full guide…\"},{\"p\":\"/sold/market-street-longton-3-bed\",\"t\":\"Market Street, Longton: sold for £95,000\",\"k\":\"Sold property\",\"d\":\"A spacious three-bedroom flat in the heart of Longton, sold for £95,000 to a private…\"},{\"p\":\"/sold/mount-pleasant-redditch-hotel\",\"t\":\"Mount Pleasant, Redditch: sold for £985,000\",\"k\":\"Sold property\",\"d\":\"A 12-room hotel business on Mount Pleasant in Redditch, sold for £985,000.\"},{\"p\":\"/sold/pitcairn-road-smethwick\",\"t\":\"Pitcairn Road, Smethwick: sold for £385,000\",\"k\":\"Sold property\",\"d\":\"A fully refurbished and extended three-bedroom semi-detached house in Smethwick, sold for…\"},{\"p\":\"/sold/regent-drive-tividale\",\"t\":\"Regent Drive, Tividale: sold for £360,000\",\"k\":\"Sold property\",\"d\":\"A refurbished and extended four-bedroom semi-detached house in Tividale, sold for £360,000.\"},{\"p\":\"/sold/restaurant-stoke-on-trent\",\"t\":\"Restaurant, Stoke-on-Trent: sold for £750,000\",\"k\":\"Sold property\",\"d\":\"A large, fully fitted restaurant with a double shopfront in Stoke-on-Trent, sold for…\"},{\"p\":\"/sold/shenstone-valley-road-halesowen\",\"t\":\"Shenstone Valley Road, Halesowen: sold for £315,000\",\"k\":\"Sold property\",\"d\":\"A fully refurbished three-bedroom semi-detached house in Halesowen, sold for £315,000.\"},{\"p\":\"/sold/takeaway-unit-basford\",\"t\":\"Basford, Stoke-on-Trent: sold for £80,000\",\"k\":\"Sold property\",\"d\":\"A takeaway unit in Basford, Stoke-on-Trent, with three newly developed rooms upstairs,…\"},{\"p\":\"/news\",\"t\":\"UK property news, updated weekly\",\"k\":\"News\",\"d\":\"Our weekly round-up of UK property news: house prices, mortgage rates, new rules and…\",\"w\":\"news|property news\"},{\"p\":\"/news/2026-12-06\",\"t\":\"Mortgage rates at a three-year high, house prices on pause | Property news\",\"k\":\"News\",\"d\":\"Fixed mortgage rates climbed again in November, but lenders started trimming deals this…\"},{\"p\":\"/news/2026-12-13\",\"t\":\"Buyers hold back as an interest rate decision looms | Property news\",\"k\":\"News\",\"d\":\"House prices edged up in November for the first time since June, but surveyors report…\"},{\"p\":\"/news/2026-12-20\",\"t\":\"Interest rates held at 4% as sellers cut asking prices | Property news\",\"k\":\"News\",\"d\":\"The Bank of England kept interest rates at 4% by a single vote, and inflation held at…\"},{\"p\":\"/news/birmingham-house-prices-december-2026\",\"t\":\"Birmingham house prices: December 2026 update\",\"k\":\"News\",\"d\":\"Birmingham house prices, December 2026: typical sold price £232,000, up 0.9% in a year.…\"},{\"p\":\"/news/coventry-house-prices-december-2026\",\"t\":\"Coventry house prices: December 2026 update\",\"k\":\"News\",\"d\":\"Coventry house prices, December 2026: typical sold price £232,000, up 0.9% in a year.…\"},{\"p\":\"/news/guides\",\"t\":\"Local property guides for Staffordshire and the Midlands\",\"k\":\"News\",\"d\":\"Local guides to selling a home in Stoke-on-Trent, Birmingham, Wolverhampton, Coventry and…\"},{\"p\":\"/news/house-valuation-wolverhampton\",\"t\":\"House valuation in Wolverhampton: what’s my home worth?\",\"k\":\"News\",\"d\":\"What is your Wolverhampton home worth? The latest prices by property type, five ways to…\"},{\"p\":\"/news/sell-house-fast-stoke-on-trent\",\"t\":\"Sell your house fast in Stoke-on-Trent: the real options\",\"k\":\"News\",\"d\":\"Need to sell your house fast in Stoke-on-Trent? Compare estate agent, auction and cash…\"},{\"p\":\"/news/solihull-house-prices-december-2026\",\"t\":\"Solihull house prices: December 2026 update\",\"k\":\"News\",\"d\":\"Solihull house prices, December 2026: typical sold price £365,000, up 0.3% in a year.…\"},{\"p\":\"/news/stafford-house-prices-december-2026\",\"t\":\"Stafford house prices: December 2026 update\",\"k\":\"News\",\"d\":\"Stafford house prices, December 2026: typical sold price £250,000, down 2.0% in a year.…\"},{\"p\":\"/news/staffordshire-house-prices-december-2026\",\"t\":\"Staffordshire house prices: December 2026 update\",\"k\":\"News\",\"d\":\"Staffordshire house prices, December 2026: typical sold price £242,500, down 1.0% in a…\"},{\"p\":\"/news/stoke-on-trent-house-prices-december-2026\",\"t\":\"Stoke-on-Trent house prices: December 2026 update\",\"k\":\"News\",\"d\":\"Stoke-on-Trent house prices, December 2026: typical sold price £165,000, up 3.1% in a…\"},{\"p\":\"/news/walsall-house-prices-december-2026\",\"t\":\"Walsall house prices: December 2026 update\",\"k\":\"News\",\"d\":\"Walsall house prices, December 2026: typical sold price £210,000, down 2.3% in a year.…\"},{\"p\":\"/news/wolverhampton-house-prices-december-2026\",\"t\":\"Wolverhampton house prices: December 2026 update\",\"k\":\"News\",\"d\":\"Wolverhampton house prices, December 2026: typical sold price £237,750, up 1.2% in a year.…\"}]"];
// Round 4 (23 Dec 2026), links-2: one address per page. 54 pages also answered with a slash on the end (/contact/), and a
// few with a doubled slash (//fees) or a %-coded letter (/f%65es). Those forms missed the later blocks, which match the
// plain path, so they showed an older copy of the page. They now get a 301 to the plain address (the query string is
// kept). Left alone: the home page, /guides/ (the only address on the site that really ends in a slash: sitemaps, crawl
// and link check of 23 Dec) and the other Workers' own addresses (the main Worker sends /news?x and /account?x to
// /news/?x and /account/?x, which must never be turned back). OFF SWITCH: set PL_CANON_ON to false.
const PL_CANON_ON = true;
const PL_SLASH_KEEP = ["/guides/"];
const PL_SLASH_OTHER = /^\/(?:news|account|market-reports|house-prices|auctions|properties|local-data|book-a-valuation|ae-data|cdn-cgi)\//;
function plCleanPath(p) {
  let q = String(p);
  // %-coded plain letters, digits and - . _ ~ mean the same address (RFC 3986): write them plainly
  q = q.replace(/%(2[DdEe]|3[0-9]|4[1-9A-Fa-f]|5[0-9AaFf]|6[1-9A-Fa-f]|7[0-9AaEe])/g, (m, h) => String.fromCharCode(parseInt(h, 16)));
  q = q.replace(/\/{2,}/g, "/");
  if (q.length > 1 && q.endsWith("/") && PL_SLASH_KEEP.indexOf(q) < 0 && !PL_SLASH_OTHER.test(q)) q = q.slice(0, -1);
  return q;
}
// Returns the 301 for an address that is not in its plain form, or null to carry on as before.
async function plCanon(request, env, ctx, inner, path) {
  if (!PL_CANON_ON || path.charAt(0) !== "/") return null;
  const clean = plCleanPath(path);
  if (clean === path) return null;
  const u = new URL(request.url);
  u.pathname = clean;
  if (u.pathname === path) return null;
  // Loop guard: ask the Worker inside for the plain address first. If it would send the visitor straight back to the
  // address they asked for (as /guides does to /guides/), that address is the real one and is served as before.
  const probe = await inner.fetch(new Request(u.toString(), request), env, ctx);
  const loc = probe && probe.status >= 300 && probe.status < 400 ? probe.headers.get("location") : null;
  try { if (probe && probe.body) await probe.body.cancel(); } catch (e) { /* nothing to free */ }
  if (loc && new URL(loc, u).pathname === path) return null;
  // Repair round: a plain address that is simply "not found" is never redirected to (the Worker inside then answers
  // the asked address itself, as it did before; for not-found slash addresses that is its own 301).
  if (probe && probe.status === 404) return null;
  return new Response(null, { status: 301, headers: { location: u.toString(), "cache-control": "public, max-age=3600" } });
}
// Round 4, links-9: the auction selling guide (/auctions/selling-guide, in the menu of every page) was in none of the
// sitemaps. It goes in straight after its twin, the buying guide, in the same shape. Nothing is added when the page is
// already listed or the buying guide's entry is not found. Its date then follows site-data/sitemap-dates.json like
// every other page (the daily job reads the pages from the live sitemap, so it picks the page up by itself).
function plSitemapAdd(x) {
  if (typeof x !== "string" || /\/auctions\/selling-guide\s*<\/loc>/.test(x)) return x;
  const m = /<url>\s*<loc>\s*https:\/\/assuredestates\.co\.uk\/auctions\/buying-guide\s*<\/loc>\s*(?:<lastmod>[^<]*<\/lastmod>\s*)?<\/url>/.exec(x);
  if (!m) return x;
  const entry = m[0].replace("/auctions/buying-guide", "/auctions/selling-guide").replace(/<lastmod>[^<]*<\/lastmod>/, "<lastmod>2026-12-23</lastmod>");
  const at = m.index + m[0].length;
  return x.slice(0, at) + entry + x.slice(at);
}
async function plFetch(request, env, ctx, inner) {
  if (!PL_ON || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let path = "/";
  try { path = new URL(request.url).pathname; } catch (e) { return inner.fetch(request, env, ctx); }
  try { const to = await plCanon(request, env, ctx, inner, path); if (to) return to; } catch (e) { /* any doubt: carry on as before */ }
  if (PL_ASSETS[path]) {
    const [type, body] = PL_ASSETS[path];
    return new Response(request.method === "HEAD" ? null : body, { status: 200, headers: { "content-type": type, "cache-control": new URL(request.url).searchParams.has("v") ? "public, max-age=86400" : "public, max-age=3600" } });
  }
  // Smaller video and photo files (parts/r5-media.js). Any fault: the request carries on as before.
  if (typeof plMedia === "function" && path.startsWith("/_pl/m/")) { try { const f = await plMedia(request, path, ctx); if (f) return f; } catch (e) { /* carry on */ } }
  const res = await inner.fetch(request, env, ctx);
  if (request.method !== "GET") return res;
  // Round 4, speed-11: a text file that a part corrects (PL_TEXT). Only a plain 200 answer of a script or stylesheet is
  // looked at, and only an answer the part really changed is replaced; in every other case the code below runs as before.
  if (Object.prototype.hasOwnProperty.call(PL_TEXT, path)) {
    try {
      if (res && res.status === 200 && !res.headers.get("content-encoding") && /javascript|text\/css/.test(res.headers.get("content-type") || "")) {
        const x = await res.clone().text();
        const y = PL_TEXT[path](x);
        if (typeof y === "string" && y !== x && y.length > x.length / 2) {
          const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag"); hd.delete("last-modified");
          return new Response(y, { status: 200, statusText: res.statusText, headers: hd });
        }
      }
    } catch (e) { /* served unchanged */ }
  }
  // /sitemap.xml: this block sees the finished sitemap (blocks after Growth add pages to it), so the real "last changed"
  // dates from the Growth block's grDates() are applied here to every page. Any doubt: the sitemap is served as it was.
  if (path === "/sitemap.xml") {
    try {
      if (res && res.status === 200 && !res.headers.get("content-encoding")) {
        const x = await res.clone().text();
        let y = x;
        try { const a = plSitemapAdd(y); if (typeof a === "string") y = a; } catch (e) { /* the page list stays as it was */ }
        if (typeof grDates === "function") { try { const d = await grDates(y); if (typeof d === "string" && d.includes("</urlset>")) y = d; } catch (e) { /* the dates stay as they were */ } }
        if (typeof y === "string" && y !== x && y.includes("</urlset>") && y.length > x.length / 2) {
          const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
          return new Response(y, { status: 200, statusText: res.statusText, headers: hd });
        }
      }
    } catch (e) { /* served unchanged */ }
    return res;
  }
  try {
    if (!res || (res.status !== 200 && res.status !== 404) || res.headers.get("content-encoding") || !(res.headers.get("content-type") || "").includes("text/html")) return res;
    let text = null;
    try {
      text = await res.text();
      let out = text;
      for (const fn of PL_PARTS) { try { const o = fn(path, out); if (typeof o === "string" && o.length > out.length / 2) out = o; } catch (e) { /* a part that fails leaves the page as it was */ } }
      if (out === text) return new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return text !== null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : res; }
  } catch (e) { return res; }
}
export default Object.assign({}, PL_INNER, { fetch(request, env, ctx) { return plFetch(request, env, ctx, PL_INNER); } });
// ---------- end of Page lift ----------
