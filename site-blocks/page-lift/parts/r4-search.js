// ---- Page lift, part "r4-search" (plR4Q / PL_R4Q_): the header search finds the page people mean (23 Dec 2026) ----
// Round 4 findings journeys-3, journeys-4, forms-10, a11y-v1 and a11y-v2 (gaps-6 is the index: tools/search-index.mjs).
// The search box in the header is drawn by an older script of the main Worker (it starts "if(window.__rs)return;").
// That script ranks only by "title starts with / holds the words", shows the groups in a fixed order with "Pages"
// last, and knows nothing of postcodes, spelling slips or Enter. Its source is not in this repository, so this part
// does not edit it. It serves one small script, /_pl/r4-search.js, and adds a loader of a few lines before </body>
// that fetches it the first time someone reaches for the search button (no cost to page views that never search).
// The script reads the same two files as the old one (/search-index.json and /house-prices/sitemap.xml, both cached
// by the browser) and redraws the results each time the old script has drawn them, in the same markup and classes:
//  1. Ranking: an exact title, then a title that starts with the words, then one that holds them, then keywords
//     ("w" in the index), then the description. A "Best match" group comes first on "All": the pages (three at most)
//     that list exactly what was typed among their keywords ("fees" -> Our fees, "auction" -> /auctions, "sold
//     prices" -> price guide, "opening hours" -> contact, "login" -> Log in). The keywords are set in
//     tools/search-index.mjs. A page is listed once (the old script listed 28 reports twice).
//  2. Report pages from the sitemap get their real names ("Estate agent fees in Rugby", not "Estate Agent Fees Rugby").
//  3. A full postcode (ST4 4DT, st44dt) or the start of its second half (B14 7) shows the report for that district
//     and, when the price guide covers it (one GET to /price-guide/data per district typed), "Sold prices around
//     ST4 4DT", which opens the price guide with the postcode filled in (/price-guide?pc=...).
//  4. Nothing found: one wrong, missing, extra or swapped letter in a word of five letters or more, or a missing
//     space, is put right ("valution", "aucton", "stampduty") and the count line says so in plain words ("Nothing
//     found for valution. Showing 41 results for valuation"); after that little words are dropped ("how much does it
//     cost to sell" is looked up as "cost sell"). The words it may be put right to are those of the main pages and
//     the town and district pages, never street names, and the first letter must already be right, so a town we do
//     not cover is not swapped for a street that looks like it ("leeds" is not "needs", "bolton" is not "olton").
//  5. A word that ends in "s" also matches the same word without it (dentists, fees).
//  6. Enter in the box opens the first result, passing over the "Sold property" group unless nothing else is
//     listed ("stoke" opens a page about Stoke-on-Trent, not one sold shop). Tab and Shift+Tab stay inside the
//     open search.
//  7. Filters: the count line gives the number in the list shown ("4 results in Sold property"), the chosen filter
//     keeps the keyboard focus (the old script rebuilt the buttons, which threw focus to the page behind), and Escape
//     returns focus to the search button if it had been lost. "See all" on a list with no filters puts focus on the
//     first result, not in the text box (on a phone the keyboard would open over the list just asked for).
// Round 4 repair (23 Dec 2026, after the checker's report): the two rules in 4, the "Sold property" rule in 6, the
// "See all" focus in 7, "new" is not "news" and an exact keyword comes before its plural in "Best match", and this
// script draws only once it has BOTH lists (a failed read of the report sitemap is tried once more).
// If the script, the index or the report sitemap cannot be loaded, the old search carries on as before. The other
// Workers (/news, /house-prices/*, /auctions/*, /account/*, /local-data) copy the end of a main-site page, so they
// get the loader too.
// Bundler pages (/fees, /sell, ...) hold a second copy of the page in a JSON template: the loader goes into both.
// Names: the constants and functions here start PL_R4Q_ / plR4Q (r4-speed.js has PL_R4S_ / plR4s). The marker id
// "plr4s" and the page flags __plr4s / __plr4sL are kept as first written (r4-speed's marker is "plr4s-tk").
// UNDO: delete this file (nothing else refers to it).
function plR4QClient() {
  var W = window, D = document;
  if (W.__plr4s) return;
  W.__plr4s = 1;
  var SO = ["Sold property", "Areas", "House prices", "Calculators", "Guides", "Auctions", "News", "Pages"];
  var NAMES = { "estate-agents": "Estate agents in ", "house-valuation": "House valuation in ", "sell-house-fast": "Sell your house fast in ", "sell-my-house-fast": "Sell your house fast in ", "estate-agent-fees": "Estate agent fees in ", "list-my-house": "List your house for sale in ", "cash-house-buyers": "Cash house buyers in " };
  var ONE = { "probate-valuation": "Probate valuation of a house or flat", "sell-at-auction": "Selling a property at auction" };
  var STOP = " a an and any are at be can do does for from get have how i in is it me much my need of on or our should the there this to we what when where which who why will with you your ";
  var A = null, B = null, ALL = null, VOC = null, VER = 0, STARTED = false;
  var SK = "", LASTQ = null, SIG = "", DRAWN = -1, TABN = -1, PG = {}, MO = null, MOEL = null, BUSY = false;

  function box() { return D.getElementById("hx-search"); }
  function norm(s) { return String(s == null ? "" : s).toLowerCase().replace(/[^a-z0-9\u00a3 ]+/g, " ").replace(/ +/g, " ").replace(/^ | $/g, ""); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function nice(s) { return s.split("-").map(function (w, i) { return i && /^(on|upon|under|in|le|the|of|and)$/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1); }).join(" "); }
  function place(s) { return nice(s).replace(/ (on|under) /g, "-$1-"); }
  function plural(n, k) { return n + (n === 1 ? " result" : " results") + (k || ""); }

  // ---- the two lists ----
  function prep(x) {
    x.T = norm(x.t);
    x.W = x.w ? "|" + norm(String(x.w).replace(/\|/g, " zzsep ")).replace(/ ?zzsep ?/g, "|") + "|" : "";
    x.s = " " + norm(x.t + " " + (x.d || "") + " " + x.p.replace(/[\/-]/g, " ") + " " + (x.w || "")) + " ";
    x.deep = x.p.split("/").length > 3 ? 0.5 : 0;
    return x;
  }
  function rep(p) {
    var a = p.split("/").filter(Boolean), t, k = "House prices", m;
    if (a[0] === "house-prices" && a[1]) {
      t = a[2] ? nice(a[2]) + ", " + a[1].toUpperCase() + ": sold prices" : "House prices in " + (/^[a-z]{1,2}\d/.test(a[1]) ? a[1].toUpperCase() : place(a[1]));
    } else {
      m = /^(estate-agents|house-valuation|sell-house-fast|sell-my-house-fast|estate-agent-fees|list-my-house|cash-house-buyers)-(.+)$/.exec(a[0] || "");
      t = m ? NAMES[m[1]] + place(m[2]) : (ONE[a[0]] || nice(a.join(" ")));
      k = m ? "Areas" : "Pages";
    }
    return prep({ p: p, t: t, k: k, d: "" });
  }
  function merge() {
    if (!A || !B) return; // both lists or nothing: with the index alone, districts and streets would vanish from the list
    var seen = Object.create(null);
    A.forEach(function (x) { seen[x.p] = 1; });
    ALL = A.concat((B || []).filter(function (x) { return !seen[x.p]; }));
    VOC = null; VER++;
    render();
  }
  // The old script asks for the same two files when the search opens. This waits (a second and a half at most) until
  // its request for a file has finished, so the browser's cache answers this one and nothing is downloaded twice.
  function grab(url, n) {
    return new Promise(function (go) {
      (function wait() {
        var ready = true;
        try { ready = ++n > 25 || !W.performance || !performance.getEntriesByName || performance.getEntriesByName(location.origin + url).length > 0; } catch (e) {}
        if (ready) go(fetch(url)); else setTimeout(wait, 60);
      })();
    });
  }
  function load() {
    var b = box();
    if (STARTED || !b || b.hidden) return;
    STARTED = true;
    grab("/search-index.json", 0).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (a) {
      var out = [];
      (Array.isArray(a) ? a : []).forEach(function (x) { if (x && typeof x.p === "string" && typeof x.t === "string" && x.p.charAt(0) === "/") out.push(prep({ p: x.p, t: x.t, k: SO.indexOf(x.k) >= 0 ? x.k : "Pages", d: typeof x.d === "string" ? x.d : "", w: typeof x.w === "string" ? x.w : "" })); });
      if (!out.length) throw 0;
      A = out; merge();
    }).catch(function () { /* no index: this script stays out and the old search carries on */ });
    reports(0);
  }
  // The district and street reports. A failed read is tried once more after a second. If that fails too, this script
  // stays out, as it does without the index: the old list, which has the reports, carries on.
  function reports(again) {
    grab("/house-prices/sitemap.xml", 0).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (x) {
      var out = [];
      (x.match(/<loc>[^<]+/g) || []).forEach(function (l) { var p = l.slice(5).replace(/^https?:\/\/[^\/]+/, ""); if (p && p.charAt(0) === "/" && p !== "/market-reports") out.push(rep(p)); });
      return out;
    }).then(function (out) { B = out; merge(); }, function () { if (!again) setTimeout(function () { reports(1); }, 1000); });
  }

  // ---- matching ----
  // s starts and ends with a space. A word that ends in "s" also matches the same word without it ("dentists" finds
  // "dentist"), as a whole word only, so "news" does not find "Newcastle".
  // "news" and "mews" are not plurals: without this, "news" would also bring every "New Road" and "New Street".
  function has(s, w) { return s.indexOf(w) >= 0 || (w.length > 3 && w !== "news" && w !== "mews" && w.charAt(w.length - 1) === "s" && s.indexOf(" " + w.slice(0, -1) + " ") >= 0); }
  function find(q) {
    var w = q.split(" ");
    return ALL.filter(function (x) { for (var i = 0; i < w.length; i++) if (!has(x.s, w[i])) return false; return true; });
  }
  function rank(hit, q) {
    var w = q.split(" ");
    hit.forEach(function (x) {
      var T = x.T, i = T.indexOf(q), r, j;
      if (T === q) r = 0;
      else if (i === 0) r = 1;
      else if ((" " + T).indexOf(" " + q) >= 0) r = 2;
      else if (i > 0) r = 3;
      else {
        r = 4;
        for (j = 0; j < w.length; j++) if (!has(" " + T + " ", w[j])) { r = 6; break; }
        if (r === 6) { r = 5; for (j = 0; j < w.length; j++) if (!has(" " + T + " " + x.W.replace(/\|/g, " ") + " ", w[j])) { r = 6; break; } }
      }
      x.r = r + x.deep;
    });
    hit.sort(function (a, b) { return a.r - b.r || a.t.length - b.t.length || (a.t < b.t ? -1 : a.t > b.t ? 1 : 0); });
    return hit;
  }
  // The pages that list exactly what was typed among their keywords ("w" in the index), a final "s" more or less
  // ("auction" finds the page whose keyword is "auctions"; but "new", on the way to "newcastle", is not "news").
  // A page that lists the words as typed comes before one that lists them with the "s" changed ("office": Contact,
  // then Commercial property, whose keyword is "offices"). After that, the earlier the keyword in a page's list, the higher.
  function best(hit, q) {
    var v = [q, q.length > 3 && q.charAt(q.length - 1) === "s" ? q.slice(0, -1) : q === "new" ? q : q + "s"], out = [];
    hit.forEach(function (x, n) {
      var pos = -1, i, at, alt = 0;
      for (i = 0; i < 2 && pos < 0; i++) { at = x.W ? x.W.indexOf("|" + v[i] + "|") : -1; if (at >= 0) { pos = x.W.slice(0, at).split("|").length - 1; alt = i; } }
      if (pos >= 0) out.push({ x: x, pos: pos, n: n, alt: alt });
    });
    out.sort(function (a, b) { return a.alt - b.alt || a.pos - b.pos || a.n - b.n; });
    return out.slice(0, 3).map(function (o) { return o.x; });
  }
  // One letter wrong, missing, extra or swapped with its neighbour.
  function near(a, b) {
    var la = a.length, lb = b.length, i = 0;
    if (la - lb > 1 || lb - la > 1) return false;
    while (i < la && i < lb && a.charAt(i) === b.charAt(i)) i++;
    if (la === lb) return a.slice(i + 1) === b.slice(i + 1) || (a.charAt(i) === b.charAt(i + 1) && a.charAt(i + 1) === b.charAt(i) && a.slice(i + 2) === b.slice(i + 2));
    return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
  }
  // The words a slip may be put right to: those in the names and keywords of the main pages and of the town and
  // district pages. The 1,600 street reports are left out, and the first letter has to be right already: with street
  // names in the list a town we do not cover was swapped for a street ("manchester" for Lanchester Way, "leeds" for
  // "needs", "bolton" for Olton).
  function mend(q) {
    var k, ch = false, o;
    if (!VOC) {
      VOC = Object.create(null);
      ALL.forEach(function (x) {
        if (/^\/house-prices\/[^\/]+\/./.test(x.p)) return; // a street report
        (x.T + " " + x.W.replace(/\|/g, " ")).split(" ").forEach(function (t) { if (t.length > 2 && !/\d/.test(t)) VOC[t] = 1; });
      });
    }
    o = q.split(" ").map(function (x) {
      var i;
      if (VOC[x] || x.length < 5 || /\d/.test(x)) return x;
      for (i = 3; i <= x.length - 3; i++) if (VOC[x.slice(0, i)] && VOC[x.slice(i)]) { ch = true; return x.slice(0, i) + " " + x.slice(i); }
      for (k in VOC) if (k.length > 4 && k.charAt(0) === x.charAt(0) && near(x, k)) { ch = true; return k; }
      return x;
    });
    return ch ? o.join(" ") : "";
  }
  // What to show for the words typed: { hit, best, note, was, wait }. "was" is set when a slip was put right: the
  // words as typed, for the count line ("Nothing found for buxton. Showing 6 results for burton").
  function look(q) {
    var full = /^([a-z]{1,2}\d[a-z\d]?) ?(\d[a-z]{2})$/.exec(q), part = full ? null : /^([a-z]{1,2}\d[a-z\d]?) (\d[a-z]?)$/.exec(q);
    var m = full || part, hit, top = [], note = "", was = "", wait = false, fix, w2, d, D2, pc;
    if (m) {
      d = m[1]; D2 = d.toUpperCase();
      hit = rank(ALL.filter(function (x) { return x.s.indexOf(" " + d + " ") >= 0; }), d);
      hit.forEach(function (x) { if (x.p === "/house-prices/" + d) top.push(x); });
      if (full) {
        pc = D2 + " " + m[2].toUpperCase();
        if (PG[d] === undefined) {
          PG[d] = 0;
          fetch("/price-guide/data?postcode=" + encodeURIComponent(D2)).then(function (r) { PG[d] = r.ok ? 1 : -1; VER++; render(); }).catch(function () { PG[d] = -1; VER++; render(); });
        }
        if (PG[d] === 1) top.push({ p: "/price-guide?pc=" + pc.replace(" ", "+"), t: "Sold prices around " + pc, k: "", d: "What homes near this postcode sold for, from HM Land Registry" });
        wait = PG[d] === 0;
      }
      return { hit: hit, best: top, note: hit.length || top.length ? " for " + D2 : "", was: "", wait: wait };
    }
    hit = find(q);
    if (!hit.length) { fix = mend(q); if (fix) { hit = find(fix); if (hit.length) { note = " for " + fix; was = q; q = fix; } } }
    if (!hit.length) {
      w2 = q.split(" ").filter(function (x) { return STOP.indexOf(" " + x + " ") < 0; });
      if (w2.length && w2.length < q.split(" ").length) {
        q = w2.join(" "); hit = find(q);
        if (!hit.length) { fix = mend(q); if (fix) { hit = find(fix); if (hit.length) { note = " for " + fix; was = q; q = fix; } } }
      }
    }
    rank(hit, q);
    return { hit: hit, best: best(hit, q), note: note, was: was, wait: false };
  }

  // ---- drawing (the old script's markup and classes) ----
  function row(x) { return '<a href="' + esc(x.p) + '"><b>' + esc(x.t) + "</b>" + (x.d ? "<span>" + esc(x.d) + "</span>" : "") + "</a>"; }
  function group(res, label, html) {
    var g = D.createElement("div");
    g.className = "hx-search-g"; g.setAttribute("data-r4", "1");
    g.innerHTML = "<p>" + esc(label) + "</p>" + html;
    res.appendChild(g);
  }
  function watch(res) {
    if (!W.MutationObserver || MOEL === res) return;
    if (MO) MO.disconnect();
    MOEL = res;
    MO = new MutationObserver(function () { if (!BUSY) render(); });
    MO.observe(res, { childList: true });
  }
  function ours(res, tabs) {
    return DRAWN >= 0 && !res.querySelector(".hx-search-g:not([data-r4]),.hx-search-0:not([data-r4])") && res.querySelectorAll("[data-r4]").length === DRAWN &&
      tabs.children.length === TABN && (!TABN || tabs.firstElementChild.hasAttribute("data-r4k"));
  }
  function render() {
    var b = box(), inp, res, tabs, n, pop, q, sig;
    if (!b || b.hidden || !ALL) return; // not open, or the lists are not here yet: the old script's results stay
    inp = D.getElementById("hx-search-q"); res = b.querySelector(".hx-search-res"); tabs = b.querySelector(".hx-search-tabs"); n = b.querySelector(".hx-search-n");
    if (!inp || !res || !tabs || !n) return;
    pop = res.querySelector(".hx-search-pop");
    watch(res);
    q = norm(inp.value);
    if (q !== LASTQ) { SK = ""; LASTQ = q; } // new words start on "All", as before
    sig = q + "\n" + SK + "\n" + VER;
    if (sig === SIG && ours(res, tabs)) return;
    BUSY = true;
    try { draw(res, tabs, n, pop, q); SIG = q + "\n" + SK + "\n" + VER; } catch (e) { DRAWN = -1; }
    BUSY = false;
    if (MO) MO.takeRecords();
  }
  function draw(res, tabs, n, pop, q) {
    var L, by = {}, ks, total, list, say, focusTab, cur, i, want;
    [].forEach.call(res.querySelectorAll(".hx-search-g,.hx-search-0"), function (e) { e.remove(); });
    DRAWN = 0;
    if (q.length < 2) {
      if (pop && pop.hidden) pop.hidden = false;
      if (tabs.firstChild) tabs.innerHTML = "";
      if (n.textContent) n.textContent = "";
      TABN = 0;
      return;
    }
    if (pop && !pop.hidden) pop.hidden = true;
    L = look(q);
    L.hit.forEach(function (x) { (by[x.k] = by[x.k] || []).push(x); });
    ks = SO.filter(function (k) { return by[k]; });
    if (SK && !by[SK]) SK = "";
    total = L.hit.length + L.best.filter(function (x) { return L.hit.indexOf(x) < 0; }).length;
    // filter buttons: changed in place when the same ones are wanted, so the one just pressed keeps the focus
    want = ks.length > 1 ? [["", "All (" + total + ")"]].concat(ks.map(function (k) { return [k, k + " (" + by[k].length + ")"]; })) : [];
    cur = tabs.querySelectorAll("button[data-r4k]");
    if (cur.length !== want.length || tabs.children.length !== want.length || want.some(function (t, j) { return cur[j].getAttribute("data-r4k") !== t[0]; })) {
      focusTab = tabs.contains(D.activeElement);
      tabs.innerHTML = want.map(function (t) { return '<button type="button" data-r4k="' + esc(t[0]) + '"></button>'; }).join("");
      cur = tabs.querySelectorAll("button[data-r4k]");
    }
    for (i = 0; i < want.length; i++) {
      if (cur[i].textContent !== want[i][1]) cur[i].textContent = want[i][1];
      cur[i].classList.toggle("on", want[i][0] === SK);
      cur[i].setAttribute("aria-pressed", want[i][0] === SK ? "true" : "false");
    }
    TABN = want.length;
    if (focusTab && tabs.querySelector("button.on")) tabs.querySelector("button.on").focus();
    say = !total ? (L.wait ? "Searching\u2026" : "") : SK ? plural(by[SK].length, " in " + SK) : (L.was ? "Nothing found for " + L.was + ". Showing " : "") + plural(total, L.note);
    if (n.textContent !== say) n.textContent = say;
    if (!total) {
      if (!L.wait) {
        i = D.createElement("p"); i.className = "hx-search-0"; i.setAttribute("data-r4", "1");
        i.innerHTML = 'Nothing found for that. Try a town, a postcode such as ST4, or a topic such as probate. Or <a href="/contact">ask us</a>.';
        res.appendChild(i); DRAWN = 1;
      }
      return;
    }
    if (!SK && L.best.length) { group(res, "Best match", L.best.map(row).join("")); DRAWN++; }
    (SK ? [SK] : ks).forEach(function (k) {
      var lim = SK ? 60 : 6, a = SK ? by[k] : by[k].filter(function (x) { return L.best.indexOf(x) < 0; });
      if (!a.length) return;
      group(res, k, a.slice(0, lim).map(row).join("") + (a.length > lim ? '<button type="button" class="hx-search-more" data-r4k="' + esc(k) + '">' + (SK ? "Showing the first " + lim : "See all " + by[k].length) + "</button>" : ""));
      DRAWN++;
    });
  }

  // ---- events ----
  D.addEventListener("input", function (e) { if (e.target && e.target.id === "hx-search-q") { load(); render(); } });
  D.addEventListener("click", function (e) {
    var t = e.target, k = t && t.closest ? t.closest("#hx-search .hx-search-tabs button,#hx-search .hx-search-more") : null, b, bx;
    if (t && t.closest && t.closest(".hx-srch")) { setTimeout(function () { load(); render(); }, 0); return; }
    if (!k) return;
    if (k.hasAttribute("data-r4k")) {
      if (SK === k.getAttribute("data-r4k") && !k.classList.contains("on")) return; // "Showing the first 60": only a note
      SK = k.getAttribute("data-r4k"); render();
      b = box(); bx = b && b.querySelector(".hx-search-in");
      if (bx) bx.scrollTop = 0;
    }
    // a filter or "See all" button that was rebuilt loses the focus: put it on the chosen filter. A list with one
    // group has no filters: there it goes to the first result (in the text box a phone would open its keyboard over
    // the list that was just asked for).
    setTimeout(function () {
      var s = box(), on;
      if (!s || s.hidden || (D.activeElement && D.activeElement !== D.body && s.contains(D.activeElement))) return;
      on = s.querySelector(".hx-search-tabs button.on") || s.querySelector(".hx-search-res .hx-search-g a[href]") || D.getElementById("hx-search-q");
      if (on) on.focus();
    }, 0);
  }, true);
  D.addEventListener("keydown", function (e) {
    var b = box(), a, f, i, sb;
    if (!b || b.hidden || e.defaultPrevented) return;
    if (e.key === "Enter" && e.target && e.target.id === "hx-search-q" && !e.isComposing) {
      // the first result, but not one from "Sold property" (the first group) while another group has a result:
      // "stoke" then opens a page about Stoke-on-Trent, not the one sold shop that happens to be listed first
      f = [].filter.call(b.querySelectorAll(".hx-search-res .hx-search-g a[href]"), function (x) { return x.getClientRects().length; });
      a = f.filter(function (x) { var g = x.closest ? x.closest(".hx-search-g") : null, p = g && g.querySelector("p"); return !p || p.textContent !== "Sold property"; })[0] || f[0];
      if (a) { e.preventDefault(); a.click(); }
    } else if (e.key === "Tab") {
      f = [].filter.call(b.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]):not([type=hidden]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])'), function (x) { return x.getClientRects().length; });
      if (!f.length) return;
      i = f.indexOf(D.activeElement);
      if (i < 0 || (e.shiftKey && i === 0) || (!e.shiftKey && i === f.length - 1)) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    } else if (e.key === "Escape") {
      sb = [].filter.call(D.querySelectorAll(".hx-srch"), function (x) { return x.getClientRects().length; })[0];
      setTimeout(function () { var s = box(); if (sb && s && s.hidden && (!D.activeElement || D.activeElement === D.body)) sb.focus(); }, 0);
    }
  }, true);
  load();
  render();
}
const PL_R4Q_JS = "(" + plR4QClient.toString() + ")();\n";
const PL_R4Q_V = (() => { let h = 5381; for (let i = 0; i < PL_R4Q_JS.length; i++) h = (h * 33 + PL_R4Q_JS.charCodeAt(i)) >>> 0; return h.toString(36); })();
PL_ASSETS["/_pl/r4-search.js"] = ["text/javascript; charset=utf-8", PL_R4Q_JS];
// The loader: fetches the script the first time the search button (or the open search) is touched, focused or clicked.
const PL_R4Q_TAG = '<script id="plr4s">(function(){if(window.__plr4sL)return;window.__plr4sL=1;var d=document,ev=["pointerdown","focusin","click"],on=0;' +
  'function go(e){var t=e.target;if(on||!t||!t.closest||!t.closest(".hx-srch,#hx-search"))return;on=1;ev.forEach(function(n){d.removeEventListener(n,go,true)});' +
  'var s=d.createElement("script");s.src="/_pl/r4-search.js?v=' + PL_R4Q_V + '";(d.head||d.documentElement).appendChild(s)}' +
  "ev.forEach(function(n){d.addEventListener(n,go,true)})})();</script>";

PL_PARTS.push(function plR4QRun(path, html) {
  try {
    if (typeof html !== "string" || html.indexOf('id="plr4s"') >= 0) return html; // already done
    if (html.indexOf('id="hx-search"') < 0) return html; // no header search on this page
    const b = html.lastIndexOf("</body>");
    if (b < 0) return html;
    let out = html.slice(0, b) + PL_R4Q_TAG + html.slice(b);
    // bundler pages: the same loader at the end of the page copy inside the JSON template
    const open = '<script type="__bundler/template">';
    const t0 = out.indexOf(open), t1 = t0 < 0 ? -1 : out.indexOf("</script>", t0);
    if (t1 > t0) {
      const tb = out.lastIndexOf("<\\u002Fbody>", t1);
      if (tb > t0 && out.slice(t0, t1).indexOf('id=\\"plr4s\\"') < 0) out = out.slice(0, tb) + JSON.stringify(PL_R4Q_TAG).slice(1, -1).split("</").join("<\\u002F") + out.slice(tb);
    }
    return out;
  } catch (e) { return html; }
});
