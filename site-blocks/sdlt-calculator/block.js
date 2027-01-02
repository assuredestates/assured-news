
// ---------- Detailed stamp duty calculator (2 Jan 2027, Thanby: "can you add a SDLT calculator like this: sdltcalc.uk", "add it where relevant") ----------
// Outermost block. Replaces the short stamp duty calculator (section.gc data-k="sdlt") wherever it stands, adds the same
// calculator to the commercial tax guide and the buy to let stamp duty guide, fuller rates and questions on
// /calculators/stamp-duty-calculator, and links from the other places people ask about stamp duty.
// The sums live in SQ_TAX only: the page tables and the visitor's browser both use it. Rates: GOV.UK, gov.scot, gov.wales.
// SQ_ON = false takes it all off again and the short calculator comes back.
const SQ_ON = true;
const SQ_CHECKED = "2 January 2027";
const SQ_PAGE = "/calculators/stamp-duty-calculator";

// i: { at: eng|sco|wal, use: home|com, price, who: home|ftb|add|co, rep: no|later|sold, biz: 1|0, nr: 1|0, lease: 1|0, rent, years, vat: 1|0 }
function SQ_TAX(i) {
  var INF = Infinity, E = { home: [[125000, 0], [250000, 2], [925000, 5], [1500000, 10], [INF, 12]], ftb: [[300000, 0], [500000, 5]], com: [[150000, 0], [250000, 2], [INF, 5]] };
  var S = { home: [[145000, 0], [250000, 2], [325000, 5], [750000, 10], [INF, 12]], ftb: [[175000, 0], [250000, 2], [325000, 5], [750000, 10], [INF, 12]], com: [[150000, 0], [250000, 1], [INF, 5]] };
  var W = { home: [[225000, 0], [400000, 6], [750000, 7.5], [1500000, 10], [INF, 12]], add: [[180000, 5], [250000, 8.5], [400000, 10], [750000, 12.5], [1500000, 15], [INF, 17]], com: [[225000, 0], [250000, 1], [1000000, 5], [INF, 6]] };
  var at = i.at || "eng", home = i.use !== "com", vat = !home && i.vat ? 1.2 : 1, price = Math.max(0, i.price || 0) * vat;
  var who = home ? i.who || "home" : "", lease = at === "eng" && !!i.lease, years = lease ? Math.min(999, Math.max(1, Math.round(i.years || 1))) : 0, rent = lease ? Math.max(0, i.rent || 0) * vat : 0;
  // Leases of 7 years or less, and prices under 40,000, don't carry the surcharges.
  var major = !lease || years > 7, big = price >= 40000;
  var extra = home && major && big && (who === "co" || (who === "add" && i.rep !== "sold"));
  var nr = at === "eng" && home && !!i.nr && major, nrPrice = nr && (big || rent >= 1000), flat = false, ftbLost = false, bands, add = 0, kind;
  if (at === "eng") {
    bands = home ? E.home : E.com;
    if (who === "ftb") { if (price <= 500000) bands = E.ftb; else ftbLost = true; }
    if (who === "co" && !i.biz && price > 500000) { flat = true; bands = [[INF, 17]]; }
    else if (extra) add = 5;
    if (nrPrice) add += 2;
  } else if (at === "sco") bands = !home ? S.com : who === "ftb" ? S.ftb : S.home;
  else bands = !home ? W.com : extra ? W.add : W.home;
  function run(b, plus, amount) {
    var low = 0, t = 0, out = [];
    for (var n = 0; n !== b.length && amount > low; n++) {
      var top = Math.min(amount, b[n][0]), r = b[n][1] + plus, tx = (top - low) * r / 100;
      out.push({ from: low, to: top, rate: r, tax: tx, last: b[n][0] === INF }); t += tx; low = b[n][0];
    }
    return { parts: out, tax: t };
  }
  var m = run(bands, add, price), ads = at === "sco" && extra ? price * 0.08 : 0, npv = 0, rentTax = 0, rentParts = [];
  if (rent > 0) {
    var q = 1 / 1.035; npv = Math.floor(rent * q * (1 - Math.pow(q, years)) / (1 - q) + 1e-6);
    var rr = run(home ? [[125000, 0], [INF, 1]] : [[150000, 0], [5000000, 1], [INF, 2]], nrPrice ? 2 : 0, npv);
    rentParts = rr.parts; rentTax = Math.floor(rr.tax + 1e-6);
  }
  var tax = Math.floor(m.tax + ads + 1e-6) + rentTax;
  return { tax: tax, priceTax: Math.floor(m.tax + ads + 1e-6), parts: m.parts, ads: ads, npv: npv, rentTax: rentTax, rentParts: rentParts, paid: price, total: price + tax, extra: extra, nr: nrPrice, flat: flat, ftbLost: ftbLost };
}

