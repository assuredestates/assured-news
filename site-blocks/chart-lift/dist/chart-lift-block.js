// ---------- Chart lift (23 December 2026) ----------
// The owner asked on 23 Dec 2026 (01:14-01:16 UTC, thread "Find next website improvements"): "make all the graphs engaging and
// exciting to look at" and "i dont just want pages full of text". Each part in site-blocks/chart-lift/parts/ registers an
// HTML transform in CL_PARTS (and optional files in CL_ASSETS, served at /_cl/...). Runs on main-site HTML pages (status 200).
// OFF SWITCH: set CL_ON to false. Nothing else needs undoing.
const CL_ON = true;
const CL_PARTS = [];
const CL_ASSETS = {};
// ---- part: charts.js ----
// ---- Chart lift part "charts" (stream cl-charts, 23 December 2026) ----
// The owner asked to "make all the graphs engaging and exciting to look at". This part restyles the charts that
// already exist on main-site pages, in the chart colours of site-blocks/chart-lift/BRIEF.md, with grow-in and
// count-up motion (none under prefers-reduced-motion), keeping every figure as real text:
// - calculator results (/calculators hub, the five calculator pages and every "what you would keep" box): stamp
//   duty becomes a price ruler, cost of selling a "where the money goes" bar plus a close-up of the costs, auction
//   buying costs a "when the money is due" waterfall, auction or agency a two-route cost bar, rental yield a rent
//   bar plus a yield gauge (also the commercial yield calculator on two commercial guides), mortgage a
//   loan-and-interest bar (redrawn in the browser by /_cl/charts.js from the result rows; the old chart is only hidden
//   once the new one has drawn, so it stays if that script does not run). The shared /_po2 calculator scripts are not
//   changed: the old off-palette colours (#257de0, #f47230, ...) are overridden in CSS for any chart left in place;
// - homepage "Two ways to sell": the bar under "You would keep about" shows the costs, so it now says so;
// - homepage Friday update email: the numbers count up (a small "enquiries this week" chart is written but switched off,
//   CL_CH_MAIL_DAYS, because its day figures are made up);
// - /fees: the desk photo becomes a "what you pay us at every sale price" chart, and the auction fee comparison
//   gets price chips (£100,000 to £400,000) that redraw every bar from each firm's published rate;
// - town "market at a glance": count-up figures, change chip, steel bars with a typical-price line;
// (the auction timeline on /auction-guides, /auction-help and /traditional-or-conditional-auction is drawn to scale
//  by the "towns" part, so this part leaves it alone);
// - /price-guide result tiles: no repeated figures, change on the year before, years chart, thin samples flagged;
// - /which-route result: a lean meter with one row per answer (question, answer, which way it leans).
// Names: clCh / CL_CH_ (Worker side), clch- (CSS classes and page elements). String work only on the Worker side,
// idempotent (marker id="cl-ch-css", the <link> to /_cl/charts.css), never throws (a page it cannot read is returned
// unchanged). UNDO: delete this file.

const CL_CH_P = "html body:not(#cl-x1):not(#cl-x2)";
// The /_po2 calculator charts colour each part from one list (CVC). Where one of those charts is still shown (when the
// new chart cannot draw, e.g. a mortgage bigger than the price), its bars AND the matching dots in the rows and the key
// get the chart colours instead. The bundle sets some colours with el.style (the browser then writes rgb(...)) and some
// in HTML text (#hex), so both spellings are matched. [bundle colour as rgb, as hex, new colour]
const CL_CH_OLD = [["rgb(37, 125, 224)", "#257de0", "#2F6FA0"], ["rgb(244, 114, 48)", "#f47230", "#C47A2A"], ["rgb(0, 184, 148)", "#00b894", "#1E9C86"],
  ["rgb(242, 166, 0)", "#f2a600", "#8A5BB0"], ["rgb(238, 127, 172)", "#ee7fac", "#B8C2CC"], ["rgb(0, 138, 23)", "#008a17", "#B8C2CC"]];
const CL_CH_CSS = `
@P .clch-c{margin:14px 0 16px;color:#1E2328;font-size:14px;line-height:1.4;text-align:left}
@P .clch-c[hidden]{display:none!important}
@P .clch-has>.cb,@P .clch-has>.gc-bar{display:none!important}
@P .clch-has .gc-rows li>span>em,@P .clch-has .cb-dot{display:none!important}
@P .fx-blank>.clch-c{display:none!important}
/* sliders: the site's own graphite (it already uses it for most of them), never the bundle's bright blue */
@P .cx h2 .cc-ico,@P .cc-cards .cc-ico{background:#E6EDF4!important;color:#2F6FA0!important;border-radius:0!important}
${CL_CH_OLD.map(([rgb, hex, to]) => ["@P .cb-bar i", "@P .cb-dot"].map((s) => s + '[style*="' + rgb + '"],' + s + '[style*="' + hex + '" i]').join(",") + "{background:" + to + "!important}").join("\n")}
@P .cs::-webkit-slider-runnable-track{background:linear-gradient(90deg,#2F4558 var(--p),#D9DDE2 var(--p))!important}
@P .cs::-moz-range-progress{background:#2F4558!important}
@P .cs::-webkit-slider-thumb{border-color:#2F4558!important}
@P .cs::-moz-range-thumb{border-color:#2F4558!important}
@P .clch-c p,@P .clch-fl p{margin:0;padding:0}
@P .clch-cap{display:block;margin:0 0 8px!important;padding:0!important;font-size:13px!important;line-height:1.35!important;font-weight:700!important;letter-spacing:.01em;color:#56606A!important}
@P .clch-cap b{color:#1E2328!important;font-weight:700}
@P .clch-cap2{margin-top:18px!important}
@P .clch-g{clip-path:inset(0 0 0 0);transition:clip-path .75s cubic-bezier(.2,.7,.2,1)}
@P .clch-pre .clch-g{clip-path:inset(0 100% 0 0)}
@P .clch-bw{width:100%;transition:width .5s cubic-bezier(.2,.7,.2,1),margin-left .5s cubic-bezier(.2,.7,.2,1),clip-path .75s cubic-bezier(.2,.7,.2,1)}
@P .clch-bar{display:flex;gap:2px;width:100%;height:18px;margin:0;padding:0}
@P .clch-tall{height:24px}
@P .clch-s{display:block;flex:1 1 0;min-width:0;height:100%;margin:0;border-radius:0;transition:flex-grow .5s cubic-bezier(.2,.7,.2,1)}
@P .clch-s.clch-end{border-radius:0 4px 4px 0}
@P .clch-s.clch-min{min-width:5px}
@P .clch-hide{visibility:hidden!important}
@P .clch-ends{display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 12px;margin-top:7px;font-size:13px;line-height:1.35;color:#56606A}
@P .clch-ends b{color:#1E2328;font-weight:700}
@P .clch-ends>span[hidden]{display:none}
@P .clch-sw{display:inline-block;flex:none;width:10px;height:10px;margin:0 6px 0 0;vertical-align:-1px;border-radius:0}
@P .clch-leg{display:flex;flex-wrap:wrap;gap:3px 14px;list-style:none!important;margin:8px 0 0!important;padding:0!important;font-size:12.5px;line-height:1.35;color:#56606A}
@P .clch-leg li{margin:0!important;padding:0!important;list-style:none!important;display:flex;align-items:center}
@P .clch-leg li[hidden]{display:none!important}
@P .clch-leg li::before,@P .clch-leg li::marker{content:none!important;display:none!important}
@P .clch-leg b{color:#1E2328;font-weight:700;margin-left:4px}
@P .clch-list{display:grid;gap:9px}
@P .clch-li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:3px 10px;align-items:baseline;font-size:13.5px;line-height:1.3}
@P .clch-li[hidden]{display:none!important}
@P .clch-li>span:first-child{grid-column:1;grid-row:1;color:#1E2328}
@P .clch-li>b{grid-column:2;grid-row:1;font-weight:700;color:#1E2328;font-variant-numeric:tabular-nums;text-align:right}
@P .clch-li-t{grid-column:1/-1;grid-row:2;display:block;height:12px}
@P .clch-li-b{display:block;height:100%;border-radius:0 4px 4px 0;min-width:3px;transition:width .5s cubic-bezier(.2,.7,.2,1)}
@P .clch-rl-row{display:flex;gap:2px;font-size:12.5px;line-height:1.2;color:#56606A}
@P .clch-rl-row>span{display:block;flex:1 1 0;min-width:0;text-align:center;white-space:nowrap;overflow:hidden;transition:flex-grow .5s cubic-bezier(.2,.7,.2,1)}
@P .clch-rl-tax{color:#1E2328;font-weight:700;margin-bottom:5px}
@P .clch-rl-rate{margin-top:5px}
@P .clch-rl-ax{position:relative;height:20px;margin-top:7px;border-top:1px solid #D8DDE2;font-size:12px;color:#56606A}
@P .clch-tk{position:absolute;top:4px;transform:translateX(-50%);white-space:nowrap;line-height:1.2}
@P .clch-tk::before{content:"";position:absolute;left:50%;top:-9px;height:5px;border-left:1px solid #8C969F}
@P .clch-tk0{transform:none}
@P .clch-tk0::before{left:0}
@P .clch-tkE{transform:translateX(-100%)}
@P .clch-tkE::before{left:auto;right:0}
@P .clch-tkE b{color:#1E2328;font-weight:700}
@P .clch-wf{display:grid;gap:10px}
@P .clch-wf-r{display:grid;gap:4px}
@P .clch-wf-r[hidden]{display:none!important}
@P .clch-wf-l{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;line-height:1.3;color:#1E2328}
@P .clch-wf-l b{font-weight:700;font-variant-numeric:tabular-nums}
@P .clch-wf-tot{padding-top:8px;border-top:1px solid #D8DDE2}
@P .clch-wf-tot .clch-wf-l{font-weight:700}
@P .clch-vs-r{display:grid;gap:4px;margin:0 0 10px}
@P .clch-vs-l{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;line-height:1.3;color:#1E2328;font-weight:600}
@P .clch-vs-l b{font-weight:700;font-variant-numeric:tabular-nums}
@P .clch-ga{display:flex;align-items:center;gap:8px;margin-top:2px;font-size:12px;color:#56606A}
@P .clch-ga-w{position:relative;flex:1 1 auto;height:62px}
@P .clch-ga-t{position:absolute;left:0;right:0;top:27px;height:8px;background:#EEF1F4;background-image:linear-gradient(90deg,transparent calc(20% - 1px),#fff calc(20% - 1px),#fff 20%,transparent 20%,transparent calc(40% - 1px),#fff calc(40% - 1px),#fff 40%,transparent 40%,transparent calc(60% - 1px),#fff calc(60% - 1px),#fff 60%,transparent 60%,transparent calc(80% - 1px),#fff calc(80% - 1px),#fff 80%,transparent 80%)}
@P .clch-ga-f{position:absolute;left:0;top:0;bottom:0;background:#D6E3EF;transition:width .5s cubic-bezier(.2,.7,.2,1)}
@P .clch-mk{position:absolute;top:24px;width:14px;height:14px;margin-left:-7px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px rgba(30,35,40,.18);transition:left .5s cubic-bezier(.2,.7,.2,1)}
@P .clch-mkl{position:absolute;white-space:nowrap;font-size:12.5px;line-height:1.2;color:#1E2328;transform:translateX(-50%);transition:left .5s cubic-bezier(.2,.7,.2,1)}
@P .clch-mkl b{font-weight:700}
@P .clch-mkl.clch-a{top:2px}
@P .clch-mkl.clch-b{top:44px}
@P .clch-mkl.clch-l0{transform:none}
@P .clch-mkl.clch-l1{transform:translateX(-100%)}
@P .clch-us .us-bar{gap:2px!important;height:16px!important;transition:width .45s cubic-bezier(.2,.7,.2,1)}
@P .clch-us .us-bar i{transition:flex-grow .45s cubic-bezier(.2,.7,.2,1);border-radius:0!important}
@P .clch-us .us-bar i:first-child{background:#2F6FA0!important}
@P .clch-us .us-bar i:nth-child(2){background:#B8C2CC!important}
@P .clch-us .us-bar i.clch-end{border-radius:0 4px 4px 0!important}
@P .clch-us .us-key li:first-child .cb-dot{background:#2F6FA0!important;border-radius:0!important}
@P .clch-us .us-key li:nth-child(2) .cb-dot{background:#B8C2CC!important;border-radius:0!important}
@P .clch-us-cap{display:flex;justify-content:space-between;gap:8px;margin:16px 0 6px!important;padding:0!important;font-size:13.5px!important;line-height:1.35!important;color:#56606A!important}
@P .clch-us-cap b{color:#1E2328;font-weight:700;font-variant-numeric:tabular-nums}
@P .clch-us-cap small{display:block;font-size:12px;color:#56606A}
@P .clch-chg{display:inline-flex;align-items:center;gap:5px;padding:1px 7px 1px 6px;background:#EEF1F4;color:#1E2328!important;font-style:normal;font-weight:700;white-space:nowrap;text-transform:none!important;letter-spacing:normal!important;font-size:inherit!important}
@P .clch-chg i{display:inline-block;font-style:normal;font-size:10px;line-height:1}
@P .clch-up i{color:#1E9C86}
@P .clch-dn i{color:#C47A2A}
@P .clch-gk .gk-c strong{font-variant-numeric:tabular-nums}
@P .clch-gk .gk-bars{position:relative}
@P .clch-gkr{position:relative;--l:118px;--v:84px;--gp:12px;padding-top:20px}
@P .clch-gk .gk-row{display:grid!important;grid-template-columns:var(--l) minmax(0,1fr) var(--v);gap:var(--gp);align-items:center;margin:0 0 8px}
@P .clch-gk .gk-row>b{text-align:right;font-variant-numeric:tabular-nums}
@P .clch-gk .gk-t{display:block!important;height:18px!important;background:#EEF1F4!important;border-radius:0!important;overflow:visible!important}
@P .clch-gk .gk-t i{display:block!important;height:100%!important;background:#2F6FA0!important;border-radius:0 4px 4px 0!important}
@P .clch-gk-ref{position:absolute;top:2px;bottom:6px;left:calc(var(--l) + var(--gp) + (100% - var(--l) - var(--v) - 2 * var(--gp)) * var(--k));border-left:1.5px dashed #56606A;pointer-events:none}
@P .clch-gk-ref span{position:absolute;top:-2px;left:6px;white-space:nowrap;font-size:12px;line-height:1.2;color:#56606A;background:#fff;padding:0 3px}
@P .clch-gk-ref.clch-r span{left:auto;right:6px}
@P .clch-em{margin:2px 0 14px;padding:10px 12px;background:#F6F8FA;border:1px solid #E4E7EA}
@P .clch-em-h{margin:0 0 8px!important;font-size:12.5px;line-height:1.3;font-weight:700;color:#56606A}
@P .clch-em-cols{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;align-items:end;height:74px}
@P .clch-em-cols>span{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-size:12px;line-height:1.2;color:#56606A}
@P .clch-em-cols i{display:block;width:24px;background:#2F6FA0;border-radius:4px 4px 0 0;transform-origin:bottom;transition:transform .7s cubic-bezier(.2,.7,.2,1)}
@P .clch-em-cols i.clch-z{height:2px!important;background:#B8C2CC;border-radius:0}
@P .clch-em-cols b{color:#1E2328;font-weight:700;margin-bottom:3px}
@P .clch-pre .clch-em-cols i{transform:scaleY(0)}
@P .en-mail-stats b{font-variant-numeric:tabular-nums}
@P .clch-feefig{max-width:1280px!important}
@P .clch-fl{padding:28px 32px 22px;background:#F6F8FA;border:1px solid #E4E7EA;color:#1E2328}
@P .clch-fl-top{margin-bottom:18px}
@P .clch-fl-k{margin:0 0 4px!important;font-size:12.5px!important;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#56606A}
@P .clch-fl-h{margin:0!important;font-family:Fraunces,"Gilda Display",Georgia,serif!important;font-weight:400!important;font-size:30px!important;line-height:1.15!important;color:#1E2328!important}
@P .clch-fl-ch{display:grid;grid-template-columns:52px minmax(0,1fr);grid-template-rows:auto 22px}
@P .clch-fl-y{position:relative;grid-column:1;grid-row:1;font-size:12px;color:#56606A}
@P .clch-fl-y span{position:absolute;right:8px;transform:translateY(-50%);white-space:nowrap}
@P .clch-fl-plot{position:relative;grid-column:2;grid-row:1;height:280px;outline:none;cursor:crosshair;touch-action:pan-y;background:#fff;border-left:1px solid #8C969F;border-bottom:1px solid #8C969F}
@P .clch-fl-plot:focus-visible{box-shadow:0 0 0 2px #2F4558}
@P .clch-fl-gl{position:absolute;left:0;right:0;border-top:1px solid #E4E7EA}
@P .clch-fl-plot svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}
@P .clch-fl-plot path{fill:none;stroke-width:2px;vector-effect:non-scaling-stroke;stroke-linejoin:round}
@P .clch-fl-x{position:relative;grid-column:2;grid-row:2;font-size:12px;color:#56606A}
@P .clch-fl-x span{position:absolute;top:5px;transform:translateX(-50%);white-space:nowrap}
@P .clch-fl-x span.clch-fl-xe{transform:translateX(-100%)}
@P .clch-fl-v{position:absolute;top:0;bottom:0;border-left:1.5px dashed #56606A;pointer-events:none;transition:left .25s ease-out}
@P .clch-fl-m{position:absolute;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px rgba(30,35,40,.18);pointer-events:none;transition:left .25s ease-out,top .25s ease-out}
@P .clch-fl-e{position:absolute;right:8px;transform:translateY(-130%);font-size:12.5px;line-height:1.2;font-weight:700;color:#1E2328;white-space:nowrap;pointer-events:none}
@P .clch-fl-kink{position:absolute;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:#C47A2A;border:2px solid #fff;box-sizing:content-box;pointer-events:none}
@P .clch-fl-kt{position:absolute;left:10px;font-size:12px;line-height:1.3;color:#56606A;white-space:nowrap;pointer-events:none;transform:translateY(calc(-100% - 8px))}
@P .clch-fl-read{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 24px;margin-top:16px;font-size:14.5px;line-height:1.4;color:#1E2328}
@P .clch-fl-read>span{display:inline-flex;align-items:baseline}
@P .clch-fl-read b{font-weight:700;font-variant-numeric:tabular-nums;margin-left:5px}
@P .clch-fl-read>span b{font-size:22px;line-height:1.1;margin-left:7px}
@P .clch-fl-read>span .clch-sw{align-self:center}
@P .clch-fl-read>em{font-style:normal;font-weight:400}
@P .clch-fl-read>em b{margin:0 0 0 0}
@P .clch-fl-note{margin-top:8px!important;font-size:13px!important;line-height:1.5!important;color:#56606A!important}
@P .clch-fl .clch-g{transition-duration:.8s}
@P .clch-amfc .amfc-us .amfc-b{background:#2F6FA0!important}
@P .clch-amfc .amfc-b{background:#B8C2CC!important;transition:width .5s cubic-bezier(.2,.7,.2,1)}
@P .clch-chips{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:14px 0 2px}
@P .clch-chips-l{font-size:13px;font-weight:700;color:#56606A;margin-right:2px}
@P .clch-chips button{appearance:none;margin:0;padding:7px 12px;border:1px solid #B8C2CC;background:#fff;color:#1E2328;font:inherit;font-size:14px;font-weight:600;line-height:1.2;border-radius:0;cursor:pointer}
@P .clch-chips button[aria-pressed=true]{background:#1E2328;border-color:#1E2328;color:#fff}
@P .clch-chips button:focus-visible{outline:2px solid #2F6FA0;outline-offset:2px}
@P .clch-chips-n{margin:8px 0 0!important;padding:0!important;font-size:13px!important;line-height:1.45!important;color:#56606A!important}
@P .clch-chips-n[hidden]{display:none!important}
@P .clch-low{display:inline-block;margin-left:10px;vertical-align:1px;padding:2px 7px;background:#EEF1F4;border-left:3px solid #2F6FA0;font-size:12px;font-weight:700;color:#1E2328;white-space:nowrap}
@P .clch-low[hidden]{display:none!important}
@P .clch-pgt>div{transition:opacity .4s}
@media (min-width:701px){@P .eg-tiles.clch-pgt.clch-n2{grid-template-columns:repeat(2,minmax(0,1fr))!important}@P .eg-tiles.clch-pgt.clch-n3{grid-template-columns:repeat(3,minmax(0,1fr))!important}}
@P .clch-pgt>div.clch-thin small,@P .clch-thin small{opacity:1}
@P .clch-pgt .clch-chg{background:rgba(255,255,255,.14);color:inherit!important}
@P .clch-pgt .clch-up i{color:#1E9C86}
@P .clch-pgt .clch-dn i{color:#C47A2A}
@P .clch-pgt>div.clch-thin{opacity:.82}
@P .clch-yrs{margin:18px 0 4px}
@P .clch-ycs{display:grid;grid-template-columns:repeat(var(--n,3),minmax(0,1fr));gap:0;align-items:end;max-width:420px;height:150px}
@P .clch-yc{display:flex;flex-direction:column;align-items:stretch;justify-content:flex-end;height:100%;text-align:center;font-size:12.5px;line-height:1.25;color:#56606A}
@P .clch-yc>b{color:#1E2328;font-weight:700;margin-bottom:4px}
@P .clch-yc-t{display:flex;align-items:flex-end;justify-content:center;flex:1 1 auto;min-height:0;border-bottom:1px solid #D8DDE2}
@P .clch-yc-t i{display:block;width:24px;background:#2F6FA0;border-radius:4px 4px 0 0;transform-origin:bottom;transition:transform .7s cubic-bezier(.2,.7,.2,1)}
@P .clch-yc.clch-thin .clch-yc-t i{background:repeating-linear-gradient(135deg,#77A2C8 0 4px,#D6E3EF 4px 8px)}
@P .clch-yc-y{margin-top:5px;color:#1E2328;font-weight:600}
@P .clch-yc small{font-size:12px}
@P .clch-pre .clch-yc-t i{transform:scaleY(0)}
@P .clch-yrs-n{margin-top:8px!important;font-size:12.5px!important;color:#56606A!important}
@P .clch-pgb .eg-bar i{background:#2F6FA0!important;border-radius:0 4px 4px 0!important;transition:clip-path .75s cubic-bezier(.2,.7,.2,1)}
@P .clch-pgb .eg-bar.clch-thin i{background:repeating-linear-gradient(135deg,#77A2C8 0 4px,#D6E3EF 4px 8px)!important}
@P .clch-pgb .eg-bar .clch-few{display:inline-block;margin-left:4px;font-size:11.5px;color:#56606A;font-weight:600}
@P .clch-lean{margin:14px 0 18px}
@P .clch-ln-sc{display:grid;grid-template-columns:1fr 1fr 1fr;font-size:12.5px;font-weight:700;color:#56606A;margin-bottom:6px}
@P .clch-ln-sc span:nth-child(2){text-align:center}
@P .clch-ln-sc span:nth-child(3){text-align:right}
@P .clch-ln-t{position:relative;height:14px;background:linear-gradient(90deg,#D6E3EF 0 29.2%,#fff 29.2% calc(29.2% + 2px),#EEF1F4 calc(29.2% + 2px) 70.8%,#fff 70.8% calc(70.8% + 2px),#F1E4D6 calc(70.8% + 2px) 100%)}
@P .clch-ln-m{position:absolute;top:50%;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;border:3px solid #fff;box-shadow:0 0 0 1px rgba(30,35,40,.25),0 2px 6px rgba(30,35,40,.18);transition:left .8s cubic-bezier(.2,.7,.2,1)}
@P .clch-ln-l{list-style:none!important;margin:14px 0 0!important;padding:0!important;display:grid;gap:6px}
@P .clch-ln-l li{display:flex;justify-content:space-between;gap:12px;margin:0!important;padding:6px 0 0!important;border-top:1px solid #E4E7EA;font-size:13.5px;line-height:1.35;color:#1E2328;list-style:none!important}
@P .clch-ln-l li::before,@P .clch-ln-l li::marker{content:none!important;display:none!important}
@P .clch-ln-l li>span small{display:block;margin-bottom:1px;font-size:12px;line-height:1.3;color:#56606A}
@P .clch-ln-l li{align-items:flex-end}
@P .clch-ln-p{flex:none;font-style:normal;font-size:12.5px;font-weight:700;color:#1E2328;white-space:nowrap}
@P .clch-ln-p i{font-style:normal}
@P .clch-ln-p.clch-ag i{color:#2F6FA0}
@P .clch-ln-p.clch-au i{color:#C47A2A}
@P .clch-ln-p.clch-nt{color:#56606A;font-weight:600}
@P .clch-et{display:block;margin-top:8px}
@P .clch-et span{display:grid;grid-template-columns:52px minmax(0,1fr);align-items:center;gap:6px;font-size:11.5px;line-height:1.5;color:#56606A}
@P .clch-et i{display:block;height:6px;border-radius:0 3px 3px 0;transition:clip-path .75s cubic-bezier(.2,.7,.2,1)}
.clch-tip{position:fixed;z-index:2147483000;display:none;max-width:280px;padding:7px 10px;background:#1E2328;color:#fff;font:600 13px/1.35 "DM Sans",Inter,system-ui,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.18);pointer-events:none}
@media (max-width:760px){
@P .clch-fl{padding:20px 16px 16px}
@P .clch-fl-h{font-size:24px!important}
@P .clch-fl-ch{grid-template-columns:44px minmax(0,1fr)}
@P .clch-fl-plot{height:220px}
@P .clch-fl-e,@P .clch-fl-kt{display:none}
@P .clch-gkr{--l:104px;--v:72px;--gp:8px}
@P .clch-gk .gk-l{font-size:14.5px;white-space:nowrap}
}
@media (prefers-reduced-motion:reduce){
@P .clch-c *,@P .clch-gk *,@P .clch-em *,@P .clch-fl *,@P .clch-amfc *,@P .clch-pgt *,@P .clch-yrs *,@P .clch-pgb *,@P .clch-lean *,@P .clch-us *,@P .clch-et *{transition:none!important;animation:none!important}
}
`.replace(/@P/g, CL_CH_P).replace(/\n/g, "");

