// ---- Growth v1 (2): one calculator on every page where it helps, set up for that page (the way lenders put a
// loan calculator on each product page), with a next step that leads into the enquiry form on the same page; and a
// page of its own for each calculator. Selling calculators use our own fees (1% + VAT, auction 1.5% + VAT). ----
const GC_FEES = { agency: 1, auction: 1.5, auctionMin: 2000 };
const GC_CHECKED = "20 December 2026";
const GC_CSS = `<style id="gc-css">
.gc{background:#fff;border:1px solid #D8DDE2;border-radius:0;padding:26px 28px;margin:8px 0 34px;max-width:780px;box-sizing:border-box;scroll-margin-top:110px}
.gc-pill{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:#EEF1F4;color:#2F4558;border-radius:0;padding:5px 10px;margin:0 0 10px}
.gc h2.gc-h{font-size:26px;line-height:1.2;margin:0 0 6px;color:#1E2328;font-weight:800}
.gc p.gc-p{font-size:15.5px;line-height:1.5;color:#56606A;margin:0 0 18px;max-width:none}
.gc-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:26px;align-items:start}
.gc-f{display:grid;gap:12px;min-width:0}.gc-r{min-width:0}
.gc-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;align-items:end}
.gc-f label{display:grid;gap:5px;font-weight:600;font-size:14px;line-height:1.3;color:#1E2328}
.gc-f label small{font-weight:400;font-size:12.5px;color:#56606A}
.gc-in{display:flex;align-items:center;border:1.5px solid #C6CDD4;border-radius:0;background:#fff;height:44px;box-sizing:border-box;overflow:hidden}
.gc-in:focus-within{border-color:#2F4558;box-shadow:0 0 0 3px rgba(47,69,88,.18)}
.gc-in span{padding:0 0 0 12px;color:#56606A;font-weight:600;font-size:16px}.gc-in span.gc-u{padding:0 12px 0 0;font-weight:400;font-size:14px;white-space:nowrap}
.gc-in input{font:inherit;font-size:16px;font-weight:400;border:0;outline:0;background:transparent;width:100%;min-width:0;padding:0 10px;height:100%;color:#1E2328}
.gc-f select{font:inherit;font-size:16px;font-weight:400;border:1.5px solid #C6CDD4;border-radius:0;padding:0 10px;width:100%;box-sizing:border-box;background:#fff;color:#1E2328;height:44px}
.gc-f label.gc-chk{display:flex;gap:8px;align-items:flex-start;font-weight:400;font-size:14.5px}.gc-chk input{margin-top:3px}
.gc-r{background:#FFFFFF;border-radius:0;padding:20px}
.gc-big{margin:0;font-size:14.5px;font-weight:600;color:#56606A}
.gc-big b{display:block;font-size:34px;line-height:1.15;color:#1E2328;font-weight:800;margin-top:2px}
.gc-vs{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}.gc-vs>div{background:#fff;border-radius:0;padding:11px 14px;border:2px solid transparent;display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0}
.gc-vs>div.win{border-color:#1E2328}.gc-vs span{display:block;font-size:13.5px;line-height:1.3;font-weight:600;color:#56606A}.gc-vs b{font-size:22px;color:#1E2328;font-weight:800;white-space:nowrap}
.gc-msg{margin:10px 0 0;font-size:14.5px;line-height:1.45;color:#1E2328}.gc-msg:empty{display:none}
ul.gc-rows{list-style:none;margin:14px 0 0;padding:0;font-size:14.5px;display:grid;gap:0}
ul.gc-rows li{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-top:1px solid #D8DDE2;margin:0;position:static}
ul.gc-rows li:before{content:none!important}
ul.gc-rows li.t{font-weight:700}ul.gc-rows li b{font-weight:600;white-space:nowrap}
.gc-next{display:grid;gap:8px;margin-top:16px}
.gc-go{font:inherit;font-weight:700;font-size:16px;border:0;cursor:pointer;width:100%;background:#2F4558;color:#fff;border-radius:0;padding:13px;text-align:center;display:block;text-decoration:none;box-sizing:border-box}
.gc-go:hover{filter:brightness(.97)}.gc a.gc-go,.gc a.gc-go:hover{text-decoration:none!important}
.gc-more{font-size:14px;color:#56606A;margin:0}.gc-more a{font-weight:600}
.gc-small{font-size:12.5px;line-height:1.45;color:#56606A;margin:14px 0 0}
@media (max-width:760px){.gc{padding:20px 16px;border-radius:0}.gc-body{grid-template-columns:minmax(0,1fr);gap:18px}.gc h2.gc-h{font-size:22px}.gc-big b{font-size:30px}}
@media (max-width:360px){.gc-two{grid-template-columns:1fr}}
.gc-pr{display:block;margin:0}.gc-lab{display:block;font-size:14px;font-weight:600;color:#56606A;margin:0 0 2px}
.gc-pv{display:flex;align-items:center;font-size:40px;font-weight:800;letter-spacing:-.02em;line-height:1.1;color:#1E2328}
.gc-pv{border-bottom:2px dashed #C6CDD4;max-width:8.2em}.gc-pv:focus-within{border-bottom-color:#2F4558}.gc-pv input{font:inherit;color:inherit;background:transparent;border:0;width:100%;max-width:7em;padding:0;outline:0;border-radius:0;height:auto}
.gc input[type=range]{-webkit-appearance:none;appearance:none;display:block;width:100%;height:40px;background:transparent;outline:0;margin:0;padding:0;border:0;touch-action:pan-y;cursor:pointer}
.gc input[type=range]::-webkit-slider-runnable-track{height:8px;background:linear-gradient(90deg,#2F4558 var(--p,30%),#D8DDE2 var(--p,30%))}
.gc input[type=range]::-moz-range-track{height:8px;background:linear-gradient(90deg,#2F4558 var(--p,30%),#D8DDE2 var(--p,30%))}
.gc input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;margin-top:-10px;border-radius:50%;background:#fff;border:6px solid #2F4558;cursor:grab;box-shadow:0 1px 5px rgba(0,0,0,.25)}
.gc input[type=range]::-moz-range-thumb{width:18px;height:18px;border-radius:50%;background:#fff;border:6px solid #2F4558;cursor:grab}
.gc input[type=range]:focus-visible::-webkit-slider-thumb{box-shadow:0 0 0 4px rgba(47,69,88,.3)}
.gc-ends{display:flex;justify-content:space-between;font-size:12.5px;color:#56606A;margin:-4px 0 0}
.gc-q{display:grid;gap:7px;margin:0;padding:0;border:0;min-width:0}.gc-q legend,.gc-sl>span{font-weight:600;font-size:14px;color:#1E2328;padding:0;margin:0 0 7px}
.gc-sl{display:block}.gc-sl>span{display:flex;justify-content:space-between;gap:10px;margin:0}.gc-sl>span b{font-weight:700;white-space:nowrap}
.gc-ch{display:flex;flex-wrap:wrap;gap:7px}
.gc-ch button{font:inherit;font-size:14.5px;font-weight:600;color:#1E2328;background:#fff;border:1.5px solid #C6CDD4;border-radius:0;padding:9px 13px;cursor:pointer;line-height:1.2;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:background .15s,border-color .15s,color .15s}
.gc-ch button:hover{border-color:#2F4558}
.gc-ch button[aria-pressed=true]{background:#2F4558;border-color:#2F4558;color:#fff}
.gc-ch button small{font-weight:400;font-size:12.5px;opacity:.85}
details.gc-fine{border-top:1px solid #D8DDE2;padding-top:10px;margin:2px 0 0}
details.gc-fine summary{cursor:pointer;font-weight:600;font-size:14px;color:#2F4558;list-style:none}
details.gc-fine summary::-webkit-details-marker{display:none}details.gc-fine summary:before{content:"+ "}details.gc-fine[open] summary:before{content:"\\2212  "}
details.gc-fine>div{display:grid;gap:12px;margin-top:12px}
.gc-bar{display:flex;height:16px;overflow:hidden;background:#D8DDE2;margin:12px 0 0;gap:2px}.gc-bar i{display:block;height:100%;transition:width .25s ease;min-width:0}
ul.gc-rows li span em{display:inline-block;width:10px;height:10px;margin-right:8px;vertical-align:0}
.gc-vs>div{border:2px solid #D8DDE2}.gc-vs>div.win{border-color:#1E2328}.gc-r{background:#F4F6F8}
@media (max-width:760px){.gc-pv{font-size:34px}}
@media (prefers-reduced-motion:reduce){.gc-bar i,.gc-ch button{transition:none}}
</style>`;
function gcMoney(id, label, val, hint) { return '<label>' + label + (hint ? " <small>" + hint + "</small>" : "") + '<span class="gc-in"><span>&pound;</span><input type="text" inputmode="numeric" id="gc-' + id + '" value="' + val + '" data-m="1"></span></label>'; }
function gcNum(id, label, val, unit, hint) { return '<label>' + label + (hint ? " <small>" + hint + "</small>" : "") + '<span class="gc-in"><input type="text" inputmode="decimal" id="gc-' + id + '" value="' + val + '"><span class="gc-u">' + unit + "</span></span></label>"; }
const GC_BUYER = '<label>Who is buying?<select id="gc-t"><option value="home">Moving home (not a first-time buyer)</option><option value="ftb">First-time buyer</option><option value="add">Buy-to-let, second home or extra property</option></select></label>'
  + '<label class="gc-chk"><input type="checkbox" id="gc-nr"> <span>Buyer is not a UK resident (adds 2%)</span></label>';
