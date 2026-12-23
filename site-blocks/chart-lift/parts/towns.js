// ---- Chart lift, part "towns" (clTw / CL_TW_): real-data charts on the town, auction-place and auction explainer pages (23 Dec 2026) ----
// The owner asked (23 Dec 2026): "make all the graphs engaging and exciting to look at" and "i dont just want pages full of
// text". This part adds charts drawn from numbers that are ALREADY in each page's HTML (it parses them; nothing is fetched,
// nothing is typed in by hand except the fixed facts of the explainer pages, which are copied word for word from those pages).
// Every word stays: tables move into a "See the ... table" fold (still in the HTML), lists and paragraphs stay where they are.
// Charts are plain HTML/CSS (real text, so search engines read every figure), not images.
//   1. /estate-agents-<town> (the 20 main-site town pages): "Local prices" table -> bars by type of home (or by area) with a
//      dashed England-average line and the year's change; "Postcode by postcode" table -> bars by postcode, highest middle
//      price first, with the number of sales (the 8 busiest first, "Show all N postcodes" for the rest, CSS only).
//   2. /property-auction-<place> (19 on the town template): the house price table (which the page folds away behind "See the
//      price table") gets the same price chart, shown open; the rents and yields table -> yield bars (best yield
//      highlighted, asking price and rent as small text), which also ends the cut-off table column on phones; under
//      "How it works", how long each step takes, drawn to scale from the step cards' own words (72 hours, four to six
//      weeks of marketing, 28 days to completion or exchange).
//   3. /property-auction-solihull (older bundler page): "What it costs in Solihull" -> cost bars on the £185,000 example, and
//      "Selling a Solihull property fast" -> a week-scaled timeline (five weeks to exchange, completion 28 days later).
//   4. /traditional-or-conditional-auction, /auction-guides, /auction-help: under "How an auction sale runs", one chart drawn
//      to scale on a shared week axis (traditional: about 28 days; conditional: exchange within 28 days, completion about 8
//      weeks) in place of the two small unscaled bars in the cards (those stay in the HTML, hidden). On
//      /traditional-or-conditional-auction also "Our fees on a £150,000 sale" -> bars (traditional vs conditional).
//   5. /probate-property-auction: "Timeline: probate auction compared with an estate agent" -> a two-row week chart (weeks
//      0 to 28) above the two lists, which stay.
//   6. /lot-14-32-lode-lane-solihull: a price-context bar (guide price and the modernised sold range on Lode Lane; no
//      reserve band while guide vs reserve is an open question, core#4) and a "what happens next" strip (viewings, auction,
//      exchange when bidding ends, completion 28 days).
//   7. /auctions: "What sellers pay: examples" and "What buyers pay: examples" -> grouped bars (traditional vs conditional)
//      at each price in the table, the tables folded below.
// Bundler pages (/probate-property-auction, /property-auction-solihull, /lot-14-32-lode-lane-solihull) hold the page twice:
// as HTML and as a JSON-escaped template that the browser swaps in. Both copies are changed; the template must still parse.
// Look: the validated chart system in site-blocks/chart-lift/BRIEF.md (steel blue #2F6FA0 first, copper #C47A2A second,
// teal #1E9C86 / copper for rise / fall with signs and arrows, neutral grey for others, 4px rounded data ends, hairline
// gridlines, dashed #56606A reference lines). Motion: bars grow and the headline number counts up once when the chart
// scrolls into view (IntersectionObserver, 700 ms ease-out); none under prefers-reduced-motion; the HTML already holds
// the final values (no empty charts without JS, no layout shift).
// Each chart is drawn only while the page still says what it shows (table heads, card and list wording are checked).
// The style goes in the head (and in the template's head), the small script at the end of the body.
// String work only, no DOM. Idempotent (marker id="cltw-css"). Never throws: on any doubt a page is returned unchanged.
// UNDO: delete this file.

const CL_TW_TOWNS = ["birmingham", "burton-upon-trent", "cannock", "coventry", "dudley", "leamington-spa", "lichfield", "newcastle-under-lyme",
  "nuneaton", "rugby", "solihull", "stafford", "staffordshire", "stoke-on-trent", "sutton-coldfield", "tamworth", "walsall", "warwickshire",
  "west-bromwich", "wolverhampton"];
const CL_TW_NAMES = { "burton-upon-trent": "Burton upon Trent", "newcastle-under-lyme": "Newcastle-under-Lyme", "stoke-on-trent": "Stoke-on-Trent",
  "west-bromwich": "West Bromwich", "sutton-coldfield": "Sutton Coldfield", "leamington-spa": "Leamington Spa" };

