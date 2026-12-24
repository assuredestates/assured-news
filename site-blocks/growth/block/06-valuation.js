// ---- Growth v1 (6): the instant valuation only uses sales within a quarter of a mile (thanby 20 Dec 2026: "Go 0.25
// miles for valuations max"). If there are too few it looks further back in time, never further away, and if there are
// still too few it gives no figure and offers a visit. Nearby sales, homes for sale nearby and the local market come
// from PropertyData (thanby's paid API plan); the key is the Worker secret PROPERTYDATA_KEY, never written in code.
// PropertyData's terms allow showing figures to visitors and keeping them for up to 60 days, not republishing them
// as a dataset, so nothing from it is saved outside Cloudflare's cache. Each lookup is only made after the visitor
// passes the same security check as the enquiry forms, so robots cannot use up the monthly allowance. ----
const GV_MILES = 0.25, GV_MIN = 3;
const GV_PD = "https://api.propertydata.co.uk/";
const GV_TYPES = { D: "detached_house", S: "semi-detached_house", T: "terraced_house", F: "flat" };
function gvMed(v) { const p = v.slice().sort((a, b) => a - b), n = p.length; return !n ? 0 : n % 2 ? p[(n - 1) / 2] : (p[n / 2 - 1] + p[n / 2]) / 2; }
function gvQ(v, f) { const p = v.slice().sort((a, b) => a - b), i = (p.length - 1) * f, lo = Math.floor(i), hi = Math.ceil(i); return p[lo] + (p[hi] - p[lo]) * (i - lo); }
function gvRnd(n) { const s = n < 100000 ? 1000 : n < 500000 ? 5000 : 10000; return Math.round(n / s) * s; }
function gvMonthsAgo(date, now) { const d = new Date(date + "T12:00:00Z"); return (now.getUTCFullYear() - d.getUTCFullYear()) * 12 + now.getUTCMonth() - d.getUTCMonth() + (now.getUTCDate() < d.getUTCDate() ? -1 : 0); }
// One PropertyData lookup, kept in Cloudflare's cache for `days` (never longer than their 60-day limit).
const GV_MEM = new Map();
async function gvPd(endpoint, params, days) {
  const key = GR_ENV && GR_ENV.PROPERTYDATA_KEY;
  if (!key) return null;
  const qs = new URLSearchParams(params).toString();
  const ck = new Request("https://assuredestates.co.uk/__gr/pd/" + endpoint + "?" + qs);
  // A short memory first: the emailed copy asks for the same lookups a moment after the page did.
  const mk = endpoint + "?" + qs, mh = GV_MEM.get(mk);
  if (mh && Date.now() - mh.at < 600000) return mh.j;
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  if (cache) { try { const hit = await cache.match(ck); if (hit) { const hj = await hit.json(); GV_MEM.set(mk, { at: Date.now(), j: hj }); return hj; } } catch (e) {} }
  let j = null;
  try {
    const r = await fetch(GV_PD + endpoint + "?" + qs, { headers: { "X-API-Key": key, accept: "application/json" } });
    j = await r.json();
  } catch (e) { return null; }
  if (!j || j.status !== "success") return null;
  if (GV_MEM.size > 150) GV_MEM.clear();
  GV_MEM.set(mk, { at: Date.now(), j });
  if (cache) { try { await cache.put(ck, new Response(JSON.stringify(j), { headers: { "content-type": "application/json", "cache-control": "public, max-age=" + Math.min(days, 59) * 86400 } })); } catch (e) {} }
  return j;
}
function gvAddr(a) { return String(a || "").replace(/,\s*[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\s*$/i, "").replace(/^(\d+[A-Za-z]?),\s*/, "$1 ").trim(); }
// The figure itself. sales: [{date:"yyyy-mm-dd", price, addr, dist (miles, or null when at the same postcode), beds}],
// already limited to the right type of home and to GV_MILES. idx: {year: factor} to bring older prices up to date.
function gvFigure(sales, beds, idx, now) {
  const all = sales.filter((s) => s.price >= 20000 && s.date).map((s) => Object.assign({ m: gvMonthsAgo(s.date, now) }, s));
  let months = 0, set = [];
  for (const w of [12, 24, 36]) { set = all.filter((s) => s.m < w); months = w; if (set.length >= 5) break; }
  if (set.length < GV_MIN) return null;
  const want = beds === "5+" ? 5 : parseInt(beds, 10) || 0;
  const same = want ? set.filter((s) => s.beds != null && (want === 5 ? s.beds >= 5 : s.beds === want)) : [];
  const use = same.length >= 4 ? same : set, adj = use.map((s) => s.price * (idx[+s.date.slice(0, 4)] || 1));
  const mid = gvMed(adj);
  let lo = mid * 0.9, hi = mid * 1.1;
  if (adj.length >= 5) { lo = Math.max(Math.min(gvQ(adj, 0.25), mid * 0.92), mid * 0.75); hi = Math.min(Math.max(gvQ(adj, 0.75), mid * 1.08), mid * 1.25); }
  return { lo: gvRnd(lo), hi: gvRnd(hi), mid: gvRnd(mid), n: use.length, months, beds: same.length >= 4,
    conf: use.length >= 10 ? "Plenty of nearby sales to go on" : use.length >= 5 ? "A fair number of nearby sales to go on" : "Only a few nearby sales, so a visit matters more",
    comps: use.slice().sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0)).slice(0, 6).map((s) => ({ addr: s.addr, date: s.date, price: s.price, dist: s.dist, beds: s.beds })) };
}
async function gvEstimate(pcRaw, type, beds, now) {
  const v = String(pcRaw || "").toUpperCase().replace(/[^A-Z0-9]/g, ""), m = ENG_PC_RE.exec(v);
  if (!m || !GV_TYPES[type]) return { error: "postcode" };
  if (!ENG_NAMES[m[1]]) return { error: "area" };
  const pc = m[1] + " " + m[2], sector = m[1] + " " + m[2][0], out = { ok: true, pc, miles: GV_MILES, src: "", est: null, asking: null, market: null };
  // How prices in the postcode district have moved, year by year, from our own Land Registry figures.
  let lr = null; const idx = {};
  try { lr = await engLookup(pc, engLoad); } catch (e) {}
  if (lr && !lr.error && lr.years && lr.years.length) { const last = lr.years[lr.years.length - 1]; for (const y of lr.years) idx[y[0]] = y[2] >= 30 && last[2] >= 30 && y[1] ? last[1] / y[1] : 1; }
  const want = beds === "5+" ? 5 : parseInt(beds, 10) || 0;
  const [sold, prices, demand] = await Promise.all([
    gvPd("sold-prices", { postcode: pc, type: GV_TYPES[type], max_age: 36, points: 100 }, 30),
    want && want < 5 ? gvPd("prices", { postcode: pc, type: GV_TYPES[type], bedrooms: want }, 7) : null,
    gvPd("demand", { postcode: sector }, 30),
  ]);
  if (sold && sold.data && Array.isArray(sold.data.raw_data)) {
    out.src = "pd";
    const near = sold.data.raw_data.filter((r) => parseFloat(r.distance) <= GV_MILES).map((r) => ({ date: r.date, price: +r.price, addr: gvAddr(r.address), dist: parseFloat(r.distance), beds: r.bedrooms == null ? null : +r.bedrooms }));
    out.est = gvFigure(near, beds, idx, now);
  } else if (lr && !lr.error) {
    // PropertyData could not be reached: fall back to Land Registry sales at this exact postcode, which is always
    // inside the quarter-mile limit.
    out.src = "lr";
    const want2 = { D: "Detached", S: "Semi-detached", T: "Terraced", F: "Flat" }[type];
    out.est = gvFigure((lr.exact || []).filter((r) => r.type === want2).map((r) => ({ date: r.date, price: r.price, addr: r.addr, dist: null, beds: null })), "", idx, now);
  }
  if (prices && prices.data && Array.isArray(prices.data.raw_data)) {
    const near = prices.data.raw_data.filter((r) => parseFloat(r.distance) <= GV_MILES && +r.price > 0).map((r) => +r.price);
    if (near.length >= 2) out.asking = { n: near.length, lo: Math.min(...near), hi: Math.max(...near), mid: gvRnd(gvMed(near)), beds: want };
  }
  if (demand && demand.total_for_sale != null) out.market = { area: sector, forSale: +demand.total_for_sale, sstc: +demand.total_sstc || 0, perMonth: +demand.average_sales_per_month || 0, rating: String(demand.demand_rating || "") };
  return out;
}
async function gvRoute(request, url) {
  const reply = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
  try {
    const tok = request.headers.get("x-ts") || "";
    if (!tok || typeof RG_TS_SECRET !== "string") return reply({ error: "check" }, 400);
    const tv = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST",
      body: new URLSearchParams({ secret: RG_TS_SECRET, response: tok, remoteip: request.headers.get("CF-Connecting-IP") || "" }) });
    const tj = await tv.json();
    if (!tj.success) return reply({ error: "check" }, 400);
    const o = await gvEstimate(url.searchParams.get("postcode"), url.searchParams.get("type"), url.searchParams.get("beds"), new Date());
    // A ticket for one emailed copy of this estimate (08-email.js). Only handed out after the security check above.
    if (o.ok && o.est) { try { o.tk = await geTicket(o.pc, url.searchParams.get("type"), url.searchParams.get("beds"), Date.now()); } catch (e) {} }
    return reply(o, o.error ? 400 : 200);
  } catch (e) { return reply({ error: "server" }, 500); }
}