function gcTwo(a, b) { return '<div class="gc-two">' + a + b + "</div>"; }
function gcFmt(n) { return Math.round(n).toLocaleString("en-GB"); }
// Tap-and-slide controls. Each one writes into an ordinary box (kept under "Change the exact figures"), so the sums
// below never change; nobody has to type anything to see an answer.
const gcK = (n) => (n >= 1e6 ? "\u00a3" + +(n / 1e6).toFixed(2) + "m" : "\u00a3" + Math.round(n / 1000) + "k");
function gcBig(label, min, max, step, val) {
  return '<label class="gc-pr" for="gc-p"><span class="gc-lab">' + label + '</span><span class="gc-pv">&pound;<input type="text" inputmode="numeric" id="gc-p" value="' + gcFmt(val) + '" data-m="1"></span></label>'
    + '<input type="range" data-gc-for="p" min="' + min + '" max="' + max + '" step="' + step + '" value="' + Math.min(Math.max(val, min), max) + '" aria-label="' + label + '"><div class="gc-ends"><span>' + gcK(min) + "</span><span>" + gcK(max) + "+</span></div>";
}
function gcSlide(id, label, min, max, step, val, money, unit) {
  return '<label class="gc-sl"><span>' + label + ' <b data-gc-show="' + id + '"' + (money ? ' data-gc-money="1"' : "") + (unit ? ' data-gc-unit="' + unit + '"' : "") + "></b></span>"
    + '<input type="range" data-gc-for="' + id + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + val + '"' + (money === "max" ? ' data-gc-max="p"' : "") + "></label>";
}
// opts: [[value, text], ...]. A value starting with "x" sets the box to that share of the main price (x0.95).
function gcChips(id, label, opts) {
  return '<fieldset class="gc-q"><legend>' + label + '</legend><div class="gc-ch">' + opts.map((o) => '<button type="button" data-gc-for="' + id + '" data-v="' + o[0] + '" aria-pressed="false">' + o[1] + "</button>").join("") + "</div></fieldset>";
}
const gcFine = (inner) => '<details class="gc-fine"><summary>Change the exact figures</summary><div>' + inner + "</div></details>";
// k: sell | route | sdlt | abuy | yield. o: { h, p, price, rent, more:[[href,text]...] }.
function gcHtml(k, o) {
  const pn = Math.round(o.price || { sell: 250000, route: 200000, sdlt: 250000, abuy: 150000, yield: 150000 }[k]), price = gcFmt(pn);
  // Our own fees (thanby, 21 Dec 2026: "use our fee"): fixed, not something the visitor picks.
  const feeA = '<input type="hidden" id="gc-fa" value="' + GC_FEES.agency + '">', feeU = '<input type="hidden" id="gc-fu" value="' + GC_FEES.auction + '">';
  let f, r, go, note;
  if (k === "sell") {
    f = gcBig("Sale price", 50000, 1000000, 5000, pn)
      + gcSlide("m", "Mortgage to pay off", 0, 1000000, 5000, 0, "max")
      + gcChips("l", "Solicitor <small>(estimate, incl. VAT)</small>", [["900", "&pound;900"], ["1200", "&pound;1,200"], ["1800", "&pound;1,800"]]) + feeA
      + gcFine(gcMoney("l", "Solicitor", "1,200", "Estimate, incl. VAT") + gcTwo(gcMoney("m", "Mortgage to pay off", "0"), gcMoney("o", "Other costs", "0", "Removals, EPC")));
    r = '<p class="gc-big">You could walk away with about<b id="gc-out">&pound;0</b></p><div class="gc-bar" aria-hidden="true"><i id="gc-b1" style="background:#1E2328"></i><i id="gc-b2" style="background:#8FA5B7"></i><i id="gc-b3" style="background:#C6CDD4"></i></div><ul class="gc-rows" id="gc-rows"></ul>';
    go = "Get my free valuation"; note = "Before any capital gains tax, which does not usually apply to your own home.";
  } else if (k === "route") {
    f = gcBig("Open-market price", 50000, 1000000, 5000, pn).replace(/id="gc-p"/, 'id="gc-pm"').replace(/for="gc-p"/, 'for="gc-pm"').replace('data-gc-for="p"', 'data-gc-for="pm"')
      + gcChips("pa", "Auction price compared", [["x1", "The same"], ["x0.95", "5% lower"], ["x0.9", "10% lower"]])
      + gcChips("h", "Monthly cost of keeping it <small>(mortgage, council tax, bills)</small>", [["0", "&pound;0"], ["250", "&pound;250"], ["500", "&pound;500"], ["1000", "&pound;1,000"]])
      + gcChips("mm", "Months to complete on the open market", [["3", "3"], ["5", "5"], ["7", "7"], ["9", "9"]])
      + feeA + feeU + gcFine(gcMoney("pa", "Auction price", price)
        + gcMoney("h", "Monthly cost of keeping the property", "0", "Mortgage interest, council tax, insurance, bills")
        + gcTwo(gcNum("mm", "Months to complete, open market", "5", "months"), gcNum("ma", "Months to complete, auction", "2", "months")));
    r = '<div class="gc-vs"><div id="gc-bm"><span>With our estate agency, you keep</span><b id="gc-om">&pound;0</b></div><div id="gc-ba"><span>At our auction, you keep</span><b id="gc-oa">&pound;0</b></div></div><p class="gc-msg" id="gc-msg" style="font-weight:700"></p><ul class="gc-rows" id="gc-rows"></ul>';
    go = "Get our free valuation for both routes"; note = "Auction prices can differ from open-market prices. Our auction fee has a minimum of &pound;" + gcFmt(GC_FEES.auctionMin) + " + VAT. Solicitor's costs are left out because they are similar for both.";
  } else if (k === "sdlt") {
    f = gcBig("Purchase price", 50000, 1500000, 5000, pn)
      + gcChips("t", "Who is buying?", [["home", "Moving home"], ["ftb", "First-time buyer"], ["add", "Buy-to-let or second home"]])
      + gcChips("nr", "Is the buyer a UK resident?", [["0", "Yes"], ["1", "No <small>(adds 2%)</small>"]])
      + gcFine(GC_BUYER);
    r = '<p class="gc-big">Stamp duty to pay<b id="gc-out">&pound;0</b></p><p class="gc-msg" id="gc-eff"></p><ul class="gc-rows" id="gc-rows"></ul><p class="gc-msg" id="gc-msg" style="font-size:13.5px;color:#5B5E66"></p>';
    go = "Register with us as a buyer"; note = "Residential property in England, at the rates in force since 1 April 2025. Checked " + GC_CHECKED + ".";
  } else if (k === "abuy") {
    f = gcBig("Winning bid", 25000, 750000, 5000, pn)
      + gcChips("t", "Who is buying?", [["home", "Moving home"], ["ftb", "First-time buyer"], ["add", "Investor or second home"]])
      + gcChips("d", "Deposit on the day", [["10", "10%"], ["20", "20%"]])
      + gcFine(gcTwo(gcNum("d", "Deposit", "10", "%"), gcNum("fu", "Buyer's fee", GC_FEES.auction, "% + VAT")) + GC_BUYER + gcTwo(gcMoney("l", "Solicitor", "1,500", "Estimate"), gcMoney("s", "Survey", "0", "Optional")));
    r = '<p class="gc-big">To pay on auction day<b id="gc-out">&pound;0</b></p><div class="gc-bar" aria-hidden="true"><i id="gc-b1" style="background:#1E2328"></i><i id="gc-b2" style="background:#8FA5B7"></i><i id="gc-b3" style="background:#C6CDD4"></i></div><ul class="gc-rows" id="gc-rows"></ul>';
    go = "Hear about our first auction"; note = "The buyer's fee has a minimum of &pound;" + gcFmt(GC_FEES.auctionMin) + " + VAT. Check each lot's legal pack for any extra costs set by the seller. Our first auction is in late June 2027.";
  } else {
    f = gcBig("Purchase price", 50000, 600000, 5000, pn)
      + gcSlide("r", "Monthly rent", 300, 3000, 25, o.rent || 850, "1")
      + gcChips("v", "Empty weeks a year", [["0", "None"], ["2", "2"], ["4", "4"], ["8", "8"]])
      + gcFine(gcTwo(gcMoney("r", "Monthly rent", gcFmt(o.rent || 850)), gcNum("v", "Empty weeks a year", "2", "weeks")) + gcTwo(gcMoney("c", "Yearly running costs", "1,000", "Insurance, repairs"), gcMoney("l", "Solicitor and survey", "2,000"))
        + '<label class="gc-chk"><input type="checkbox" id="gc-sd" checked> <span>Include stamp duty at the additional property rate</span></label>');
    r = '<div class="gc-vs"><div><span>Gross yield</span><b id="gc-g">0%</b></div><div><span>Net yield</span><b id="gc-n">0%</b></div></div><ul class="gc-rows" id="gc-rows"></ul>';
    go = "Tell us what you are looking for"; note = "Before mortgage costs and income tax. We sell property only; we do not offer lettings or management.";
  }
  const more = (o.more || []).map((m) => '<a href="' + m[0] + '">' + m[1] + "</a>").join(" &middot; ");
  return '<section class="gc" id="gc" data-k="' + k + '" aria-labelledby="gc-title"><span class="gc-pill">Assured Estates calculator</span><h2 class="gc-h" id="gc-title">' + o.h + '</h2><p class="gc-p">' + o.p + "</p>"
    + '<div class="gc-body"><div class="gc-f">' + f + '</div><div class="gc-r" aria-live="polite">' + r
    + '<div class="gc-next"><a class="gc-go" id="gc-go" href="' + (o.href || "/sell#form") + '">' + (o.go || go) + "</a>" + (more ? '<p class="gc-more">' + more + "</p>" : "") + "</div></div></div>"
    + '<p class="gc-small">A guide, not advice or a quote. ' + note + "</p></section>";
}
// Runs in the visitor's browser. Must never contain a closing script tag.
function GC_SCRIPT(C) {
  var W = window, D = document;
  if (W.__aeGc) return; W.__aeGc = 1;
  var RATES = { standard: [[125000, 0], [250000, 0.02], [925000, 0.05], [1500000, 0.10], [Infinity, 0.12]], ftb: [[300000, 0], [500000, 0.05]], ftbMax: 500000, additional: 0.05, additionalFrom: 40000, nonResident: 0.02 };
  function $(id) { return D.getElementById("gc-" + id); }
  function num(id) { var el = $(id); if (!el) return 0; var v = parseFloat(String(el.value).replace(/[^0-9.]/g, "")); return isFinite(v) && v > 0 ? v : 0; }
  function gbp(n) { var neg = n < 0; n = Math.round(Math.abs(n)); return (neg ? "-\u00a3" : "\u00a3") + n.toLocaleString("en-GB"); }
  function minus(n) { return Math.round(n) ? "-" + gbp(n) : gbp(0); }
  function pct(n) { return (isFinite(n) ? n : 0).toFixed(2) + "%"; }
  function set(id, t) { var el = $(id); if (el) el.textContent = t; }
  function rows(list) {
    var ul = $("rows"); if (!ul) return; ul.textContent = "";
    list.forEach(function (r) { var li = D.createElement("li"), s = D.createElement("span"), b = D.createElement("b"); if (r[2]) li.className = "t"; if (r[3]) { var em = D.createElement("em"); em.style.background = r[3]; s.appendChild(em); } s.appendChild(D.createTextNode(r[0])); b.textContent = r[1]; li.appendChild(s); li.appendChild(b); ul.appendChild(li); });
  }
  function bar(parts) {
    var tot = 0; parts.forEach(function (x) { tot += Math.max(x, 0); });
    for (var i = 0; i !== parts.length; i++) { var el = $("b" + (i + 1)); if (el) el.style.width = (tot ? Math.max(parts[i], 0) / tot * 100 : 0) + "%"; }
  }
  // ---- sliders and tap choices: each writes into its box, then the sums run as before ----
  var K1 = "#1E2328", K2 = "#8FA5B7", K3 = "#C6CDD4";
  function mainId() { return $("pm") ? "pm" : "p"; }
  function setBox(id, v) {
    var el = $(id); if (!el) return;
    if (el.type === "checkbox") el.checked = v === "1";
    else if (el.tagName === "SELECT") el.value = v;
    else el.value = el.getAttribute("data-m") ? Math.round(+v).toLocaleString("en-GB") : String(v);
  }
  var share = 1;   // the auction price as a share of the open-market price (route calculator); null once typed by hand
  function sync() {
    var g = D.getElementById("gc"); if (!g) return;
    Array.prototype.forEach.call(g.querySelectorAll("input[type=range][data-gc-for]"), function (r) {
      var id = r.getAttribute("data-gc-for"), mx = r.getAttribute("data-gc-max");
      if (mx) r.max = String(Math.max(num(mx), +r.step || 1));
      if (D.activeElement !== r) r.value = String(Math.min(Math.max(num(id), +r.min), +r.max));
      var pc = (r.value - r.min) / (r.max - r.min) * 100; r.style.setProperty("--p", (isFinite(pc) ? pc : 0) + "%");
    });
    Array.prototype.forEach.call(g.querySelectorAll("[data-gc-show]"), function (b) {
      var v = num(b.getAttribute("data-gc-show")); b.textContent = b.getAttribute("data-gc-money") ? gbp(v) : v + (b.getAttribute("data-gc-unit") || "");
    });
    Array.prototype.forEach.call(g.querySelectorAll("button[data-gc-for]"), function (b) {
      var id = b.getAttribute("data-gc-for"), v = b.getAttribute("data-v"), el = $(id), on = false;
      if (!el) return;
      if (v.charAt(0) === "x") { var m = num(mainId()); on = m > 0 && Math.abs(num(id) - Math.round(m * parseFloat(v.slice(1)))) < 1; }
      else if (el.type === "checkbox") on = (el.checked ? "1" : "0") === v;
      else if (el.tagName === "SELECT") on = el.value === v;
      else on = Math.abs(num(id) - parseFloat(v)) < 1e-9;
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }
  function follow() { if (share && $("pa")) setBox("pa", Math.round(num(mainId()) * share)); }
  function sdlt(price, type, nonRes) {
    var useFtb = type === "ftb" && price <= RATES.ftbMax, bands = useFtb ? RATES.ftb : RATES.standard;
    var extra = (type === "add" && price >= RATES.additionalFrom ? RATES.additional : 0) + (nonRes ? RATES.nonResident : 0), tax = 0, lower = 0, parts = [];
    for (var i = 0; i !== bands.length && price > lower; i++) {
      var top = bands[i][0], slice = Math.min(price, top) - lower, rate = bands[i][1] + extra;
      if (slice > 0) { tax += slice * rate; parts.push([lower, Math.min(price, top), rate, slice * rate]); }
      lower = top;
    }
    return { tax: Math.floor(tax + 1e-6), parts: parts, ftbLost: type === "ftb" && !useFtb };
  }
  function band(p) { return (p[0] === 0 ? "Up to " + gbp(p[1]) : gbp(p[0] + 1) + " to " + gbp(p[1])) + " at " + +(p[2] * 100).toFixed(2) + "%"; }
  function aFee(p, rate) { return p ? Math.max(p * rate / 100, C.auctionMin) * 1.2 : 0; }
  var note = "";
  var run = {
    sell: function () {
      var p = num("p"), fa = Math.min(num("fa"), 100), fee = p * fa / 100, vat = fee * 0.2, l = num("l"), m = num("m"), o = num("o"), out = p - fee - vat - l - o - m;
      set("out", gbp(out));
      bar([out, fee + vat, l + o + m]);
      rows([["Sale price", gbp(p)], ["Our fee, " + +fa.toFixed(2) + "% (paid on completion)", minus(fee), 0, K2], ["VAT on the fee", minus(vat), 0, K2], ["Solicitor", minus(l), 0, K3], ["Other costs", minus(o), 0, K3], ["Mortgage paid off", minus(m), 0, K3], ["You walk away with", gbp(out), 1, K1]]);
      note = "Selling costs calculator: sale price " + gbp(p) + ", walk away with about " + gbp(out);
    },
    route: function () {
      var pm = num("pm"), pa = num("pa"), fa = Math.min(num("fa"), 100), fu = Math.min(num("fu"), 100), h = num("h"), mm = num("mm"), ma = num("ma");
      var feeM = pm * fa / 100 * 1.2, feeA = aFee(pa, fu), keepM = pm - feeM - h * mm, keepA = pa - feeA - h * ma, d = keepM - keepA;
      set("om", gbp(keepM)); set("oa", gbp(keepA));
      $("bm").className = d > 0.5 ? "win" : ""; $("ba").className = d < -0.5 ? "win" : "";
      set("msg", Math.abs(d) < 0.5 ? "Both routes leave you about the same." : d > 0 ? "Our estate agency leaves you about " + gbp(d) + " more." : "Our auction leaves you about " + gbp(-d) + " more.");
      rows([["Our estate agency fee, " + +fa.toFixed(2) + "% + VAT", minus(feeM)], ["Our auction fee, " + +fu.toFixed(2) + "% + VAT", minus(feeA)], ["Keeping the property, open market", minus(h * mm)], ["Keeping the property, auction", minus(h * ma)]]);
      note = "Auction or estate agency calculator: open market " + gbp(pm) + " (keeps " + gbp(keepM) + "), auction " + gbp(pa) + " (keeps " + gbp(keepA) + ")";
    },
    sdlt: function () {
      var p = num("p"), t = $("t").value, nr = $("nr").checked, r = sdlt(p, t, nr), m = [];
      set("out", gbp(r.tax)); set("eff", p ? "That is " + pct(r.tax / p * 100) + " of the price." : "");
      rows(r.parts.map(function (x) { return [band(x), gbp(x[3])]; }).concat([["Total stamp duty", gbp(r.tax), 1]]));
      if (r.ftbLost) m.push("First-time buyer relief only applies up to \u00a3500,000, so the standard rates are used.");
      if (t === "add") m.push("You may get the 5% surcharge back if you sell your previous main home within 3 years.");
      m.push("Stamp duty is due within 14 days of completion. Your solicitor usually pays it for you.");
      set("msg", m.join(" "));
      note = "Stamp duty calculator: purchase price " + gbp(p) + ", stamp duty " + gbp(r.tax);
    },
    abuy: function () {
      var p = num("p"), dp = Math.min(num("d"), 100), fu = Math.min(num("fu"), 100), l = num("l"), s = num("s"), dep = p * dp / 100, fee = aFee(p, fu), r = sdlt(p, $("t").value, $("nr").checked);
      set("out", gbp(dep + fee));
      bar([dep, fee, p - dep + r.tax + l + s]);
      rows([["Deposit, " + +dp.toFixed(2) + "% (auction day)", gbp(dep), 0, K1], ["Buyer's fee incl. VAT (auction day)", gbp(fee), 0, K2], ["Rest of the price, normally within 28 days", gbp(p - dep), 0, K3], ["Stamp duty", gbp(r.tax), 0, K3], ["Solicitor", gbp(l), 0, K3], ["Survey", gbp(s), 0, K3], ["Total cost of buying", gbp(p + fee + r.tax + l + s), 1]]);
      note = "Auction buying costs calculator: winning bid " + gbp(p) + ", total cost " + gbp(p + fee + r.tax + l + s);
    },
    yield: function () {
      var p = num("p"), rent = num("r") * 12, v = Math.min(num("v"), 52), c = num("c"), l = num("l"), sd = $("sd").checked ? sdlt(p, "add", false).tax : 0;
      var got = rent * (52 - v) / 52, net = got - c, cost = p + sd + l;
      set("g", p ? pct(rent / p * 100) : "0%"); set("n", cost ? pct(net / cost * 100) : "0%");
      rows([["A full year's rent", gbp(rent)], ["Lost to empty weeks", minus(rent - got)], ["Running costs", minus(c)], ["Net income a year", gbp(net), 1], ["Stamp duty", gbp(sd)], ["Total cost to buy", gbp(cost)]]);
      note = "Rental yield calculator: price " + gbp(p) + ", rent " + gbp(rent / 12) + " a month, gross yield " + (p ? pct(rent / p * 100) : "0%");
    }
  };
  function calc() { var box = D.getElementById("gc"); if (!box) return; var f = run[box.getAttribute("data-k")]; if (f) { try { f(); } catch (e) {} } try { sync(); } catch (e) {} }
  D.addEventListener("input", function (e) {
    var t = e.target; if (!t || !t.getAttribute) return;
    var to = t.getAttribute("data-gc-for");
    if (to && t.type === "range") { setBox(to, t.value); if (to === mainId()) follow(); calc(); return; }
    if (t.id === "gc-pa") share = null;
    if (t.id === "gc-" + mainId()) follow();
    if (t.id && t.id.indexOf("gc-") === 0) calc();
  });
  D.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest("button[data-gc-for]") : null; if (!b) return;
    var id = b.getAttribute("data-gc-for"), v = b.getAttribute("data-v");
    if (v.charAt(0) === "x") { share = parseFloat(v.slice(1)); follow(); } else setBox(id, v);
    calc();
  });
  D.addEventListener("change", function (e) { if (e.target && e.target.id && e.target.id.indexOf("gc-") === 0) calc(); });
  D.addEventListener("focusout", function (e) { var t = e.target; if (!t || !t.getAttribute || !t.getAttribute("data-m")) return; var v = parseFloat(String(t.value).replace(/[^0-9.]/g, "")); t.value = isFinite(v) && v > 0 ? Math.round(v).toLocaleString("en-GB") : "0"; });
  // The next step: carry the figures into the enquiry form on this page when the form suits; otherwise follow the link.
  D.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("#gc-go") : null; if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    try { if (W.umami) W.umami.track("Calculator next step", { page: location.pathname }); } catch (x) {}
    var f = D.getElementById("gf-form"), v = f ? f.getAttribute("data-v") : "", h = a.getAttribute("href");
    var hp = String(h).split("#")[0], fits = (h === "/sell#form" && (v === "seller" || v === "appraisal")) || (hp === "/buy" && v === "buyer") || (hp === "/auctions" && v === "auction");
    if (fits && W.__aeGfGo) { e.preventDefault(); e.stopPropagation(); calc(); W.__aeGfGo(note); }
  }, true);
  // On the calculator pages, keep the figures in the address, so a refresh or a shared link shows the same result.
  var gcKeep = /^\/calculators\/[^\/]+$/.test(location.pathname), gcDef = {};
  function gcBoxes() { var g = D.getElementById("gc"); return g ? Array.prototype.filter.call(g.querySelectorAll("input[id^='gc-'],select[id^='gc-']"), function (el) { return el.type !== "range" && el.type !== "hidden"; }) : []; }
  function gcVal(el) { var id = el.id.slice(3); return el.type === "checkbox" ? (el.checked ? "1" : "0") : el.tagName === "SELECT" ? String(el.value) : String(num(id)); }
  function gcSave() {
    if (!gcKeep || !W.URLSearchParams || !W.history || !history.replaceState) return;
    var q = new URLSearchParams(location.search), keys = []; q.forEach(function (v, k) { if (k.indexOf("gc-") === 0) keys.push(k); }); keys.forEach(function (k) { q.delete(k); });
    gcBoxes().forEach(function (el) { var v = gcVal(el); if (v !== gcDef[el.id]) q.set(el.id, v); });
    var s = q.toString(), u = location.pathname + (s ? "?" + s : "") + location.hash;
    if (u !== location.pathname + location.search + location.hash) { try { history.replaceState(history.state, "", u); } catch (x) {} }
  }
  if (gcKeep) {
    gcBoxes().forEach(function (el) { gcDef[el.id] = gcVal(el); });
    try {
      var gq = new URLSearchParams(location.search);
      gcBoxes().forEach(function (el) {
        var v = gq.get(el.id); if (v === null) return; var id = el.id.slice(3);
        if (el.type === "checkbox") { if (v === "0" || v === "1") setBox(id, v); }
        else if (el.tagName === "SELECT") { if (Array.prototype.some.call(el.options, function (o) { return o.value === v; })) setBox(id, v); }
        else if (/^\d{1,9}(\.\d{1,4})?$/.test(v)) { setBox(id, v); if (id === "pa") share = null; }
      });
    } catch (x) {}
    var gcCalc = calc; calc = function () { gcCalc(); gcSave(); };
  }
  calc(); setTimeout(calc, 1500);
}
function gcJs() { return grFn(GC_SCRIPT, { auctionMin: GC_FEES.auctionMin }); }