// Runs in the visitor's browser. Must never contain a closing script tag.
function SQ_CLIENT(TAX, PAGE) {
  var W = window, D = document, root = D.getElementById("sdlt");
  if (!root || root.__sq) return; root.__sq = 1;
  var F = { at: "eng", use: root.getAttribute("data-use") || "home", price: +root.getAttribute("data-price") || 250000, who: root.getAttribute("data-who") || "home", rep: "no", biz: "1", nr: "0", lease: "0", rent: 0, years: 125, vat: "0" };
  var OK = { at: /^(eng|sco|wal)$/, use: /^(home|com)$/, who: /^(home|ftb|add|co)$/, rep: /^(no|later|sold)$/, biz: /^[01]$/, nr: /^[01]$/, lease: /^[01]$/, vat: /^[01]$/, price: /^\d{1,10}$/, rent: /^\d{1,9}$/, years: /^\d{1,3}$/ };
  var NAME = { eng: "Stamp duty", sco: "LBTT", wal: "LTT" }, MAX = { home: 1500000, com: 3000000 };
  function q(s) { return root.querySelector(s); }
  function all(s) { return Array.prototype.slice.call(root.querySelectorAll(s)); }
  function gbp(n) { var r = Math.round(n * 100) / 100, whole = Math.abs(r - Math.round(r)) < 0.005; return "\u00a3" + (whole ? Math.round(r).toLocaleString("en-GB") : r.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })); }
  function k(n) { return n >= 1e6 ? "\u00a3" + +(n / 1e6).toFixed(2) + "m" : "\u00a3" + +(n / 1000).toFixed(1) + "k"; }
  function num(v) { var x = Math.round(parseFloat(String(v).replace(/[^0-9.]/g, ""))); return isFinite(x) && x > 0 ? Math.min(x, 9999999999) : 0; }
  function inp(over) { var o = {}; for (var a in F) o[a] = F[a]; for (var b in over || {}) o[b] = over[b]; ["biz", "nr", "lease", "vat"].forEach(function (x) { o[x] = o[x] === "1"; }); return o; }
  function text(s, t) { var e = q(s); if (e) e.textContent = t; }
  function show(name, on) { all('[data-sq-when="' + name + '"]').forEach(function (e) { e.hidden = !on; }); }
  function row(ul, a, b, cls) { var li = D.createElement("li"), s = D.createElement("span"), v = D.createElement("b"); if (cls) li.className = cls; s.textContent = a; v.textContent = b; li.appendChild(s); li.appendChild(v); ul.appendChild(li); }
  function band(p) { return (p.from === 0 ? (p.last ? "The whole amount" : "Up to " + gbp(p.to)) : gbp(p.from + 1) + " to " + gbp(p.to)) + " at " + p.rate + "%"; }
  function say(list) { var b = q(".sq-say"); b.textContent = ""; list.forEach(function (t) { var p = D.createElement("p"); p.textContent = t; b.appendChild(p); }); b.hidden = !list.length; }
  function due() {
    var dd = q("#sq-dd"), mm = +q("#sq-dm").value, yy = +q("#sq-dy").value, days = F.at === "eng" ? 14 : 30, last = mm ? new Date(Date.UTC(yy || 2028, mm, 0)).getUTCDate() : 31;
    for (var n = 29; n !== 32; n++) dd.options[n].hidden = dd.options[n].disabled = n > last;
    if (+dd.value > last) dd.value = String(last);
    if (!+dd.value || !mm || !yy) return text(".sq-due", F.at === "eng" ? "The return and the tax are due within 14 days of completion. Your solicitor usually deals with both." : "The return and the tax are due within 30 days of completion. Your solicitor usually deals with both.");
    var d = new Date(Date.UTC(yy, mm - 1, +dd.value + days));
    text(".sq-due", "Return and tax due by " + d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }) + ".");
  }
  var note = "";
  function draw() {
    var home = F.use === "home", eng = F.at === "eng", r = TAX(inp()), tn = NAME[F.at], msg = [];
    all("button[data-sq]").forEach(function (b) { b.setAttribute("aria-pressed", F[b.getAttribute("data-sq")] === b.getAttribute("data-v") ? "true" : "false"); });
    all("[data-sq-amt]").forEach(function (b) { b.textContent = gbp(TAX(inp({ who: b.getAttribute("data-sq-amt") })).tax); });
    show("home", home); show("com", !home); show("add", home && F.who === "add"); show("co", home && eng && F.who === "co"); show("nr", home && eng);
    show("eng", eng); show("lease", eng && F.lease === "1");
    text("#sq-plab", eng && F.lease === "1" ? "Price paid for the lease" : "Purchase price");
    var rg = q("#sq-r"), mx = MAX[F.use]; rg.max = mx; if (D.activeElement !== rg) rg.value = Math.min(Math.max(F.price, +rg.min), mx);
    rg.style.setProperty("--p", (Math.min(Math.max(F.price, +rg.min), mx) - rg.min) / (mx - rg.min) * 100 + "%"); rg.setAttribute("aria-valuetext", gbp(F.price)); text("#sq-max", k(mx) + "+");
    text("#sq-tl", (eng ? "Stamp duty" : tn) + " to pay"); text("#sq-out", gbp(r.tax));
    text("#sq-eff", r.paid ? "That is " + (r.tax / r.paid * 100).toFixed(2) + "% of the price" + (r.paid !== F.price ? " with VAT." : ".") : "");
    var bar = q(".sq-bar"); bar.textContent = "";
    r.parts.forEach(function (p) {
      var d = D.createElement("i"), a = D.createElement("b"), s = D.createElement("small"); d.style.flexGrow = Math.max((p.to - p.from) / (r.paid || 1), 0.001);
      a.style.background = "rgba(244,123,32," + Math.min(0.14 + p.rate * 0.05, 0.95) + ")"; a.textContent = p.rate + "%"; s.textContent = k(p.to); d.appendChild(a); d.appendChild(s); bar.appendChild(d);
    });
    bar.hidden = r.parts.length === 0;
    var ul = q(".sq-rows"); ul.textContent = "";
    r.parts.forEach(function (p) { row(ul, band(p), gbp(p.tax)); });
    if (r.ads) row(ul, "Additional Dwelling Supplement, 8% of the price", gbp(r.ads));
    if (r.rentParts.length) { row(ul, "Rent over the lease, at today\u2019s value", gbp(r.npv), "sq-sub"); r.rentParts.forEach(function (p) { row(ul, "Rent: " + band(p).replace(/^Up/, "up"), gbp(p.tax)); }); }
    row(ul, "Total " + (eng ? "stamp duty" : tn), gbp(r.tax), "t");
    row(ul, "Price" + (r.paid !== F.price ? " with VAT" : "") + " plus tax", gbp(r.total), "t");
    if (r.ftbLost) msg.push("First-time buyer relief stops at \u00a3500,000, so the normal rates are used. At \u00a3500,000 exactly the tax would be " + gbp(TAX(inp({ price: 500000 })).tax) + ".");
    if (F.who === "ftb" && home && F.at === "wal") msg.push("Wales has no first-time buyer relief. Everyone buying a main home pays nothing up to \u00a3225,000.");
    if (F.who === "ftb" && home && F.at !== "wal") msg.push("Everyone buying must be a first-time buyer, and it must be a home you will live in.");
    if (r.extra && F.who === "add" && F.rep === "later") msg.push("Sell your old main home within 3 years and you could claim back " + gbp(r.tax - TAX(inp({ rep: "sold" })).tax) + ".");
    if (home && F.who === "add" && F.rep === "sold") msg.push("Normal rates apply when you have already sold your old main home and this one replaces it, even if you own other property.");
    if (home && (F.who === "add" || F.who === "co") && F.rep !== "sold" && r.paid < 40000) msg.push("The extra rates don\u2019t apply below \u00a340,000.");
    if (r.flat) msg.push("A company buying a home over \u00a3500,000 that it won\u2019t let, develop or trade usually pays a flat rate of 17%. Yearly ATED tax may be due too.");
    if (home && eng && F.who === "co" && F.biz === "1" && r.paid > 500000) msg.push("Your solicitor needs to claim relief from the 17% company rate on the return.");
    if (r.nr) msg.push("The 2% can sometimes be claimed back if the buyer goes on to spend 183 days in the UK within a year.");
    if (!home) msg.push("These rates also cover mixed-use property and six or more homes bought in one deal.");
    if (eng && F.lease === "1") msg.push("Assumes the same rent every year. If it rises in the first five years, ask your solicitor for the exact figure.");
    say(msg); due();
    note = (eng ? "Stamp duty" : tn) + " calculator: " + (home ? "home" : "commercial or mixed use") + " at " + gbp(F.price) + ", tax " + gbp(r.tax);
  }
  function box(id, v) { var e = q("#sq-" + id); if (e && D.activeElement !== e) e.value = (+v).toLocaleString("en-GB"); }
  root.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button,a") : null; if (!b) return;
    var key = b.getAttribute("data-sq");
    if (key) {
      F[key] = b.getAttribute("data-v");
      if (key === "use") { F.years = F.use === "com" ? 10 : 125; box("years", F.years); if (F.use === "com" && F.lease === "1" && !F.rent) { F.rent = 15000; box("rent", F.rent); } }
      if (key === "lease" && F.lease === "1" && !F.rent) { F.rent = F.use === "com" ? 15000 : 250; box("rent", F.rent); }
      draw(); return;
    }
    if (b.className.indexOf("sq-share") > -1) return share(b);
    if (b.id === "sq-go" && !(e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) {
      try { if (W.umami) W.umami.track("Calculator next step", { page: location.pathname }); } catch (x) {}
      var f = D.getElementById("gf-form"); if (f && f.getAttribute("data-v") === "buyer" && W.__aeGfGo) { e.preventDefault(); W.__aeGfGo(note); }
    }
  });
  root.addEventListener("input", function (e) {
    var t = e.target, id = t.id;
    if (id === "sq-r") { F.price = +t.value; box("price", F.price); } else if (id === "sq-price") F.price = num(t.value); else if (id === "sq-rent") F.rent = num(t.value); else if (id === "sq-years") F.years = Math.min(num(t.value), 999); else if (!/^sq-d[dmy]$/.test(id)) return;
    draw();
  });
  root.addEventListener("focusout", function (e) { var id = (e.target.id || "").slice(3); if (id === "price" || id === "rent" || id === "years") { if (id === "years" && !F.years) F.years = 1; e.target.value = F[id].toLocaleString("en-GB"); draw(); } });
  function share(b) {
    var p = ["at=" + F.at, "use=" + F.use, "price=" + F.price];
    if (F.use === "home") { p.push("who=" + F.who); if (F.who === "add") p.push("rep=" + F.rep); if (F.who === "co") p.push("biz=" + F.biz); if (F.nr === "1") p.push("nr=1"); } else if (F.vat === "1") p.push("vat=1");
    if (F.at === "eng" && F.lease === "1") p.push("lease=1", "rent=" + F.rent, "years=" + F.years);
    var u = location.origin + PAGE + "?" + p.join("&"), s = b.querySelector("span"), was = "Share this result";
    function done(t) { s.textContent = t; setTimeout(function () { s.textContent = was; }, 2500); }
    if (navigator.share && /Mobi|iPhone|iPad|Android/.test(navigator.userAgent)) { navigator.share({ title: "Stamp duty result", text: note, url: u }).catch(function () {}); return; }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { done("Link copied"); }, function () { W.prompt("Copy this link", u); }); else W.prompt("Copy this link", u);
  }
  try {
    new URLSearchParams(location.search).forEach(function (v, key) { if (OK.hasOwnProperty(key) && OK[key].test(v)) F[key] = typeof F[key] === "number" ? +v : v; });
    if (F.use === "com" && !/[?&]years=/.test(location.search)) F.years = 10;
    if (F.at !== "eng" || F.lease === "1") q(".sq-fine").open = true;
  } catch (x) {}
  (function () { var y = new Date().getFullYear(); [y - 1, y, y + 1, y + 2].forEach(function (x) { var o = D.createElement("option"); o.value = o.textContent = String(x); q("#sq-dy").appendChild(o); }); })();
  box("price", F.price); box("rent", F.rent); box("years", F.years); draw();
}