// ---------- styles (one block per page; the :not(#…) chains lift them above the site's own text and list rules) ----------
const CL_TW_X = ":not(#cltw1):not(#cltw2)";
const CL_TW_CSS = '<style id="cltw-css">' + [
  "figure.cltw" + CL_TW_X + "{display:block;box-sizing:border-box;margin:22px 0 18px!important;padding:22px 24px 18px!important;background:#fff!important;border:1px solid #DDE2E7!important;border-radius:0!important;box-shadow:none!important;color:#1E2328;font-family:'DM Sans',var(--sans,Inter),Arial,sans-serif!important;font-size:15px;line-height:1.45;text-align:left;max-width:100%;overflow:hidden}",
  "figure.cltw *{box-sizing:border-box}",
  "figure.cltw" + CL_TW_X + " .cltw-k{display:block;font:600 12px/1.4 'DM Sans',var(--sans,Inter),Arial,sans-serif!important;letter-spacing:.12em!important;text-transform:uppercase!important;color:#56606A!important;margin:0 0 8px!important}",
  "figure.cltw" + CL_TW_X + " .cltw-hl{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;margin:0 0 16px}",
  "figure.cltw" + CL_TW_X + " .cltw-big{font:400 44px/1.04 'Fraunces',var(--serif,'Gilda Display'),Georgia,serif!important;letter-spacing:-.01em;color:#1E2328!important;font-variant-numeric:tabular-nums lining-nums;white-space:nowrap}",
  // the count-up wrappers (cltw-n) take the headline's own font: a site rule gives every element DM Sans with !important
  "figure.cltw" + CL_TW_X + " cltw-n{font-family:inherit!important}",
  "figure.cltw" + CL_TW_X + " .cltw-hs{font-size:14.5px!important;line-height:1.45!important;color:#56606A!important;flex:1 1 220px;min-width:0}",
  "figure.cltw" + CL_TW_X + " .cltw-chip{display:inline-flex;align-items:center;gap:5px;margin:6px 0 0;padding:3px 9px;font-size:13.5px!important;line-height:1.4!important;font-weight:600;color:#1E2328!important;white-space:nowrap}",
  "figure.cltw .cltw-chip.cltw-up{background:#E2F3EF}figure.cltw .cltw-chip.cltw-down{background:#F8ECDF}",
  "figure.cltw .cltw-up .cltw-ar{color:#1E9C86}figure.cltw .cltw-down .cltw-ar{color:#C47A2A}",
  "figure.cltw .cltw-hs .cltw-chip{display:flex;width:max-content;max-width:100%}",
  // bar plot: [label | track | value]; the grid layer (gridlines + reference line) and the axis sit over the track column only
  "figure.cltw .cltw-plot{position:relative;--g:12px;--lw:clamp(104px,30%,190px);--vw:96px}",
  "figure.cltw .cltw-plot.cltw-has-ref{padding-top:24px}",
  "figure.cltw .cltw-plot.cltw-wv{--vw:136px}figure.cltw .cltw-plot.cltw-yv{--vw:52px}",
  "figure.cltw .cltw-plot.cltw-cv1{--lw:clamp(118px,36%,230px);--vw:72px}figure.cltw .cltw-plot.cltw-cv2{--lw:clamp(120px,34%,210px);--vw:118px}",
  "figure.cltw .cltw-grid{position:absolute;top:0;bottom:24px;left:calc(var(--lw) + var(--g));right:calc(var(--vw) + var(--g));pointer-events:none}",
  "figure.cltw .cltw-grid>i{position:absolute;top:0;bottom:0;width:1px;background:#E4E7EA;margin-left:-.5px}",
  "figure.cltw .cltw-ref{position:absolute;top:0;bottom:0;width:0;border-left:1.5px dashed #56606A;margin-left:-.75px;z-index:2}",
  "figure.cltw .cltw-has-ref .cltw-ref{top:18px}",
  "figure.cltw" + CL_TW_X + " .cltw-ref>em{position:absolute;top:-19px;left:-4px;font:600 12px/1.3 'DM Sans',var(--sans,Inter),Arial,sans-serif!important;font-style:normal!important;color:#1E2328!important;white-space:nowrap;background:#fff;padding:0 4px}",
  "figure.cltw" + CL_TW_X + " .cltw-ref.cltw-rr>em{left:auto;right:-4px}",
  "figure.cltw .cltw-rm,figure.cltw .cltw-refkey{display:none}",
  "figure.cltw .cltw-rows{position:relative;z-index:1;display:block;margin:0;padding:0}",
  "figure.cltw .cltw-row{display:grid;grid-template-columns:var(--lw) minmax(0,1fr) var(--vw);column-gap:var(--g);align-items:center;min-height:34px;padding:4px 0}",
  "figure.cltw .cltw-row.cltw-more{display:none}",
  "figure.cltw .cltw-tg:checked~.cltw-plot .cltw-row.cltw-more{display:grid}",
  "figure.cltw" + CL_TW_X + " .cltw-lab{font-size:14.5px!important;line-height:1.3!important;color:#1E2328!important;overflow-wrap:anywhere;min-width:0}",
  "figure.cltw" + CL_TW_X + " .cltw-lab small,figure.cltw" + CL_TW_X + " .cltw-val small{display:block;font-size:12.5px!important;line-height:1.35!important;color:#56606A!important;font-weight:400!important}",
  "figure.cltw" + CL_TW_X + " .cltw-lab a{color:#2F4558!important;font-weight:700;text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px;text-decoration-color:rgba(47,69,88,.45)}",
  "figure.cltw" + CL_TW_X + " .cltw-hi .cltw-lab{font-weight:700}",
  "figure.cltw .cltw-tr{position:relative;display:flex;height:20px;min-width:0}",
  "figure.cltw .cltw-bar{display:block;height:100%;flex:none;border-radius:0;transform-origin:0 50%}",
  "figure.cltw .cltw-tr>.cltw-bar:last-of-type{border-radius:0 4px 4px 0}",
  "figure.cltw .cltw-bar+.cltw-bar{border-left:2px solid #fff}",
  "figure.cltw" + CL_TW_X + " .cltw-val{font-size:15px!important;line-height:1.3!important;font-weight:600;color:#1E2328!important;font-variant-numeric:tabular-nums;white-space:nowrap;text-align:left}",
  "figure.cltw" + CL_TW_X + " .cltw-val .cltw-dl{display:inline;font-size:12.5px!important;font-weight:600;margin-left:6px;color:#1E2328!important}",
  "figure.cltw .cltw-c1{background:#2F6FA0}figure.cltw .cltw-c1l{background:#77A2C8}figure.cltw .cltw-c1x{background:#A9C4DD}figure.cltw .cltw-c1d{background:#24557C}figure.cltw .cltw-c1m{background:#4C80B0}",
  "figure.cltw .cltw-c2{background:#C47A2A}figure.cltw .cltw-c3{background:#1E9C86}figure.cltw .cltw-cg{background:#B8C2CC}figure.cltw .cltw-cg2{background:#CBD2D9}figure.cltw .cltw-cg3{background:#9DA9B5}",
  "figure.cltw .cltw-c2h{background:repeating-linear-gradient(135deg,#C47A2A 0 5px,#E8C8A4 5px 9px)}",
  "figure.cltw .cltw-c1h{background:repeating-linear-gradient(135deg,#2F6FA0 0 5px,#B9D0E4 5px 9px)}",
  "figure.cltw .cltw-cgh{background:repeating-linear-gradient(135deg,#9DA9B5 0 5px,#DCE1E6 5px 9px)}",
  "figure.cltw .cltw-ax{position:relative;height:24px;margin:2px calc(var(--vw) + var(--g)) 0 calc(var(--lw) + var(--g))}",
  "figure.cltw" + CL_TW_X + " .cltw-ax>span{position:absolute;top:5px;transform:translateX(-50%);font-size:12px!important;line-height:1.3!important;color:#56606A!important;white-space:nowrap;font-variant-numeric:tabular-nums}",
  "figure.cltw" + CL_TW_X + " .cltw-ax>span.cltw-a0{transform:none}figure.cltw" + CL_TW_X + " .cltw-ax>span.cltw-a1{transform:translateX(-100%)}",
  "figure.cltw .cltw-grp{display:block;margin:12px 0 2px;font-size:14px;font-weight:700;color:#1E2328}",
  "figure.cltw .cltw-grp:first-child{margin-top:0}",
  // legend, caption, more-toggle
  "figure.cltw" + CL_TW_X + " .cltw-key{display:flex;flex-wrap:wrap;gap:4px 18px;margin:0 0 12px;padding:0;font-size:13px!important;line-height:1.4!important;color:#1E2328!important}",
  "figure.cltw .cltw-key>span{display:inline-flex;align-items:center;gap:7px}",
  "figure.cltw .cltw-key i{display:inline-block;width:14px;height:10px;border-radius:0 2px 2px 0}",
  "figure.cltw .cltw-key i.cltw-dot{width:10px;height:10px;border-radius:50%;background:#1E2328;box-shadow:0 0 0 2px #fff,0 0 0 3px #D8DDE2}",
  "figure.cltw" + CL_TW_X + " figcaption.cltw-cap{display:block;margin:12px 0 0!important;padding:10px 0 0!important;border-top:1px solid #EEF1F4;font-size:13px!important;line-height:1.5!important;color:#56606A!important;font-style:normal!important;text-align:left!important}",
  "figure.cltw" + CL_TW_X + " figcaption.cltw-cap a{color:#2F4558!important;text-decoration:underline;text-underline-offset:3px}",
  "figure.cltw" + CL_TW_X + " input.cltw-tg{position:absolute!important;opacity:0!important;width:1px!important;height:1px!important;margin:0!important;padding:0!important;border:0!important;pointer-events:none;appearance:none}",
  "figure.cltw" + CL_TW_X + " label.cltw-ml{display:inline-flex;align-items:center;gap:8px;margin:10px 0 0;padding:8px 0;font-size:14.5px!important;font-weight:700!important;color:#2F4558!important;cursor:pointer;user-select:none;text-transform:none!important;letter-spacing:0!important}",
  "figure.cltw label.cltw-ml::after{content:'+';font-weight:600;font-size:18px;line-height:1}",
  "figure.cltw .cltw-tg:checked~label.cltw-ml::after{content:'\\2212'}",
  "figure.cltw .cltw-ml .cltw-m2,figure.cltw .cltw-tg:checked~label.cltw-ml .cltw-m1{display:none}",
  "figure.cltw .cltw-tg:checked~label.cltw-ml .cltw-m2{display:inline}",
  "figure.cltw .cltw-tg:focus-visible~label.cltw-ml{outline:2px solid #2F4558;outline-offset:2px}",
  // week timelines (shared axis, rows stacked so the track is as wide as the card)
  "figure.cltw .cltw-tlp{position:relative;margin:4px 0 0}",
  "figure.cltw .cltw-tlp .cltw-ax{margin:2px 0 0}",
  "figure.cltw .cltw-tlr{position:relative;z-index:1;padding:0 0 10px}",
  "figure.cltw" + CL_TW_X + " .cltw-tlt{display:flex;justify-content:space-between;gap:10px;font-size:14.5px!important;line-height:1.3!important;font-weight:700;color:#1E2328!important;margin:0 0 6px;padding-top:6px}",
  "figure.cltw" + CL_TW_X + " .cltw-tlt small{font-size:13px!important;font-weight:600;color:#56606A!important;white-space:nowrap}",
  "figure.cltw .cltw-tlb{position:relative;display:flex;height:22px;background:repeating-linear-gradient(90deg,#E4E7EA 0 1px,transparent 1px calc(100% / var(--n,8)));box-shadow:inset -1px 0 0 #E4E7EA}",
  "figure.cltw .cltw-tlb>.cltw-bar{position:static;flex:none;height:100%;border-radius:0}",
  "figure.cltw .cltw-tlb>.cltw-bar.cltw-end{border-radius:0 4px 4px 0}",
  "figure.cltw .cltw-tlb>.cltw-bar+.cltw-bar{border-left:2px solid #fff}",
  "figure.cltw .cltw-mk{position:absolute;top:50%;width:12px;height:12px;margin:-6px 0 0 -6px;border-radius:50%;background:#1E2328;box-shadow:0 0 0 2px #fff;z-index:2}",
  "figure.cltw .cltw-tll{position:relative;height:19px;margin-top:5px}",
  "figure.cltw" + CL_TW_X + " .cltw-tll>span{position:absolute;top:0;transform:translateX(-50%);font-size:12.5px!important;line-height:1.4!important;color:#1E2328!important;white-space:nowrap}",
  "figure.cltw" + CL_TW_X + " .cltw-tll>span.cltw-a0{transform:none}figure.cltw" + CL_TW_X + " .cltw-tll>span.cltw-a1{transform:translateX(-100%)}",
  "figure.cltw" + CL_TW_X + " .cltw-note{display:block;margin:2px 0 0;font-size:13px!important;line-height:1.45!important;color:#56606A!important}",
  // headline pair (two big numbers side by side)
  "figure.cltw .cltw-pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px 18px;margin:0 0 16px}",
  "figure.cltw .cltw-pair>div{border-left:4px solid #2F6FA0;padding:2px 0 2px 12px;min-width:0}",
  "figure.cltw .cltw-pair>div.cltw-p2{border-left-color:#C47A2A}",
  "figure.cltw .cltw-pair>div.cltw-pg{border-left-color:#B8C2CC}",
  "figure.cltw" + CL_TW_X + " .cltw-pair .cltw-big{font-size:34px!important;display:block;white-space:normal}",
  "figure.cltw" + CL_TW_X + " .cltw-pair .cltw-hs{display:block;font-size:13.5px!important;margin-top:4px}",
  // price-context strip (lot page)
  "figure.cltw .cltw-pcx{position:relative;margin:6px 0 0;padding:44px 0 0}",
  "figure.cltw .cltw-pcx .cltw-grid{left:0;right:0;top:0;bottom:24px}",
  "figure.cltw .cltw-pct{position:relative;z-index:1;height:26px;background:#F6F8FA}",
  "figure.cltw .cltw-pct>.cltw-bar{position:absolute;top:0;bottom:0}",
  "figure.cltw" + CL_TW_X + " .cltw-pcl{position:absolute;top:0;z-index:2;background:#fff;padding:0 0 2px 6px;font-size:12.5px!important;line-height:1.35!important;color:#1E2328!important;white-space:nowrap;font-weight:600}",
  "figure.cltw" + CL_TW_X + " .cltw-pcl small{display:block;font-weight:400;color:#56606A!important;font-size:12px!important}",
  "figure.cltw .cltw-pcl.cltw-a1{transform:translateX(-100%);text-align:right}",
  "figure.cltw .cltw-pcx .cltw-ax{margin:2px 0 0}",
  // step strip (lot page)
  "figure.cltw .cltw-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;margin:2px 0 0;padding:0;counter-reset:cltws}",
  "figure.cltw .cltw-step{position:relative;padding:0 12px 0 0;min-width:0}",
  "figure.cltw .cltw-step::before{content:'';position:absolute;top:13px;left:30px;right:6px;height:2px;background:#C9D1D8}",
  "figure.cltw .cltw-step:last-child::before{display:none}",
  "figure.cltw .cltw-sn{display:flex;align-items:center;justify-content:center;width:28px;height:28px;background:#2F6FA0;color:#fff;font-size:14px;font-weight:700;margin:0 0 10px}",
  "figure.cltw" + CL_TW_X + " .cltw-step b{display:block;font-size:14.5px!important;line-height:1.3!important;color:#1E2328!important}",
  "figure.cltw" + CL_TW_X + " .cltw-step span.cltw-sd{display:block;font-size:13px!important;line-height:1.45!important;color:#56606A!important;margin-top:2px}",
  // hover / tap tips on timeline segments (shown only on hover or focus, so they never widen the page)
  "figure.cltw .cltw-tlb>.cltw-bar[data-tip]{cursor:help;outline:none}",
  // the tip's containing block is the track (the bars are not positioned): --c is the bar's centre, --tw the tip's width
  "figure.cltw .cltw-tlb>.cltw-bar[data-tip]:hover::after,figure.cltw .cltw-tlb>.cltw-bar[data-tip]:focus::after{content:attr(data-tip);position:absolute;z-index:5;bottom:calc(100% + 8px);box-sizing:border-box;width:var(--tw,min(260px,100%));left:clamp(0px,calc(var(--c,0%) - var(--tw,min(260px,100%)) / 2),calc(100% - var(--tw,min(260px,100%))));padding:7px 10px;background:#1E2328;color:#fff;font-size:12.5px;line-height:1.4;font-weight:500;white-space:normal;pointer-events:none;text-align:left}",
  "figure.cltw .cltw-tlr:hover,figure.cltw .cltw-tlr:focus-within{z-index:4}",
  "figure.cltw .cltw-bar:focus-visible{box-shadow:0 0 0 2px #fff,0 0 0 4px #1E2328}",
  // the folded tables
  "details.cltw-fold" + CL_TW_X + "{display:block;margin:0 0 18px!important;padding:0!important;border:0!important;border-bottom:1px solid #DDE2E7!important;background:none!important;border-radius:0!important;box-shadow:none!important}",
  "details.cltw-fold" + CL_TW_X + ">summary{display:flex!important;justify-content:space-between;align-items:center;gap:12px;list-style:none!important;cursor:pointer;margin:0!important;padding:12px 2px!important;font:600 15px/1.4 'DM Sans',var(--sans,Inter),Arial,sans-serif!important;color:#2F4558!important;background:none!important;border:0!important;text-transform:none!important;letter-spacing:0!important}",
  "details.cltw-fold>summary::-webkit-details-marker{display:none}",
  "details.cltw-fold" + CL_TW_X + ">summary::before{content:none!important;display:none!important}",
  "details.cltw-fold" + CL_TW_X + ">summary::after{content:'+'!important;display:block!important;position:static!important;font-size:20px;line-height:1;font-weight:400;color:#2F4558;background:none!important;border:0!important;width:auto!important;height:auto!important;transform:none!important}",
  "details.cltw-fold[open]" + CL_TW_X + ">summary::after{content:'\\2212'!important}",
  "details.cltw-fold>summary:focus-visible{outline:2px solid #2F4558;outline-offset:2px}",
  "details.cltw-fold[open]>summary{margin-bottom:6px!important}",
  // the unscaled bars in the timeline cards: replaced by the scale chart below the cards (kept in the HTML)
  ".prose .plax-tl.cltw-on .plax-wk{display:none!important}",
  "@media (max-width:640px){figure.cltw" + CL_TW_X + "{padding:18px 14px 14px!important;margin:18px 0 16px!important}" +
    // bars: label and value on one line, the bar full width under them; no gridlines; England average as a mark in each bar
    "figure.cltw .cltw-row{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:'l v' 't t';row-gap:5px;column-gap:10px;padding:7px 0 6px}" +
    "figure.cltw .cltw-lab{grid-area:l;align-self:start}figure.cltw .cltw-tr{grid-area:t}" +
    "figure.cltw" + CL_TW_X + " .cltw-val{grid-area:v;text-align:right;align-self:start}" +
    "figure.cltw .cltw-plot .cltw-grid>i,figure.cltw .cltw-plot .cltw-ref{display:none}" +
    "figure.cltw .cltw-plot .cltw-grid{left:0;right:0}" +
    "figure.cltw .cltw-plot.cltw-has-ref{padding-top:0}" +
    "figure.cltw .cltw-plot .cltw-ax{margin:4px 0 0}" +
    "figure.cltw .cltw-rm{display:block;position:absolute;top:-4px;bottom:-4px;width:0;border-left:1.5px dashed #56606A;margin-left:-.75px}" +
    "figure.cltw" + CL_TW_X + " .cltw-refkey{display:flex;align-items:center;gap:8px;margin:0 0 6px;font-size:13px;line-height:1.4;color:#1E2328}" +
    "figure.cltw .cltw-refkey i{display:inline-block;width:0;height:14px;border-left:1.5px dashed #56606A}" +
    "figure.cltw" + CL_TW_X + " .cltw-ax>span.cltw-am{display:none}" +
    "figure.cltw .cltw-pair{grid-template-columns:1fr;gap:10px}" +
    "figure.cltw .cltw-pcl{display:none}figure.cltw .cltw-pcx{padding-top:6px}" +

    "figure.cltw" + CL_TW_X + " .cltw-big{font-size:38px!important}" +
    "figure.cltw" + CL_TW_X + " .cltw-pair .cltw-big{font-size:25px!important}" +
    "figure.cltw" + CL_TW_X + " .cltw-lab{font-size:13.5px!important}" +
    "figure.cltw" + CL_TW_X + " .cltw-val{font-size:14px!important}" +
    "figure.cltw .cltw-tr{height:18px}" +
    "figure.cltw .cltw-steps{grid-template-columns:1fr;gap:0}" +
    "figure.cltw .cltw-step{display:grid;grid-template-columns:28px 1fr;gap:0 12px;padding:0 0 14px}" +
    "figure.cltw .cltw-step::before{top:32px;bottom:2px;left:13px;right:auto;width:2px;height:auto}" +
    "figure.cltw .cltw-sn{margin:0}}",

  // motion: grow in / fade in once, only when JS has marked the chart as waiting below the fold
  "figure.cltw.cltw-pre .cltw-bar{transform:scaleX(0)}",
  "figure.cltw.cltw-pre .cltw-mk,figure.cltw.cltw-pre .cltw-ref,figure.cltw.cltw-pre .cltw-pcl,figure.cltw.cltw-pre .cltw-tll{opacity:0}",
  "figure.cltw.cltw-go .cltw-bar{transition:transform .7s cubic-bezier(.22,.61,.36,1) calc(var(--i,0) * 45ms)}",
  "figure.cltw.cltw-go .cltw-mk,figure.cltw.cltw-go .cltw-ref,figure.cltw.cltw-go .cltw-pcl,figure.cltw.cltw-go .cltw-tll{transition:opacity .45s ease-out .35s}",
  "@media (prefers-reduced-motion:reduce){figure.cltw .cltw-bar,figure.cltw .cltw-mk,figure.cltw .cltw-ref,figure.cltw .cltw-pcl,figure.cltw .cltw-tll{transition:none!important;transform:none!important;opacity:1!important}}",
  "@media print{figure.cltw .cltw-bar{transform:none!important}figure.cltw .cltw-mk,figure.cltw .cltw-ref,figure.cltw .cltw-pcl,figure.cltw .cltw-tll{opacity:1!important}}",
].join("") + "</style>";

