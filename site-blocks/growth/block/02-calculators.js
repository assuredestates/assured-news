// ---- Growth v1 (2): one calculator on every page where it helps, set up for that page (the way lenders put a
// loan calculator on each product page), with a next step that leads into the enquiry form on the same page; and a
// page of its own for each calculator. The fees are boxes the visitor can change; no fee of ours is stated here. ----
const GC_FEES = { agency: 1, auction: 1.5, auctionMin: 2000 };
const GC_CHECKED = "20 December 2026";
const GC_CSS = `<style id="gc-css">
.gc{background:#fff;border:1px solid #E4DED1;border-radius:22px;padding:26px 28px;margin:8px 0 34px;max-width:780px;box-sizing:border-box;scroll-margin-top:110px}
.gc-pill{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:#E7EBF2;color:#1E3A6E;border-radius:999px;padding:5px 10px;margin:0 0 10px}
.gc h2.gc-h{font-size:26px;line-height:1.2;margin:0 0 6px;color:#12213F;font-weight:800}
.gc p.gc-p{font-size:15.5px;line-height:1.5;color:#5B5E66;margin:0 0 18px;max-width:none}
.gc-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:26px;align-items:start}
.gc-f{display:grid;gap:12px;min-width:0}.gc-r{min-width:0}
.gc-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;align-items:end}
.gc-f label{display:grid;gap:5px;font-weight:600;font-size:14px;line-height:1.3;color:#181A1F}
.gc-f label small{font-weight:400;font-size:12.5px;color:#5B5E66}
.gc-in{display:flex;align-items:center;border:1.5px solid #C9C3B6;border-radius:8px;background:#fff;height:44px;box-sizing:border-box;overflow:hidden}
.gc-in:focus-within{border-color:#1E3A6E;box-shadow:0 0 0 3px rgba(30,58,110,.18)}
.gc-in span{padding:0 0 0 12px;color:#5B5E66;font-weight:600;font-size:16px}.gc-in span.gc-u{padding:0 12px 0 0;font-weight:400;font-size:14px;white-space:nowrap}
.gc-in input{font:inherit;font-size:16px;font-weight:400;border:0;outline:0;background:transparent;width:100%;min-width:0;padding:0 10px;height:100%;color:#181A1F}
.gc-f select{font:inherit;font-size:16px;font-weight:400;border:1.5px solid #C9C3B6;border-radius:8px;padding:0 10px;width:100%;box-sizing:border-box;background:#fff;color:#181A1F;height:44px}
.gc-f label.gc-chk{display:flex;gap:8px;align-items:flex-start;font-weight:400;font-size:14.5px}.gc-chk input{margin-top:3px}
.gc-r{background:#F6F3EC;border-radius:16px;padding:20px}
.gc-big{margin:0;font-size:14.5px;font-weight:600;color:#5B5E66}
.gc-big b{display:block;font-size:34px;line-height:1.15;color:#12213F;font-weight:800;margin-top:2px}
.gc-vs{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}.gc-vs>div{background:#fff;border-radius:12px;padding:11px 14px;border:2px solid transparent;display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0}
.gc-vs>div.win{border-color:#12213F}.gc-vs span{display:block;font-size:13.5px;line-height:1.3;font-weight:600;color:#5B5E66}.gc-vs b{font-size:22px;color:#12213F;font-weight:800;white-space:nowrap}
.gc-msg{margin:10px 0 0;font-size:14.5px;line-height:1.45;color:#181A1F}.gc-msg:empty{display:none}
ul.gc-rows{list-style:none;margin:14px 0 0;padding:0;font-size:14.5px;display:grid;gap:0}
ul.gc-rows li{display:flex;justify-content:space-between;gap:12px;padding:7px 0;border-top:1px solid #E4DED1;margin:0;position:static}
ul.gc-rows li:before{content:none!important}
ul.gc-rows li.t{font-weight:700}ul.gc-rows li b{font-weight:600;white-space:nowrap}
.gc-next{display:grid;gap:8px;margin-top:16px}
.gc-go{font:inherit;font-weight:700;font-size:16px;border:0;cursor:pointer;width:100%;background:var(--coral,#C9A66B);color:#12213F;border-radius:10px;padding:13px;text-align:center;display:block;text-decoration:none;box-sizing:border-box}
.gc-go:hover{filter:brightness(.97)}.gc a.gc-go,.gc a.gc-go:hover{text-decoration:none!important}
.gc-more{font-size:14px;color:#5B5E66;margin:0}.gc-more a{font-weight:600}
.gc-small{font-size:12.5px;line-height:1.45;color:#5B5E66;margin:14px 0 0}
@media (max-width:760px){.gc{padding:20px 16px;border-radius:18px}.gc-body{grid-template-columns:minmax(0,1fr);gap:18px}.gc h2.gc-h{font-size:22px}.gc-big b{font-size:30px}}
@media (max-width:360px){.gc-two{grid-template-columns:1fr}}
</style>`;
function gcMoney(id, label, val, hint) { return '<label>' + label + (hint ? " <small>" + hint + "</small>" : "") + '<span class="gc-in"><span>&pound;</span><input type="text" inputmode="numeric" id="gc-' + id + '" value="' + val + '" data-m="1"></span></label>'; }
function gcNum(id, label, val, unit, hint) { return '<label>' + label + (hint ? " <small>" + hint + "</small>" : "") + '<span class="gc-in"><input type="text" inputmode="decimal" id="gc-' + id + '" value="' + val + '"><span class="gc-u">' + unit + "</span></span></label>"; }
const GC_BUYER = '<label>Who is buying?<select id="gc-t"><option value="home">Moving home (not a first-time buyer)</option><option value="ftb">First-time buyer</option><option value="add">Buy-to-let, second home or extra property</option></select></label>'
  + '<label class="gc-chk"><input type="checkbox" id="gc-nr"> <span>Buyer is not a UK resident (adds 2%)</span></label>';