const GV_CSS = `<style id="gv-css">
.iv-list li span small{display:block;font-size:13px;color:#5B5E66}
.iv-facts{display:grid;gap:10px;margin:0 0 16px}
.iv-fact{background:#F3EFE6;border-radius:10px;padding:12px 14px;font-size:15px;line-height:1.5;color:#12213F}
.iv-fact b{display:block;font-size:13px;letter-spacing:.02em;color:#5B5E66;font-weight:700;margin-bottom:2px}
.iv-follow{display:flex;gap:10px;align-items:flex-start;margin:4px 0 16px;font-size:15px;line-height:1.45;color:#22262B;cursor:pointer}
.iv-follow input{flex:0 0 auto;width:22px;height:22px;margin:0;accent-color:#12213F}
</style>`;
// Runs in the visitor's browser, in place of the page's first script (it sets the same flag, so that one stands down).
function GV_SCRIPT() {
  if (window.__aeIv) return; window.__aeIv = 1;
  var W = window, D = document, $ = function (i) { return D.getElementById(i); }, box = $("iv"); if (!box) return;
  var SK = box.getAttribute("data-sk"), st = { type: "", beds: "", pc: "", res: null, key: "", tok: "", w: null }, TW = { D: "Detached", S: "Semi-detached", T: "Terraced", F: "Flat" }, TL = { D: "detached", S: "semi-detached", T: "terraced", F: "flat" };
  function track(n) { try { if (W.umami) W.umami.track(n, { page: location.pathname }); } catch (e) {} }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function gbp(n) { return "\u00a3" + Math.round(n).toLocaleString("en-GB"); }
  function say(id, t) { var m = $(id); m.textContent = t || ""; m.hidden = !t; }
  function step(n) {
    $("iv-step").textContent = n === 1 ? "Step 1 of 2: your home" : n === 2 ? "Step 2 of 2: your details" : "Your instant estimate"; $("iv-bar").style.width = (n === 1 ? 50 : n === 2 ? 85 : 100) + "%";
    $("iv-1").hidden = n !== 1; $("iv-2").hidden = n !== 2; $("iv-3").hidden = n !== 3;
    var y = box.getBoundingClientRect().top + (W.pageYOffset || 0) - 96; if (box.getBoundingClientRect().top < 80) W.scrollTo(0, Math.max(0, y));
  }
  function opts(id, key) {
    var g = $(id);
    g.addEventListener("click", function (e) {
      var b = e.target.closest ? e.target.closest("button") : null; if (!b) return; st[key] = b.getAttribute("data-v"); g.classList.remove("lb-bad");
      var bs = g.querySelectorAll("button"); for (var i = 0; i !== bs.length; i++) bs[i].setAttribute("aria-pressed", bs[i] === b ? "true" : "false");
    });
  }
  opts("iv-type", "type"); opts("iv-beds", "beds");
  function whenTs(g) {
    if (W.turnstile && W.turnstile.render) return g();
    (W.__aeLbQ = W.__aeLbQ || []).push(g); if (W.__aeLbTsJs) return; W.__aeLbTsJs = 1;
    W.__aeLbTs = function () { var a = W.__aeLbQ || []; W.__aeLbQ = []; a.forEach(function (x) { try { x(); } catch (e) {} }); };
    var s = D.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__aeLbTs"; s.async = true; D.head.appendChild(s);
  }
  function ts() {
    whenTs(function () {
      if (st.w != null) return;
      try { st.w = W.turnstile.render($("iv-ts"), { sitekey: SK, size: "flexible", appearance: "interaction-only", callback: function (t) { st.tok = t; }, "expired-callback": function () { st.tok = ""; try { W.turnstile.reset(st.w); } catch (e) {} }, "error-callback": function () { st.tok = ""; } }); } catch (e) {}
    });
  }
  // A fresh pass of the security check. Each pass can be used once, so it is cleared as it is handed over.
  function tok(ms, cb) {
    var t0 = Date.now();
    (function c() {
      var t = st.tok; if (!t && W.turnstile && st.w != null) { try { t = W.turnstile.getResponse(st.w); } catch (e) {} }
      if (t) { st.tok = ""; return cb(t); }
      if (Date.now() - t0 > ms) return cb("");
      setTimeout(c, 300);
    })();
  }
  function again() { st.tok = ""; try { if (st.w != null) W.turnstile.reset(st.w); } catch (e) {} }
  $("iv-1").addEventListener("submit", function (e) {
    e.preventDefault(); var pc = $("iv-pc").value.trim().toUpperCase(), bad = null;
    if (!/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/.test(pc)) { $("iv-pc").classList.add("lb-bad"); bad = "Please enter the full postcode of the property, for example ST4 5AB."; } else $("iv-pc").classList.remove("lb-bad");
    if (!st.type) { $("iv-type").classList.add("lb-bad"); bad = bad || "Please choose the type of home."; }
    if (!st.beds) { $("iv-beds").classList.add("lb-bad"); bad = bad || "Please choose the number of bedrooms."; }
    if (bad) { say("iv-m1", bad); return; } say("iv-m1", "");
    var b = this.querySelector(".iv-go"); b.disabled = true; b.textContent = "Checking your postcode...";
    fetch("/price-guide/data?postcode=" + encodeURIComponent(pc)).then(function (r) { return r.json(); }).then(function (d) {
      b.disabled = false; b.textContent = "Next";
      if (d.error === "area") { say("iv-m1", "That postcode is outside the areas we cover (Staffordshire and the Midlands). Call us on 0121 815 0208 and we will point you in the right direction."); return; }
      if (d.error) { say("iv-m1", d.error === "postcode" ? "Please check the postcode." : "Sorry, the sold prices are not loading just now. Please try again in a minute."); return; }
      st.pc = pc; track("Instant estimate started");
      $("iv-teaser").innerHTML = "We work your estimate out from <b>" + TL[st.type] + " homes sold within a quarter of a mile</b> of " + esc(pc) + ", and nothing further away.";
      $("iv-send").textContent = "Show my estimate"; step(2); try { history.pushState({ aeIv: 2 }, ""); } catch (x) {} ts(); setTimeout(function () { try { $("iv-name").focus({ preventScroll: true }); } catch (x) {} }, 50);
    }).catch(function () { b.disabled = false; b.textContent = "Next"; say("iv-m1", "Sorry, the sold prices are not loading just now. Please try again in a minute."); });
  });
  $("iv-back").addEventListener("click", function () { if (history.state && history.state.aeIv === 2) history.back(); else step(1); });
  W.addEventListener("popstate", function () { if (!$("iv-2").hidden) step(1); });
  ["iv-name", "iv-phone", "iv-email", "iv-addr", "iv-when", "iv-pc"].forEach(function (i) { $(i).addEventListener("input", function () { this.classList.remove("lb-bad"); }); $(i).addEventListener("change", function () { this.classList.remove("lb-bad"); }); });
  function when(m) { return m === 12 ? "the last 12 months" : m === 24 ? "the last two years" : "the last three years"; }
  function estText() {
    var r = st.res, e = r && r.est;
    return e ? "estimate " + gbp(e.lo) + " to " + gbp(e.hi) + ", typical about " + gbp(e.mid) + " (" + e.n + " " + TL[st.type] + " sales within a quarter of a mile in " + when(e.months) + ")" : "not enough sales within a quarter of a mile for an instant figure";
  }
  // The figure, asked for once per property. A failure is not shown as an error: the enquiry still goes through and
  // we value by hand.
  function figure(cb) {
    var key = st.pc + "|" + st.type + "|" + st.beds; if (st.res && st.key === key) return cb();
    tok(10000, function (t) {
      if (!t) return cb("check");
      fetch("/instant-valuation/estimate?postcode=" + encodeURIComponent(st.pc) + "&type=" + st.type + "&beds=" + encodeURIComponent(st.beds), { headers: { "x-ts": t } })
        .then(function (r) { return r.json(); }).then(function (j) { st.res = j && j.ok ? j : { est: null }; st.key = key; again(); cb(); })
        .catch(function () { st.res = { est: null }; st.key = key; again(); cb(); });
    });
  }
  function post(notes, cb, fail) {
    tok(12000, function (t) {
      if (!t) return fail("Please complete the security check above the button, then press it again.");
      var f = $("iv-2"), fd = new FormData(); fd.append("form", "seller");
      ["name", "phone", "email"].forEach(function (n) { fd.append(n, f.elements[n].value.trim()); }); fd.append("address", f.elements.address.value.trim()); fd.append("postcode", st.pc); fd.append("type", TW[st.type]); fd.append("beds", st.beds);
      fd.append("timescale", f.elements.timescale.value); fd.append("notes", notes); fd.append("website", f.elements.website.value); fd.append("cf-turnstile-response", t);
      fetch("/register/submit", { method: "POST", body: fd }).then(function (r) { return r.json(); }).then(function (j) { again(); if (!j || !j.ok) throw new Error((j && j.error) || "error"); cb(); })
        .catch(function (err) { again(); fail(String(err && err.message).indexOf("check") > -1 ? "Please complete the security check and try again." : "Sorry, that did not send. Please try again, or call us on 0121 815 0208."); });
    });
  }
  $("iv-2").addEventListener("submit", function (e) {
    e.preventDefault(); var first = null, why = "";
    ["iv-addr", "iv-name", "iv-phone", "iv-email", "iv-when"].forEach(function (id) {
      var el = $(id), v = el.value.trim(), bad = !v;
      if (!bad && id === "iv-email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { bad = true; why = why || "Please check your email address."; }
      if (!bad && id === "iv-phone" && v.replace(/\D/g, "").length < 10) { bad = true; why = why || "Please check your phone number."; }
      el.classList.toggle("lb-bad", bad); if (bad && !first) first = el;
    });
    if (first) { say("iv-m2", why || "Please fill in the boxes marked in red."); first.focus(); return; } say("iv-m2", "");
    var b = $("iv-send"), lab = b.textContent; b.disabled = true; b.textContent = "Working it out...";
    function stop(t) { b.disabled = false; b.textContent = lab; say("iv-m2", t); }
    ts();
    figure(function (err) {
      if (err) return stop("Please complete the security check above the button, then press it again.");
      var has = !!(st.res && st.res.est);
      post((has ? "Instant online valuation: " : "Instant online valuation (asked for a valuation visit): ") + estText() + " | Sent from the instant valuation page", function () { b.disabled = false; b.textContent = lab; track(has ? "Instant estimate sent" : "Valuation visit booked"); show(); }, stop);
    });
  });
  function show() {
    var r = st.res || {}, e = r.est, f = $("iv-2"), first = (f.elements.name.value.trim().split(/\s+/)[0] || ""), h = "";
    var acts = '<div class="iv-acts"><a class="iv-wabtn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a><a class="iv-call" href="tel:+441218150208">Call 0121 815 0208</a></div>';
    if (e) {
      h += '<div class="iv-res"><p class="iv-k">Your instant estimate' + (first ? ", " + esc(first) : "") + '</p><p class="iv-big">' + gbp(e.lo) + " to " + gbp(e.hi) + '</p><p class="iv-mid">Typical for similar homes nearby: about ' + gbp(e.mid) + "</p>"
        + '<p class="iv-basis">For a ' + esc(st.beds) + " bedroom " + TL[st.type] + " home at " + esc(st.pc) + ". The middle price of " + e.n + " " + (e.beds ? esc(st.beds) + " bedroom " : "") + TL[st.type] + " homes sold within a quarter of a mile in " + when(e.months) + ", with the range most of them sold within. It cannot see inside your home, so size, condition and the exact street can move it either way.</p><span class=\"iv-chip\">" + esc(e.conf) + "</span></div>";
      if (e.comps && e.comps.length) {
        h += "<h3>Recent " + TL[st.type] + " sales within a quarter of a mile</h3><ul class=\"iv-list\">" + e.comps.map(function (c) {
          var dt = new Date(c.date + "T12:00:00"), bits = [dt.toLocaleDateString("en-GB", { month: "short", year: "numeric" })];
          if (c.beds) bits.push(c.beds + " bed"); bits.push(c.dist == null ? "same postcode" : c.dist < 0.01 ? "same street" : c.dist.toFixed(2) + " miles away");
          return "<li><span>" + esc(c.addr) + "<small>" + esc(bits.join(" \u00b7 ")) + "</small></span><b>" + gbp(c.price) + "</b></li>";
        }).join("") + "</ul>";
      }
      var facts = "";
      if (r.asking) facts += '<div class="iv-fact"><b>For sale near you now</b>' + r.asking.n + " " + TL[st.type] + " homes with " + r.asking.beds + (r.asking.beds === 1 ? " bedroom" : " bedrooms") + " are for sale within a quarter of a mile, asking " + gbp(r.asking.lo) + (r.asking.hi > r.asking.lo ? " to " + gbp(r.asking.hi) + (r.asking.n > 2 ? ", typically about " + gbp(r.asking.mid) : "") : "") + ". Asking prices are usually higher than the price finally agreed.</div>";
      if (r.market && r.market.forSale) facts += '<div class="iv-fact"><b>The market in ' + esc(r.market.area) + "</b>" + r.market.forSale + " homes for sale" + (r.market.sstc ? ", " + r.market.sstc + " of them already sold subject to contract" : "") + (r.market.perMonth ? ". About " + r.market.perMonth + " sales a month" : "") + "." + (r.market.rating ? " Right now it is a " + esc(r.market.rating.toLowerCase()) + "." : "") + "</div>";
      if (facts) h += '<div class="iv-facts">' + facts + "</div>";
      h += '<div class="iv-book" id="iv-book"><h4>Turn this into a figure you can rely on</h4><p>Book a free valuation visit. We look round, compare your home with the sales near it and send a written valuation within 72 hours of the visit. No obligation.</p><button class="iv-go" type="button" id="iv-visit">Book my free valuation visit</button><p class="iv-msg" id="iv-m3" role="alert" hidden></p>' + acts + "</div>";
    } else {
      h += '<div class="iv-ok"><b>Thank you' + (first ? ", " + esc(first) : "") + ".</b> There are not enough recent sales of " + TL[st.type] + " homes within a quarter of a mile of " + esc(st.pc) + " for a fair instant figure, and we do not stretch further away to make one up. We will work your valuation out by hand and call you within one working day. We are open Monday to Saturday, 8am to 6pm.</div>" + acts;
    }
    h += '<p class="iv-small">' + (r.src === "pd" ? "Sold prices from HM Land Registry and market figures from online property listings. " : "") + "Contains HM Land Registry data \u00a9 Crown copyright and database right 2026. This data is licensed under the Open Government Licence v3.0.</p>";
    $("iv-3").innerHTML = h; step(3);
    // A copy by email, once, to the address just given. Silent if it cannot be sent: the estimate is on the page.
    if (e && r.tk && !st.mailed) {
      st.mailed = 1; var em = f.elements.email.value.trim();
      fetch("/instant-valuation/email", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ tk: r.tk, postcode: st.pc, type: st.type, beds: st.beds, email: em, follow: !!(f.elements.follow && f.elements.follow.checked) }) })
        .then(function (x) { return x.json(); }).then(function (j) { var res = D.querySelector("#iv-3 .iv-res"); if (j && j.ok && res) { var n = D.createElement("p"); n.className = "iv-small"; n.id = "iv-mailed"; n.textContent = "We have emailed a copy of this estimate to " + em + "." + (j.follow ? " As you asked, we will email you once more in about a week." : ""); res.appendChild(n); track("Instant estimate emailed"); } })
        .catch(function () {});
    }
    var v = $("iv-visit");
    if (v) v.addEventListener("click", function () {
      var b = this; b.disabled = true; b.textContent = "Booking...";
      post("Asked for a free valuation visit after the instant online valuation: " + estText() + " | Sent from the instant valuation page", function () { track("Valuation visit booked"); $("iv-book").innerHTML = '<div class="iv-ok"><b>Booked.</b> We will call you within one working day to arrange a time to visit. We are open Monday to Saturday, 8am to 6pm.</div>' + acts; },
        function (t) { b.disabled = false; b.textContent = "Book my free valuation visit"; var m = $("iv-m3"); m.textContent = t; m.hidden = false; });
    });
  }
}
// The instant valuation page as the earlier block builds it, with the new script put in front of the old one.
function gvPage(h) {
  const OLD = "<script>(function(){if(window.__aeIv)return;window.__aeIv=1;";
  if (grCount(h, OLD) !== 1 || h.includes('id="gv-css"')) return null;
  const at = h.indexOf(OLD);
  h = h.slice(0, at) + "<script>(" + GV_SCRIPT.toString() + ")();</script>" + h.slice(at);
  const swap = (a, b) => { if (grCount(h, a) === 1) h = h.replace(a, () => b); };
  swap("<p>We take the homes of your type that sold near your postcode over the last 12 months, from HM Land Registry records, and show the middle price with the range most of the similar homes nearby sold within. Older sales are adjusted for how prices in the area have moved since.</p>",
    "<p>We take the homes of your type that sold within a quarter of a mile of your postcode in the last 12 months, and show the middle price with the range most of them sold within. If there are too few, we look further back in time, up to three years, and never further away. Older sales are adjusted for how prices in the area have moved since. If there are still too few, we do not give an instant figure and value your home by hand instead.</p>");
  swap("<span>From HM Land Registry sold prices</span>", "<span>From sales within a quarter of a mile</span>");
  // The tick box for the one follow-up email (never ticked for the visitor).
  const TS = '<input class="lb-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="lb-ts" id="iv-ts"></div>';
  swap(TS, '<label class="iv-follow" for="iv-follow"><input type="checkbox" id="iv-follow" name="follow" value="1"><span>Email me once more in about a week with my next steps. One email only, and I can unsubscribe.</span></label>' + TS);
  return grHead(h, GV_CSS, "gv-css");
}
