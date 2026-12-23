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
