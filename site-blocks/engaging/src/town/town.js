/* Town pages (/estate-agents-<place>): "At a glance" tiles under "Living in <place>", and the local data sections
   (added by /ae-data/site.js, owned by the data service) folded shut in a buyer's order, each with a one-line
   takeaway. Asked 21 Dec 2026: does all the new local data look engaging, and will people find it useful.
   A section is only touched once the data service has filled it; nothing here changes its text or sources. */
(function () {
  "use strict";
  var W = window, D = document;
  if (W.__enTown) return;
  W.__enTown = 1;
  var PATH = location.pathname.replace(/\/+$/, "");
  if (!/^\/estate-agents-[a-z0-9-]+$/.test(PATH)) return;
  var living = D.getElementById("living");
  if (!living) return;

  // Fold order: what a buyer asks first.
  var ORDER = ["census", "schools", "gps-and-dentists", "transport", "broadband-and-mobile", "broadband", "crime", "ev-charging", "air-quality"];
  // Tile order (up to eight shown).
  // Crime stays out of the tiles: one month's count swings a lot from year to year, so it is shown in its fold only.
  var TILES = ["price", "schools", "transport", "gps-and-dentists", "fibre", "mobile", "census", "ev-charging", "air-quality"];
  var API = { census: "census", schools: "schools", "gps-and-dentists": "nhs", transport: "transport", "broadband-and-mobile": "connect", crime: "crime", "ev-charging": "ev", "air-quality": "air" };
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function n0(n) { return Math.round(n).toLocaleString("en-GB"); }
  function pc(v) { return v >= 99.5 && v < 100 ? "99%+" : Math.round(v) + "%"; }
  function mi(v) { return v < 0.1 ? "Under 0.1 miles" : v.toFixed(1) + (v.toFixed(1) === "1.0" ? " mile" : " miles"); }
  function month(iso) { var p = String(iso || "").split("-"); return p.length >= 2 ? MONTHS[+p[1] - 1] + " " + p[0] : ""; }
  function track(n, d) { try { if (W.umami) W.umami.track(n, d); } catch (e) {} }
  function getJson(part) {
    // Same address as the data service's own request, so the browser answers from its cache.
    return fetch("/ae-data/" + part + "?p=" + encodeURIComponent(PATH), { credentials: "same-origin", headers: { accept: "application/json" } })
      .then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  }

  // ---------- Takeaways: [tile label, big figure, tile line, fold line] for each part, from the data service's answer ----------
  function take(id, v) {
    if (!v || v.none) return null;
    if (id === "census") {
      var t = v.t, e = v.eng; if (!t || !e || !t.ten) return null;
      var own = Math.round(t.ten.out + t.ten.mort);
      return [[{ k: "census", l: "Median age", b: String(t.med), s: "England " + e.med + ". " + own + "% of households own their home" }],
        n0(t.pop) + " people, median age " + t.med + " (England " + e.med + "). " + own + "% of households own their home."];
    }
    if (id === "schools") {
      if (!v.n) return null;
      var c = v.counts || {}, parts = [];
      if (c.P) parts.push(c.P + " primary");
      if (c.S + c.A) parts.push((c.S + c.A) + " secondary");
      if (c.Independent) parts.push(c.Independent + " independent");
      return [[{ k: "schools", l: "Schools", b: String(v.n), s: parts.slice(0, 2).join(", ") || "in " + v.name }],
        v.n + " schools" + (parts.length ? ": " + parts.join(", ") : "") + ". Each with its latest Ofsted result."];
    }
    if (id === "gps-and-dentists") {
      if (!v.gp || !v.dent) return null;
      var g = v.gp.near && v.gp.near[0], dn = v.dent.n;
      var tiles = g ? [{ k: "gps-and-dentists", l: "Nearest GP", b: mi(g.mi), s: (dn ? dn + " NHS dentist" + (dn === 1 ? "" : "s") : "No NHS dentists") + " within " + v.r + " miles" }] : [];
      return [tiles, v.gp.n + " GP practice" + (v.gp.n === 1 ? "" : "s") + " and " + dn + " NHS dentist" + (dn === 1 ? "" : "s") + " within " + v.r + " miles" + (g ? ". The nearest GP is " + mi(g.mi).toLowerCase() + " away." : ".")];
    }
    if (id === "transport") {
      var r = v.rail || []; if (!r.length) return null;
      var far = String(+r[r.length - 1].mi.toFixed(1));
      return [[{ k: "transport", l: "Nearest station", b: mi(r[0].mi), s: r[0].n + (r.length > 1 ? ", and " + (r.length - 1) + " more within " + far + " miles" : "") }],
        r[0].n + " is " + mi(r[0].mi).toLowerCase() + " from the middle" + (r.length > 1 ? ", with " + r.length + " stations within " + far + " miles." : ".")];
    }
    if (id === "broadband-and-mobile") {
      var x = v.v, en = v.england; if (!x || !en) return null;
      return [[{ k: "broadband-and-mobile", l: "Full fibre", b: pc(x.ff), s: "of homes can get it (England " + pc(en.ff) + ")" },
               { k: "broadband-and-mobile", l: "Mobile signal", b: pc(x.g4all), s: "get 4G indoors on all four networks (England " + pc(en.g4all) + ")" }],
        pc(x.ff) + " of homes can get full fibre, and " + pc(x.g4all) + " get 4G indoors on all four networks (England " + pc(en.ff) + " and " + pc(en.g4all) + ")."];
    }
    if (id === "crime") {
      if (!v.n) return null;
      var big = String(n0(v.n)), line = "crimes within a mile in " + month(v.month + "-01");
      if (v.prev) {
        var ch = Math.round((v.n - v.prev) / v.prev * 100);
        big = Math.abs(ch) < 3 ? "About the same" : (ch < 0 ? "Down " : "Up ") + Math.abs(ch) + "%";
        line = n0(v.n) + " crimes within a mile in " + MONTHS[+String(v.month).split("-")[1] - 1] + ", " + n0(v.prev) + " a year before";
      }
      return [[{ k: "crime", l: "Recorded crime", b: big, s: line }],
        n0(v.n) + " crimes recorded within a mile in " + month(v.month + "-01") + (v.prev ? ", against " + n0(v.prev) + " a year before." : ".")];
    }
    if (id === "ev-charging") {
      if (!(v.sites > 0)) return null;
      return [[{ k: "ev-charging", l: "Car charging", b: String(v.sites), s: "public charging places within " + v.r + " miles" + (v.rapid ? ", " + v.rapid + " rapid" : "") }],
        v.sites + " public charging places within " + v.r + " miles" + (v.rapid ? ", " + v.rapid + " with rapid chargers." : ".")];
    }
    if (id === "air-quality") {
      if (!(v.v > 0)) return null;
      var d = v.v - v.england, cmp = Math.abs(d) < 0.25 ? "About the same as" : d < 0 ? "Lower than" : "Higher than";
      return [[{ k: "air-quality", l: "Air quality", b: cmp.replace(" than", "").replace(" as", ""), s: "fine-particle pollution against England" }],
        cmp + " England for fine-particle pollution (" + v.v.toFixed(1) + " against " + v.england.toFixed(1) + ")."];
    }
    return null;
  }

  // ---------- The price tile, from this page's own "Local prices" section ----------
  function priceTile() {
    var h = null;
    D.querySelectorAll("h2").forEach(function (x) { if (!h && /^Local prices$/.test(x.textContent.trim())) h = x; });
    if (!h || !h.id) return null;
    var txt = "", el = h.nextElementSibling, n = 0;
    while (el && el.tagName !== "H2" && n++ < 12) { txt += " " + el.textContent; el = el.nextElementSibling; }
    txt = txt.replace(/\s+/g, " ");
    var all = /All homes\s*£([\d,]+)/.exec(txt);
    if (!all) return null;
    var eng = /England average (?:was|of)\s*£([\d,]+)/.exec(txt), chg = /\b(up|down) (\d+(?:\.\d)?)% on a year earlier/i.exec(txt);
    var flat = /broadly flat over the year/i.test(txt);
    var s = chg ? (chg[1].toLowerCase() === "up" ? "Up " : "Down ") + chg[2] + "% on a year ago" : flat ? "Flat over the year" : "";
    if (eng) s += (s ? ". " : "") + "England £" + eng[1];
    return { k: h.id, l: "Average price", b: "£" + all[1], s: s };
  }

  // ---------- A real photo of a place the "Out and about" text names (Unsplash, free licence, no credit shown) ----------
  // Asked 21 Dec 2026: "if you can find pictures for them then use it". Only towns with a real photo of the place;
  // the rest keep the photo at the top of the page. f = focal point down the picture for the 3:2 crop.
  var PHOTOS = {
    lichfield: { id: "photo-1670483111853-97511f96ab2f", f: 0.24, alt: "The three spires of Lichfield Cathedral from Dam Street" },
    coventry: { id: "photo-1597585444106-9f9b034b9b53", f: 0.36, alt: "Church spire and the Coventry Cross in Coventry city centre" },
    "leamington-spa": { id: "photo-1729710306763-02aec7a16f30", f: 0.33, alt: "Clock tower in a park in Leamington Spa" },
    birmingham: { id: "photo-1599424163923-f8dc273e0891", f: 0.5, alt: "The canal at Brindleyplace in Birmingham" },
    dudley: { id: "photo-1659386509911-4956f1b19a3c", f: 0.5, alt: "The old streets of the Black Country Living Museum in Dudley" },
    warwickshire: { id: "photo-1677747643642-b0cb093e732a", f: 0.5, alt: "Warwick Castle above the River Avon" },
    staffordshire: { id: "photo-1705770669288-366b2e8d6085", f: 0.5, alt: "Gritstone crags in the Staffordshire Moorlands" },
    wolverhampton: { id: "photo-1706608936535-d8e9a6be1c73", f: 0.5, alt: "A tram at Wolverhampton station" }
  };
  (function () {
    var ph = PHOTOS[PATH.replace("/estate-agents-", "")];
    if (!ph) return;
    function src(w) { return "https://images.unsplash.com/" + ph.id + "?w=" + w + "&h=" + Math.round(w * 2 / 3) + "&fit=crop&crop=focalpoint&fp-x=0.5&fp-y=" + ph.f + "&q=72&auto=format"; }
    var fig = D.createElement("figure");
    fig.className = "en-lm";
    fig.innerHTML = '<img src="' + src(960) + '" srcset="' + [640, 960, 1360].map(function (w) { return src(w) + " " + w + "w"; }).join(", ") +
      '" sizes="(max-width: 900px) 100vw, 680px" width="960" height="640" loading="lazy" decoding="async" alt="' + esc(ph.alt) + '">';
    // After the "Out and about" paragraph (it names the place), else after the last paragraph of "Living in".
    var el = living.nextElementSibling, at = null, last = null;
    while (el && el.tagName !== "H2" && !(el.classList && el.classList.contains("ae-d"))) {
      if (el.tagName === "P") { last = el; if (/^Out and about/.test(el.textContent.trim())) at = el; }
      el = el.nextElementSibling;
    }
    at = at || last;
    if (at) at.parentNode.insertBefore(fig, at.nextSibling);
  })();

  // ---------- Glance strip ----------
  var strip = D.createElement("div");
  strip.className = "en-glance";
  strip.id = "en-glance";
  strip.hidden = true;
  strip.innerHTML = '<p class="en-glance-h">At a glance</p><div class="en-glance-g"></div>';
  living.parentNode.insertBefore(strip, living.nextSibling);
  var grid = strip.querySelector(".en-glance-g");
  var have = {};
  function addTile(t, rank) {
    var a = D.createElement("a");
    a.className = "en-tile";
    a.href = "#" + t.k;
    a.setAttribute("data-r", rank);
    a.setAttribute("data-k", t.k);
    a.innerHTML = '<span class="en-tile-l">' + esc(t.l) + '</span><b class="en-tile-b">' + esc(t.b) + '</b><span class="en-tile-s">' + esc(t.s) + "</span>";
    var kids = grid.children, before = null;
    for (var i = 0; i < kids.length; i++) if (+kids[i].getAttribute("data-r") > rank) { before = kids[i]; break; }
    grid.insertBefore(a, before);
    // Up to eight tiles, in order.
    for (var j = 0; j < grid.children.length; j++) grid.children[j].hidden = j >= 8;
    if (grid.children.length >= 3) strip.hidden = false;
    strip.setAttribute("data-n", Math.min(8, grid.children.length));
  }
  var pt = priceTile();
  if (pt) addTile(pt, 0);

  grid.addEventListener("click", function (e) {
    var a = e.target.closest ? e.target.closest("a.en-tile") : null;
    if (!a) return;
    var id = a.getAttribute("data-k"), target = D.getElementById(id);
    track("Glance tile", { page: PATH, part: id });
    if (!target) return;
    e.preventDefault();
    var f = target.closest("details");
    if (f) f.open = true;
    (f || target).scrollIntoView({ behavior: "smooth", block: "start" });
    try { history.replaceState(null, "", "#" + id); } catch (err) {}
  });

  // ---------- Folds ----------
  var box = null;
  function folds(first) {
    if (box) return box;
    box = D.createElement("div");
    box.className = "en-folds";
    box.innerHTML = '<p class="en-glance-h">In detail</p>';
    first.parentNode.insertBefore(box, first);
    return box;
  }
  function fold(sec) {
    var h = sec.firstElementChild;
    if (!h || h.tagName !== "H2" || !h.id) return;
    var id = h.id, rank = ORDER.indexOf(id);
    if (rank < 0) rank = ORDER.length;
    sec.setAttribute("data-en", "1");
    var holder = folds(sec);
    var d = D.createElement("details");
    d.className = "ae-d en-fold";
    d.setAttribute("data-r", rank);
    d.setAttribute("data-k", id);
    var sum = D.createElement("summary");
    var tx = D.createElement("span");
    tx.className = "en-fold-t";
    tx.appendChild(h);
    var line = D.createElement("span");
    line.className = "en-take";
    var firstB = sec.querySelector("p b");
    line.textContent = firstB ? firstB.textContent : "";
    tx.appendChild(line);
    sum.appendChild(tx);
    var x = D.createElement("span");
    x.className = "en-fold-x";
    x.setAttribute("aria-hidden", "true");
    sum.appendChild(x);
    d.appendChild(sum);
    var body = D.createElement("div");
    body.className = "en-fold-b";
    while (sec.firstChild) body.appendChild(sec.firstChild);
    d.appendChild(body);
    var kids = holder.querySelectorAll(":scope > details"), before = null;
    for (var i = 0; i < kids.length; i++) if (+kids[i].getAttribute("data-r") > rank) { before = kids[i]; break; }
    holder.insertBefore(d, before);
    sec.remove();
    d.addEventListener("toggle", function () { if (d.open) track("Local data opened", { page: PATH, part: id }); });
    var part = API[id];
    if (!part || have[id]) return;
    have[id] = 1;
    getJson(part).then(function (v) {
      var r = take(id, v);
      if (!r) return;
      if (r[1]) line.textContent = r[1];
      r[0].forEach(function (t) {
        var k = id === "broadband-and-mobile" ? (t.l === "Full fibre" ? "fibre" : "mobile") : id, rank = TILES.indexOf(k);
        if (rank >= 0) addTile(t, rank);
      });
    });
  }
  function scan() {
    D.querySelectorAll("section.ae-d:not([data-en])").forEach(function (s) {
      if (s.hidden || !s.firstElementChild || s.firstElementChild.tagName !== "H2") return;
      fold(s);
    });
  }
  scan();
  var t0 = 0;
  try { new MutationObserver(function () { if (!t0) t0 = setTimeout(function () { t0 = 0; scan(); }, 120); }).observe(living.parentNode, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] }); } catch (e) {}
  // Opened from a link such as #schools: open that fold.
  function hash() {
    var id = location.hash.slice(1), el = id && D.getElementById(id), f = el && el.closest ? el.closest("details.en-fold") : null;
    if (f && !f.open) { f.open = true; el.scrollIntoView({ block: "start" }); }
  }
  W.addEventListener("hashchange", hash);
  setTimeout(hash, 1500);
})();