const SQ_CSS = `<style id="sq-css">
.sq{background:#fff;border:1px solid #E2DDD6;margin:8px 0 34px;max-width:860px;box-sizing:border-box;scroll-margin-top:110px;container-type:inline-size;color:#23262B;text-align:left;font-family:"DM Sans",system-ui,sans-serif}
.sq *{box-sizing:border-box}.sq [hidden]{display:none!important}
.sq-in{padding:28px}
.sq-pill{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;background:#FBF7F2;color:#23262B;padding:6px 10px;margin:0 0 12px}
.sq .sq-h{font-size:27px;line-height:1.2;margin:0 0 6px;padding:0;border:0;color:#23262B}
.sq p.sq-p{font-size:16px;line-height:1.5;color:#5C6067;margin:0 0 20px;max-width:none}
.sq-body{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;align-items:start}
.sq-f{display:grid;gap:20px;min-width:0}
.sq fieldset{margin:0;padding:0;border:0;min-width:0}
.sq legend,.sq .sq-lab{display:block;font-weight:600;font-size:14.5px;line-height:1.35;color:#23262B;padding:0;margin:0 0 8px}
.sq legend small,.sq .sq-lab small{display:block;font-weight:400;font-size:13px;color:#5C6067}
.sq-ch{display:flex;flex-wrap:wrap;gap:8px}
.sq-ch button,.sq-who button{font:inherit;font-size:15px;font-weight:600;line-height:1.25;color:#23262B;background:#fff;border:1px solid #CFC9C1;border-radius:0;padding:11px 14px;min-height:44px;cursor:pointer;margin:0;text-align:left;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:background .15s,border-color .15s}
.sq-ch button:hover,.sq-who button:hover{border-color:#23262B}
.sq-ch button[aria-pressed=true],.sq-who button[aria-pressed=true]{background:#24272C;border-color:#24272C;color:#fff}
.sq-who{display:grid;gap:8px}.sq-who button{display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%}
.sq-who button b{font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums}
.sq button:focus-visible,.sq a:focus-visible,.sq summary:focus-visible,.sq input:focus-visible{outline:2px solid #F47B20;outline-offset:2px}
.sq-price{display:flex;align-items:center;font-size:40px;font-weight:700;letter-spacing:-.02em;line-height:1.1;border-bottom:2px dashed #CFC9C1}
.sq-price:focus-within{border-bottom-color:#F47B20}
.sq .sq-price input{font:inherit;color:inherit;letter-spacing:inherit;background:transparent;border:0;box-shadow:none;width:100%;min-width:0;padding:0;margin:0;outline:0;height:auto;border-radius:0}
.sq input[type=range]{-webkit-appearance:none;appearance:none;display:block;width:100%;height:44px;background:transparent;margin:4px 0 0;padding:0;border:0;touch-action:pan-y;cursor:pointer}
.sq input[type=range]::-webkit-slider-runnable-track{height:8px;background:linear-gradient(90deg,#F47B20 var(--p,20%),#E2DDD6 var(--p,20%))}
.sq input[type=range]::-moz-range-track{height:8px;background:linear-gradient(90deg,#F47B20 var(--p,20%),#E2DDD6 var(--p,20%))}
.sq input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:28px;height:28px;margin-top:-10px;border-radius:50%;background:#fff;border:6px solid #F47B20;box-shadow:0 1px 5px rgba(0,0,0,.25)}
.sq input[type=range]::-moz-range-thumb{width:17px;height:17px;border-radius:50%;background:#fff;border:6px solid #F47B20}
.sq-ends{display:flex;justify-content:space-between;font-size:13px;color:#5C6067}
.sq-fine{border-top:1px solid #E2DDD6}
.sq-fine>summary{cursor:pointer;font-weight:600;font-size:15px;line-height:1.35;padding:13px 0;list-style:none;color:#23262B}
.sq-fine>summary::-webkit-details-marker{display:none}.sq-fine>summary:before{content:"+";display:inline-block;width:18px;color:#C2570C;font-weight:700}.sq-fine[open]>summary:before{content:"\\2212"}
.sq-fine>div{display:grid;gap:20px;padding:6px 0 4px}
.sq-two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:end}
.sq .sq-box{display:flex;align-items:center;height:46px;border:1px solid #CFC9C1;background:#fff;padding:0 12px;gap:4px;font-size:16px;font-weight:400}
.sq-box:focus-within{border-color:#F47B20;box-shadow:0 0 0 2px #F47B20}.sq .sq-box input:focus-visible,.sq .sq-price input:focus-visible{outline:0!important;box-shadow:none!important}
.sq .sq-box input{font:inherit;font-size:16px;color:#23262B;border:0;background:transparent;box-shadow:none;width:100%;min-width:0;height:100%;padding:0;margin:0;outline:0;border-radius:0}
.sq-date{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.3fr) minmax(0,1.15fr);gap:8px}
.sq .sq-date select{-webkit-appearance:none;appearance:none;display:block;width:100%;min-width:0;height:46px;margin:0;padding:0 24px 0 12px;font:inherit;font-size:16px;line-height:1.3;color:#23262B;background:#fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%2323262B' stroke-width='1.6'%3E%3Cpath d='M1 1.5l5 5 5-5'/%3E%3C/svg%3E") no-repeat right 9px center;border:1px solid #CFC9C1;border-radius:0;box-shadow:none;cursor:pointer;text-overflow:ellipsis}
.sq .sq-date select:focus-visible{outline:2px solid #F47B20;outline-offset:2px}
.sq-r{min-width:0;background:#FBF7F2;padding:22px}
.sq .sq-big{margin:0;font-size:16px;font-weight:600;line-height:1.3;color:#23262B}.sq-big b{display:block;font-size:42px;line-height:1.15;font-weight:700;letter-spacing:-.02em;margin-top:2px}
.sq .sq-eff{margin:4px 0 0;font-size:16px;line-height:1.45;color:#23262B;max-width:none}
.sq-bar{display:flex;gap:2px;margin:16px 0 0}.sq-bar i{flex:1 1 0;min-width:38px;font-style:normal;text-align:center}
.sq-bar b{display:block;font-size:12.5px;font-weight:600;line-height:28px;height:28px;color:#23262B;overflow:hidden}
.sq-bar small{display:block;font-size:12px;line-height:1.3;color:#5C6067;text-align:right;margin-top:4px;white-space:nowrap}
.sq ul.sq-rows{list-style:none;margin:14px 0 0;padding:0;font-size:14.5px;line-height:1.4}
.sq ul.sq-rows li{display:flex;justify-content:space-between;gap:12px;padding:9px 0;margin:0;border-top:1px solid #E2DDD6;font-size:inherit;position:static}
.sq ul.sq-rows li:before{content:none!important}.sq-rows li b{font-weight:600;white-space:nowrap;font-variant-numeric:tabular-nums}.sq-rows li.t{font-weight:700}.sq-rows li.t b{font-weight:700}
.sq-say{border-left:3px solid #F47B20;background:#fff;padding:12px 14px;margin:14px 0 0}
.sq .sq-say p{font-size:14.5px;line-height:1.5;margin:0;color:#23262B;max-width:none}.sq .sq-say p+p{margin-top:8px}
.sq-when{margin:16px 0 0}.sq .sq-due{font-size:14px;line-height:1.5;color:#5C6067;margin:8px 0 0;max-width:none}
.sq-next{display:grid;gap:10px;margin-top:18px}
.sq a.sq-go{display:block;background:#F47B20;color:#17191D;font-weight:700;font-size:16px;line-height:1.3;text-align:center;text-decoration:none;padding:14px}.sq a.sq-go:hover{background:#FF9440}
.sq button.sq-share{font:inherit;font-size:15px;font-weight:600;background:transparent;color:#23262B;border:1px solid #23262B;border-radius:0;padding:12px;min-height:44px;cursor:pointer;margin:0;width:100%}
.sq .sq-more{font-size:14.5px;line-height:1.7;margin:0;color:#5C6067;max-width:none}.sq .sq-more a{color:#23262B;text-decoration:underline;text-underline-offset:3px}
.sq .sq-small{font-size:13px;line-height:1.5;color:#5C6067;margin:18px 0 0;max-width:none}.sq .sq-small a{color:#23262B;text-decoration:underline}
@container (max-width:600px){.sq-in{padding:20px 16px}.sq-body{grid-template-columns:minmax(0,1fr);gap:22px}.sq .sq-h{font-size:23px}.sq-price{font-size:36px}.sq-big b{font-size:38px}.sq-r{padding:18px 16px}}
.sq-tw{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:10px 0 20px}.sq-tw table{width:100%;margin:0;border-collapse:collapse}.sq-tw td{white-space:nowrap}@media (max-width:600px){html body .sq-tw table.bj-tb{display:table!important;font-size:13.5px!important}html body .sq-tw table.bj-tb td,html body .sq-tw table.bj-tb th{padding:10px 6px!important;min-width:0!important}html body .sq-tw table.bj-tb th{font-size:11px!important;letter-spacing:0!important;white-space:normal}html:root body .sq-tw table.bj-tb :is(td,th){padding:10px 4px!important;font-size:13px!important}html:root body .sq-tw table.bj-tb th{white-space:normal!important;font-size:10.5px!important}html body .sq-tw table.bj-tb td:first-child,html body .sq-tw table.bj-tb th:first-child{padding-left:10px!important}}
.sq-link{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px 20px;border:1px solid #E2DDD6;border-left:3px solid #F47B20;background:#FBF7F2;padding:16px 18px;margin:22px 0;font-size:16px;line-height:1.45;color:#23262B;text-align:left}
.sq-link a{font-weight:700;color:#23262B!important;text-decoration:underline;text-underline-offset:3px;padding:6px 0}
@media (prefers-reduced-motion:reduce){.sq *{transition:none!important}}
</style>`;