// ---------------- the browser script (served at /_cl/charts.js) ----------------
function clChClient() {
  var W = window, D = document;
  if (W.__clCh) return;
  W.__clCh = 1;
  var RM = false;
  try { RM = W.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
  var PATH = location.pathname.length > 1 ? location.pathname.replace(/\/+$/, "") : "/";
  var S1 = "#2F6FA0", S2 = "#C47A2A", S3 = "#1E9C86", S4 = "#8A5BB0", GR = "#B8C2CC";
  var SEQ = ["#D6E3EF", "#A9C4DD", "#77A2C8", "#4C80B0", "#2F6FA0", "#24557C"];
  var L = "\u00a3", THIN = 20;
  function gbp(n) { n = Math.round(n); return (n < 0 ? "-" + L : L) + Math.abs(n).toLocaleString("en-GB"); }
  function money(t) { var m = /\u00a3\s?([\d,]+(?:\.\d+)?)/.exec(t || ""); return m ? Number(m[1].replace(/,/g, "")) : null; }
  function monies(t) { var a = [], re = /\u00a3\s?([\d,]+(?:\.\d+)?)/g, m; while ((m = re.exec(t || ""))) a.push(Number(m[1].replace(/,/g, ""))); return a; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function share(x) { var v = x * 100; if (!(v > 0)) return "0%"; return (v < 10 ? Math.round(v * 10) / 10 : Math.round(v)) + "%"; }
  function kfmt(n) { return n >= 1e6 ? L + Math.round(n / 1e5) / 10 + "m" : L + Math.round(n / 1000) + "k"; }
  function sw(c, cls) { return '<i class="clch-sw' + (cls ? " " + cls : "") + '" style="background:' + c + '"></i>'; }
  function each(list, f) { Array.prototype.forEach.call(list || [], f); }
  function raf(f) { (W.requestAnimationFrame || setTimeout)(f); }
  function U(root, k) { return root.querySelector('[data-u="' + k + '"]'); }
  function setT(root, k, t) { var e = U(root, k); if (e && e.textContent !== t) e.textContent = t; }
  function setFlex(root, k, f, tip) { var e = U(root, k); if (!e) return; e.style.flexGrow = String(f > 0 ? f : 0); e.style.display = f > 0 ? "" : "none"; if (tip) e.setAttribute("data-clch-tip", tip); }
  function setHid(root, k, h) { var e = U(root, k); if (e) e.hidden = !!h; }
  function ends(root) {
    each(root.querySelectorAll(".clch-bar"), function (bar) {
      var vis = [].filter.call(bar.children, function (c) { return c.style.display !== "none"; });
      vis.forEach(function (c, i) { c.classList.toggle("clch-end", i === vis.length - 1); });
    });
  }
  function inView(el) { var r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < (W.innerHeight || 800); }
  var IO = null;
  try {
    if (!RM && "IntersectionObserver" in W) IO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (!e.isIntersecting) return; IO.unobserve(e.target); var f = e.target.__clchGo; e.target.__clchGo = null; if (f) { try { f(); } catch (x) {} } });
    }, { threshold: 0.2 });
  } catch (e) { IO = null; }
  // Grow-in: an element below the fold is hidden (clip) until it scrolls into view; one already on screen is left as it is.
  function grow(el, after) {
    if (RM || !IO || el.__clchG) return;
    el.__clchG = 1;
    if (inView(el)) return;
    el.classList.add("clch-pre");
    el.__clchGo = function () { el.classList.remove("clch-pre"); if (after) after(); };
    IO.observe(el);
  }
  // Grow-in for a chart this script has just drawn (it is new, so it can grow even when it is on screen).
  function growNew(el) {
    if (RM || el.__clchG) return;
    el.__clchG = 1;
    el.classList.add("clch-pre");
    void el.offsetWidth;
    if (!IO || inView(el)) { raf(function () { raf(function () { el.classList.remove("clch-pre"); }); }); return; }
    el.__clchGo = function () { el.classList.remove("clch-pre"); };
    IO.observe(el);
  }
  function countUp(el) {
    if (RM || !el || el.childNodes.length !== 1 || el.firstChild.nodeType !== 3) return;
    var txt = el.textContent, m = /^(\D*?)(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/.exec(txt);
    if (!m) return;
    var raw = m[2], target = parseFloat(raw.replace(/,/g, "")), dec = (raw.split(".")[1] || "").length, grp = raw.indexOf(",") > -1;
    if (!(target > 0)) return;
    var t0 = 0, last = null;
    function fmt(v) { var s = v.toFixed(dec); if (grp) { var p = s.split("."); p[0] = Number(p[0]).toLocaleString("en-GB"); s = p.join("."); } return m[1] + s + m[3]; }
    function step(ts) {
      if (last !== null && el.textContent !== last) return;
      if (!t0) t0 = ts;
      var p = Math.min(1, (ts - t0) / 800), e = 1 - Math.pow(1 - p, 3);
      if (p >= 1) { el.textContent = txt; return; }
      last = fmt(target * e); el.textContent = last; raf(step);
    }
    raf(step);
  }
  // Tooltip for marks with data-clch-tip (mouse, keyboard focus, or a tap on a phone).
  var tip = null, tipFor = null;
  function tipShow(el) {
    var t = el.getAttribute("data-clch-tip"); if (!t) return;
    if (!tip || !D.documentElement.contains(tip)) { tip = D.createElement("div"); tip.className = "clch-tip"; tip.setAttribute("role", "tooltip"); D.body.appendChild(tip); }
    tip.textContent = t; tip.style.display = "block";
    var r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
    var x = Math.max(8, Math.min((W.innerWidth || 800) - w - 8, r.left + r.width / 2 - w / 2)), y = r.top - h - 8;
    if (y < 8) y = r.bottom + 8;
    tip.style.left = x + "px"; tip.style.top = y + "px"; tipFor = el;
  }
  function tipHide() { if (tip) tip.style.display = "none"; tipFor = null; }
  function tipAt(e) { var t = e.target; return t && t.closest ? t.closest("[data-clch-tip]") : null; }
  D.addEventListener("mouseover", function (e) { var el = tipAt(e); if (el) tipShow(el); else if (tipFor) tipHide(); });
  D.addEventListener("focusin", function (e) { var el = tipAt(e); if (el) tipShow(el); else if (tipFor) tipHide(); });
  D.addEventListener("pointerdown", function (e) { if (e.pointerType !== "touch") return; var el = tipAt(e); if (el && el !== tipFor) tipShow(el); else tipHide(); }, true);
  W.addEventListener("scroll", function () { if (tipFor) tipHide(); }, { passive: true });

  // ---------------- calculator results ----------------
  var KIND = { "stamp-duty": "sd", "selling-costs": "sc", "auction-or-agency": "av", "auction-buying-costs": "ab", "rental-yield": "ry", mortgage: "mg", sdlt: "sd", sell: "sc", route: "av", abuy: "ab", "yield": "ry", cyield: "ry" };
  function rowsOf(ul) {
    return [].map.call(ul.children, function (li) {
      var sp = li.querySelector("span"), b = li.querySelector("b"), bt = b ? b.textContent : "";
      return { lab: (sp ? sp.textContent : "").replace(/\s+/g, " ").trim(), v: money(bt), all: monies(bt), neg: /-\s?\u00a3/.test(bt), t: li.classList.contains("t") };
    });
  }
  function find(rows, re) { for (var i = 0; i < rows.length; i++) if (re.test(rows[i].lab)) return rows[i]; return null; }
  function val(r) { return r && r.v != null ? r.v : 0; }
  function total(rows) { for (var i = 0; i < rows.length; i++) if (rows[i].t) return rows[i]; return null; }
  function rateCol(r) { return r <= 0 ? SEQ[0] : r <= 2 ? SEQ[2] : r <= 5 ? SEQ[3] : r <= 10 ? SEQ[4] : SEQ[5]; }
  // Hide a label whose text cannot fit the share of the bar it sits over.
  function fit(fig) {
    var bar = fig.querySelector(".clch-ruler .clch-bar"); if (!bar) return;
    var w = bar.getBoundingClientRect().width || 0;
    each(fig.querySelectorAll("[data-frac]"), function (s) { var need = s.textContent.length * 7.2 + 6; s.classList.toggle("clch-hide", parseFloat(s.getAttribute("data-frac")) * w < need); });
  }
  var DRAW = {};
  DRAW.sd = function (fig, rows) {
    var bands = [], tot = null;
    rows.forEach(function (r) {
      if (r.t) { tot = r.v; return; }
      var m = /^(?:Up to \u00a3([\d,]+)|\u00a3([\d,]+) to \u00a3([\d,]+)) at ([\d.]+)%$/.exec(r.lab);
      if (!m) return;
      bands.push({ lo: m[1] ? 0 : Number(m[2].replace(/,/g, "")) - 1, hi: Number((m[1] || m[3]).replace(/,/g, "")), rate: parseFloat(m[4]), tax: r.v || 0, lab: r.lab });
    });
    if (!bands.length || tot == null) return false;
    for (var i = 0; i < bands.length; i++) if (!(bands[i].hi > bands[i].lo) || (i && bands[i].lo !== bands[i - 1].hi)) return false;
    var price = bands[bands.length - 1].hi, shape = "sd|" + bands.map(function (b) { return b.lo + ":" + b.rate; }).join(",");
    if (fig.__shape !== shape) {
      fig.__shape = shape;
      var segs = "", taxes = "", rates = "";
      bands.forEach(function (b, i) {
        segs += '<i class="clch-s" data-u="s' + i + '" style="background:' + rateCol(b.rate) + '"></i>';
        taxes += '<span data-u="t' + i + '"></span>';
        rates += '<span data-u="r' + i + '"></span>';
      });
      fig.innerHTML = '<p class="clch-cap">How the tax builds up across the price</p><div class="clch-ruler"><div class="clch-rl-row clch-rl-tax">' + taxes +
        '</div><div class="clch-g"><div class="clch-bar clch-tall">' + segs + '</div></div><div class="clch-rl-row clch-rl-rate">' + rates + '</div><div class="clch-rl-ax" data-u="ax"></div></div>';
    }
    bands.forEach(function (b, i) {
      var f = (b.hi - b.lo) / price, rt = +b.rate.toFixed(2) + "%";
      setFlex(fig, "s" + i, f, b.lab + ": " + gbp(b.tax));
      setFlex(fig, "t" + i, f); setFlex(fig, "r" + i, f);
      setT(fig, "t" + i, gbp(b.tax)); setT(fig, "r" + i, rt);
      U(fig, "t" + i).setAttribute("data-frac", f.toFixed(4)); U(fig, "r" + i).setAttribute("data-frac", f.toFixed(4));
    });
    var bw = (fig.querySelector(".clch-ruler .clch-bar") || fig).getBoundingClientRect().width || 260, endPx = gbp(price).length * 7.6 + 12, lastPx = 26;
    var ax = '<span class="clch-tk clch-tk0" style="left:0">' + L + "0</span>";
    bands.slice(0, -1).forEach(function (b) { var x = b.hi / price * bw, half = kfmt(b.hi).length * 3.6 + 4; if (x - half > lastPx && x + half < bw - endPx) { ax += '<span class="clch-tk" style="left:' + (b.hi / price * 100).toFixed(2) + '%">' + kfmt(b.hi) + "</span>"; lastPx = x + half; } });
    ax += '<span class="clch-tk clch-tkE" style="left:100%"><b>' + gbp(price) + "</b></span>";
    var axe = U(fig, "ax"); if (axe.innerHTML !== ax) axe.innerHTML = ax;
    ends(fig); fit(fig);
    return true;
  };
  function listRow(k, c) { return '<div class="clch-li" data-u="r' + k + '"><span data-u="l' + k + '"></span><b data-u="v' + k + '"></b><span class="clch-li-t"><i class="clch-li-b" data-u="b' + k + '" style="background:' + c + '"></i></span></div>'; }
  function setList(fig, items) {
    var mx = 0; items.forEach(function (it) { if (it.v > mx) mx = it.v; });
    items.forEach(function (it) {
      setHid(fig, "r" + it.k, !(it.v > 0) && !it.keep);
      setT(fig, "l" + it.k, it.lab); setT(fig, "v" + it.k, gbp(it.v));
      var b = U(fig, "b" + it.k); if (b) { b.style.width = (mx ? Math.max(0, it.v / mx * 100) : 0).toFixed(2) + "%"; b.setAttribute("data-clch-tip", it.lab + ": " + gbp(it.v)); }
    });
  }
  DRAW.sc = function (fig, rows) {
    var sale = find(rows, /^sale price/i), fee = find(rows, /^our fee/i), sol = find(rows, /^solicitor/i), oth = find(rows, /^other costs/i), mort = find(rows, /^mortgage/i), keep = total(rows);
    if (!sale || !fee || !keep || keep.neg) return false;
    var P = val(sale), F = val(fee), Lw = val(sol), O = val(oth), M = val(mort), K = val(keep), C = F + Lw + O;
    if (!(P > 0) || Math.abs(P - C - M - K) > 2) return false;
    if (fig.__shape !== "sc") {
      fig.__shape = "sc";
      fig.innerHTML = '<p class="clch-cap">Where the <b data-u="P"></b> goes</p><div class="clch-g"><div class="clch-bar clch-tall">' +
        '<i class="clch-s" data-u="sK" style="background:' + S1 + '"></i><i class="clch-s" data-u="sM" style="background:' + GR + '"></i><i class="clch-s clch-min" data-u="sC" style="background:' + S2 + '"></i></div></div>' +
        '<div class="clch-ends"><span>' + sw(S1) + 'You keep <b data-u="K"></b>&nbsp;<span data-u="Kp"></span></span><span data-u="Mw">' + sw(GR) + 'Mortgage <b data-u="M"></b></span><span>' + sw(S2) + 'Costs <b data-u="C"></b>&nbsp;<span data-u="Cp"></span></span></div>' +
        '<p class="clch-cap clch-cap2">The <b data-u="C2"></b> of costs, close up</p><div class="clch-list">' + listRow("F", S2) + listRow("L", S2) + listRow("O", S2) + "</div>";
    }
    setT(fig, "P", gbp(P));
    setFlex(fig, "sK", K / P, "You keep " + gbp(K)); setFlex(fig, "sM", M / P, "Mortgage paid off " + gbp(M)); setFlex(fig, "sC", C / P, "Costs " + gbp(C));
    setT(fig, "K", gbp(K)); setT(fig, "Kp", "(" + share(K / P) + ")"); setT(fig, "M", gbp(M)); setHid(fig, "Mw", !(M > 0));
    setT(fig, "C", gbp(C)); setT(fig, "Cp", "(" + share(C / P) + ")"); setT(fig, "C2", gbp(C));
    setList(fig, [{ k: "F", lab: fee.lab, v: F, keep: 1 }, { k: "L", lab: sol ? sol.lab : "Solicitor", v: Lw }, { k: "O", lab: oth ? oth.lab : "Other costs", v: O }]);
    ends(fig);
    return true;
  };
  DRAW.ab = function (fig, rows) {
    var dep = find(rows, /^deposit/i), fee = find(rows, /^buyer fee/i), rest = find(rows, /^(rest|balance) of the price/i), sd = find(rows, /^stamp duty/i), sol = find(rows, /^solicitor/i), sur = find(rows, /^survey/i), tot = total(rows);
    if (!dep || !fee || !rest || !tot) return false;
    var Dp = val(dep), F = val(fee), R = val(rest), S = val(sd), Lw = val(sol), V = val(sur), T = val(tot), day = Dp + F, along = Lw + V, extra = F + S + Lw + V;
    if (!(T > 0) || Math.abs(day + R + S + along - T) > 3) return false;
    if (fig.__shape !== "ab2") {
      fig.__shape = "ab2";
      var row = function (k, lab, a, b) { return '<div class="clch-wf-r" data-u="r' + k + '"><span class="clch-wf-l"><span data-u="l' + k + '">' + lab + '</span><b data-u="' + k + '"></b></span><div class="clch-g"><div class="clch-bw" data-u="w' + k + '"><div class="clch-bar"><i class="clch-s" data-u="' + a + '" style="background:' + S1 + '"></i><i class="clch-s clch-min" data-u="' + b + '" style="background:' + S2 + '"></i></div></div></div></div>'; };
      // the steps follow the page's own "What you pay, and when" list: when bidding ends, on completion, within 14 days of
      // completion (stamp duty), and along the way (solicitor and survey)
      fig.innerHTML = '<p class="clch-cap">When the money is due</p><div class="clch-wf">' + row("d1", "", "a1", "b1") + row("d2", "", "a2", "b2") + row("d3", "Within 14 days of completion: stamp duty", "a3", "b3") + row("d4", "Along the way: solicitor and survey", "a4", "b4") +
        '<div class="clch-wf-tot">' + row("d5", "Total cost of buying", "a5", "b5") + "</div></div>" +
        '<ul class="clch-leg"><li>' + sw(S1) + "The price you bid</li><li>" + sw(S2) + "Fees, tax and costs on top</li></ul>" +
        '<p class="clch-cap clch-cap2">On top of the price: <b data-u="X"></b></p><div class="clch-list">' + listRow("F", S2) + listRow("S", S2) + listRow("L", S2) + listRow("V", S2) + "</div>";
    }
    // the deposit row says when it is due ("by 12 noon next working day" or "when bidding ends"); the rest row says "normally within 28 days"
    setT(fig, "ld1", /noon/i.test(dep.lab) ? "By 12 noon the next working day" : "When bidding ends");
    setT(fig, "ld2", /within 28 days/i.test(rest.lab) ? "On completion, normally within 28 days" : "On completion");
    var alongLab = Lw > 0 && V > 0 ? "solicitor and survey" : Lw > 0 ? "solicitor" : "survey";
    setT(fig, "ld4", "Along the way: " + alongLab);
    setT(fig, "d1", gbp(day)); setT(fig, "d2", gbp(R)); setT(fig, "d3", gbp(S)); setT(fig, "d4", gbp(along)); setT(fig, "d5", gbp(T)); setT(fig, "X", gbp(extra));
    setHid(fig, "rd3", !(S > 0)); setHid(fig, "rd4", !(along > 0));
    // each step starts where the one before it ended
    var x = 0;
    [["d1", day], ["d2", R], ["d3", S], ["d4", along]].forEach(function (st) { var w = U(fig, "w" + st[0]); w.style.marginLeft = (x / T * 100).toFixed(2) + "%"; w.style.width = (st[1] / T * 100).toFixed(2) + "%"; x += st[1]; });
    setFlex(fig, "a1", Dp, dep.lab + ": " + gbp(Dp)); setFlex(fig, "b1", F, fee.lab + ": " + gbp(F));
    setFlex(fig, "a2", R, rest.lab + ": " + gbp(R)); setFlex(fig, "b2", 0);
    setFlex(fig, "a3", 0); setFlex(fig, "b3", S, "Stamp duty, within 14 days of completion: " + gbp(S));
    setFlex(fig, "a4", 0); setFlex(fig, "b4", along, "Along the way, " + alongLab + ": " + gbp(along));
    setFlex(fig, "a5", Dp + R, "The price: " + gbp(Dp + R)); setFlex(fig, "b5", extra, "Fees, tax and costs on top: " + gbp(extra));
    setList(fig, [{ k: "F", lab: fee.lab.replace(/\s*\((auction day|when bidding ends)\)/i, ""), v: F, keep: 1 }, { k: "S", lab: "Stamp duty", v: S }, { k: "L", lab: sol ? sol.lab : "Solicitor", v: Lw }, { k: "V", lab: sur ? sur.lab : "Survey", v: V }]);
    ends(fig);
    return true;
  };
  DRAW.av = function (fig, rows) {
    var fo = find(rows, /open.?market fee|estate agen.*fee/i), fa = find(rows, /auction fee/i), so = find(rows, /^solicitor/i), ho = find(rows, /^holding/i);
    var kp = rows.filter(function (r) { return /^keeping the property/i.test(r.lab); });
    if (!fo || !fa) return false;
    var two = function (r) { return r ? (r.all.length > 1 ? [r.all[0], r.all[1]] : [r.all[0] || 0, r.all[0] || 0]) : [0, 0]; };
    var s = two(so), h = kp.length === 2 ? [val(kp[0]), val(kp[1])] : two(ho), f = [val(fo), val(fa)], t = [f[0] + s[0] + h[0], f[1] + s[1] + h[1]], mx = Math.max(t[0], t[1]);
    if (!(mx > 0)) return false;
    // name the first route as the calculator does: "Open market" on the /calculators hub, "Estate agency" in the other boxes
    var om = /open.?market/i.test(fo.lab) ? "Open market" : "Estate agency", shape = "av|" + om;
    if (fig.__shape !== shape) {
      fig.__shape = shape;
      var row = function (k, lab) { return '<div class="clch-vs-r"><span class="clch-vs-l"><span>' + lab + '</span><b data-u="t' + k + '"></b></span><div class="clch-g"><div class="clch-bw" data-u="w' + k + '"><div class="clch-bar"><i class="clch-s" data-u="f' + k + '" style="background:' + S1 + '"></i><i class="clch-s" data-u="s' + k + '" style="background:' + GR + '"></i><i class="clch-s" data-u="h' + k + '" style="background:' + S2 + '"></i></div></div></div></div>'; };
      // (no "costs less" chip: the result already says which route leaves you more, just above the chart)
      fig.innerHTML = '<p class="clch-cap">What each route costs you</p>' + row(0, om) + row(1, "Auction") +
        '<ul class="clch-leg"><li>' + sw(S1) + 'Our fee incl. VAT</li><li data-u="ls">' + sw(GR) + 'Solicitor</li><li data-u="lh">' + sw(S2) + "Holding costs</li></ul>";
    }
    [0, 1].forEach(function (k) {
      var nm = k ? "Auction" : om;
      U(fig, "w" + k).style.width = (t[k] / mx * 100).toFixed(2) + "%";
      setT(fig, "t" + k, gbp(t[k]));
      setFlex(fig, "f" + k, f[k], nm + ", our fee incl. VAT: " + gbp(f[k])); setFlex(fig, "s" + k, s[k], nm + ", solicitor: " + gbp(s[k])); setFlex(fig, "h" + k, h[k], nm + ", holding costs: " + gbp(h[k]));
    });
    setHid(fig, "ls", !(s[0] + s[1] > 0)); setHid(fig, "lh", !(h[0] + h[1] > 0));
    ends(fig);
    return true;
  };
  DRAW.ry = function (fig, rows, res) {
    var rent = find(rows, /full year'?s rent/i), emp = find(rows, /^lost to empty/i), ag = find(rows, /^managing agent/i), run = find(rows, /^(running costs|other yearly costs)/i), net = find(rows, /^net income a year/i);
    if (!rent || !net || net.neg) return false;
    var R = val(rent), E = val(emp), A = val(ag), C = val(run), N = val(net);
    if (!(R > 0) || Math.abs(R - E - A - C - N) > 2) return false;
    var g = res.querySelector("#gc-g,#ry-g"), n = res.querySelector("#gc-n,#ry-n"), gy = g ? parseFloat(g.textContent) : NaN, ny = n ? parseFloat(n.textContent) : NaN;
    if (fig.__shape !== "ry") {
      fig.__shape = "ry";
      var li = function (k, c, lab) { return '<li data-u="l' + k + '">' + sw(c) + lab + '<b data-u="v' + k + '"></b></li>'; };
      fig.innerHTML = '<p class="clch-cap">Where a year\'s rent of <b data-u="R"></b> goes</p><div class="clch-g"><div class="clch-bar clch-tall"><i class="clch-s" data-u="sN" style="background:' + S1 + '"></i><i class="clch-s clch-min" data-u="sE" style="background:' + S2 + '"></i><i class="clch-s clch-min" data-u="sA" style="background:' + S3 + '"></i><i class="clch-s clch-min" data-u="sC" style="background:' + S4 + '"></i></div></div>' +
        '<ul class="clch-leg">' + li("N", S1, "Net income") + li("E", S2, "Empty weeks") + li("A", S3, "Managing agent") + '<li data-u="lC">' + sw(S4) + '<span data-u="nC"></span><b data-u="vC"></b></li></ul>' +
        '<div data-u="gw"><p class="clch-cap clch-cap2">Yield</p><div class="clch-ga"><span>0%</span><div class="clch-ga-w"><div class="clch-ga-t"><i class="clch-ga-f" data-u="gf"></i></div>' +
        '<span class="clch-mkl clch-a" data-u="lg"></span><i class="clch-mk" data-u="mg" style="background:' + S2 + '"></i><i class="clch-mk" data-u="mn" style="background:' + S1 + '"></i><span class="clch-mkl clch-b" data-u="ln"></span></div><span data-u="gx"></span></div></div>';
    }
    // the costs row is "Running costs" in some boxes and "Other yearly costs" in others: the legend uses the row's own name
    var runLab = run ? run.lab.replace(/\s*\(.*$/, "") : "Running costs";
    setT(fig, "R", gbp(R)); setT(fig, "nC", runLab);
    setFlex(fig, "sN", N / R, "Net income: " + gbp(N)); setFlex(fig, "sE", E / R, "Lost to empty weeks: " + gbp(E)); setFlex(fig, "sA", A / R, "Managing agent: " + gbp(A)); setFlex(fig, "sC", C / R, runLab + ": " + gbp(C));
    [["N", N], ["E", E], ["A", A], ["C", C]].forEach(function (x) { setHid(fig, "l" + x[0], !(x[1] > 0)); setT(fig, "v" + x[0], gbp(x[1]) + " (" + share(x[1] / R) + ")"); });
    // the yield gauge only shows a pair that makes sense: no price (gross 0%) or a net yield above the gross one means the
    // calculator has nothing sensible to show yet, so the gauge stays hidden rather than draw it large
    var okY = isFinite(gy) && isFinite(ny) && gy > 0 && ny <= gy + 0.005 && ny > -50;
    setHid(fig, "gw", !okY);
    if (okY) {
      var mx = Math.max(10, Math.ceil(Math.max(gy, ny) / 5) * 5), xg = Math.max(0, Math.min(100, gy / mx * 100)), xn = Math.max(0, Math.min(100, ny / mx * 100));
      setT(fig, "gx", mx + "%");
      U(fig, "gf").style.width = xg.toFixed(2) + "%";
      U(fig, "mg").style.left = xg.toFixed(2) + "%"; U(fig, "mn").style.left = xn.toFixed(2) + "%";
      var lg = U(fig, "lg"), ln = U(fig, "ln");
      lg.innerHTML = "Gross <b>" + esc(g.textContent.trim()) + "</b>"; ln.innerHTML = "Net <b>" + esc(n.textContent.trim()) + "</b>";
      [[lg, xg], [ln, xn]].forEach(function (p) { p[0].style.left = p[1].toFixed(2) + "%"; p[0].classList.toggle("clch-l0", p[1] < 12); p[0].classList.toggle("clch-l1", p[1] > 88); });
      U(fig, "mg").setAttribute("data-clch-tip", "Gross yield " + g.textContent.trim()); U(fig, "mn").setAttribute("data-clch-tip", "Net yield " + n.textContent.trim());
    }
    ends(fig);
    return true;
  };
  DRAW.mg = function (fig, rows) {
    var loan = find(rows, /^loan$/i), it = find(rows, /^interest/i), tot = total(rows);
    if (!loan || !it || !tot) return false;
    var A = val(loan), I = val(it), T = val(tot);
    if (!(T > 0) || Math.abs(A + I - T) > 2) return false;
    if (fig.__shape !== "mg") {
      fig.__shape = "mg";
      fig.innerHTML = '<p class="clch-cap">What you repay in total: <b data-u="T"></b></p><div class="clch-g"><div class="clch-bar clch-tall"><i class="clch-s" data-u="sA" style="background:' + S1 + '"></i><i class="clch-s clch-min" data-u="sI" style="background:' + S2 + '"></i></div></div>' +
        '<div class="clch-ends"><span>' + sw(S1) + 'Loan <b data-u="A"></b>&nbsp;<span data-u="Ap"></span></span><span>' + sw(S2) + '<span data-u="Il"></span>&nbsp;<b data-u="I"></b>&nbsp;<span data-u="Ip"></span></span></div>';
    }
    setT(fig, "T", gbp(T));
    setFlex(fig, "sA", A / T, "Loan: " + gbp(A)); setFlex(fig, "sI", I / T, it.lab + ": " + gbp(I));
    setT(fig, "A", gbp(A)); setT(fig, "Ap", "(" + share(A / T) + ")"); setT(fig, "Il", it.lab); setT(fig, "I", gbp(I)); setT(fig, "Ip", "(" + share(I / T) + ")");
    ends(fig);
    return true;
  };
  var FIGS = [];
  function calcInit() {
    each(D.querySelectorAll("section.cx[id] .cx-r, section.gc[data-k] .gc-r"), function (res) {
      if (res.__clch) return;
      var sec = res.closest("section.cx[id],section.gc[data-k]");
      if (!sec || (sec.closest && sec.closest(".hx-calc"))) return;
      var k = KIND[sec.classList.contains("cx") ? sec.id : sec.getAttribute("data-k")], ul = res.querySelector("ul.cx-rows,ul.gc-rows");
      if (!k || !DRAW[k] || !ul) return;
      res.__clch = 1;
      var fig = D.createElement("div");
      fig.className = "clch-c clch-" + k; fig.setAttribute("aria-hidden", "true"); fig.hidden = true;
      res.insertBefore(fig, ul);
      var busy = 0;
      var go = function () {
        busy = 0;
        var ok = false;
        try { ok = !!DRAW[k](fig, rowsOf(ul), res); } catch (e) { ok = false; }
        fig.hidden = !ok; res.classList.toggle("clch-has", ok);
        if (ok && !fig.__clchG && !res.classList.contains("fx-blank")) growNew(fig);
      };
      fig.__go = go;
      var later = function () { if (!busy) { busy = 1; raf(go); } };
      try {
        new MutationObserver(function (recs) { for (var i = 0; i < recs.length; i++) if (!fig.contains(recs[i].target) && recs[i].target !== fig) { later(); return; } }).observe(res, { childList: true, subtree: true, characterData: true });
      } catch (e) {}
      FIGS.push(fig);
      go();
    });
  }
  var rz = 0;
  W.addEventListener("resize", function () { clearTimeout(rz); rz = setTimeout(function () { FIGS.forEach(function (f) { try { f.__go(); } catch (e) {} }); }, 150); });

  // ---------------- homepage "Two ways to sell" ----------------
  function usInit() {
    if (PATH !== "/") return;
    var box = D.querySelector(".us");
    if (!box || box.__clch || !D.getElementById("us-agb")) return;
    box.__clch = 1; box.classList.add("clch-us");
    ["ag", "au"].forEach(function (k) {
      var bar = D.getElementById("us-" + k + "b"); if (!bar) return;
      var cap = D.createElement("p"); cap.className = "clch-us-cap"; cap.id = "clch-us-" + k;
      bar.parentNode.insertBefore(cap, bar);
    });
    var upd = function () {
      var m = money((D.getElementById("us-mv") || {}).textContent) || 0;
      ["ag", "au"].forEach(function (k) {
        var f = money((D.getElementById("us-" + k + "f") || {}).textContent), l = money((D.getElementById("us-" + k + "l") || {}).textContent), cap = D.getElementById("clch-us-" + k), bar = D.getElementById("us-" + k + "b");
        if (!cap || f == null || l == null) return;
        var p = money((D.getElementById("us-pv") || {}).textContent) || 0, sh = p > 0 ? share((f + l) / p) + " of the price" : "";
        var h = "<span>What comes off the price" + (sh || m > 0 ? "<small>" + esc(sh) + (sh && m > 0 ? ". " : "") + (m > 0 ? "Plus " + esc(gbp(m)) + " to pay off the mortgage" : "") + "</small>" : "") + "</span><b>" + esc(gbp(f + l)) + "</b>";
        if (cap.innerHTML !== h) cap.innerHTML = h;
        if (bar) { var v = [].filter.call(bar.children, function (c) { return c.style.display !== "none"; }); v.forEach(function (c, i) { c.classList.toggle("clch-end", i === v.length - 1); }); bar.setAttribute("role", "img"); bar.setAttribute("aria-label", "What comes off the price: our fee " + gbp(f) + ", solicitor " + gbp(l)); }
      });
    };
    box.addEventListener("input", function () { setTimeout(upd, 0); });
    upd();
    var ks = [D.getElementById("us-agk"), D.getElementById("us-auk")], touched = false;
    box.addEventListener("input", function () { touched = true; });
    var routes = box.querySelector(".us-routes");
    if (routes) grow(routes, function () { if (!touched) ks.forEach(countUp); });
  }

  // ---------------- server-drawn blocks (town card, auction timeline, Friday email) ----------------
  function blocksInit() {
    each(D.querySelectorAll(".clch-anim"), function (el) { grow(el, function () { each(el.querySelectorAll("[data-clch-n]"), countUp); }); });
  }

  // ---------------- /fees: what you pay us at every sale price ----------------
  function fees(p) { return [p * 0.012, 350 + Math.max(p * 0.015, 2100), 350]; }
  var FEE_N = ["Estate agency", "Traditional auction", "Conditional auction"], FEE_C = [S1, S2, S3], X0 = 50000, X1 = 500000, Y1 = 10000;
  function feeChart(f) {
    var xs = function (p) { return (p - X0) / (X1 - X0) * 100; }, ys = function (v) { return 100 - v / Y1 * 100; };
    var pts = function (arr) { return arr.map(function (q, i) { return (i ? "L" : "M") + (xs(q[0]) * 10).toFixed(1) + " " + (ys(q[1]) * 10).toFixed(1); }).join(" "); };
    var lines = [pts([[X0, X0 * 0.012], [X1, X1 * 0.012]]), pts([[X0, 2450], [140000, 2450], [X1, 350 + X1 * 0.015]]), pts([[X0, 350], [X1, 350]])];
    var gl = "", yl = "", xl = "";
    for (var v = 0; v <= Y1; v += 2000) { gl += v ? '<i class="clch-fl-gl" style="top:' + ys(v) + '%"></i>' : ""; yl += '<span style="top:' + ys(v) + '%">' + gbp(v) + "</span>"; }
    for (var p = 100000; p <= X1; p += 100000) xl += '<span' + (p === X1 ? ' class="clch-fl-xe"' : "") + ' style="left:' + xs(p) + '%">' + kfmt(p) + "</span>";
    var endV = fees(X1);
    // (no fee cards here: the fee tiles just above this chart already give the rates, so the chart starts straight away)
    var html = '<div class="clch-fl"><div class="clch-fl-top"><div><p class="clch-fl-k">Our fees, including VAT</p><h2 class="clch-fl-h">What you pay us at every sale price</h2></div></div>' +
      '<div class="clch-fl-ch"><div class="clch-fl-y" aria-hidden="true">' + yl + '</div><div class="clch-fl-plot" tabindex="0" role="slider" aria-label="Sale price for the fee figures below" aria-valuemin="' + X0 + '" aria-valuemax="' + X1 + '">' + gl +
      '<div class="clch-g" style="position:absolute;inset:0"><svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">' +
      lines.map(function (d, i) { return '<path d="' + d + '" stroke="' + FEE_C[i] + '"/>'; }).join("") + "</svg></div>" +
      '<i class="clch-fl-kink" style="left:' + xs(140000) + "%;top:" + ys(2450) + '%" aria-hidden="true"></i><span class="clch-fl-kt" style="top:' + ys(2450) + '%" aria-hidden="true">' + L + "2,450 up to " + L + "140,000:<br>the " + L + "2,100 minimum + the " + L + '350 entry fee</span>' +
      FEE_N.map(function (n, i) { return '<span class="clch-fl-e" style="top:' + ys(endV[i]) + '%" aria-hidden="true">' + n + "</span>"; }).join("") +
      '<i class="clch-fl-v" data-u="v"></i>' + FEE_C.map(function (c, i) { return '<i class="clch-fl-m" data-u="m' + i + '" style="background:' + c + '"></i>'; }).join("") +
      '</div><div class="clch-fl-x" aria-hidden="true">' + xl + "</div></div>" +
      '<p class="clch-fl-read" data-u="read"></p>' +
      '<p class="clch-fl-note">Move along the chart to see our fee at any price from ' + L + "50,000 to " + L + "500,000. Estate agency is 1.2% of the sale price. A traditional auction is a " + L + "350 entry fee plus 1.5% of the sale price (minimum " + L +
      "2,100). A conditional auction is the " + L + "350 entry fee only. There is no " + L + "350 entry fee for either type of auction if your home is already on the market with our estate agency. Commercial property is 2.4% (minimum " + L + "6,000).</p></div>";
    f.innerHTML = html;
    feeSet(f.querySelector(".clch-fl-plot"), 250000);
    growNew(f.querySelector(".clch-fl-ch"));
  }
  // The plot is a slider (role="slider"): a screen reader reads aria-valuetext when the arrow keys move it. The readout
  // under the chart is plain text (no live region), and nothing is redrawn until the price, in £5,000 steps, changes.
  // The listeners sit on the document, not on the chart, and the price is kept in aria-valuenow: on phones the /fees
  // template page is read again after load, which re-creates the chart from its HTML (without any listeners on it).
  function feeSet(plot, p) {
    var f = plot && plot.closest(".clch-fl"); if (!f) return;
    p = Math.max(X0, Math.min(X1, Math.round(p / 5000) * 5000));
    if (plot.__clchOn && String(p) === plot.getAttribute("aria-valuenow")) return;
    plot.__clchOn = 1;
    var xs = function (q) { return (q - X0) / (X1 - X0) * 100; }, ys = function (v) { return 100 - v / Y1 * 100; }, v = fees(p);
    U(f, "v").style.left = xs(p) + "%";
    v.forEach(function (x, i) { var m = U(f, "m" + i); m.style.left = xs(p) + "%"; m.style.top = ys(x) + "%"; });
    U(f, "read").innerHTML = "<em>On a <b>" + gbp(p) + "</b> sale:</em>" + v.map(function (x, i) { return "<span>" + sw(FEE_C[i]) + FEE_N[i] + "<b>" + gbp(x) + "</b></span>"; }).join("");
    plot.setAttribute("aria-valuenow", String(p)); plot.setAttribute("aria-valuetext", gbp(p) + ": estate agency " + gbp(v[0]) + ", traditional auction " + gbp(v[1]) + ", conditional auction " + gbp(v[2]));
  }
  function feePlot(e) { var t = e.target; return t && t.closest ? t.closest(".clch-fl-plot") : null; }
  function feeAt(e) { var plot = feePlot(e); if (!plot) return; var r = plot.getBoundingClientRect(); if (!r.width) return; feeSet(plot, X0 + (e.clientX - r.left) / r.width * (X1 - X0)); }
  D.addEventListener("pointermove", feeAt);
  D.addEventListener("pointerdown", feeAt);
  D.addEventListener("keydown", function (e) {
    var plot = feePlot(e); if (!plot) return;
    var cur = +plot.getAttribute("aria-valuenow") || 250000, d = e.key === "ArrowRight" || e.key === "ArrowUp" ? 10000 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -10000 : 0;
    if (e.key === "Home") { e.preventDefault(); feeSet(plot, X0); } else if (e.key === "End") { e.preventDefault(); feeSet(plot, X1); } else if (d) { e.preventDefault(); feeSet(plot, cur + d); }
  });
  function feesSwap() {
    if (PATH !== "/fees") return;
    // a copy of the chart made from the page's HTML (see feeSet) may still be clipped for its grow-in: draw it again
    each(D.querySelectorAll("figure.clch-feefig"), function (g) { if (!g.__clch) { g.__clch = 1; try { feeChart(g); } catch (e) {} } });
    var f = D.querySelector("figure.ae-hero-img");
    if (!f || f.__clch) return;
    var img = f.querySelector("img");
    if (!img || !/\/ae-img\/fees\.jpg/.test(img.getAttribute("src") || "")) return;
    f.__clch = 1; f.classList.add("clch-feefig");
    try { feeChart(f); } catch (e) {}
  }
  // The auction fee comparison (/fees and /auction-guides): price chips that redraw every bar from each firm's published rate.
  var AMFC = [
    [[/^Assured Estates$/, function (p) { return 350 + Math.max(p * 0.015, 2100); }], [/^Under the Hammer$/, function (p) { return p * 0.021; }], [/^Typical traditional auction house$/, function (p) { return p * 0.03 + 300; }]],
    [[/^Assured Estates$/, function () { return 2635; }], [/^Bond Wolfe$/, function () { return 2700; }], [/^Under the Hammer$/, function (p) { return Math.max(p * 0.021, 3000); }]],
    [[/^Assured Estates$/, function (p) { return Math.max(p * 0.036, 6000) + 235; }], [/^iamsold$/, function (p) { return Math.max(p * 0.045, 6600); }]]
  ];
  function amfcInit() {
    var box = D.getElementById("fee-comparison");
    if (!box || box.__clch || box.querySelector(".clch-chips")) return;
    var figs = box.querySelectorAll("figure.amfc-fig"), sub = box.querySelector(".amfc-sub"), rows = [], ok = figs.length === 3 && !!sub && /\u00a3150,000 sale/.test(sub.textContent);
    each(figs, function (fg, g) {
      var lis = fg.querySelectorAll("li.amfc-row");
      if (!AMFC[g] || lis.length !== AMFC[g].length) { ok = false; return; }
      each(lis, function (li, j) {
        var n = li.querySelector(".amfc-n"), v = li.querySelector(".amfc-v"), b = li.querySelector(".amfc-b"), fx = AMFC[g][j];
        if (!n || !v || !b || !fx[0].test(n.textContent.trim()) || Math.abs(fx[1](150000) - (money(v.textContent) || -9)) > 1) { ok = false; return; }
        rows.push({ li: li, n: n, g: g, j: j, us: li.classList.contains("amfc-us") });
      });
    });
    if (!ok) return;
    box.__clch = 1; box.classList.add("clch-amfc");
    // each row keeps its place in AMFC as attributes, so a copy of the box made from the page's HTML still works
    rows.forEach(function (r) {
      r.li.setAttribute("data-clch-g", r.g); r.li.setAttribute("data-clch-j", r.j);
      if (r.us) { var c = D.createElement("span"); c.className = "clch-low"; c.textContent = "Lowest of these"; c.hidden = true; r.n.appendChild(c); }
    });
    var chips = D.createElement("div");
    chips.className = "clch-chips"; chips.setAttribute("role", "group"); chips.setAttribute("aria-label", "Sale price for the comparison");
    chips.innerHTML = '<span class="clch-chips-l">Sale price</span>' + [100000, 150000, 250000, 400000].map(function (p) { return '<button type="button" data-p="' + p + '" aria-pressed="' + (p === 150000) + '">' + gbp(p) + "</button>"; }).join("");
    sub.parentNode.insertBefore(chips, sub.nextSibling);
    // the other firms' figures on the page are for £150,000; at the other prices they are our sums from the rates shown
    var cn = D.createElement("p");
    cn.className = "clch-chips-n"; cn.hidden = true;
    cn.textContent = "At prices other than " + L + "150,000, we have worked out the other firms' fees from the rates shown here. Their own quotes may differ.";
    chips.parentNode.insertBefore(cn, chips.nextSibling);
    amfcSet(box, 150000);
  }
  function amfcSet(box, p) {
    var sub = box.querySelector(".amfc-sub"), cn = box.querySelector(".clch-chips-n"), card = box.querySelector(".amfc-card"), rows = [], mx = 0;
    each(box.querySelectorAll("li.amfc-row[data-clch-g]"), function (li) {
      var fx = (AMFC[+li.getAttribute("data-clch-g")] || [])[+li.getAttribute("data-clch-j")], v = li.querySelector(".amfc-v"), b = li.querySelector(".amfc-b");
      if (fx && v && b) rows.push({ g: +li.getAttribute("data-clch-g"), v: v, b: b, f: fx[1], us: li.classList.contains("amfc-us"), tip: li.querySelector(".amfc-tip"), low: li.querySelector(".clch-low") });
    });
    rows.forEach(function (r) { r.x = Math.round(r.f(p)); if (r.x > mx) mx = r.x; });
    if (!(mx > 0)) return;
    rows.forEach(function (r) {
      // our traditional seller fee: the tip names the 1.5% part, which changes with the price (minimum £2,100)
      if (r.us && r.g === 0 && r.tip && /1\.5% \(\u00a3[\d,]+(?: minimum)?\)/.test(r.tip.textContent)) r.tip.textContent = r.tip.textContent.replace(/1\.5% \(\u00a3[\d,]+(?: minimum)?\)/, "1.5% (" + (p * 0.015 >= 2100 ? gbp(p * 0.015) : gbp(2100) + " minimum") + ")");
      r.v.textContent = gbp(r.x); r.b.style.width = Math.max(2, r.x / (mx / 0.72) * 100).toFixed(1) + "%";
    });
    [0, 1, 2].forEach(function (g) { var rs = rows.filter(function (r) { return r.g === g; }), us = rs.filter(function (r) { return r.us; })[0]; if (us && us.low) us.low.hidden = !rs.every(function (r) { return r.us || r.x > us.x; }); });
    if (sub) sub.textContent = sub.textContent.replace(/on a \u00a3\d[\d,]*\d sale/, "on a " + gbp(p) + " sale");
    if (cn) cn.hidden = p === 150000;
    if (card) { var tw = D.createTreeWalker(card, NodeFilter.SHOW_TEXT), t; while ((t = tw.nextNode())) if (/in all on \u00a3\d[\d,]*\d/.test(t.nodeValue)) t.nodeValue = t.nodeValue.replace(/in all on \u00a3\d[\d,]*\d/, "in all on " + gbp(p)); }
  }
  D.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest(".clch-chips button[data-p]") : null, box = b && b.closest("#fee-comparison");
    if (!box) return;
    each(b.parentNode.querySelectorAll("button"), function (c) { c.setAttribute("aria-pressed", c === b ? "true" : "false"); });
    try { amfcSet(box, +b.getAttribute("data-p")); } catch (x) {}
  });

  // ---------------- /price-guide result (the bundle calls this after it draws a result) ----------------
  W.clChPg = function (r, d) { try { pgDraw(r, d); } catch (e) {} };
  // a result drawn before this script ran (the page can look up a saved postcode as it loads) waits in __clChPgQ
  if (W.__clChPgQ) { var pgq = W.__clChPgQ; W.__clChPgQ = null; W.clChPg(pgq[0], pgq[1]); }
  function pgDraw(r, d) {
    var tiles = r.querySelector(".eg-tiles");
    if (!tiles || !d || !d.dist) return;
    // a sector that holds every sale in its district gives the same figures twice: show the district once
    var useSec = !!(d.sec && d.sec.n >= 10 && !(d.sec.n === d.dist.n && d.sec.med === d.dist.med)), st = useSec ? d.sec : d.dist, stName = useSec ? d.sector : d.district, yr = d.years && d.years.length > 1 ? d.years : null;
    var tile = function (lab, big, small, thin) { return "<div" + (thin ? ' class="clch-thin"' : "") + "><span>" + lab + "</span><b>" + big + "</b><small>" + small + "</small></div>"; };
    var few = ". Few sales, so a rough guide";
    // the change on the year before; when this year's middle price is the same figure as the area tile, it joins that
    // tile instead of repeating the figure in a tile of its own
    var yc = null;
    if (yr) {
      var y1 = yr[yr.length - 1], y0 = yr[yr.length - 2], ch = y0[1] ? (y1[1] - y0[1]) / y0[1] * 100 : 0;
      var dir = Math.abs(ch) < 0.05 ? "" : ch > 0 ? "up" : "dn";
      yc = { y1: y1, thin: (y1[2] || 0) < THIN || (y0[2] || 0) < THIN, merge: y1[1] === d.dist.med,
        s: dir ? '<span class="clch-chg clch-' + dir + '"><i aria-hidden="true">' + (dir === "up" ? "\u25b2" : "\u25bc") + "</i>" + (dir === "up" ? "+" : "\u2212") + Math.abs(ch).toFixed(1) + "%</span> on " + y0[0] + " (" + gbp(y0[1]) + ")" : "the same as " + y0[0] };
    }
    var joined = function (small, thin) { return yc && yc.merge ? [small + ". " + yc.y1[0] + " so far: " + yc.s + (yc.thin && !thin ? few : ""), thin || yc.thin] : [small, thin]; };
    var t1 = useSec ? ["From " + st.n + " recorded sale" + (st.n === 1 ? "" : "s") + (st.n && st.n < THIN ? few : ""), st.n < THIN] : joined("Half sold for more, half for less" + (st.n && st.n < THIN ? few : ""), st.n < THIN);
    var h = tile("Middle price " + (useSec ? "near you (" + esc(stName) + ")" : "in " + esc(stName)) + ", last 12 months", st.n ? gbp(st.med) : "\u2013", t1[0], t1[1]);
    if (useSec) { var t2 = joined(d.dist.n + " sales in the last 12 months" + (d.dist.n < THIN ? few : ""), d.dist.n < THIN); h += tile("Middle price in " + esc(d.district) + " (" + esc(d.name) + ")", d.dist.n ? gbp(d.dist.med) : "\u2013", t2[0], t2[1]); }
    else h += tile("Homes sold in " + esc(d.district) + " (" + esc(d.name) + ")", Number(d.dist.n).toLocaleString("en-GB"), "in the last 12 months", false);
    if (yc && !yc.merge) h += tile("Middle price in " + esc(d.district) + ", " + yc.y1[0] + " so far", gbp(yc.y1[1]), yc.s.charAt(0) === "t" ? "The" + yc.s.slice(3) + " from " + (yc.y1[2] || 0) + " sales" + (yc.thin ? few : "") : yc.s + " from " + (yc.y1[2] || 0) + " sales" + (yc.thin ? few : ""), yc.thin);
    tiles.innerHTML = h; tiles.classList.remove("plr3-t2", "clch-n2", "clch-n3"); tiles.classList.add("clch-pgt", "clch-n" + tiles.children.length);
    var bars = r.querySelector(".eg-bars");
    if (bars) {
      bars.classList.add("clch-pgb");
      each(bars.querySelectorAll(".eg-bar"), function (b) {
        var sm = b.querySelector("small"), n = sm ? parseInt(sm.textContent.replace(/,/g, ""), 10) : NaN;
        var i = b.querySelector("i"); if (i) i.classList.add("clch-g");
        if (isFinite(n) && n < THIN && sm && !b.querySelector(".clch-few")) { b.classList.add("clch-thin"); var f = D.createElement("span"); f.className = "clch-few"; f.textContent = "few sales"; sm.appendChild(D.createTextNode(" ")); sm.appendChild(f); }
      });
      growNew(bars);
    }
    if (yr) {
      var mx = 0; yr.forEach(function (y) { if (y[1] > mx) mx = y[1]; });
      var anyThin = false;
      var cols = yr.map(function (y, i) {
        var t = (y[2] || 0) < THIN; if (t) anyThin = true;
        return '<div class="clch-yc' + (t ? " clch-thin" : "") + '"><b>' + gbp(y[1]) + '</b><span class="clch-yc-t"><i style="height:' + (mx ? y[1] / mx * 100 : 0).toFixed(1) + '%"></i></span><span class="clch-yc-y">' + y[0] + (i === yr.length - 1 ? " so far" : "") + "</span><small>" + Number(y[2] || 0).toLocaleString("en-GB") + " sales</small></div>";
      }).join("");
      var lab = yr.map(function (y) { return y[0] + " " + gbp(y[1]) + " from " + (y[2] || 0) + " sales"; }).join(", ");
      var box = D.createElement("div");
      box.className = "clch-yrs";
      box.innerHTML = '<p class="eg-sub">Middle price in ' + esc(d.district) + ' by year</p><div class="clch-ycs" style="--n:' + yr.length + '" role="img" aria-label="Middle price in ' + esc(d.district) + " by year: " + esc(lab) + '">' + cols + "</div>" +
        (anyThin ? '<p class="clch-yrs-n">Striped years have fewer than ' + THIN + " sales, so treat them as a rough guide.</p>" : "");
      var old = r.querySelector(".clch-yrs"); if (old) old.parentNode.removeChild(old);
      tiles.parentNode.insertBefore(box, tiles.nextSibling);
      growNew(box);
    }
  }

  // ---------------- /which-route result (the quiz calls this after it draws the result) ----------------
  W.clChRoute = function (box, ans, Q, kind) { try { routeDraw(box, ans, Q, kind); } catch (e) {} };
  function routeDraw(box, ans, Q, kind) {
    var res = box.querySelector(".eq-res"), h3 = res && res.querySelector("h3");
    if (!h3 || res.querySelector(".clch-lean")) return;
    var items = [], s = 0;
    for (var i = 0; i < Q.length; i++) {
      var o = ans[i] || {}, c = (o.a || 0) - (o.g || 0), lab = "";
      (Q[i][1] || []).forEach(function (op) { if (op[2] === o) lab = op[0]; });
      // the first question ("What are you selling?") only picks the kind of property: no lean tag unless the answer leans
      s += c; items.push({ q: Q[i][0] || "", a: lab, c: c, tag: !(i === 0 && c === 0) });
    }
    var x = "calc(11px + (100% - 22px) * " + ((Math.max(-6, Math.min(6, s)) + 6) / 12).toFixed(4) + ")", col = kind === "au" ? S2 : kind === "ag" ? S1 : "#56606A";
    var say = kind === "au" ? "lean towards auction" : kind === "ag" ? "lean towards estate agency" : "point to either route";
    var html = '<div class="clch-lean"><div class="clch-ln-sc" aria-hidden="true"><span>Estate agency</span><span>Either route</span><span>Auction</span></div>' +
      '<div class="clch-ln-t" role="img" aria-label="Your answers ' + say + '"><i class="clch-ln-m" style="left:50%;background:' + col + '"></i></div><ul class="clch-ln-l">' +
      items.map(function (it) {
        var p = !it.tag ? "" : it.c > 0 ? '<em class="clch-ln-p clch-au">Towards auction <i aria-hidden="true">\u2192</i></em>' : it.c < 0 ? '<em class="clch-ln-p clch-ag"><i aria-hidden="true">\u2190</i> Towards estate agency</em>' : '<em class="clch-ln-p clch-nt">Either way</em>';
        return "<li><span>" + (it.q ? "<small>" + esc(it.q) + "</small>" : "") + esc(it.a) + "</span>" + p + "</li>";
      }).join("") + "</ul></div>";
    h3.insertAdjacentHTML("afterend", html);
    var m = res.querySelector(".clch-ln-m");
    if (RM) m.style.left = x;
    else { void m.offsetWidth; raf(function () { raf(function () { m.style.left = x; }); }); }
  }

  // ---------------- town figure tiles: a small town-against-England bar where the tile gives both ----------------
  function tilesInit() {
    each(D.querySelectorAll("a.en-tile"), function (t) {
      if (t.__clch || t.querySelector(".clch-et")) return;
      var b = t.querySelector(".en-tile-b"), s = t.querySelector(".en-tile-s"), k = t.getAttribute("data-k");
      if (!b || !s) return;
      var bt = b.textContent.trim(), st = s.textContent, a = NaN, e = NaN;
      if (/^\u00a3/.test(bt)) { a = money(bt); var m1 = /England \u00a3([\d,]+)/.exec(st); e = m1 ? Number(m1[1].replace(/,/g, "")) : NaN; }
      else if (/^\d+(\.\d+)?%$/.test(bt)) { a = parseFloat(bt); var m2 = /England (\d+(?:\.\d+)?)%/.exec(st); e = m2 ? parseFloat(m2[1]) : NaN; }
      else if (k === "census" && /^\d+$/.test(bt)) { a = parseFloat(bt); var m3 = /England (\d+)/.exec(st); e = m3 ? parseFloat(m3[1]) : NaN; }
      if (!(a > 0) || !(e > 0)) return;
      t.__clch = 1;
      var mx = Math.max(a, e) * 1.08, pct = /%$/.test(bt);
      if (pct) mx = 100;
      var el = D.createElement("span");
      el.className = "clch-et"; el.setAttribute("aria-hidden", "true");
      el.innerHTML = "<span>Here<i class=\"clch-g\" style=\"width:" + (a / mx * 100).toFixed(1) + "%;background:" + S1 + "\"></i></span><span>England<i class=\"clch-g\" style=\"width:" + (e / mx * 100).toFixed(1) + "%;background:" + GR + "\"></i></span>";
      s.parentNode.insertBefore(el, s.nextSibling);
      grow(el);
    });
  }

  // ---------------- start, and catch what other scripts add later ----------------
  var all = function () {
    try { blocksInit(); } catch (e) {}
    try { calcInit(); } catch (e) {}
    try { usInit(); } catch (e) {}
    try { feesSwap(); } catch (e) {}
    try { amfcInit(); } catch (e) {}
    try { tilesInit(); } catch (e) {}
  };
  all();
  var pend = 0;
  try {
    // the whole document, not just body: pages built from a template swap in a new <html> after load
    new MutationObserver(function () { if (PATH === "/fees") { try { feesSwap(); } catch (e) {} } if (pend) return; pend = 1; setTimeout(function () { pend = 0; all(); }, 120); }).observe(D, { childList: true, subtree: true });
  } catch (e) {}
  W.addEventListener("load", function () { setTimeout(all, 1300); });
}
const CL_CH_JS = "(" + clChClient.toString() + ")();\n";
const CL_CH_V = (() => { let h = 5381; const s = CL_CH_CSS + CL_CH_JS; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0; return h.toString(36); })();
CL_ASSETS["/_cl/charts.js"] = ["text/javascript; charset=utf-8", CL_CH_JS];
// the styles are one cacheable file (about 25 KB) linked from each page, not inlined into every page
CL_ASSETS["/_cl/charts.css"] = ["text/css; charset=utf-8", CL_CH_CSS];