// Runs in the page: marks charts that are below the fold, then grows them (and counts the headline number up) once when
// they scroll into view. Charts already on screen, or any chart under reduced motion or without IntersectionObserver,
// are left exactly as the HTML draws them. Safe to run more than once (bundler pages run it again after their swap).
const CL_TW_JS = "<script id=\"cltw-js\">(function(){var W=window,D=document;" +
  "function fmt(n,d,c){var s=n.toFixed(d);if(c){var p=s.split('.');p[0]=p[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');s=p.join('.');}return s;}" +
  // the final text stays in place (its digits made transparent) and the counting digits are drawn over it in an
  // absolutely placed copy, so the layout is exactly the final one for the whole count (no reflow, no layout shift).
  // The wrappers are <cltw-n> elements (the style block gives them the headline's font).
  "function count(el){var t=el.textContent,m=/^(\\D*)([\\d,]+(?:\\.\\d+)?)(.*)$/.exec(t);if(!m)return;var v=parseFloat(m[2].replace(/,/g,'')),d=(m[2].split('.')[1]||'').length,c=m[2].indexOf(',')>=0,t0=null;" +
  "var w=D.createElement('cltw-n'),h=D.createElement('cltw-n'),o=D.createElement('cltw-n');w.style.position='relative';h.textContent=m[2];h.style.setProperty('color','transparent','important');" +
  "o.setAttribute('aria-hidden','true');o.style.cssText='position:absolute;left:0;top:0;white-space:nowrap;line-height:normal;pointer-events:none';o.textContent=fmt(0,d,c);w.appendChild(h);w.appendChild(o);" +
  "el.textContent='';el.appendChild(D.createTextNode(m[1]));el.appendChild(w);el.appendChild(D.createTextNode(m[3]));" +
  "function st(ts){if(t0===null)t0=ts;var k=Math.min(1,(ts-t0)/700),e=1-Math.pow(1-k,3);if(k<1){o.textContent=fmt(v*e,d,c);requestAnimationFrame(st);}else el.textContent=t;}requestAnimationFrame(st);}" +
  "function go(f){if(!f.classList.contains('cltw-pre'))return;f.classList.add('cltw-go');void f.offsetWidth;f.classList.remove('cltw-pre');[].forEach.call(f.querySelectorAll('[data-cltw-n]'),count);setTimeout(function(){f.classList.remove('cltw-go');},1300);}" +
  // pages that rebuild their markup after load (bundler pages) get new elements: each run looks at every chart not yet handled
  "var seen=W.WeakSet?new WeakSet():null,io=null;" +
  "function run(){try{var fs=[].slice.call(D.querySelectorAll('figure.cltw'));" +
  "var rm=(W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches)||!('IntersectionObserver' in W)||!seen;" +
  "if(!rm&&!io)io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);go(e.target);}});},{threshold:0.2});" +
  "fs.forEach(function(f){if(rm){f.classList.remove('cltw-pre');return;}if(seen.has(f))return;seen.add(f);var r=f.getBoundingClientRect();" +
  "if(r.bottom>0&&r.top<(W.innerHeight||800)&&r.height>0){f.classList.remove('cltw-pre');return;}f.classList.add('cltw-pre');io.observe(f);});}catch(e){}}" +
  "run();if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',run);W.addEventListener('load',function(){run();setTimeout(run,1500);setTimeout(run,4000);});})();</script>";