const SQ_DATE = [["dd", "Day", Array.from({ length: 31 }, (x, n) => n + 1)], ["dm", "Month", "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")], ["dy", "Year", []]]
  .map(([id, name, list]) => '<select id="sq-' + id + '" aria-label="' + name + '" autocomplete="off"><option value="">' + name + "</option>" + list.map((x, n) => '<option value="' + (n + 1) + '">' + x + "</option>").join("") + "</select>").join("");
const sqBtn = (k, v, t) => '<button type="button" data-sq="' + k + '" data-v="' + v + '" aria-pressed="false">' + t + "</button>";
const sqSet = (when, legend, k, opts) => "<fieldset" + (when ? ' data-sq-when="' + when + '"' : "") + "><legend>" + legend + '</legend><div class="sq-ch">' + opts.map((o) => sqBtn(k, o[0], o[1])).join("") + "</div></fieldset>";
const sqWho = (v, t) => '<button type="button" data-sq="who" data-v="' + v + '" aria-pressed="false"><span>' + t + '</span><b data-sq-amt="' + v + '"></b></button>';
// o: { h, p, price, use, who, go, more, anchor }
function sqHtml(o) {
  const use = o.use || "home";
  return (o.anchor ? '<span id="' + o.anchor + '" style="display:block;scroll-margin-top:110px"></span>' : "")
    + '<section class="sq" id="sdlt" data-use="' + use + '" data-who="' + (o.who || "home") + '" data-price="' + (o.price || 250000) + '" aria-labelledby="sq-title"><div class="sq-in"><span class="sq-pill">Assured Estates calculator</span><h2 class="sq-h" id="sq-title">' + o.h + '</h2><p class="sq-p">' + o.p + '</p><div class="sq-body"><div class="sq-f">'
    + sqSet("", "What are you buying?", "use", [["home", "A home"], ["com", "Commercial or mixed use"]])
    + '<div><label class="sq-lab" id="sq-plab" for="sq-price">Purchase price</label><div class="sq-price"><span>&pound;</span><input type="text" inputmode="numeric" autocomplete="off" id="sq-price" value="' + (o.price || 250000).toLocaleString("en-GB") + '"></div><input type="range" id="sq-r" min="25000" max="1500000" step="5000" value="' + (o.price || 250000) + '" aria-label="Price, slider"><div class="sq-ends"><span>&pound;25k</span><span id="sq-max">&pound;1.5m+</span></div></div>'
    + '<fieldset data-sq-when="home"><legend>Who is buying?</legend><div class="sq-who">' + sqWho("home", "Moving home") + sqWho("ftb", "First-time buyer") + sqWho("add", "Buy to let or second home") + sqWho("co", "A company") + "</div></fieldset>"
    + sqSet("add", "Is it replacing your main home?", "rep", [["no", "No"], ["later", "Yes, old home not sold yet"], ["sold", "Yes, old home sold"]])
    + sqSet("co", "Will the company let, develop or trade it?", "biz", [["1", "Yes"], ["0", "No"]])
    + sqSet("nr", "Is every buyer a UK resident?<small>In the UK for 183 days or more in the past year</small>", "nr", [["0", "Yes"], ["1", "No, adds 2%"]])
    + sqSet("com", "Is VAT charged on the price?<small>Stamp duty is worked out on the price with VAT</small>", "vat", [["0", "No"], ["1", "Yes, adds 20%"]])
    + '<details class="sq-fine"><summary>New lease, or in Scotland or Wales?</summary><div>'
    + sqSet("", "Where is the property?", "at", [["eng", "England or N. Ireland"], ["sco", "Scotland"], ["wal", "Wales"]])
    + sqSet("eng", "Freehold or lease?", "lease", [["0", "Freehold or existing lease"], ["1", "Brand new lease"]])
    + '<div class="sq-two" data-sq-when="lease"><label><span class="sq-lab">Rent a year</span><span class="sq-box"><i style="font-style:normal">&pound;</i><input type="text" inputmode="numeric" autocomplete="off" id="sq-rent" value="0"></span></label><label><span class="sq-lab">Length of lease</span><span class="sq-box"><input type="text" inputmode="numeric" autocomplete="off" id="sq-years" value="125"><i style="font-style:normal">years</i></span></label></div>'
    + "</div></details></div>"
    + '<div class="sq-r"><div aria-live="polite" aria-atomic="true"><p class="sq-big"><span id="sq-tl">Stamp duty to pay</span><b id="sq-out">&pound;0</b></p><p class="sq-eff" id="sq-eff"></p></div><div class="sq-bar" aria-hidden="true"></div><ul class="sq-rows"></ul><div class="sq-say" hidden></div>'
    + '<div class="sq-when"><fieldset><legend>When do you complete? <small>Optional. See the date your tax is due</small></legend><div class="sq-date">' + SQ_DATE + '</div></fieldset><p class="sq-due"></p></div>'
    + '<div class="sq-next"><a class="sq-go" id="sq-go" href="/buy#gf">Register with us as a buyer</a><button type="button" class="sq-share"><span>Share this result</span></button><p class="sq-more">' + (o.more || '<a href="' + SQ_PAGE + '">Open on its own page</a> &middot; <a href="/calculators">All calculators</a>') + "</p></div></div></div>"
    + '<p class="sq-small">A guide, not advice or a quote. Rates checked ' + SQ_CHECKED + ' against <a href="https://www.gov.uk/stamp-duty-land-tax" target="_blank" rel="noopener">GOV.UK</a>, the Scottish Government and the Welsh Government. Your solicitor will confirm the exact figure.</p></div></section>'
    + "<script>(" + SQ_CLIENT.toString() + ")(" + SQ_TAX.toString() + "," + JSON.stringify(SQ_PAGE) + ")</script>";
}