// ---------------- server-side HTML changes ----------------
// Town "market at a glance" (<!--gk--> block): count-up figures, a change chip, a typical-price line over the type bars.
function clChGk(html) {
  return html.replace(/<!--gk--><div class="gk-wrap"><section class="gk">([\s\S]*?)<\/section><\/div><!--\/gk-->/g, function (all, inner) {
    try {
      if (inner.indexOf("clch-") !== -1) return all;
      let out = inner.replace(/<div class="gk-c"><span>([^<]*)<\/span><strong>([^<]*)<\/strong><em>([^<]*)<\/em><\/div>/g, function (m, l, v, e) {
        const c = /^(up|down) (\d+(?:\.\d+)?)%( [\s\S]*)$/.exec(e);
        const em = c ? '<span class="clch-chg clch-' + (c[1] === "up" ? "up" : "dn") + '"><i aria-hidden="true">' + (c[1] === "up" ? "\u25b2" : "\u25bc") + "</i>" + (c[1] === "up" ? "+" : "\u2212") + c[2] + "%</span>" + c[3] : e;
        return '<div class="gk-c"><span>' + l + '</span><strong data-clch-n="1">' + v + "</strong><em>" + em + "</em></div>";
      });
      const rowsRe = /(<div class="gk-bars"><p class="gk-h">[^<]*<\/p>)((?:<div class="gk-row"><span class="gk-l">[^<]*<\/span><span class="gk-t"><i style="width:\d+(?:\.\d+)?%"><\/i><\/span><b>[^<]*<\/b><\/div>)+)/;
      const rm = rowsRe.exec(out);
      if (rm) {
        let max = 0;
        rm[2].replace(/<i style="width:100%"><\/i><\/span><b>\u00a3([\d,]+)<\/b>/g, function (m, v) { max = Math.max(max, Number(v.replace(/,/g, ""))); return m; });
        const typ = /<span>Typical sold price<\/span><strong[^>]*>\u00a3([\d,]+)<\/strong>/.exec(out);
        let ref = "";
        if (typ && max) {
          const t = Number(typ[1].replace(/,/g, "")), k = t / max;
          if (k > 0.04 && k < 0.97) ref = '<span class="clch-gk-ref' + (k > 0.6 ? " clch-r" : "") + '" style="--k:' + k.toFixed(4) + '" aria-hidden="true"><span>All homes \u00a3' + typ[1] + "</span></span>";
        }
        const rows = rm[2].replace(/<span class="gk-t"><i style="width:/g, '<span class="gk-t"><i class="clch-g" style="width:');
        out = out.replace(rm[0], () => rm[1] + '<div class="clch-gkr">' + ref + rows + "</div>");
      }
      return '<!--gk--><div class="gk-wrap"><section class="gk clch-gk clch-anim">' + out + "</section></div><!--/gk-->";
    } catch (e) { return all; }
  });
}
// Homepage Friday update email: the three numbers count up. The small "enquiries this week" chart under them uses made-up
// day figures (Tue 2, Wed 1, Thu 0, Fri 2, adding up to the example email's 5 enquiries), so it is OFF until the owner
// says yes to showing invented example figures: set CL_CH_MAIL_DAYS to true to show it.
const CL_CH_MAIL_DAYS = false;
function clChMail(html) {
  const a = '<div class="en-mail" aria-label="Example Friday update email">';
  const re = /<ul class="en-mail-stats"><li><b>(\d+)<\/b><span>viewings booked<\/span><\/li><li><b>(\d+)<\/b><span>enquiries<\/span><\/li><li><b>(\d+)<\/b><span>saves<\/span><\/li><\/ul>/;
  if (html.split(a).length !== 2 || html.indexOf("clch-em") !== -1 || html.indexOf('class="en-mail clch-anim"') !== -1) return html;
  const m = re.exec(html);
  if (!m || (CL_CH_MAIL_DAYS && m[2] !== "5")) return html;
  const days = [["Tue", 2], ["Wed", 1], ["Thu", 0], ["Fri", 2]];
  const cols = days.map((d) => "<span><b>" + d[1] + "</b><i" + (d[1] ? ' style="height:' + d[1] * 22 + 'px"' : ' class="clch-z"') + "></i>" + d[0] + "</span>").join("");
  const chart = !CL_CH_MAIL_DAYS ? "" : '<div class="clch-em" role="img" aria-label="Example: enquiries by day this week, Tuesday 2, Wednesday 1, Thursday 0, Friday 2"><p class="clch-em-h">Enquiries this week</p><div class="clch-em-cols">' + cols + "</div></div>";
  const stats = '<ul class="en-mail-stats"><li><b data-clch-n="1">' + m[1] + '</b><span>viewings booked</span></li><li><b data-clch-n="1">' + m[2] + '</b><span>enquiries</span></li><li><b data-clch-n="1">' + m[3] + "</b><span>saves</span></li></ul>";
  return html.replace(a, '<div class="en-mail clch-anim" aria-label="Example Friday update email">').replace(m[0], () => stats + chart);
}
// /which-route: the quiz script calls the lean meter after it draws the result.
function clChRoute(html) {
  // the result is drawn in one place, or two once page-lift adds the commercial and land questions (same ans, Q, kind)
  const a = "box.innerHTML=h;el('eq-again')", n = html.split(a).length - 1;
  if (n < 1 || n > 2 || html.indexOf("window.clChRoute") !== -1) return html;
  return html.split(a).join("box.innerHTML=h;try{window.clChRoute&&window.clChRoute(box,ans,Q,kind)}catch(x){}el('eq-again')");
}
// /price-guide has the price guide script in the page itself: after it draws a result, hand the data to window.clChPg.
function clChPgInline(html) {
  const a = "r.innerHTML=h;r.hidden=false;";
  if (html.indexOf("window.__eg=1;") === -1 || html.split(a).length !== 2 || html.indexOf("clChPg") !== -1) return html;
  return html.replace(a, () => a + "try{window.clChPg?window.clChPg(r,d):(window.__clChPgQ=[r,d])}catch(x){}");
}
// Pages built from a JSON template (the "bundler" pages, e.g. /fees) swap in a new document after load, so the style and
// script also go into the template copy, before its </body> ("</" written as "<\u002F", as the site's template does).
function clChTpl(html, add) {
  const open = '<script type="__bundler/template">';
  const t0 = html.indexOf(open);
  if (t0 === -1) return html;
  const t1 = html.indexOf("</script>", t0);
  if (t1 === -1) return html;
  const tpl = html.slice(t0, t1);
  const b = tpl.lastIndexOf("<\\u002Fbody>");
  if (b === -1 || tpl.indexOf("cl-ch-css") !== -1) return html;
  const enc = JSON.stringify(add).slice(1, -1).split("</").join("<\\u002F");
  return html.slice(0, t0) + tpl.slice(0, b) + enc + tpl.slice(b) + html.slice(t1);
}
CL_PARTS.push(function clChRun(path, html) {
  try {
    if (typeof html !== "string" || html.indexOf('id="cl-ch-css"') !== -1) return html;
    let out = html;
    const calc = html.indexOf('<section class="gc" id="gc" data-k="') !== -1 || /<section class="cx[ "]/.test(html);
    const home = path === "/";
    const fees = path === "/fees" || html.indexOf('id="fee-comparison"') !== -1 || html.indexOf('id=\\"fee-comparison\\"') !== -1;
    const gk = html.indexOf("<!--gk-->") !== -1;
    const pg = html.indexOf('data-eg="pg"') !== -1;
    const route = html.indexOf('id="eq-body"') !== -1;
    const town = /<script[^>]+src="\/_en\/town\./.test(html);
    if (!(calc || home || fees || gk || pg || route || town)) return html;
    if (gk) out = clChGk(out);
    if (home) out = clChMail(out);
    if (route) out = clChRoute(out);
    if (pg) out = clChPgInline(out);
    const h = out.indexOf("</head>"), b = out.lastIndexOf("</body>");
    if (h === -1 || b === -1 || b < h) return html;
    const css = '<link rel="stylesheet" id="cl-ch-css" href="/_cl/charts.css?v=' + CL_CH_V + '">';
    const js = '<script src="/_cl/charts.js?v=' + CL_CH_V + '" defer></script>';
    out = out.slice(0, b) + js + out.slice(b);
    out = out.slice(0, h) + css + out.slice(h);
    return clChTpl(out, css + js);
  } catch (e) { return html; }
});
// ---- part: content.js ----
// Chart lift part "content" (23 Dec 2026). The owner asked for fewer "pages full of text". This part breaks up the most
// text-heavy main-site content pages with charts, figure cards and timelines built from real HTML text (no images), using
// each page's own figures or our published fees. All the page's words stay. Pages: /faq, /glossary, /our-promise,
// /landlords-and-investors, /developers-and-land, /commercial and 19 guides (see CL_CO_PAGES at the end).
// Contract: string work only, idempotent (a page that already has data-clco is returned as it is), never throws.
// Motion: bars grow / numbers count up once when scrolled into view (IntersectionObserver); none with reduced motion; the
// HTML already shows the final values, so a page without JS shows complete charts. Hover or tap a mark for its value.
// The CSS and the small script are served once, as /_cl/content.css and /_cl/content.js (cached), not inline.
// DEPLOY ORDER: some figures use wording that the Facts fix file facts-fix/src/more/r3-guides.js corrects (buyer fees
// £3,200, the Solihull 1.5% agent, the seller guide's 3% column, the deposit paid by 12 noon the next working day, the
// reserve up to 10% above the guide). Each of those figures checks the page first and is left out while the page still
// shows the old wording, so CL can go live before or after r3-guides.js without a chart and its page disagreeing.