// ---------- small helpers ----------
function clTwEsc(s) { return String(s).replace(/&(?![a-z#0-9]+;)/gi, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function clTwText(h) {
  return String(h).replace(/<[^>]*>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&pound;|&#163;/g, "£").replace(/&amp;/g, "&")
    .replace(/&#39;|&#x27;|&rsquo;/g, "'").replace(/&ndash;|&#8211;/g, "–").replace(/\s+/g, " ").trim();
}
function clTwMoney(s) { const m = /£\s?(\d[\d,]*(?:\.\d+)?)/.exec(s); return m ? parseFloat(m[1].replace(/,/g, "")) : NaN; }
function clTwPctNum(s) { const m = /(-?\d+(?:\.\d+)?)\s?%/.exec(s); return m ? parseFloat(m[1]) : NaN; }
function clTwP(v, max) { return Math.max(0, Math.min(100, (v / max) * 100)).toFixed(2) + "%"; }
// a "nice" top for the axis and its ticks (4 or 5 steps)
function clTwNice(max) {
  const mag = Math.pow(10, Math.floor(Math.log10(max)));
  let step = mag;
  for (const k of [0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10]) { if (Math.ceil(max / (k * mag) - 1e-9) <= 5) { step = k * mag; break; } }
  const top = Math.ceil(max / step - 1e-9) * step;
  return { top: +top.toFixed(6), step: +step.toFixed(6) };
}
function clTwMoneyTick(v) {
  if (v === 0) return "£0";
  if (v >= 1e6) return "£" + +(v / 1e6).toFixed(2) + "m";
  if (v >= 1000) return "£" + +(v / 1000).toFixed(1) + "k";
  return "£" + v;
}
// rows of a table: [[cellHtml, ...], ...] (th and td alike)
function clTwRows(table) {
  const rows = [];
  const re = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
  let m;
  while ((m = re.exec(table))) {
    const cells = [];
    const rc = /<t([hd])\b[^>]*>([\s\S]*?)<\/t\1>/gi;
    let c;
    while ((c = rc.exec(m[1]))) cells.push({ th: c[1].toLowerCase() === "h", html: c[2], tag: c[0] });
    rows.push({ cls: (/^<tr\b[^>]*class="([^"]*)"/i.exec(m[0]) || [])[1] || "", cells: cells });
  }
  return rows;
}
// index just after the </div> that closes the <div ...> starting at `start`
function clTwDivEnd(html, start) {
  const re = /<div\b|<\/div>/gi;
  re.lastIndex = start;
  let depth = 0, m;
  while ((m = re.exec(html))) {
    if (m[0][1] === "/") { depth--; if (depth === 0) return m.index + m[0].length; } else depth++;
  }
  return -1;
}
function clTwChip(dir, num, words) {
  const up = /^up$/i.test(dir);
  return '<span class="cltw-chip ' + (up ? "cltw-up" : "cltw-down") + '"><span class="cltw-ar" aria-hidden="true">' + (up ? "▲" : "▼") + "</span>" +
    (up ? "+" : "−") + num + "%" + (words ? " " + words : "") + "</span>";
}

// ---------- chart builders ----------
// Horizontal bars. o: { cls, k, big, bigSub, chip, aria, rows: [{ lab, sub, segs: [[v, cls]], vt, ex, hi, more, grp }],
// max (scale top), ticks: [[v, label]], ref: [v, label], key: [[cls, label]], cap, toggle: [nAll, labelMore, labelLess] }
function clTwBars(o) {
  const max = o.max;
  let grid = "";
  for (const t of o.ticks || []) grid += '<i style="left:' + clTwP(t[0], max) + '"></i>';
  if (o.ref) grid += '<span class="cltw-ref' + (o.ref[0] / max > 0.55 ? " cltw-rr" : "") + '" style="left:' + clTwP(o.ref[0], max) + '"><em>' + o.ref[1] + "</em></span>";
  let rows = "", i = 0, lastGrp = null;
  for (const r of o.rows) {
    if (r.grp && r.grp !== lastGrp) { rows += '<span class="cltw-grp" role="presentation">' + r.grp + "</span>"; lastGrp = r.grp; }
    const segs = (o.ref ? '<i class="cltw-rm" style="left:' + clTwP(o.ref[0], max) + '"></i>' : "") +
      r.segs.map((s) => '<span class="cltw-bar ' + s[1] + '" style="width:' + clTwP(s[0], max) + ';--i:' + Math.min(i, 6) + '"></span>').join("");
    rows += '<div class="cltw-row' + (r.hi ? " cltw-hi" : "") + (r.more ? " cltw-more" : "") + '" role="listitem"><span class="cltw-lab">' + r.lab +
      (r.sub ? "<small>" + r.sub + "</small>" : "") + '</span><span class="cltw-tr" aria-hidden="true">' + segs + '</span><span class="cltw-val">' + r.vt +
      (r.ex || "") + "</span></div>";
    if (!r.more) i++;
  }
  // on phones, long tick labels (money) are thinned to every other one from 0 (0, 2, 4 ...), so the ones left are evenly
  // spaced and none collide; the top label goes too when it falls on an odd step
  let ax = "";
  const tk = o.ticks || [], nT = tk.length, thin = nT >= 5 && tk.some((t) => String(t[1]).length > 4);
  tk.forEach((t, k) => {
    const cls = (t[0] === 0 ? "cltw-a0" : t[0] >= max ? "cltw-a1" : "") + (thin && k % 2 ? " cltw-am" : "");
    ax += '<span class="' + cls + '" style="left:' + clTwP(t[0], max) + '">' + t[1] + "</span>";
  });
  const tg = o.toggle ? '<input type="checkbox" class="cltw-tg" id="' + o.toggle[0] + '">' : "";
  const tgl = o.toggle ? '<label class="cltw-ml" for="' + o.toggle[0] + '"><span class="cltw-m1">' + o.toggle[1] + '</span><span class="cltw-m2">' + o.toggle[2] + "</span></label>" : "";
  const key = o.key ? '<div class="cltw-key" aria-hidden="true">' + o.key.map((k) => '<span><i class="' + k[0] + '"></i>' + k[1] + "</span>").join("") + "</div>" : "";
  return '<figure class="cltw ' + (o.cls || "") + '"><div class="cltw-head"><span class="cltw-k">' + o.k + "</span>" +
    (o.big ? '<div class="cltw-hl"><span class="cltw-big" data-cltw-n="1">' + o.big + '</span><span class="cltw-hs">' + (o.bigSub || "") + (o.chip || "") + "</span></div>" : "") +
    "</div>" + key + (o.ref ? '<span class="cltw-refkey" aria-hidden="true"><i></i>' + o.ref[1] + "</span>" : "") + tg + '<div class="cltw-plot' + (o.ref ? " cltw-has-ref" : "") + (o.plotCls ? " " + o.plotCls : "") + '"' + "" + '><div class="cltw-grid" aria-hidden="true">' + grid + "</div>" +
    '<div class="cltw-rows" role="list" aria-label="' + clTwEsc(o.aria) + '">' + rows + "</div>" + (o.ticks ? '<div class="cltw-ax" aria-hidden="true">' + ax + "</div>" : "") + "</div>" + tgl +
    (o.cap ? '<figcaption class="cltw-cap">' + o.cap + "</figcaption>" : "") + "</figure>";
}

// Week timeline drawn to scale. o: { k, pair: [[cls, big, sub]], weeks, ticks: [[w, label]], rows: [{ t, tr (right title),
// segs: [[from, to, cls, tip]], mks: [w...], lbl: [[w, text]], note }], key: [[cls, label]], cap, aria }
function clTwWeeks(o) {
  const max = o.weeks, P = (w) => clTwP(w, max);
  let rows = "", i = 0;
  for (const r of o.rows) {
    let segs = "", at = 0;
    r.segs.forEach((s, j) => {
      const end = j === r.segs.length - 1 || r.segs[j + 1][0] > s[1];
      const tip = clTwText(s[3]);
      // tip width from its length (one line when short, at most 260px, never wider than the track)
      const tw = Math.min(260, Math.ceil(tip.length * 6.9 + 24));
      segs += '<span class="cltw-bar ' + s[2] + (end ? " cltw-end" : "") + '" tabindex="0" role="img" aria-label="' + clTwEsc(tip) + '" data-tip="' + clTwEsc(tip) +
        '" style="margin-left:' + clTwP(s[0] - at, max) + ";width:" + clTwP(s[1] - s[0], max) + ";--c:" + clTwP((s[0] + s[1]) / 2, max) + ";--tw:min(" + tw + "px,100%)" +
        ";--i:" + Math.min(i++, 6) + '"></span>';
      at = Math.max(at, s[1]);
    });
    const mks = (r.mks || []).map((w) => '<i class="cltw-mk" style="left:' + P(w) + '"></i>').join("");
    const two = (r.lbl || []).some((l) => l[2] === 2);
    const lbl = (r.lbl || []).map((l) => '<span class="' + (l[0] <= 0 ? "cltw-a0" : l[0] >= max ? "cltw-a1" : "") + '" style="left:' + P(l[0]) + (l[2] === 2 ? ";top:18px" : "") + '">' + l[1] + "</span>").join("");
    rows += '<div class="cltw-tlr" role="listitem"><div class="cltw-tlt"><span>' + r.t + "</span>" + (r.tr ? "<small>" + r.tr + "</small>" : "") + "</div>" +
      '<div class="cltw-tlb" style="--n:' + max + '">' + segs + mks + "</div>" +
      (lbl ? '<div class="cltw-tll" aria-hidden="true"' + (two ? ' style="height:37px"' : "") + ">" + lbl + "</div>" : "") + (r.note ? '<span class="cltw-note">' + r.note + "</span>" : "") + "</div>";
  }
  let ax = "";
  for (const t of o.ticks) ax += '<span class="' + (t[0] === 0 ? "cltw-a0" : t[0] >= max ? "cltw-a1" : t[2] ? "cltw-am" : "") + '" style="left:' + P(t[0]) + '">' + t[1] + "</span>";
  const pair = o.pair ? '<div class="cltw-pair">' + o.pair.map((p) => '<div class="' + p[0] + '"><span class="cltw-big"' + (/^\D*\d[\d,.]*\D*$/.test(p[1]) ? ' data-cltw-n="1"' : "") + ">" + p[1] + '</span><span class="cltw-hs">' + p[2] + "</span></div>").join("") + "</div>" : "";
  const key = o.key ? '<div class="cltw-key" aria-hidden="true">' + o.key.map((k) => '<span><i class="' + k[0] + '"></i>' + k[1] + "</span>").join("") + "</div>" : "";
  return '<figure class="cltw cltw-wk"><div class="cltw-head"><span class="cltw-k">' + o.k + "</span></div>" + pair + key +
    '<div class="cltw-tlp"><div class="cltw-rows" role="list" aria-label="' + clTwEsc(o.aria) + '">' + rows +
    '</div><div class="cltw-ax" aria-hidden="true">' + ax + "</div></div>" + (o.cap ? '<figcaption class="cltw-cap">' + o.cap + "</figcaption>" : "") + "</figure>";
}

// ---------- 1 and 2: house price tables (town pages and auction-place pages) ----------
// sec: the HTML of the section that holds the table; table: the table's HTML. Returns a figure or "".
function clTwPriceFig(sec, table, town, withCap) {
  const rows = clTwRows(table);
  if (rows.length < 3 || rows[0].cells.length < 2 || !rows[0].cells.every((c) => c.th)) return "";
  const head = rows.shift().cells.map((c) => clTwText(c.html));
  if (!/^average price\b/i.test(head[1] || "")) return "";
  const chgCol = head.length >= 3 && /\byear\b/i.test(head[2]);
  const data = [];
  for (const r of rows) {
    if (r.cells.length < 2) return "";
    const lab = clTwText(r.cells[0].html), v = clTwMoney(clTwText(r.cells[1].html));
    if (!lab || !(v > 0)) return "";
    const chg = chgCol && r.cells[2] ? /^(up|down)\s+(\d+(?:\.\d+)?)%$/i.exec(clTwText(r.cells[2].html)) : null;
    data.push({ lab: lab, v: v, vt: clTwText(r.cells[1].html), chg: chg });
  }
  if (data.length < 2 || data.length > 14) return "";
  const byType = data.some((d) => /^detached$/i.test(d.lab));
  // the highlighted row: "All homes", the county row, or the page's own town
  const townName = (CL_TW_NAMES[town] || town.replace(/-/g, " ")).toLowerCase();
  let hi = data.findIndex((d) => /^all homes$/i.test(d.lab));
  if (hi < 0) hi = data.findIndex((d) => /\(county\)/i.test(d.lab));
  if (hi < 0) hi = data.findIndex((d) => d.lab.toLowerCase() === townName);
  // where and when, from the table's head ("Cannock Chase district, October 2026" / "Area, September 2026" / "Average price, September 2026")
  let when = "";
  if (head) {
    const h0 = head[0] || "", h1 = head[1] || "";
    if (/^area\b/i.test(h0)) when = h0.replace(/^area,?\s*/i, "") || h1.replace(/^average price,?\s*/i, "");
    else when = h0;
  }
  const txt = clTwText(sec);
  const eng = /England average (?:was|of) (£\d[\d,]*)/.exec(txt);
  const engV = eng ? clTwMoney(eng[1]) : NaN;
  let chip = "";
  if (hi >= 0 && data[hi].chg) chip = clTwChip(data[hi].chg[1], data[hi].chg[2], "on a year earlier");
  else if (hi >= 0) {
    const c = /\b(up|down) (\d+(?:\.\d+)?)% on a year earlier/i.exec(txt);
    if (c) chip = clTwChip(c[1], c[2], "on a year earlier");
  }
  const top = Math.max.apply(null, data.map((d) => d.v).concat(engV > 0 ? [engV] : []));
  const nice = clTwNice(top);
  const ticks = [];
  for (let v = 0; v <= nice.top + 1e-6; v += nice.step) ticks.push([v, clTwMoneyTick(v)]);
  const rowsOut = data.map((d, j) => ({
    lab: clTwEsc(d.lab), vt: clTwEsc(d.vt), hi: j === hi, segs: [[d.v, j === hi || hi < 0 ? "cltw-c1" : "cltw-c1l"]],
    ex: d.chg ? '<span class="cltw-dl"><span class="' + (/^up$/i.test(d.chg[1]) ? "cltw-up" : "cltw-down") + '"><span class="cltw-ar" aria-hidden="true">' +
      (/^up$/i.test(d.chg[1]) ? "▲" : "▼") + "</span> " + (/^up$/i.test(d.chg[1]) ? "+" : "−") + d.chg[2] + "%</span></span>" : "",
  }));
  const aria = (byType ? "Average price by type of home" : "Average price by area") + (when ? ", " + when : "") + ": " +
    data.map((d) => d.lab + " " + d.vt + (d.chg ? " (" + d.chg[1].toLowerCase() + " " + d.chg[2] + "% on a year earlier)" : "")).join("; ") +
    (engV > 0 ? ". England average " + eng[1] + "." : ".");
  return clTwBars({
    cls: "cltw-price", k: byType ? "Average price by type of home" : "Average price by area",
    big: hi >= 0 ? clTwEsc(data[hi].vt) : "", bigSub: hi >= 0 ? clTwEsc(data[hi].lab + (when ? ", " + when : "")) : "", chip: chip,
    rows: rowsOut, max: nice.top, ticks: ticks, ref: engV > 0 ? [engV, "England average " + eng[1]] : null, aria: aria,
    plotCls: data.some((d) => d.chg) ? "cltw-wv" : "",
    cap: withCap ? "Source: UK House Price Index (HM Land Registry and ONS)" + (when ? ", " + clTwEsc(when.replace(/^.*?,\s*(?=[A-Z][a-z]+ \d{4}$)/, "")) : "") + ". The figures are also in the price table below." : "",
  });
}

// "Postcode by postcode" (town pages): bars by middle price, highest first; the 8 busiest first, the rest behind a toggle.
function clTwHeadIs(table, want) {
  const hr = clTwRows(table).find((r) => r.cells.length && r.cells.every((c) => c.th));
  return !!hr && hr.cells.map((c) => clTwText(c.html).toLowerCase()).join("|") === want;
}
function clTwPostcodeFig(table) {
  if (!clTwHeadIs(table, "postcode|area|middle price|sales")) return "";
  const rows = clTwRows(table).filter((r) => !r.cells.every((c) => c.th));
  const data = [];
  for (const r of rows) {
    if (r.cells.length < 4) return "";
    const link = /<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i.exec(r.cells[0].html);
    const pc = clTwText(link ? link[2] : r.cells[0].html).replace(/\s.*$/, "");
    const area = clTwText(r.cells[1].html), vt = clTwText(r.cells[2].html), n = clTwText(r.cells[3].html);
    const v = clTwMoney(vt);
    if (!pc || !(v > 0)) return "";
    data.push({ pc: pc, href: link ? link[1] : "", area: area, v: v, vt: vt, n: n, more: /\beg-more\b/.test(r.cls) });
  }
  if (data.length < 2) return "";
  const shown = data.filter((d) => !d.more).length;
  data.sort((a, b) => b.v - a.v);
  const nice = clTwNice(Math.max.apply(null, data.map((d) => d.v)));
  const ticks = [];
  for (let v = 0; v <= nice.top + 1e-6; v += nice.step) ticks.push([v, clTwMoneyTick(v)]);
  const sales = (n) => (/^\d[\d,]*$/.test(n) ? n + (n === "1" ? " sale" : " sales") : clTwEsc(n));
  const more = data.length > shown;
  return clTwBars({
    cls: "cltw-pc", k: more ? "Middle sold price in the " + shown + " busiest postcodes, highest first" : "Middle sold price by postcode, highest first",
    rows: data.map((d) => ({
      lab: (d.href ? '<a href="' + d.href + '">' + clTwEsc(d.pc) + "</a>" : clTwEsc(d.pc)), sub: clTwEsc(d.area), vt: clTwEsc(d.vt),
      ex: "<small>" + sales(d.n) + "</small>", segs: [[d.v, "cltw-c1"]], more: d.more,
    })),
    max: nice.top, ticks: ticks, aria: "Middle price of homes sold in each postcode, highest first: " + data.map((d) => d.pc + " " + d.area + " " + d.vt + " (" + d.n + " sales)").join("; "),
    toggle: more ? ["cltw-tg-pc", "Show all " + data.length + " postcodes", "Show the " + shown + " busiest only"] : null,
  });
}

// "Buying to let: rents and yields by postcode" (auction-place pages): gross yield bars, best highlighted.
function clTwYieldFig(table) {
  if (!clTwHeadIs(table, "postcode|area|middle asking price|middle rent a month|gross yield")) return "";
  const rows = clTwRows(table).filter((r) => !r.cells.every((c) => c.th));
  const data = [];
  for (const r of rows) {
    if (r.cells.length < 5) return "";
    const link = /<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i.exec(r.cells[0].html);
    const pc = clTwText(link ? link[2] : r.cells[0].html);
    const area = clTwText(r.cells[1].html), price = clTwText(r.cells[2].html), rent = clTwText(r.cells[3].html), yt = clTwText(r.cells[4].html);
    const y = clTwPctNum(yt);
    if (!pc || !(y > 0) || y > 40) return "";
    data.push({ pc: pc, href: link ? link[1] : "", area: area, price: price, rent: rent, y: y, yt: yt });
  }
  if (!data.length) return "";
  data.sort((a, b) => b.y - a.y);
  const best = data[0];
  const nice = clTwNice(Math.max(best.y, 4));
  const ticks = [];
  for (let v = 0; v <= nice.top + 1e-6; v += nice.step) ticks.push([+v.toFixed(2), +v.toFixed(2) + "%"]);
  const money = (s) => /£\d/.test(s);
  return clTwBars({
    cls: "cltw-yield", k: "Typical gross yield by postcode, highest first",
    big: clTwEsc(best.yt), bigSub: data.length > 1 ? "The highest typical gross yield: " + clTwEsc(best.pc) + " (" + clTwEsc(best.area) + ")" : "Typical gross yield in " + clTwEsc(best.pc) + " (" + clTwEsc(best.area) + ")",
    rows: data.map((d, j) => ({
      lab: (d.href ? '<a href="' + d.href + '">' + clTwEsc(d.pc) + "</a>" : clTwEsc(d.pc)),
      sub: clTwEsc(d.area) + "<br>" + (money(d.price) ? clTwEsc(d.price) + " asking" : "") + (money(d.rent) ? " · " + clTwEsc(d.rent) + " a month" : ""),
      vt: clTwEsc(d.yt), segs: [[d.y, j === 0 ? "cltw-c1" : "cltw-c1l"]], hi: j === 0,
    })),
    max: nice.top, ticks: ticks, plotCls: "cltw-yv",
    aria: "Typical gross yield by postcode, highest first: " + data.map((d) => d.pc + " " + d.area + " " + d.yt + (money(d.price) ? ", middle asking price " + d.price : "") + (money(d.rent) ? ", middle rent " + d.rent + " a month" : "")).join("; "),
  });
}

function clTwFold(label, inner) { return '<details class="cltw-fold"><summary>' + label + "</summary>" + inner + "</details>"; }

// town page: "Local prices" (the table between the h2 and the postcode block) and "Postcode by postcode"
function clTwTown(html, town) {
  let out = html, n = 0;
  const h2 = /<h2 id="[^"]*">Local prices<\/h2>/.exec(out);
  if (h2) {
    const egAt = out.indexOf('<div class="eg-town">', h2.index);
    const nextH2 = out.indexOf("<h2", h2.index + 10);
    const secEnd = egAt > 0 ? egAt : nextH2;
    const sec = secEnd > 0 ? out.slice(h2.index, secEnd) : "";
    const tm = /<table\b[^>]*>[\s\S]*?<\/table>/i.exec(sec);
    if (tm && !/eg-pt/.test(tm[0])) {
      const fig = clTwPriceFig(sec, tm[0], town);
      if (fig) {
        const at = h2.index + tm.index;
        out = out.slice(0, at) + fig + clTwFold("See the price table", tm[0]) + out.slice(at + tm[0].length);
        n++;
      }
    }
  }
  const pt = /<table class="eg-pt(?: [^"]*)?"[^>]*>[\s\S]*?<\/table>(<button type="button" class="eg-show"[^>]*>[^<]*<\/button>)?/.exec(out);
  if (pt) {
    const fig = clTwPostcodeFig(pt[0]);
    if (fig) { out = out.slice(0, pt.index) + fig + clTwFold("See the postcode table", pt[0]) + out.slice(pt.index + pt[0].length); n++; }
  }
  return n ? out : html;
}

// auction-place page: "<Place> house prices" table and the rents and yields table
function clTwAuc(html, town) {
  let out = html, n = 0;
  const h2 = /<h2 id="u3">[^<]*house prices<\/h2>/.exec(out);
  if (h2) {
    const nextH2 = out.indexOf("<h2", h2.index + 10);
    const sec = out.slice(h2.index, nextH2 > 0 ? nextH2 : h2.index + 6000);
    const tm = /<table class="bj-tb(?: [^"]*)?"[^>]*>[\s\S]*?<\/table>/.exec(sec);
    if (tm) {
      const fig = clTwPriceFig(sec, tm[0], town, true);
      // the page's own script folds table.bj-tb (and its source line) into "See the price table"; the chart stays open
      if (fig) { const at = h2.index + tm.index; out = out.slice(0, at) + fig + out.slice(at); n++; }
    }
  }
  const how = clTwHow(out);
  if (how !== out) { out = how; n++; }
  const gi = /<div class="gi-sc"[^>]*><table\b[^>]*>[\s\S]*?<\/table><\/div>/.exec(out);
  if (gi) {
    const fig = clTwYieldFig(gi[0]);
    if (fig) { out = out.slice(0, gi.index) + fig + clTwFold("See the rents and yields table", gi[0]) + out.slice(gi.index + gi[0].length); n++; }
  }
  return n ? out : html;
}

// "How it works" (auction-place pages): how long each step takes, drawn to scale, from the five step cards' own words
function clTwHow(html) {
  const i = html.indexOf('<section id="px-how">');
  if (i < 0) return html;
  const j = html.indexOf("</section>", i);
  const olEnd = html.indexOf("</ol>", i);
  if (j < 0 || olEnd < 0 || olEnd > j) return html;
  const sec = html.slice(i, j);
  const need = ["You get our figures in writing within 72 hours", "Four to six weeks of marketing", "usually 28 days after a traditional auction",
    "On a conditional lot, exchange is within 28 days of the auction."];
  if (!need.every((t) => sec.indexOf(t) >= 0)) return html;
  const ticks = [];
  for (let w = 0; w <= 6; w++) ticks.push([w, w === 6 ? "6 weeks" : w % 2 ? "" : String(w)]);
  const fig = clTwBars({
    cls: "cltw-how", k: "How long each step takes, drawn to scale",
    key: [["cltw-cg3", "Every lot"], ["cltw-c1", "Traditional lot"], ["cltw-c2", "Conditional lot"]],
    rows: [
      { lab: "Written figures", sub: "after our visit", vt: "within 72 hours", segs: [[3 / 7, "cltw-cg3"]] },
      { lab: "Marketing and viewings", sub: "before the auction", vt: "4 to 6 weeks", segs: [[4, "cltw-cg3"], [2, "cltw-cgh"]] },
      { lab: "Auction to completion", sub: "traditional lot", vt: "usually 28 days", segs: [[4, "cltw-c1"]] },
      { lab: "Auction to exchange", sub: "conditional lot", vt: "within 28 days", segs: [[4, "cltw-c2"]] },
    ],
    max: 6, ticks: ticks, plotCls: "cltw-wv",
    aria: "How long each step takes, in weeks: written figures within 72 hours of our visit; marketing and viewings four to six weeks; from the auction to completion on a traditional lot usually 28 days; from the auction to exchange on a conditional lot within 28 days.",
    cap: "Drawn to scale in weeks, from the steps above. Marketing takes four to six weeks (the striped part is weeks five and six). On a conditional lot, completion follows exchange on the date set out in the legal pack.",
  });
  return html.slice(0, olEnd + 5) + fig + html.slice(olEnd + 5);
}

// ---------- 4: auction explainer pages ----------
const CL_TW_AUCTION_WEEKS = {
  k: "Drawn to scale: from the end of bidding to completion",
  pair: [["", "About 28 days", "Traditional: binding when bidding ends, completion about 28 days later"],
    ["cltw-p2", "About 8 weeks", "Conditional: exchange within 28 days, completion about 8 weeks from the auction"]],
  weeks: 8, grid: 1,
  ticks: [[0, "Bidding ends"], [4, "4 weeks"], [8, "8 weeks"]],
  key: [["cltw-c1", "Traditional: to completion"], ["cltw-c2h", "Conditional: to exchange"], ["cltw-c2", "Then to completion"]],
  rows: [
    { t: "Traditional", tr: "about 28 days", segs: [[0, 4, "cltw-c1", "When bidding ends the sale is binding: contracts are exchanged there and then. Completion about 28 days later."]],
      mks: [0, 4], lbl: [[0, "Binding"], [4, "Completion"]] },
    { t: "Conditional", tr: "about 8 weeks", segs: [[0, 4, "cltw-c2h", "When bidding ends the highest bidder pays a non-refundable reservation fee on top of the price. The buyer exchanges contracts within 28 days; the deposit is paid when contracts are exchanged."],
      [4, 8, "cltw-c2", "Completion about 8 weeks from the auction."]],
      mks: [0, 4, 8], lbl: [[0, "Reservation fee"], [4, "Exchange"], [8, "Completion"]] },
  ],
  aria: "How long each kind of auction sale takes, in weeks from the end of bidding",
  cap: "Drawn to scale: each faint line is one week. Traditional: contracts are exchanged when bidding ends and completion follows about 28 days later. Conditional: exchange within 28 days, completion about 8 weeks from the auction.",
};

const CL_TW_AUCTION_FACTS = ["When bidding ends", "Contracts are exchanged there and then.", "About 28 days later", "non-refundable reservation fee on top of the price",
  "Within 28 days", "The deposit is paid when contracts are exchanged.", "About 8 weeks from the auction"];
function clTwExplainer(html, path) {
  let out = html, n = 0;
  const tl = out.indexOf('<div class="plax-tl" id="plax-how">');
  if (tl >= 0) {
    const end = clTwDivEnd(out, tl);
    const said = end > tl ? clTwText(out.slice(tl, end)) : "";
    if (end > tl && CL_TW_AUCTION_FACTS.every((t) => said.indexOf(t) >= 0)) {
      const fig = clTwWeeks(CL_TW_AUCTION_WEEKS);
      out = out.slice(0, end - 6) + fig + out.slice(end - 6);
      out = out.slice(0, tl) + '<div class="plax-tl cltw-on" id="plax-how">' + out.slice(tl + '<div class="plax-tl" id="plax-how">'.length);
      n++;
    }
  }
  if (path === "/traditional-or-conditional-auction") {
    const m = /<p>Our fees on a £150,000 sale, including VAT:<\/p>\s*(<div class="ah-tab"><table class="plax-tb">[\s\S]*?<\/table><\/div>)/.exec(out);
    if (m) {
      const rows = clTwRows(m[1]).filter((r) => !r.cells.every((c) => c.th));
      const cell = (r, j) => { const c = r && r.cells[j]; if (!c) return null; const parts = c.html.split(/<br\s*\/?>/i); return { vt: clTwText(parts[0]), v: clTwMoney(clTwText(parts[0])), sub: clTwText(parts.slice(1).join(" ")) }; };
      const s = rows[0], b = rows[1];
      const st = cell(s, 1), sc = cell(s, 2), bt = cell(b, 1), bc = cell(b, 2);
      if (st && sc && bt && bc && st.v > 0 && sc.v > 0 && bt.v > 0 && bc.v > 0 && /seller/i.test(clTwText(s.cells[0].html)) && /buyer/i.test(clTwText(b.cells[0].html))) {
        const nice = clTwNice(Math.max(st.v, sc.v, bt.v, bc.v));
        const ticks = [];
        for (let v = 0; v <= nice.top + 1e-6; v += nice.step) ticks.push([v, clTwMoneyTick(v)]);
        const sg = clTwText(s.cells[0].html), bg = clTwText(b.cells[0].html);
        const fig = clTwBars({
          cls: "cltw-cost", k: "Our fees on a £150,000 sale, including VAT",
          big: clTwEsc(sc.vt), bigSub: "What the seller pays us at a conditional auction, against " + clTwEsc(st.vt) + " at a traditional one",
          key: [["cltw-c1", "Traditional"], ["cltw-c2", "Conditional"]],
          rows: [
            { grp: clTwEsc(sg), lab: "Traditional", sub: clTwEsc(st.sub), vt: clTwEsc(st.vt), segs: [[st.v, "cltw-c1"]] },
            { grp: clTwEsc(sg), lab: "Conditional", sub: clTwEsc(sc.sub), vt: clTwEsc(sc.vt), segs: [[sc.v, "cltw-c2"]] },
            { grp: clTwEsc(bg), lab: "Traditional", sub: clTwEsc(bt.sub), vt: clTwEsc(bt.vt), segs: [[bt.v, "cltw-c1"]] },
            { grp: clTwEsc(bg), lab: "Conditional", sub: clTwEsc(bc.sub), vt: clTwEsc(bc.vt), segs: [[bc.v, "cltw-c2"]] },
          ],
          max: nice.top, ticks: ticks, plotCls: "cltw-cv1",
          aria: "Our fees on a £150,000 sale, including VAT. " + sg + ": traditional " + st.vt + " (" + st.sub + "), conditional " + sc.vt + " (" + sc.sub + "). " + bg + ": traditional " + bt.vt + " (" + bt.sub + "), conditional " + bc.vt + " (" + bc.sub + ").",
          cap: "All our fees include VAT. The same figures are in the table below; every fee is on our <a href=\"/fees\">fees page</a>.",
        });
        const at = m.index + m[0].indexOf(m[1]);
        out = out.slice(0, at) + fig + clTwFold("See the figures as a table", m[1]) + out.slice(at + m[1].length);
        n++;
      }
    }
  }
  return n ? out : html;
}

// ---------- 3, 5, 6: bundler pages (each copy gets the same insert) ----------
// Text for the JSON page template: quotes escaped, "</" written as "<\u002F" (as the site's template does).
function clTwTpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }
// Puts `add` after (or before) the anchor in the page copy and in the template copy. Both anchors must be found exactly once
// in their copy, or nothing changes.
function clTwBoth(html, anchor, add, before) {
  const tplOpen = html.indexOf('<script type="__bundler/template">');
  const tplEnd = tplOpen >= 0 ? html.indexOf("</script>", tplOpen) : -1;
  if (tplOpen < 0 || tplEnd < 0) return null;
  const outer = html.slice(0, tplOpen), tpl = html.slice(tplOpen, tplEnd), rest = html.slice(tplEnd);
  const a1 = outer.indexOf(anchor), a1b = outer.indexOf(anchor, a1 + 1);
  const ta = clTwTpl(anchor), a2 = tpl.indexOf(ta), a2b = tpl.indexOf(ta, a2 + 1);
  if (a1 < 0 || a1b >= 0 || a2 < 0 || a2b >= 0) return null;
  const at1 = before ? a1 : a1 + anchor.length, at2 = before ? a2 : a2 + ta.length;
  return outer.slice(0, at1) + add + outer.slice(at1) + tpl.slice(0, at2) + clTwTpl(add) + tpl.slice(at2) + rest;
}
// style + script for the template copy (the swapped-in document has its own head and body)
function clTwTplHead(html) {
  const tplOpen = html.indexOf('<script type="__bundler/template">');
  const tplEnd = tplOpen >= 0 ? html.indexOf("</script>", tplOpen) : -1;
  if (tplOpen < 0 || tplEnd < 0) return null;
  const tpl = html.slice(tplOpen, tplEnd);
  const b = tpl.lastIndexOf("<\\u002Fbody>"), hd = tpl.indexOf("<\\u002Fhead>");
  if (b < 0) return null;
  if (hd > 0 && hd < b) return html.slice(0, tplOpen) + tpl.slice(0, hd) + clTwTpl(CL_TW_CSS) + tpl.slice(hd, b) + clTwTpl(CL_TW_JS) + tpl.slice(b) + html.slice(tplEnd);
  return html.slice(0, tplOpen) + tpl.slice(0, b) + clTwTpl(CL_TW_CSS + CL_TW_JS) + tpl.slice(b) + html.slice(tplEnd);
}

