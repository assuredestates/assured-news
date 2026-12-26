(function () {
  // "Choose your address" list for the site's shorter forms: once a full postcode is in the form, a list of every
  // address at that postcode appears above the address box; choosing one fills the box. Typing still works.
  var D = document, W = window;
  if (W.__vfPick) return; W.__vfPick = 1;
  var PC = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i, cache = {};
  function fmt(x) { x = String(x || "").toUpperCase().replace(/[^A-Z0-9]/g, ""); return x.length > 4 ? x.slice(0, -3) + " " + x.slice(-3) : x; }
  function css() {
    if (D.getElementById("vf-pick-css")) return;
    var s = D.createElement("style"); s.id = "vf-pick-css";
    s.textContent = ".vf-pick{display:block;margin:0 0 12px;font-weight:700;font-size:14.5px}.vf-pick select{display:block;box-sizing:border-box;width:100%;margin:6px 0 0;font:inherit;font-weight:400;font-size:16px;padding:12px 38px 12px 12px;min-height:48px;border:1px solid #F47B20;border-radius:6px;background:#FFF9F3;color:#23262B}.vf-pick select:focus{outline:3px solid #F47B20;outline-offset:1px}.vf-2m{display:flex;align-items:center;gap:8px;margin:0 0 12px;font-size:14.5px;font-weight:700;color:#B4500B}.vf-2m:before{content:\"\";flex:none;width:16px;height:16px;border:2px solid #F47B20;border-radius:50%;box-sizing:border-box;background:linear-gradient(#F47B20,#F47B20) 50% 25%/2px 5px no-repeat,linear-gradient(#F47B20,#F47B20) 62% 50%/4px 2px no-repeat}";
    D.head.appendChild(s);
  }
  function get(pc) {
    var k = fmt(pc);
    if (!cache[k]) cache[k] = fetch("/ae-data/address/list?pc=" + encodeURIComponent(k), { credentials: "same-origin" }).then(function (r) { return r.ok ? r.json() : { hits: [] }; }).then(function (j) {
      return ((j && j.hits) || []).map(function (h) {
        var p = String(h.s || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
        if (p.length > 1 && /^[A-Z]{1,2}\d/i.test(p[p.length - 1])) p.pop();
        return p.join(", ");
      }).filter(Boolean);
    }).catch(function () { delete cache[k]; return []; });
    return cache[k];
  }
  function holder(inp) { var l = inp.closest("label"); if (l && l.contains(inp)) return l; return inp.closest(".iv-f,.gf-f,div") || inp; }
  function attach(inp, pc) {
    if (!inp || !PC.test(pc || "")) return;
    var k = fmt(pc);
    if (inp.__vfPc === k) return; inp.__vfPc = k;
    get(k).then(function (hits) {
      if (inp.__vfPc !== k) return;
      var h = holder(inp), old = h.parentNode && h.parentNode.querySelector(":scope > .vf-pick");
      if (old) old.remove();
      if (!hits.length) return;
      css();
      var wrap = D.createElement("label"); wrap.className = "vf-pick";
      wrap.appendChild(D.createTextNode("Choose your address"));
      var sel = D.createElement("select");
      var o0 = D.createElement("option"); o0.value = ""; o0.textContent = hits.length + (hits.length === 1 ? " address" : " addresses") + " at " + k + ": choose yours"; sel.appendChild(o0);
      hits.forEach(function (a) { var o = D.createElement("option"); o.value = a; o.textContent = a; sel.appendChild(o); });
      var ox = D.createElement("option"); ox.value = "x"; ox.textContent = "Not in the list: I will type it"; sel.appendChild(ox);
      sel.addEventListener("change", function () {
        if (sel.value === "x") { inp.value = ""; try { inp.focus(); } catch (e) {} return; }
        if (sel.value) { inp.value = sel.value; inp.setAttribute("data-vf-picked", "1"); try { inp.classList.remove("gf-bad", "iv-bad", "vc-bad", "lb-bad"); inp.removeAttribute("aria-invalid"); } catch (e) {} }
      });
      wrap.appendChild(sel);
      h.parentNode.insertBefore(wrap, h);
      try { if (W.umami && W.umami.track) W.umami.track("Address list shown"); } catch (e) {}
    });
  }
  function scan(form) {
    if (!form || form.id === "vf" || !form.querySelector) return;
    var a = form.querySelector('input[name="address"]'), p = form.querySelector('input[name="postcode"]');
    if (a && p && a.type !== "hidden") attach(a, p.value);
  }
  var tmr = 0;
  D.addEventListener("input", function (e) {
    var t = e.target; if (!t || t.name !== "postcode" || !t.form) return;
    clearTimeout(tmr); tmr = setTimeout(function () { scan(t.form); }, 350);
  }, true);
  D.addEventListener("change", function (e) { var t = e.target; if (t && t.name === "postcode" && t.form) scan(t.form); }, true);
  // "It takes about 2 minutes to fill in" on every free valuation box (the owner asked, 26 Dec 2026)
  function tag() {
    var fs = D.querySelectorAll("form");
    for (var i = 0; i < fs.length; i++) {
      var f = fs[i];
      if (f.id === "vf" || f.__vf2m || f.querySelector(".vf-2m")) continue;
      var isVal = f.id === "iv-1" || (f.querySelector('input[name="address"]') && f.querySelector('input[name="postcode"]') && /valuation|appraisal/i.test(f.textContent || ""));
      if (!isVal) continue;
      f.__vf2m = 1; css();
      var p = D.createElement("p"); p.className = "vf-2m"; p.textContent = "It takes about 2 minutes to fill in.";
      var h = f.querySelector("h2,h3,.iv-sub,.gf-from");
      var at = h && h.parentNode === f ? h.nextSibling : f.firstChild;
      f.insertBefore(p, at);
    }
  }
  tag(); D.addEventListener("DOMContentLoaded", function () { tag(); setTimeout(tag, 1500); }); W.addEventListener("load", function () { setTimeout(tag, 500); });
  // instant online valuation: the postcode is asked on step one, the address on step two
  function iv() { var a = D.getElementById("iv-addr"), p = D.getElementById("iv-pc"); if (a && p) attach(a, p.value); }
  D.addEventListener("submit", function (e) { if (e.target && e.target.id === "iv-1") setTimeout(iv, 60); }, true);
  D.addEventListener("click", function (e) { var b = e.target && e.target.closest && e.target.closest("#iv-1 button[type=submit], #iv-1 .iv-go"); if (b) setTimeout(iv, 120); }, true);
  D.addEventListener("focusin", function (e) { var t = e.target; if (t && t.id === "iv-addr") iv(); else if (t && t.form && t.name !== "postcode") scan(t.form); }, true);
})();