const sqGbp = (n) => "&pound;" + Math.round(n).toLocaleString("en-GB");
function sqArticle() {
  const t = (price, who, more) => sqGbp(SQ_TAX(Object.assign({ price, who, biz: true }, more)).tax);
  const prices = [125000, 150000, 200000, 250000, 300000, 350000, 400000, 450000, 500000, 600000, 750000, 1000000, 1500000];
  const tb = (head, rows) => '<div class="sq-tw" tabindex="0" role="region" aria-label="' + head[0] + '"><table class="bj-tb"><thead><tr>' + head.slice(1).map((x) => '<th scope="col">' + x + "</th>").join("") + "</tr></thead><tbody>" + rows.map((r) => "<tr>" + r.map((x) => "<td>" + x + "</td>").join("") + "</tr>").join("") + "</tbody></table></div>";
  return '<h2 id="c2">Stamp duty rates in England</h2><p>These are the rates for homes in England and Northern Ireland, in force since 1 April 2025. You pay each rate only on the part of the price inside that band.</p>'
    + tb(["Rates for homes", "Part of the price", "Moving home", "Extra property"], [["Up to &pound;125,000", "0%", "5%"], ["&pound;125,001 to &pound;250,000", "2%", "7%"], ["&pound;250,001 to &pound;925,000", "5%", "10%"], ["&pound;925,001 to &pound;1.5m", "10%", "15%"], ["Above &pound;1.5m", "12%", "17%"]])
    + "<p>First-time buyers pay nothing on the first &pound;300,000 and 5% from &pound;300,001 to &pound;500,000. Above &pound;500,000 there is no relief and the normal rates apply. Buyers who are not UK residents pay 2% more on every band.</p>"
    + '<h2 id="c2b">Commercial and mixed-use rates</h2>' + "<p>Shops, offices, land without a home on it, a flat with a shop below, or six or more homes bought together.</p>"
    + tb(["Commercial rates", "Part of the price", "Rate"], [["Up to &pound;150,000", "0%"], ["&pound;150,001 to &pound;250,000", "2%"], ["Above &pound;250,000", "5%"]])
    + '<h2 id="c3">Stamp duty at common prices</h2>'
    + tb(["Stamp duty at common prices", "Price", "Moving home", "First-time buyer", "Extra property"], prices.map((p) => [sqGbp(p), t(p, "home"), t(p, "ftb"), t(p, "add")]))
    + "<h3>Worked example</h3><p>On a &pound;295,000 house, someone moving home pays nothing on the first &pound;125,000, 2% on the next &pound;125,000 (&pound;2,500) and 5% on the last &pound;45,000 (&pound;2,250). The total is " + t(295000, "home") + ". A first-time buyer pays nothing. A landlord pays " + t(295000, "add") + ".</p>"
    + '<h2 id="c4">Questions people ask</h2>'
    + "<h3>What does SDLT stand for?</h3><p>Stamp Duty Land Tax. It is the full name for stamp duty on property in England and Northern Ireland.</p>"
    + "<h3>When do I pay stamp duty?</h3><p>Within 14 days of completion. Your solicitor normally sends the return and pays it for you from the money you give them for completion.</p>"
    + "<h3>Do first-time buyers pay stamp duty?</h3><p>Not on the first &pound;300,000, as long as the price is &pound;500,000 or less, you will live there, and everyone buying has never owned a home anywhere in the world. From &pound;300,001 to &pound;500,000 the rate is 5%.</p>"
    + "<h3>I have not sold my old home yet. Do I pay the extra 5%?</h3><p>Yes, if you own both homes at the end of the day you complete. If you sell the old one within 3 years you can usually claim the extra back. You normally have 12 months from that sale to ask HMRC for it.</p>"
    + "<h3>Does a married couple count as one buyer?</h3><p>For the extra 5%, yes. If either of you owns another home worth &pound;40,000 or more, the higher rates usually apply even if only one of you is buying.</p>"
    + "<h3>What does a limited company pay?</h3><p>Usually the extra property rates, even on its first home. A company buying a home over &pound;500,000 that it will not let, develop or trade usually pays a flat 17%.</p>"
    + "<h3>Is there stamp duty on a lease?</h3><p>Buying a flat with an existing lease works like a freehold: you pay on the price. On a brand new lease there can be tax on the rent too, once the rent over the whole lease is worth more than &pound;125,000 in today&#8217;s money, or &pound;150,000 for commercial property.</p>"
    + "<h3>Do you pay stamp duty on a property bought at auction?</h3><p>Yes. Stamp duty is the same however you buy. At auction it is worked out on the winning bid and is due within 14 days of completion, which is normally 28 days after the auction.</p>"
    + "<h3>Does this cover Scotland and Wales?</h3><p>Yes. Open &ldquo;New lease, or in Scotland or Wales?&rdquo; in the calculator. Scotland has Land and Buildings Transaction Tax and Wales has Land Transaction Tax, each with its own rates.</p>"
    + '<h3>What does the calculator leave out?</h3><p>Shared ownership, linked purchases, less common reliefs and completions before 1 April 2025. For those, ask your solicitor or use the HMRC calculator on <a href="https://www.gov.uk/stamp-duty-land-tax/residential-property-rates" target="_blank" rel="noopener">GOV.UK</a>.</p>';
}