// The probate page's week list is changing (owner's answers, 23 Dec 2026: eight to ten weeks; "Typical open-market sale"; about 1 in 4
// agreed sales fall through). Either wording is drawn as it stands on the page, so this block and the wording rules can go live in any order.
const CL_TW_PROBATE_LIST = ["<li>Week 0: appraisal and instruction</li>", "<li>Weeks 1 to 2: legal pack prepared</li>", "<li>Weeks 2 to 5: marketing and two viewings</li>",
  "<li>Week 5: auction, exchange on the day</li>", "<li>Week 9: completion, funds to the estate</li>", "<li>Weeks 0 to 8: listing and individual viewings</li>",
  "<li>Weeks 8 to 12: an offer, often after a price reduction</li>", "<li>Weeks 12 to 20: survey and renegotiation</li>", "<li>Weeks 20 to 28: ",
  "<li>About 1 in 3 sales fall through, and you start again</li>"];
const CL_TW_PROBATE_NEW = ["<li>Week 0: appraisal and instruction</li>", "<li>Weeks 1 to 2: legal pack prepared</li>", "<li>Weeks 2 to 6: marketing and two viewings</li>",
  "<li>Week 6: auction, exchange on the day</li>", "<li>Week 10: completion, funds to the estate</li>", "<li>Weeks 0 to 8: listing and individual viewings</li>",
  "<li>Weeks 8 to 12: an offer, often after a price reduction</li>", "<li>Weeks 12 to 20: survey and renegotiation</li>", "<li>Weeks 20 to 28: ",
  "<li>About 1 in 4 agreed sales fall through, and you start again"];
