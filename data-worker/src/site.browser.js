/* Assured Estates live data: base rate, address finder, energy ratings, broadband. Served by the Worker
   "assured-data" at /ae-data/site.js; the Worker puts window.__aeDataOn (the parts switched on) in front of it.
   Every part only adds to a page and quietly does nothing if its data is missing. ?ae-try=1 shows every part for
   this browser tab (?ae-try=0 stops it), for checking before a part is switched on for everyone. */
(function () {
  "use strict";
  var W = window, D = document;
  if (W.__aeData) return;
  W.__aeData = 1;

  var TRY = false;
  try {
    var m = /[?&]ae-try=([01])/.exec(location.search);
    if (m) sessionStorage.setItem("aeTry", m[1]);
    TRY = sessionStorage.getItem("aeTry") === "1";
  } catch (e) {}
  var ON = W.__aeDataOn || [];
  function on(part) { return TRY || ON.indexOf(part) !== -1; }
  if (!TRY && !ON.length) return;

  var PATH = location.pathname.replace(/\/+$/, "") || "/";
  var BAND_COL = { A: "#008054", B: "#19b459", C: "#8dce46", D: "#ffd500", E: "#fcaa65", F: "#ef8023", G: "#e9153b" };
  var BAND_INK = { A: "#fff", B: "#fff", C: "#1e2328", D: "#1e2328", E: "#1e2328", F: "#1e2328", G: "#fff" };
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function n0(n) { return Math.round(n).toLocaleString("en-GB"); }
  function pct(n) { return String(+(+n).toFixed(2)) + "%"; }
  function longDate(iso) { var p = String(iso || "").split("-"); return p.length === 3 ? (+p[2]) + " " + MONTHS[+p[1] - 1] + " " + p[0] : ""; }
  function monthYear(iso) { var p = String(iso || "").split("-"); return p.length >= 2 ? MONTHS[+p[1] - 1] + " " + p[0] : ""; }
  function getJson(url) {
    return fetch(url, { credentials: "same-origin", headers: { accept: "application/json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function track(name) { try { if (W.umami) W.umami.track(name, { page: PATH }); } catch (e) {} }

  function css() {
    if (D.getElementById("ae-d-css")) return;
    var s = D.createElement("style");
    s.id = "ae-d-css";
    s.textContent = [
      ".ae-d{margin:28px 0;font-size:16px;line-height:1.55}",
      ".ae-d h2{margin:0 0 10px}",
      ".ae-d .ae-src{font-size:13px;color:#5b6570;margin-top:10px}",
      ".ae-d a{text-decoration:underline}",
      ".ae-rate{margin:10px 0 16px;padding:12px 14px;border:1px solid #c9d2db;background:#f6f8fa;font-size:14.5px;line-height:1.5}",
      ".ae-rate b{white-space:nowrap}",
      ".ae-rate small{display:block;color:#5b6570;font-size:12.5px;margin-top:4px}",
      ".ae-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:14px 0}",
      ".ae-tile{border:1px solid #c9d2db;padding:12px 12px 10px;background:#fff}",
      ".ae-tile b{display:block;font-size:24px;line-height:1.1;margin-bottom:4px}",
      ".ae-tile span{display:block;font-size:13px;line-height:1.35;color:#4a545e}",
      ".ae-tile b small{font-size:15px;font-weight:600}",
      "@media (max-width:700px){.ae-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}",
      ".ae-bars{margin:12px 0;display:grid;gap:7px}",
      ".ae-bar{display:grid;grid-template-columns:120px minmax(0,1fr) 54px;align-items:center;gap:10px;font-size:14px}",
      ".ae-bar i{display:block;height:16px;background:#eef1f4;position:relative}",
      ".ae-bar i em{position:absolute;left:0;top:0;bottom:0;display:block}",
      ".ae-bar b{text-align:right}",
      ".ae-epc{display:grid;gap:4px;margin:14px 0;max-width:560px}",
      ".ae-epc div{display:grid;grid-template-columns:minmax(0,1fr) 44px;align-items:center;gap:10px;font-size:14px}",
      ".ae-epc span{display:block;height:26px;line-height:26px;padding:0 10px;font-weight:700;min-width:36px;box-sizing:border-box;clip-path:polygon(0 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,0 100%)}",
      ".ae-epc b{text-align:right}",
      ".ae-home{margin:18px 0 6px;padding:16px;border:1px solid #c9d2db;background:#fff;display:grid;grid-template-columns:72px minmax(0,1fr);gap:14px;align-items:start;text-align:left}",
      ".ae-home .ae-badge{width:72px;height:72px;display:flex;align-items:center;justify-content:center;font-size:38px;font-weight:800}",
      ".ae-home h3:not(#ae-x){margin:0 0 6px;font-size:18px;line-height:1.3}",
      ".ae-home p:not(#ae-x){margin:0 0 6px;font-size:14.5px;line-height:1.5}",
      ".ae-ac{position:absolute;left:0;right:0;z-index:60;margin:2px 0 0;padding:4px 0;list-style:none;background:#fff;border:1px solid #9aa6b2;box-shadow:0 8px 24px rgba(30,35,40,.16);max-height:300px;overflow:auto;text-align:left}",
      ".ae-ac li{padding:9px 12px;font-size:14.5px;line-height:1.35;cursor:pointer;color:#1e2328;font-weight:400}",
      ".ae-ac li[aria-selected=true],.ae-ac li:hover{background:#eef2f6}",
      ".ae-ac li.ae-ac-note{cursor:default;font-size:12.5px;color:#5b6570;background:none}",
      ".ae-acw{position:relative}",
      "@media (max-width:560px){.ae-home:not(#ae-x){grid-template-columns:48px minmax(0,1fr);gap:12px;padding:14px}.ae-home .ae-badge:not(#ae-x){width:48px;height:48px;font-size:28px}}",
    ].join("\n");
    D.head.appendChild(s);
  }

  // ---------- Bank of England base rate ----------
  var ratesP = null;
  function rates() { if (!ratesP) ratesP = getJson("/ae-data/rates.json"); return ratesP; }
  function rateLine(r, forCalc) {
    if (!r || !r.bank || !isFinite(r.bank.rate)) return "";
    var h = "Bank of England base rate: <b>" + pct(r.bank.rate) + "</b>" + (r.bank.since ? " since " + longDate(r.bank.since) : "") + ".";
    if (r.bank.next) h += " Next decision: " + longDate(r.bank.next) + ".";
    if (forCalc && r.fix2 && r.fix5) {
      h += "<br>Typical fixed mortgage rates in " + monthYear(r.fix5.month + "-01") + ": <b>" + pct(r.fix2.rate) + "</b> for 2 years, <b>" + pct(r.fix5.rate) + "</b> for 5 years (75% loan to value).";
    }
    return h;
  }
  var CALCS = [["mg-r", ".cx-intro"], ["pm-r", ".au-note"]];
  function doRates() {
    CALCS.forEach(function (c) {
      var inp = D.getElementById(c[0]);
      if (!inp || inp.getAttribute("data-ae-rate")) return;
      inp.setAttribute("data-ae-rate", "1");
      rates().then(function (r) {
        var line = rateLine(r, true);
        if (!line) return;
        var box = inp.closest("section") || inp.closest("form") || inp.parentNode;
        var intro = box.querySelector(c[1]);
        var p = D.createElement("p");
        p.className = "ae-rate";
        var started = false;
        if (r.fix5 && String(inp.value).trim() === "5" && !inp.getAttribute("data-ae-touched")) {
          inp.value = String(+(+r.fix5.rate).toFixed(2));
          ["input", "change"].forEach(function (t) { inp.dispatchEvent(new Event(t, { bubbles: true })); });
          started = true;
        }
        p.innerHTML = line + "<small>Source: Bank of England." + (started ? " The calculator starts at the typical 5-year fixed rate; put in the rate you have been offered." : "") + "</small>";
        if (intro && intro.parentNode) intro.parentNode.insertBefore(p, intro.nextSibling);
        else box.insertBefore(p, box.firstChild);
      });
    });
    // News: the base rate today, on the news front page and weekly editions that talk about rates.
    if (/^\/news(\/\d{4}-\d{2}-\d{2})?$/.test(PATH) && !D.getElementById("ae-news-rate")) {
      var main = D.querySelector("main") || D.body, h1 = main.querySelector("h1");
      if (!h1 || !/interest rate|base rate|bank rate|bank of england|mortgage rate/i.test(main.textContent || "")) return;
      var p = D.createElement("p");
      p.id = "ae-news-rate";
      p.className = "ae-rate";
      main.setAttribute("data-ae-news", "1");
      h1.parentNode.insertBefore(p, h1.nextSibling);
      rates().then(function (r) {
        var line = rateLine(r, true);
        if (!line) { p.remove(); return; }
        p.innerHTML = "<b>Today</b>: " + line + "<small>Updated automatically from the Bank of England. Figures in older editions are as they were that week.</small>";
      });
    }
  }

  // ---------- Address finder (Ideal Postcodes) ----------
  function postcodeFor(inp) {
    if (inp.id === "iv-addr") return D.getElementById("iv-pc");
    var f = inp.form || inp.closest("form");
    return f ? f.querySelector('input[name="postcode"]') : null;
  }
  function fillAddress(inp, a) {
    var line = [a.line1, a.line2].filter(Boolean).join(", ");
    inp.value = line;
    inp.setAttribute("data-ae-uprn", a.uprn || "");
    ["input", "change"].forEach(function (t) { inp.dispatchEvent(new Event(t, { bubbles: true })); });
    var pc = postcodeFor(inp);
    if (pc && a.postcode && pc.value.replace(/\s/g, "").toUpperCase() !== a.postcode.replace(/\s/g, "")) {
      pc.value = a.postcode;
      ["input", "change"].forEach(function (t) { pc.dispatchEvent(new Event(t, { bubbles: true })); });
    }
  }
  function finder(inp) {
    if (inp.getAttribute("data-ae-ac")) return;
    inp.setAttribute("data-ae-ac", "1");
    var host = inp.parentNode;
    if (getComputedStyle(host).position === "static") host.classList.add("ae-acw");
    var list = D.createElement("ul");
    var lid = "ae-ac-" + Math.random().toString(36).slice(2, 8);
    list.id = lid; list.className = "ae-ac"; list.setAttribute("role", "listbox"); list.hidden = true;
    host.appendChild(list);
    inp.setAttribute("aria-autocomplete", "list");
    inp.setAttribute("aria-controls", lid);
    inp.setAttribute("aria-expanded", "false");
    var hits = [], sel = -1, timer = 0, seq = 0, lastQ = "";
    function place() { list.style.top = (inp.offsetTop + inp.offsetHeight) + "px"; list.style.left = inp.offsetLeft + "px"; list.style.width = inp.offsetWidth + "px"; list.style.right = "auto"; }
    function close() { list.hidden = true; inp.setAttribute("aria-expanded", "false"); sel = -1; }
    function draw() {
      if (!hits.length) { close(); return; }
      list.innerHTML = hits.map(function (h, i) { return '<li role="option" id="' + lid + "-" + i + '" aria-selected="' + (i === sel) + '" data-i="' + i + '">' + esc(h.s) + "</li>"; }).join("") +
        '<li class="ae-ac-note" aria-hidden="true">Not listed? Just type your address.</li>';
      place();
      list.hidden = false;
      inp.setAttribute("aria-expanded", "true");
      if (sel >= 0) inp.setAttribute("aria-activedescendant", lid + "-" + sel); else inp.removeAttribute("aria-activedescendant");
    }
    function look() {
      var q = inp.value.trim(), pcEl = postcodeFor(inp), pc = pcEl ? pcEl.value.trim() : "";
      if (q.length < 3 && pc.replace(/\s/g, "").length < 5) { hits = []; close(); return; }
      var key = q + "|" + pc;
      if (key === lastQ) { draw(); return; }
      lastQ = key;
      var my = ++seq;
      getJson("/ae-data/address/find?q=" + encodeURIComponent(q) + "&pc=" + encodeURIComponent(pc)).then(function (j) {
        if (my !== seq) return;
        hits = (j && j.hits) || []; sel = -1; draw();
      });
    }
    function pick(i) {
      var h = hits[i];
      if (!h) return;
      close();
      inp.setAttribute("data-ae-touched", "1");
      getJson("/ae-data/address/get?id=" + encodeURIComponent(h.id)).then(function (a) {
        if (a && a.line1) { fillAddress(inp, a); track("Address picked"); }
        else { inp.value = h.s.split(",").slice(0, -2).join(",").trim() || h.s; }
      });
    }
    inp.addEventListener("input", function () { inp.removeAttribute("data-ae-uprn"); clearTimeout(timer); timer = setTimeout(look, 220); });
    inp.addEventListener("focus", function () { if (!inp.value.trim()) { clearTimeout(timer); timer = setTimeout(look, 150); } });
    inp.addEventListener("keydown", function (e) {
      if (list.hidden) return;
      if (e.key === "ArrowDown") { sel = Math.min(sel + 1, hits.length - 1); draw(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); draw(); e.preventDefault(); }
      else if (e.key === "Enter" && sel >= 0) { pick(sel); e.preventDefault(); }
      else if (e.key === "Escape") { close(); }
    });
    inp.addEventListener("blur", function () { setTimeout(close, 180); });
    list.addEventListener("mousedown", function (e) { e.preventDefault(); });
    list.addEventListener("click", function (e) { var li = e.target.closest("li[data-i]"); if (li) pick(+li.getAttribute("data-i")); });
  }
  function doAddress() {
    var inputs = D.querySelectorAll('form input[name="address"], #iv-addr');
    for (var i = 0; i < inputs.length; i++) {
      var inp = inputs[i];
      if (inp.type === "hidden" || inp.getAttribute("data-ae-ac")) continue;
      finder(inp);
    }
  }

  // ---------- Energy rating of the visitor's own home (instant valuation) ----------
  function doHomeEpc() {
    var res = D.getElementById("iv-3");
    if (!res || res.hidden || !res.textContent.trim() || res.querySelector(".ae-home") || res.getAttribute("data-ae-epc")) return;
    res.setAttribute("data-ae-epc", "1");
    var pc = (D.getElementById("iv-pc") || {}).value || "", addrEl = D.getElementById("iv-addr");
    var a = addrEl ? addrEl.value : "", u = addrEl ? addrEl.getAttribute("data-ae-uprn") || "" : "";
    if (!pc && !u) return;
    getJson("/ae-data/epc/home?pc=" + encodeURIComponent(pc) + "&a=" + encodeURIComponent(a) + "&u=" + encodeURIComponent(u)).then(function (e) {
      if (!e) return;
      css();
      var box = D.createElement("div");
      box.className = "ae-home";
      if (e.band) {
        var h = '<div class="ae-badge" style="background:' + BAND_COL[e.band] + ";color:" + BAND_INK[e.band] + '" aria-hidden="true">' + e.band + "</div><div>";
        h += "<h3>Your home's energy rating: " + e.band + "</h3>";
        h += "<p>" + (e.expired ? "Its certificate ran out in " + monthYear(e.until) + ", so you will need a new one before your home goes on the market." : "Certificate dated " + monthYear(e.date) + ", valid until " + monthYear(e.until) + ". You need a valid one before your home goes on the market.") + "</p>";
        if (e.potential && e.potential !== e.band) h += "<p>It could reach <b>" + e.potential + "</b> with the improvements on the certificate.</p>";
        if (e.area) h += "<p>Floor area: " + n0(e.area) + " m² (" + n0(e.area * 10.7639) + " sq ft).</p>";
        if (e.cert) h += '<p><a href="https://find-energy-certificate.service.gov.uk/energy-certificate/' + encodeURIComponent(e.cert) + '" target="_blank" rel="noopener">See the full certificate on GOV.UK</a></p>';
        box.innerHTML = h + "</div>";
        track("EPC shown");
      } else if (e.why === "notfound") {
        box.style.gridTemplateColumns = "minmax(0,1fr)";
        box.innerHTML = "<div><h3>Energy performance certificate</h3><p>We could not match a certificate to this address on the government register. If your home has one from the last ten years you can use it; if not, you will need one before your home goes on the market. <a href=\"https://www.gov.uk/find-energy-certificate\" target=\"_blank\" rel=\"noopener\">Look it up on GOV.UK</a>.</p></div>";
      } else return;
      var after = res.querySelector(".iv-facts") || res.querySelector(".iv-res");
      if (after) after.parentNode.insertBefore(box, after.nextSibling);
      else res.insertBefore(box, res.querySelector(".iv-small"));
    });
  }

  // ---------- Energy ratings on a street page ----------
  function doStreetEpc() {
    var m = /^\/house-prices\/([a-z0-9]+)\/([a-z0-9-]+)$/i.exec(PATH);
    if (!m || W.__aeStreetDone) return;
    var anchor = D.getElementById("selling");
    if (!anchor) return;
    W.__aeStreetDone = 1;
    var before = anchor.closest("details") || anchor;
    var sec = D.createElement("section");
    sec.className = "ae-d";
    sec.hidden = true;
    before.parentNode.insertBefore(sec, before);
    getJson("/ae-data/epc/street?d=" + m[1] + "&s=" + m[2]).then(function (e) {
      if (!e || !e.n || e.none) { sec.remove(); return; }
      css();
      var top = "A", most = 0, bands = ["A", "B", "C", "D", "E", "F", "G"], max = 1;
      bands.forEach(function (b) { if (e.counts[b] > most) { most = e.counts[b]; top = b; } max = Math.max(max, e.counts[b]); });
      var good = (e.counts.A || 0) + (e.counts.B || 0) + (e.counts.C || 0);
      var h = '<h2 id="energy">Energy ratings on ' + esc(e.name) + "</h2>";
      h += "<p>The newest energy performance certificate for " + e.n + " homes on " + esc(e.name) + ", from the government register" + (e.first && e.last ? " (certificates from " + e.first + (e.first !== e.last ? " to " + e.last : "") + ")" : "") + ".</p>";
      h += '<div class="ae-epc" role="img" aria-label="' + bands.map(function (b) { return b + ": " + e.counts[b]; }).join(", ") + '">';
      bands.forEach(function (b, i) {
        var w = 14 + Math.round(e.counts[b] / max * 86);
        h += '<div><span style="width:' + w + "%;background:" + BAND_COL[b] + ";color:" + BAND_INK[b] + (e.counts[b] ? "" : ";opacity:.35") + '">' + b + "</span><b>" + e.counts[b] + "</b></div>";
      });
      h += "</div>";
      h += "<p>The most common rating here is <b>" + top + "</b>, and " + good + " of the " + e.n + " homes are rated C or better. Every home needs a valid certificate, less than ten years old, before it goes on the market.</p>";
      h += '<p class="ae-src">Source: Energy Performance of Buildings Register (MHCLG), Open Government Licence. Counts only; we do not show addresses. <a href="https://www.gov.uk/find-energy-certificate" target="_blank" rel="noopener">Look up any home\'s certificate on GOV.UK</a>.</p>';
      sec.innerHTML = h;
      sec.hidden = false;
    });
  }

  // ---------- Broadband (Ofcom) ----------
  function doBroadband() {
    var isReport = /^\/house-prices\/[a-z0-9]+$/i.test(PATH), isPlace = /^\/estate-agents-[a-z0-9-]+$/i.test(PATH);
    if ((!isReport && !isPlace) || W.__aeBbDone) return;
    var local = D.getElementById("local"), living = D.getElementById("living");
    if (!local && !living) return;
    W.__aeBbDone = 1;
    var holder, where;
    if (local) {
      var det = local.closest("details");
      holder = D.createElement(det ? "details" : "section");
      if (det) { holder.className = det.className; holder.open = det.open; }
      where = function (el) { var after = det || local; after.parentNode.insertBefore(el, after.nextSibling); };
    } else if (living) {
      // A town page: after the "Living in ..." text, before the next heading.
      var nxt = living.nextElementSibling;
      while (nxt && !/^H2$/.test(nxt.tagName)) nxt = nxt.nextElementSibling;
      holder = D.createElement("section");
      where = function (el) { if (nxt) nxt.parentNode.insertBefore(el, nxt); else living.parentNode.appendChild(el); };
    } else return;
    holder.classList.add("ae-d");
    holder.hidden = true;
    where(holder);
    getJson("/ae-data/broadband?p=" + encodeURIComponent(PATH)).then(function (b) {
      if (!b || b.none || b.pending || !b.homes) { holder.remove(); return; }
      css();
      var title = "Broadband in " + esc(b.name);
      var head = holder.tagName === "DETAILS" ? '<summary><h2 id="broadband">' + title + "</h2></summary>" : '<h2 id="broadband">' + title + "</h2>";
      var h = head + "<p>The fastest broadband each home can get, from Ofcom's figures for " + n0(b.homes) + " homes" + (b.postcodes ? " in " + b.postcodes + " postcodes" : "") + " where homes change hands most often.</p>";
      h += '<div class="ae-tiles">' +
        '<div class="ae-tile"><b>' + b.gig + '%</b><span>can get gigabit broadband (1,000 Mbps)</span></div>' +
        '<div class="ae-tile"><b>' + b.ultra + '%</b><span>can get ultrafast (300 Mbps or more)</span></div>' +
        '<div class="ae-tile"><b>' + b.sf + '%</b><span>can get superfast (30 Mbps or more)</span></div>' +
        '<div class="ae-tile"><b>' + n0(b.med) + '<small> Mbps</small></b><span>typical top download speed</span></div></div>';
      h += '<div class="ae-bars" aria-hidden="true">' +
        [["Gigabit", b.gig, "#257de0"], ["Ultrafast", b.ultra, "#00b894"], ["Superfast", b.sf, "#f2a600"]].map(function (x) {
          return '<div class="ae-bar"><span>' + x[0] + '</span><i><em style="width:' + x[1] + "%;background:" + x[2] + '"></em></i><b>' + x[1] + "%</b></div>";
        }).join("") + "</div>";
      h += '<p class="ae-src">Source: Ofcom Connected Nations, predicted speeds. To check one address, use <a href="https://checker.ofcom.org.uk/" target="_blank" rel="noopener">Ofcom\'s broadband checker</a>.</p>';
      holder.innerHTML = h;
      holder.hidden = false;
    });
  }

  var busy = false;
  function scan() {
    busy = false;
    try {
      css();
      if (on("rates")) doRates();
      if (on("address")) doAddress();
      if (on("epc")) doHomeEpc();
      if (on("street")) doStreetEpc();
      if (on("broadband")) doBroadband();
    } catch (e) {}
  }
  function soon() { if (!busy) { busy = true; setTimeout(scan, 250); } }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", scan); else scan();
  W.addEventListener("load", soon);
  // Some pages rebuild themselves after loading, and the instant valuation shows its answer later: watch for that.
  try { new MutationObserver(soon).observe(D, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] }); } catch (e) {}
})();