function clCoGbp(n) { return "\u00a3" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
function clCoEsc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function clCoStrip(s) { return String(s).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(); }

// Stamp Duty Land Tax, England, residential, rates from 1 April 2025 (checked on GOV.UK 23 Dec 2026).
// type: "ftb" first-time buyer, "move" one home, "add" additional home (5% surcharge from £40,000).
function clCoSdlt(p, type) {
  if (type === "ftb" && p <= 500000) return Math.floor(Math.max(0, p - 300000) * 0.05);
  const bands = [[125000, 0], [250000, 0.02], [925000, 0.05], [1500000, 0.1], [Infinity, 0.12]];
  let t = 0, lo = 0;
  for (const [hi, r] of bands) { if (p > lo) t += (Math.min(p, hi) - lo) * r; lo = hi; }
  if (type === "add" && p >= 40000) t += p * 0.05;
  return Math.floor(t);
}

// ---------- building blocks ----------
// A figure panel. body is HTML; note is a plain-text sentence with the numbers (real text for readers and search engines).
function clCoFig(name, kicker, title, sub, body, note, cls) {
  return '<div class="clco clco-anim' + (cls ? " " + cls : "") + '" data-clco="' + name + '">' +
    (kicker ? '<div class="clco-k">' + kicker + "</div>" : "") +
    (title ? '<div class="clco-h" role="heading" aria-level="3">' + title + "</div>" : "") +
    (sub ? '<div class="clco-sub">' + sub + "</div>" : "") + body +
    (note ? '<div class="clco-note">' + note + "</div>" : "") + "</div>";
}
function clCoLegend(items) {
  return '<div class="clco-leg">' + items.map(function (it) { return '<span><i class="clco-sw' + (it[2] ? " " + it[2] : "") + '" style="background:' + it[0] + '"></i>' + it[1] + "</span>"; }).join("") + "</div>";
}
// Horizontal bars, label above each bar. rows: {l, v, t (value text), us, c (colour), save (pill text), sub}
function clCoBars(rows, aria, max) {
  if (!max) max = Math.max.apply(null, rows.map(function (r) { return r.v; })) || 1;
  let h = '<div class="clco-bars" role="img" aria-label="' + clCoEsc(aria) + '">';
  rows.forEach(function (r, i) {
    const f = Math.max(0, Math.min(1, r.v / max));
    h += '<div class="clco-row' + (r.us ? " clco-us" : "") + '" style="--i:' + i + '"><div class="clco-lab">' + r.l + (r.sub ? " <span>" + r.sub + "</span>" : "") +
      (r.save ? ' <em class="clco-save">' + r.save + "</em>" : "") + '</div><div class="clco-trk"><span class="clco-bar" style="--f:' + f.toFixed(4) +
      ";background:" + (r.c || (r.us ? "#2F6FA0" : "#B8C2CC")) + '"></span><b class="clco-val">' + (r.t || clCoGbp(r.v)) + "</b></div></div>";
  });
  return h + "</div>";
}
// Grouped bars: groups [{g: group label, gs: short group label, rows: [{l, v, c}]}]. On a computer each group is a
// heading and one bar per row (label left of the bar). On a phone each group is one compact row: the short label, then
// the rows side by side as value + mini bar, under a header row with the series names (cols = [[colour, name]]).
function clCoGroups(groups, aria, max, cols) {
  let h = '<div class="clco-bars clco-grp" role="img" aria-label="' + clCoEsc(aria) + '">', i = 0;
  if (cols) h += '<div class="clco-gcols"><span></span>' + cols.map(function (c) { return '<span><i class="clco-sw" style="background:' + c[0] + '"></i>' + c[1] + "</span>"; }).join("") + "</div>";
  groups.forEach(function (g) {
    h += '<div class="clco-gset">';
    if (g.g) h += '<div class="clco-gh">' + (g.gs ? '<span class="clco-gx">' + g.g.replace(g.gs, "") + "</span>" + g.gs : g.g) + "</div>";
    g.rows.forEach(function (r) {
      const f = Math.max(0, Math.min(1, r.v / max));
      h += '<div class="clco-grow2" style="--i:' + (i++) + '"><span class="clco-gl">' + r.l + '</span><span class="clco-trk"><span class="clco-bar" style="--f:' + f.toFixed(4) +
        ";background:" + r.c + '"></span><b class="clco-val">' + (r.t || clCoGbp(r.v)) + "</b></span></div>";
    });
    h += "</div>";
  });
  return h + "</div>";
}
// Waterfall (horizontal): steps [{l, v, k: "total"|"minus"|"result", c}] on a scale from 0 to max.
function clCoFall(steps, aria, max) {
  let run = 0, h = '<div class="clco-bars clco-fall" role="img" aria-label="' + clCoEsc(aria) + '">';
  steps.forEach(function (s, i) {
    let x0, x1;
    if (s.k === "total") { run = s.v; x0 = 0; x1 = s.v; }
    else if (s.k === "minus") { x0 = run - s.v; x1 = run; run -= s.v; }
    else { x0 = 0; x1 = s.v; run = s.v; }
    const c = s.c || (s.k === "minus" ? "#C47A2A" : "#2F6FA0");
    h += '<div class="clco-row clco-' + s.k + '" style="--i:' + i + '"><div class="clco-lab">' + s.l + '</div><div class="clco-trk"><span class="clco-bar" style="--x:' + (x0 / max).toFixed(4) +
      ";--f:" + Math.max((x1 - x0) / max, 0.004).toFixed(4) + ";background:" + c + '"></span><b class="clco-val">' + (s.k === "minus" ? "\u2212" : "") + clCoGbp(s.v) + "</b></div></div>";
  });
  return h + "</div>";
}
// Big figure tiles: [{n: shown text, num, pre, suf, dec, l: label, s: small text}]
function clCoTiles(tiles, cls) {
  return '<div class="clco-tiles' + (cls ? " " + cls : "") + '">' + tiles.map(function (t) {
    const cnt = t.num != null ? ' class="clco-cnt" data-n="' + t.num + '" data-p="' + (t.pre || "") + '" data-s="' + (t.suf || "") + '"' + (t.dec ? ' data-d="' + t.dec + '"' : "") : "";
    return '<div class="clco-tile"><b' + cnt + ">" + t.n + '</b><span class="clco-tl">' + t.l + "</span>" + (t.s ? '<span class="clco-ts">' + t.s + "</span>" : "") + "</div>";
  }).join("") + "</div>";
}

// ---------- shared: three routes on one weeks axis ----------
// om = [from, to] weeks for open-market completion, omText = how the page words it.
function clCoRoutes(om, omText) {
  const W = 20, pc = function (w) { return (w / W * 100).toFixed(2) + "%"; };
  const seg = function (a, b, cls, i) { return '<span class="clco-seg ' + cls + '" style="left:' + pc(a) + ";width:" + pc(b - a) + ";--i:" + i + '"></span>'; };
  const mk = function (w, cls, t) { return '<span class="clco-mk ' + cls + '" style="left:' + pc(w) + '" data-tip="' + clCoEsc(t) + '"></span>'; };
  // copper dot under the track: when the buyer pays fees or a deposit
  const pay = function (w, t) { return '<span class="clco-pay" style="left:' + pc(w) + '" data-tip="' + clCoEsc(t) + '"></span>'; };
  let ticks = "";
  for (let w = 0; w <= W; w += 4) ticks += '<span style="left:' + pc(w) + '">' + (w === 0 ? '<i class="clco-wk">Week </i>0' : w) + "</span>";
  // only the track is the picture (role=img with its own summary); the sentence under it stays plain text
  const row = function (name, what, aria, track, text) {
    return '<div class="clco-rt"><div class="clco-rth"><b>' + name + "</b><span>" + what + '</span></div><div class="clco-rtt" role="img" aria-label="' + clCoEsc(aria) + '" data-tipbox>' + track + '</div><div class="clco-rtx">' + text + "</div></div>";
  };
  const body = '<div class="clco-routes"><div class="clco-rtaxis" aria-hidden="true">' + ticks + "</div>" +
    row("Open market", "Our estate agency", "Open market timeline: either side can pull out until exchange; completion " + omText + " after the offer.",
      seg(0, om[0], "clco-free", 0) + seg(om[0], om[1], "clco-range", 1),
      "Offer accepted at week 0. Either side can pull out until exchange, usually one to four weeks before completion, when the buyer pays the deposit. Completion " + omText + " after the offer.") +
    row("Traditional auction", "Timed online bidding", "Traditional auction timeline: exchange when bidding ends, when the buyer pays a holding deposit and the fees; the rest of the 10% deposit by 12 noon the next working day; completion about 28 days later.",
      mk(0, "clco-ex", "Exchange when bidding ends") + seg(0, 4, "clco-bound", 2) + mk(4, "clco-done", "Completion, about 28 days later") +
      pay(0, "When the lot ends: a holding deposit, the \u00a32,400 buyer fee and the \u00a3235 admin fee. The rest of the 10% deposit by 12 noon the next working day."),
      "Exchange when bidding ends, so both sides are bound at once. A holding deposit, the \u00a32,400 buyer fee and the \u00a3235 admin fee are paid when the lot ends, and the rest of the 10% deposit by 12 noon the next working day. Completion about 28 days later.") +
    row("Conditional auction", "Timed online bidding", "Conditional auction timeline: reserved when bidding ends, when the buyer pays the reservation fee and the admin fee; exchange within 28 days, with the 10% deposit; completion about 8 weeks from the auction.",
      seg(0, 4, "clco-free", 3) + mk(4, "clco-ex", "Exchange, within 28 days") + seg(4, 8, "clco-bound", 4) + mk(8, "clco-done", "Completion, about 8 weeks from the auction") +
      pay(0, "When the lot ends: the 3.6% reservation fee (minimum \u00a36,000) and the \u00a3235 admin fee.") + pay(4, "At exchange: the 10% deposit."),
      "Reserved when bidding ends: the 3.6% reservation fee (minimum \u00a36,000) and the \u00a3235 admin fee are paid. Exchange within 28 days, with the 10% deposit. Completion about 8 weeks from the auction.") +
    "</div>";
  return clCoFig("routes", "Timeline", "How long each route takes, and when you are committed",
    "Weeks from the offer being accepted, or from the end of bidding.",
    clCoLegend([["#D6E3EF", "Either side can still pull out"], ["#2F6FA0", "Legally bound"], ["#D6E3EF", "Usually completes in this range", "clco-hatch"], ["#1E2328", "Exchange", "clco-swd"], ["#fff", "Completion", "clco-swc"], ["#C47A2A", "Buyer pays fees or a deposit", "clco-swpay"]]) + body, "");
}
// Pages whose own text still says the whole 10% deposit is paid on the day (before the r3-guides.js fix) get no timeline,
// because the timeline says a holding deposit, then the rest by 12 noon the next working day.
const CL_CO_OLD_DEPOSIT = /(?:10% deposit|the deposit)[^.<]{0,90}(?:on the day|straight away)/i;
function clCoRoutesPage(marker, om, omText, before) {
  return function (h) {
    if (CL_CO_OLD_DEPOSIT.test(h)) return h;
    const k = h.indexOf(marker);
    if (k < 0) return h;
    let at = k;
    if (before) { at = h.indexOf(before, k); if (at < 0) return h; }
    return h.slice(0, at) + clCoRoutes(om, omText) + h.slice(at);
  };
}

// ---------- pages ----------
function clCoInsBefore(html, marker, ins) { const k = html.indexOf(marker); return k < 0 ? html : html.slice(0, k) + ins + html.slice(k); }
// insert after the first closing tag `close` that follows `marker`
function clCoInsAfterNext(html, marker, close, ins) {
  const k = html.indexOf(marker); if (k < 0) return html;
  const j = html.indexOf(close, k); if (j < 0) return html;
  return html.slice(0, j + close.length) + ins + html.slice(j + close.length);
}

function clCoFaq(html) {
  const k0 = html.indexOf('<div class="bj-body">'), k1 = html.indexOf("<!--gr-->", k0);
  if (k0 < 0 || k1 < 0) return html;
  let body = html.slice(k0, k1), n = 0;
  const ids = {};
  body = body.replace(/<div class="bj-q"><h3>([\s\S]*?)<\/h3>([\s\S]*?)<\/div>(?=\s*(?:<div class="bj-q">|<h2 |<\/div>))/g, function (all, q, a) {
    if (/<div[\s>]/.test(a)) return all;
    n++;
    let id = "faq-" + clCoStrip(q).toLowerCase().replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
    while (ids[id]) id += "-2";
    ids[id] = 1;
    let extra = "";
    if (/How long will it take to sell\?/.test(q)) {
      extra = '<div class="clco-steps" role="list" aria-label="From valuation to completion">' +
        [["1", "Valuation", "In writing within 72 hours of our visit"], ["2", "Marketing", "Photos, floor plan and the major portals"], ["3", "Offer accepted", "We check the buyer first"], ["4", "Completion", "Allow three to four months from the offer"]]
          .map(function (s) { return '<div class="clco-step" role="listitem"><i>' + s[0] + "</i><b>" + s[1] + "</b><span>" + s[2] + "</span></div>"; }).join("") + "</div>";
    }
    return '<details class="bj-q clco-q" id="' + id + '"><summary><h3>' + q + '</h3></summary><div class="clco-qa">' + a + extra + "</div></details>";
  });
  if (n < 10) return html;
  // group each h2 and its questions into a section, for the topic filter
  const secs = [];
  body = body.replace(/<h2 id="([a-z0-9-]+)">([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2 id="|<\/div>\s*$)/g, function (all, id, t, rest) {
    const c = (rest.match(/<details class="bj-q/g) || []).length;
    if (!c) return all;
    secs.push([id, clCoStrip(t), c]);
    return '<section class="clco-fsec" data-s="' + id + '"><h2 id="' + id + '">' + t + "</h2>" + rest + "</section>";
  });
  const chips = '<a href="#faq-top" data-f="all" aria-current="true">All <span>' + n + "</span></a>" + secs.map(function (s) { return '<a href="#' + s[0] + '" data-f="' + s[0] + '">' + s[1] + " <span>" + s[2] + "</span></a>"; }).join("");
  // the chips are plain jump links without JS; the search box and the open-all button need the script, so they start
  // hidden and the script shows them
  const bar = '<div class="clco-faqbar" id="faq-top"><nav class="clco-fchips" aria-label="Show questions by topic">' + chips + "</nav>" +
    '<div class="clco-ftools" hidden><label class="clco-fsearch"><span>Search the questions</span><input type="search" autocomplete="off" placeholder="For example: fee, auction, viewing"></label>' +
    '<button type="button" class="clco-fall-btn" aria-pressed="false">Open all answers</button></div>' +
    '<div class="clco-none" hidden>No question matches that. Call <a href="tel:+441218150208">0121 815 0208</a> or use the green WhatsApp us button.</div></div>';
  const glance = clCoFig("faq-glance", "Fees at a glance", "Every fee, in one place", "All figures include VAT.",
    clCoTiles([
      { n: "1.2%", num: 1.2, dec: 1, suf: "%", l: "Estate agency fee", s: "\u00a32,400 on a \u00a3200,000 sale, paid on completion." },
      { n: "12 weeks", num: 12, suf: " weeks", l: "Sole agency agreement", s: "Then two weeks\u2019 notice. \u00a3360 withdrawal fee within the 12 weeks." },
      { n: "\u00a3350", num: 350, pre: "\u00a3", l: "Auction entry fee", s: "Then 1.5% (minimum \u00a32,100) at a traditional auction, or nothing more at a conditional one." },
      { n: "\u00a32,400", num: 2400, pre: "\u00a3", l: "Auction buyer fee", s: "Traditional lots. Conditional lots: a 3.6% reservation fee (minimum \u00a36,000). Plus a \u00a3235 admin fee." },
      { n: "2.4%", num: 2.4, dec: 1, suf: "%", l: "Commercial sales", s: "Minimum \u00a36,000, paid on completion." },
      { n: "\u00a360", num: 60, pre: "\u00a3", l: "Buyer ID checks", s: "Per purchase, on our open-market sales." }
    ], "clco-t3"),
    "Estate agency 1.2% (\u00a32,400 on \u00a3200,000). Auction sellers: \u00a3350 entry fee, then 1.5% with a \u00a32,100 minimum (traditional) or nothing more (conditional). Auction buyers: \u00a32,400 (traditional) or 3.6%, minimum \u00a36,000 (conditional), plus \u00a3235. Commercial 2.4%, minimum \u00a36,000. Buyer ID checks \u00a360.");
  body = body.replace('<div class="bj-body">', function () { return '<div class="bj-body clco-faq">' + bar + glance; });
  let out = html.slice(0, k0) + body + html.slice(k1);
  // the count in the meta line follows the questions on the page
  out = out.replace(/<span><b>\d+ questions<\/b><\/span>/, function () { return "<span><b>" + n + " questions</b></span>"; });
  // the old jump links are now the topic chips
  out = out.replace(/<nav class="bj-jump" aria-label="Sections on this page">[\s\S]*?<\/nav>/, "");
  return out;
}

function clCoGlossary(html) {
  const nav = html.match(/<nav class="bj-jump bj-az" aria-label="Jump to a letter">([\s\S]*?)<\/nav>/);
  if (!nav) return html;
  const have = {};
  nav[1].replace(/href="#gl-([a-z])"/g, function (a, l) { have[l] = 1; return a; });
  let az = "";
  "abcdefghijklmnopqrstuvwxyz".split("").forEach(function (l) {
    az += have[l] ? '<a href="#gl-' + l + '">' + l.toUpperCase() + "</a>" : '<span aria-hidden="true">' + l.toUpperCase() + "</span>";
  });
  const terms = (html.match(/<div id="[a-z0-9-]+"><dt>/g) || []).length;
  const j = [["valuation", "Valuation"], ["sold-stc", "Sold STC"], ["memorandum-of-sale", "Memorandum of sale"], ["searches", "Searches"], ["exchange-of-contracts", "Exchange of contracts"], ["completion", "Completion"]]
    .filter(function (t) { return html.indexOf('<div id="' + t[0] + '"><dt>') > -1; });
  // a real list of links, so each step is announced as a link in a list of six
  const journey = j.length < 4 ? "" : clCoFig("gloss-journey", "The words in order", "A sale, start to finish",
    "Tap a step to read what it means.",
    '<ol class="clco-journey">' + j.map(function (t, i) { return '<li><a href="#' + t[0] + '"><i aria-hidden="true">' + (i + 1) + "</i><b>" + t[1] + "</b></a></li>"; }).join("") + "</ol>", "");
  const bar = '<div class="clco-gbar"><nav class="bj-jump bj-az clco-az" aria-label="Jump to a letter">' + az + "</nav>" +
    '<div class="clco-gtools" hidden><label class="clco-fsearch"><span>Find a term</span><input type="search" autocomplete="off" placeholder="For example: lease, auction, tax"></label></div><div class="clco-gcount" aria-live="polite">' + terms + " terms</div>" +
    '<div class="clco-none" hidden>No term matches that. Call <a href="tel:+441218150208">0121 815 0208</a> or use the green WhatsApp us button and we will explain it.</div></div>';
  let out = html.replace(nav[0], function () { return journey + bar; });
  out = out.replace('<div class="bj-body">', '<div class="bj-body clco-gloss">');
  return out;
}

function clCoPromise(html) {
  const a = html.indexOf('<h2 id="p1">'), b = html.indexOf('<h2 id="p2">');
  if (a < 0 || b < a) return html;
  let part = html.slice(a, b), n = 0;
  const groups = [];
  part = part.replace(/<h3>([^<]+)<\/h3>(\s*)<ol class="bj-pl"([^>]*)>([\s\S]*?)<\/ol>/g, function (all, g, sp, attrs, lis) {
    const items = [];
    lis = lis.replace(/<li><b>([\s\S]*?)<\/b>/g, function (x, t) { n++; items.push([n, clCoStrip(t)]); return '<li id="promise-' + n + '"><b>' + t + "</b>"; });
    groups.push([clCoStrip(g), items]);
    return "<h3>" + g + "</h3>" + sp + '<ol class="bj-pl"' + attrs + ">" + lis + "</ol>";
  });
  if (groups.length < 3 || n < 8) return html;
  const icons = [
    '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 13l2 2 4-4"/>',
    '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>'];
  const viz = clCoFig("promise-map", "At a glance", '<b class="clco-cnt" data-n="' + n + '">' + n + "</b> commitments, from valuation to completion",
    "Tap one to read it in full.",
    '<div class="clco-pmap">' + groups.map(function (g, i) {
      const r = g[1].length ? g[1][0][0] + (g[1].length > 1 ? "\u2013" + g[1][g[1].length - 1][0] : "") : "";
      return '<div class="clco-pg" style="--i:' + i + '"><div class="clco-pgh"><svg viewBox="0 0 24 24" aria-hidden="true">' + (icons[i] || icons[0]) + "</svg><span>" + r + "</span></div><b>" + g[0] + "</b>" +
        g[1].map(function (it) { return '<a href="#promise-' + it[0] + '"><i>' + it[0] + "</i>" + it[1] + "</a>"; }).join("") + "</div>";
    }).join("") + "</div>", "");
  part = part.replace(/^(<h2 id="p1">[\s\S]*?<\/h2>)/, function (m) { return m + viz; });
  return html.slice(0, a) + part + html.slice(b);
}

function clCoSellerFees(html) {
  const ex = clCoFig("sfees-ex", "Worked example", "What it costs to sell a \u00a3250,000 lot", "Including VAT. The typical figure is 3% commission, a \u00a3300 entry fee and \u00a3150 of extras, as in the table above.",
    clCoBars([
      { l: "Typical auction house", v: 7950 },
      { l: "Assured Estates, traditional auction", sub: "\u00a3350 entry fee + 1.5%", v: 4100, us: 1, save: "\u2193 \u00a33,850 less" },
      { l: "Assured Estates, conditional auction", sub: "\u00a3350 entry fee only", v: 350, us: 1, save: "\u2193 \u00a37,600 less" }
    ], "Cost to sell a 250,000 pound lot: typical auction house 7,950 pounds, Assured Estates traditional 4,100 pounds, conditional 350 pounds.") +
    '<div class="clco-sub2">And on a \u00a3120,000 lot, where our \u00a32,100 minimum applies</div>' +
    clCoBars([
      { l: "Typical auction house", v: 4050 },
      { l: "Assured Estates, traditional auction", v: 2450, us: 1, save: "\u2193 \u00a31,600 less" }
    ], "Cost to sell a 120,000 pound lot: typical auction house 4,050 pounds, Assured Estates 2,450 pounds.", 7950),
    "On a \u00a3250,000 sale: \u00a34,100 with us at a traditional auction and \u00a3350 at a conditional auction, against \u00a37,950 at a typical auction house. On a \u00a3120,000 lot: \u00a32,450 with us against \u00a34,050.");
  // fee against price, £100k to £500k. The typical auction house is a band, from the page's own fee table: 1.8% to 3%
  // commission (minimum often £3,000 to £3,600), plus the £300 entry fee and £150 of extras of its worked example.
  const ourFee = function (p) { return Math.max(0.015 * p, 2100) + 350; };
  const typLo = function (p) { return Math.max(0.018 * p, 3000) + 450; }, typHi = function (p) { return Math.max(0.03 * p, 3600) + 450; };
  const xs = [];
  for (let p = 100000; p <= 500000; p += 10000) xs.push(p);
  const Y = 16000, X0 = 100000, X1 = 500000;
  const px = function (p) { return ((p - X0) / (X1 - X0) * 100).toFixed(2); };
  const pt = function (p, v) { return px(p) + "," + (100 - v / Y * 100).toFixed(2); };
  const poly = function (fn, c, w) { return '<polyline points="' + xs.map(function (p) { return pt(p, fn(p)); }).join(" ") + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 2) + '" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>'; };
  const band = '<polygon points="' + xs.map(function (p) { return pt(p, typHi(p)); }).concat(xs.slice().reverse().map(function (p) { return pt(p, typLo(p)); })).join(" ") + '" fill="#B8C2CC" fill-opacity="0.38" stroke="none"/>';
  let grid = "", ylab = "", xlab = "", hov = "";
  [0, 4000, 8000, 12000, 16000].forEach(function (v) { grid += '<line x1="0" x2="100" y1="' + (100 - v / Y * 100) + '" y2="' + (100 - v / Y * 100) + '" stroke="#E4E7EA" stroke-width="1" vector-effect="non-scaling-stroke"/>'; ylab += '<span style="bottom:' + (v / Y * 100) + '%">' + (v ? "\u00a3" + v / 1000 + "k" : "\u00a30") + "</span>"; });
  [100000, 200000, 300000, 400000, 500000].forEach(function (p) { xlab += '<span style="left:' + px(p) + '%">\u00a3' + p / 1000 + "k</span>"; });
  // hover/tap points every £50,000: the three fees at that price
  for (let p = 100000; p <= 500000; p += 50000) hov += '<span class="clco-hx" style="left:' + px(p) + '%" data-tip="' + clCoEsc("On a " + clCoGbp(p) + " sale: typical " + clCoGbp(typLo(p)) + " to " + clCoGbp(typHi(p)) + "; us " + clCoGbp(ourFee(p)) + " traditional, \u00a3350 conditional") + '"></span>';
  const xm = (140000 - X0) / (X1 - X0) * 100;
  const dot = function (p, v, c, t, cls) { return '<span class="clco-dot" style="left:' + px(p) + "%;bottom:" + (v / Y * 100) + "%;background:" + c + '"></span><span class="clco-end' + (cls ? " " + cls : "") + '" style="bottom:' + (v / Y * 100) + '%">' + t + "</span>"; };
  const line = clCoFig("sfees-line", "Fee against sale price", "The higher the price, the more you keep",
    "What a seller pays at sale prices from \u00a3100,000 to \u00a3500,000, including VAT. Hover or tap the chart for the figures.",
    clCoLegend([["#B8C2CC", "Typical auction house: 1.8% to 3% (minimum often \u00a33,000 to \u00a33,600), plus \u00a3450 of fees", "clco-swband"], ["#2F6FA0", "Us, traditional: \u00a3350 + 1.5% (minimum \u00a32,100)"], ["#1E9C86", "Us, conditional: \u00a3350"]]) +
    '<div class="clco-line" role="img" aria-label="Line chart of the seller fee against sale price. At 500,000 pounds: typical 9,450 to 15,450 pounds, ours 7,850 pounds traditional, 350 pounds conditional. At 100,000 pounds: typical 3,450 to 4,050 pounds, ours 2,450 pounds. Our 2,100 pound minimum applies below 140,000 pounds.">' +
    '<div class="clco-ly">' + ylab + '</div><div class="clco-lp" data-tipbox><div class="clco-clip"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + grid + band +
    '<line x1="' + xm + '" x2="' + xm + '" y1="0" y2="100" stroke="#56606A" stroke-width="1.5" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>' +
    poly(typHi, "#B8C2CC") + poly(typLo, "#B8C2CC") + poly(ourFee, "#2F6FA0") + poly(function () { return 350; }, "#1E9C86") + "</svg></div>" +
    dot(500000, typHi(500000), "#B8C2CC", clCoGbp(typHi(500000))) + dot(500000, typLo(500000), "#B8C2CC", clCoGbp(typLo(500000)), "clco-end-up") + dot(500000, ourFee(500000), "#2F6FA0", clCoGbp(ourFee(500000)), "clco-end-dn") + dot(500000, 350, "#1E9C86", "\u00a3350") +
    hov + '<span class="clco-ref" style="left:' + xm + '%">Our minimum applies below \u00a3140,000</span></div><div class="clco-lx">' + xlab + "</div></div>",
    "At \u00a3500,000 a typical auction house charges about " + clCoGbp(typLo(500000)) + " to " + clCoGbp(typHi(500000)) + " and we charge " + clCoGbp(ourFee(500000)) + " (traditional) or \u00a3350 (conditional). At \u00a3250,000: " + clCoGbp(typLo(250000)) + " to " + clCoGbp(typHi(250000)) + ", against " + clCoGbp(ourFee(250000)) +
    " with us. At \u00a3100,000: " + clCoGbp(typLo(100000)) + " to " + clCoGbp(typHi(100000)) + ", against " + clCoGbp(ourFee(100000)) + " with us, because our \u00a32,100 minimum applies to sales below \u00a3140,000. The typical range is from the fee table above. Every figure includes VAT.");
  // the worked-example chart uses the 3% column; while the page still heads that column "at 2.5%" (before the
  // r3-guides.js fix) it is left out
  const exOk = html.indexOf("Typical auction house at 2.5%") < 0;
  return clCoInsBefore(html, '<h2 id="s3">', (exOk ? ex : "") + line);
}

function clCoSolihull(html) {
  const r = clCoFig("sol-range", "Agent by agent", "What each way of selling costs on a \u00a3350,000 home", "From the table above, including VAT. The hatched part of each bar is the range.",
    '<div class="clco-bars clco-wide" role="img" aria-label="Fees on a 350,000 pound sale: Assured Estates 4,200 pounds; typical Solihull high-street agent 4,200 to 6,300 pounds; multi-agency 8,400 to 12,600 pounds; fixed-fee online agent 900 to 1,500 pounds upfront.">' +
    [["Assured Estates, 1.2%", 4200, 4200, 1, "\u00a34,200", "paid on completion"], ["Typical high-street agent, 1.2%\u20131.8%", 4200, 6300, 0, "\u00a34,200\u2013\u00a36,300", ""],
      ["Multi-agency, 2.4%\u20133.6%", 8400, 12600, 0, "\u00a38,400\u2013\u00a312,600", ""], ["Fixed-fee online agent", 900, 1500, 0, "\u00a3900\u2013\u00a31,500", "upfront, paid whether or not you sell"]]
      .map(function (x, i) {
        return '<div class="clco-row' + (x[3] ? " clco-us" : "") + '" style="--i:' + i + '"><div class="clco-lab">' + x[0] + (x[5] ? " <span>" + x[5] + "</span>" : "") + '</div><div class="clco-trk"><span class="clco-bar clco-rng" style="--f:' + (x[2] / 12600).toFixed(4) +
          ";--a:" + (x[1] / x[2] * 100).toFixed(1) + "%;--c:" + (x[3] ? "#2F6FA0" : "#B8C2CC") + '"></span><b class="clco-val">' + x[4] + "</b></div></div>";
      }).join("") + "</div>",
    "On a \u00a3350,000 home: \u00a34,200 with us; \u00a34,200 to \u00a36,300 with a typical Solihull high-street agent; \u00a38,400 to \u00a312,600 with multi-agency; \u00a3900 to \u00a31,500 upfront with a fixed-fee online agent.");
  const ex = clCoFig("sol-ex", "Worked example", "A \u00a3350,000 Shirley semi: if it sells, and if it does not", "Including VAT.",
    '<div class="clco-two"><div><div class="clco-sub2">If it sells</div>' +
    clCoBars([{ l: "Typical agent at 1.5%", v: 5250 }, { l: "Assured Estates, 1.2%", v: 4200, us: 1, save: "\u2193 \u00a31,050 less" }, { l: "Online agent, upfront", v: 1200, t: "about \u00a31,200" }], "If it sells: typical agent 5,250 pounds, Assured Estates 4,200 pounds, online agent about 1,200 pounds.", 5250) +
    '</div><div><div class="clco-sub2">If it does not sell</div>' +
    clCoBars([{ l: "Assured Estates", v: 0, us: 1, t: "\u00a30" }, { l: "Online agent, upfront", v: 1200, t: "about \u00a31,200" }], "If it does not sell: Assured Estates nothing, online agent about 1,200 pounds already paid.", 5250) +
    "</div></div>",
    "If it sells: \u00a34,200 with us, \u00a35,250 with a typical agent at 1.5%, or about \u00a31,200 paid upfront to an online agent. If it does not sell: nothing with us, while the online agent\u2019s \u00a31,200 is already paid.");
  let out = clCoInsBefore(html, '<h2 id="s2">', r);
  // the example uses the corrected "Typical agent at 1.5%" (r3-guides.js); while the page says 1.25% it is left out
  if (out.indexOf("Typical agent at 1.5%") > -1) out = clCoInsBefore(out, '<h2 id="s3">', ex);
  return out;
}

function clCoBuyerFees(html) {
  // the chart uses the corrected £3,200 (r3-guides.js); while the table still says £3,840 the chart is left out
  if (html.indexOf("<td>\u00a33,200</td>") < 0 || html.indexOf("\u00a33,840") > -1) return html;
  const f = clCoFig("bfees-ex", "Worked example", "What a buyer pays the auction house on a \u00a3200,000 lot", "Fees on top of the winning bid, including VAT, compared like for like.",
    '<div class="clco-sub2">Traditional lot: bound when bidding ends</div>' +
    clCoBars([{ l: "Typical traditional auction house", sub: "\u00a31,200 admin fee + 1% premium", v: 3200 }, { l: "Assured Estates", sub: "\u00a32,400 buyer fee + \u00a3235 admin fee", v: 2635, us: 1, save: "\u2193 \u00a3565 less" }],
      "Traditional lot: typical auction house 3,200 pounds, Assured Estates 2,635 pounds.", 8400) +
    '<div class="clco-sub2">Conditional or modern method lot: exchange within 28 days</div>' +
    clCoBars([{ l: "Typical modern method auction", sub: "4.2%", v: 8400 }, { l: "Assured Estates, conditional", sub: "3.6% reservation fee + \u00a3235 admin fee", v: 7435, us: 1, save: "\u2193 \u00a3965 less" }],
      "Conditional lot: typical modern method auction 8,400 pounds, Assured Estates 7,435 pounds.", 8400),
    "On a \u00a3200,000 lot: \u00a32,635 with us on a traditional lot against about \u00a33,200 at a typical traditional house, and \u00a37,435 with us on a conditional lot (3.6% is \u00a37,200, plus \u00a3235) against \u00a38,400 under a typical 4.2% modern method. The deposit, stamp duty, your own solicitor and any legal pack cost the lot asks you to repay are left out, because they apply at any auction house.");
  return clCoInsBefore(html, '<h2 id="s3">', f);
}

function clCoStampChart(html, extraNote) {
  const prices = [150000, 250000, 300000, 500000];
  const S = [["ftb", "First-time buyer", "#2F6FA0"], ["move", "Moving home", "#C47A2A"], ["add", "Buy-to-let or second home", "#1E9C86"]];
  const groups = prices.map(function (p) { return { g: "At " + clCoGbp(p), gs: clCoGbp(p), rows: S.map(function (s) { return { l: s[1], v: clCoSdlt(p, s[0]), c: s[2] }; }) }; });
  const say = prices.map(function (p) { return clCoGbp(p) + ": " + S.map(function (s) { return s[1].toLowerCase() + " " + clCoGbp(clCoSdlt(p, s[0])); }).join(", "); }).join(". ");
  // link to the calculator further down this page (id="gc"), or to the calculator page
  const calc = html.indexOf('id="gc"') > -1 ? "#gc" : "/calculators/stamp-duty-calculator";
  return clCoFig("sdlt", "Stamp duty in England", "What three kinds of buyer pay at four prices", "Rates from 1 April 2025, checked on GOV.UK in December 2026.",
    clCoLegend(S.map(function (s) { return [s[2], s[1]]; })) + clCoGroups(groups, "Stamp duty by buyer type. " + say + ".", 40000, S.map(function (s) { return [s[2], s[1]]; })) + (extraNote || ""),
    say + '. Work out your own figure with <a href="' + calc + '">the stamp duty calculator' + (calc === "#gc" ? " on this page" : "") + "</a>.");
}

function clCoFtb(html) {
  const tiles = clCoFig("ftb-help", "At a glance", "The schemes, by their key number", "",
    clCoTiles([
      { n: "25%", num: 25, suf: "%", l: "Lifetime ISA bonus", s: "Save up to \u00a34,000 a year and the government adds 25%, up to \u00a31,000 a year. Homes up to \u00a3450,000." },
      { n: "5%", num: 5, suf: "%", l: "Deposit, Mortgage Guarantee Scheme", s: "Apply through a lender or adviser." },
      { n: "10\u201375%", l: "Shared ownership share", s: "Pay rent on the rest, and buy more later." },
      { n: "30%+", l: "First Homes discount", s: "Below market value, on selected new-build homes." },
      { n: "2.5%", num: 2.5, dec: 1, suf: "%", l: "Deposit, Your First Home", s: "New-build homes, with a government loan of 20%, interest-free for five years. Applications expected to open in February 2027." }
    ], "clco-t3"), "");
  const cliff = '<div class="clco-call"><b>The \u00a3500,000 cliff.</b> First-time buyer relief stops above \u00a3500,000. At \u00a3500,000 a first-time buyer pays ' + clCoGbp(clCoSdlt(500000, "ftb")) +
    "; at \u00a3510,000 the standard rates apply to the whole price, so the bill is " + clCoGbp(clCoSdlt(510000, "move")) + ".</div>";
  let out = clCoInsAfterNext(html, '<h2 id="s3">', "</p>", tiles);
  out = clCoInsAfterNext(out, '<h2 id="s4">', '</div>', clCoStampChart(html, cliff));
  return out;
}

function clCoStamp(html) { return clCoInsBefore(html, '<h2 id="s1">', clCoStampChart(html, "")); }

function clCoReserve(html) {
  // While the page's answer box still says the reserve "cannot be set above the guide price" (before r3-guides.js), a
  // picture of a reserve above the guide would side with one half of a page that contradicts itself: leave it out.
  if (html.indexOf("cannot be set above the guide price") > -1) return html;
  // the 10% band only where the page itself says the reserve can be up to 10% above a single-figure guide
  const ten = html.indexOf("up to 10% above a single-figure guide") > -1;
  const X0 = 170000, X1 = 210000, pc = function (v) { return ((v - X0) / (X1 - X0) * 100).toFixed(2) + "%"; };
  let ticks = "";
  for (let v = 170000; v <= 210000; v += 10000) ticks += '<span style="left:' + pc(v) + '">\u00a3' + v / 1000 + "k</span>";
  const tenLane = ten ? '<div class="clco-nlb"><span class="clco-n10" style="left:' + pc(180000) + ";width:" + pc(198000 + X0 - 180000) + '"></span><em style="margin-left:' + pc(180000) + '">The reserve can be up to 10% above a single-figure guide: up to \u00a3198,000 here</em></div>' : "";
  const f = clCoFig("reserve-line", "Worked example", "Guide, reserve and where bidding can go", "A lot in Lichfield, from the example above.",
    '<div class="clco-nl" role="img" aria-label="Number line: guide price 180,000 pounds, reserve 195,000 pounds. Below the reserve the lot does not sell. With a dozen bidders, bidding can run past 200,000 pounds.' + (ten ? " The reserve can be up to 10% above a single-figure guide, so up to 198,000 pounds here." : "") + '">' +
    '<div class="clco-nlt"><span class="clco-below" style="width:' + pc(195000) + '"><em>Below the reserve: not sold</em></span><span class="clco-run" style="left:' + pc(195000) + ";width:" + (100 - parseFloat(pc(195000))).toFixed(2) + '%"></span>' +
    '<span class="clco-pin clco-p1" style="left:' + pc(180000) + '"><b>\u00a3180,000</b>Guide price, published</span><span class="clco-pin clco-p2" style="left:' + pc(195000) + '"><b>\u00a3195,000</b>Reserve, confidential</span>' +
    '<span class="clco-pin clco-p3" style="left:100%"><b>Past \u00a3200,000</b>A dozen bidders</span></div><div class="clco-rtaxis clco-nla">' + ticks + "</div>" + tenLane + "</div>" +
    '<div class="clco-two clco-cases"><div><b>One bidder</b>It will not sell below \u00a3195,000.</div><div><b>A dozen bidders</b>Bidding can easily run past \u00a3200,000.</div></div>',
    "Guided at \u00a3180,000 with a \u00a3195,000 reserve: with one bidder it will not sell below \u00a3195,000; with a dozen, bidding can easily pass \u00a3200,000." +
    (ten ? " The reserve can be up to 10% above a single-figure guide, so up to \u00a3198,000 on a \u00a3180,000 guide; \u00a3195,000 is 8.3% above it." : ""));
  const k = html.indexOf('<h2 id="s3">');
  if (k < 0) return html;
  const e = html.indexOf('<div class="example">', k);
  if (e < 0) return html;
  return clCoInsAfterNext(html.slice(0, e) + "\u0000" + html.slice(e), "\u0000", "</div>", f).replace("\u0000", "");
}

function clCoEmpty(html) {
  let cols = "";
  for (let m = 1; m <= 9; m++) {
    const v = 640 * m, hi = m === 4 || m === 6;
    cols += '<div class="clco-colw' + (hi ? " clco-hi" : "") + '" style="--i:' + m + '" data-tip="' + m + (m === 1 ? " month" : " months") + " empty: " + clCoGbp(v) + '"><b class="clco-cv">' + (hi || m === 9 ? clCoGbp(v) : "") + '</b><span class="clco-col" style="--f:' + (v / 5760).toFixed(4) + ";background:" + (hi ? "#2F6FA0" : "#A9C4DD") + '"></span><span class="clco-cm">' + m + "</span></div>";
  }
  // reference: the extra fee for a traditional auction over our agency, on a £200,000 sale (our published fees)
  const P = 200000, auc = 350 + Math.max(2100, 0.015 * P), agy = 0.012 * P, diff = auc - agy;
  const ref = '<span class="clco-cref" style="--f:' + (diff / 5760).toFixed(4) + '"><em>' + clCoGbp(diff) + "</em></span>";
  const f = clCoFig("empty-cost", "Worked example", "What waiting costs on an empty bungalow in Cannock", "",
    clCoTiles([{ n: "\u00a3640", num: 640, pre: "\u00a3", l: "a month", s: "Council tax, insurance and utilities" }, { n: "\u00a32,560", num: 2560, pre: "\u00a3", l: "over four months", s: "What selling four months sooner saves" }, { n: "\u00a33,840", num: 3840, pre: "\u00a3", l: "over six months", s: "Before any damage or break-in" }], "clco-t3") +
    '<div class="clco-leg clco-leg2"><span><i class="clco-sw clco-swref"></i>' + clCoGbp(diff) + ": what a traditional auction costs in fees over our estate agency, on a " + clCoGbp(P) + " sale (fees only)</span></div>" +
    '<div class="clco-cols" role="img" data-tipbox aria-label="Running total of holding costs at 640 pounds a month: 640 pounds after 1 month, 1,280 after 2, 2,560 after 4, 3,840 after 6, 5,760 after 9. From the second month the total passes the ' + clCoGbp(diff).replace("\u00a3", "") + ' pounds a traditional auction costs in fees over our estate agency on a 200,000 pound sale. Fees only: an auction price can be lower than an open-market price.">' + cols + ref + '</div><div class="clco-cx">Months empty</div>',
    "At \u00a3640 a month the running total is \u00a3640, \u00a31,280, \u00a31,920, \u00a32,560, \u00a33,200, \u00a33,840, \u00a34,480, \u00a35,120 and \u00a35,760 over one to nine months. On a " + clCoGbp(P) + " sale a traditional auction costs " + clCoGbp(auc) +
    " in fees (the \u00a3350 entry fee plus 1.5%) against " + clCoGbp(agy) + " through our estate agency: " + clCoGbp(diff) + " more, which is less than two months of holding costs. That compares fees only: an auction price can be lower than an open-market price, so" +
    (html.indexOf('id="gc"') > -1 ? ' try both with <a href="#gc">the calculator below</a>.' : " compare both routes before you choose."));
  const k = html.indexOf('<h2 id="s3">');
  if (k < 0) return html;
  const e = html.indexOf('<div class="example">', k);
  if (e < 0) return html;
  return clCoInsAfterNext(html.slice(0, e) + "\u0000" + html.slice(e), "\u0000", "</div>", f).replace("\u0000", "");
}

function clCoCgt(html) {
  const sale = 200000, buy = 120000, fee = 2400, legal = 2000, gain = sale - buy - fee - legal, allow = 3000, taxable = gain - allow;
  // Basic-rate band 2026-27: £37,700 (GOV.UK Budget 2026 Annex A). With no other taxable income, the gain fills it at 18%
  // first and the rest is taxed at 24%; a higher-rate taxpayer pays 24% on all of it.
  const band = 37700, t24 = Math.round(taxable * 0.24), tLow = Math.round(Math.min(taxable, band) * 0.18 + Math.max(0, taxable - band) * 0.24);
  const f = clCoFig("cgt-fall", "Worked example", "How the gain is worked out on a rental sold for \u00a3200,000",
    "Say it was bought for \u00a3120,000, and the solicitor\u2019s fees for buying and selling came to \u00a32,000. An example, not advice.",
    clCoFall([
      { l: "Sale price", v: sale, k: "total" }, { l: "Purchase price", v: buy, k: "minus" }, { l: "Our 1.2% estate agency fee", v: fee, k: "minus" },
      { l: "Solicitor\u2019s fees, buying and selling", v: legal, k: "minus" }, { l: "The gain", v: gain, k: "result" }, { l: "Annual allowance", v: allow, k: "minus" },
      { l: "Taxable gain", v: taxable, k: "result" }
    ], "Waterfall: sale price 200,000 pounds, less purchase price 120,000, our fee 2,400, solicitor's fees 2,000, gives a gain of 75,600; less the 3,000 pound allowance gives a taxable gain of 72,600 pounds.", sale) +
    clCoTiles([{ n: clCoGbp(tLow), num: tLow, pre: "\u00a3", l: "If you have no other taxable income", s: "The first " + clCoGbp(Math.min(taxable, band)) + " of the gain at 18%, the other " + clCoGbp(Math.max(0, taxable - band)) + " at 24%." }, { n: clCoGbp(t24), num: t24, pre: "\u00a3", l: "For a higher-rate taxpayer", s: "All of it at 24%. A basic-rate taxpayer with other income pays somewhere between the two." }, { n: "60 days", num: 60, suf: " days", l: "To report and pay", s: "Counted from completion, on UK residential property" }], "clco-t3"),
    "Sale \u00a3200,000, less \u00a3120,000 purchase price, \u00a32,400 agency fee and \u00a32,000 solicitor\u2019s fees, gives a gain of " + clCoGbp(gain) + ". Less the \u00a33,000 allowance, the taxable gain is " + clCoGbp(taxable) +
    ". With no other taxable income in the tax year, the first " + clCoGbp(Math.min(taxable, band)) + " is taxed at 18% and the rest at 24%: " + clCoGbp(tLow) + ". A higher-rate taxpayer pays 24% on all of it: " + clCoGbp(t24) +
    ". Rates, the allowance and the \u00a337,700 basic-rate band as on GOV.UK in December 2026.");
  return clCoInsBefore(html, '<h2 id="s3">', f);
}

function clCoIdChecks(html) {
  const lane = function (who, by, when, need, cost) { return '<div class="clco-lane"><div class="clco-lw">' + who + '</div><div class="clco-lb"><b>' + by + "</b><span>" + when + "</span><span>" + need + '</span><em>' + cost + "</em></div></div>"; };
  const f = clCoFig("id-lanes", "Who checks whom", "Three kinds of check, three routes", "",
    '<div class="clco-lanes">' +
    lane("Sellers", "Checked by us", "Before we start marketing, including joint owners, executors, attorneys and company directors.", "Photo ID, proof of address, proof of ownership or the right to sell.", "No charge") +
    lane("Bidders", "Checked by our auction platform", "When you register, before you can bid. Usually a few minutes.", "Passport or photo driving licence, a selfie and your home address.", "Free") +
    lane("Open-market buyers", "Checked by us", "Once your offer is accepted, when you buy through our estate agency.", "An online identity check, as the law requires.", "\u00a360 per purchase") + "</div>" +
    clCoTiles([{ n: "Minutes", l: "Usual time for a bidder check", s: "Register a few days before bidding ends, in case it takes longer." }, { n: "25%", num: 25, suf: "%", l: "Company owners checked", s: "Anyone who owns or controls more than 25% of a bidding company." }, { n: "5 years", num: 5, suf: " years", l: "Records kept", s: "After the work ends, as the law requires." }], "clco-t3"), "");
  return clCoInsBefore(html, '<h2 id="i2">', f);
}

function clCoLease(html) {
  const pc = function (y) { return (y / 125 * 100).toFixed(2) + "%"; };
  let ticks = "";
  [0, 25, 50, 75, 100, 125].forEach(function (y) { ticks += '<span style="left:' + pc(y) + '">' + y + (y === 125 ? "+" : "") + "</span>"; });
  const f = clCoFig("lease-gauge", "Lease length", "Where the years left start to matter", "Years left on the lease.",
    '<div class="clco-gauge" role="img" aria-label="Lease length scale: under about 80 years left, extending costs noticeably more. Many lenders want about 70 to 85 years left at the end of the mortgage, so with a 25-year mortgage about 95 to 110 years left when you buy.">' +
    '<div class="clco-gt"><span class="clco-gz1" style="width:' + pc(80) + '"><em><span>Extending costs noticeably more</span></em></span><span class="clco-gz2" style="left:' + pc(80) + ";width:" + pc(45) + '"></span>' +
    '<span class="clco-gm" style="left:' + pc(80) + '"><b>80</b></span></div>' +
    '<div class="clco-gt clco-gt2"><span class="clco-gl1" style="left:' + pc(70) + ";width:" + pc(15) + '"></span><span class="clco-gl2" style="left:' + pc(95) + ";width:" + pc(15) + '"></span></div>' +
    '<div class="clco-rtaxis">' + ticks + "</div></div>" +
    clCoLegend([["#B8C2CC", "Under about 80 years left: a lease extension costs noticeably more", "clco-hatchg"], ["#A9C4DD", "70 to 85 years: what many lenders want left when the mortgage ends"], ["#2F6FA0", "95 to 110 years: the same rule today, with a 25-year mortgage"]]),
    "Under about 80 years left, extending the lease costs noticeably more. Many lenders want about 70 to 85 years left at the end of the mortgage, which on a 25-year mortgage means about 95 to 110 years left when you buy.");
  return clCoInsBefore(html, '<h2 id="l3">', f);
}

function clCoFallsThrough(html) {
  const box = function (t, s, cls) { return '<div class="clco-fb' + (cls ? " " + cls : "") + '"><b>' + t + "</b>" + (s ? "<span>" + s + "</span>" : "") + "</div>"; };
  const f = clCoFig("falls-flow", "At a glance", "What happens depends on the auction type, and on who caused it", "",
    '<div class="clco-flow"><div class="clco-fcol"><div class="clco-fh">Traditional auction<span>Both sides bound when bidding ends</span></div>' +
    box("If the rest of the deposit is late", "It is due by 12 noon the next working day. If it isn\u2019t paid, the seller can end the contract and the buyer loses the holding deposit and the fees paid.", "clco-fbad") +
    box("If the buyer doesn\u2019t complete", "The seller serves a notice to complete, usually 10 working days.") +
    box("Then the seller can", "End the contract and keep the 10% deposit, sell again, and claim any loss on the resale.", "clco-fbad") +
    box("If the seller doesn\u2019t complete", "The buyer can serve notice, get the deposit back and claim their losses.", "clco-fok") +
    '</div><div class="clco-fcol"><div class="clco-fh">Conditional auction<span>Reserved, not bound until exchange within 28 days</span></div>' +
    box("If the buyer pulls out or misses the 28 days", "They lose the reservation fee and the admin fee. The seller is free to sell again.", "clco-fbad") +
    box("If the seller pulls out", "The buyer gets the reservation fee and the admin fee back in full.", "clco-fok") +
    box("Once contracts are exchanged", "The same rules as a traditional sale.") +
    '</div></div><div class="clco-fnext"><b>Then for the property</b><span>1. The underbidders</span><span>2. The next auction, with one free re-entry</span><span>3. Our estate agency, with nothing to pay up front</span></div>', "");
  return clCoInsBefore(html, '<h2 id="f1">', f);
}

function clCoMistakes(html) {
  const k = html.indexOf('<h2 id="m1">');
  if (k < 0) return html;
  const o = html.indexOf("<ol>", k);
  if (o < 0 || o - k > 200) return html;
  return html.slice(0, o) + '<ol class="clco-cards" data-clco="mistakes">' + html.slice(o + 4);
}

function clCoReservation(html) {
  const steps = [["Day 0", "Bidding ends", "The property is reserved. The 3.6% reservation fee (minimum \u00a36,000) and the \u00a3235 admin fee are taken from your registered card."],
    ["Day 0", "Agreement sent", "We send the reservation agreement to both solicitors as soon as the lot ends."],
    ["By day 28", "Exchange", "Contracts exchanged and the deposit, usually 10%, paid through your solicitor. From here both sides are bound."],
    ["After exchange", "Completion", "Usually a few weeks later, on the date fixed at exchange."]];
  const tl = clCoFig("resv-days", "Timeline", "From the end of bidding to the keys", "",
    '<div class="clco-days" role="list">' + steps.map(function (s, i) { return '<div class="clco-day' + (i === 2 ? " clco-dk" : "") + '" role="listitem" style="--i:' + i + '"><i></i><em>' + s[0] + "</em><b>" + s[1] + "</b><span>" + s[2] + "</span></div>"; }).join("") + "</div>", "");
  const bids = [100000, 150000, 200000, 250000, 300000];
  const rows = bids.map(function (b) { const fee = Math.max(6000, 0.036 * b), min = fee === 6000; return { l: "Winning bid " + clCoGbp(b), v: fee + 235, t: clCoGbp(fee + 235), c: min ? "#C47A2A" : "#2F6FA0", sub: min ? "minimum \u00a36,000 + \u00a3235" : "3.6% = " + clCoGbp(fee) + " + \u00a3235" }; });
  const fees = clCoFig("resv-fee", "What you pay when you win", "The reservation fee at five winning bids", "Including VAT. Neither fee comes off the price.",
    clCoLegend([["#C47A2A", "\u00a36,000 minimum applies"], ["#2F6FA0", "3.6% applies"]]) + clCoBars(rows, "Reservation fee plus admin fee: " + rows.map(function (r) { return r.l + " " + r.t; }).join(", ") + ".", 11035) +
    '<div class="clco-call">The 3.6% fee passes the \u00a36,000 minimum on winning bids above about \u00a3166,700.</div>',
    "A \u00a3150,000 bid: 3.6% is \u00a35,400, so the \u00a36,000 minimum applies, plus \u00a3235: \u00a36,235. A \u00a3250,000 bid: \u00a39,000 plus \u00a3235: \u00a39,235.");
  let out = clCoInsBefore(html, '<h2 id="r1">', tl);
  out = clCoInsAfterNext(out, "<h3>What you pay when you win</h3>", "</p>", fees);
  return out;
}

function clCoCommercial(html) {
  const prices = [150000, 250000, 400000, 750000];
  const rows = prices.map(function (p) { const f = Math.max(6000, 0.024 * p), min = 0.024 * p < 6000; return { l: "Sale at " + clCoGbp(p), v: f, us: 1, c: min ? "#C47A2A" : "#2F6FA0", sub: min ? "the \u00a36,000 minimum" : (0.024 * p === 6000 ? "2.4%, the same as the minimum" : "2.4%") }; });
  const card = '<section class="clco-cband" data-clco="com-fee"><div class="px-band"><div class="clco clco-anim clco-cfee">' +
    '<div class="clco-cl"><div class="clco-k">Our commercial fee</div><div class="clco-big"><b class="clco-cnt" data-n="2.4" data-d="1" data-s="%">2.4%</b><span>including VAT</span></div>' +
    '<div class="clco-cfacts"><span><b>Minimum \u00a36,000</b>paid on completion</span><span><b>26 weeks</b>sole agency, then four weeks\u2019 notice</span><span><b>Nothing up front</b>on the open market</span></div></div>' +
    '<div class="clco-cr"><div class="clco-h" role="heading" aria-level="3">What the fee comes to</div>' +
    clCoLegend([["#C47A2A", "Minimum fee applies"], ["#2F6FA0", "2.4% applies"]]) + clCoBars(rows, "Commercial fee: " + rows.map(function (r) { return r.l + " " + clCoGbp(r.v); }).join(", ") + ".", 18000) +
    '<div class="clco-note">The \u00a36,000 minimum applies to sales up to \u00a3250,000. On a \u00a3400,000 sale the fee is \u00a39,600, and on \u00a3750,000 it is \u00a318,000. Every figure is on our <a href="/fees">fees page</a>.</div></div></div></div></section>';
  return clCoInsBefore(html, '<section class="gf-band"', card);
}

function clCoLandlords(html) {
  let out = html;
  // tenant in place vs vacant: the same words as two cards
  out = out.replace(/(<h2 id="l1">[\s\S]*?)<table class="bj-tb"><thead><tr><th><\/th><th>Tenant in place<\/th><th>Vacant<\/th><\/tr><\/thead><tbody>([\s\S]*?)<\/tbody><\/table>/, function (all, pre, rows) {
    const r = [];
    rows.replace(/<tr><td><b>([^<]+)<\/b><\/td><td>([\s\S]*?)<\/td><td>([\s\S]*?)<\/td><\/tr>/g, function (x, a, b, c) { r.push([a, b, c]); return x; });
    if (r.length < 3) return all;
    const card = function (t, idx, ic) { return '<div class="clco-vc"><div class="clco-vh"><svg viewBox="0 0 24 24" aria-hidden="true">' + ic + "</svg><b>" + t + '</b></div><dl>' + r.map(function (x) { return "<dt>" + x[0] + "</dt><dd>" + x[idx] + "</dd>"; }).join("") + "</dl></div>"; };
    return pre + '<div class="clco clco-vs" data-clco="ll-vs">' + card("Tenant in place", 1, '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><circle cx="12" cy="13" r="2"/><path d="M9 20c0-2 1.3-3.5 3-3.5s3 1.5 3 3.5"/>') +
      '<span class="clco-vsor">or</span>' + card("Vacant", 2, '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>') + "</div>";
  });
  // CGT: 60 days from completion
  const cgt = '<div class="clco clco-anim clco-sixty" data-clco="ll-cgt"><div class="clco-k">Capital Gains Tax</div><div class="clco-60" role="img" aria-label="Report and pay Capital Gains Tax within 60 days of completion.">' +
    '<span class="clco-60a"><b>Completion</b>Day 0</span><span class="clco-60t"><span class="clco-seg clco-bound" style="left:0;width:100%"></span></span><span class="clco-60b"><b>Report and pay</b>within 60 days</span></div></div>';
  out = clCoInsAfterNext(out, '<h2 id="l5">', "</p>", cgt);
  out = clCoInsAfterNext(out, '<h2 id="l6">', "</p>", clCoYieldFig());
  return out;
}

// Gross rental yield for every postcode on our house price pages (/house-prices/<town>, "Updated: December 2026"; asking
// prices and rents gathered by PropertyData), copied on 23 Dec 2026. Only postcodes with a figure. Town, page, then
// "postcode|area|yield" entries. Refresh from those pages when they change.
const CL_CO_YIELDS = [
  ["Birmingham", "birmingham", "B1|City centre and Jewellery Quarter|6.9;B3|City centre|6.9;B5|Digbeth and Highgate|6.0;B8|Saltley and Washwood Heath|3.9;B9|Bordesley Green|6.0;B11|Sparkhill and Tyseley|6.4;B12|Balsall Heath|6.3;B13|Moseley|4.5;B14|Kings Heath|4.7;B15|Edgbaston|5.7;B16|Edgbaston and Ladywood|6.1;B17|Harborne|4.1;B18|Hockley and Winson Green|7.3;B19|Lozells|5.2;B20|Handsworth Wood|3.8;B21|Handsworth|6.7;B23|Erdington|5.6;B24|Erdington and Tyburn|4.2;B25|Yardley|5.2;B26|Sheldon|5.2;B27|Acocks Green|5.0;B28|Hall Green|4.9;B29|Selly Oak|3.0;B30|Bournville and Stirchley|4.2;B31|Northfield and Longbridge|5.2;B32|Quinton and Bartley Green|5.7;B33|Stechford and Kitts Green|6.1;B36|Castle Bromwich|4.5;B37|Chelmsley Wood and Marston Green|6.1;B38|Kings Norton|5.3;B42|Perry Barr|6.1;B43|Great Barr|5.1;B44|Kingstanding|6.1"],
  ["Coventry", "coventry", "CV1|Coventry city centre|7.1;CV2|Wyken and Walsgrave|5.9;CV3|Cheylesmore and Binley|4.9;CV4|Tile Hill and Canley|6.0;CV5|Earlsdon and Allesley|4.4;CV6|Foleshill and Radford|5.7"],
  ["Stoke-on-Trent", "stoke-on-trent", "ST1|Hanley|6.3;ST2|Bucknall and Abbey Hulton|5.8;ST3|Longton|4.8;ST4|Stoke and Trent Vale|5.0;ST6|Burslem and Tunstall|6.0"],
  ["Walsall", "walsall", "WS1|Walsall town|4.6;WS2|Walsall west|6.1;WS3|Bloxwich and Pelsall|4.7;WS4|Rushall|4.4;WS5|Walsall south|3.9"],
  ["Wolverhampton", "wolverhampton", "WV1|Wolverhampton city centre|5.9;WV2|Blakenhall|5.5;WV3|Compton and Finchfield|3.9;WV4|Penn|4.2;WV6|Tettenhall|3.8;WV10|Bushbury and Fallings Park|5.7;WV11|Wednesfield|4.9"],
  ["Dudley", "dudley", "DY1|Dudley|4.5;DY2|Netherton|5.0;DY3|Sedgley and Gornal|4.4"],
  ["Solihull", "solihull", "B90|Shirley|4.7;B91|Solihull town|3.5;B92|Olton|4.3;B93|Knowle and Dorridge|3.9"],
  ["Stafford", "stafford", "ST16|Stafford north|4.0;ST17|Stafford south|4.6"]
];
// Strip chart: one row per town, a dot per postcode on a 0% to 8% axis, the highest named.
function clCoYieldFig() {
  const X = 8, pc = function (v) { return (v / X * 100).toFixed(2) + "%"; };
  let ticks = "", rows = "";
  for (let v = 0; v <= X; v += 2) ticks += '<span style="left:' + pc(v) + '">' + v + "%</span>";
  const say = [];
  let all = "", n = 0;
  CL_CO_YIELDS.forEach(function (t, i) {
    const pts = t[2].split(";").map(function (s) { const a = s.split("|"); return { pc: a[0], area: a[1], y: +a[2] }; });
    n += pts.length;
    const ys = pts.map(function (p) { return p.y; }), lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys);
    const top = pts.filter(function (p) { return p.y === hi; })[0], low = pts.filter(function (p) { return p.y === lo; })[0];
    const s = t[0] + " " + lo.toFixed(1) + "% (" + low.pc + ") to " + hi.toFixed(1) + "% (" + top.pc + ", " + top.area + ")";
    say.push(s);
    const dots = pts.slice().sort(function (a, b) { return a.y - b.y; }).map(function (p) {
      return '<span class="clco-yd' + (p === top ? " clco-ytop" : "") + '" style="left:' + pc(p.y) + '" data-tip="' + clCoEsc(p.pc + " " + p.area + ": " + p.y.toFixed(1) + "%") + '"></span>';
    }).join("");
    // the town name and link sit outside the picture; only the dot track is role=img, with its own summary
    rows += '<div class="clco-yrow" style="--i:' + i + '"><div class="clco-yl"><a href="/house-prices/' + t[1] + '">' + t[0] + "</a><span>" + pts.length + " postcodes</span></div>" +
      '<div class="clco-ytk" role="img" data-tipbox aria-label="' + clCoEsc(t[0] + ", " + pts.length + " postcodes: from " + lo.toFixed(1) + "% in " + low.pc + " " + low.area + " to " + hi.toFixed(1) + "% in " + top.pc + " " + top.area) + '"><span class="clco-yr" style="left:' + pc(lo) + ";width:" + pc(hi - lo) + '"></span>' + dots + "</div>" +
      '<div class="clco-yv"><b>' + hi.toFixed(1) + "%</b><span>" + top.pc + "</span></div></div>";
    // every postcode in real text, in a list that opens
    all += '<div class="clco-yt"><b><a href="/house-prices/' + t[1] + '">' + t[0] + "</a></b><ul>" + pts.map(function (p) { return "<li><span>" + p.pc + " " + p.area + "</span><em>" + p.y.toFixed(1) + "%</em></li>"; }).join("") + "</ul></div>";
  });
  const chart = '<div class="clco-ystrip">' +
    '<div class="clco-yrow clco-yax" aria-hidden="true"><div></div><div class="clco-rtaxis">' + ticks + "</div><div></div></div>" + rows + "</div>" +
    '<details class="clco-yall"><summary>All ' + n + " postcodes, town by town</summary>" + '<div class="clco-ylist">' + all + "</div></details>";
  return clCoFig("ll-yield", "For investors", "Gross rental yields, postcode by postcode", "Each dot is one postcode: hover or tap for its figure. A year\u2019s rent as a share of the price, before costs. Tap a town for its prices and rents.",
    clCoLegend([["#2F6FA0", "The highest in each town", "clco-swdot"], ["#77A2C8", "Other postcodes", "clco-swdot"], ["#D6E3EF", "From the lowest to the highest"]]) + chart,
    "Gross yields by postcode from our house price pages, December 2026 (asking prices and rents gathered by PropertyData), " + n + " postcodes in all: " + say.join("; ") +
    ". Yields vary street by street, so test a property with our <a href=\"/calculators/rental-yield-calculator\">rental yield calculator</a>.");
}

function clCoDevelopers(html) {
  const f = clCoFig("dev-fall", "How a developer works backwards", "From the sales value to the land value", "Example figures for a site with room for four homes, to show the method. Every site is different.",
    clCoFall([
      { l: "What the four finished homes would sell for", v: 1200000, k: "total" }, { l: "Build cost", v: 600000, k: "minus" }, { l: "Fees and finance", v: 120000, k: "minus" },
      { l: "What the council asks for", v: 60000, k: "minus" }, { l: "The developer\u2019s profit", v: 240000, k: "minus" }, { l: "What is left to pay for the land", v: 180000, k: "result" }
    ], "Waterfall example: sales value 1,200,000 pounds, less build cost 600,000, fees and finance 120,000, council contributions 60,000 and profit 240,000, leaves 180,000 pounds for the land.", 1200000),
    "In this example, four homes that would sell for \u00a31,200,000 in all, less \u00a3600,000 to build, \u00a3120,000 of fees and finance, \u00a360,000 for the council and \u00a3240,000 of profit, leave \u00a3180,000 for the land. A change in any one of them moves the land value, which is why we start from sold prices near your site.");
  return clCoInsBefore(html, '<h2 id="d5">', f);
}

// ---------- shared CSS (S = the specificity prefix) and the small script ----------
const CL_CO_CSS = `
S.clco{display:block;margin:30px 0 32px;padding:22px 24px 20px;background:#F6F8FA;border:1px solid #DDE2E7;border-radius:0;color:#1E2328;font-size:15px;line-height:1.5;text-align:left;box-shadow:none;max-width:100%;overflow:hidden}
S.clco *{box-sizing:border-box}
S.clco .clco-k{display:block;margin:0 0 4px;padding:0;font-size:12px;line-height:1.3;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#56606A;background:none;border:0}
S.clco .clco-h{display:block;margin:0 0 6px;padding:0;font-family:Fraunces,Georgia,"Times New Roman",serif!important;font-size:24px;line-height:1.2;font-weight:400;letter-spacing:-.01em;color:#1E2328;text-transform:none;border:0;background:none}
S.clco .clco-h b{font-family:inherit!important;font-weight:400}
S.clco .clco-sub{display:block;margin:0 0 16px;font-size:14.5px;line-height:1.5;color:#56606A}
S.clco .clco-sub2{display:block;margin:18px 0 10px;font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#56606A}
S.clco .clco-note{display:block;margin:16px 0 0;padding:10px 0 0;border-top:1px solid #DDE2E7;font-size:13.5px;line-height:1.5;color:#56606A}
S.clco .clco-note a,S.clco .clco-call a{color:#1E2328;text-decoration:underline}
S.clco .clco-call{display:block;margin:14px 0 0;padding:10px 14px;background:#fff;border-left:3px solid #C47A2A;font-size:14.5px;line-height:1.5;color:#1E2328}
S.clco .clco-leg{display:flex;flex-wrap:wrap;gap:6px 16px;margin:0 0 14px;font-size:13px;line-height:1.4;color:#56606A}
S.clco .clco-leg span{display:inline-flex;align-items:center;gap:7px}
S.clco .clco-sw{display:inline-block;flex:none;width:12px;height:12px;border-radius:0}
S.clco .clco-sw.clco-hatch{background:repeating-linear-gradient(135deg,#A9C4DD 0 3px,#EEF1F4 3px 6px)!important}
S.clco .clco-sw.clco-swd{width:10px;height:10px;transform:rotate(45deg);margin:0 1px}
S.clco .clco-sw.clco-swc{width:11px;height:11px;border-radius:50%;border:2px solid #1E2328}
S.clco .clco-bars{display:block;margin:0}
S.clco .clco-row{display:block;margin:0 0 13px}
S.clco .clco-lab{display:block;margin:0 0 4px;font-size:14px;line-height:1.35;font-weight:500;color:#1E2328}
S.clco .clco-lab span{font-weight:400;color:#56606A}
S.clco .clco-us .clco-lab{font-weight:700}
S.clco .clco-save{display:inline-block;margin:0 0 0 4px;padding:1px 8px;background:#DDF0EB;color:#1E2328;font-size:12.5px;font-style:normal;font-weight:700;line-height:1.5;white-space:nowrap}
S.clco .clco-trk{display:flex;align-items:center;gap:8px;min-height:22px}
S.clco .clco-bar{display:block;flex:none;height:20px;width:calc((100% - 104px) * var(--f));border-radius:0 4px 4px 0;transform-origin:0 50%}
S.clco .clco-fall .clco-bar{margin-left:calc((100% - 104px) * var(--x));min-width:3px}
S.clco .clco-wide .clco-bar{width:calc((100% - 136px) * var(--f))}
S.clco .clco-fall .clco-result .clco-lab,S.clco .clco-fall .clco-total .clco-lab{font-weight:700}
S.clco .clco-bar.clco-rng{background:linear-gradient(90deg,var(--c) 0 var(--a),transparent var(--a) 100%),repeating-linear-gradient(135deg,#B8C2CC 0 3px,#E4E7EA 3px 6px)!important}
S.clco .clco-val{flex:none;font-size:15px;line-height:1.2;font-weight:700;color:#1E2328;font-variant-numeric:tabular-nums;white-space:nowrap}
S.clco .clco-grp .clco-gh{display:block;margin:14px 0 6px;font-size:14px;font-weight:700;color:#1E2328}
S.clco .clco-grp .clco-gh:first-child{margin-top:0}
S.clco .clco-grp .clco-gset+.clco-gset{margin-top:14px}
S.clco .clco-grow2{display:grid;grid-template-columns:190px 1fr;align-items:center;gap:10px;margin:0 0 5px}
S.clco .clco-gl{font-size:13.5px;color:#56606A;line-height:1.3}
S.clco .clco-grp .clco-bar{height:16px}
S.clco .clco-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:6px 0 0}
S.clco .clco-tiles.clco-t3{grid-template-columns:repeat(3,1fr)}
S.clco .clco-tile{display:flex;flex-direction:column;gap:3px;padding:14px 16px 15px;background:#fff;border:1px solid #DDE2E7;border-top:3px solid #2F6FA0;min-width:0}
S.clco .clco-tile>b{display:block;font-family:Fraunces,Georgia,serif!important;font-size:32px;line-height:1.05;font-weight:400;color:#1E2328;font-variant-numeric:tabular-nums;white-space:nowrap}
S.clco .clco-tl{display:block;font-size:14px;font-weight:700;color:#1E2328;line-height:1.3}
S.clco .clco-ts{display:block;font-size:13px;color:#56606A;line-height:1.45}
S.clco .clco-two{display:grid;grid-template-columns:1fr 1fr;gap:10px 28px}
S.clco .clco-two .clco-sub2{margin-top:2px}
S.clco .clco-routes{position:relative;margin:4px 0 0;padding:0}
S.clco .clco-rtaxis{position:relative;height:20px;margin:0 8px 8px;font-size:12px;color:#56606A;border-bottom:1px solid #D8DDE2}
S.clco .clco-rtaxis span{position:absolute;top:0;transform:translateX(-50%);white-space:nowrap;font-variant-numeric:tabular-nums}
S.clco .clco-rtaxis span:first-child{transform:none}
S.clco .clco-rtaxis i{font-style:normal}
S.clco .clco-rtaxis span:last-child{transform:translateX(-100%)}
S.clco .clco-rt{display:block;margin:0 0 18px}
S.clco .clco-rth{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;margin:0 0 6px}
S.clco .clco-rth b{font-size:15px;color:#1E2328}
S.clco .clco-rth span{font-size:13px;color:#56606A}
S.clco .clco-rtt{position:relative;height:24px;margin:0 8px 18px;background:repeating-linear-gradient(90deg,#E4E7EA 0 1px,transparent 1px 20%)}
S.clco .clco-seg{position:absolute;top:3px;height:18px;transform-origin:0 50%}
S.clco .clco-free{background:#D6E3EF}
S.clco .clco-bound{background:#2F6FA0;border-radius:0 4px 4px 0}
S.clco .clco-range{background:repeating-linear-gradient(135deg,#A9C4DD 0 4px,#EEF1F4 4px 8px);border-radius:0 4px 4px 0}
S.clco .clco-mk{position:absolute;top:50%;z-index:2}
S.clco .clco-mk.clco-ex{width:12px;height:12px;margin:-6px 0 0 -6px;background:#1E2328;transform:rotate(45deg);box-shadow:0 0 0 2px #fff}
S.clco .clco-mk.clco-done{width:13px;height:13px;margin:-6.5px 0 0 -6.5px;border-radius:50%;background:#fff;border:2.5px solid #1E2328}
S.clco .clco-rtx{display:block;max-width:none;margin:0 8px;padding:0;font-size:13.5px;line-height:1.5;color:#56606A}
S.clco .clco-pay{position:absolute;top:100%;width:10px;height:10px;margin:3px 0 0 -5px;border-radius:50%;background:#C47A2A;box-shadow:0 0 0 2px #fff;z-index:2}
S.clco .clco-sw.clco-swpay{width:10px;height:10px;border-radius:50%;box-shadow:0 0 0 2px #fff;margin:0 1px}
S.clco .clco-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0 4px}
S.clco .clco-step,S.clco-faq .clco-step{display:flex;flex-direction:column;gap:2px;padding:10px 12px;background:#F6F8FA;border-top:3px solid #2F6FA0;font-size:13px;line-height:1.4;color:#56606A}
S.clco-faq .clco-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:4px 0 14px}
S.clco-faq .clco-step i{font-style:normal;font-size:12px;font-weight:700;color:#56606A}
S.clco-faq .clco-step b{font-size:14.5px;color:#1E2328}
S.clco-faq .clco-faqbar{display:block;margin:8px 0 6px;padding:0}
S.clco-faq .clco-fchips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
S.clco-faq .clco-fchips a{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border:1px solid #C9D1D9;background:#fff;color:#1E2328;font-size:14px;line-height:1.3;font-weight:600;text-decoration:none;border-radius:0}
S.clco-faq .clco-fchips a span{font-weight:400;color:#56606A;font-variant-numeric:tabular-nums}
S.clco-faq .clco-fchips a[aria-current="true"]{background:#1E2328;border-color:#1E2328;color:#fff}
S.clco-faq .clco-fchips a[aria-current="true"] span{color:#D8DDE2}
S .clco-ftools{display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px}
S .clco-fsearch{display:flex;flex-direction:column;gap:4px;flex:1 1 260px;margin:0;font-size:13px;font-weight:700;color:#56606A;letter-spacing:.02em}
S .clco-fsearch input{display:block;width:100%;height:44px;margin:0;padding:0 12px;border:1px solid #C9D1D9;border-radius:0;background:#fff;font-size:16px;font-weight:400;color:#1E2328;box-shadow:none}
S .clco-fall-btn{flex:none;height:44px;padding:0 16px;border:1px solid #2F4558;background:#fff;color:#2F4558;font-size:14px;font-weight:700;border-radius:0;cursor:pointer}
S .clco-none{display:block;margin:12px 0 0;padding:12px 14px;background:#F6F8FA;border:1px solid #DDE2E7;font-size:15px;color:#1E2328}
S .clco-none a{color:#1E2328}
S [hidden].clco-none,S [hidden].clco-ftools,S [hidden].clco-gtools,S .clco-faq [hidden],S .clco-gloss [hidden]{display:none!important}
S.clco-faq details.bj-q{display:block;margin:0;padding:0;border-top:1px solid #D8DDE2;background:none}
S.clco-faq .clco-fsec>h2+details.bj-q{border-top:0}
S.clco-faq details.bj-q>summary{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:15px 2px 15px 0;cursor:pointer;list-style:none}
S.clco-faq details.bj-q>summary::-webkit-details-marker{display:none}
S.clco-faq details.bj-q>summary::after{content:"";flex:none;width:10px;height:10px;margin:6px 6px 0 0;border-right:2px solid #2F4558;border-bottom:2px solid #2F4558;transform:rotate(45deg);transition:transform .2s}
S.clco-faq details.bj-q[open]>summary::after{transform:rotate(-135deg);margin-top:10px}
S.clco-faq details.bj-q>summary h3{margin:0;padding:0;font-size:17.5px;line-height:1.4;font-weight:700;color:#1E2328}
S.clco-faq details.bj-q>summary:hover h3{text-decoration:underline;text-underline-offset:3px}
S.clco-faq details.bj-q>summary:focus-visible{outline:2px solid #2F6FA0;outline-offset:2px}
S.clco-faq .clco-qa{display:block;padding:0 28px 14px 0}
S.clco-faq .clco-qa>p{margin:0 0 10px}
S.clco-faq .clco-fsec{display:block;margin:0 0 8px}
S.clco-faq .clco-fsec>h2{scroll-margin-top:96px}
S.clco-faq details.bj-q{scroll-margin-top:96px}
S.clco-gloss .bj-gl,S.clco-gloss dl.bj-gl{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0 26px;padding:0}
S.clco-gloss .bj-gl>div{display:block;margin:0;padding:14px 16px 15px;background:#fff;border:1px solid #DDE2E7;border-top:3px solid #D8DDE2;scroll-margin-top:110px;transition:border-color .3s,background-color .3s}
S.clco-gloss .bj-gl>div:target{border-color:#2F6FA0;border-top-color:#2F6FA0;background:#F3F7FB}
S.clco-gloss .bj-gl dt{display:block;margin:0 0 4px;padding:0;font-family:Fraunces,Georgia,serif!important;font-size:19px;line-height:1.25;font-weight:400;color:#1E2328}
S.clco-gloss .bj-gl dd{display:block;margin:0;padding:0;font-size:15px;line-height:1.55;color:#3B444C}
S.clco-gloss>h2{scroll-margin-top:96px}
S .clco-gbar{display:block;margin:10px 0 18px}
S .clco-gbar nav.clco-az{display:grid;grid-template-columns:repeat(13,minmax(0,1fr));gap:4px;margin:0 0 12px;padding:0;border:0;background:none}
S .clco-gbar nav.clco-az>a,S .clco-gbar nav.clco-az>span{display:flex;align-items:center;justify-content:center;width:auto;min-width:0;height:36px;margin:0;padding:0;border:1px solid #C9D1D9;background:#fff;color:#1E2328;font-size:15px;font-weight:700;text-decoration:none;border-radius:0}
S .clco-gbar nav.clco-az>a:hover{background:#1E2328;color:#fff;border-color:#1E2328}
S .clco-gbar nav.clco-az>span{color:#B8C2CC;border-color:#E4E7EA;background:#F6F8FA}
S .clco-gcount{display:block;margin:6px 0 0;font-size:13px;color:#56606A}
S.clco .clco-journey{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:0 14px;margin:4px 0 0;padding:0;list-style:none;counter-reset:none}
S.clco .clco-journey>li{position:relative;display:block;margin:0;padding:0;list-style:none;background:none;border:0;min-width:0}
S.clco .clco-journey>li::marker{content:""}
S.clco .clco-journey>li::before{content:"";position:absolute;left:0;right:-14px;top:15px;width:auto;height:2px;margin:0;padding:0;border:0;border-radius:0;transform:none;background:#A9C4DD;z-index:0}
S.clco .clco-journey>li:last-child::before{right:auto;width:30px}
S.clco .clco-journey a{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:6px;color:#1E2328;text-decoration:none;font-size:13.5px;line-height:1.3;overflow-wrap:break-word}
S.clco .clco-journey i{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:32px;height:32px;background:#2F6FA0;color:#fff;font-style:normal;font-weight:700;font-size:14px;box-shadow:0 0 0 3px #F6F8FA}
S.clco .clco-journey b{font-weight:700}
S.clco .clco-journey a:hover b{text-decoration:underline}
S.clco .clco-pmap{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:4px 0 0}
S.clco .clco-pg{display:flex;flex-direction:column;gap:6px;padding:14px 14px 12px;background:#fff;border:1px solid #DDE2E7;border-top:3px solid #2F6FA0;min-width:0}
S.clco .clco-pgh{display:flex;align-items:center;justify-content:space-between}
S.clco .clco-pgh svg{width:28px;height:28px;fill:none;stroke:#2F6FA0;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
S.clco .clco-pgh span{font-size:12px;font-weight:700;color:#56606A;letter-spacing:.04em}
S.clco .clco-pg>b{font-size:15px;line-height:1.3;color:#1E2328;margin:2px 0 2px}
S.clco .clco-pg a{display:flex;gap:8px;align-items:baseline;padding:6px 0 0;border-top:1px solid #EEF1F4;color:#1E2328;font-size:13.5px;line-height:1.35;text-decoration:none}
S.clco .clco-pg a i{flex:none;font-style:normal;font-size:12px;font-weight:700;color:#56606A;min-width:16px}
S.clco .clco-pg a:hover{text-decoration:underline}
S .bj-pl>li[id^="promise-"]{scroll-margin-top:100px}
S .bj-pl>li[id^="promise-"]:target{background:#F3F7FB;outline:2px solid #2F6FA0;outline-offset:4px}
S.clco .clco-line{position:relative;display:grid;grid-template-columns:44px 1fr;gap:0;margin:4px 0 0}
S.clco .clco-ly{position:relative;height:220px}
S.clco .clco-ly span{position:absolute;right:8px;transform:translateY(50%);font-size:12px;color:#56606A;font-variant-numeric:tabular-nums}
S.clco .clco-lp{position:relative;height:220px;margin-right:64px}
S.clco .clco-clip{position:absolute;inset:0}
S.clco .clco-lp svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
S.clco .clco-dot{position:absolute;width:10px;height:10px;margin:0 0 -5px -5px;border-radius:50%;box-shadow:0 0 0 2px #fff;z-index:2}
S.clco .clco-end{position:absolute;left:100%;margin:0 0 -9px 10px;font-size:13px;font-weight:700;color:#1E2328;white-space:nowrap;font-variant-numeric:tabular-nums}
S.clco .clco-ref{position:absolute;top:4px;margin-left:6px;font-size:12px;line-height:1.3;color:#56606A;background:#F6F8FA;padding:0 4px;white-space:nowrap;z-index:1}
S.clco .clco-lx{position:relative;grid-column:2;height:20px;margin:6px 64px 0 0;font-size:12px;color:#56606A}
S.clco .clco-lx span{position:absolute;transform:translateX(-50%);white-space:nowrap}
S.clco .clco-lx span:first-child{transform:none}
S.clco .clco-nl{display:block;margin:8px 0 0}
S.clco .clco-nlt{position:relative;height:156px;margin:0 8px}
S.clco .clco-below{position:absolute;left:0;top:81px;height:22px;background:repeating-linear-gradient(135deg,#B8C2CC 0 3px,#EEF1F4 3px 7px)}
S.clco .clco-below em{position:absolute;left:6px;top:2px;font-style:normal;font-size:12.5px;font-weight:700;color:#1E2328;white-space:nowrap;background:#F6F8FA;padding:0 4px}
S.clco .clco-run{position:absolute;top:81px;height:22px;background:#1E9C86;border-radius:0 4px 4px 0;transform-origin:0 50%}
S.clco .clco-nlb{position:relative;margin:10px 8px 0;padding:16px 0 0}
S.clco .clco-n10{position:absolute;top:0;height:10px;background:#D6E3EF;border-left:2px solid #2F6FA0;border-right:2px solid #2F6FA0}
S.clco .clco-nlb em{display:block;max-width:75%;padding:0 0 0 10px;border-left:2px solid #2F6FA0;font-style:normal;font-size:13px;line-height:1.35;font-weight:700;color:#1E2328}
S.clco .clco-pin{position:absolute;display:flex;flex-direction:column;align-items:flex-start;padding:0 0 0 8px;border-left:2px solid #1E2328;font-size:12.5px;line-height:1.3;color:#56606A;white-space:nowrap}
S.clco .clco-pin b{font-size:15px;color:#1E2328}
S.clco .clco-pin.clco-p1,S.clco .clco-pin.clco-p3{top:0;height:78px}
S.clco .clco-pin.clco-p1{border-left-color:#2F6FA0}
S.clco .clco-pin.clco-p3{transform:translateX(-100%);border-left:0;border-right:2px solid #1E9C86;padding:0 8px 4px 0;align-items:flex-end;justify-content:flex-end;text-align:right}
S.clco .clco-pin.clco-p2{top:106px;height:50px;justify-content:flex-end;transform:translateX(-100%);border-left:0;border-right:2px solid #C47A2A;padding:0 8px 0 0;align-items:flex-end;text-align:right}
S.clco .clco-nla{margin-top:6px}
S.clco .clco-cases{margin:14px 0 0}
S.clco .clco-cases>div{display:flex;flex-direction:column;gap:2px;padding:10px 12px;background:#fff;border:1px solid #DDE2E7;font-size:14px;color:#56606A}
S.clco .clco-cases b{color:#1E2328;font-size:14.5px}
S.clco .clco-cols{display:grid;grid-template-columns:repeat(9,1fr);gap:6px;align-items:end;height:190px;margin:18px 0 0;padding:0 2px;border-bottom:1px solid #D8DDE2;background:none}
S.clco .clco-colw{position:relative;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%}
S.clco .clco-col{display:block;width:100%;max-width:44px;height:calc((100% - 22px) * var(--f));border-radius:4px 4px 0 0;transform-origin:50% 100%}
S.clco .clco-cv{display:block;margin:0 0 4px;font-size:12px;font-weight:700;color:#1E2328;white-space:nowrap;font-variant-numeric:tabular-nums;min-height:16px}
S.clco .clco-cm{position:absolute;bottom:-22px;font-size:12px;color:#56606A}
S.clco .clco-cx{display:block;margin:26px 0 0;text-align:center;font-size:12.5px;color:#56606A}
S.clco .clco-lanes{display:grid;gap:10px;margin:2px 0 14px}
S.clco .clco-lane{display:grid;grid-template-columns:150px 1fr;background:#fff;border:1px solid #DDE2E7}
S.clco .clco-lw{display:flex;align-items:center;padding:12px 14px;background:#2F4558;color:#fff;font-weight:700;font-size:15px}
S.clco .clco-lb{display:grid;grid-template-columns:1fr 1fr auto;gap:4px 16px;align-items:start;padding:12px 14px;font-size:13.5px;line-height:1.45;color:#56606A}
S.clco .clco-lb b{grid-column:1/-1;font-size:15px;color:#1E2328}
S.clco .clco-lb em{font-style:normal;font-weight:700;color:#1E2328;white-space:nowrap;background:#EEF1F4;padding:2px 8px}
S.clco .clco-gauge{display:block;margin:24px 0 14px}
S.clco .clco-gt{position:relative;height:34px;margin:0 8px;background:#EEF1F4}
S.clco .clco-gt2{height:14px;margin-top:6px;background:none}
S.clco .clco-gz1{position:absolute;left:0;top:0;bottom:0;background:repeating-linear-gradient(135deg,#B8C2CC 0 3px,#EEF1F4 3px 7px);transform-origin:0 50%}
S.clco .clco-sw.clco-hatchg{background:repeating-linear-gradient(135deg,#B8C2CC 0 3px,#EEF1F4 3px 6px)!important}
S.clco .clco-gz1 em{position:absolute;left:8px;right:8px;top:50%;transform:translateY(-50%);font-style:normal;font-size:12.5px;line-height:1.25;font-weight:700;color:#1E2328}
S.clco .clco-gz1 em span{background:#EEF1F4;padding:1px 4px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
S.clco .clco-gz2{position:absolute;top:0;bottom:0;background:#D6E3EF}
S.clco .clco-gm{position:absolute;top:-6px;bottom:-6px;width:2px;margin-left:-1px;background:#1E2328}
S.clco .clco-gm b{position:absolute;top:-18px;left:6px;font-size:12px;color:#1E2328}
S.clco .clco-gl1,S.clco .clco-gl2{position:absolute;top:0;height:14px;border-radius:0 4px 4px 0;transform-origin:0 50%}
S.clco .clco-gl1{background:#A9C4DD}
S.clco .clco-gl2{background:#2F6FA0}
S.clco .clco-gauge .clco-rtaxis{margin-top:6px}
S.clco .clco-flow{display:grid;grid-template-columns:1fr 1fr;gap:14px}
S.clco .clco-fcol{display:flex;flex-direction:column;gap:0}
S.clco .clco-fh{display:flex;flex-direction:column;padding:10px 14px;background:#2F4558;color:#fff;font-weight:700;font-size:15.5px}
S.clco .clco-fh span{font-weight:400;font-size:13px;color:#D8DDE2}
S.clco .clco-fb{position:relative;display:flex;flex-direction:column;gap:2px;margin:18px 0 0;padding:10px 14px;background:#fff;border:1px solid #DDE2E7;border-left:3px solid #B8C2CC;font-size:13.5px;line-height:1.45;color:#56606A}
S.clco .clco-fb::before{content:"";position:absolute;left:22px;top:-19px;width:2px;height:18px;background:#B8C2CC}
S.clco .clco-fb b{font-size:14.5px;color:#1E2328}
S.clco .clco-fb.clco-fbad{border-left-color:#C47A2A}
S.clco .clco-fb.clco-fok{border-left-color:#1E9C86}
S.clco .clco-fnext{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin:16px 0 0;padding:12px 14px;background:#fff;border:1px solid #DDE2E7;font-size:14px;color:#1E2328}
S.clco .clco-fnext b{width:100%;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#56606A}
S.clco .clco-fnext span{padding:4px 10px;background:#EEF1F4}
S.clco .clco-days{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:8px 0 0}
S.clco .clco-day{position:relative;display:flex;flex-direction:column;gap:3px;padding:24px 0 0;font-size:13.5px;line-height:1.45;color:#56606A}
S.clco .clco-day::before{content:"";position:absolute;left:0;right:-12px;top:7px;height:2px;background:#A9C4DD}
S.clco .clco-day:last-child::before{right:0;background:repeating-linear-gradient(90deg,#A9C4DD 0 6px,transparent 6px 10px)}
S.clco .clco-day i{position:absolute;left:0;top:1px;width:14px;height:14px;border-radius:50%;background:#fff;border:3px solid #2F6FA0;z-index:1}
S.clco .clco-day.clco-dk i{background:#1E2328;border-color:#1E2328;border-radius:0;transform:rotate(45deg);width:12px;height:12px;top:2px}
S.clco .clco-day em{font-style:normal;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#2F4558}
S.clco .clco-day b{font-size:15px;color:#1E2328}
S .clco-cband{display:block;margin:0;padding:0 0 56px;background:#fff}
S .clco-cband>.px-band{padding-top:0;padding-bottom:0}
S .clco-cband .clco.clco-cfee{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:28px;margin:0;padding:28px 30px}
S .clco-cband .clco-big{display:flex;align-items:baseline;gap:10px;margin:4px 0 14px}
S .clco-cband .clco-big b{font-family:Fraunces,Georgia,serif!important;font-size:68px;line-height:1;font-weight:400;color:#1E2328;font-variant-numeric:tabular-nums}
S .clco-cband .clco-big span{font-size:15px;color:#56606A}
S .clco-cband .clco-cfacts{display:grid;gap:8px}
S .clco-cband .clco-cfacts span{display:flex;flex-direction:column;padding:10px 14px;background:#fff;border-left:3px solid #2F6FA0;font-size:14px;color:#56606A}
S .clco-cband .clco-cfacts b{font-size:15.5px;color:#1E2328}
S .clco-cband .clco-h{margin-bottom:14px}
S .clco.clco-vs{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:stretch;padding:0;background:none;border:0;margin:18px 0 22px}
S .clco-vs .clco-vc{background:#fff;border:1px solid #DDE2E7;border-top:3px solid #2F6FA0;padding:14px 16px}
S .clco-vs .clco-vc+.clco-vsor+.clco-vc{border-top-color:#1E9C86}
S .clco-vs .clco-vh{display:flex;align-items:center;gap:10px;margin:0 0 8px}
S .clco-vs .clco-vh svg{width:30px;height:30px;fill:none;stroke:#2F4558;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
S .clco-vs .clco-vh b{font-family:Fraunces,Georgia,serif!important;font-size:21px;font-weight:400;color:#1E2328}
S .clco-vs dl{margin:0;padding:0}
S .clco-vs dt{margin:8px 0 0;padding:6px 0 0;border-top:1px solid #EEF1F4;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#56606A}
S .clco-vs dd{margin:2px 0 0;padding:0;font-size:15px;line-height:1.45;color:#1E2328}
S .clco-vs .clco-vsor{align-self:center;font-family:Fraunces,Georgia,serif!important;font-style:italic;font-size:18px;color:#56606A}
S .clco.clco-sixty{padding:14px 18px}
S .clco-60{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;margin:4px 0 0}
S .clco-60 span.clco-60a,S .clco-60 span.clco-60b{display:flex;flex-direction:column;font-size:13px;color:#56606A;line-height:1.3}
S .clco-60 span.clco-60b{text-align:right}
S .clco-60 b{font-size:15px;color:#1E2328}
S .clco-60t{position:relative;display:block;height:18px;background:#EEF1F4}
S .clco-60t .clco-seg{top:0;height:18px}
S ol.clco-cards{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0 26px;padding:0;list-style:none;counter-reset:clcom}
S ol.clco-cards>li{position:relative;display:block;margin:0;padding:50px 18px 16px;background:#fff;border:1px solid #DDE2E7;border-top:3px solid #2F6FA0;font-size:15.5px;line-height:1.55;color:#3B444C;counter-increment:clcom;list-style:none}
S ol.clco-cards>li::before{content:counter(clcom,decimal-leading-zero);position:absolute;left:18px;top:12px;width:auto;height:auto;margin:0;padding:0;background:none;border:0;border-radius:0;transform:none;font-family:Fraunces,Georgia,serif!important;font-size:28px;line-height:1;font-weight:400;color:#1E2328}
S ol.clco-cards>li::marker{content:""}
S ol.clco-cards>li>b{display:block;margin:0 0 4px;font-size:16.5px;line-height:1.35;color:#1E2328}
S.clco .clco-cols{position:relative}
S.clco .clco-cref{position:absolute;left:0;right:0;bottom:calc((100% - 22px) * var(--f));height:0;border-top:1.5px dashed #56606A;z-index:2;pointer-events:none}
S.clco .clco-cref em{position:absolute;left:2px;bottom:3px;padding:0 3px;background:#F6F8FA;font-style:normal;font-size:12px;line-height:1.3;font-weight:700;color:#1E2328;white-space:nowrap}
S.clco .clco-leg2{margin:16px 0 0}
S.clco .clco-sw.clco-swref{width:18px;height:0;border-top:1.5px dashed #56606A;background:none!important}
S.clco .clco-sw.clco-swdot{width:10px;height:10px;border-radius:50%}
S.clco .clco-ystrip{display:block;margin:2px 0 0}
S.clco .clco-yrow{display:grid;grid-template-columns:150px minmax(0,1fr) 64px;align-items:center;gap:12px;padding:7px 0;border-top:1px solid #E4E7EA}
S.clco .clco-yrow.clco-yax{padding:0;border-top:0}
S.clco .clco-yax .clco-rtaxis{margin:0 8px 2px;border-bottom:0}
S.clco .clco-yl{display:flex;flex-direction:column;min-width:0;line-height:1.25}
S.clco .clco-yl a{font-size:14.5px;font-weight:700;color:#1E2328;text-decoration:none}
S.clco .clco-yl a:hover{text-decoration:underline}
S.clco .clco-yl span{font-size:12.5px;color:#56606A}
S.clco .clco-ytk{position:relative;height:24px;margin:0 8px;background:repeating-linear-gradient(90deg,#E4E7EA 0 1px,transparent 1px 25%)}
S.clco .clco-yr{position:absolute;top:9px;height:6px;background:#D6E3EF;border-radius:3px;transform-origin:0 50%}
S.clco .clco-yd{position:absolute;top:50%;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:#77A2C8;box-shadow:0 0 0 2px #fff}
S.clco .clco-yd.clco-ytop{width:14px;height:14px;margin:-7px 0 0 -7px;background:#2F6FA0;z-index:1}
S.clco .clco-yv{display:flex;flex-direction:column;line-height:1.2}
S.clco .clco-yv b{font-size:15px;font-weight:700;color:#1E2328;font-variant-numeric:tabular-nums}
S.clco .clco-yv span{font-size:12.5px;color:#56606A}
S.clco .clco-end.clco-end-up{margin-bottom:-6px}
S.clco .clco-end.clco-end-dn{margin-bottom:-12px}
S.clco .clco-sw.clco-swband{background:#B8C2CC;opacity:.75;height:10px}
S.clco .clco-hx{position:absolute;top:0;bottom:0;width:1px;margin-left:-.5px;z-index:1;pointer-events:none}
S.clco .clco-hx.clco-on{background:repeating-linear-gradient(#56606A 0 3px,transparent 3px 6px)}
S.clco [data-tipbox]{cursor:default;touch-action:manipulation}
S.clco .clco-yd.clco-on{transform:scale(1.5);z-index:3;background:#24557C}
S.clco .clco-colw.clco-on .clco-col{box-shadow:inset 0 0 0 2px #24557C}
S.clco .clco-mk.clco-on,S.clco .clco-pay.clco-on{box-shadow:0 0 0 2px #fff,0 0 0 4px #56606A}
S .clco-tip{position:absolute;z-index:2147483000;max-width:260px;padding:6px 10px;background:#1E2328;color:#fff;font:600 13px/1.4 "DM Sans",Inter,system-ui,sans-serif;border-radius:0;pointer-events:none;box-shadow:0 4px 14px rgba(30,35,40,.18);transition:opacity .12s}
S .clco-tip[hidden]{display:none!important}
S.clco .clco-yall{display:block;margin:14px 0 0;padding:0;border-top:1px solid #DDE2E7}
S.clco .clco-yall>summary{display:flex;align-items:center;gap:8px;padding:10px 0;cursor:pointer;list-style:none;font-size:14.5px;font-weight:700;color:#1E2328}
S.clco .clco-yall>summary::-webkit-details-marker{display:none}
S.clco .clco-yall>summary::before{content:"";flex:none;width:8px;height:8px;border-right:2px solid #2F4558;border-bottom:2px solid #2F4558;transform:rotate(-45deg);transition:transform .2s}
S.clco .clco-yall[open]>summary::before{transform:rotate(45deg)}
S.clco .clco-yall>summary:focus-visible{outline:2px solid #2F6FA0;outline-offset:2px}
S.clco .clco-ylist{columns:3 220px;column-gap:24px;margin:4px 0 0}
S.clco .clco-yt{break-inside:avoid;margin:0 0 14px}
S.clco .clco-yt>b{display:block;margin:0 0 4px;font-size:14px}
S.clco .clco-yt>b a{color:#1E2328}
S.clco .clco-yt ul{margin:0;padding:0;list-style:none}
S.clco .clco-yt li{display:flex;justify-content:space-between;gap:10px;margin:0;padding:3px 0;border-bottom:1px solid #EEF1F4;font-size:13px;line-height:1.35;color:#56606A;list-style:none}
S.clco .clco-yt li::before,S.clco .clco-yt li::marker{content:none}
S.clco .clco-yt li em{font-style:normal;font-weight:700;color:#1E2328;font-variant-numeric:tabular-nums}
S.clco .clco-gcols{display:none}
S.clco .clco-gx{font-weight:inherit}
S.clco-pre .clco-bar,S.clco-pre .clco-seg,S.clco-pre .clco-run,S.clco-pre .clco-gz1,S.clco-pre .clco-gl1,S.clco-pre .clco-gl2,S.clco-pre .clco-yr{transform:scaleX(0)}
S.clco-pre .clco-col{transform:scaleY(0)}
S.clco-pre .clco-clip{clip-path:inset(0 100% 0 0)}
S.clco-pre .clco-cnt,S.clco-pre .clco-dot,S.clco-pre .clco-end,S.clco-pre .clco-pg,S.clco-pre .clco-day,S.clco-pre .clco-tile,S.clco-pre .clco-yd{opacity:0}
S.clco-go .clco-bar,S.clco-go .clco-seg,S.clco-go .clco-run,S.clco-go .clco-gz1,S.clco-go .clco-gl1,S.clco-go .clco-gl2,S.clco-go .clco-col,S.clco-go .clco-yr{transition:transform .7s cubic-bezier(.22,.8,.3,1);transition-delay:calc(var(--i,0) * 60ms)}
S.clco-go .clco-clip{transition:clip-path .8s cubic-bezier(.4,.1,.3,1)}
S.clco-go .clco-dot,S.clco-go .clco-end{transition:opacity .3s .6s}
S.clco-go .clco-pg,S.clco-go .clco-day,S.clco-go .clco-tile{transition:opacity .5s ease-out;transition-delay:calc(var(--i,0) * 90ms)}
S.clco-go .clco-yd{transition:opacity .4s ease-out;transition-delay:calc(200ms + var(--i,0) * 70ms)}
@media (max-width:760px){
S.clco{padding:18px 16px 16px;margin:24px 0 26px}
S.clco .clco-h{font-size:21px}
S.clco .clco-tiles.clco-t3{grid-template-columns:1fr 1fr}
S.clco .clco-tile>b{font-size:27px}
S.clco .clco-two{grid-template-columns:1fr}
S.clco .clco-grow2{grid-template-columns:minmax(0,1fr);gap:1px;margin:0 0 7px}
S.clco .clco-gl{font-size:12.5px}
S.clco .clco-bar{width:calc((100% - 92px) * var(--f))}
S.clco .clco-fall .clco-bar{margin-left:calc((100% - 92px) * var(--x))}
S.clco .clco-wide .clco-bar{width:calc((100% - 124px) * var(--f))}
S.clco .clco-steps,S.clco-faq .clco-steps{grid-template-columns:1fr 1fr}
S.clco .clco-journey{grid-template-columns:1fr 1fr 1fr;gap:14px 0}
S.clco .clco-pmap{grid-template-columns:1fr 1fr}
S.clco .clco-lane{grid-template-columns:1fr}
S.clco .clco-lw{padding:8px 14px}
S.clco .clco-lb{grid-template-columns:1fr}
S.clco .clco-lb em{justify-self:start}
S.clco .clco-flow{grid-template-columns:1fr}
S.clco .clco-days{grid-template-columns:1fr;gap:0}
S.clco .clco-day{padding:0 0 14px 28px}
S.clco .clco-day::before{left:6px;right:auto;top:14px;bottom:0;width:2px;height:auto}
S.clco .clco-day:last-child::before{display:none}
S.clco .clco-day i{top:2px}
S.clco .clco-line{grid-template-columns:38px 1fr}
S.clco .clco-lp{margin-right:58px;height:200px}
S.clco .clco-ly{height:200px}
S.clco .clco-lx{margin-right:58px}
S.clco .clco-ref{white-space:normal;max-width:120px}
S.clco .clco-lx span:nth-child(2),S.clco .clco-lx span:nth-child(4){display:none}
S.clco .clco-wk{display:none}
S.clco .clco-cols{gap:3px}
S.clco .clco-cv{font-size:10.5px}
S.clco .clco-yrow{grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;padding:8px 0 6px}
S.clco .clco-yl{grid-column:1;grid-row:1;flex-direction:row;align-items:baseline;gap:8px}
S.clco .clco-yv{grid-column:2;grid-row:1;flex-direction:row;align-items:baseline;gap:6px}
S.clco .clco-ytk{grid-column:1/-1;grid-row:2;margin:0 6px}
S.clco .clco-yax>div:not(.clco-rtaxis){display:none}
S.clco .clco-yax .clco-rtaxis{grid-column:1/-1;grid-row:1;margin:0 6px 2px}
S.clco .clco-yl span,S.clco .clco-yv span{font-size:12px}
S.clco .clco-yd{width:8px;height:8px;margin:-4px 0 0 -4px}
S.clco .clco-yd.clco-ytop{width:12px;height:12px;margin:-6px 0 0 -6px}
S .clco-cband .clco.clco-cfee{grid-template-columns:1fr;padding:20px 16px;gap:18px}
S .clco-cband .clco-big b{font-size:56px}
S .clco.clco-vs{grid-template-columns:1fr}
S .clco-vs .clco-vsor{justify-self:center}
S ol.clco-cards{grid-template-columns:1fr}
S.clco-gloss .bj-gl,S.clco-gloss dl.bj-gl{grid-template-columns:1fr}
S .clco-gbar nav.clco-az{grid-template-columns:repeat(9,minmax(0,1fr))}
S .clco-gbar nav.clco-az>a,S .clco-gbar nav.clco-az>span{height:38px}
S.clco-faq details.bj-q>summary h3{font-size:16.5px}
S.clco .clco-pin{font-size:11.5px}
S.clco .clco-pin b{font-size:13.5px}
S.clco .clco-pin.clco-p3 b{font-size:12.5px}
S.clco .clco-journey{gap:14px 12px}
S.clco .clco-journey>li::before{right:-12px}
S .clco.clco-sixty{padding:14px 16px}
S .clco-60{grid-template-columns:1fr 1fr;gap:6px 10px}
S .clco-60 span.clco-60t{grid-column:1/-1;grid-row:2}
S .clco-60 span.clco-60a{grid-column:1;grid-row:1}
S .clco-60 span.clco-60b{grid-column:2;grid-row:1}
S.clco .clco-grp .clco-gcols{display:grid;grid-template-columns:70px repeat(3,minmax(0,1fr));gap:8px;align-items:start;margin:0 0 6px;font-size:12px;line-height:1.25;color:#56606A}
S.clco .clco-grp .clco-gcols span{display:flex;flex-direction:column;gap:4px}
S.clco .clco-grp .clco-gcols .clco-sw{width:100%;height:4px}
S.clco .clco-grp .clco-gset{display:grid;grid-template-columns:70px repeat(3,minmax(0,1fr));gap:8px;align-items:end;padding:8px 0;border-top:1px solid #E4E7EA}
S.clco .clco-grp .clco-gset+.clco-gset{margin-top:0}
S.clco .clco-grp .clco-gh{margin:0;font-size:13px;align-self:center}
S.clco .clco-grp .clco-gx{display:none}
S.clco .clco-grp .clco-grow2{display:block;margin:0}
S.clco .clco-grp .clco-gl{display:none}
S.clco .clco-grp .clco-trk{flex-direction:column-reverse;align-items:flex-start;gap:3px;min-height:0}
S.clco .clco-grp .clco-bar{width:calc(100% * var(--f));height:10px}
S.clco .clco-grp .clco-val{font-size:13.5px}
S.clco[data-clco="sdlt"] .clco-leg{display:none}
}
@media (max-width:380px){S.clco .clco-tiles.clco-t3{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){S.clco,S.clco *,S.clco-faq *,S.clco-gloss *,S .clco-gbar *,S .bj-pl>li,S .clco-tip{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
`;

const CL_CO_JS = `(function(){if(window.__clco)return;window.__clco=1;var d=document;
function ready(f){if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',f);else f();}
function fmt(n,dec){var s=dec?n.toFixed(dec):String(Math.round(n));var p=s.split('.');p[0]=p[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');return p.join('.');}
function count(f){[].forEach.call(f.querySelectorAll('.clco-cnt[data-n]'),function(el){var n=+el.getAttribute('data-n'),dec=+(el.getAttribute('data-d')||0),pre=el.getAttribute('data-p')||'',suf=el.getAttribute('data-s')||'',fin=el.textContent,t0=null;if(!(n>0))return;function step(t){if(t0===null)t0=t;var k=Math.min(1,(t-t0)/750),e=1-Math.pow(1-k,3);el.textContent=k<1?pre+fmt(n*e,dec)+suf:fin;if(k<1)requestAnimationFrame(step);}el.textContent=pre+fmt(0,dec)+suf;requestAnimationFrame(step);});}
function motion(){var figs=[].slice.call(d.querySelectorAll('.clco-anim'));if(!figs.length)return;var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;if(rm||!('IntersectionObserver' in window))return;
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);var f=e.target;requestAnimationFrame(function(){f.classList.remove('clco-pre');f.classList.add('clco-go');count(f);});});},{threshold:0.15});
figs.forEach(function(f){var r=f.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)return;f.classList.add('clco-pre');io.observe(f);});}
function tips(){var boxes=[].slice.call(d.querySelectorAll('.clco [data-tipbox]'));if(!boxes.length)return;var tip=d.createElement('div');tip.className='clco-tip';tip.setAttribute('aria-hidden','true');tip.hidden=true;d.body.appendChild(tip);var on=null,pinned=false;
function hide(){tip.hidden=true;if(on)on.classList.remove('clco-on');on=null;pinned=false;}
function show(el){if(on!==el){if(on)on.classList.remove('clco-on');on=el;el.classList.add('clco-on');tip.textContent=el.getAttribute('data-tip');}tip.hidden=false;var r=el.getBoundingClientRect(),tw=tip.offsetWidth,th=tip.offsetHeight,vw=d.documentElement.clientWidth,x=r.left+r.width/2-tw/2;x=Math.max(8,Math.min(vw-tw-8,x));var y=r.top-th-8;if(y<8)y=r.bottom+8;tip.style.left=(x+pageXOffset)+'px';tip.style.top=(y+pageYOffset)+'px';}
function near(box,cx,cy){var best=null,bd=1e9;[].forEach.call(box.querySelectorAll('[data-tip]'),function(m){var r=m.getBoundingClientRect(),dd=Math.abs(r.left+r.width/2-cx)+(r.height<40?Math.abs(r.top+r.height/2-cy):0);if(dd<bd){bd=dd;best=m;}});return bd<=Math.max(28,box.getBoundingClientRect().width/16)?best:null;}
boxes.forEach(function(box){box.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||pinned)return;var m=near(box,e.clientX,e.clientY);if(m)show(m);else hide();});box.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&!pinned)hide();});box.addEventListener('click',function(e){var m=near(box,e.clientX,e.clientY);if(!m)return;e.stopPropagation();if(on===m&&pinned){hide();return;}show(m);pinned=true;});});
d.addEventListener('click',function(){if(pinned)hide();});addEventListener('resize',hide);d.addEventListener('keydown',function(e){if(e.key==='Escape')hide();});}
function unhide(el){var x=el,hid=false;for(;x&&x!==d.body;x=x.parentElement){if(x.hidden){hid=true;break;}}if(!hid)return false;[].forEach.call(d.querySelectorAll('.clco-faqbar input,.clco-gbar input'),function(i){if(i.value){i.value='';i.dispatchEvent(new Event('input'));}});var a=d.querySelector('.clco-fchips [data-f="all"]');if(a&&a.getAttribute('aria-current')!=='true')a.click();return true;}
function openHash(){var h=location.hash;if(!h||h.length<2)return;var el;try{el=d.getElementById(decodeURIComponent(h.slice(1)));}catch(e){return;}if(!el)return;var p=el.closest?el.closest('details'):null;if(p&&!p.open){p.open=true;}if(unhide(el)){requestAnimationFrame(function(){el.scrollIntoView({block:'start'});});}}
function faq(){var w=d.querySelector('.clco-faqbar');if(!w)return;var secs=[].slice.call(d.querySelectorAll('.clco-fsec')),chips=[].slice.call(w.querySelectorAll('[data-f]')),tools=w.querySelector('.clco-ftools'),inp=w.querySelector('input'),none=w.querySelector('.clco-none'),btn=w.querySelector('.clco-fall-btn'),gl=d.querySelector('[data-clco="faq-glance"]'),cur='all';if(!inp||!btn)return;if(tools)tools.hidden=false;
function apply(){var q=(inp.value||'').trim().toLowerCase(),shown=0;secs.forEach(function(s){var on=cur==='all'||s.getAttribute('data-s')===cur,n=0;[].forEach.call(s.querySelectorAll('details'),function(dt){var m=!q||dt.textContent.toLowerCase().indexOf(q)>-1;dt.hidden=!(on&&m);if(on&&m){n++;if(q&&q.length>2)dt.open=true;}});s.hidden=!n;shown+=n;});if(gl)gl.hidden=!!q||cur!=='all';none.hidden=shown>0;chips.forEach(function(c){c.setAttribute('aria-current',c.getAttribute('data-f')===cur?'true':'false');});}
chips.forEach(function(c){c.addEventListener('click',function(e){e.preventDefault();cur=c.getAttribute('data-f');apply();if(cur!=='all'){var s=d.querySelector('.clco-fsec[data-s="'+cur+'"] details');if(s&&!q0())s.open=true;}var top=w.getBoundingClientRect().top;if(top<0)w.scrollIntoView({block:'start'});});});
function q0(){return (inp.value||'').trim();}
inp.addEventListener('input',apply);
btn.addEventListener('click',function(){var open=btn.getAttribute('aria-pressed')!=='true';[].forEach.call(d.querySelectorAll('.clco-faq details.bj-q'),function(x){if(!x.hidden)x.open=open;});btn.setAttribute('aria-pressed',open?'true':'false');btn.textContent=open?'Close all answers':'Open all answers';});}
function gloss(){var g=d.querySelector('.clco-gbar');if(!g)return;var inp=g.querySelector('input'),gt=g.querySelector('.clco-gtools'),cnt=g.querySelector('.clco-gcount'),none=g.querySelector('.clco-none'),body=d.querySelector('.clco-gloss');if(!inp||!body)return;if(gt)gt.hidden=false;var total=body.querySelectorAll('.bj-gl>div').length;
inp.addEventListener('input',function(){var q=(inp.value||'').trim().toLowerCase(),n=0;[].forEach.call(body.querySelectorAll('.bj-gl'),function(dl){var k=0;[].forEach.call(dl.children,function(t){var m=!q||t.textContent.toLowerCase().indexOf(q)>-1;t.hidden=!m;if(m)k++;});dl.hidden=!k;var h=dl.previousElementSibling;if(h&&h.tagName==='H2')h.hidden=!k;n+=k;});cnt.textContent=q?(n+' of '+total+' terms'):(total+' terms');none.hidden=n>0;});}
ready(function(){try{motion();}catch(e){}try{tips();}catch(e){}try{faq();}catch(e){}try{gloss();}catch(e){}try{openHash();}catch(e){}window.addEventListener('hashchange',function(){try{openHash();}catch(e){}});});})();`;

const CL_CO_PAGES = {
  "/faq": clCoFaq,
  "/glossary": clCoGlossary,
  "/our-promise": clCoPromise,
  "/commercial": clCoCommercial,
  "/landlords-and-investors": clCoLandlords,
  "/developers-and-land": clCoDevelopers,
  "/guides/auction-seller-fees-compared": clCoSellerFees,
  "/guides/estate-agent-fees-solihull-compared": clCoSolihull,
  "/guides/auction-buyer-fees-compared": clCoBuyerFees,
  // open-market range: the page's own words where it gives one (12 to 20 weeks on the exchange guide, three to four
  // months on the how-to-buy guide); otherwise the /faq wording, three to four months
  "/guides/after-the-hammer-falls": clCoRoutesPage('<h2 id="s1">', [13, 17], "three to four months"),
  "/guides/exchange-and-completion-explained": clCoRoutesPage('<h2 id="s4">', [12, 20], "12 to 20 weeks"),
  "/guides/how-to-buy-a-house-step-by-step": clCoRoutesPage('<h2 id="s9">', [13, 17], "three to four months"),
  // after the three numbered stages, before the worked example
  "/guides/how-a-property-auction-works-solihull": clCoRoutesPage('<h2 id="s3">', [13, 17], "three to four months", '<div class="example">'),
  "/guides/buying-at-auction-with-a-mortgage": clCoRoutesPage('<h2 id="g2">', [13, 17], "three to four months"),
  "/guides/first-time-buyer-guide": clCoFtb,
  "/guides/stamp-duty-in-england": clCoStamp,
  "/guides/guide-price-vs-reserve-price": clCoReserve,
  "/guides/cost-of-holding-an-empty-property": clCoEmpty,
  "/guides/capital-gains-tax-when-you-sell": clCoCgt,
  "/guides/auction-id-checks": clCoIdChecks,
  "/guides/freehold-leasehold-at-auction": clCoLease,
  "/guides/if-an-auction-sale-falls-through": clCoFallsThrough,
  "/guides/first-time-auction-buyer-mistakes": clCoMistakes,
  "/guides/reservation-agreement-explained": clCoReservation
};

// The CSS and script are served once as cacheable files (the block sends CL_ASSETS with max-age=3600). The ?v= value
// changes whenever either file changes, so a cached old copy is never used with new markup.
const CL_CO_CSS_TEXT = CL_CO_CSS.replace(/(^|[,{])S(?=[ .])/gm, "$1html body:not(#clco-a):not(#clco-b) ");
const CL_CO_VER = (function () { let a = 0; const s = CL_CO_CSS_TEXT + CL_CO_JS; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) % 1000000007; return a.toString(36); })();
CL_ASSETS["/_cl/content.css"] = ["text/css; charset=utf-8", CL_CO_CSS_TEXT];
CL_ASSETS["/_cl/content.js"] = ["text/javascript; charset=utf-8", CL_CO_JS];

CL_PARTS.push(function clCoRun(path, html) {
  try {
    if (typeof html !== "string" || html.indexOf("data-clco=") !== -1 || html.indexOf('id="clco-css"') !== -1) return html;
    const p = path.length > 1 ? path.replace(/\/+$/, "") : path;
    const fn = CL_CO_PAGES[p];
    if (!fn) return html;
    const out = fn(html);
    if (typeof out !== "string" || out === html || out.indexOf("clco") === -1) return html;
    const css = '<link rel="stylesheet" id="clco-css" href="/_cl/content.css?v=' + CL_CO_VER + '">';
    const js = '<script id="clco-js" src="/_cl/content.js?v=' + CL_CO_VER + '" defer></script>';
    const h1 = out.indexOf("</head>"), b1 = out.lastIndexOf("</body>");
    if (h1 < 0 || b1 < h1) return html;
    return out.slice(0, h1) + css + out.slice(h1, b1) + js + out.slice(b1);
  } catch (e) { return html; }
});
// ---- part: towns.js ----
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
// ---- part: x-engage.js ----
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

// ---- Look change from the site review (owner's yes, 23 Dec 2026 20:40): the fee notes shown under their bars on touch
// screens. The pause button on the homepage film was removed the same evening (owner, 21:41): don't add it back. /how-we-market-auction keeps its gavel photo (owner, 20:59).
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
// ---- part: z-quick.js ----
// Chart lift part "quick" (23 Dec 2026). The owner: "make sure people arent just reading/seeing long texts ... it needs to
// have useful info on". Turns the text-heavy pages into quick reads without removing a word:
//  - /guides/*: key figures at the top (CL_Q_FACTS), each section keeps its main sentence and lists, longer paragraphs open
//    under "Read more" (native <details>, so search engines and find-in-page still see them), checklists can be ticked off (nothing is stored);
//  - /how-we-market, -commercial, -auction: a "what you pay us" slider with our published fees, shorter sections, questions
//    that open on tap;
//  - /auction-help: questions that open on tap, with a search box;
//  - /our-promise: the twelve promises open on tap; /about and /landlords-and-investors: key figures, shorter sections.
// Contract: string work only, idempotent (data-clq), never throws. Runs after every other part (file name order).
// A key figure is only shown while the page itself still states it (third value = text that must be on the page).

const CL_Q_FACTS = {
  "how-to-buy-a-house-step-by-step": [["3 to 4 months", "Usual time from accepted offer to completion", "three to four months"], ["10%", "Usual deposit, paid when contracts are exchanged", "usually 10% of the price"], ["£0", "Stamp duty for a first-time buyer on a home up to £300,000", "pay none on homes up to £300,000"], ["£60", "All we charge a buyer, for the ID checks", "£60 per purchase"]],
  "buying-a-rural-home-in-staffordshire": [["Drains", "Ask if it is a septic tank, treatment plant or cesspit, and who pays for any upgrade", "septic tank"], ["Water", "Mains or private supply? Ask for the latest water test", "latest water test"], ["Access", "Check your legal right to use the lane, and who maintains it", "legal right to use it"], ["Level 3", "The survey to choose for an older or unusual home", "Level 3 survey"]],
  "pre-auction-offers-and-unsold-lots": [["10%", "Deposit on an accepted early offer for a traditional lot, with exchange straight away", "a 10% deposit"], ["28 days", "To exchange on a conditional lot, after the reservation fee", "28 days to exchange"], ["£0", "New entry fee when an unsold lot is re-entered once with us", "re-entered once without a new entry fee"]],
  "first-time-buyer-guide": [["5%", "The smallest deposit most lenders want", "at least 5% of the price"], ["£0", "Stamp duty on the first £300,000 of a home costing up to £500,000", "first £300,000 of a home costing up to £500,000"], ["25%", "Added to Lifetime ISA savings, up to £1,000 a year", "government adds 25%"]],
  "after-the-hammer-falls": [["12 noon", "Next working day: the rest of the 10% deposit is due on a traditional lot", "12 noon on the next working day"], ["£2,400", "Buyer fee on a traditional lot, plus the £235 admin fee", "£2,400"], ["3.6%", "Reservation fee on a conditional lot, minimum £6,000", "3.6% reservation fee"], ["14 days", "To pay Stamp Duty after completion", "within 14 days"]],
  "guide-price-vs-reserve-price": [["Guide", "Published. Shows where bidding is expected to start", "where bidding is expected to start"], ["Reserve", "Confidential. The least the seller will accept", "confidential minimum the seller will accept"], ["10%", "The most a reserve can sit above a single-figure guide", "no more than 10% above a single-figure guide"]],
  "selling-a-house-in-stoke-on-trent": [["£150,767", "Average Stoke-on-Trent price, September 2026", "£150,767 in September 2026"], ["1.2%", "Our fee, paid on completion", "1.2% of the sale price"], ["£1,800", "What that is on a £150,000 sale", "the fee is £1,800"], ["72 hours", "To get your written valuation after our visit", "within 72 hours of the visit"]],
  "selling-a-rental-or-hmo-in-stoke-on-trent": [["3 to 6 sharers", "Turning a family house into a small HMO now needs planning permission", "three to six unrelated people"], ["5 or more", "People from two or more households: an HMO licence is needed", "five or more people from two or more households"], ["1 May 2026", "Section 21 notices ended", "Since 1 May 2026"]],
  "buying-at-auction-with-a-mortgage": [["28 days", "To exchange on a conditional lot, so there is time for a mortgage offer", "28 days to exchange"], ["About 4 weeks", "To complete on a traditional lot", "About 4 weeks to completion"], ["10%", "Of the price at exchange, plus the fees", "10% of the price at exchange"]],
  "buying-a-home-in-stoke-on-trent": [["Six towns", "Tunstall, Burslem, Hanley, Stoke, Fenton and Longton", "Tunstall, Burslem, Hanley, Stoke, Fenton and Longton"], ["M6 J15 and J16", "Joined by the A500, which runs through the city", "junctions 15 and 16"], ["£60", "All we charge a buyer, for the ID checks", "£60 per purchase"]],
  "what-happens-on-auction-day": [["Addendum", "Read it first. It lists late changes and is part of the contract", "forms part of the contract"], ["Free", "Set an automatic maximum bid online", "automatic maximum bid for free"], ["£115", "A lot for us to bid by phone or proxy, only if you win", "£115 a lot"]]
};

function clQStrip(s) { return String(s).replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, "x").replace(/\s+/g, " ").trim(); }
function clQWords(s) { const t = clQStrip(s); return t ? t.split(" ").length : 0; }
// Splits a run of HTML into its top-level pieces: {tag, open, html}. Loose text and comments are pieces with tag "".
function clQBlocks(s) {
  const out = [], re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g, voids = /^(img|br|hr|input|source|wbr|col|meta|link|area|embed|track)$/i;
  let depth = 0, start = 0, last = 0, tag = "", open = "", m;
  while ((m = re.exec(s))) {
    if (!m[2]) continue;
    const t = m[2].toLowerCase();
    if (m[1]) { depth--; if (depth < 0) return null; if (depth === 0) { out.push({ tag: tag, open: open, html: s.slice(start, re.lastIndex) }); last = re.lastIndex; } continue; }
    const selfClosed = voids.test(t) || /\/\s*$/.test(m[3]);
    if (depth === 0) { if (m.index > last) out.push({ tag: "", open: "", html: s.slice(last, m.index) }); start = m.index; tag = t; open = m[0]; }
    if (selfClosed) { if (depth === 0) { out.push({ tag: t, open: m[0], html: m[0] }); last = re.lastIndex; } continue; }
    if (t === "script" || t === "style") {
      const e = s.toLowerCase().indexOf("</" + t, re.lastIndex); if (e < 0) return null;
      re.lastIndex = s.indexOf(">", e) + 1;
      if (depth === 0) { out.push({ tag: t, open: m[0], html: s.slice(start, re.lastIndex) }); last = re.lastIndex; }
      continue;
    }
    depth++;
  }
  if (depth !== 0) return null;
  if (last < s.length) out.push({ tag: "", open: "", html: s.slice(last) });
  return out;
}
// The inside of the element whose opening tag ends at i: index of its closing tag.
function clQEnd(s, i, tag) {
  const re = new RegExp("<(/?)" + tag + "\\b(?:\"[^\"]*\"|'[^']*'|[^'\">])*>|<(script|style)\\b[\\s\\S]*?</\\2>", "gi"); re.lastIndex = i;
  let d = 1, m;
  while ((m = re.exec(s))) { if (m[2]) continue; d += m[1] ? -1 : 1; if (d === 0) return m.index; }
  return -1;
}
// Splits a paragraph's inner HTML after its first sentence, outside any tag. A very short first sentence takes the next one
// with it. Returns [first, rest] or null.
function clQLead(inner) {
  const re = /<(\/?)([a-z][a-z0-9]*)\b[^>]*>|([.?!])(?=\s+(?:<[a-z]+[^>]*>)?["\u201c\u2018£A-Z0-9])/g;
  let depth = 0, m;
  while ((m = re.exec(inner))) {
    if (m[2]) { if (m[2] !== "br") depth += m[1] ? -1 : 1; continue; }
    if (depth) continue;
    const a = inner.slice(0, m.index + 1);
    if (/\b(?:e\.g|i\.e|etc|vs|No|St|Mr|Mrs|Dr)\.$/.test(clQStrip(a))) continue;
    if (clQWords(a) < 9) continue;
    const b = inner.slice(m.index + 1).trim();
    return b ? [a, b] : null;
  }
  return null;
}
function clQMore(html, about) { return '<details class="clq-more"><summary><span class="clq-a">Read more</span><span class="clq-b">Show less</span><span class="clq-vh"> about ' + about + '</span></summary><div class="clq-in">' + html + "</div></details>"; }

// One section (everything between two h2 headings): the first sentence stays, runs of plain paragraphs fold.
function clQSection(blocks, about, min) {
  let out = "", run = "", lead = false;
  const flush = function () { if (!run) return; out += clQWords(run) >= min ? clQMore(run, about) : run; run = ""; };
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.tag === "" && !b.html.trim()) { if (run) run += b.html; else out += b.html; continue; }
    if (b.tag === "h3") { flush(); out += b.html; lead = false; continue; } // each sub-heading keeps its own main sentence
    const plain = b.tag === "p" && b.open === "<p>";
    let nx = i + 1; while (nx < blocks.length && blocks[nx].tag === "" && !blocks[nx].html.trim()) nx++;
    const intro = plain && nx < blocks.length && /^(ul|ol|table|div|figure)$/.test(blocks[nx].tag) && /(?::|these\.)\s*$/.test(clQStrip(b.html));
    if (!plain || intro) { flush(); out += b.tag === "ul" ? clQList(b.html) : b.html; if (b.tag !== "style" && b.tag !== "script") lead = lead || intro || /^(ul|ol)$/.test(b.tag); continue; }
    if (!lead) {
      lead = true;
      const inner = b.html.slice(3, -4), sp = clQLead(inner);
      if (sp) { out += "<p>" + sp[0] + "</p>"; run += "<p>" + sp[1] + "</p>"; } else out += b.html;
      continue;
    }
    run += b.html;
  }
  flush();
  return out;
}
// A long list whose items all start with a bold label: the label shows, the explanation opens on tap.
function clQList(html) {
  const m = /^<ul>([\s\S]*)<\/ul>$/.exec(html.trim()); if (!m || clQWords(html) < 75) return html;
  const items = clQBlocks(m[1]); if (!items) return html;
  const li = items.filter(function (b) { return b.tag; }); if (li.length < 3) return html;
  const parts = [];
  for (const b of li) {
    const k = /^<li>\s*<(b|strong)>([\s\S]*?)<\/\1>([\s\S]*)<\/li>$/.exec(b.html);
    if (!k || clQWords(k[2]) > 9) return html;
    const rest = k[3].replace(/^\s*[:.]\s*/, "").trim();
    if (clQWords(rest) < 4) return html;
    parts.push([k[2].replace(/[.:]\s*$/, ""), rest.replace(/^[a-z]/, function (c) { return c.toUpperCase(); })]);
  }
  return '<div class="clq-list">' + parts.map(function (p) { return "<details><summary>" + p[0] + '</summary><div class="clq-in"><p>' + p[1] + "</p></div></details>"; }).join("") + "</div>";
}
function clQFacts(slug, html) {
  const text = clQStripKeep(html), f = (CL_Q_FACTS[slug] || []).filter(function (x) { return text.indexOf(x[2]) !== -1; });
  if (f.length < 2) return "";
  return '<section class="clq-facts" aria-label="Key facts"><p class="clq-k">In short</p><div class="clq-fg clq-n' + f.length + '">' + f.map(function (x) { return '<div><b>' + x[0] + "</b><span>" + x[1] + "</span></div>"; }).join("") + "</div></section>";
}
function clQStripKeep(s) { return String(s).replace(/<[^>]+>/g, "").replace(/&pound;/g, "£").replace(/&#39;|&rsquo;/g, "'").replace(/\s+/g, " "); }

// Guides that are checklists from top to bottom: every plain list on them can be ticked off.
const CL_Q_TICK = ["what-to-check-at-a-viewing", "questions-to-ask-the-estate-agent", "legal-pack-checklist-for-buyers", "paperwork-before-marketing", "preparing-your-home-for-viewings"];
// The heading is marked, not the list: the pictures script rebuilds plain lists in the browser, so quick.js marks the lists after
// the page has loaded. Without JavaScript they stay ordinary bullets.
function clQGuide(html, slug) {
  const open = '<div class="prose">', i = html.indexOf(open); if (i < 0 || html.indexOf(open, i + 5) !== -1) return html;
  const a = i + open.length, e = clQEnd(html, a, "div"); if (e < 0) return html;
  const body = html.slice(a, e), blocks = clQBlocks(body); if (!blocks) return html;
  let out = "", sec = [], about = "", folded = 0;
  const flush = function () {
    if (!about) { out += sec.map(function (b) { return b.html; }).join(""); sec = []; return; }
    if (/checklist/i.test(about) || CL_Q_TICK.indexOf(slug) !== -1) out += sec.map(function (b) { return b.html; }).join("");
    else out += clQSection(sec, about, 22);
    sec = [];
  };
  for (const b of blocks) { if (b.tag === "h2") { flush(); about = clQStripKeep(b.html).trim(); out += /checklist/i.test(about) || CL_Q_TICK.indexOf(slug) !== -1 ? b.html.replace(/^<h2/, "<h2 data-clq-ticks") : b.html; } else sec.push(b); }
  flush();
  folded = out.split('class="clq-more"').length + out.split('class="clq-list"').length - 2;
  const facts = clQFacts(slug, body);
  if (!folded && !facts && out.indexOf("data-clq-ticks") === -1) return html;
  const all = folded > 1 ? '<p class="clq-allp"><button type="button" class="clq-all" aria-pressed="false" hidden>Open the full guide</button></p>' : "";
  return html.slice(0, i) + '<div class="prose" data-clq="guide">' + facts + all + out + html.slice(e);
}

// ---------- what you pay us ----------
const CL_Q_PAY = {
  "/how-we-market": { t: "What you would pay us", s: "Slide to your sale price. Every figure includes VAT.", p: 250000, lo: 50000, hi: 1000000, st: 5000, k: "home",
    rows: [["When you instruct us", "£0"], ["If your home does not sell", "£0"], ["If you withdraw in the first 12 weeks", "£360"]], big: ["Our fee when the sale completes", "1.2% of the sale price"] },
  "/how-we-market-commercial": { t: "What you would pay us", s: "Slide to your sale price. Every figure includes VAT.", p: 400000, lo: 50000, hi: 2000000, st: 10000, k: "com",
    rows: [["When you instruct us", "£0"], ["Smallest fee", "£6,000"], ["Agreement", "26 weeks, then four weeks\u2019 notice"]], big: ["Our fee when the sale completes", "2.4% of the sale price, minimum £6,000"] },
  "/how-we-market-auction": { t: "What you would pay us", s: "Slide to the price your lot might reach. Every figure includes VAT.", p: 180000, lo: 30000, hi: 1000000, st: 5000, k: "auc",
    rows: [["Entry fee, when you list", "£350"], ["Seller fee if the lot does not sell", "£0"], ["If you withdraw after it goes live", "£600"]], big: ["Traditional auction", "£350 entry fee plus 1.5%, minimum £2,100"], big2: ["Conditional auction", "£350 entry fee, no commission"] }
};
function clQGbp(n) { return "£" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
function clQFee(k, p) { return k === "home" ? p * 0.012 : k === "com" ? Math.max(6000, p * 0.024) : 350 + Math.max(2100, p * 0.015); }
function clQPay(path) {
  const c = CL_Q_PAY[path];
  const card = function (b, v, id) { return '<div class="clq-big"><span>' + b[0] + "</span><b" + (id ? ' data-clq-out aria-live="polite"' : "") + ">" + v + "</b><small>" + b[1] + "</small></div>"; };
  return '<section class="clq-pay" data-clq="pay" data-k="' + c.k + '" aria-labelledby="clq-pay-h"><div class="px-band"><h2 id="clq-pay-h">' + c.t + '</h2><p class="clq-sub">' + c.s + '</p><div class="clq-pg"><div class="clq-sl"><label for="clq-p">Sale price</label><output for="clq-p" data-clq-price>' + clQGbp(c.p) +
    '</output><input id="clq-p" type="range" min="' + c.lo + '" max="' + c.hi + '" step="' + c.st + '" value="' + c.p + '" aria-valuetext="' + clQGbp(c.p) + '"><div class="clq-ends"><span>' + clQGbp(c.lo) + "</span><span>" + clQGbp(c.hi) + '</span></div></div><div class="clq-bigs' + (c.big2 ? " clq-two" : "") + '">' +
    card(c.big, clQGbp(clQFee(c.k, c.p)), true) + (c.big2 ? card(c.big2, "£350", false) : "") + '</div></div><dl class="clq-rows">' + c.rows.map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; }).join("") + '</dl><p class="clq-foot"><a href="/fees">See every fee</a></p></div></section>';
}
function clQMarketing(html, path) {
  if (html.indexOf('<section id="mk-inc">') < 0) return html;
  // the four picture rows: heading, main sentence, ticks; the rest opens under "Read more"
  html = html.replace(/(<div class="mk-txt">)([\s\S]*?)(<\/div><\/div>)/g, function (all, a, body, z) {
    const h = /<h2[^>]*>([\s\S]*?)<\/h2>/.exec(body), bl = h && clQBlocks(body); if (!bl) return all;
    const k = bl.findIndex(function (b) { return b.tag === "h2"; });
    let rest = clQSection(bl.slice(k + 1), clQStripKeep(h[1]), 12), more = "";
    rest = rest.replace(/<details class="clq-more">[\s\S]*?<\/details>/g, function (d) { more += d; return ""; });
    return a + bl.slice(0, k + 1).map(function (b) { return b.html; }).join("") + rest + more + z;
  });
  // questions open on tap
  html = html.replace(/<div class="mk-q">\s*<h3>([\s\S]*?)<\/h3>([\s\S]*?)<\/div>/g, '<details class="mk-q clq-q"><summary><h3>$1</h3></summary><div class="clq-in">$2</div></details>');
  // tiles without a link: on a phone the title shows and a tap opens the line under it
  html = html.replace(/<ul class="px-tiles( px-inv)?">([\s\S]*?)<\/ul>/g, function (all, inv, body) { return body.indexOf('class="px-t"') !== -1 ? '<ul class="px-tiles clq-links' + (inv || "") + '">' + body + "</ul>" : '<ul class="px-tiles clq-tap' + (inv || "") + '">' + body + "</ul>"; });
  // the slider goes straight after the three headline figures; "See what is included" still lands on the picture rows
  const i = html.indexOf('<div class="px-band"><div class="mk-rows">'); if (i < 0) return html;
  return html.slice(0, i).replace('<section id="mk-inc">', "<section>") + "</section>" + clQPay(path) + '<section id="mk-inc">' + html.slice(i);
}

function clQHelp(html) {
  const a = html.indexOf('<h2 id="a1">'); if (a < 0) return html;
  let n = 0;
  const z = html.indexOf("</article>", a), end = z < 0 ? html.length : z;
  let body = html.slice(a, end).replace(/<h3>([^<]*)<\/h3>\s*((?:<p>(?:(?!<\/p>)[\s\S])*<\/p>\s*)+)/g, function (all, q, p) { n++; return '<details class="clq-q clq-hq"><summary><h3>' + q + '</h3></summary><div class="clq-in">' + p + "</div></details>"; });
  if (n < 10) return html;
  const bar = '<div class="clq-find" data-clq="help" hidden><label for="clq-s">Search the answers</label><input id="clq-s" type="search" autocomplete="off" placeholder="For example: card, legal pack, outbid"><p class="clq-none" role="status" hidden>No answer matches that. Call 0121 815 0208 or WhatsApp us and we will help.</p></div>';
  return html.slice(0, a) + bar + body + html.slice(end);
}

// ---------- our promise, about, landlords ----------
function clQFactsRow(f) { return '<section class="clq-facts" aria-label="Key facts"><p class="clq-k">In short</p>' + clQGrid(f) + "</section>"; }
function clQGrid(f) { return '<div class="clq-fg clq-n' + f.length + '">' + f.map(function (x) { return "<div><b>" + x[0] + "</b><span>" + x[1] + "</span></div>"; }).join("") + "</div>"; }
function clQHas(text, f) { return f.filter(function (x) { return text.indexOf(x[2]) !== -1; }); }
// Rewrites the text column section by section: fn(id, blocks) returns the new HTML of a section, or null to fold it the usual way.
function clQBody(html, fn) {
  const open = '<div class="bj-body">', i = html.indexOf(open); if (i < 0) return html;
  const a = i + open.length, e = clQEnd(html, a, "div"); if (e < 0) return html;
  const blocks = clQBlocks(html.slice(a, e)); if (!blocks) return html;
  let out = "", sec = [], id = "", about = "";
  const flush = function () { const raw = sec.map(function (b) { return b.html; }).join(""); const own = id ? fn(id, raw) : raw; out += own === null ? clQSection(sec, about, 18) : own; sec = []; };
  for (const b of blocks) { if (b.tag === "h2") { flush(); id = (/\bid="([^"]+)"/.exec(b.open) || [])[1] || "-"; about = clQStripKeep(b.html).trim(); out += id === "l2" ? b.html.replace(/^<h2/, "<h2 data-clq-ticks") : b.html; } else sec.push(b); }
  flush();
  return html.slice(0, a) + out + html.slice(e);
}
function clQPromise(html) {
  const li = /<li id="(promise-\d+)">\s*<b>([\s\S]*?)<\/b>\s*<span>([\s\S]*?)<\/span>\s*<\/li>/g;
  if ((html.match(li) || []).length !== 12) return html; // all twelve or nothing
  const text = clQStripKeep(html), f = clQHas(text, [["72 hours", "To get your valuation in writing after our visit", "Within 72 hours of our visit"], ["£0", "Up front, and no fee if we do not sell", "No charge to instruct us"], ["Every Friday", "An update until your sale completes", "every Friday until your sale completes"], ["1 working day", "To hear back when you contact us", "hear back within one working day"]]);
  html = clQBody(html, function (id, raw) {
    if (id === "p1") {
      // the twelve titles below now do the job of the "at a glance" card, so the card makes way for them
      const bl = clQBlocks(raw); if (!bl) return raw;
      return bl.filter(function (b) { return !(b.tag === "div" && b.open.indexOf('data-clco="promise-map"') !== -1); }).map(function (b) { return b.html; }).join("")
        .replace(li, function (all, n, t, s) { return '<li class="clq-pl"><details class="clq-q clq-pq" id="' + n + '"><summary><b>' + t + '</b></summary><div class="clq-in">' + s + "</div></details></li>"; });
    }
    if (id === "p2" && raw.indexOf("within three working days") !== -1 && raw.indexOf("within fifteen working days") !== -1) {
      const bl = clQBlocks(raw).filter(function (b) { return b.tag; });
      return bl[0].html + clQGrid([["3 working days", "To acknowledge a complaint in writing"], ["15 working days", "After that, for a full written reply"]]) + '<div class="clq-gap"></div>' + clQMore(bl.slice(1).map(function (b) { return b.html; }).join(""), "our complaints procedure");
    }
    return null;
  });
  return html.replace('<div class="bj-body">', '<div class="bj-body" data-clq="promise">' + (f.length === 4 ? clQFactsRow(f) : ""));
}
function clQLandlords(html) {
  const text = clQStripKeep(html), f = clQHas(text, [["1.2%", "Our fee to sell a rental, let or empty, paid on completion", "costs 1.2% of the sale price"], ["12 weeks", "Our agreement, then two weeks\u2019 notice", "Our agreement runs for 12 weeks"], ["60 days", "To report and pay any Capital Gains Tax after completion", "within 60 days of completion"], ["7.3%", "The highest gross yield on our map: B18, Hockley", "to 7.3% (B18, Hockley"]]);
  html = clQBody(html, function (id, raw) {
    // the two choices side by side; the full paragraphs open under them
    if (id === "l3" && raw.indexOf("One lot is quicker and reaches fewer buyers") !== -1) return clQGrid([["One by one", "Usually raises more in total, and takes longer"], ["One lot", "Quicker, and reaches fewer buyers"]]) + '<div class="clq-gap"></div>' + clQMore(raw, "HMOs and portfolios");
    if (id === "l4" && raw.indexOf("The open market suits a rental in good order") !== -1 && raw.indexOf("Auction suits a property that needs work") !== -1) return clQGrid([["Open market", "A rental in good order, in a street where homes sell well"], ["Auction", "Needs work, a short lease, a problem tenant, or a date to sell by"]]) + '<div class="clq-gap"></div>' + clQMore(raw, "open market or auction");
    if (id === "l5") return raw; // short, and "we are not tax advisers" stays in view
    if (id === "l6") return raw.replace(/<div class="clco-note">([\s\S]*?)<\/div>/, function (all, x) { return clQMore('<div class="clco-note">' + x + "</div>", "where these yields come from"); });
    if (id === "l7" && /no fee if it does not sell/.test(raw) && raw.indexOf("£360") !== -1 && raw.indexOf("1.2%") !== -1)
      return '<dl class="clq-fr"><div><dt>When you instruct us</dt><dd>£0</dd></div><div><dt>If it does not sell</dt><dd>£0</dd></div><div><dt>If you withdraw within the 12 weeks</dt><dd>£360</dd></div><div><dt>When the sale completes</dt><dd>1.2% of the price</dd></div></dl>' + clQMore(raw, "our fees");
    return null;
  });
  return html.replace('<div class="bj-body">', '<div class="bj-body" data-clq="landlords">' + (f.length > 1 ? clQFactsRow(f) : ""));
}
function clQAbout(html) {
  if (html.indexOf('<section id="story">') < 0) return html;
  html = html.replace(/<p class="px-intro"([^>]*)>([\s\S]*?)<\/p>/g, function (all, at, x) { const s = clQLead(x); return s ? '<p class="px-intro"' + at + '>' + s[0] + "</p>" + clQMore("<p>" + s[1] + "</p>", "our story") : all; });
  html = html.replace(/<ul class="px-tiles (px-two|px-inv)">/g, '<ul class="px-tiles $1 clq-tap">');
  const a = html.indexOf('<h2 id="s3v">'), z = html.indexOf('<h2 id="s3">', a); if (a < 0 || z < 0) return html;
  const from = html.indexOf("</h2>", a) + 5, bl = clQBlocks(html.slice(from, z)); if (!bl) return html;
  return (html.slice(0, from) + clQSection(bl, "how we value property", 18) + html.slice(z)).replace('<section id="story">', '<section id="story" data-clq="about">');
}

const CL_Q_CSS = `
S .clq-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
S .clq-facts{margin:0 0 26px;padding:18px 0 0;border:0;border-top:3px solid #1E2328;background:none}
S .clq-k{margin:0 0 12px;font:700 12px/1.3 "DM Sans",sans-serif;letter-spacing:.09em;text-transform:uppercase;color:#56606A}
S .clq-fg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;background:#D9DEE3;border:1px solid #D9DEE3}
S .clq-fg>div{background:#fff;padding:16px 14px}
S .clq-n3>div:last-child{grid-column:1/-1}
S .clq-fg b{display:block;margin:0 0 6px;font:400 25px/1.15 Fraunces,Georgia,serif;font-family:Fraunces,Georgia,serif!important;color:#1E2328}
S .clq-fg span{display:block;font:400 14px/1.45 "DM Sans",sans-serif;color:#4A545E}
S .clq-more{margin:-8px 0 14px;border:0;background:none;padding:0}
S .clq-more>summary{display:inline-flex;align-items:center;min-height:44px;padding:0;list-style:none;cursor:pointer;font:700 15px/1.3 "DM Sans",sans-serif;color:#2F4558;text-decoration:underline;text-decoration-color:#A9B6C2;text-underline-offset:4px}
S summary::-webkit-details-marker{display:none}
S .clq-more>summary::before,S .clq-more>summary::after{content:none}
S .clq-more>summary:hover{text-decoration-color:currentColor}
S .clq-more .clq-b,S .clq-more[open] .clq-a{display:none}
S .clq-more[open] .clq-b{display:inline}
S .clq-more>.clq-in{padding:2px 0 4px 16px;border-left:2px solid #C9D1D9}
S .clq-in>p:first-child{margin-top:0}S .clq-in>p:last-child{margin-bottom:0}
S .clq-allp{margin:0 0 20px}
S .clq-all{min-height:44px;padding:0 16px;border:1px solid #2F4558;border-radius:0;background:#fff;color:#2F4558;font:700 14px/1 "DM Sans",sans-serif;cursor:pointer}
S .clq-all:hover{background:#2F4558;color:#fff}
S .clq-list{margin:6px 0 22px;border-top:1px solid #D9DEE3}
S .clq-list>details,S .clq-q{margin:0;padding:0;border:0;border-bottom:1px solid #D9DEE3;background:none}
S .clq-list summary,S .clq-q>summary{position:relative;display:block;min-height:48px;box-sizing:border-box;padding:13px 40px 13px 0;list-style:none;cursor:pointer;font:700 16px/1.4 "DM Sans",sans-serif;color:#1E2328}
S .clq-q>summary h3{display:block;margin:0;padding:0;border:0;font:700 16px/1.4 "DM Sans",sans-serif;color:#1E2328}
S .clq-list summary::after,S .clq-q>summary::after{content:"";position:absolute;right:8px;top:19px;width:9px;height:9px;border:solid #2F4558;border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .2s}
S .clq-list details[open]>summary::after,S .clq-q[open]>summary::after{top:23px;transform:rotate(225deg)}
S .clq-list summary::before,S .clq-q>summary::before{content:none}
S .clq-list .clq-in,S .clq-q>.clq-in{padding:0 40px 16px 0}
S summary:focus-visible,S .clq-all:focus-visible,S .clq-tap b:focus-visible,S [data-clq-check]>li:focus-visible{outline:2px solid #2F6FA0;outline-offset:3px}
S [data-clq-check]{display:block!important;list-style:none!important;margin:0 0 22px!important;padding:0!important;border-top:1px solid #D9DEE3!important}
S [data-clq-check]>li>svg{display:none!important}
S [data-clq-check]>li{display:block!important;position:relative!important;margin:0!important;padding:12px 0 12px 40px!important;border-bottom:1px solid #D9DEE3!important;cursor:pointer!important}
S [data-clq-check]>li::before{content:""!important;position:absolute!important;left:4px!important;top:13px!important;width:20px!important;height:20px!important;box-sizing:border-box!important;border:2px solid #2F4558!important;border-radius:0!important;background:#fff!important;transform:none!important}
S [data-clq-check]>li[aria-checked=true]::before{background:#2F4558!important}
S [data-clq-check]>li[aria-checked=true]::after{content:""!important;position:absolute!important;left:11px!important;top:16px!important;width:6px!important;height:11px!important;border:solid #fff!important;border-width:0 2px 2px 0!important;transform:rotate(45deg)!important}
S [data-clq-check]>li[aria-checked=true]{color:#56606A}
S .clq-pay{background:#1E2328;color:#fff}
S .clq-pay h2{margin:0 0 8px;color:#fff}
S .clq-pay .clq-sub{margin:0 0 24px;color:#C6CED6;font-size:16px}
S .clq-pg{display:grid;gap:26px}
S .clq-sl label{display:block;font:700 14px/1.3 "DM Sans",sans-serif;color:#C6CED6}
S .clq-sl output{display:block;margin:4px 0 10px;font:400 34px/1.15 Fraunces,Georgia,serif;font-family:Fraunces,Georgia,serif!important;color:#fff}
S .clq-sl input{display:block;width:100%;height:44px;margin:0;padding:0;background:none;accent-color:#8FB4D1;cursor:pointer}
S .clq-ends{display:flex;justify-content:space-between;font-size:13px;color:#C6CED6}
S .clq-bigs{display:grid;gap:12px}
S .clq-big{padding:18px;background:#fff;color:#1E2328}
S .clq-big span{display:block;font:700 14px/1.35 "DM Sans",sans-serif;color:#2F4558}
S .clq-big b{display:block;margin:6px 0 6px;font:400 38px/1.1 Fraunces,Georgia,serif;font-family:Fraunces,Georgia,serif!important;color:#1E2328;font-variant-numeric:tabular-nums}
S .clq-big small{display:block;font:400 14px/1.4 "DM Sans",sans-serif;color:#4A545E}
S .clq-rows{margin:22px 0 0;border-top:1px solid #47525D}
S .clq-rows>div{display:flex;justify-content:space-between;gap:18px;padding:13px 0;border-bottom:1px solid #47525D}
S .clq-rows dt{margin:0;color:#DDE3E8;font-weight:400}S .clq-rows dd{margin:0;color:#fff;font-weight:700;text-align:right}
S .clq-foot{margin:18px 0 0}S .clq-foot a{display:inline-flex;align-items:center;min-height:44px;color:#fff;font-weight:700;text-decoration:underline;text-underline-offset:4px}
S .clq-gap{height:14px}
S .clq-pq{border:0}S .clq-pl{display:block!important;padding-top:0!important;padding-bottom:0!important}
S .clq-pl::before{top:9px!important;width:40px!important;height:40px!important;font-size:16px!important}
S .bj-body>.clq-facts{margin-top:22px}S .px-intro+.clq-more{margin-top:-14px}
S .clq-pq>summary{display:flex;align-items:center;min-height:58px;padding:10px 40px 10px 0}S .clq-pq>summary b{margin:0;font:700 16.5px/1.35 "DM Sans",sans-serif;color:#1E2328}
S .clq-pq>summary::after{top:50%;margin-top:-8px}S .clq-pq[open]>summary::after{top:50%;margin-top:-3px}
S .clq-fr{margin:0 0 14px;border-top:1px solid #D9DEE3}S .clq-fr>div{display:flex;justify-content:space-between;gap:18px;padding:12px 0;border-bottom:1px solid #D9DEE3}
S .clq-fr dt{margin:0;font-weight:400;color:#4A545E}S .clq-fr dd{margin:0;font-weight:700;color:#1E2328;text-align:right}
S .clq-find{margin:8px 0 26px;padding:18px;background:#F1F3F5}
S .clq-find[hidden],S .clq-none[hidden],S .clq-all[hidden],S .clq-hq[hidden]{display:none}
S .clq-off{display:none!important}
S .clq-find label{display:block;margin:0 0 6px;font:700 14px/1.3 "DM Sans",sans-serif;color:#1E2328}
S .clq-find input{display:block;width:100%;height:46px;box-sizing:border-box;margin:0;padding:0 12px;border:1px solid #8A96A1;border-radius:0;background:#fff;font:400 16px/1 "DM Sans",sans-serif;color:#1E2328}
S .clq-none{margin:12px 0 0}
@media(min-width:900px){
S .clq-fg{grid-template-columns:repeat(4,minmax(0,1fr))}S .clq-n3{grid-template-columns:repeat(3,minmax(0,1fr))}S .clq-n2{grid-template-columns:repeat(2,minmax(0,1fr))}S .clq-n3>div:last-child{grid-column:auto}
S .clq-pg{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:56px;align-items:center}
S .clq-two{grid-template-columns:1fr 1fr}
S .clq-rows{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 36px;border-top:0}S .clq-rows>div{border-top:1px solid #47525D;border-bottom:0}
}
@media(max-width:760px){
html.clq-js S .clq-tap>li:not(.clq-on)>span{display:none!important}
html.clq-js S .clq-tap>li{cursor:pointer}
html.clq-js S .clq-tap>li>b{position:relative;padding-right:30px}
html.clq-js S .clq-tap>li>b::after{content:"";position:absolute;right:6px;top:5px;width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}
html.clq-js S .clq-tap>li.clq-on>b::after{top:9px;transform:rotate(225deg)}
S .clq-links .px-t>span{display:none!important}
}
@media(prefers-reduced-motion:reduce){S .clq-list summary::after,S .clq-q>summary::after{transition:none}}
@media print{S .clq-all,S .clq-find{display:none}}
`.replace(/html\.clq-js S(?=[ .])/g, "html.clq-js body:not(#clq-a):not(#clq-b):not(#clq-c):not(#clq-d)").replace(/(^|[,{}])S(?=[ .])/gm, "$1html body:not(#clq-a):not(#clq-b):not(#clq-c):not(#clq-d)");

const CL_Q_JS = `(function(){if(window.__clq)return;window.__clq=1;var d=document;
function all(s,r){return [].slice.call((r||d).querySelectorAll(s));}
function gbp(n){return '\\u00a3'+Math.round(n).toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');}
function go(){
var pay=d.querySelector('.clq-pay');if(pay){var inp=pay.querySelector('input'),o=pay.querySelector('[data-clq-out]'),pr=pay.querySelector('[data-clq-price]'),k=pay.getAttribute('data-k');
var up=function(){var p=+inp.value,f=k==='home'?p*.012:k==='com'?Math.max(6000,p*.024):350+Math.max(2100,p*.015);pr.textContent=gbp(p);inp.setAttribute('aria-valuetext',gbp(p));o.textContent=gbp(f);};inp.addEventListener('input',up);up();}
var btn=d.querySelector('.clq-all'),prose=d.querySelector('[data-clq="guide"]');if(btn&&prose){btn.hidden=false;btn.addEventListener('click',function(){var on=btn.getAttribute('aria-pressed')!=='true';all('.clq-more,.clq-list>details',prose).forEach(function(x){x.open=on;});btn.setAttribute('aria-pressed',String(on));btn.textContent=on?'Show the short version':'Open the full guide';});}
all('.clq-tap>li').forEach(function(li){var b=li.querySelector('b'),s=li.querySelector('span');if(!b||!s)return;var mq=window.matchMedia('(max-width:760px)');
var set=function(){if(mq.matches){b.setAttribute('role','button');b.tabIndex=0;b.setAttribute('aria-expanded',String(li.classList.contains('clq-on')));}else{b.removeAttribute('role');b.removeAttribute('tabindex');b.removeAttribute('aria-expanded');}};
var t=function(){if(!mq.matches)return;li.classList.toggle('clq-on');set();};set();if(mq.addEventListener)mq.addEventListener('change',set);li.addEventListener('click',function(e){if(e.target.closest('a')||(e.target.closest('span')&&li.classList.contains('clq-on')))return;t();});b.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();t();}});});
var ticks=function(){all('h2[data-clq-ticks]').forEach(function(h){for(var e=h.nextElementSibling;e&&e.tagName!=='H2';e=e.nextElementSibling)if(e.tagName==='UL')e.setAttribute('data-clq-check','');});
all('[data-clq-check]>li').forEach(function(li){li.setAttribute('role','checkbox');li.tabIndex=0;li.setAttribute('aria-checked','false');var t=function(){li.setAttribute('aria-checked',String(li.getAttribute('aria-checked')!=='true'));};
li.addEventListener('click',function(e){if(!e.target.closest('a'))t();});li.addEventListener('keydown',function(e){if(e.target===li&&(e.key===' '||e.key==='Enter')){e.preventDefault();t();}});});};if(d.readyState==='complete')ticks();else addEventListener('load',ticks);
var fb=d.querySelector('.clq-find');if(fb){fb.hidden=false;var fi=fb.querySelector('input'),none=fb.querySelector('.clq-none'),qs=all('.clq-hq'),heads=all('h2[id]').filter(function(h){return /^a[0-9]+$/.test(h.id);});
fi.addEventListener('input',function(){var q=fi.value.trim().toLowerCase(),n=0;qs.forEach(function(x){var m=!q||x.textContent.toLowerCase().indexOf(q)>-1;x.hidden=!m;if(m)n++;x.open=!!(q.length>2&&m);});none.hidden=n>0;heads.forEach(function(h){var on=false,e=h.nextElementSibling;for(;e&&e.tagName!=='H2';e=e.nextElementSibling)if(e.classList.contains('clq-hq')&&!e.hidden)on=true;h.classList.toggle('clq-off',!on);for(e=h.nextElementSibling;e&&e.tagName!=='H2';e=e.nextElementSibling)if(!e.classList.contains('clq-hq'))e.classList.toggle('clq-off',!!q);});});}
var hash=function(){var el;try{el=location.hash.length>1&&d.getElementById(decodeURIComponent(location.hash.slice(1)));}catch(e){}for(var x=el;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;};hash();addEventListener('hashchange',hash);
var was=[];addEventListener('beforeprint',function(){was=all('.clq-more,.clq-list>details,.clq-q').filter(function(x){return !x.open;});was.forEach(function(x){x.open=true;});});addEventListener('afterprint',function(){was.forEach(function(x){x.open=false;});});
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',go);else go();})();`;

const CL_Q_VER = (function () { let a = 0; const s = CL_Q_CSS + CL_Q_JS; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) % 1000000007; return a.toString(36); })();
CL_ASSETS["/_cl/quick.css"] = ["text/css; charset=utf-8", CL_Q_CSS];
CL_ASSETS["/_cl/quick.js"] = ["application/javascript; charset=utf-8", CL_Q_JS];

CL_PARTS.push(function clQuick(path, html) {
  try {
    if (html.indexOf("data-clq=") !== -1 || html.indexOf("__bundler") !== -1) return html;
    let out = html;
    if (CL_Q_PAY[path]) out = clQMarketing(html, path);
    else if (path === "/auction-help") out = clQHelp(html);
    else if (path === "/our-promise") out = clQPromise(html);
    else if (path === "/about") out = clQAbout(html);
    else if (path === "/landlords-and-investors") out = clQLandlords(html);
    else { const m = /^\/guides\/([a-z0-9-]+)$/.exec(path); if (m) out = clQGuide(html, m[1]); }
    if (out === html) return html;
    const h = out.indexOf("</head>"), b = out.lastIndexOf("</body>"); if (h < 0 || b < h) return html;
    return out.slice(0, h) + '<link rel="stylesheet" href="/_cl/quick.css?v=' + CL_Q_VER + '"><script>document.documentElement.classList.add("clq-js")</script>' + out.slice(h, b) + '<script defer src="/_cl/quick.js?v=' + CL_Q_VER + '"></script>' + out.slice(b);
  } catch (e) { return html; }
});
// A block file asked for with ?v=<hash of its content> never changes under that address, so browsers may keep it for a year.
function clHasV(u) { try { return new URL(u).searchParams.has("v"); } catch (e) { return false; } }
async function clFetch(request, env, ctx, inner) {
  if (!CL_ON || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let path = "/";
  try { path = new URL(request.url).pathname; } catch (e) { return inner.fetch(request, env, ctx); }
  if (CL_ASSETS[path]) {
    const [type, body] = CL_ASSETS[path];
    return new Response(request.method === "HEAD" ? null : body, { status: 200, headers: { "content-type": type, "cache-control": clHasV(request.url) ? "public, max-age=31536000, immutable" : "public, max-age=3600" } });
  }
  const res = await inner.fetch(request, env, ctx);
  if (request.method !== "GET") return res;
  try {
    if (!res || (res.status !== 200) || res.headers.get("content-encoding") || !(res.headers.get("content-type") || "").includes("text/html")) return res;
    let text = null;
    try {
      text = await res.text();
      let out = text;
      for (const fn of CL_PARTS) { try { const o = fn(path, out); if (typeof o === "string" && o.length > out.length / 2) out = o; } catch (e) { /* a part that fails leaves the page as it was */ } }
      if (out === text) return new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return text !== null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : res; }
  } catch (e) { return res; }
}
export default Object.assign({}, CL_INNER, { fetch(request, env, ctx) { return clFetch(request, env, ctx, CL_INNER); } });
// ---------- end of Chart lift ----------