function clTwProbate(html) {
  const outerEnd = html.indexOf('<script type="__bundler/template">');
  const outer = outerEnd > 0 ? html.slice(0, outerEnd) : html;
  const has = (list) => list.every((li) => outer.indexOf(li) >= 0), nw = has(CL_TW_PROBATE_NEW);
  if (!nw && !has(CL_TW_PROBATE_LIST)) return null;
  const sale = nw ? 6 : 5, done = nw ? 10 : 9;
  const other = outer.indexOf("Typical open-market sale") >= 0 ? "Typical open-market sale" : "Typical estate agent route";
  const fig = clTwWeeks({
    k: "Timeline, in weeks from instruction",
    pair: [["", "Week " + done, "Auction with us: completion, funds to the estate"], ["cltw-pg", "Weeks 20 to 28", other + ": conveyancing while a chain forms"]],
    weeks: 28, grid: 1,
    ticks: [[0, "Week 0"], [4, "4", 1], [8, "8"], [12, "12", 1], [16, "16", 1], [20, "20"], [24, "24", 1], [28, "28"]],
    key: [["cltw-c1", "Auction with us"], ["cltw-cg", other], ["cltw-dot", "Key moment"]],
    rows: [
      { t: "Auction with us", tr: "funds at week " + done,
        segs: [[1, 2, "cltw-c1x", "Weeks 1 to 2: legal pack prepared"], [2, sale, "cltw-c1m", "Weeks 2 to " + sale + ": marketing and two viewings"],
          [sale, done, "cltw-c1", "Week " + sale + ": auction, exchange on the day. Week " + done + ": completion, funds to the estate"]],
        mks: [0, sale, done], lbl: [[sale, "Auction, week " + sale], [done, "Completion, week " + done, 2]] },
      { t: other, tr: "weeks 20 to 28",
        segs: [[0, 8, "cltw-cg2", "Weeks 0 to 8: listing and individual viewings"], [8, 12, "cltw-cg", "Weeks 8 to 12: an offer, often after a price reduction"],
          [12, 20, "cltw-cg", "Weeks 12 to 20: survey and renegotiation"], [20, 28, "cltw-cg3", "Weeks 20 to 28: conveyancing while a chain forms"]],
        mks: [8, 20], lbl: [[8, "Offer"], [20, "Conveyancing"]], note: nw ? "↻ About 1 in 4 agreed sales fall through, and you start again." : "↻ About 1 in 3 sales fall through, and you start again." },
    ],
    aria: "Probate auction compared with an estate agent, weeks 0 to 28",
    cap: "Drawn to scale: each faint line is one week. Tap or hover over a bar for that stage; every stage is also listed below.",
  });
  let out = clTwBoth(html, "Timeline: probate auction compared with an estate agent</h2>", fig, false);
  return out;
}

