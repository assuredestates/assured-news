// data-worker/src/site-js.gen.js
var site_js_gen_default = `/* Assured Estates live data: base rate, address finder, energy ratings, broadband. Served by the Worker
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

  var PATH = location.pathname.replace(/\\/+$/, "") || "/";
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
    ].join("\\n");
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
    if (/^\\/news(\\/\\d{4}-\\d{2}-\\d{2})?$/.test(PATH) && !D.getElementById("ae-news-rate")) {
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
    if (pc && a.postcode && pc.value.replace(/\\s/g, "").toUpperCase() !== a.postcode.replace(/\\s/g, "")) {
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
      if (q.length < 3 && pc.replace(/\\s/g, "").length < 5) { hits = []; close(); return; }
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
        if (e.area) h += "<p>Floor area: " + n0(e.area) + " m\xB2 (" + n0(e.area * 10.7639) + " sq ft).</p>";
        if (e.cert) h += '<p><a href="https://find-energy-certificate.service.gov.uk/energy-certificate/' + encodeURIComponent(e.cert) + '" target="_blank" rel="noopener">See the full certificate on GOV.UK</a></p>';
        box.innerHTML = h + "</div>";
        track("EPC shown");
      } else if (e.why === "notfound") {
        box.style.gridTemplateColumns = "minmax(0,1fr)";
        box.innerHTML = "<div><h3>Energy performance certificate</h3><p>We could not match a certificate to this address on the government register. If your home has one from the last ten years you can use it; if not, you will need one before your home goes on the market. <a href=\\"https://www.gov.uk/find-energy-certificate\\" target=\\"_blank\\" rel=\\"noopener\\">Look it up on GOV.UK</a>.</p></div>";
      } else return;
      var after = res.querySelector(".iv-facts") || res.querySelector(".iv-res");
      if (after) after.parentNode.insertBefore(box, after.nextSibling);
      else res.insertBefore(box, res.querySelector(".iv-small"));
    });
  }

  // ---------- Energy ratings on a street page ----------
  function doStreetEpc() {
    var m = /^\\/house-prices\\/([a-z0-9]+)\\/([a-z0-9-]+)$/i.exec(PATH);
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
      h += '<p class="ae-src">Source: Energy Performance of Buildings Register (MHCLG), Open Government Licence. Counts only; we do not show addresses. <a href="https://www.gov.uk/find-energy-certificate" target="_blank" rel="noopener">Look up any home\\'s certificate on GOV.UK</a>.</p>';
      sec.innerHTML = h;
      sec.hidden = false;
    });
  }

  // ---------- Broadband (Ofcom) ----------
  function doBroadband() {
    var isReport = /^\\/house-prices\\/[a-z0-9]+$/i.test(PATH), isPlace = /^\\/estate-agents-[a-z0-9-]+$/i.test(PATH);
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
      h += '<p class="ae-src">Source: Ofcom Connected Nations, predicted speeds. To check one address, use <a href="https://checker.ofcom.org.uk/" target="_blank" rel="noopener">Ofcom\\'s broadband checker</a>.</p>';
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
`;

