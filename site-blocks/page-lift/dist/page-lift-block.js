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
const PL_R3_PG_REAL = " B40 B48 B49 B50 B60 B61 B80 B95 B96 B97 B98 B99 ST55 WV15 WV16 WV98 WV99 DY10 DY11 DY12 DY13 DY14 CV13 CV36 ";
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
// ---- part: search-index.js ----
// ---- Page lift part: header search index (built 2026-12-23 by tools/search-index.mjs; 234 pages) ----
// Serves /search-index.json from the Worker so header search shows today's titles, fees and wording (the old static
// copy had drifted). Rebuild with: node site-blocks/page-lift/tools/search-index.mjs
PL_ASSETS["/search-index.json"] = ["application/json; charset=utf-8", "[{\"p\":\"/\",\"t\":\"Estate Agents and Property Auctions\",\"k\":\"Pages\",\"d\":\"Estate agents for homes and commercial property, and a property auction house, across…\"},{\"p\":\"/about\",\"t\":\"About Assured Estates: Why We Started It\",\"k\":\"Pages\",\"d\":\"Started by three landlords. Between us we have over 30 years of experience in property.…\"},{\"p\":\"/acceptable-use\",\"t\":\"Acceptable use rules for accounts and bidding\",\"k\":\"Pages\",\"d\":\"The rules for everyone with an account on our website or online auction platform: one…\"},{\"p\":\"/accessibility\",\"t\":\"Accessibility statement\",\"k\":\"Pages\",\"d\":\"Our accessibility statement: how the website is built to be usable by everyone, what we…\"},{\"p\":\"/anti-harassment\",\"t\":\"Anti-sexual harassment policy and third-party statement\",\"k\":\"Pages\",\"d\":\"Our anti-sexual harassment policy and third-party statement: zero tolerance, what we…\"},{\"p\":\"/anti-money-laundering\",\"t\":\"Anti-money laundering and ID checks\",\"k\":\"Pages\",\"d\":\"Why we check the identity of sellers and buyers under the Money Laundering Regulations,…\"},{\"p\":\"/bidder-code-of-conduct\",\"t\":\"Bidder code of conduct\",\"k\":\"Pages\",\"d\":\"How Assured Estates expects everyone who registers and bids at its timed online property…\"},{\"p\":\"/book-a-valuation\",\"t\":\"Book a Free Valuation Visit\",\"k\":\"Pages\",\"d\":\"Pick a time for a free valuation visit, Monday to Saturday, 8am to 6pm. We send a written…\"},{\"p\":\"/buy\",\"t\":\"Buy a Property in Staffordshire and the Midlands\",\"k\":\"Pages\",\"d\":\"Register as a buyer and hear first about new homes and auction lots in Staffordshire and…\"},{\"p\":\"/commercial\",\"t\":\"Commercial property sales in Staffordshire and the Midlands\",\"k\":\"Pages\",\"d\":\"Sell a shop, office, mixed-use building, land or going concern. A free written appraisal,…\"},{\"p\":\"/complaints\",\"t\":\"Complaints procedure\",\"k\":\"Pages\",\"d\":\"Assured Estates complaints procedure: how to complain, our timescales, and how to take…\"},{\"p\":\"/contact\",\"t\":\"Contact Us: Phone, WhatsApp and Email\",\"k\":\"Pages\",\"d\":\"Call us on 0121 815 0208, WhatsApp or email. Open Monday to Saturday, 8am to 6pm. Estate…\"},{\"p\":\"/cookies\",\"t\":\"Cookie notice\",\"k\":\"Pages\",\"d\":\"Cookie notice for the Assured Estates website: no advertising or tracking cookies, the few…\"},{\"p\":\"/developers-and-land\",\"t\":\"Sell Land and Development Sites\",\"k\":\"Pages\",\"d\":\"Sell land, development sites, conversions and new homes across Staffordshire and the…\"},{\"p\":\"/estate-agency\",\"t\":\"Estate Agency: Sell on the Open Market, Every Fee Published\",\"k\":\"Pages\",\"d\":\"Sell your home on the open market with every fee published and no sale, no fee. Free…\"},{\"p\":\"/fees\",\"t\":\"Estate agent fees: 1.2% | Staffordshire & the Midlands\",\"k\":\"Pages\",\"d\":\"Estate agency 1.2%, no sale no fee. Auction: from £350 for sellers; buyer fees shown on…\"},{\"p\":\"/how-we-market\",\"t\":\"How we market your home\",\"k\":\"Pages\",\"d\":\"Photos, a floor plan, viewings and a Friday update. We use the major property portals,…\"},{\"p\":\"/how-we-market-auction\",\"t\":\"How we market your property at auction\",\"k\":\"Pages\",\"d\":\"Photographs, a legal pack, your own page in our online catalogue and viewings for buyers.…\"},{\"p\":\"/how-we-market-commercial\",\"t\":\"How we market your commercial property\",\"k\":\"Pages\",\"d\":\"Professional photographs, details written for commercial buyers and a Friday update. We…\"},{\"p\":\"/instruct\",\"t\":\"Instruct us online: start your sale\",\"k\":\"Pages\",\"d\":\"Ready to sell your home in Staffordshire or the Midlands? Instruct us online in a few…\"},{\"p\":\"/landlords-and-investors\",\"t\":\"Selling a Rental Property or Portfolio\",\"k\":\"Pages\",\"d\":\"Selling a rental, an HMO or a portfolio, with tenants in place or vacant, in Staffordshire…\"},{\"p\":\"/legal\",\"t\":\"Company information\",\"k\":\"Pages\",\"d\":\"Company information for Assured Estates, a trading name of Assured Estates Group Limited:…\"},{\"p\":\"/local-data\",\"t\":\"Local Area Facts for Staffordshire and the Midlands\",\"k\":\"Pages\",\"d\":\"Schools and Ofsted results, stations, crime, council tax, air quality, mortgage rates and…\"},{\"p\":\"/our-promise\",\"t\":\"Our Promise: 12 Commitments to Every Seller\",\"k\":\"Pages\",\"d\":\"Twelve commitments to every seller: a written valuation, published fees, no sale no fee, a…\"},{\"p\":\"/privacy\",\"t\":\"Privacy notice\",\"k\":\"Pages\",\"d\":\"Our privacy notice: the personal data we collect from sellers, buyers, bidders and account…\"},{\"p\":\"/probate-property-auction\",\"t\":\"Probate Property Auction for Inherited Homes\",\"k\":\"Pages\",\"d\":\"How a probate property auction works, selling before the grant, what it costs and the…\"},{\"p\":\"/properties\",\"t\":\"Homes for sale\",\"k\":\"Pages\",\"d\":\"Houses and flats for sale across Staffordshire and the Midlands, with Assured Estates.\"},{\"p\":\"/properties/commercial\",\"t\":\"Commercial property for sale\",\"k\":\"Pages\",\"d\":\"Shops, offices, industrial units, mixed-use buildings and land for sale across…\"},{\"p\":\"/register\",\"t\":\"Register as a Buyer or Seller\",\"k\":\"Pages\",\"d\":\"Tell us what you want to buy, book a free valuation, or register your interest in our…\"},{\"p\":\"/sell\",\"t\":\"Sell your house in Staffordshire & the Midlands\",\"k\":\"Pages\",\"d\":\"Free valuation within 72 hours. Estate agency with every fee published and no sale, no…\"},{\"p\":\"/sold\",\"t\":\"Recently sold homes and commercial property\",\"k\":\"Pages\",\"d\":\"Homes that have sold and projects delivered by our founders across Staffordshire and the…\"},{\"p\":\"/terms\",\"t\":\"Website terms of use\",\"k\":\"Pages\",\"d\":\"Terms of use for the Assured Estates website: who runs it, accounts and online bidding,…\"},{\"p\":\"/terms-of-business\",\"t\":\"Terms of business for sellers\",\"k\":\"Pages\",\"d\":\"Our terms for sellers: 1.2% estate agency on a 12-week agreement, auction from £350, and…\"},{\"p\":\"/traditional-or-conditional-auction\",\"t\":\"Traditional or conditional auction? Pros and cons\",\"k\":\"Pages\",\"d\":\"How traditional and conditional property auctions differ, what each is good and bad at for…\"},{\"p\":\"/areas\",\"t\":\"Areas we cover: Staffordshire and the Midlands\",\"k\":\"Areas\",\"d\":\"Areas we cover across Staffordshire and the Midlands, with local sold prices and every fee…\"},{\"p\":\"/estate-agents-birmingham\",\"t\":\"Estate agents in Birmingham: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Selling a home in Birmingham? We sell on the open market with every fee published and no…\"},{\"p\":\"/estate-agents-burton-upon-trent\",\"t\":\"Estate agents in Burton upon Trent: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Burton upon Trent, Branston and Uttoxeter. Every fee published and a free…\"},{\"p\":\"/estate-agents-cannock\",\"t\":\"Estate agents in Cannock: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Cannock, Hednesford and Rugeley. Sell your home with every fee published…\"},{\"p\":\"/estate-agents-coventry\",\"t\":\"Estate agents in Coventry: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Selling a home in Coventry? We sell on the open market with every fee published and no…\"},{\"p\":\"/estate-agents-dudley\",\"t\":\"Estate agents in Dudley: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Dudley, Stourbridge, Halesowen and Sedgley. Every fee published and a…\"},{\"p\":\"/estate-agents-leamington-spa\",\"t\":\"Estate agents in Leamington Spa: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Leamington Spa, Warwick and Whitnash. Every fee published and a free…\"},{\"p\":\"/estate-agents-lichfield\",\"t\":\"Estate agents in Lichfield: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Lichfield, Burntwood and the villages. Sell your home with every fee…\"},{\"p\":\"/estate-agents-newcastle-under-lyme\",\"t\":\"Estate agents in Newcastle-under-Lyme: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Newcastle-under-Lyme, Kidsgrove and Keele. Every fee published and a free…\"},{\"p\":\"/estate-agents-nuneaton\",\"t\":\"Estate agents in Nuneaton: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Nuneaton and Bedworth. Sell your home with every fee published and no…\"},{\"p\":\"/estate-agents-rugby\",\"t\":\"Estate agents in Rugby: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Rugby, Bilton, Hillmorton and the villages. Sell your home with every fee…\"},{\"p\":\"/estate-agents-solihull\",\"t\":\"Estate agents in Solihull: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Selling a home in Solihull? We sell on the open market with every fee published and no…\"},{\"p\":\"/estate-agents-stafford\",\"t\":\"Estate agents in Stafford: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Stafford and Stone. Every fee published, a free written valuation and one…\"},{\"p\":\"/estate-agents-staffordshire\",\"t\":\"Independent estate agents in Staffordshire\",\"k\":\"Areas\",\"d\":\"Independent estate agents across Staffordshire. Every fee published, local sold prices and…\"},{\"p\":\"/estate-agents-stoke-on-trent\",\"t\":\"Independent estate agents in Stoke-on-Trent\",\"k\":\"Areas\",\"d\":\"Selling a home in Stoke-on-Trent or Staffordshire? We sell on the open market with every…\"},{\"p\":\"/estate-agents-sutton-coldfield\",\"t\":\"Estate agents in Sutton Coldfield: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Sutton Coldfield, Four Oaks, Walmley and Boldmere. Sell your home with…\"},{\"p\":\"/estate-agents-tamworth\",\"t\":\"Estate agents in Tamworth: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in Tamworth, Wilnecote and Fazeley. Sell your home with every fee published,…\"},{\"p\":\"/estate-agents-walsall\",\"t\":\"Estate agents in Walsall: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Selling a home in Walsall? We sell on the open market with every fee published and no…\"},{\"p\":\"/estate-agents-warwickshire\",\"t\":\"Estate agents in Warwickshire: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Selling in Warwickshire? Every fee published, local sold prices and a free valuation…\"},{\"p\":\"/estate-agents-west-bromwich\",\"t\":\"Estate agents in West Bromwich: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Estate agents in West Bromwich and Sandwell, from Great Barr to Oldbury. Sell your home…\"},{\"p\":\"/estate-agents-wolverhampton\",\"t\":\"Estate agents in Wolverhampton: clear fees, no sale no fee\",\"k\":\"Areas\",\"d\":\"Selling in Wolverhampton? Every fee published, local sold prices and a free valuation…\"},{\"p\":\"/property-auction-birmingham\",\"t\":\"Sell your house at auction in Birmingham\",\"k\":\"Areas\",\"d\":\"Sell your house or flat at auction in Birmingham. Free appraisal, first auction around mid…\"},{\"p\":\"/property-auction-burton-upon-trent\",\"t\":\"Sell your house at auction in Burton upon Trent\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Burton upon Trent or Uttoxeter. Free appraisal, first…\"},{\"p\":\"/property-auction-cannock\",\"t\":\"Sell your house at auction in Cannock\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Cannock, Hednesford or Rugeley. Free appraisal, first…\"},{\"p\":\"/property-auction-coventry\",\"t\":\"Sell your house at auction in Coventry\",\"k\":\"Areas\",\"d\":\"Sell your house, flat or HMO at auction in Coventry. Free appraisal, first auction around…\"},{\"p\":\"/property-auction-dudley\",\"t\":\"Sell your house at auction in Dudley\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Dudley, Stourbridge, Halesowen or Brierley Hill. Free…\"},{\"p\":\"/property-auction-leamington-spa\",\"t\":\"Sell your house at auction in Leamington Spa\",\"k\":\"Areas\",\"d\":\"Sell your flat, house or HMO at auction in Leamington Spa, Warwick or Kenilworth. Free…\"},{\"p\":\"/property-auction-lichfield\",\"t\":\"Sell your house at auction in Lichfield\",\"k\":\"Areas\",\"d\":\"Sell your property at auction in Lichfield, Burntwood or the villages. Free appraisal,…\"},{\"p\":\"/property-auction-newcastle-under-lyme\",\"t\":\"Sell your house at auction in Newcastle-under-Lyme\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Newcastle-under-Lyme, Kidsgrove or near Keele. Free…\"},{\"p\":\"/property-auction-nuneaton\",\"t\":\"Sell your house at auction in Nuneaton\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Nuneaton, Bedworth or Bulkington. Free appraisal, first…\"},{\"p\":\"/property-auction-rugby\",\"t\":\"Sell your house at auction in Rugby\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Rugby, Dunchurch or the villages. Free appraisal, first…\"},{\"p\":\"/property-auction-solihull\",\"t\":\"Sell your house at auction in Solihull\",\"k\":\"Areas\",\"d\":\"Sell or buy at auction in Solihull in about five weeks, or sell on the open market with…\"},{\"p\":\"/property-auction-stafford\",\"t\":\"Sell your house at auction in Stafford\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Stafford, Stone or Eccleshall. Free appraisal, first auction…\"},{\"p\":\"/property-auction-staffordshire\",\"t\":\"Sell your house at auction in Staffordshire\",\"k\":\"Areas\",\"d\":\"Sell your property at auction in Staffordshire: houses, cottages, barns and land. Free…\"},{\"p\":\"/property-auction-stoke-on-trent\",\"t\":\"Sell your house at auction in Stoke-on-Trent\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Stoke-on-Trent. Free appraisal, first auction around mid…\"},{\"p\":\"/property-auction-sutton-coldfield\",\"t\":\"Sell your house at auction in Sutton Coldfield\",\"k\":\"Areas\",\"d\":\"Sell your house, bungalow or retirement flat at auction in Sutton Coldfield. Free…\"},{\"p\":\"/property-auction-tamworth\",\"t\":\"Sell your house at auction in Tamworth\",\"k\":\"Areas\",\"d\":\"Sell your house or maisonette at auction in Tamworth. Free appraisal, first auction around…\"},{\"p\":\"/property-auction-walsall\",\"t\":\"Sell your house at auction in Walsall\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Walsall, Bloxwich, Willenhall or Aldridge. Free appraisal,…\"},{\"p\":\"/property-auction-warwickshire\",\"t\":\"Sell your house at auction in Warwickshire\",\"k\":\"Areas\",\"d\":\"Sell your property at auction in Warwickshire: period homes, cottages and land. Free…\"},{\"p\":\"/property-auction-west-bromwich\",\"t\":\"Sell your house at auction in West Bromwich\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in West Bromwich, Smethwick, Oldbury or Tipton. Free appraisal,…\"},{\"p\":\"/property-auction-wolverhampton\",\"t\":\"Sell your house at auction in Wolverhampton\",\"k\":\"Areas\",\"d\":\"Sell your house at auction in Wolverhampton. Free appraisal, first auction around mid…\"},{\"p\":\"/auction-guides\",\"t\":\"Auction guides: buying and selling at auction\",\"k\":\"Guides\",\"d\":\"Every Assured Estates auction guide in one place: traditional and conditional auctions…\"},{\"p\":\"/auction-help\",\"t\":\"Auction help centre: answers for bidders\",\"k\":\"Guides\",\"d\":\"Quick answers for bidders at our online property auctions: accounts, ID checks, card…\"},{\"p\":\"/faq\",\"t\":\"Frequently asked questions\",\"k\":\"Guides\",\"d\":\"Answers to common questions: our 1.2% fee, no sale no fee, our 12-week agreement,…\"},{\"p\":\"/glossary\",\"t\":\"Property Glossary: Selling, Buying and Auction Terms\",\"k\":\"Guides\",\"d\":\"A plain-English glossary of property terms for sellers and buyers, from agreement in…\"},{\"p\":\"/guides/\",\"t\":\"Property Guides: Selling, Buying and Auctions\",\"k\":\"Guides\",\"d\":\"Free, plain-English guides to selling, buying and property auctions in Staffordshire and…\"},{\"p\":\"/guides/after-the-hammer-falls\",\"t\":\"After Bidding Ends: Deposit, Exchange and Completion\",\"k\":\"Guides\",\"d\":\"What happens after you win or sell at auction: the 10% deposit, exchange of contracts,…\"},{\"p\":\"/guides/auction-basics\",\"t\":\"Auction basics: how property auctions work\",\"k\":\"Guides\",\"d\":\"How a property auction works, from free valuation and legal pack to auction day and…\"},{\"p\":\"/guides/auction-buyer-fees-compared\",\"t\":\"Auction Buyer Fees Compared: Admin Fees and Buyer Premiums\",\"k\":\"Guides\",\"d\":\"What you pay on top of the winning bid: our buyer fees compared with typical admin fees,…\"},{\"p\":\"/guides/auction-id-checks\",\"t\":\"ID checks at auction: who is checked\",\"k\":\"Guides\",\"d\":\"Who is ID-checked at our auctions, what you need, how long it takes and what it costs: we…\"},{\"p\":\"/guides/auction-seller-fees-compared\",\"t\":\"Auction Fees for Sellers: Auctioneer Commission Compared\",\"k\":\"Guides\",\"d\":\"What it costs to sell at auction: our seller fees compared with typical auction houses.\"},{\"p\":\"/guides/beware-of-quick-sale-companies\",\"t\":\"Quick House Sale Companies: Risks and Alternatives\",\"k\":\"Guides\",\"d\":\"Thinking of a \\\"we buy any house\\\" offer? The risks of quick-sale companies, the checks to…\"},{\"p\":\"/guides/bridging-loans-and-auction-finance\",\"t\":\"Bridging Loans and Auction Finance Explained\",\"k\":\"Guides\",\"d\":\"How bridging loans fund auction purchases and unmortgageable homes: common uses, costs,…\"},{\"p\":\"/guides/buying\",\"t\":\"Buying guides: auction and open market\",\"k\":\"Guides\",\"d\":\"Guides for buyers across Staffordshire and the Midlands, at auction and on the open…\"},{\"p\":\"/guides/buying-a-home-in-stoke-on-trent\",\"t\":\"Buying a home in Stoke-on-Trent and North Staffordshire\",\"k\":\"Guides\",\"d\":\"A buyer's guide to Stoke-on-Trent and North Staffordshire: the six towns, nearby areas…\"},{\"p\":\"/guides/buying-a-rural-home-in-staffordshire\",\"t\":\"Buying a rural home in Staffordshire\",\"k\":\"Guides\",\"d\":\"What to check before buying a rural home in Staffordshire: septic tanks, private water,…\"},{\"p\":\"/guides/buying-at-auction-with-a-mortgage\",\"t\":\"Buying at auction with a mortgage\",\"k\":\"Guides\",\"d\":\"Buying at auction with a mortgage: traditional or conditional lots, what to arrange before…\"},{\"p\":\"/guides/buying-commercial-property-use-classes-and-leases\",\"t\":\"Buying Commercial Property: Use Classes and Leases\",\"k\":\"Guides\",\"d\":\"Buying commercial property: planning use classes, what to check in a commercial lease,…\"},{\"p\":\"/guides/capital-gains-tax-when-you-sell\",\"t\":\"Capital Gains Tax When You Sell a Rental or Inherited Home\",\"k\":\"Guides\",\"d\":\"Capital Gains Tax when selling a rental, inherited or second home: the 18% and 24% rates,…\"},{\"p\":\"/guides/choosing-an-estate-agent\",\"t\":\"How to Choose an Estate Agent: Beyond the Fee\",\"k\":\"Guides\",\"d\":\"Choosing an estate agent: what to ask about fees, tie-in periods, sole agency, portals and…\"},{\"p\":\"/guides/choosing-the-right-survey\",\"t\":\"Which House Survey Do I Need? RICS Levels Explained\",\"k\":\"Guides\",\"d\":\"RICS Level 1, 2 and 3 surveys compared, why a lender's valuation is not a survey, and…\"},{\"p\":\"/guides/coal-mining-searches-stoke-on-trent\",\"t\":\"Coal mining searches in Stoke-on-Trent\",\"k\":\"Guides\",\"d\":\"Why coal mining searches are standard in Stoke-on-Trent and North Staffordshire, what the…\"},{\"p\":\"/guides/commercial-land-and-property-types\",\"t\":\"Commercial, land and property types guides\",\"k\":\"Guides\",\"d\":\"Development sites, commercial property, and houses vs flats vs HMOs: plain-English guides…\"},{\"p\":\"/guides/commercial-property-costs-tax-and-checks\",\"t\":\"Commercial Property Costs, Tax and Building Checks\",\"k\":\"Guides\",\"d\":\"The costs and checks when buying commercial property: VAT and TOGC, Stamp Duty, business…\"},{\"p\":\"/guides/conveyancing-costs-and-delays\",\"t\":\"How Much Does Conveyancing Cost and What Causes Delays?\",\"k\":\"Guides\",\"d\":\"What a conveyancing quote should include for a sale or purchase, the common causes of…\"},{\"p\":\"/guides/conveyancing-for-buyers\",\"t\":\"The Conveyancing Process for Buyers Explained Step by Step\",\"k\":\"Guides\",\"d\":\"Conveyancing for buyers: instructing a solicitor, searches, enquiries, mortgage offer,…\"},{\"p\":\"/guides/conveyancing-for-sellers\",\"t\":\"The Conveyancing Process for Sellers Explained Step by Step\",\"k\":\"Guides\",\"d\":\"Conveyancing for sellers: instructing early, the property forms, documents to provide,…\"},{\"p\":\"/guides/cost-of-holding-an-empty-property\",\"t\":\"What Does an Empty House Cost Each Month?\",\"k\":\"Guides\",\"d\":\"The monthly cost of holding an empty inherited or project property: council tax premiums,…\"},{\"p\":\"/guides/divorce-options-for-the-family-home\",\"t\":\"The Family Home in a Divorce: Sell, Buy Out or Delay\",\"k\":\"Guides\",\"d\":\"The four options for the family home when a couple separates: sell and split, buy out,…\"},{\"p\":\"/guides/do-i-have-to-disclose-problems\",\"t\":\"Do I Have to Disclose Problems When Selling a House?\",\"k\":\"Guides\",\"d\":\"What sellers must disclose: the property information form, the agent's duty to share…\"},{\"p\":\"/guides/estate-agent-fees-solihull-compared\",\"t\":\"Estate Agent Fees in Solihull Compared\",\"k\":\"Guides\",\"d\":\"What estate agents charge in Solihull: our 1.2%, no sale no fee rate compared with…\"},{\"p\":\"/guides/exchange-and-completion-explained\",\"t\":\"Exchange and Completion Explained: What Happens and How Long\",\"k\":\"Guides\",\"d\":\"What exchange and completion mean, how long conveyancing takes, why auction sales complete…\"},{\"p\":\"/guides/finance-and-tax\",\"t\":\"Finance and tax guides for property\",\"k\":\"Guides\",\"d\":\"How buyers fund a purchase, from mortgages to bridging loans, and the tax sellers need to…\"},{\"p\":\"/guides/first-time-auction-buyer-mistakes\",\"t\":\"First-time auction buyer mistakes\",\"k\":\"Guides\",\"d\":\"Ten avoidable mistakes first-time property auction buyers make, from skipping the legal…\"},{\"p\":\"/guides/first-time-buyer-guide\",\"t\":\"What Is a First-Time Buyer? A Plain-English Guide\",\"k\":\"Guides\",\"d\":\"A first-time buyer guide for England: deposits, the Lifetime ISA, 95% mortgages, shared…\"},{\"p\":\"/guides/freehold-leasehold-at-auction\",\"t\":\"Freehold and leasehold at auction\",\"k\":\"Guides\",\"d\":\"Freehold, leasehold and share of freehold explained for auction buyers: lease length,…\"},{\"p\":\"/guides/funding-options-at-a-glance\",\"t\":\"Property Finance Compared: Cash, Mortgage or Bridging\",\"k\":\"Guides\",\"d\":\"Seven ways to fund a property purchase compared, from cash and residential mortgages to…\"},{\"p\":\"/guides/guide-price-vs-reserve-price\",\"t\":\"Guide Price vs Reserve Price at Property Auctions Explained\",\"k\":\"Guides\",\"d\":\"What is a guide price and a reserve price at a property auction? How they differ, the 10%…\"},{\"p\":\"/guides/handling-offers\",\"t\":\"How to Handle Offers on Your House\",\"k\":\"Guides\",\"d\":\"How to judge offers on your house: chain position, proof of funds or mortgage in…\"},{\"p\":\"/guides/how-a-property-auction-works-solihull\",\"t\":\"How a Property Auction Works in Solihull\",\"k\":\"Guides\",\"d\":\"The six stages of a property auction in Solihull, from free appraisal and legal pack to…\"},{\"p\":\"/guides/how-to-buy-a-house-step-by-step\",\"t\":\"How to Buy a House in England: Step by Step\",\"k\":\"Guides\",\"d\":\"A plain-English guide to buying a house in England: budget, viewings, offers,…\"},{\"p\":\"/guides/how-to-buy-at-auction-step-by-step\",\"t\":\"Buying at Auction Step by Step: From Catalogue to Keys\",\"k\":\"Guides\",\"d\":\"A practical step-by-step guide to buying property at auction, from the catalogue and legal…\"},{\"p\":\"/guides/how-to-sell-a-property-fast\",\"t\":\"How to Sell Your House Fast: Four Routes Compared\",\"k\":\"Guides\",\"d\":\"Need to sell a house quickly? Traditional auction, modern auction, a priced-to-sell…\"},{\"p\":\"/guides/how-to-sell-your-house-step-by-step\",\"t\":\"How to Sell Your House: Step by Step\",\"k\":\"Guides\",\"d\":\"The three stages from free valuation to completion, how to choose between estate agency…\"},{\"p\":\"/guides/if-an-auction-sale-falls-through\",\"t\":\"If an auction sale falls through\",\"k\":\"Guides\",\"d\":\"What happens when a buyer or seller pulls out after a property auction, at a traditional…\"},{\"p\":\"/guides/inheriting-with-siblings\",\"t\":\"Selling an Inherited House With Siblings: How to Agree\",\"k\":\"Guides\",\"d\":\"Inherited a house with brothers, sisters or other relatives? How joint owners agree a…\"},{\"p\":\"/guides/is-auction-right-for-my-property\",\"t\":\"Should I Sell at Auction or With an Estate Agent?\",\"k\":\"Guides\",\"d\":\"Which properties sell best at auction and which do better through an estate agent. We…\"},{\"p\":\"/guides/landlords-selling-up-2026\",\"t\":\"Landlords Selling Up: The 2026 Rule Changes\",\"k\":\"Guides\",\"d\":\"Selling a buy-to-let after the Renters' Rights Act: the end of Section 21, the new ground…\"},{\"p\":\"/guides/leasehold-flats-extra-checks\",\"t\":\"Buying a Leasehold Flat: Lease, Ground Rent and Charges\",\"k\":\"Guides\",\"d\":\"The extra checks when buying a leasehold flat: lease length and the 80-year rule, ground…\"},{\"p\":\"/guides/legal-checks\",\"t\":\"Legal checks: legal packs and conveyancing\",\"k\":\"Guides\",\"d\":\"Legal packs, special conditions, disclosure and conveyancing, explained in plain English…\"},{\"p\":\"/guides/legal-pack-checklist-for-buyers\",\"t\":\"Auction Legal Pack Checklist: 10 Checks Before You Bid\",\"k\":\"Guides\",\"d\":\"A ten-point legal pack checklist for auction buyers: title, covenants, access, searches,…\"},{\"p\":\"/guides/paperwork-before-marketing\",\"t\":\"Documents You Need to Sell a House\",\"k\":\"Guides\",\"d\":\"The paperwork to gather before selling a house: EPC, ID, title, planning and building…\"},{\"p\":\"/guides/pre-auction-offers-and-unsold-lots\",\"t\":\"Pre-Auction Offers and Buying Unsold Lots Explained\",\"k\":\"Guides\",\"d\":\"Can you make an offer before an auction, and what happens to lots that do not sell? How…\"},{\"p\":\"/guides/preparing-your-home-for-viewings\",\"t\":\"Preparing Your Home for Viewings\",\"k\":\"Guides\",\"d\":\"How to prepare your home for viewings: declutter, small repairs, light and warmth, photos…\"},{\"p\":\"/guides/probate-sales-steps-for-executors\",\"t\":\"Selling a Probate Property: Steps for Executors\",\"k\":\"Guides\",\"d\":\"A step-by-step guide for executors selling a house: securing it, insurance, the probate…\"},{\"p\":\"/guides/property-auctions-stoke-on-trent\",\"t\":\"Property Auctions in Stoke-on-Trent: Is It Right for You?\",\"k\":\"Guides\",\"d\":\"Property auctions in Stoke-on-Trent: which homes suit auction, local sold prices, how long…\"},{\"p\":\"/guides/questions-to-ask-the-estate-agent\",\"t\":\"Questions to Ask an Estate Agent When Viewing a House\",\"k\":\"Guides\",\"d\":\"The questions to ask an estate agent at a viewing: why the sellers are moving, the chain,…\"},{\"p\":\"/guides/red-flags-when-buying\",\"t\":\"Red Flags When Buying a House: Six Warning Signs\",\"k\":\"Guides\",\"d\":\"Six red flags when buying a home: frequent sales, unapproved extensions, fresh paint on…\"},{\"p\":\"/guides/refurbishment-and-development-finance\",\"t\":\"Refurbishment and Development Finance Explained\",\"k\":\"Guides\",\"d\":\"How refurbishment and development finance work: staged drawdowns, light and heavy…\"},{\"p\":\"/guides/registering-to-bid\",\"t\":\"How to Register to Bid at a Property Auction: ID and Funds\",\"k\":\"Guides\",\"d\":\"What you need to register for a property auction: ID and proof of funds for anti-money…\"},{\"p\":\"/guides/reservation-agreement-explained\",\"t\":\"The reservation agreement explained\",\"k\":\"Guides\",\"d\":\"What the reservation agreement at a conditional auction says, what the reservation fee…\"},{\"p\":\"/guides/residential-and-buy-to-let-mortgages\",\"t\":\"Residential vs Buy-to-Let Mortgages: How Lenders Decide\",\"k\":\"Guides\",\"d\":\"Residential and buy-to-let mortgages explained: what lenders assess, agreement in…\"},{\"p\":\"/guides/selling\",\"t\":\"Selling guides: estate agency and auction\",\"k\":\"Guides\",\"d\":\"Guides for sellers across Staffordshire and the Midlands, with agency and auction fees…\"},{\"p\":\"/guides/selling-a-development-site-with-planning\",\"t\":\"Selling Land With Planning Permission\",\"k\":\"Guides\",\"d\":\"How to sell a development site with planning permission: the documents buyers ask for,…\"},{\"p\":\"/guides/selling-a-house-during-divorce\",\"t\":\"Selling a House in a Divorce: Consent and Equity\",\"k\":\"Guides\",\"d\":\"How to sell a jointly owned home during divorce or separation: consent and home rights,…\"},{\"p\":\"/guides/selling-a-house-flat-or-hmo\",\"t\":\"Selling a House, Flat or HMO: What Each Sale Involves\",\"k\":\"Guides\",\"d\":\"How selling a freehold house, a leasehold flat and an HMO differ: the buyers, documents,…\"},{\"p\":\"/guides/selling-a-house-in-stoke-on-trent\",\"t\":\"Selling a house in Stoke-on-Trent: a local guide\",\"k\":\"Guides\",\"d\":\"Selling a house in Stoke-on-Trent: local prices from the UK House Price Index, the checks…\"},{\"p\":\"/guides/selling-a-house-with-structural-problems\",\"t\":\"Selling a House With Structural Problems\",\"k\":\"Guides\",\"d\":\"Selling a house with subsidence, cracks, damp, wall tie failure or Japanese knotweed: what…\"},{\"p\":\"/guides/selling-a-property-that-needs-refurbishment\",\"t\":\"Selling a House That Needs Renovation\",\"k\":\"Guides\",\"d\":\"How to sell an unmodernised or unmortgageable house: who buys renovation projects, why…\"},{\"p\":\"/guides/selling-a-rental-or-hmo-in-stoke-on-trent\",\"t\":\"Selling a rental property or HMO in Stoke-on-Trent\",\"k\":\"Guides\",\"d\":\"Selling a buy-to-let or HMO in Stoke-on-Trent: the city-wide Article 4 Direction, HMO…\"},{\"p\":\"/guides/selling-an-hmo-birmingham\",\"t\":\"Selling an HMO in Birmingham: Licensing and Article 4\",\"k\":\"Guides\",\"d\":\"How to sell an HMO in Birmingham: licensing, the city-wide Article 4 direction, the…\"},{\"p\":\"/guides/selling-an-inherited-property\",\"t\":\"Selling an Inherited Property: Keep, Let or Sell?\",\"k\":\"Guides\",\"d\":\"Inherited a house? Your three options once it is in your name, the tax position, selling a…\"},{\"p\":\"/guides/selling-at-auction-solihull\",\"t\":\"Selling a Property at Auction in Solihull: How It Works\",\"k\":\"Guides\",\"d\":\"How selling at auction works with us: free appraisal, legal pack, marketing, auction day,…\"},{\"p\":\"/guides/selling-before-probate-is-granted\",\"t\":\"Can I Sell a House Before Probate Is Granted?\",\"k\":\"Guides\",\"d\":\"What executors can do before the grant of probate: valuing, marketing and agreeing a sale,…\"},{\"p\":\"/guides/selling-land-without-planning\",\"t\":\"Selling Land Without Planning: Hope Value and Overage\",\"k\":\"Guides\",\"d\":\"How to sell garden land, plots and sites without planning permission: hope value, selling…\"},{\"p\":\"/guides/selling-situations\",\"t\":\"Selling Situations: Divorce, Probate and More\",\"k\":\"Guides\",\"d\":\"Divorce, probate, inheritance, landlords leaving the market, selling fast and problem…\"},{\"p\":\"/guides/should-i-renovate-before-selling\",\"t\":\"Should I Renovate Before Selling My House?\",\"k\":\"Guides\",\"d\":\"Should you renovate before selling? Which improvements pay for themselves, which do not,…\"},{\"p\":\"/guides/special-conditions-and-hidden-costs\",\"t\":\"Special Conditions and Hidden Auction Costs\",\"k\":\"Guides\",\"d\":\"The hidden costs in auction special conditions: seller's legal fees, search costs, buyer's…\"},{\"p\":\"/guides/stamp-duty-in-england\",\"t\":\"Stamp Duty Rates in England 2026: What Buyers Pay\",\"k\":\"Guides\",\"d\":\"Stamp Duty Land Tax rates in England, first-time buyer relief, the surcharge on additional…\"},{\"p\":\"/guides/stoke-on-trent-house-prices\",\"t\":\"Stoke-on-Trent house prices: what the official figures say\",\"k\":\"Guides\",\"d\":\"Average house prices in Stoke-on-Trent and North Staffordshire from the official UK House…\"},{\"p\":\"/guides/tenants-in-situ-or-vacant-possession\",\"t\":\"Tenants in Situ or Vacant Possession: Which Sells Better?\",\"k\":\"Guides\",\"d\":\"Should you sell a rental with the tenant in place or empty? The trade-offs on price, speed…\"},{\"p\":\"/guides/tips-for-a-successful-auction-sale\",\"t\":\"Five Tips for a Successful Property Auction Sale\",\"k\":\"Guides\",\"d\":\"How to get the best price at auction: setting the guide price, having the legal pack…\"},{\"p\":\"/guides/traditional-vs-modern-method-auction\",\"t\":\"Traditional vs Modern Method of Auction\",\"k\":\"Guides\",\"d\":\"Traditional and modern method auctions compared: when contracts exchange, deposits and…\"},{\"p\":\"/guides/viewing-an-auction-property\",\"t\":\"Viewing an Auction Property: What to Check Before You Bid\",\"k\":\"Guides\",\"d\":\"How to get the most from viewing an auction lot: what to check, who to bring, and when a…\"},{\"p\":\"/guides/what-happens-on-auction-day\",\"t\":\"What Happens on Property Auction Day: Bidding and Winning\",\"k\":\"Guides\",\"d\":\"A buyer&#x27;s guide to auction day: reading the addendum, how bidding works, sticking to…\"},{\"p\":\"/guides/what-is-in-an-auction-legal-pack\",\"t\":\"What Is in an Auction Legal Pack? Every Document Explained\",\"k\":\"Guides\",\"d\":\"What is in an auction legal pack: title, searches, TA6 and TA10 forms, the lease, EPC,…\"},{\"p\":\"/guides/what-to-check-at-a-viewing\",\"t\":\"What to Check at a Viewing: A Checklist for Buyers\",\"k\":\"Guides\",\"d\":\"A viewing checklist for house buyers: what to check outside and inside, local points like…\"},{\"p\":\"/calculators\",\"t\":\"Property calculators: stamp duty, selling costs and yield\",\"k\":\"Calculators\",\"d\":\"Free property calculators for England: stamp duty, what you keep when you sell, auction or…\"},{\"p\":\"/calculators/auction-buying-costs\",\"t\":\"Auction buying costs calculator: fees, deposit and stamp duty\",\"k\":\"Calculators\",\"d\":\"Work out what you pay when you win and the full cost of buying a property at auction:…\"},{\"p\":\"/calculators/auction-or-estate-agent\",\"t\":\"Auction or estate agent calculator: which leaves you more?\",\"k\":\"Calculators\",\"d\":\"Compare what you would keep selling a house at auction or through an estate agent,…\"},{\"p\":\"/calculators/cost-of-selling-a-house\",\"t\":\"Cost of selling a house calculator: what you walk away with\",\"k\":\"Calculators\",\"d\":\"Work out what it costs to sell a house and what you would walk away with after the estate…\"},{\"p\":\"/calculators/rental-yield-calculator\",\"t\":\"Rental yield calculator: gross and net yield on a buy-to-let\",\"k\":\"Calculators\",\"d\":\"Work out the gross and net rental yield on a buy-to-let, including empty weeks, running…\"},{\"p\":\"/calculators/stamp-duty-calculator\",\"t\":\"Stamp duty calculator for England: 2026 rates\",\"k\":\"Calculators\",\"d\":\"Work out Stamp Duty Land Tax on a home in England at the current rates, for home movers,…\"},{\"p\":\"/instant-valuation\",\"t\":\"Instant online valuation: free house price estimate\",\"k\":\"Calculators\",\"d\":\"Free instant online valuation for homes in Staffordshire and the Midlands. An estimate…\"},{\"p\":\"/price-guide\",\"t\":\"Instant price guide: what homes in your postcode sold for\",\"k\":\"Calculators\",\"d\":\"Enter a postcode to see what homes on your street and nearby sold for, from HM Land…\"},{\"p\":\"/which-route\",\"t\":\"Estate agency or auction? A one-minute check\",\"k\":\"Calculators\",\"d\":\"Not sure whether to sell through an estate agent or at auction? Answer five quick…\"},{\"p\":\"/auction-terms\",\"t\":\"Auction terms for buyers and bidders\",\"k\":\"Auctions\",\"d\":\"Assured Estates auction terms for buyers: registering to bid, ID checks, buyer fees, guide…\"},{\"p\":\"/auctions\",\"t\":\"Property Auctions in Staffordshire and the Midlands\",\"k\":\"Auctions\",\"d\":\"Our online property auctions start around mid 2027. Book a free auction appraisal or…\"},{\"p\":\"/auctions/appraisal\",\"t\":\"Free auction appraisal\",\"k\":\"Auctions\",\"d\":\"Free, no-obligation auction appraisal for property in Staffordshire and the Midlands. Find…\"},{\"p\":\"/auctions/buying-guide\",\"t\":\"Online auction buying guide: how to buy a property at auction\",\"k\":\"Auctions\",\"d\":\"How to buy a property at an Assured Estates online auction, traditional or conditional:…\"},{\"p\":\"/auctions/commercial\",\"t\":\"Commercial auction lots\",\"k\":\"Auctions\",\"d\":\"Commercial property auction lots across Staffordshire and the Midlands. Shops, offices,…\"},{\"p\":\"/auctions/lots\",\"t\":\"Auction catalogue: current property lots\",\"k\":\"Auctions\",\"d\":\"Bid online on property auctions across Staffordshire and the Midlands. See every cost…\"},{\"p\":\"/auctions/residential\",\"t\":\"Residential auction lots\",\"k\":\"Auctions\",\"d\":\"Residential property auction lots across Staffordshire and the Midlands. Houses, flats and…\"},{\"p\":\"/auctions/results\",\"t\":\"Auction results\",\"k\":\"Auctions\",\"d\":\"Results of Assured Estates property auctions: what every lot sold for, how many lots sold…\"},{\"p\":\"/house-prices/birmingham\",\"t\":\"Birmingham house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Birmingham sold for a middle price of £232,000 in the year to October 2026, up…\"},{\"p\":\"/house-prices/bromsgrove\",\"t\":\"Bromsgrove house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Bromsgrove sold for a middle price of £325,000 in the year to October 2026, up…\"},{\"p\":\"/house-prices/burton-upon-trent\",\"t\":\"Burton upon Trent house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Burton upon Trent sold for a middle price of £235,000 in the year to October…\"},{\"p\":\"/house-prices/cannock\",\"t\":\"Cannock house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Cannock sold for a middle price of £230,000 in the year to October 2026, down…\"},{\"p\":\"/house-prices/coventry\",\"t\":\"Coventry house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Coventry sold for a middle price of £232,000 in the year to October 2026, up…\"},{\"p\":\"/house-prices/dudley\",\"t\":\"Dudley house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Dudley sold for a middle price of £225,000 in the year to October 2026, up 2.3%.…\"},{\"p\":\"/house-prices/kidderminster\",\"t\":\"Kidderminster house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Kidderminster sold for a middle price of £240,000 in the year to October 2026,…\"},{\"p\":\"/house-prices/leamington-spa\",\"t\":\"Leamington Spa house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Leamington Spa sold for a middle price of £330,000 in the year to October 2026,…\"},{\"p\":\"/house-prices/lichfield\",\"t\":\"Lichfield house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Lichfield sold for a middle price of £335,000 in the year to October 2026, down…\"},{\"p\":\"/house-prices/newcastle-under-lyme\",\"t\":\"Newcastle-under-Lyme house prices and sold prices\",\"k\":\"House prices\",\"d\":\"Homes in Newcastle-under-Lyme sold for a middle price of £195,000 in the year to October…\"},{\"p\":\"/house-prices/nuneaton\",\"t\":\"Nuneaton house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Nuneaton sold for a middle price of £237,750 in the year to October 2026, down…\"},{\"p\":\"/house-prices/redditch\",\"t\":\"Redditch house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Redditch sold for a middle price of £259,000 in the year to October 2026, down…\"},{\"p\":\"/house-prices/rugby\",\"t\":\"Rugby house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Rugby sold for a middle price of £280,250 in the year to October 2026, down 8.1%.…\"},{\"p\":\"/house-prices/shrewsbury\",\"t\":\"Shrewsbury house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Shrewsbury sold for a middle price of £272,200 in the year to October 2026, up…\"},{\"p\":\"/house-prices/shropshire\",\"t\":\"Shropshire house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Shropshire sold for a middle price of £262,000 in the year to October 2026, up…\"},{\"p\":\"/house-prices/solihull\",\"t\":\"Solihull house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Solihull sold for a middle price of £365,000 in the year to October 2026, up…\"},{\"p\":\"/house-prices/stafford\",\"t\":\"Stafford house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Stafford sold for a middle price of £250,000 in the year to October 2026, down…\"},{\"p\":\"/house-prices/staffordshire\",\"t\":\"Staffordshire house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Staffordshire sold for a middle price of £242,500 in the year to October 2026,…\"},{\"p\":\"/house-prices/stoke-on-trent\",\"t\":\"Stoke-on-Trent house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Stoke-on-Trent sold for a middle price of £165,000 in the year to October 2026,…\"},{\"p\":\"/house-prices/sutton-coldfield\",\"t\":\"Sutton Coldfield house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Sutton Coldfield sold for a middle price of £377,500 in the year to October 2026,…\"},{\"p\":\"/house-prices/tamworth\",\"t\":\"Tamworth house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Tamworth sold for a middle price of £250,000 in the year to October 2026, down…\"},{\"p\":\"/house-prices/telford\",\"t\":\"Telford house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Telford sold for a middle price of £215,100 in the year to October 2026, down…\"},{\"p\":\"/house-prices/walsall\",\"t\":\"Walsall house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Walsall sold for a middle price of £210,000 in the year to October 2026, down…\"},{\"p\":\"/house-prices/warwickshire\",\"t\":\"Warwickshire house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Warwickshire sold for a middle price of £307,000 in the year to October 2026,…\"},{\"p\":\"/house-prices/west-bromwich\",\"t\":\"West Bromwich house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in West Bromwich sold for a middle price of £225,000 in the year to October 2026.…\"},{\"p\":\"/house-prices/wolverhampton\",\"t\":\"Wolverhampton house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Wolverhampton sold for a middle price of £237,750 in the year to October 2026, up…\"},{\"p\":\"/house-prices/worcester\",\"t\":\"Worcester house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Worcester sold for a middle price of £275,000 in the year to October 2026. Sold…\"},{\"p\":\"/house-prices/worcestershire\",\"t\":\"Worcestershire house prices: sold prices to October 2026\",\"k\":\"House prices\",\"d\":\"Homes in Worcestershire sold for a middle price of £285,000 in the year to October 2026,…\"},{\"p\":\"/market-reports\",\"t\":\"House price reports: Staffordshire and the Midlands\",\"k\":\"House prices\",\"d\":\"Free house price reports for 28 towns and counties and 205 postcodes across Staffordshire…\"},{\"p\":\"/sold/century-way-halesowen\",\"t\":\"Century Way, Halesowen: sold for £285,000\",\"k\":\"Sold property\",\"d\":\"A four-bedroom town house over three floors in Halesowen, sold for £285,000.\"},{\"p\":\"/sold/commercial-building-cradley-heath\",\"t\":\"Cradley Heath, West Midlands: sold for £350,000\",\"k\":\"Sold property\",\"d\":\"A two-storey commercial building in Cradley Heath, sold for £350,000.\"},{\"p\":\"/sold/cradley-park-road-netherton\",\"t\":\"Cradley Park Road, Netherton: sold for £220,000\",\"k\":\"Sold property\",\"d\":\"A well-kept terraced house with a landscaped garden in Netherton, Dudley, sold for £220,000.\"},{\"p\":\"/sold/downing-street-halesowen\",\"t\":\"Downing Street, Halesowen: sold for £285,000\",\"k\":\"Sold property\",\"d\":\"A three-bedroom house in Halesowen, sold for £285,000.\"},{\"p\":\"/sold/drayton-road-longton\",\"t\":\"Drayton Road, Longton: sold for £120,000\",\"k\":\"Sold property\",\"d\":\"A semi-detached bungalow in Longton, Stoke-on-Trent, sold for £120,000.\"},{\"p\":\"/sold/foley-street-fenton\",\"t\":\"Foley Street, Fenton: sold for £85,000\",\"k\":\"Sold property\",\"d\":\"A two-bedroom terraced house in Fenton, Stoke-on-Trent, sold for £85,000.\"},{\"p\":\"/sold/market-street-longton-1-bed\",\"t\":\"Market Street, Longton: sold for £80,000\",\"k\":\"Sold property\",\"d\":\"A bright one-bedroom flat close to Longton town centre, sold for £80,000, the full guide…\"},{\"p\":\"/sold/market-street-longton-3-bed\",\"t\":\"Market Street, Longton: sold for £95,000\",\"k\":\"Sold property\",\"d\":\"A spacious three-bedroom flat in the heart of Longton, sold for £95,000 to a private…\"},{\"p\":\"/sold/mount-pleasant-redditch-hotel\",\"t\":\"Mount Pleasant, Redditch: sold for £985,000\",\"k\":\"Sold property\",\"d\":\"A 12-room hotel business on Mount Pleasant in Redditch, sold for £985,000.\"},{\"p\":\"/sold/pitcairn-road-smethwick\",\"t\":\"Pitcairn Road, Smethwick: sold for £385,000\",\"k\":\"Sold property\",\"d\":\"A fully refurbished and extended three-bedroom semi-detached house in Smethwick, sold for…\"},{\"p\":\"/sold/regent-drive-tividale\",\"t\":\"Regent Drive, Tividale: sold for £360,000\",\"k\":\"Sold property\",\"d\":\"A refurbished and extended four-bedroom semi-detached house in Tividale, sold for £360,000.\"},{\"p\":\"/sold/restaurant-stoke-on-trent\",\"t\":\"Restaurant, Stoke-on-Trent: sold for £750,000\",\"k\":\"Sold property\",\"d\":\"A large, fully fitted restaurant with a double shopfront in Stoke-on-Trent, sold for…\"},{\"p\":\"/sold/shenstone-valley-road-halesowen\",\"t\":\"Shenstone Valley Road, Halesowen: sold for £315,000\",\"k\":\"Sold property\",\"d\":\"A fully refurbished three-bedroom semi-detached house in Halesowen, sold for £315,000.\"},{\"p\":\"/sold/takeaway-unit-basford\",\"t\":\"Basford, Stoke-on-Trent: sold for £80,000\",\"k\":\"Sold property\",\"d\":\"A takeaway unit in Basford, Stoke-on-Trent, with three newly developed rooms upstairs,…\"},{\"p\":\"/news\",\"t\":\"UK property news, updated weekly\",\"k\":\"News\",\"d\":\"Our weekly round-up of UK property news: house prices, mortgage rates, new rules and…\"},{\"p\":\"/news/2026-12-06\",\"t\":\"Mortgage rates at a three-year high, house prices on pause | Property news\",\"k\":\"News\",\"d\":\"Fixed mortgage rates climbed again in November, but lenders started trimming deals this…\"},{\"p\":\"/news/2026-12-13\",\"t\":\"Buyers hold back as an interest rate decision looms | Property news\",\"k\":\"News\",\"d\":\"House prices edged up in November for the first time since June, but surveyors report…\"},{\"p\":\"/news/2026-12-20\",\"t\":\"Interest rates held at 4% as sellers cut asking prices | Property news\",\"k\":\"News\",\"d\":\"The Bank of England kept interest rates at 4% by a single vote, and inflation held at…\"},{\"p\":\"/news/birmingham-house-prices-december-2026\",\"t\":\"Birmingham house prices: December 2026 update\",\"k\":\"News\",\"d\":\"Birmingham house prices, December 2026: typical sold price £232,000, up 0.9% in a year.…\"},{\"p\":\"/news/coventry-house-prices-december-2026\",\"t\":\"Coventry house prices: December 2026 update\",\"k\":\"News\",\"d\":\"Coventry house prices, December 2026: typical sold price £232,000, up 0.9% in a year.…\"},{\"p\":\"/news/guides\",\"t\":\"Local property guides for Staffordshire and the Midlands\",\"k\":\"News\",\"d\":\"Local guides to selling a home in Stoke-on-Trent, Birmingham, Wolverhampton, Coventry and…\"},{\"p\":\"/news/house-valuation-wolverhampton\",\"t\":\"House valuation in Wolverhampton: what’s my home worth?\",\"k\":\"News\",\"d\":\"What is your Wolverhampton home worth? The latest prices by property type, five ways to…\"},{\"p\":\"/news/sell-house-fast-stoke-on-trent\",\"t\":\"Sell your house fast in Stoke-on-Trent: the real options\",\"k\":\"News\",\"d\":\"Need to sell your house fast in Stoke-on-Trent? Compare estate agent, auction and cash…\"},{\"p\":\"/news/solihull-house-prices-december-2026\",\"t\":\"Solihull house prices: December 2026 update\",\"k\":\"News\",\"d\":\"Solihull house prices, December 2026: typical sold price £365,000, up 0.3% in a year.…\"},{\"p\":\"/news/stoke-on-trent-house-prices-december-2026\",\"t\":\"Stoke-on-Trent house prices: December 2026 update\",\"k\":\"News\",\"d\":\"Stoke-on-Trent house prices, December 2026: typical sold price £165,000, up 3.1% in a…\"},{\"p\":\"/news/walsall-house-prices-december-2026\",\"t\":\"Walsall house prices: December 2026 update\",\"k\":\"News\",\"d\":\"Walsall house prices, December 2026: typical sold price £210,000, down 2.3% in a year.…\"},{\"p\":\"/news/wolverhampton-house-prices-december-2026\",\"t\":\"Wolverhampton house prices: December 2026 update\",\"k\":\"News\",\"d\":\"Wolverhampton house prices, December 2026: typical sold price £237,750, up 1.2% in a year.…\"}]"];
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
  // /sitemap.xml: this block sees the finished sitemap (blocks after Growth add pages to it), so the real "last changed"
  // dates from the Growth block's grDates() are applied here to every page. Any doubt: the sitemap is served as it was.
  if (path === "/sitemap.xml") {
    try {
      if (res && res.status === 200 && typeof grDates === "function" && !res.headers.get("content-encoding")) {
        const x = await res.clone().text();
        const y = await grDates(x);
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