function clTwLot(html) {
  // numbers read from the page: guide price, the modernised sold range
  const outerEnd = html.indexOf('<script type="__bundler/template">');
  const outer = outerEnd > 0 ? html.slice(0, outerEnd) : html;
  const sold = /Modernised houses on Lode Lane sold for between (£[\d,]+) and (£[\d,]+) in the twelve months to ([A-Z][a-z]+ \d{4})/.exec(outer);
  const guide = /<div style="font-size:13px;color:#56606A">Guide price<\/div><div[^>]*>(£[\d,]+)<\/div>/.exec(outer);
  if (!sold || !guide) return null;
  const g = clTwMoney(guide[1]), lo = clTwMoney(sold[1]), hi = clTwMoney(sold[2]);
  if (!(g > 0 && lo > g && hi >= lo)) return null;
  const nice = clTwNice(hi);
  const max = nice.top, P = (v) => clTwP(v, max);
  let grid = "", ax = "";
  for (let v = 0; v <= max + 1e-6; v += nice.step) {
    grid += '<i style="left:' + P(v) + '"></i>';
    ax += '<span class="' + (v === 0 ? "cltw-a0" : v >= max ? "cltw-a1" : "") + '" style="left:' + P(v) + '">' + clTwMoneyTick(v) + "</span>";
  }
  const fig = '<figure class="cltw cltw-lot"><div class="cltw-head"><span class="cltw-k">Price context for Lot 14</span></div>' +
    '<div class="cltw-pair"><div><span class="cltw-big" data-cltw-n="1">' + guide[1] + '</span><span class="cltw-hs">Guide price. It can change before the auction</span></div>' +
    '<div class="cltw-pg"><span class="cltw-big">' + sold[1] + " to " + sold[2] + '</span><span class="cltw-hs">What modernised houses on Lode Lane sold for, twelve months to ' + sold[3] + "</span></div></div>" +
    '<div class="cltw-key" aria-hidden="true"><span><i class="cltw-c1"></i>Guide price</span><span><i class="cltw-cg"></i>Modernised houses sold</span></div>' +
    '<div class="cltw-pcx" role="img" aria-label="Guide price ' + guide[1] + "; modernised houses on Lode Lane sold for between " + sold[1] + " and " + sold[2] + '">' +
    '<div class="cltw-grid" aria-hidden="true">' + grid + "</div>" +
    '<span class="cltw-pcl cltw-a1" style="left:' + P(g) + '">Guide price<small>' + guide[1] + "</small></span>" +
    '<span class="cltw-pcl cltw-a1" style="left:' + P(hi) + '">Modernised houses sold<small>' + sold[1] + " to " + sold[2] + "</small></span>" +
    '<div class="cltw-pct">' +
    '<span class="cltw-bar cltw-c1" style="left:0;width:' + P(g) + ';--i:0;border-radius:0 4px 4px 0"></span>' +
    '<span class="cltw-bar cltw-cg" style="left:' + P(lo) + ";width:" + clTwP(hi - lo, max) + ';--i:2;border-radius:4px"></span>' +
    "</div>" + '<div class="cltw-ax" aria-hidden="true">' + ax + "</div></div>" +
    '<figcaption class="cltw-cap">An example listing. The guide price can change before the auction. The sold range is from Land Registry data, as in the description above.</figcaption></figure>';
  let out = clTwBoth(html, "The lot will suit owner-occupiers planning a renovation and developers.</p>", fig, false);
  if (!out) return null;
  // what happens next, from the page's own facts: open viewings, the auction date, exchange when bidding ends (traditional), completion
  const comp = /<div style="color:#56606A;font-size:13px">Completion<\/div><b>([^<]+)<\/b>/.exec(outer);
  const auc = /<span style="color:#56606A">Auction<\/span><b>([^<]+)<\/b>/.exec(outer);
  const fmt = /<span style="color:#56606A">Format<\/span><b>([^<]+)<\/b>/.exec(outer);
  const trad = /<div style="color:#56606A;font-size:13px">Sale type<\/div><b>Traditional<\/b>/.test(outer);
  if (comp && auc && fmt && trad && /These are open viewings, so there is no need to book\.<\/p>/.test(outer)) {
    const step = (n, b, d) => '<div class="cltw-step" role="listitem"><span class="cltw-sn" aria-hidden="true">' + n + "</span><div><b>" + b + '</b><span class="cltw-sd">' + d + "</span></div></div>";
    const strip = '<figure class="cltw cltw-next"><div class="cltw-head"><span class="cltw-k">What happens next on this lot</span></div><div class="cltw-steps" role="list">' +
      step(1, "Viewings", "Open viewings, no need to book") + step(2, "Auction", clTwEsc(auc[1]) + ". " + clTwEsc(fmt[1]) + " bidding") +
      step(3, "Exchange", "When bidding ends: on a traditional lot, contracts are exchanged there and then") + step(4, "Completion", clTwEsc(comp[1]) + " later") +
      "</div></figure>";
    const o2 = clTwBoth(out, "These are open viewings, so there is no need to book.</p>", strip, false);
    if (o2) out = o2;
  }
  return out;
}

