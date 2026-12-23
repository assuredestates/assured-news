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
