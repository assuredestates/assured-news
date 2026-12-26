(function () {
  var D = document, W = window, f = D.getElementById("vf");
  if (!f || f.__vf) return;
  f.__vf = 1;
  var SK = "0x4AAAAAAGbGdV-0Ls9gjPTq", KEY = "aeVf1", step = 1, N = 4, A = { hits: [] }, ans = {}, busy = 0, box = f.querySelector(".vf-ts"), tok = "";
  function $(id) { return D.getElementById(id); }
  function el(n) { return f.elements[n]; }
  function v(n) { var e = el(n); return e ? String(e.value || "").trim() : ""; }
  function track(n) { try { if (W.umami && W.umami.track) W.umami.track(n); } catch (e) {} }
  function err(t) { f.querySelector(".vf-err").textContent = t || ""; }
  var PC = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
  function fmtPc(x) { x = String(x || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); return x.length > 4 ? x.slice(0, -3) + " " + x.slice(-3) : x; }

  // ---- days for the "best day" list: the next 12 days we work (Monday to Saturday, not bank holidays) ----
  (function () {
    var sel = el("day"), M = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"], Nd = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    var H = { "2026-12-28": 1, "2027-01-01": 1, "2027-03-26": 1, "2027-03-29": 1, "2027-05-03": 1, "2027-05-31": 1, "2027-08-30": 1, "2027-12-27": 1, "2027-12-28": 1 }, d = new Date(), n = 0;
    d.setDate(d.getDate() + 1);
    while (n < 12) {
      var k = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
      if (d.getDay() !== 0 && !H[k]) { var o = D.createElement("option"); o.value = o.textContent = Nd[d.getDay()] + " " + d.getDate() + " " + M[d.getMonth()]; sel.appendChild(o); n++; }
      d.setDate(d.getDate() + 1);
    }
  })();

  // ---- tap-to-choose buttons ----
  function setQ(q, val, on) {
    var g = f.querySelector('.vf-q[data-q="' + q + '"]'); if (!g) return;
    var multi = g.getAttribute("data-multi");
    if (multi) {
      var cur = ans[q] || [];
      if (on && cur.indexOf(val) < 0) cur.push(val);
      if (!on) cur = cur.filter(function (x) { return x !== val; });
      ans[q] = cur;
    } else ans[q] = val;
    var bs = g.querySelectorAll("button[data-v]");
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i], sel = multi ? (ans[q] || []).indexOf(b.getAttribute("data-v")) > -1 : b.getAttribute("data-v") === ans[q];
      b.setAttribute(multi ? "aria-pressed" : "aria-checked", sel ? "true" : "false");
      if (!multi) b.tabIndex = sel || (!ans[q] && i === 0) ? 0 : -1;
    }
    g.classList.remove("vf-bad");
    if (q === "method") { f.classList.toggle("vf-m-video", val === "video"); f.classList.toggle("vf-m-visit", val === "visit"); }
  }
  f.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".vf-q button[data-v]"); if (!b) return;
    var g = b.closest(".vf-q"), q = g.getAttribute("data-q"), val = b.getAttribute("data-v");
    if (g.getAttribute("data-multi")) setQ(q, val, b.getAttribute("aria-pressed") !== "true"); else setQ(q, val);
    if (!f.querySelector(".vf-bad")) err("");
    save();
  });
  // arrow keys move between the choices of a single-choice group
  f.addEventListener("keydown", function (e) {
    var b = e.target.closest && e.target.closest('.vf-q button[role="radio"]'); if (!b) return;
    var k = e.key; if (k !== "ArrowRight" && k !== "ArrowDown" && k !== "ArrowLeft" && k !== "ArrowUp") return;
    var bs = [].slice.call(b.parentNode.querySelectorAll('button[role="radio"]')), i = bs.indexOf(b);
    i = (i + (k === "ArrowRight" || k === "ArrowDown" ? 1 : -1) + bs.length) % bs.length;
    e.preventDefault(); bs[i].focus(); bs[i].click();
  });

  // ---- address: postcode, then a list of every address there ----
  var list = $("vf-list"), msg = $("vf-lbmsg"), picked = $("vf-picked");
  function showPicked() {
    var a = ans.addr || "";
    picked.textContent = a ? a + ", " + fmtPc(v("postcode")) : "";
  }
  function typing(on) { f.classList.toggle("vf-typing", !!on); if (on) { ans.addr = ""; showPicked(); } }
  function find(auto) {
    var pc = v("postcode");
    if (!PC.test(pc)) { if (auto === true) return; el("postcode").classList.add("vf-bad"); err("Please enter the full postcode, for example ST4 4DT."); el("postcode").focus(); return; }
    el("postcode").value = fmtPc(pc); el("postcode").classList.remove("vf-bad"); err("");
    var btn = $("vf-find"); btn.disabled = true; btn.textContent = "Finding...";
    msg.textContent = "";
    var done = function (hits) {
      btn.disabled = false; btn.textContent = "Find address";
      A = { pc: fmtPc(pc), hits: hits || [] };
      while (list.options.length > 1) list.remove(1);
      if (!A.hits.length) {
        f.classList.remove("vf-haslist"); typing(true);
        msg.textContent = "We could not find a list of addresses for " + A.pc + ". Please type the address below.";
        try { el("address").focus(); } catch (e) {}
        return;
      }
      A.hits.forEach(function (h, i) { var o = D.createElement("option"); o.value = String(i); o.textContent = h.a; list.appendChild(o); });
      var o2 = D.createElement("option"); o2.value = "x"; o2.textContent = "My address is not in this list"; list.appendChild(o2);
      list.options[0].textContent = A.hits.length + (A.hits.length === 1 ? " address found: choose it" : " addresses found: choose yours");
      f.classList.add("vf-haslist"); typing(false);
      msg.textContent = "";
      track("Valuation form address list");
      if (auto !== true) { try { list.focus(); } catch (e) {} }
    };
    fetch("/ae-data/address/list?pc=" + encodeURIComponent(pc), { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : { hits: [] }; }).then(function (j) {
      var out = ((j && j.hits) || []).map(function (h) {
        var p = String(h.s || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
        if (p.length > 1 && /^[A-Z]{1,2}\d/i.test(p[p.length - 1])) p.pop();
        return { a: p.join(", "), s: h.s };
      }).filter(function (h) { return h.a; });
      done(out);
    }).catch(function () { done([]); });
  }
  $("vf-find").addEventListener("click", find);
  el("postcode").addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); find(); } });
  var autoT = 0;
  el("postcode").addEventListener("input", function () {
    if (A.pc && fmtPc(v("postcode")) !== A.pc) { f.classList.remove("vf-haslist"); ans.addr = ""; showPicked(); A = { hits: [] }; }
    // the address list comes up on its own once a full postcode is typed; "Find address" still works
    clearTimeout(autoT);
    if (PC.test(v("postcode")) && fmtPc(v("postcode")) !== A.pc) autoT = setTimeout(function () { if (PC.test(v("postcode")) && fmtPc(v("postcode")) !== A.pc) find(true); }, 450);
  });
  list.addEventListener("change", function () {
    var x = list.value;
    if (x === "x") { typing(true); try { el("address").focus(); } catch (e) {} return; }
    var h = A.hits[+x]; ans.addr = h ? h.a : ""; list.classList.remove("vf-bad"); showPicked(); save();
  });
  $("vf-typeit").addEventListener("click", function () { typing(true); try { (PC.test(v("postcode")) ? el("address") : el("postcode")).focus(); } catch (e) {} });

  // ---- moving between steps ----
  function bad(elm, t) { elm.classList.add("vf-bad"); elm.setAttribute("aria-invalid", "true"); return t; }
  function check(s) {
    var why = "", first = null;
    function no(elm, t) { if (!first) { first = elm; why = t; } bad(elm, t); }
    [].forEach.call(f.querySelectorAll(".vf-bad"), function (x) { x.classList.remove("vf-bad"); x.removeAttribute("aria-invalid"); });
    if (s === 1) {
      if (!PC.test(v("postcode"))) no(el("postcode"), "Please enter the full postcode, for example ST4 4DT.");
      else if (f.classList.contains("vf-typing")) { if (v("address").length < 3) no(el("address"), "Please type the house number or name, and the street."); }
      else if (!ans.addr) { if (f.classList.contains("vf-haslist")) no(list, "Please choose your address from the list, or pick \u201cMy address is not in this list\u201d."); else no($("vf-find"), "Press \u201cFind address\u201d, then choose your address."); }
    }
    var groups = f.querySelectorAll('.vf-step[data-step="' + s + '"] .vf-q[data-req]');
    for (var i = 0; i < groups.length; i++) { var q = groups[i].getAttribute("data-q"); if (!ans[q]) { var b0 = groups[i].querySelector("button"); groups[i].classList.add("vf-bad"); if (!first) { first = b0; why = "Please choose " + (q === "type" ? "the type of property" : q === "beds" ? "the number of bedrooms" : q === "why" ? "what the valuation is for" : "a video call or a home visit") + "."; } } }
    if (s === 4) {
      if (!v("name")) no(el("name"), "Please tell us your name.");
      var ph = v("phone").replace(/\D/g, "");
      if (ph.length < 10) no(el("phone"), "Please enter a full phone number, including the area code.");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("email"))) no(el("email"), "Please check your email address.");
    }
    if (first) { err(why); try { first.focus(); } catch (e) {} return false; }
    err(""); return true;
  }
  function go(s, noFocus) {
    step = Math.max(1, Math.min(N, s));
    [].forEach.call(f.querySelectorAll(".vf-step"), function (x) { x.hidden = +x.getAttribute("data-step") !== step; });
    f.querySelector(".vf-bar i").style.width = (step / N * 100) + "%";
    [].forEach.call(f.querySelectorAll(".vf-prog li"), function (x, i) { x.classList.toggle("on", i < step); });
    $("vf-count").textContent = "Step " + step + " of " + N + (step === 1 ? ". It takes about 2 minutes to fill in." : "");
    $("vf-back").hidden = step === 1;
    $("vf-next").textContent = step === N ? "Book my free valuation" : "Next";
    if (step === N) { summary(); ts(); }
    if (!noFocus) {
      var lg = f.querySelector('.vf-step[data-step="' + step + '"] legend');
      try { var r = f.getBoundingClientRect(); if (r.top < 70 || r.top > W.innerHeight * 0.6) f.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
      if (lg) { lg.tabIndex = -1; try { lg.focus({ preventScroll: true }); } catch (e) {} }
    }
    track("Valuation form step " + step);
    save();
  }
  $("vf-back").addEventListener("click", function () { err(""); go(step - 1); });
  function addrText() { return f.classList.contains("vf-typing") ? [v("address"), v("town")].filter(Boolean).join(", ") : ans.addr || ""; }
  function propText() {
    var p = [ans.type, ans.beds ? (ans.beds === "Studio" ? "studio" : ans.beds + " bedroom" + (ans.beds === "1" ? "" : "s")) : "", ans.baths ? ans.baths + " bathroom" + (ans.baths === "1" ? "" : "s") : "", ans.recs ? ans.recs + " living room" + (ans.recs === "1" ? "" : "s") : ""].filter(Boolean);
    return p.join(", ");
  }
  function summary() {
    var s = $("vf-sum"), a = addrText(), m = ans.method === "visit" ? "Home visit" : "Video call";
    var when = [v("day") || "any day", v("time").toLowerCase()].join(", ");
    s.innerHTML = "<b>Your free valuation</b>";
    var p1 = D.createElement("div"); p1.textContent = a + ", " + fmtPc(v("postcode")); s.appendChild(p1);
    var p2 = D.createElement("div"); p2.textContent = propText(); if (p2.textContent) s.appendChild(p2);
    var p3 = D.createElement("div"); p3.textContent = m + ": " + when + (ans.method === "video" ? ", by " + v("app") : ""); s.appendChild(p3);
    var ch = D.createElement("button"); ch.type = "button"; ch.textContent = "Change"; ch.addEventListener("click", function () { go(1); }); p1.appendChild(ch);
  }

  // ---- security check (Cloudflare Turnstile), same set-up as the site's other forms ----
  function ts() {
    if (box.__w != null || box.__q) return; box.__q = 1;
    function g() { try { box.__w = W.turnstile.render(box, { sitekey: SK, size: "flexible", appearance: "interaction-only", callback: function (t) { tok = t; }, "expired-callback": function () { tok = ""; }, "error-callback": function () { tok = ""; } }); } catch (e) {} }
    if (W.turnstile && W.turnstile.render) return g();
    (W.__aeLbQ = W.__aeLbQ || []).push(g);
    if (W.__aeLbTsJs) return; W.__aeLbTsJs = 1;
    W.__aeLbTs = function () { var a = W.__aeLbQ || []; W.__aeLbQ = []; a.forEach(function (x) { try { x(); } catch (e) {} }); };
    var s = D.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__aeLbTs"; s.async = true; D.head.appendChild(s);
  }

  f.addEventListener("input", function (e) { if (e.target.classList) { e.target.classList.remove("vf-bad"); e.target.removeAttribute("aria-invalid"); if (!f.querySelector(".vf-bad")) err(""); } });
  f.addEventListener("change", save);
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) return;
    if (!check(step)) return;
    if (step < N) { go(step + 1); return; }
    send();
  });

  function notes() {
    var m = ans.method === "visit" ? "HOME VISIT" : "VIDEO CALL";
    var bits = [m + " valuation request.", "Best day: " + (v("day") || "Any day") + ". Best time: " + v("time") + "."];
    if (ans.method === "video") bits.push("Call by: " + v("app") + ".");
    bits.push("Property: " + (propText() || "not given") + ".");
    if (ans.cond) bits.push("Condition: " + ans.cond + ".");
    if (ans.extras && ans.extras.length) bits.push("Extras: " + ans.extras.join(", ") + ".");
    if (v("tenure")) bits.push("Tenure: " + v("tenure") + ".");
    if (v("occupied")) bits.push("Lives there: " + v("occupied") + ".");
    if (ans.why) bits.push("Reason: " + ans.why + ".");
    if (v("timescale")) bits.push("Selling: " + v("timescale") + ".");
    if (v("market")) bits.push("On the market now: " + v("market") + ".");
    if (ans.contact) bits.push("Contact by: " + ans.contact + ".");
    if (f.classList.contains("vf-typing")) bits.push("Address typed, not picked from the list.");
    var t = v("message").replace(/\s+/g, " ").slice(0, 400);
    if (t) bits.push("Message: " + t);
    bits.push("Sent from the valuation form on " + location.pathname);
    return bits.join(" ");
  }
  function send() {
    busy = 1; var b = $("vf-next"), lab = b.textContent; b.disabled = true; b.textContent = "Sending..."; ts();
    function fail(t) { busy = 0; b.disabled = false; b.textContent = lab; err(t); }
    var t0 = Date.now();
    (function wait() {
      var k = tok;
      if (!k && W.turnstile && box.__w != null) { try { k = W.turnstile.getResponse(box.__w); } catch (x) {} }
      if (!k) { if (Date.now() - t0 > 12000) return fail("Please complete the security check above the button, then press it again."); return setTimeout(wait, 150); }
      var fd = new FormData();
      fd.append("form", "seller");
      fd.append("name", v("name")); fd.append("phone", v("phone")); fd.append("email", v("email"));
      fd.append("address", addrText()); fd.append("postcode", fmtPc(v("postcode")));
      fd.append("notes", notes());
      fd.append("website", v("website")); fd.append("cf-turnstile-response", k); tok = "";
      fetch("/register/submit", { method: "POST", body: fd }).then(function (r) { return r.json(); }).then(function (j) {
        if (!j || !j.ok) throw new Error((j && j.error) || "error");
        track("Valuation request"); track("Valuation form sent");
        try { sessionStorage.removeItem(KEY); } catch (x) {}
        thanks();
      }).catch(function (er) {
        try { if (box.__w != null) W.turnstile.reset(box.__w); } catch (x) {}
        fail(String(er && er.message).indexOf("check") > -1 ? "Please complete the security check and try again." : "Sorry, that did not send. Please try again, or call us on 0121 815 0208.");
      });
    })();
  }
  function thanks() {
    var first = v("name").split(/\s+/)[0] || "", visit = ans.method === "visit";
    var d = D.createElement("div"); d.className = "vf-done"; d.setAttribute("role", "status"); d.tabIndex = -1;
    var h = D.createElement("h3"); h.textContent = "Thank you" + (first ? ", " + first : "") + ". Your valuation is booked in."; d.appendChild(h);
    var p = D.createElement("p"); p.textContent = "We have your details for " + addrText() + ". Here is what happens next:"; d.appendChild(p);
    var ol = D.createElement("ol");
    [(visit ? "We call or WhatsApp you within one working day to fix a time for the visit." : "We call or WhatsApp you within one working day to fix a time for the video call."),
     (visit ? "We look round, then compare your home with homes sold nearby." : "On the call you walk us round, and we talk you through the price as we go."),
     (visit ? "You get your written valuation 72 hours after the visit, with no obligation to sell with us." : "You get your written valuation within 72 hours, with no obligation to sell with us.")].forEach(function (t) { var li = D.createElement("li"); li.textContent = t; ol.appendChild(li); });
    d.appendChild(ol);
    var bt = D.createElement("div"); bt.className = "vf-btns";
    var wa = D.createElement("a"); wa.className = "vf-wa"; wa.href = "https://wa.me/441218150208?text=" + encodeURIComponent("Hello, I have just booked a free " + (visit ? "home visit" : "video call") + " valuation for " + addrText() + "."); wa.target = "_blank"; wa.rel = "noopener"; wa.textContent = "WhatsApp us"; bt.appendChild(wa);
    if (visit) { var c = D.createElement("a"); c.className = "vf-cal"; c.href = "/book-a-valuation"; c.textContent = "Or pick an exact time in our calendar"; bt.appendChild(c); }
    d.appendChild(bt);
    f.innerHTML = ""; f.appendChild(d); f.classList.add("vf-sent");
    try { f.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {}
    try { d.focus({ preventScroll: true }); } catch (e) {}
  }

  // ---- keep answers if the page is reloaded or the visitor goes back (this tab only) ----
  function save() {
    try {
      var o = { s: step, a: ans, A: A, t: f.classList.contains("vf-typing") ? 1 : 0, f: {} };
      ["postcode", "address", "town", "tenure", "occupied", "timescale", "market", "day", "time", "app", "name", "phone", "email", "message"].forEach(function (n) { o.f[n] = v(n); });
      sessionStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) {}
  }
  function load() {
    var o = null; try { o = JSON.parse(sessionStorage.getItem(KEY) || "null"); } catch (e) {}
    if (!o) {
      var pc = ""; try { pc = sessionStorage.getItem("aeLbPc") || sessionStorage.getItem("aePostcode") || ""; } catch (e) {}
      if (PC.test(pc)) el("postcode").value = fmtPc(pc);
      return;
    }
    for (var n in o.f) { var e = el(n); if (e && o.f[n]) { if (e.tagName === "SELECT") { for (var i = 0; i < e.options.length; i++) if (e.options[i].value === o.f[n] || e.options[i].text === o.f[n]) e.selectedIndex = i; } else e.value = o.f[n]; } }
    for (var q in o.a || {}) { if (q === "addr") continue; var x = o.a[q]; if (x && x.join) x.forEach(function (y) { setQ(q, y, true); }); else if (x) setQ(q, x); }
    if (o.t) typing(true);
    else if (o.A && o.A.hits && o.A.hits.length) {
      A = o.A; A.hits.forEach(function (h, i) { var op = D.createElement("option"); op.value = String(i); op.textContent = h.a; list.appendChild(op); if (o.a && h.a === o.a.addr) op.selected = true; });
      var o2 = D.createElement("option"); o2.value = "x"; o2.textContent = "My address is not in this list"; list.appendChild(o2);
      list.options[0].textContent = A.hits.length + " addresses found: choose yours";
      f.classList.add("vf-haslist"); ans.addr = (o.a && o.a.addr) || ""; showPicked();
    }
    if (o.s > 1) go(o.s, true);
  }
  load();
  if (!ans.method) setQ("method", "video");
  if (step === 1 && PC.test(v("postcode")) && !A.pc && !f.classList.contains("vf-typing")) find(true);

  // buttons elsewhere on the page that open the form: "Book a video call", "Book a home visit"
  function openWith(m) {
    if (m) { setQ("method", m); save(); }
    var s = $("video") || f;
    try { s.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (x) { s.scrollIntoView(); }
    setTimeout(function () { try { (step === 1 ? el("postcode") : f.querySelector('.vf-step:not([hidden]) legend')).focus({ preventScroll: true }); } catch (x) {} }, 500);
    try { history.replaceState(null, "", "#video"); } catch (x) {}
  }
  D.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-vc-go],[data-vf-m]"); if (!a || f.contains(a)) return;
    e.preventDefault(); openWith(a.getAttribute("data-vf-m") || "video");
  });
  var hm = /[?&]m=(video|visit)/.exec(location.search); if (hm) setQ("method", hm[1]);
})();