const sqLink = (text, href, label) => '<div class="sq-link"><span>' + text + '</span><a href="' + href + '">' + label + "</a></div>";
const SQ_SECTION = /<section class="gc" id="gc" data-k="sdlt"[\s\S]*?<\/section>/;
function sqPut(h, mark, add) { const at = h.indexOf(mark); return at < 0 || h.indexOf(mark, at + 1) > -1 ? h : h.slice(0, at) + add + h.slice(at); }
function sqPage(h, path) {
  const was = h;
  if (h.includes('id="sdlt"')) return h;
  if (path === SQ_PAGE) {
    const a = h.indexOf('<h2 id="c2">'), b = h.indexOf('<h2 id="c5">');
    if (!SQ_SECTION.test(h) || a < 0 || b < a) return h;
    h = h.slice(0, a) + sqArticle() + h.slice(b);
    h = h.replace(SQ_SECTION, () => sqHtml({ h: "How much stamp duty will you pay?", p: "Slide to the price and tap what fits. The answer changes as you go.", anchor: "gc", more: '<a href="/guides/stamp-duty-in-england">Stamp duty guide</a> &middot; <a href="/calculators">All calculators</a>' }));
    const title = "SDLT calculator 2027: work out your stamp duty | Assured Estates", desc = "Free SDLT calculator for home movers, first-time buyers, second homes, landlords, companies, commercial property and new leases. See every band and the date it is due.";
    h = h.replace(/Stamp duty calculator for England: 2026 rates \| Assured Estates/g, title).replace(/Work out Stamp Duty Land Tax on a home in England at the current rates, for home movers, first-time buyers and second homes\. Free, no sign-up\./g, desc)
      .replace("<h1>Stamp duty calculator</h1>", "<h1>Stamp duty (SDLT) calculator</h1>")
      .replace("Work out the Stamp Duty Land Tax on a home in England at the rates in force now, whether you are moving home, buying for the first time or buying an extra property.", "Work out the Stamp Duty Land Tax on a home, a buy to let, a company purchase, a commercial building or a new lease, at the rates in force now.")
      .replace("Rates checked 20 December 2026", "Rates checked " + SQ_CHECKED).replace("the rules as we understand them on 20 December 2026", "the rules as we understand them on " + SQ_CHECKED)
      .replace('<a href="#c3">Worked example</a>', '<a href="#c3">Stamp duty at common prices</a>');
  } else if (SQ_SECTION.test(h)) {
    h = h.replace(SQ_SECTION, (s) => {
      const pick = (re, d) => { const m = re.exec(s); return m ? m[1] : d; };
      return sqHtml({ h: pick(/<h2 class="gc-h"[^>]*>([\s\S]*?)<\/h2>/, "How much stamp duty will you pay?"), p: "Slide to the price and tap what fits. The answer changes as you go.", price: Number(pick(/id="gc-p" value="([\d,]+)"/, "250000").replace(/,/g, "")) || 250000, who: path === "/guides/first-time-buyer-guide" ? "ftb" : "home", anchor: "gc" });
    });
  } else if (path === "/guides/commercial-property-costs-tax-and-checks") h = sqPut(h, '<h2 id="s1">', sqHtml({ h: "Stamp duty on a commercial property", p: "Slide to the price, and add VAT or a new lease if they apply.", use: "com", price: 400000 }));
  else if (path === "/lettings/guides/stamp-duty-buy-to-let-second-property") h = sqPut(h, '<div class="epg-s"><h2 id="who">', sqHtml({ h: "Your stamp duty as a landlord", p: "Slide to the price and tap who is buying, you or a company.", who: "add", price: 155000 }));
  else if (path === "/guides/buying-commercial-property-use-classes-and-leases") h = sqPut(h, '<h2 id="s3">', sqLink("Work out the stamp duty on a commercial purchase or a new lease.", SQ_PAGE + "?use=com&price=400000", "Stamp duty calculator"));
  else if (path === "/lettings/guides/buy-to-let-limited-company-or-own-name") h = sqPut(h, '<div class="epg-s"><h2 id="move">', sqLink("See what a company pays in stamp duty on a rental.", SQ_PAGE + "?who=co&price=155000", "Stamp duty calculator"));
  else if (path === "/calculators") h = h.replace('<a class="cv-b2" href="/guides/stamp-duty-in-england">Stamp duty guide</a>', (m) => '<a class="cv-b2" href="' + SQ_PAGE + '">Company, commercial or new lease</a>' + m);
  else if (path === "/buy") h = h.replace('<a href="/calculators/stamp-duty-calculator">Full calculator</a>', (m) => m.replace("Full calculator", "Full calculator: companies, commercial and new leases"));
  return h === was ? h : h.includes('id="sq-css"') ? h : h.replace("</head>", () => SQ_CSS + "</head>");
}
export default Object.assign({}, SQ_PREV, {
  async fetch(request, env, ctx) {
    const res = await SQ_PREV.fetch(request, env, ctx);
    try {
      if (!SQ_ON || request.method !== "GET" || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html")) return res;
      const path = new URL(request.url).pathname.replace(/(.)\/+$/, "$1");
      if (!/^\/(guides|lettings|calculators|buy)(\/|$)/.test(path)) return res;
      const h = await res.clone().text(), out = sqPage(h, path);
      if (out === h) return res;
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: 200, statusText: res.statusText, headers: hd });
    } catch (e) { return res; }
  },
});
// ---------- end of Detailed stamp duty calculator ----------