// data-worker/src/util.js
var JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "x-robots-tag": "noindex" };
function json(body, status = 200, maxAge = 0) {
  const h = Object.assign({}, JSON_HEADERS, {
    "cache-control": maxAge > 0 ? "public, max-age=" + maxAge : "private, no-store"
  });
  return new Response(JSON.stringify(body), { status, headers: h });
}
function fromOurSite(request) {
  const s = request.headers.get("sec-fetch-site");
  return !s || s === "same-origin" || s === "none";
}
async function allowance(request, bucket, perDay) {
  const ip = request.headers.get("cf-connecting-ip") || "x";
  const day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  if (!cache) return true;
  const key = new Request("https://assuredestates.co.uk/__ad/limit/" + bucket + "/" + day + "/" + encodeURIComponent(ip));
  let n = 0;
  try {
    const hit = await cache.match(key);
    if (hit) n = parseInt(await hit.text(), 10) || 0;
  } catch (e) {
  }
  if (n >= perDay) return false;
  try {
    await cache.put(key, new Response(String(n + 1), { headers: { "cache-control": "public, max-age=86400" } }));
  } catch (e) {
  }
  return true;
}
async function fetchWithTimeout(url, init = {}, ms = 8e3) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    return await fetch(url, Object.assign({}, init, { signal: ctl.signal }));
  } finally {
    clearTimeout(t);
  }
}
async function kvGet(env, key) {
  if (!env.AD) return null;
  try {
    const s = await env.AD.get(key);
    return s ? JSON.parse(s) : null;
  } catch (e) {
    return null;
  }
}
async function kvPut(env, key, v, keepDays) {
  if (!env.AD) return;
  try {
    await env.AD.put(key, JSON.stringify({ at: Date.now(), v }), keepDays ? { expirationTtl: Math.round(keepDays * 86400) } : void 0);
  } catch (e) {
  }
}
function isFresh(rec, days) {
  return !!rec && Date.now() - rec.at < days * 864e5;
}
function cleanPostcode(s) {
  const t = String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const m = t.match(/^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/);
  return m ? m[1] + " " + m[2] : "";
}
function cleanDistrict(s) {
  const t = String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return /^[A-Z]{1,2}\d[A-Z\d]?$/.test(t) ? t : "";
}
function median(v) {
  const p = v.slice().sort((a, b) => a - b), n = p.length;
  return !n ? 0 : n % 2 ? p[(n - 1) / 2] : (p[n / 2 - 1] + p[n / 2]) / 2;
}

