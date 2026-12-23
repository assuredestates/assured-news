// ---------- Page lift (B and C, December 2026) ----------
// Thanby picked "All of A, B and C" on 22 Dec 2026 (23:16 UTC, thread "Find next website improvements"). B makes the
// weakest pages more engaging; C gets more enquiries from phones. Each part lives in site-blocks/page-lift/parts/ in
// the assured-news repository and registers an HTML transform in PL_PARTS (and optional files in PL_ASSETS, served at
// /_pl/...). This block runs them on every main-site HTML page (status 200, and 404 pages so they get the same phone menu) after the blocks before it.
// OFF SWITCH: set PL_ON to false. Nothing else needs undoing.
const PL_ON = true;
const PL_PARTS = [];
const PL_ASSETS = {};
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
    rs("The same day", "Deposit and fees paid", "The buyer pays a 10% deposit (minimum £5,000) and our fees.") +
    rs("About 28 days later", "Completion", "", true) + "</div>" + wk('<i class="plax-wk-t" style="width:50%"></i>', key("plax-wk-t", "To completion")) + "</div>" +
    '<div class="plax-rt plax-rt-c"><div class="plax-rt-h plax-serif">Conditional</div><div role="list">' +
    rs("When bidding ends", "Reservation fee paid", "The highest bidder pays a non-refundable reservation fee on top of the price.") +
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
async function plFetch(request, env, ctx, inner) {
  if (!PL_ON || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let path = "/";
  try { path = new URL(request.url).pathname; } catch (e) { return inner.fetch(request, env, ctx); }
  if (PL_ASSETS[path]) {
    const [type, body] = PL_ASSETS[path];
    return new Response(request.method === "HEAD" ? null : body, { status: 200, headers: { "content-type": type, "cache-control": "public, max-age=3600" } });
  }
  const res = await inner.fetch(request, env, ctx);
  if (request.method !== "GET") return res;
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
