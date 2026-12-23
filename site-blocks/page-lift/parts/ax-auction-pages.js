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