// data-worker/src/rates.js
var BOE_SERIES = ["IUDBEDR", "IUMBV34", "IUMBV42"];
var MPC_DATES = [
  "2026-02-05",
  "2026-03-19",
  "2026-04-30",
  "2026-06-18",
  "2026-07-30",
  "2026-09-17",
  "2026-11-05",
  "2026-12-17",
  "2027-02-04",
  "2027-03-18",
  "2027-04-29",
  "2027-06-17",
  "2027-07-29",
  "2027-09-16",
  "2027-11-04",
  "2027-12-16"
];
var MON = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };
function boeUrl(now = /* @__PURE__ */ new Date()) {
  const from = "01/Jan/" + (now.getUTCFullYear() - 3);
  return "https://www.bankofengland.co.uk/boeapps/database/_iadb-fromshowcolumns.asp?csv.x=yes&Datefrom=" + from + "&Dateto=now&SeriesCodes=" + BOE_SERIES.join(",") + "&CSVF=TN&UsingCodes=Y&VPD=Y&VFD=N";
}
function isoDate(s) {
  const m = String(s).trim().match(/^(\d{1,2})[ \-\/]([A-Za-z]{3})[A-Za-z]*[ \-\/](\d{4})$/);
  if (!m || !(m[2].toUpperCase() in MON)) return "";
  const d = new Date(Date.UTC(+m[3], MON[m[2].toUpperCase()], +m[1]));
  return d.toISOString().slice(0, 10);
}
function parseBoeCsv(text) {
  const lines2 = String(text || "").replace(/\r/g, "").split("\n").map((l) => l.trim()).filter(Boolean);
  const hi = lines2.findIndex((l) => /^"?DATE"?\s*,/i.test(l));
  if (hi < 0) return null;
  const cols = lines2[hi].split(",").map((c) => c.replace(/"/g, "").trim().toUpperCase());
  const out = {};
  for (const c of cols.slice(1)) out[c] = [];
  for (const l of lines2.slice(hi + 1)) {
    const cells = l.split(",").map((c) => c.replace(/"/g, "").trim());
    const d = isoDate(cells[0]);
    if (!d) continue;
    for (let i = 1; i < cols.length; i++) {
      const v = parseFloat(cells[i]);
      if (cells[i] !== "" && isFinite(v)) out[cols[i]].push([d, v]);
    }
  }
  for (const c of Object.keys(out)) out[c].sort((a, b) => a[0] < b[0] ? -1 : 1);
  return out;
}
function summarise(series, today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10)) {
  if (!series) return null;
  const br = series.IUDBEDR || [];
  if (!br.length) return null;
  const last = br[br.length - 1];
  let since = last[0];
  for (let i = br.length - 1; i >= 0 && br[i][1] === last[1]; i--) since = br[i][0];
  const prev = (() => {
    for (let i = br.length - 1; i >= 0; i--) if (br[i][1] !== last[1]) return br[i][1];
    return null;
  })();
  const latest = (code) => {
    const s = series[code] || [];
    const x = s[s.length - 1];
    return x ? { rate: x[1], month: x[0].slice(0, 7) } : null;
  };
  const next = MPC_DATES.find((d) => d > today) || "";
  return { bank: { rate: last[1], since, prev, asOf: last[0], next }, fix2: latest("IUMBV34"), fix5: latest("IUMBV42") };
}
async function getRates(env, ctx, fetchImpl = fetch) {
  const rec = await kvGet(env, "rates");
  if (isFresh(rec, 0.25)) return rec.v;
  const refresh = async () => {
    try {
      const r = await fetchWithTimeout(boeUrl(), {
        headers: { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "text/csv,text/plain,*/*" }
      }, 1e4);
      if (!r.ok) return null;
      const s = summarise(parseBoeCsv(await r.text()));
      if (!s) return null;
      await kvPut(env, "rates", s, 60);
      return s;
    } catch (e) {
      return null;
    }
  };
  if (rec && isFresh(rec, 45)) {
    if (ctx && ctx.waitUntil) ctx.waitUntil(refresh());
    else await refresh();
    return rec.v;
  }
  return await refresh();
}

// data-worker/src/address.js
var IDEAL_API = "https://api.ideal-postcodes.co.uk/v1";
function idealGet(env, path, fetchImpl) {
  return (fetchImpl || fetchWithTimeout)(IDEAL_API + path, {
    headers: { authorization: "Bearer " + env.IDEAL_KEY, accept: "application/json" }
  }, 6e3);
}
async function suggest(env, q, pc, fetchImpl) {
  if (!env.IDEAL_KEY) return { hits: [] };
  const query = String(q || "").replace(/\s+/g, " ").trim().slice(0, 80);
  const pcode = String(pc || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (query.length < 2 && pcode.length < 5) return { hits: [] };
  const p = new URLSearchParams({ query: query || pcode, limit: "8", context: "GBR" });
  if (pcode.length >= 5 && /^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(pcode)) p.set("postcode", pcode);
  try {
    const r = await idealGet(env, "/autocomplete/addresses?" + p.toString(), fetchImpl);
    if (!r.ok) return { hits: [], status: r.status };
    const j = await r.json();
    const hits = (j && j.result && j.result.hits || []).slice(0, 8).map((h) => ({ id: String(h.id || ""), s: String(h.suggestion || "") })).filter((h) => h.id && h.s);
    return { hits };
  } catch (e) {
    return { hits: [] };
  }
}
async function resolve(env, id, fetchImpl) {
  if (!env.IDEAL_KEY) return null;
  const sid = String(id || "");
  if (!/^[A-Za-z0-9_\-]{3,60}$/.test(sid)) return null;
  try {
    const r = await idealGet(env, "/autocomplete/addresses/" + encodeURIComponent(sid) + "/gbr?tags=website", fetchImpl);
    if (!r.ok) return null;
    const j = await r.json();
    const a = j && j.result;
    if (!a || !a.postcode) return null;
    return {
      line1: a.line_1 || "",
      line2: a.line_2 || "",
      line3: a.line_3 || "",
      town: a.post_town || "",
      postcode: a.postcode || "",
      uprn: a.uprn ? String(a.uprn) : ""
    };
  } catch (e) {
    return null;
  }
}

// data-worker/src/epc.js
var EPC_API = "https://api.get-energy-performance-data.communities.gov.uk";
var BANDS = ["A", "B", "C", "D", "E", "F", "G"];
async function epcGet(env, path, fetchImpl) {
  if (!env.EPC_TOKEN) return { status: 0, data: null };
  const r = await (fetchImpl || fetchWithTimeout)(EPC_API + path, {
    headers: { authorization: "Bearer " + env.EPC_TOKEN, accept: "application/json" }
  }, 9e3);
  if (r.status === 404) return { status: 404, data: null };
  if (!r.ok) return { status: r.status, data: null };
  return { status: 200, data: await r.json() };
}
function records(j) {
  if (!j) return [];
  const d = j.data !== void 0 ? j.data : j;
  if (Array.isArray(d)) return d;
  if (d && typeof d === "object") {
    for (const k of Object.keys(d)) if (Array.isArray(d[k])) return d[k];
  }
  return [];
}
async function search(env, params, fetchImpl) {
  const qs = new URLSearchParams(Object.assign({ page_size: "5000" }, params)).toString();
  const r = await epcGet(env, "/api/domestic/search?" + qs, fetchImpl);
  return { status: r.status, list: records(r.data) };
}
var band = (r) => String(r.currentEnergyEfficiencyBand || r.currentEnergyRating || r.current_energy_rating || "").toUpperCase().trim();
var regDate = (r) => String(r.registrationDate || r.lodgementDate || r.lodgement_date || "").slice(0, 10);
var lines = (r) => [r.addressLine1, r.addressLine2, r.addressLine3, r.addressLine4].filter(Boolean).join(", ");
var norm = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
function newestPerHome(list) {
  const m = /* @__PURE__ */ new Map();
  for (const r of list) {
    if (!BANDS.includes(band(r))) continue;
    const k = r.uprn ? "u" + r.uprn : "a" + norm(lines(r)) + "|" + norm(r.postcode);
    const o = m.get(k);
    if (!o || regDate(r) > regDate(o)) m.set(k, r);
  }
  return [...m.values()];
}
function matchesTyped(r, typed) {
  const t = norm(typed);
  if (!t) return false;
  const a = " " + norm([r.addressLine1, r.addressLine2, r.addressLine3].filter(Boolean).join(" ")) + " ";
  const nums = t.match(/\b\d+[A-Z]?\b/g) || [];
  for (const n of nums) if (!a.includes(" " + n + " ")) return false;
  const words = t.replace(/\b\d+[A-Z]?\b/g, " ").split(" ").filter((w) => w.length > 2 && !/^(FLAT|APARTMENT|UNIT|THE|ROAD|STREET|LANE|AVENUE|CLOSE|DRIVE)$/.test(w));
  if (!nums.length && !words.length) return false;
  if (words.length && !a.includes(" " + words[0])) return false;
  return true;
}
function addYears(iso, n) {
  const d = /* @__PURE__ */ new Date(iso + "T12:00:00Z");
  d.setUTCFullYear(d.getUTCFullYear() + n);
  return d.toISOString().slice(0, 10);
}
function extras(cert) {
  const out = {};
  const walk = (o, depth) => {
    if (!o || typeof o !== "object" || depth > 6) return;
    for (const [k, v] of Object.entries(o)) {
      const kl = k.toLowerCase().replace(/[^a-z]/g, "");
      if (!out.potential && /potentialenergy(efficiency)?(band|rating)$|^energyratingpotential$|^potentialenergyrating$/.test(kl) && typeof v === "string" && BANDS.includes(v.toUpperCase().trim())) out.potential = v.toUpperCase().trim();
      else if (!out.area && /^totalfloorarea$/.test(kl) && isFinite(parseFloat(v)) && parseFloat(v) > 10) out.area = Math.round(parseFloat(v));
      else if (!out.ptype && /^propertytype$/.test(kl) && typeof v === "string" && v.length < 40) out.ptype = v;
      else if (!out.form && /^builtform$/.test(kl) && typeof v === "string" && v.length < 40) out.form = v;
      if (v && typeof v === "object") walk(v, depth + 1);
    }
  };
  walk(cert, 0);
  return out;
}
async function home(env, q, fetchImpl) {
  const pc = cleanPostcode(q.pc);
  const uprn = /^\d{1,12}$/.test(String(q.u || "")) ? String(q.u) : "";
  if (!pc && !uprn) return { none: true, why: "input" };
  let found = [];
  if (uprn) {
    const r = await search(env, { uprn: uprn.padStart(12, "0") }, fetchImpl);
    found = newestPerHome(r.list);
  }
  if (!found.length && pc && q.a) {
    const r = await search(env, { postcode: pc }, fetchImpl);
    found = newestPerHome(r.list.filter((x) => matchesTyped(x, q.a)));
  }
  if (found.length !== 1) return { none: true, why: found.length ? "several" : "notfound" };
  const c = found[0];
  const date = regDate(c);
  const until = date ? addYears(date, 10) : "";
  const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
  const out = { band: band(c), date, until, expired: !!until && until <= today, cert: c.certificateNumber || "" };
  if (c.certificateNumber) {
    try {
      const full = await epcGet(env, "/api/certificate?certificate_number=" + encodeURIComponent(c.certificateNumber), fetchImpl);
      if (full.status === 200) Object.assign(out, extras(full.data));
    } catch (e) {
    }
  }
  return out;
}
async function streetCounts(env, d, slug, streetName, postcodes, fetchImpl) {
  const key = "epc:s:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 45)) return rec.v;
  if (!env.EPC_TOKEN) return null;
  const want = norm(streetName);
  let all = [], ok = false;
  for (const pc of postcodes.slice(0, 8)) {
    const r = await search(env, { postcode: pc }, fetchImpl);
    if (r.status === 200 || r.status === 404) ok = true;
    all = all.concat(r.list.filter((x) => (" " + norm(lines(x)) + " ").includes(" " + want + " ")));
  }
  if (!ok) return rec ? rec.v : null;
  const homes = newestPerHome(all);
  const counts = {};
  for (const b of BANDS) counts[b] = 0;
  let first = "", last = "";
  for (const h of homes) {
    counts[band(h)]++;
    const y = regDate(h).slice(0, 4);
    if (y && (!first || y < first)) first = y;
    if (y && y > last) last = y;
  }
  const v = { n: homes.length, counts, first, last };
  await kvPut(env, key, v, 90);
  return v;
}

// data-worker/src/sitedata.js
var MEM = /* @__PURE__ */ new Map();
async function dataJson(env, path, fetchImpl) {
  const base = (env.DATA_URL || "https://raw.githubusercontent.com/assuredestates/assured-news/main/site-data").replace(/\/+$/, "");
  const url = base + "/" + path;
  const m = MEM.get(url);
  if (m && Date.now() - m.at < 36e5) return m.j;
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  const ck = new Request("https://assuredestates.co.uk/__ad/data/" + path);
  if (cache) {
    try {
      const hit = await cache.match(ck);
      if (hit) {
        const j2 = await hit.json();
        MEM.set(url, { at: Date.now(), j: j2 });
        return j2;
      }
    } catch (e) {
    }
  }
  let j = null;
  try {
    const r = await (fetchImpl || fetchWithTimeout)(url, {}, 9e3);
    if (!r.ok) return null;
    j = await r.json();
  } catch (e) {
    return null;
  }
  if (MEM.size > 40) MEM.clear();
  MEM.set(url, { at: Date.now(), j });
  if (cache) {
    try {
      await cache.put(ck, new Response(JSON.stringify(j), { headers: { "content-type": "application/json", "cache-control": "public, max-age=86400" } }));
    } catch (e) {
    }
  }
  return j;
}
async function placeForPath(env, path, fetchImpl) {
  const p = String(path || "").toLowerCase().replace(/\/+$/, "");
  let m = p.match(/^\/house-prices\/([a-z0-9]+)$/);
  if (m) {
    const d = cleanDistrict(m[1]);
    if (!d) return null;
    const idx2 = await dataJson(env, "reports/index.json", fetchImpl);
    if (!idx2 || !(idx2.districts || []).some((x) => x.d === d)) return null;
    return { key: "d:" + d, name: d, parts: [{ d, sectors: "" }] };
  }
  m = p.match(/^\/estate-agents-([a-z0-9-]+)$/);
  if (!m) return null;
  const slug = m[1];
  const idx = await dataJson(env, "reports/index.json", fetchImpl);
  if (!idx) return null;
  const place = (idx.places || []).find((x) => x.slug === slug);
  if (place) {
    const full = await dataJson(env, "reports/place/" + slug + ".json", fetchImpl);
    const sectors = full && full.sectors || {};
    return { key: "p:" + slug, name: place.name, parts: (place.districts || []).map((d) => ({ d, sectors: sectors[d] || "" })) };
  }
  const town = (idx.towns || []).find((x) => x.slug === slug);
  if (town) {
    const t = await dataJson(env, "reports/town/" + slug + ".json", fetchImpl);
    const ds = (t && t.dists || []).map((x) => x.d).filter(Boolean);
    if (!ds.length) return null;
    return { key: "t:" + slug, name: town.name, parts: ds.map((d) => ({ d, sectors: "" })) };
  }
  return null;
}
async function districtPostcodes(env, d, sectors, fetchImpl) {
  const sold = await dataJson(env, "sold/" + d + ".json", fetchImpl);
  if (!sold || !Array.isArray(sold.s)) return [];
  const n = /* @__PURE__ */ new Map();
  for (const r of sold.s) {
    const inward = String(r[2] || "").toUpperCase();
    if (!/^\d[A-Z]{2}$/.test(inward)) continue;
    if (sectors && !sectors.includes(inward[0])) continue;
    n.set(inward, (n.get(inward) || 0) + 1);
  }
  return [...n.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map((x) => d + " " + x[0]);
}
async function streetInfo(env, d, slug, fetchImpl) {
  const rep = await dataJson(env, "reports/street/" + d + ".json", fetchImpl);
  const st = rep && rep.streets && rep.streets[slug];
  if (!st || !st.s) return null;
  const want = st.s.toUpperCase();
  const sold = await dataJson(env, "sold/" + d + ".json", fetchImpl);
  const n = /* @__PURE__ */ new Map();
  if (sold && Array.isArray(sold.s)) {
    for (const r of sold.s) {
      if (String(r[8] || "").toUpperCase() !== want) continue;
      const inward = String(r[2] || "").toUpperCase();
      if (/^\d[A-Z]{2}$/.test(inward)) n.set(inward, (n.get(inward) || 0) + 1);
    }
  }
  const pcs = [...n.entries()].sort((a, b) => b[1] - a[1]).map((x) => d + " " + x[0]);
  if (!pcs.length && st.pc) pcs.push(st.pc);
  return { name: st.s, postcodes: pcs };
}

// data-worker/src/broadband.js
var OFCOM_API = "https://api-proxy.ofcom.org.uk/broadband/coverage/";
var SAMPLE = 10;
function bestDown(p) {
  const v = [p.MaxPredictedDown, p.MaxUfbbPredictedDown, p.MaxSfbbPredictedDown, p.MaxBbPredictedDown].map((x) => parseFloat(x)).filter((x) => isFinite(x) && x >= 0);
  return v.length ? Math.max(...v) : -1;
}
async function postcodeSpeeds(env, pc, fetchImpl) {
  if (!env.OFCOM_KEY) return null;
  const r = await (fetchImpl || fetchWithTimeout)(OFCOM_API + pc.replace(/\s+/g, ""), {
    headers: { "ocp-apim-subscription-key": env.OFCOM_KEY, accept: "application/json" }
  }, 8e3);
  if (r.status === 404) return [];
  if (!r.ok) return null;
  const j = await r.json();
  const list = j && (j.Availability || j.availability) || [];
  return list.map(bestDown).filter((x) => x >= 0);
}
function totals(speeds) {
  const t = { n: speeds.length, gig: 0, ultra: 0, sf: 0, med: Math.round(median(speeds)), top: speeds.length ? Math.max(...speeds) : 0 };
  for (const s of speeds) {
    if (s >= 1e3) t.gig++;
    if (s >= 300) t.ultra++;
    if (s >= 30) t.sf++;
  }
  return t;
}
async function partTotals(env, part, allowWork, fetchImpl) {
  const key = "bb:" + part.d + (part.sectors ? ":" + part.sectors : "");
  const rec = await kvGet(env, key);
  if (isFresh(rec, 90)) return { t: rec.v, worked: false };
  if (!allowWork || !env.OFCOM_KEY) return { t: rec ? rec.v : null, worked: false };
  const pcs = (await districtPostcodes(env, part.d, part.sectors, fetchImpl)).slice(0, SAMPLE);
  if (!pcs.length) return { t: rec ? rec.v : null, worked: true };
  let speeds = [], answered = 0;
  for (const pc of pcs) {
    const s = await postcodeSpeeds(env, pc, fetchImpl);
    if (s) {
      answered++;
      speeds = speeds.concat(s);
    }
  }
  if (answered < Math.ceil(pcs.length / 2) || !speeds.length) return { t: rec ? rec.v : null, worked: true };
  const t = Object.assign(totals(speeds), { pcs: answered });
  await kvPut(env, key, t, 120);
  return { t, worked: true };
}
async function placeTotals(env, place, budget, fetchImpl) {
  let work = budget, have = 0, sum = { n: 0, gig: 0, ultra: 0, sf: 0, top: 0, pcs: 0 }, meds = [];
  for (const part of place.parts) {
    const r = await partTotals(env, part, work > 0, fetchImpl);
    if (r.worked) work--;
    if (!r.t || !r.t.n) continue;
    have++;
    sum.n += r.t.n;
    sum.gig += r.t.gig;
    sum.ultra += r.t.ultra;
    sum.sf += r.t.sf;
    sum.pcs += r.t.pcs || 0;
    sum.top = Math.max(sum.top, r.t.top);
    meds.push([r.t.med, r.t.n]);
  }
  const ready = place.parts.length ? have / place.parts.length : 0;
  if (ready < 0.7 || sum.n < 20) return { pending: true, have, of: place.parts.length };
  meds.sort((a, b) => a[0] - b[0]);
  let acc = 0, med = 0;
  for (const [m, n] of meds) {
    acc += n;
    if (acc >= sum.n / 2) {
      med = m;
      break;
    }
  }
  return {
    name: place.name,
    homes: sum.n,
    postcodes: sum.pcs,
    districts: have,
    gig: Math.round(sum.gig / sum.n * 100),
    ultra: Math.round(sum.ultra / sum.n * 100),
    sf: Math.round(sum.sf / sum.n * 100),
    med,
    top: sum.top
  };
}

// data-worker/src/index.js
var PARTS = ["rates", "address", "epc", "street", "broadband"];
function partsOn(env) {
  return String(env.AD_ON || "").split(",").map((s) => s.trim()).filter((s) => PARTS.includes(s));
}
async function handle(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");
  const q = (k) => (url.searchParams.get(k) || "").slice(0, 200);
  if (request.method !== "GET" && request.method !== "HEAD") return json({ error: "method" }, 405);
  if (path === "/ae-data/site.js") {
    const body = "window.__aeDataOn=" + JSON.stringify(partsOn(env)) + ";\n" + site_js_gen_default;
    return new Response(body, { headers: { "content-type": "application/javascript; charset=utf-8", "cache-control": "public, max-age=300" } });
  }
  if (path === "/ae-data/health") {
    return json({ on: partsOn(env), epc: !!env.EPC_TOKEN, ofcom: !!env.OFCOM_KEY, ideal: !!env.IDEAL_KEY, kv: !!env.AD });
  }
  if (path === "/ae-data/rates.json") {
    const r = await getRates(env, ctx);
    return json(r || {}, 200, r ? 1800 : 60);
  }
  if (path === "/ae-data/address/find") {
    if (!fromOurSite(request)) return json({ hits: [] }, 403);
    if (!await allowance(request, "find", 400)) return json({ hits: [], limit: true }, 429);
    return json(await suggest(env, q("q"), q("pc")));
  }
  if (path === "/ae-data/address/get") {
    if (!fromOurSite(request)) return json({ error: "site" }, 403);
    if (!await allowance(request, "get", 20)) return json({ error: "limit" }, 429);
    const a = await resolve(env, q("id"));
    return a ? json(a) : json({ error: "notfound" }, 404);
  }
  if (path === "/ae-data/epc/home") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!await allowance(request, "epc", 30)) return json({ none: true, why: "limit" }, 429);
    if (!env.EPC_TOKEN) return json({ none: true, why: "off" });
    return json(await home(env, { pc: q("pc"), a: q("a"), u: q("u") }));
  }
  if (path === "/ae-data/epc/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await streetCounts(env, d, s, info.name, info.postcodes);
    if (!v || v.n < 5) return json({ none: true, n: v ? v.n : 0 }, 200, 3600);
    return json(Object.assign({ name: info.name }, v), 200, 21600);
  }
  if (path === "/ae-data/broadband") {
    const place = await placeForPath(env, q("p"));
    if (!place) return json({ none: true }, 404, 3600);
    const t = await placeTotals(env, place, 3);
    return json(t, 200, t.pending ? 0 : 21600);
  }
  return json({ error: "notfound" }, 404);
}
var index_default = {
  async fetch(request, env, ctx) {
    try {
      return await handle(request, env, ctx);
    } catch (e) {
      return json({ error: "server" }, 500);
    }
  }
};
export {
  PARTS,
  index_default as default,
  partsOn
};