function gcTwo(a, b) { return '<div class="gc-two">' + a + b + "</div>"; }
function gcFmt(n) { return Math.round(n).toLocaleString("en-GB"); }
// k: sell | route | sdlt | abuy | yield. o: { h, p, price, rent, more:[[href,text]...] }.
function gcHtml(k, o) {
  const price = gcFmt(o.price || { sell: 250000, route: 200000, sdlt: 250000, abuy: 150000, yield: 150000 }[k]);
  const feeA = gcNum("fa", "Estate agent's fee", GC_FEES.agency, "% + VAT", "Change it to the fee you have been quoted"), feeU = gcNum("fu", "Auction fee", GC_FEES.auction, "% + VAT");
  let f, r, go, note;
  if (k === "sell") {
    f = gcMoney("p", "Sale price", price) + gcTwo(feeA, gcMoney("l", "Solicitor", "1,200", "Estimate, incl. VAT")) + gcTwo(gcMoney("m", "Mortgage to pay off", "0"), gcMoney("o", "Other costs", "0", "Removals, EPC"));
    r = '<p class="gc-big">You could walk away with about<b id="gc-out">&pound;0</b></p><ul class="gc-rows" id="gc-rows"></ul>';
    go = "Get my free valuation"; note = "Before any capital gains tax, which does not usually apply to your own home.";
  } else if (k === "route") {
    f = gcTwo(gcMoney("pm", "Open-market price", price), gcMoney("pa", "Auction price", price)) + gcTwo(feeA.replace(' <small>Change it to the fee you have been quoted</small>', ""), feeU)
      + gcMoney("h", "Monthly cost of keeping the property", "0", "Mortgage interest, council tax, insurance, bills")
      + gcTwo(gcNum("mm", "Months to complete, open market", "5", "months"), gcNum("ma", "Months to complete, auction", "2", "months"));
    r = '<div class="gc-vs"><div id="gc-bm"><span>Open market, you keep</span><b id="gc-om">&pound;0</b></div><div id="gc-ba"><span>Auction, you keep</span><b id="gc-oa">&pound;0</b></div></div><p class="gc-msg" id="gc-msg" style="font-weight:700"></p><ul class="gc-rows" id="gc-rows"></ul>';
    go = "Get a free valuation for both routes"; note = "Auction prices can differ from open-market prices, so enter the price you expect for each. The auction fee has a minimum of &pound;" + gcFmt(GC_FEES.auctionMin) + " + VAT. Solicitor's costs are left out because they are similar for both.";
  } else if (k === "sdlt") {
    f = gcMoney("p", "Purchase price", price) + GC_BUYER;
    r = '<p class="gc-big">Stamp duty to pay<b id="gc-out">&pound;0</b></p><p class="gc-msg" id="gc-eff"></p><ul class="gc-rows" id="gc-rows"></ul><p class="gc-msg" id="gc-msg" style="font-size:13.5px;color:#5B5E66"></p>';
    go = "Register as a buyer"; note = "Residential property in England, at the rates in force since 1 April 2025. Checked " + GC_CHECKED + ".";
  } else if (k === "abuy") {
    f = gcMoney("p", "Winning bid", price) + gcTwo(gcNum("d", "Deposit", "10", "%"), gcNum("fu", "Buyer's fee", GC_FEES.auction, "% + VAT")) + GC_BUYER + gcTwo(gcMoney("l", "Solicitor", "1,500", "Estimate"), gcMoney("s", "Survey", "0", "Optional"));
    r = '<p class="gc-big">To pay on auction day<b id="gc-out">&pound;0</b></p><ul class="gc-rows" id="gc-rows"></ul>';
    go = "Hear about our first auction"; note = "The buyer's fee has a minimum of &pound;" + gcFmt(GC_FEES.auctionMin) + " + VAT. Check each lot's legal pack for any extra costs set by the seller. Our first auction is in late June 2027.";
  } else {
    f = gcMoney("p", "Purchase price", price) + gcTwo(gcMoney("r", "Monthly rent", gcFmt(o.rent || 850)), gcNum("v", "Empty weeks a year", "2", "weeks")) + gcTwo(gcMoney("c", "Yearly running costs", "1,000", "Insurance, repairs"), gcMoney("l", "Solicitor and survey", "2,000"))
      + '<label class="gc-chk"><input type="checkbox" id="gc-sd" checked> <span>Include stamp duty at the additional property rate</span></label>';
    r = '<div class="gc-vs"><div><span>Gross yield</span><b id="gc-g">0%</b></div><div><span>Net yield</span><b id="gc-n">0%</b></div></div><ul class="gc-rows" id="gc-rows"></ul>';
    go = "Tell us what you are looking for"; note = "Before mortgage costs and income tax. We sell property only; we do not offer lettings or management.";
  }
  const more = (o.more || []).map((m) => '<a href="' + m[0] + '">' + m[1] + "</a>").join(" &middot; ");
  return '<section class="gc" id="gc" data-k="' + k + '" aria-labelledby="gc-title"><span class="gc-pill">Calculator</span><h2 class="gc-h" id="gc-title">' + o.h + '</h2><p class="gc-p">' + o.p + "</p>"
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
    list.forEach(function (r) { var li = D.createElement("li"), s = D.createElement("span"), b = D.createElement("b"); if (r[2]) li.className = "t"; s.textContent = r[0]; b.textContent = r[1]; li.appendChild(s); li.appendChild(b); ul.appendChild(li); });
  }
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
      rows([["Sale price", gbp(p)], ["Estate agent's fee, " + +fa.toFixed(2) + "%", minus(fee)], ["VAT on the fee", minus(vat)], ["Solicitor", minus(l)], ["Other costs", minus(o)], ["Mortgage paid off", minus(m)], ["You walk away with", gbp(out), 1]]);
      note = "Selling costs calculator: sale price " + gbp(p) + ", walk away with about " + gbp(out);
    },
    route: function () {
      var pm = num("pm"), pa = num("pa"), fa = Math.min(num("fa"), 100), fu = Math.min(num("fu"), 100), h = num("h"), mm = num("mm"), ma = num("ma");
      var feeM = pm * fa / 100 * 1.2, feeA = aFee(pa, fu), keepM = pm - feeM - h * mm, keepA = pa - feeA - h * ma, d = keepM - keepA;
      set("om", gbp(keepM)); set("oa", gbp(keepA));
      $("bm").className = d > 0.5 ? "win" : ""; $("ba").className = d < -0.5 ? "win" : "";
      set("msg", Math.abs(d) < 0.5 ? "Both routes leave you about the same." : d > 0 ? "The open market leaves you about " + gbp(d) + " more." : "Auction leaves you about " + gbp(-d) + " more.");
      rows([["Estate agent's fee incl. VAT", minus(feeM)], ["Auction fee incl. VAT", minus(feeA)], ["Keeping the property, open market", minus(h * mm)], ["Keeping the property, auction", minus(h * ma)]]);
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
      rows([["Deposit, " + +dp.toFixed(2) + "% (auction day)", gbp(dep)], ["Buyer's fee incl. VAT (auction day)", gbp(fee)], ["Rest of the price, normally within 28 days", gbp(p - dep)], ["Stamp duty", gbp(r.tax)], ["Solicitor", gbp(l)], ["Survey", gbp(s)], ["Total cost of buying", gbp(p + fee + r.tax + l + s), 1]]);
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
  function calc() { var box = D.getElementById("gc"); if (!box) return; var f = run[box.getAttribute("data-k")]; if (f) { try { f(); } catch (e) {} } }
  D.addEventListener("input", function (e) { if (e.target && e.target.id && e.target.id.indexOf("gc-") === 0) calc(); });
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
  calc(); setTimeout(calc, 1500);
}
function gcJs() { return grFn(GC_SCRIPT, { auctionMin: GC_FEES.auctionMin }); }