function clTwSolihull(html) {
  const outerEnd = html.indexOf('<script type="__bundler/template">');
  const outer = outerEnd > 0 ? html.slice(0, outerEnd) : html;
  let out = html, n = 0;
  // the timeline: the page's old wording (five weeks to exchange) or its new one (eight to ten weeks in all)
  const slow = /A traditional auction sale usually takes eight to ten weeks from instruction to money in the bank: four to six weeks of marketing, then completion about 28 days after the auction\./.test(outer);
  const fast = /From instruction to exchange is typically (five) weeks for a traditional auction, with completion (28) days later\./.exec(outer);
  if (slow || fast) {
    const fig = clTwWeeks(slow ? {
      k: "Drawn to scale: a traditional auction sale in Solihull",
      pair: [["", "8 to 10 weeks", "From instruction to money in the bank, usually"], ["cltw-pg", "About 28 days", "From the auction to completion"]],
      weeks: 10, grid: 1, ticks: [[0, "Week 0"], [4, "4"], [6, "6"], [10, "10 weeks"]],
      key: [["cltw-c1m", "Marketing"], ["cltw-cgh", "Up to two more weeks"], ["cltw-c1", "Auction to completion"]],
      rows: [{ t: "Traditional auction",
        segs: [[0, 4, "cltw-c1m", "Marketing: four to six weeks"], [4, 6, "cltw-cgh", "Weeks five and six of marketing, when they are needed"],
          [6, 10, "cltw-c1", "Completion about 28 days after the auction"]],
        mks: [0, 6, 10], lbl: [[0, "Instruction"], [6, "Auction"], [10, "Completion"]] }],
      aria: "Traditional auction in Solihull: usually eight to ten weeks from instruction to money in the bank; four to six weeks of marketing, then completion about 28 days after the auction",
      cap: "Drawn to scale in weeks from instruction, with six weeks of marketing. With four weeks (without the striped part) the sale completes at about week eight. 28 days is drawn as 4 weeks.",
    } : {
      k: "Drawn to scale: a traditional auction sale in Solihull",
      pair: [["", "5 weeks", "From instruction to exchange, typically"], ["cltw-pg", "28 days", "From exchange to completion"]],
      weeks: 9, grid: 1, ticks: [[0, "Week 0"], [5, "5 weeks"], [9, "9 weeks"]],
      key: [["cltw-c1m", "Instruction to exchange"], ["cltw-c1", "Exchange to completion"]],
      rows: [{ t: "Traditional auction",
        segs: [[0, 5, "cltw-c1m", "From instruction to exchange: typically five weeks"], [5, 9, "cltw-c1", "Completion 28 days after exchange"]],
        mks: [0, 5, 9], lbl: [[0, "Instruction"], [5, "Exchange"], [9, "Completion"]] }],
      aria: "Traditional auction in Solihull: typically five weeks from instruction to exchange, completion 28 days later",
      cap: "Drawn to scale in weeks from instruction; 28 days is drawn as 4 weeks.",
    });
    const o = clTwBoth(out, "We expect probate, divorce and landlord sales to make up most of our Solihull instructions.</p>", fig, false);
    if (o) { out = o; n++; }
  }
  // the cost example
  const c = /so (£[\d,]+) plus the entry fee on a (£[\d,]+) semi sold by traditional auction\. Open market with our estate agency: 1\.2% for the seller, so (£[\d,]+) on the same house/.exec(outer);
  const entry = /Auction: a (£\d+) entry fee, then 1\.5% \(minimum £2,100\) for a traditional auction, or a £\d+ entry fee and no commission for a conditional one/.exec(outer);
  if (c && entry) {
    const t = clTwMoney(c[1]), e = clTwMoney(entry[1]), om = clTwMoney(c[3]);
    if (t > 0 && e > 0 && om > 0) {
      const nice = clTwNice(t + e);
      const ticks = [];
      for (let v = 0; v <= nice.top + 1e-6; v += nice.step) ticks.push([v, clTwMoneyTick(v)]);
      const fig = clTwBars({
        cls: "cltw-cost", k: "What the seller pays us on a " + c[2] + " semi",
        key: [["cltw-c1", "Commission (traditional)"], ["cltw-cg", "Entry fee"], ["cltw-c2", "Estate agency fee"]],
        rows: [
          { lab: "Traditional auction", sub: "1.5%, minimum £2,100, plus the entry fee", vt: c[1], ex: "<small>+ " + entry[1] + " entry fee</small>", segs: [[t, "cltw-c1"], [e, "cltw-cg"]] },
          { lab: "Conditional auction", sub: "no commission", vt: entry[1], ex: "<small>entry fee only</small>", segs: [[e, "cltw-cg"]] },
          { lab: "Open market", sub: "our estate agency, 1.2%", vt: c[3], ex: "", segs: [[om, "cltw-c2"]] },
        ],
        max: nice.top, ticks: ticks, plotCls: "cltw-cv2",
        aria: "What the seller pays us on a " + c[2] + " semi: traditional auction " + c[1] + " plus the " + entry[1] + " entry fee; conditional auction the " + entry[1] + " entry fee only; open market with our estate agency " + c[3] + ".",
        cap: "All our fees include VAT.",
      });
      const o = clTwBoth(out, "Full fee breakdown and calculator</a></p>", fig, false);
      if (o) { out = o; n++; }
    }
  }
  return n ? out : null;
}

// ---------- 7: /auctions "What sellers pay: examples" and "What buyers pay: examples" ----------
const CL_TW_AUC_EX = [
  { h3: "What sellers pay: examples", head: "Sale price|Traditional auction|Conditional auction", k: "Our fees by sale price, including VAT", fixed: 2,
    big: (d) => "What the seller pays us at a conditional auction, at every sale price in these examples. At a traditional auction: " + d },
  { h3: "What buyers pay: examples", head: "Winning bid|Traditional lot|Conditional lot", k: "Our fees by winning bid, including VAT", fixed: 1,
    big: (d) => "What the buyer pays us on a traditional lot, at every winning bid in these examples. On a conditional lot: " + d },
];
function clTwAuctions(html) {
  let out = html, n = 0;
  for (const ex of CL_TW_AUC_EX) {
    const tag = "<h3>" + ex.h3 + "</h3>";
    const at = out.indexOf(tag);
    if (at < 0 || out.indexOf(tag, at + 1) >= 0) continue;
    const tm = /^\s*(<table\b[^>]*>[\s\S]*?<\/table>)/.exec(out.slice(at + tag.length));
    if (!tm) continue;
    const table = tm[1], rows = clTwRows(table);
    if (rows.length < 3 || !rows[0].cells.every((c) => c.th)) continue;
    const H = rows[0].cells.map((c) => clTwText(c.html));
    if (H.join("|") !== ex.head) continue;
    const data = [];
    for (const r of rows.slice(1)) {
      const t = r.cells.map((c) => clTwText(c.html));
      if (t.length !== 3 || !t.every((x) => /^£\d[\d,]*$/.test(x))) { data.length = 0; break; }
      data.push({ p: t[0], v: [clTwMoney(t[1]), clTwMoney(t[2])], vt: [t[1], t[2]] });
    }
    if (data.length < 2) continue;
    // the headline: the column that is the same at every price (conditional for sellers, traditional for buyers)
    const fi = ex.fixed, oi = 3 - fi;
    const same = data.every((d) => d.vt[fi - 1] === data[0].vt[fi - 1]);
    const lo = data.reduce((a, d) => (d.v[oi - 1] < a.v[oi - 1] ? d : a)), hi = data.reduce((a, d) => (d.v[oi - 1] > a.v[oi - 1] ? d : a));
    const nice = clTwNice(Math.max.apply(null, data.map((d) => Math.max(d.v[0], d.v[1]))));
    const ticks = [];
    for (let v = 0; v <= nice.top + 1e-6; v += nice.step) ticks.push([v, clTwMoneyTick(v)]);
    const rowsOut = [];
    for (const d of data) {
      const grp = clTwEsc(H[0] + " " + d.p);
      rowsOut.push({ grp: grp, lab: clTwEsc(H[1]), vt: clTwEsc(d.vt[0]), segs: [[d.v[0], "cltw-c1"]] });
      rowsOut.push({ grp: grp, lab: clTwEsc(H[2]), vt: clTwEsc(d.vt[1]), segs: [[d.v[1], "cltw-c2"]] });
    }
    const fig = clTwBars({
      cls: "cltw-cost cltw-aex", k: ex.k,
      big: same ? clTwEsc(data[0].vt[fi - 1]) : "", bigSub: same ? clTwEsc(ex.big(lo.vt[oi - 1] + " to " + hi.vt[oi - 1] + ".")) : "",
      key: [["cltw-c1", clTwEsc(H[1])], ["cltw-c2", clTwEsc(H[2])]],
      rows: rowsOut, max: nice.top, ticks: ticks, plotCls: "cltw-cv1",
      aria: ex.h3 + ", our fees including VAT: " + data.map((d) => H[0].toLowerCase() + " " + d.p + ", " + H[1].toLowerCase() + " " + d.vt[0] + ", " + H[2].toLowerCase() + " " + d.vt[1]).join("; ") + ".",
      cap: "Our fees, including VAT. The same figures are in the table below.",
    });
    const tAt = at + tag.length + tm.index + tm[0].indexOf(table);
    out = out.slice(0, tAt) + fig + clTwFold("See the figures as a table", table) + out.slice(tAt + table.length);
    n++;
  }
  return n ? out : html;
}

// ---------- the part ----------
CL_PARTS.push(function clTwRun(path, html) {
  try {
    if (typeof html !== "string" || html.indexOf('id="cltw-css"') >= 0 || html.indexOf("cltw-css") >= 0) return html;
    let out = null, bundler = false;
    if (typeof path === "string" && path.length > 1) path = path.replace(/\/+$/, "");
    let m = /^\/estate-agents-([a-z-]+)$/.exec(path);
    if (m && CL_TW_TOWNS.indexOf(m[1]) >= 0) out = clTwTown(html, m[1]);
    else if ((m = /^\/property-auction-([a-z-]+)$/.exec(path)) && CL_TW_TOWNS.indexOf(m[1]) >= 0) {
      if (m[1] === "solihull") { out = clTwSolihull(html); bundler = true; } else out = clTwAuc(html, m[1]);
    } else if (path === "/traditional-or-conditional-auction" || path === "/auction-guides" || path === "/auction-help") out = clTwExplainer(html, path);
    else if (path === "/probate-property-auction") { out = clTwProbate(html); bundler = true; }
    else if (path === "/lot-14-32-lode-lane-solihull") { out = clTwLot(html); bundler = true; }
    else if (path === "/auctions") out = clTwAuctions(html);
    if (!out || out === html) return html;
    if (bundler) { const t = clTwTplHead(out); if (!t) return html; out = t; }
    const b = out.lastIndexOf("</body>");
    if (b < 0) return html;
    const tplAt = out.indexOf('<script type="__bundler/template">'), hd = out.indexOf("</head>");
    if (hd > 0 && hd < b && (tplAt < 0 || hd < tplAt)) return out.slice(0, hd) + CL_TW_CSS + out.slice(hd, b) + CL_TW_JS + out.slice(b);
    return out.slice(0, b) + CL_TW_CSS + CL_TW_JS + out.slice(b);
  } catch (e) {
    return html;
  }
});
