// ---------- Growth v1 (20 Dec 2026): forms on every page, calculators on relevant pages, links between pages,
// searched-for wording, and an instant valuation that only uses sales within a quarter of a mile ----------
// thanby 20 Dec 2026: "we need backlinks on the website, calcualtors fixated to all pages where relevant (how aura
// capital does it)", "Go 0.25 miles for valuations max", "in every page the forms need to be on every page so they
// fill forms in within the page rather than being taken to another page".
// WIRING (three line edits, all inside the "Next improvements" block):
//   1. in nxRoute, as its first line:   { const gr = await grRoute(request); if (gr) return gr; }
//   2. in nxAfter, the html line wraps its value in grAfter(..., path)
//   3. in the default export's fetch, as its first line:   GR_ENV = env;
// UNDO: delete this block and revert those three edits.
let GR_ENV = null;
function grEsc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])); }
// Text for the JSON page template of the bundler pages: quotes escaped, "</" written as "<\u002F".
function grTpl(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }
function grCount(h, a) { return h.split(a).length - 1; }
function grFn(fn, arg) { return "<script>(" + fn.toString() + ")(" + JSON.stringify(arg === undefined ? null : arg) + ");</script>"; }
function grHead(h, css, id) {
  if (h.includes('id="' + id + '"')) return h;
  const i = h.indexOf("</head>");
  return i < 0 ? h : h.slice(0, i) + css + h.slice(i);
}
// Page-specific pieces are wrapped in <!--gr--> ... <!--/gr--> so a page built from another page's frame can drop them.
function grStrip(h) { return h.replace(/<!--gr-->[\s\S]*?<!--\/gr-->/g, ""); }
function grBody(h, tag) { const i = h.lastIndexOf("</body>"); return i < 0 ? h : h.slice(0, i) + tag + h.slice(i); }

// ---- Growth v1 (1): one enquiry form on every page. On pages with a side column it takes the place of the
// "Free valuation" box; everywhere else it sits in a band above the footer. Links and buttons that used to open
// /sell#form now scroll to the form on the same page. Sends to the existing /register/submit. ----
const GF_SKIP = ["/sell", "/contact", "/register", "/instant-valuation", "/probate-property-auction"];
const GF_CSS = `<style id="gf-css">
.gf-card{background:#fff;border:1px solid #E4DED1;border-radius:22px;padding:26px;scroll-margin-top:110px}
.gf-card>h3{font-size:24px;font-weight:800;line-height:1.2;margin:0 0 8px;color:#181A1F}
.gf-card>p{color:#5B5E66;font-size:15px;line-height:1.5;margin:0 0 16px}
.gf-card>small,.gf-form small{display:block;margin-top:12px;color:#5B5E66;font-size:13px;line-height:1.45}
.gf-card small a{text-decoration:underline;text-underline-offset:2px}
.gf-cw,.gf-card>p.gf-cw{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0!important;padding:0}
.gf-cw a{flex:1 1 150px;display:flex;align-items:center;justify-content:center;min-height:46px;padding:10px 8px;font-size:14px;font-weight:700;line-height:1.2;text-decoration:none!important;text-align:center;white-space:nowrap;box-sizing:border-box}
.gf-cw a.gf-call{background:#fff;color:#2F4558!important;border:1px solid #2F4558}
.gf-cw a.gf-wa{background:#25D366;color:#fff!important;border:1px solid #25D366}
.gf-cw a:hover{filter:brightness(.96)}
.gf-form{display:grid;gap:11px;margin:0}
.gf-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.gf-form label,.gf-form legend{display:grid;gap:5px;font-weight:600;font-size:14px;line-height:1.3;color:#181A1F;padding:0}
.gf-form input:not([type=radio]):not(.gf-hp),.gf-form select{font:inherit;font-size:16px;font-weight:400;border:1.5px solid #C9C3B6;border-radius:8px;padding:10px 12px;width:100%;box-sizing:border-box;min-width:0;background:#fff;color:#181A1F;height:44px}
.gf-form input:focus,.gf-form select:focus{outline:0;border-color:#1E3A6E;box-shadow:0 0 0 3px rgba(30,58,110,.18)}
.gf-form .gf-bad{border-color:#B3261E!important;background:#FFF6F5!important}
.gf-form input[name=postcode]{text-transform:uppercase}
.gf-form fieldset{border:0;margin:0;padding:0;min-width:0}
.gf-rad{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:15px;font-weight:400;margin-top:5px}
.gf-rad label{display:flex;gap:6px;align-items:center;font-weight:400;font-size:15px}
.gf-hp{position:absolute!important;left:-9999px!important;width:1px!important;height:1px!important;opacity:0}
.gf-msg{margin:0;font-size:14.5px;font-weight:600;color:#B3261E}.gf-msg:empty,.gf-ts:empty,.gf-from:empty{display:none}
.gf-from{margin:0;font-size:14px;color:#181A1F;background:#F6F3EC;border-radius:8px;padding:9px 11px;line-height:1.4}
.gf-form button{font:inherit;font-weight:700;font-size:16px;border:0;cursor:pointer;width:100%;background:var(--coral,#C9A66B);color:#12213F;border-radius:10px;padding:14px;margin-top:2px}
.gf-form button:hover{filter:brightness(.97)}.gf-form button[disabled]{opacity:.6;cursor:wait}
.gf-done{background:#EEF6EF;border:1px solid #BFE0C5;border-radius:12px;padding:16px 18px;font-size:16px;line-height:1.5;color:#181A1F}
.gf-done b{display:block;font-size:18px;margin-bottom:4px}
.gf-flash{animation:gf-flash 1.4s ease-out 1}
@keyframes gf-flash{0%{box-shadow:0 0 0 5px rgba(201,166,107,.95)}100%{box-shadow:0 0 0 5px rgba(201,166,107,0)}}
@media (prefers-reduced-motion:reduce){.gf-flash{animation:none}}
aside.side.gf-side{position:static}
@media (min-width:901px) and (min-height:1040px){aside.side.gf-side{position:sticky}}
.gf-band{background:#ECE6D8;padding:56px 0;margin:0}
.gf-in{max-width:1200px;margin:0 auto;padding:0 48px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,440px);gap:56px;align-items:center;box-sizing:border-box}
.gf-copy h2{font-size:34px;line-height:1.15;margin:0 0 12px;color:#12213F;font-weight:800}
.gf-copy p{font-size:17px;line-height:1.55;color:#3A3D45;margin:0 0 16px}
.gf-copy ul{margin:0;padding:0;list-style:none;display:grid;gap:9px;font-size:16px;color:#181A1F}
.gf-copy li{padding-left:28px;position:relative}
.gf-copy li:before{content:"";position:absolute;left:2px;top:.4em;width:12px;height:6px;border-left:2.5px solid #12213F;border-bottom:2.5px solid #12213F;transform:rotate(-45deg)}
@media (max-width:900px){.gf-in{grid-template-columns:1fr;gap:22px;padding:0 20px}.gf-band{padding:36px 0}.gf-copy h2{font-size:26px}.gf-card{padding:22px 18px;border-radius:18px}}
@media (max-width:360px){.gf-two{grid-template-columns:1fr}}
</style>`;
const GF_TEXT = {
  seller: { h: "Free valuation", p: "A written valuation within 72 hours, from sold prices near you. No obligation.", b: "Request my free valuation",
    band: "Request a free valuation", bp: "Tell us where the property is and we will come back to you within one working day. It is free and there is no obligation.",
    li: ["A written valuation, for the open market and for auction", "Our recommendation on which route suits your property", "Open Monday to Saturday, 8am to 6pm"] },
  appraisal: { h: "Free auction appraisal", p: "We tell you whether auction or the open market suits your property, with a guide price. No obligation.", b: "Request my free appraisal",
    band: "Request a free auction appraisal", bp: "Tell us where the property is and we will come back to you within 72 hours with a guide price and our view on auction.",
    li: ["A guide price and a suggested reserve", "Our view on auction or the open market", "Our first auction is in late June 2027"] },
  buyer: { h: "Register as a buyer", p: "Tell us what you are looking for and we will contact you about homes that fit, often before they are advertised.", b: "Register as a buyer",
    band: "Register as a buyer", bp: "Tell us what you are looking for and we will contact you about homes that fit.", li: [] },
  auction: { h: "Hear about our first auction", p: "Our first auction is in late June 2027. Leave your details and we will tell you when the first lots are listed.", b: "Keep me posted",
    band: "Hear about our first auction", bp: "Our first auction is in late June 2027. Leave your details and we will tell you when the first lots are listed.", li: [] },
};
function gfForm(v) {
  const t = GF_TEXT[v], two = (a, b) => '<div class="gf-two">' + a + b + "</div>";
  const name = '<label>Your name<input type="text" name="name" autocomplete="name"></label>';
  const phone = '<label>Phone<input type="tel" name="phone" autocomplete="tel" inputmode="tel"></label>';
  const email = '<label>Email<input type="email" name="email" autocomplete="email" autocapitalize="off" spellcheck="false"></label>';
  let mid;
  if (v === "buyer") mid = name + two(phone, '<label>Your position<select name="position"><option value="">Choose</option><option>First-time buyer</option><option>Cash buyer</option><option>Mortgage agreed in principle</option><option>Need to sell first: already on the market</option><option>Need to sell first: not yet on the market</option><option>Landlord or investor</option></select></label>')
    + email + '<label>Areas you are looking in<input type="text" name="areas" placeholder="e.g. Stoke-on-Trent, Lichfield"></label>';
  else if (v === "auction") mid = name + two(phone, email)
    + '<fieldset><legend>I am interested in</legend><div class="gf-rad"><label><input type="radio" name="interest" value="Buying" checked>Buying</label><label><input type="radio" name="interest" value="Selling">Selling</label><label><input type="radio" name="interest" value="Both">Both</label></div></fieldset>';
  else mid = name + two(phone, '<label>Postcode<input type="text" name="postcode" autocomplete="postal-code" autocapitalize="characters" maxlength="8"></label>')
    + email + '<label>Property address<input type="text" name="address" autocomplete="address-line1" placeholder="House number and street"></label>';
  return '<form id="gf-form" class="gf-form" data-v="' + v + '" novalidate><p class="gf-from" id="gf-from"></p><p class="gf-msg" role="alert"></p>' + mid
    + '<input class="gf-hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="gf-ts"></div>'
    + '<button type="submit">' + t.b + "</button>"
    + '<small>We use these details to contact you about your enquiry and never share them. <a href="/privacy">Privacy notice</a>.</small></form>';
}
const GF_ALT = '<p class="gf-cw"><a class="gf-call" href="tel:+441218150208">Call 0121 815 0208</a><a class="gf-wa gf-btn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></p>';
function gfBox(v, side) {
  const t = GF_TEXT[v];
  return '<div class="' + (side ? "box " : "") + 'gf-card" id="gf"><h3>' + t.h + "</h3><p>" + t.p + "</p>" + gfForm(v) + GF_ALT + "</div>";
}
function gfBand(v) {
  const t = GF_TEXT[v];
  return '<section class="gf-band" aria-label="' + t.band + '"><div class="gf-in"><div class="gf-copy"><h2>' + t.band + "</h2><p>" + t.bp + "</p>"
    + (t.li.length ? "<ul>" + t.li.map((x) => "<li>" + x + "</li>").join("") + "</ul>" : "") + '</div><div class="gf-card" id="gf">' + gfForm(v) + GF_ALT + "</div></div></section>";
}
// Runs in the visitor's browser. Must never contain a closing script tag. Listeners sit on the document, because some
// pages rebuild themselves after loading.
function GF_SCRIPT(SK) {
  var W = window, D = document;
  if (W.__aeGf) return; W.__aeGf = 1;
  function F() { return D.getElementById("gf-form"); }
  function track(n) { try { if (W.umami) W.umami.track(n, { page: location.pathname }); } catch (e) {} }
  function whenTs(g) {
    if (W.turnstile && W.turnstile.render) return g();
    (W.__aeLbQ = W.__aeLbQ || []).push(g);
    if (W.__aeLbTsJs) return; W.__aeLbTsJs = 1;
    W.__aeLbTs = function () { var a = W.__aeLbQ || []; W.__aeLbQ = []; a.forEach(function (x) { try { x(); } catch (e) {} }); };
    var s = D.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__aeLbTs"; s.async = true; D.head.appendChild(s);
  }
  function renderTs(f) {
    var box = f.querySelector(".gf-ts"); if (!box || box.__w != null || box.__q) return; box.__q = 1;
    whenTs(function () {
      if (!box.isConnected || box.__w != null) return;
      try {
        box.__w = W.turnstile.render(box, { sitekey: SK, size: "flexible", appearance: "interaction-only",
          callback: function (t) { f.__tok = t; }, "expired-callback": function () { f.__tok = ""; try { W.turnstile.reset(box.__w); } catch (e) {} }, "error-callback": function () { f.__tok = ""; } });
      } catch (e) {}
    });
  }
  function waitTok(f, ms, cb) {
    var t0 = Date.now();
    (function chk() {
      var box = f.querySelector(".gf-ts"), tok = f.__tok;
      if (!tok && W.turnstile && box && box.__w != null) { try { tok = W.turnstile.getResponse(box.__w); } catch (e) {} }
      if (tok) return cb(tok);
      if (Date.now() - t0 > ms) return cb("");
      setTimeout(chk, 150);
    })();
  }
  function say(f, t) { var m = f.querySelector(".gf-msg"); if (m) m.textContent = t || ""; }
  function val(f, n) { var el = f.elements[n]; return el ? String(el.value || "").trim() : ""; }
  // Bring the form into view and put the cursor in its first empty box. note: what the visitor came from, shown
  // above the form and sent with the enquiry.
  function go(note, pc) {
    var f = F(); if (!f) return false;
    var card = D.getElementById("gf") || f;
    if (note != null) { f.__note = note; var fr = D.getElementById("gf-from"); if (fr) fr.textContent = note; }
    if (pc && f.elements.postcode && !f.elements.postcode.value) f.elements.postcode.value = pc;
    var calm = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;
    try { card.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" }); } catch (e) { card.scrollIntoView(); }
    card.classList.remove("gf-flash"); void card.offsetWidth; card.classList.add("gf-flash");
    renderTs(f);
    var first = null, els = f.querySelectorAll("input:not(.gf-hp):not([type=radio]),select");
    for (var i = 0; i !== els.length; i++) if (!els[i].value) { first = els[i]; break; }
    if (first) setTimeout(function () { try { first.focus({ preventScroll: true }); } catch (e) {} }, calm ? 0 : 450);
    return true;
  }
  W.__aeGfGo = go;
  function done(f) {
    var first = val(f, "name").split(/\s+/)[0] || "", v = f.getAttribute("data-v"), d = D.createElement("div");
    d.className = "gf-done"; d.setAttribute("role", "status"); d.tabIndex = -1;
    var b = D.createElement("b"); b.textContent = "Thank you" + (first ? ", " + first : "") + "."; d.appendChild(b);
    d.appendChild(D.createTextNode(v === "buyer" ? "You are registered. We will contact you about homes that fit what you are looking for."
      : v === "auction" ? "We will tell you as soon as our first auction lots are listed."
      : "We will call you within one working day. We are open Monday to Saturday, 8am to 6pm."));
    f.parentNode.replaceChild(d, f);
    try { d.focus({ preventScroll: true }); } catch (e) {}
    track(v === "buyer" ? "Buyer registered" : v === "auction" ? "Auction interest sent" : "Valuation sent");
  }
  function send(f) {
    if (f.__busy) return;
    var v = f.getAttribute("data-v"), first = null, why = "", need = v === "buyer" ? ["name", "phone", "email", "position", "areas"] : v === "auction" ? ["name", "phone", "email"] : ["name", "phone", "postcode", "email", "address"];
    need.forEach(function (n) {
      var el = f.elements[n], x = val(f, n), bad = !x;
      if (!bad && n === "email" && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x)) { bad = true; why = why || "Please check your email address."; }
      if (!bad && n === "phone" && x.replace(/\D/g, "").length < 10) { bad = true; why = why || "Please check your phone number."; }
      if (!bad && n === "postcode" && !/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(x)) { bad = true; why = why || "Please enter the full postcode of the property, for example ST4 5AB."; }
      el.classList.toggle("gf-bad", bad); if (bad) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
      if (bad && !first) first = el;
    });
    if (first) { say(f, why || "Please fill in the boxes marked in red."); first.focus(); return; }
    say(f, ""); f.__busy = 1;
    var btn = f.querySelector("button"), lab = btn.textContent; btn.disabled = true; btn.textContent = "Sending...";
    function fail(t) { f.__busy = 0; btn.disabled = false; btn.textContent = lab; say(f, t); }
    renderTs(f);
    waitTok(f, 12000, function (tok) {
      if (!tok) return fail("Please complete the security check above the button, then press it again.");
      var fd = new FormData(), form = v === "buyer" ? "buyer" : v === "auction" ? "auction" : "seller";
      fd.append("form", form);
      need.forEach(function (n) { fd.append(n, n === "postcode" ? val(f, n).toUpperCase() : val(f, n)); });
      if (v === "auction") { var r = f.querySelector('input[name="interest"]:checked'); fd.append("interest", r ? r.value : "Both"); }
      if (v === "appraisal") fd.append("route", "Auction");
      fd.append("notes", (f.__note ? f.__note + " | " : "") + (v === "appraisal" ? "Free auction appraisal request. " : "") + "Sent from the form on " + location.pathname);
      fd.append("website", val(f, "website")); fd.append("cf-turnstile-response", tok);
      f.__tok = "";
      fetch("/register/submit", { method: "POST", body: fd }).then(function (x) { return x.json(); }).then(function (j) {
        if (!j || !j.ok) throw new Error((j && j.error) || "error");
        f.__busy = 0; done(f);
      }).catch(function (err) {
        var box = f.querySelector(".gf-ts"); try { if (box && box.__w != null) W.turnstile.reset(box.__w); } catch (x) {}
        fail(String(err && err.message).indexOf("check") > -1 ? "Please complete the security check and try again." : "Sorry, that did not send. Please try again, or call us on 0121 815 0208.");
      });
    });
  }
  D.addEventListener("submit", function (e) { var f = e.target; if (f && f.id === "gf-form") { e.preventDefault(); send(f); } });
  D.addEventListener("focusin", function (e) { var f = F(); if (f && f.contains(e.target)) renderTs(f); });
  D.addEventListener("input", function (e) { var t = e.target; if (t && t.classList && t.classList.contains("gf-bad")) { t.classList.remove("gf-bad"); t.removeAttribute("aria-invalid"); } });
  // Valuation links and buttons scroll to the form on this page instead of opening another page.
  D.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null, f = F(); if (!a || !f) return;
    var h = a.getAttribute("href"), v = f.getAttribute("data-v");
    var mine = (v === "seller" || v === "appraisal") ? (h === "/sell#form" || (v === "appraisal" && h === "/auctions/appraisal")) : (v === "buyer" && (h === "/register" || h === "/register#buyer"));
    if (!mine) return;
    e.preventDefault(); try { history.pushState({ aeGf: 1 }, ''); } catch (x) {} go(null);
  });
  // The postcode typed into the homepage box, if any.
  try { var f0 = F(), pc0 = sessionStorage.getItem("aeLbPc") || ""; if (f0 && pc0 && f0.elements.postcode && !f0.elements.postcode.value) f0.elements.postcode.value = pc0; } catch (e) {}
}
// Which form a page gets. null = the page already has its own form. side: the page's side column, or "".
function gfVariant(path, side) {
  if (GF_SKIP.includes(path) || /^\/(auctions|properties|account|news)\//.test(path)) return null;
  if (path === "/auctions") return "auction";
  if (/^\/property-auction-/.test(path)) return "appraisal";
  if (path === "/buy" || /^<aside class="side">\s*<div class="box"><h3>Looking to buy\?<\/h3>/.test(side)) return "buyer";
  return "seller";
}
const GF_BOX_RE = {
  seller: /<div class="box"><h3>Free valuation<\/h3>[\s\S]*?<\/div>/,
  appraisal: /<div class="box"><h3>Free auction appraisal<\/h3>[\s\S]*?<\/div>/,
  buyer: /<div class="box"><h3>(?:Register as a buyer|Looking to buy\?)<\/h3>[\s\S]*?<\/div>/,
  auction: /<div class="box"><h3>Hear about our first auction<\/h3>[\s\S]*?<\/div>/,
};
function gfAfter(h, path) {
  if (h.includes('id=\\"gf-form\\"')) return h;
  if (h.includes('id="gf-form"')) {
    // Another block already placed the form markup (e.g. the How we market pages): make sure it has its script and styles,
    // or submitting would just reload the page with the details in the address.
    if (h.includes("__aeGfGo = go")) return h;
    return grBody(grHead(h, GF_CSS, "gf-css"), grFn(GF_SCRIPT, typeof LB_SITEKEY === "string" ? LB_SITEKEY : ""));
  }
  const FOOT = '<footer id="ae-foot"', TFOOT = '<footer id=\\"ae-foot\\"';
  if (grCount(h, FOOT) !== 1) return h;
  const a = h.indexOf('<aside class="side">'), z = a < 0 ? -1 : h.indexOf("</aside>", a);
  const v = gfVariant(path, a > -1 && z > a ? h.slice(a, z) : "");
  if (!v) return h;
  const js = grFn(GF_SCRIPT, typeof LB_SITEKEY === "string" ? LB_SITEKEY : "");
  let placed = false;
  if (a > -1 && z > a) {
    const side = h.slice(a, z), m = GF_BOX_RE[v].exec(side);
    if (m && !/<div/.test(m[0].slice(5))) {
      h = h.slice(0, a) + '<aside class="side gf-side">' + (side.slice(0, m.index) + gfBox(v, true) + side.slice(m.index + m[0].length)).slice('<aside class="side">'.length) + h.slice(z);
      placed = true;
    }
  }
  if (!placed) {
    const band = gfBand(v);
    if (grCount(h, TFOOT) === 1) {
      // Bundler page: the visible page is rebuilt from the JSON template, so the band and its script go in there too.
      const t = h.indexOf(TFOOT); h = h.slice(0, t) + grTpl(band) + h.slice(t);
      const TB = "<\\u002Fbody>", TH = "<\\u002Fhead>";
      if (grCount(h, TB) === 1 && grCount(h, TH) === 1) {
        const tb = h.indexOf(TB); h = h.slice(0, tb) + grTpl(js) + h.slice(tb);
        const th = h.indexOf(TH); h = h.slice(0, th) + grTpl(GF_CSS) + h.slice(th);
      }
    }
    const f = h.lastIndexOf(FOOT); h = h.slice(0, f) + band + h.slice(f);
  }
  if (path === "/") {
    // The homepage postcode boxes used to open /sell#form. They now carry the postcode to the form on the homepage.
    const tail = 'if(v){sessionStorage.setItem("aePostcode",v);sessionStorage.setItem("aeLbPc",v);}}catch(x){}', old = 'location.href="/sell#form";';
    for (const [lead, note] of [['sessionStorage.removeItem("aeLbCom");', "null"], ['sessionStorage.setItem("aeLbCom","1");', '"Commercial property"']]) {
      const from = lead + tail + old;
      if (grCount(h, from) === 1) h = h.replace(from, () => lead + tail + "if(window.__aeGfGo&&window.__aeGfGo(" + note + ",v))return;" + old);
    }
  }
  return grBody(grHead(h, GF_CSS, "gf-css"), js);
}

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

// ---- Growth v1 (3): where each calculator goes, and the five single-calculator pages ----
const GR_TOWNS = { "stoke-on-trent": "Stoke-on-Trent", birmingham: "Birmingham", solihull: "Solihull", coventry: "Coventry", wolverhampton: "Wolverhampton", walsall: "Walsall",
  staffordshire: "Staffordshire", warwickshire: "Warwickshire", "newcastle-under-lyme": "Newcastle-under-Lyme", stafford: "Stafford", lichfield: "Lichfield", tamworth: "Tamworth",
  "burton-upon-trent": "Burton upon Trent", cannock: "Cannock", dudley: "Dudley", "west-bromwich": "West Bromwich", "sutton-coldfield": "Sutton Coldfield", nuneaton: "Nuneaton", rugby: "Rugby", "leamington-spa": "Leamington Spa" };
// The house price report pages (/market-reports, /house-prices/*) are a separate Worker. Links to them, and the
// local prices used to set up the calculators, only appear once this is true and the figures can be read.
const GR_REPORTS = false;
const GR_DATA = "https://raw.githubusercontent.com/assuredestates/assured-news/main/site-data/reports/";
let GR_IDX = null, GR_IDX_AT = 0;
async function grIndex() {
  if (!GR_REPORTS) return null;
  const now = Date.now();
  if (GR_IDX_AT && now - GR_IDX_AT < 3600000) return GR_IDX;
  try {
    const r = await fetch(GR_DATA + "index.json", { cf: { cacheTtl: 3600, cacheEverything: true } });
    const j = r.ok ? await r.json() : null;
    GR_IDX = j && Array.isArray(j.towns) && Array.isArray(j.districts) ? j : null;
  } catch (e) { GR_IDX = null; }
  GR_IDX_AT = GR_IDX ? now : now - 3300000; // a failed read is tried again after five minutes
  return GR_IDX;
}
function grTown(idx, slug) { return idx ? idx.towns.find((t) => t.slug === slug) || null : null; }
const GC_GUIDES = {
  sdlt: ["how-to-buy-a-house-step-by-step", "first-time-buyer-guide", "stamp-duty-in-england", "buying-a-home-in-stoke-on-trent", "buying-a-rural-home-in-staffordshire", "conveyancing-for-buyers", "leasehold-flats-extra-checks", "choosing-the-right-survey"],
  abuy: ["how-to-buy-at-auction-step-by-step", "registering-to-bid", "auction-buyer-fees-compared", "what-is-in-an-auction-legal-pack", "special-conditions-and-hidden-costs", "legal-pack-checklist-for-buyers", "viewing-an-auction-property", "what-happens-on-auction-day", "after-the-hammer-falls", "bridging-loans-and-auction-finance", "funding-options-at-a-glance", "how-a-property-auction-works-solihull"],
  route: ["selling-at-auction-solihull", "is-auction-right-for-my-property", "auction-seller-fees-compared", "tips-for-a-successful-auction-sale", "traditional-vs-modern-method-auction", "guide-price-vs-reserve-price", "pre-auction-offers-and-unsold-lots", "how-to-sell-a-property-fast", "property-auctions-stoke-on-trent", "selling-a-house-with-structural-problems", "selling-a-property-that-needs-refurbishment", "probate-sales-steps-for-executors", "selling-an-inherited-property", "beware-of-quick-sale-companies", "cost-of-holding-an-empty-property", "tenants-in-situ-or-vacant-possession"],
  sell: ["how-to-sell-your-house-step-by-step", "choosing-an-estate-agent", "estate-agent-fees-solihull-compared", "handling-offers", "paperwork-before-marketing", "preparing-your-home-for-viewings", "should-i-renovate-before-selling", "selling-a-house-during-divorce", "divorce-options-for-the-family-home", "conveyancing-for-sellers", "conveyancing-costs-and-delays", "capital-gains-tax-when-you-sell", "selling-a-house-in-stoke-on-trent", "stoke-on-trent-house-prices", "selling-before-probate-is-granted", "inheriting-with-siblings", "landlords-selling-up-2026", "selling-a-rental-or-hmo-in-stoke-on-trent", "selling-an-hmo-birmingham", "selling-a-house-flat-or-hmo"],
  yield: ["residential-and-buy-to-let-mortgages", "refurbishment-and-development-finance", "buying-commercial-property-use-classes-and-leases", "commercial-property-costs-tax-and-checks"],
};
const GC_PAGE = { sell: "/calculators/cost-of-selling-a-house", route: "/calculators/auction-or-estate-agent", sdlt: "/calculators/stamp-duty-calculator", abuy: "/calculators/auction-buying-costs", yield: "/calculators/rental-yield-calculator" };
const GC_ALL = ['<a href="/calculators">All calculators</a>'];
// Which calculator a page gets, and how it is set up. null = none.
function gcPick(path, idx) {
  let m;
  const more = (k) => [[GC_PAGE[k], "Open this calculator on its own page"], ["/calculators", "All calculators"]];
  if ((m = /^\/estate-agents-([a-z-]+)$/.exec(path)) && GR_TOWNS[m[1]]) {
    const t = grTown(idx, m[1]), n = GR_TOWNS[m[1]];
    return { k: "sell", pos: "top", h: "Selling in " + n + " with Assured Estates: what you would keep", price: t && t.med,
      p: "Slide to the price you hope for. It uses our fee of 1% + VAT, paid on completion." + (t && t.med ? " The sale price starts at the middle price of homes sold in " + n + " in the last 12 months." : ""), more: more("sell") };
  }
  if ((m = /^\/property-auction-([a-z-]+)$/.exec(path)) && GR_TOWNS[m[1]]) {
    const t = grTown(idx, m[1]), n = GR_TOWNS[m[1]];
    return { k: "route", pos: "top", h: "Our estate agency or our auction in " + n + ": which leaves you more?", price: t && t.med,
      p: "Slide to your price. It uses our own fees: 1% + VAT with our estate agency, 1.5% + VAT at our auction.", more: more("route") };
  }
  if (path === "/estate-agency") return { k: "sell", pos: "top", h: "Selling with Assured Estates: what you would keep", p: "Slide to the price you hope for. It uses our fee of 1% + VAT, paid on completion.", more: more("sell") };
  if (path === "/auctions") return { k: "route", pos: "top", h: "Our estate agency or our auction: which leaves you more?", p: "Slide to your price. It uses our own fees: 1% + VAT with our estate agency, 1.5% + VAT at our auction.", more: more("route") };
  if (path === "/landlords-and-investors") return { k: "route", pos: "end", h: "Our estate agency or our auction: which leaves you more?", p: "Slide to your price. It uses our own fees: 1% + VAT with our estate agency, 1.5% + VAT at our auction.", more: more("route") };
  if (path === "/buy") return { k: "sdlt", pos: "top", h: "Buying through Assured Estates? Your stamp duty", p: "Slide to the price and tap who is buying.", href: "/buy#gf", more: more("sdlt") };
  if ((m = /^\/guides\/([a-z0-9-]+)$/.exec(path))) {
    for (const k of Object.keys(GC_GUIDES)) if (GC_GUIDES[k].includes(m[1])) {
      const o = { sell: { h: "Selling with Assured Estates: what you would keep", p: "Slide to the price you hope for. It uses our fee of 1% + VAT, paid on completion." },
        route: { h: "Our estate agency or our auction: which leaves you more?", p: "Slide to your price. It uses our own fees: 1% + VAT with our estate agency, 1.5% + VAT at our auction." },
        sdlt: { h: "Buying through Assured Estates? Your stamp duty", p: "Slide to the price and tap who is buying.", href: "/buy#gf" },
        abuy: { h: "Buying at our auctions: what you would pay", p: "Slide to your winning bid. Our first auction is in late June 2027.", href: "/auctions#gf" },
        yield: { h: "Investing with us: the rental yield", p: "Slide to the price and the rent. Before mortgage costs and income tax.", href: "/buy#gf" } }[k];
      return Object.assign({ k, pos: "end", more: more(k) }, o);
    }
  }
  return null;
}
async function gcAfter(h, path, idx) {
  if (h.includes('id="gc"')) return h;
  const o = gcPick(path, idx);
  if (!o) return h;
  const html = "<!--gr-->" + gcHtml(o.k, o) + "<!--/gr-->";
  const PROSE = '<div class="prose">', BODY = '<div class="bj-body">', REL = '<section class="related">', ART = "</article>";
  let at = -1;
  if (o.pos === "top") at = grCount(h, PROSE) === 1 ? h.indexOf(PROSE) : grCount(h, BODY) === 1 ? h.indexOf(BODY) : -1;
  if (o.pos === "end") at = grCount(h, REL) === 1 ? h.indexOf(REL) : grCount(h, ART) === 1 ? h.indexOf(ART) : -1;
  if (at < 0) return h;
  h = h.slice(0, at) + html + h.slice(at);
  return grBody(grHead(h, GC_CSS, "gc-css"), gcJs());
}

// The five pages. Each is built from the price guide page's frame, like /which-route and /instant-valuation.
const GC_PAGES = {
  "stamp-duty-calculator": { k: "sdlt", crumb: "Stamp duty calculator", h1: "Stamp duty calculator",
    title: "Stamp duty calculator for England: 2026 rates | Assured Estates",
    desc: "Work out Stamp Duty Land Tax on a home in England at the current rates, for home movers, first-time buyers and second homes. Free, no sign-up.",
    lede: "Work out the Stamp Duty Land Tax on a home in England at the rates in force now, whether you are moving home, buying for the first time or buying an extra property.",
    calc: { h: "How much stamp duty will you pay?", p: "Slide to the price and tap who is buying. The answer updates as you go.", href: "/buy#gf" },
    body: `<h2 id="c2">Stamp duty rates in England</h2><p>These are the residential rates in force since 1 April 2025. You pay each rate only on the part of the price inside that band.</p>
<table><thead><tr><th>Part of the price</th><th>Moving home</th><th>Extra property</th></tr></thead><tbody><tr><td>Up to &pound;125,000</td><td>0%</td><td>5%</td></tr><tr><td>&pound;125,001 to &pound;250,000</td><td>2%</td><td>7%</td></tr><tr><td>&pound;250,001 to &pound;925,000</td><td>5%</td><td>10%</td></tr><tr><td>&pound;925,001 to &pound;1.5 million</td><td>10%</td><td>15%</td></tr><tr><td>Above &pound;1.5 million</td><td>12%</td><td>17%</td></tr></tbody></table>
<p>First-time buyers pay nothing on the first &pound;300,000 and 5% from &pound;300,001 to &pound;500,000. Above &pound;500,000 there is no first-time buyer relief and the standard rates apply. Buyers who are not UK residents pay 2% more on every band.</p>
<h2 id="c3">Worked example</h2><p>On a &pound;250,000 home, someone moving home pays nothing on the first &pound;125,000 and 2% on the next &pound;125,000, which is &pound;2,500. A first-time buyer pays nothing. Someone buying it as a second home or buy-to-let pays &pound;15,000.</p>`,
    faq: [["When do I pay stamp duty?", "Within 14 days of completion. Your solicitor normally sends the return and pays it for you from the money you give them for completion."],
      ["Do first-time buyers pay stamp duty?", "Not on the first &pound;300,000, as long as the price is &pound;500,000 or less and everyone buying has never owned a home anywhere in the world. From &pound;300,001 to &pound;500,000 the rate is 5%."],
      ["Do you pay stamp duty on a property bought at auction?", "Yes. Stamp duty is the same however you buy. At auction it is worked out on the winning bid and is due within 14 days of completion, which is normally 28 days after the auction."],
      ["Does this cover Scotland and Wales?", "No. Scotland has Land and Buildings Transaction Tax and Wales has Land Transaction Tax, each with its own rates."]],
    rel: [["/guides/stamp-duty-in-england", "Stamp duty in England: the guide"], ["/guides/first-time-buyer-guide", "First-time buyer guide"], ["/guides/how-to-buy-a-house-step-by-step", "How to buy a house, step by step"], ["/buy", "Register as a buyer"]] },
  "cost-of-selling-a-house": { k: "sell", crumb: "Cost of selling a house", h1: "Cost of selling a house calculator",
    title: "Cost of selling a house calculator: what you walk away with",
    desc: "Work out what it costs to sell a house and what you would walk away with after the estate agent, solicitor and mortgage. Free, no sign-up.",
    lede: "Put in the price you hope for, the fee you have been quoted and what is left on the mortgage, and see what you would walk away with.",
    calc: { h: "Selling with Assured Estates: what you would keep", p: "Slide to your price. It uses our fee of 1% + VAT, paid on completion." },
    body: `<h2 id="c2">What it costs to sell a house</h2><p>Most sellers pay for four things.</p><ul><li><b>The estate agent.</b> Usually a percentage of the sale price plus VAT, paid on completion. Ask whether there is a tie-in, a withdrawal fee or anything to pay upfront.</li><li><b>The solicitor or conveyancer.</b> The calculator starts at &pound;1,200 including VAT, which is our estimate for a straightforward sale. A leasehold flat usually costs more, so ask for a quote.</li><li><b>An energy performance certificate</b>, if the home does not have one from the last ten years.</li><li><b>Removals</b>, and paying off the mortgage, including any early repayment charge.</li></ul>
<h2 id="c3">Worked example</h2><p>On a &pound;250,000 sale with an estate agent's fee of 1% + VAT (&pound;3,000), a solicitor at &pound;1,200 and no mortgage, you would walk away with about &pound;245,800.</p>`,
    faq: [["How much does it cost to sell a house?", "For most homes it is the estate agent's fee plus VAT, the solicitor, an energy performance certificate if you need one, and removals. Put your own quotes into the calculator above to see the total, before paying off any mortgage."],
      ["When do I pay the estate agent?", "Normally on completion, out of the sale money, through your solicitor. Check your agreement for anything charged upfront or if you withdraw."],
      ["Is there tax to pay when I sell my home?", "Not usually. Your main home is normally free of capital gains tax. A second home, a rental or an inherited property can be different, so ask a tax adviser."]],
    rel: [["/guides/how-to-sell-your-house-step-by-step", "How to sell your house, step by step"], ["/guides/conveyancing-for-sellers", "Conveyancing for sellers"], ["/fees", "Our fees"], ["/instant-valuation", "Instant online valuation"]] },
  "auction-or-estate-agent": { k: "route", crumb: "Auction or estate agent", h1: "Auction or estate agent calculator",
    title: "Auction or estate agent calculator: which leaves you more?",
    desc: "Compare what you would keep selling a house at auction or through an estate agent, including fees and the cost of waiting. Free, no sign-up.",
    lede: "Compare what you would keep selling at auction or on the open market, once the fees and the cost of waiting are taken off.",
    calc: { h: "Which route leaves you more?", p: "Slide to your price. It uses our own fees: 1% + VAT with our estate agency, 1.5% + VAT at our auction." },
    body: `<h2 id="c2">How to compare the two</h2><p>The open market usually aims for the higher price but takes longer and a buyer can pull out until contracts are exchanged. At auction, contracts are exchanged when the hammer falls and completion is normally 28 days later, so the sale is quicker and certain, but the price can be lower.</p><p>Every month you keep the property costs money: mortgage interest, council tax, insurance and bills. For an empty or inherited home, that cost is often what decides it.</p>
<h2 id="c3">Worked example</h2><p>A &pound;200,000 home that costs &pound;600 a month to keep. On the open market with an estate agent's fee of 1% + VAT, completing in five months, you keep about &pound;194,600. At auction with a fee of 1.5% + VAT, completing in two months, you keep about &pound;195,200. If the auction price were &pound;10,000 lower, the open market would be ahead.</p>`,
    faq: [["Is it better to sell at auction or through an estate agent?", "It depends on the property and how quickly you need the money. Auction suits homes that need work, tenanted or probate properties and anything hard to mortgage. A home in good order usually does better on the open market."],
      ["How quickly does an auction sale complete?", "Normally 28 days after the auction, because contracts are exchanged the moment the hammer falls."],
      ["Can I try both?", "Yes. We value for both routes at the same visit and tell you which we would choose. Our first auction is in late June 2027."]],
    rel: [["/which-route", "Which route suits your property? A two-minute check"], ["/guides/is-auction-right-for-my-property", "Is auction right for my property?"], ["/guides/auction-seller-fees-compared", "Auction seller fees compared"], ["/auctions", "Our auctions"]] },
  "auction-buying-costs": { k: "abuy", crumb: "Auction buying costs", h1: "Auction buying costs calculator",
    title: "Auction buying costs calculator: fees, deposit and stamp duty",
    desc: "Work out what you pay on auction day and the full cost of buying a property at auction: deposit, buyer's fee, stamp duty and solicitor.",
    lede: "See what you would pay on auction day and in total if your bid wins: the deposit, the buyer's fee, stamp duty and your solicitor.",
    calc: { h: "What does it cost to buy at auction?", p: "Slide to your winning bid. The answer updates as you go.", href: "/auctions#gf" },
    body: `<h2 id="c2">What you pay, and when</h2><ul><li><b>On auction day:</b> the deposit, usually 10% of your bid, and the auction house's buyer's fee.</li><li><b>Within about 28 days:</b> the rest of the price, on completion.</li><li><b>Within 14 days of completion:</b> stamp duty, usually paid by your solicitor.</li><li><b>Along the way:</b> your solicitor, a survey if you want one, and anything the seller has added in the special conditions, such as their search fees.</li></ul>
<h2 id="c3">Worked example</h2><p>A winning bid of &pound;150,000 with a 10% deposit and a buyer's fee of 1.5% + VAT. On the day you pay &pound;15,000 deposit and &pound;2,700 in fees. With &pound;500 stamp duty for a home mover and &pound;1,500 for a solicitor, the total cost of buying is about &pound;154,700.</p>`,
    faq: [["What fees do buyers pay at auction?", "A buyer's fee to the auction house, sometimes called a buyer's premium or administration fee, on top of the winning bid. It varies a lot between auction houses, so check before you bid."],
      ["Do you pay stamp duty on auction property?", "Yes, at the same rates as any other purchase, worked out on the winning bid."],
      ["What happens if I cannot complete?", "You lose your deposit and the seller can claim their losses from you. Have your money and your solicitor ready before you bid."]],
    rel: [["/guides/how-to-buy-at-auction-step-by-step", "How to buy at auction, step by step"], ["/guides/auction-buyer-fees-compared", "Auction buyer fees compared"], ["/guides/legal-pack-checklist-for-buyers", "Legal pack checklist for buyers"], ["/auctions", "Our auctions"]] },
  "rental-yield-calculator": { k: "yield", crumb: "Rental yield calculator", h1: "Rental yield calculator",
    title: "Rental yield calculator: gross and net yield on a buy-to-let",
    desc: "Work out the gross and net rental yield on a buy-to-let, including empty weeks, running costs and stamp duty. Free, no sign-up.",
    lede: "Work out the gross and net yield on a rental property, with empty weeks, running costs and stamp duty taken into account.",
    calc: { h: "What yield would it give you?", p: "Slide to the price and the rent. The answer updates as you go.", href: "/buy#gf" },
    body: `<h2 id="c2">Gross and net yield</h2><p><b>Gross yield</b> is a full year's rent divided by the purchase price. It is the quick figure used to compare properties.</p><p><b>Net yield</b> takes off the weeks the property is empty and the yearly running costs, and divides by everything it cost you to buy: the price, stamp duty, and your solicitor and survey. It is the fuller figure.</p>
<h2 id="c3">Worked example</h2><p>A &pound;150,000 property let at &pound;850 a month brings in &pound;10,200 a year, a gross yield of 6.8%. Allow two empty weeks and &pound;1,000 of running costs, and add &pound;8,000 stamp duty and &pound;2,000 of buying costs, and the net yield is about 5.5%.</p>`,
    faq: [["What is a good rental yield?", "It depends on the area and the type of property. Yields are usually higher where prices are lower, and a higher yield often comes with more management and more risk. Compare like with like, and look at the net figure."],
      ["Does this include mortgage costs?", "No. It shows the yield before mortgage interest and income tax, so you can compare properties on the same footing."],
      ["Do you let or manage property?", "No. We sell property only. We help landlords and investors buy and sell, including at auction."]],
    rel: [["/landlords-and-investors", "Landlords and investors"], ["/guides/residential-and-buy-to-let-mortgages", "Residential and buy-to-let mortgages"], ["/guides/tenants-in-situ-or-vacant-possession", "Tenants in place or vacant possession?"], ["/buy", "Register as a buyer"]] },
};
function gcPageHtml(frame, slug) {
  const pg = GC_PAGES[slug], path = "/calculators/" + slug;
  frame = grStrip(frame);
  const a = frame.indexOf('<div class="bj-body">'), z = frame.indexOf("</article>", a);
  if (a < 0 || z < 0) return null;
  const others = Object.keys(GC_PAGES).filter((s) => s !== slug).map((s) => '<a href="/calculators/' + s + '">' + GC_PAGES[s].h1 + "</a>");
  const faq = '<h2 id="c4">Questions people ask</h2>' + pg.faq.map((q) => "<h3>" + q[0] + "</h3><p>" + q[1] + "</p>").join("");
  const rel = '<h2 id="c5">Related pages</h2><ul>' + pg.rel.map((r) => '<li><a href="' + r[0] + '">' + r[1] + "</a></li>").join("") + "</ul><p>More calculators: " + others.join(", ") + ', or <a href="/calculators">see them all on one page</a>.</p>';
  const note = '<p style="font-size:14px;color:#5B5E66">These results are a guide, not advice or a quote. They use the figures you enter and the rules as we understand them on ' + GC_CHECKED + '. Stamp duty rates come from <a href="https://www.gov.uk/stamp-duty-land-tax/residential-property-rates" target="_blank" rel="noopener">GOV.UK</a>. Please check with your solicitor or a tax adviser before you rely on any figure.</p>';
  let h = frame.slice(0, a) + '<div class="bj-body">' + gcHtml(pg.k, Object.assign({ more: [["/calculators", "All calculators"]] }, pg.calc)) + pg.body + faq + rel + note + "</div>\n" + frame.slice(z);
  const r = (re, s) => { h = h.replace(re, () => s); };
  r(/<h1>[^<]*<\/h1>/, "<h1>" + pg.h1 + "</h1>");
  r(/<p class="lede">[^<]*<\/p>/, '<p class="lede">' + pg.lede + "</p>");
  r(/<div class="meta">[\s\S]*?<\/div>/, '<div class="meta"><span><b>Free</b></span><span>No sign-up needed</span><span>Rates checked ' + GC_CHECKED + "</span></div>");
  r(/<div class="crumbs">[\s\S]*?<\/div>/, '<div class="crumbs"><a href="/">Home</a><span>/</span><a href="/calculators">Calculators</a><span>/</span>' + pg.crumb + "</div>");
  r(/<div class="box toc">[\s\S]*?<\/div>/, '<div class="box toc"><h3 style="font-size:18px">On this page</h3><a href="#gc">The calculator</a><a href="#c2">' + (/<h2 id="c2">([^<]*)</.exec(pg.body) || [0, "How it works"])[1] + '</a><a href="#c3">Worked example</a><a href="#c4">Questions people ask</a><a href="#c5">Related pages</a></div>');
  h = h.split('https://assuredestates.co.uk/price-guide"').join("https://assuredestates.co.uk" + path + '"').split("Instant price guide: what homes in your postcode sold for").join(pg.title);
  r(/(<meta name="description" content=")[^"]*/, '<meta name="description" content="' + pg.desc);
  r(/(<meta property="og:description" content=")[^"]*/, '<meta property="og:description" content="' + pg.desc);
  r(/("@type":"WebPage","name":"[^"]*","description":")[^"]*/, '"@type":"WebPage","name":"' + pg.title + '","description":"' + pg.desc);
  r(/<h2>Want a figure for your own home\?<\/h2><p>[^<]*<\/p>/, "<h2>Want a figure for your own home?</h2><p>A free valuation from sold prices near you, with no obligation.</p>");
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: pg.faq.map((q) => ({ "@type": "Question", name: q[0].replace(/&pound;/g, "£"), acceptedAnswer: { "@type": "Answer", text: q[1].replace(/&pound;/g, "£") } })) };
  h = grHead(h, '<script type="application/ld+json" id="gc-ld">' + JSON.stringify(ld).split("</").join("<\\/") + "</script>", "gc-ld");
  h = grBody(grHead(h, GC_CSS, "gc-css"), gcJs());
  return h.includes('id="gc"') && h.includes("<h1>" + pg.h1 + "</h1>") ? h : null;
}

// ---- Growth v1 (4): links between our own pages. A "related pages" block at the end of each article, a sentence
// linking town and auction pages to their house price report, and a band of grouped links above the footer on
// every page. ----
const GL_CSS = `<style id="gl-css">
.gl{border-top:1px solid #E4DED1;margin:36px 0 0;padding:24px 0 0;max-width:780px}
.gl>h2{font-size:24px;line-height:1.2;margin:0 0 16px;color:#12213F}
.gl-g{margin:0 0 18px}.gl-g h3{font-size:14px;margin:0 0 9px;color:#5B5E66;font-weight:700}
.gl-chips{display:flex;flex-wrap:wrap;gap:8px}
.gl-chips a{display:inline-block;background:#fff;border:1px solid #DCD6CA;border-radius:999px;padding:8px 14px;font-size:14.5px;line-height:1.3;font-weight:600;color:#12213F;text-decoration:none!important}
.gl-chips a:hover{border-color:#12213F}
.gl-wide{max-width:1200px;margin:0 auto 40px;padding:0 48px;box-sizing:border-box}.gl-wide .gl{max-width:none}
@media (max-width:900px){.gl-wide{padding:0 20px}}
.gl-band{background:#F6F3EC;border-top:1px solid #E4DED1;padding:40px 0 34px;margin:0}
.gl-bin{max-width:1200px;margin:0 auto;padding:0 48px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px;box-sizing:border-box}
.gl-band h2{font-size:15px;line-height:1.3;font-weight:800;color:#12213F;margin:0 0 11px}
.gl-band ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.gl-band li{margin:0;padding:0}.gl-band li:before{content:none!important}
.gl-band a{font-size:14.5px;line-height:1.35;color:#3A3D45;text-decoration:none}.gl-band a:hover{text-decoration:underline;color:#12213F}
@media (max-width:900px){.gl-bin{grid-template-columns:repeat(2,minmax(0,1fr));padding:0 20px;gap:26px 16px}.gl-band{padding:30px 0 24px}.gl-band a{display:inline-block;padding:3px 0}}
</style>`;
// Seller pages the report Worker serves for some towns only (render.js LIST_TOWNS / CASH_TOWNS).
const GL_LIST = new Set(["stoke-on-trent", "staffordshire"]), GL_CASH = new Set(["stoke-on-trent"]);
const GL_TOP = ["stoke-on-trent", "birmingham", "wolverhampton", "coventry", "solihull", "walsall", "stafford", "staffordshire"];
function glChips(list) { return '<div class="gl-chips">' + list.map((l) => '<a href="' + l[0] + '">' + l[1] + "</a>").join("") + "</div>"; }
function glGroup(title, list) { return list.length ? '<div class="gl-g"><h3>' + title + "</h3>" + glChips(list) + "</div>" : ""; }
function glKind(slug) { for (const k of Object.keys(GC_GUIDES)) if (GC_GUIDES[k].includes(slug)) return k; return ""; }
// The groups of related links for a page. idx: the report figures, or null while the reports are not live.
function glGroups(path, idx) {
  const rep = !!idx, out = [];
  const tools = { sell: [["/instant-valuation", "Instant online valuation"], [GC_PAGE.sell, "Cost of selling a house calculator"], ["/price-guide", "Sold prices in your postcode"], ["/which-route", "Estate agency or auction? A one-minute check"]],
    route: [["/which-route", "Estate agency or auction? A one-minute check"], [GC_PAGE.route, "Auction or estate agent calculator"], ["/instant-valuation", "Instant online valuation"], ["/auctions", "Our auctions"]],
    sdlt: [[GC_PAGE.sdlt, "Stamp duty calculator"], ["/buy", "Register as a buyer"], ["/price-guide", "Sold prices in your postcode"]],
    abuy: [[GC_PAGE.abuy, "Auction buying costs calculator"], [GC_PAGE.sdlt, "Stamp duty calculator"], ["/auctions", "Our auctions"]],
    yield: [[GC_PAGE.yield, "Rental yield calculator"], ["/landlords-and-investors", "Landlords and investors"], [GC_PAGE.abuy, "Auction buying costs calculator"]],
    "": [["/instant-valuation", "Instant online valuation"], ["/calculators", "Property calculators"], ["/price-guide", "Sold prices in your postcode"], ["/areas", "Areas we cover"]] };
  const local = (slug) => { const n = GR_TOWNS[slug]; return [["/estate-agents-" + slug, "Estate agents in " + n], ["/property-auction-" + slug, "Sell at auction in " + n]].concat(rep && grTown(idx, slug) ? [["/house-prices/" + slug, n + " house prices"]].concat(slug !== "solihull" ? [["/estate-agent-fees-" + slug, "Estate agent fees in " + n]] : []) : []); };
  const feesBy = () => rep ? GL_TOP.filter((s) => s !== "solihull" && grTown(idx, s)).slice(0, 6).map((s) => ["/estate-agent-fees-" + s, "Estate agent fees in " + GR_TOWNS[s]]) : [];
  // The neighbourhood pages under a town (index.places, served by the report Worker), and the seller pages for it.
  const hoods = (slug) => rep ? (idx.places || []).filter((x) => x.parent === slug).map((x) => ["/estate-agents-" + x.slug, "Estate agents in " + x.name]) : [];
  const selling = (slug) => { const n = GR_TOWNS[slug]; return rep && grTown(idx, slug) ? [["/house-valuation-" + slug, "House valuation in " + n], ["/sell-my-house-fast-" + slug, "Sell my house fast in " + n]]
    .concat(GL_LIST.has(slug) ? [["/list-my-house-" + slug, "List your house in " + n]] : [], GL_CASH.has(slug) ? [["/cash-house-buyers-" + slug, "Cash house buyers in " + n]] : []) : []; };
  const pcs = (slug) => rep ? idx.districts.filter((d) => d.town === slug).slice(0, 14).map((d) => ["/house-prices/" + d.d.toLowerCase(), d.d + " " + d.name]) : [];
  let m;
  if ((m = /^\/(estate-agents|property-auction)-([a-z-]+)$/.exec(path)) && GR_TOWNS[m[2]]) {
    const s = m[2], n = GR_TOWNS[s], ea = m[1] === "estate-agents";
    out.push(["More for " + n, local(s).filter((l) => l[0] !== path).concat(ea ? tools.sell.slice(0, 3) : tools.route.slice(0, 2))]);
    if (ea) out.push(["Neighbourhoods in " + n, hoods(s)], ["Selling in " + n, selling(s)]);
    out.push(["House prices by postcode in " + n, pcs(s)]);
    out.push([ea ? "Estate agents in other areas" : "Auctions in other areas", Object.keys(GR_TOWNS).filter((x) => x !== s).map((x) => ["/" + m[1] + "-" + x, GR_TOWNS[x]])]);
    return out;
  }
  if ((m = /^\/guides\/([a-z0-9-]+)$/.exec(path))) {
    const k = glKind(m[1]);
    out.push(["Tools", tools[k]]);
    const place = /stoke-on-trent/.test(m[1]) ? "stoke-on-trent" : /solihull/.test(m[1]) ? "solihull" : /birmingham/.test(m[1]) ? "birmingham" : /staffordshire/.test(m[1]) ? "staffordshire" : "";
    if (place) out.push([GR_TOWNS[place], local(place)]);
    if (k === "sell" || k === "route") out.push(["Estate agent fees by area", feesBy()]);
    else if (rep) out.push(["House prices", [["/market-reports", "House price reports by town and postcode"]].concat(GL_TOP.slice(0, 4).map((s) => ["/house-prices/" + s, GR_TOWNS[s] + " house prices"]))]);
    return out;
  }
  if (path === "/areas") {
    // /areas has "</article>" only inside a script string, so glAfter puts these above the footer band instead.
    for (const s of Object.keys(GR_TOWNS)) { const h = hoods(s); if (h.length) out.push(["Neighbourhoods in " + GR_TOWNS[s], h]); }
    return out;
  }
  const core = { "/estate-agency": "sell", "/auctions": "route", "/buy": "sdlt", "/landlords-and-investors": "yield", "/price-guide": "sell", "/our-promise": "sell", "/about": "", "/faq": "", "/developers-and-land": "route", "/instruct": "sell" };
  if (path in core) {
    out.push(["Tools", tools[core[path]].filter((l) => l[0] !== path)]);
    if (core[path] === "sell") out.push(["Estate agent fees by area", feesBy()]);
    if (rep) out.push(["House prices", [["/market-reports", "House price reports by town and postcode"]].concat(GL_TOP.slice(0, 5).map((s) => ["/house-prices/" + s, GR_TOWNS[s] + " house prices"]))]);
    out.push(["Areas", GL_TOP.slice(0, 6).map((s) => ["/estate-agents-" + s, "Estate agents in " + GR_TOWNS[s]]).concat([["/areas", "All areas"]])]);
    return out;
  }
  return out;
}
function glBand(idx) {
  const col = (t, list) => "<div><h2>" + t + "</h2><ul>" + list.map((l) => '<li><a href="' + l[0] + '">' + l[1] + "</a></li>").join("") + "</ul></div>";
  const prices = (idx ? [["/market-reports", "House price reports"]].concat(GL_TOP.map((s) => ["/house-prices/" + s, GR_TOWNS[s] + " house prices"])) : []).concat([["/price-guide", "Sold prices by postcode"]]);
  return '<nav class="gl-band" aria-label="More on this site"><div class="gl-bin">'
    + col("Selling", [["/sell#form", "Free valuation"], ["/instant-valuation", "Instant online valuation"], ["/which-route", "Estate agency or auction?"], ["/estate-agency", "Estate agency"], ["/auctions", "Auctions"], ["/probate-property-auction", "Probate property"], ["/landlords-and-investors", "Landlords and investors"], ["/our-promise", "Our 12 promises"]])
    + col("House prices", prices)
    + col("Calculators", [[GC_PAGE.sdlt, "Stamp duty calculator"], [GC_PAGE.sell, "Cost of selling a house"], [GC_PAGE.route, "Auction or estate agent?"], [GC_PAGE.abuy, "Auction buying costs"], [GC_PAGE.yield, "Rental yield calculator"], ["/calculators", "All calculators"]])
    + col("Areas", GL_TOP.map((s) => ["/estate-agents-" + s, "Estate agents in " + GR_TOWNS[s]]).concat([["/areas", "All areas we cover"]]))
    + "</div></nav>";
}
function glAfter(h, path, idx) {
  if (h.includes('class="gl-band"') || h.includes('class=\\"gl-band\\"')) return h;
  const FOOT = '<footer id="ae-foot"', TFOOT = '<footer id=\\"ae-foot\\"', ART = "</article>";
  if (grCount(h, FOOT) !== 1) return h;
  let m;
  // A sentence from the price section of a town or auction page to its full report.
  if (idx && (m = /^\/(estate-agents|property-auction)-([a-z-]+)$/.exec(path)) && grTown(idx, m[2])) {
    const n = GR_TOWNS[m[2]], link = '<!--gr--><p>See the full <a href="/house-prices/' + m[2] + '">' + n + " house price report</a>, with prices by postcode and by street, from HM Land Registry sold prices.</p><!--/gr-->";
    const re = m[1] === "estate-agents" ? /<h2 id="s3">Local prices<\/h2>/g : /<h2 id="u3">[^<]* house prices<\/h2>/g, hits = h.match(re);
    if (hits && hits.length === 1) h = h.replace(re, (x) => x + link);
  }
  const groups = glGroups(path, idx).filter((g) => g[1] && g[1].length);
  if (groups.length && path === "/areas") {
    const f0 = h.lastIndexOf(FOOT);
    h = h.slice(0, f0) + '<!--gr--><div class="gl-wide"><section class="gl" aria-labelledby="gr-rel"><h2 id="gr-rel">Neighbourhood pages</h2>' + groups.map((g) => glGroup(g[0], g[1])).join("") + "</section></div><!--/gr-->" + h.slice(f0);
  } else if (groups.length && grCount(h, ART) === 1) {
    const at = h.indexOf(ART);
    h = h.slice(0, at) + '<!--gr--><section class="gl" aria-labelledby="gr-rel"><h2 id="gr-rel">Related pages</h2>' + groups.map((g) => glGroup(g[0], g[1])).join("") + "</section><!--/gr-->" + h.slice(at);
  }
  const band = glBand(idx);
  if (grCount(h, TFOOT) === 1) {
    const t = h.indexOf(TFOOT); h = h.slice(0, t) + grTpl(band) + h.slice(t);
    const TH = "<\\u002Fhead>"; if (grCount(h, TH) === 1 && !h.includes('id=\\"gl-css\\"')) { const th = h.indexOf(TH); h = h.slice(0, th) + grTpl(GL_CSS) + h.slice(th); }
  }
  const f = h.lastIndexOf(FOOT); h = h.slice(0, f) + band + h.slice(f);
  return grHead(h, GL_CSS, "gl-css");
}

// ---- Growth v1 (5): the wording people actually type into Google (Search Console, 5 to 18 December 2026), worked
// into the twelve pages Google already shows for those searches, as short questions and answers. ----
const GQ_CSS = `<style id="gq-css">
.gq{margin:36px 0 0;max-width:720px}
.gq>h2{font-size:26px;line-height:1.2;margin:0 0 6px;color:#12213F}
.gq h3{font-size:18.5px;line-height:1.3;margin:20px 0 6px;color:#181A1F}
.gq p{font-size:16.5px;line-height:1.6;margin:0 0 8px;color:#3A3D45}
.gq p a{text-decoration:underline;text-underline-offset:2px}
.gq-band{background:#fff;border-top:1px solid #E4DED1;padding:48px 0;margin:0;max-width:none}
.gq-band .gq-in{max-width:860px;margin:0 auto;padding:0 24px;box-sizing:border-box}
</style>`;
const GQ_AUCTION = "Contracts are exchanged when the hammer falls and completion is normally 28 days later. Our first auction is planned for around mid 2027.";
const GQ = {
  "/estate-agents-stoke-on-trent": [
    ["How do I sell my house in Stoke-on-Trent?", 'Start with a free valuation. We visit, compare your home with recent sales nearby and send you a written figure within 72 hours. If you go ahead, we take the photographs, write the listing, advertise your home and handle viewings, offers and the sale through to completion.'],
    ["Are you an independent estate agent in Stoke-on-Trent?", "Yes. Assured Estates is an independent estate agent, owned and run by its founders. We are not part of a chain or a franchise, and we cover all six towns of Stoke-on-Trent and the rest of Staffordshire."],
    ["Should I sell to a cash house buyer in Stoke-on-Trent?", 'Companies that advertise as cash house buyers usually pay well below market value in return for speed. If you need a quick and certain sale, auction can give you a fixed date with buyers competing on price. Our guide to <a href="/guides/beware-of-quick-sale-companies">quick sale companies</a> explains what to check first.'],
    ["How do I list my house for sale with you?", "Ask for a free valuation with the form on this page, or call 0121 815 0208. Once you are happy with the price and our terms, we prepare the photographs and the description and list your house when you have approved them."]],
  "/property-auction-stoke-on-trent": [
    ["How do I auction my house in Stoke-on-Trent?", "Ask for a free auction appraisal. We agree a guide price and a reserve with you, your solicitor prepares the legal pack, and the property is marketed before the auction. " + GQ_AUCTION],
    ["Can I auction my flat?", "Yes. Flats sell at auction, and it often suits flats that are hard to mortgage, such as those with a short lease. The legal pack needs the lease and the management information, so tell your solicitor early."],
    ["Can I sell my home at auction if I still live in it?", "Yes. You can sell your own home at auction as long as you can move out by completion, which is normally 28 days after the auction."],
    ["What happens to an unsold auction property in Stoke-on-Trent?", 'If the bidding does not reach the reserve, the property is unsold. Buyers often make offers straight afterwards, and it can go into a later auction. See our guide to <a href="/guides/pre-auction-offers-and-unsold-lots">pre-auction offers and unsold lots</a>.']],
  "/guides/auction-seller-fees-compared": [
    ["What percentage do auction houses take?", "Typical auctioneer fees for sellers are a commission, charged as a percentage of the sale price plus VAT and often with a minimum. Many auction houses add an entry or marketing fee on top. The table above sets the usual charges side by side."],
    ["Who pays auction fees, the buyer or the seller?", "Both can. The seller normally pays a commission. Many auction houses also charge the buyer a fee on top of the winning bid, and with the modern method of auction the buyer's reservation fee often takes the place of the seller's commission. Check the auction's terms before you sell or bid."],
    ["Are auction commission rates in the UK negotiable?", "Often, particularly for several lots or a higher-value property. Ask for every fee in writing before you sign, including any entry fee, the minimum commission and what you pay if the lot does not sell."]],
  "/property-auction-staffordshire": [
    ["How do I sell my property at auction in Staffordshire?", "Ask for a free auction appraisal. We agree a guide price and a reserve with you, your solicitor prepares the legal pack, and the property is marketed before the auction. " + GQ_AUCTION],
    ["Can I auction my flat in Staffordshire?", "Yes. Flats sell at auction, and it often suits flats that are hard to mortgage, such as those with a short lease. The legal pack needs the lease and the management information, so tell your solicitor early."]],
  "/probate-property-auction": [
    ["What is a probate sale?", "A probate sale is the sale of a property that belonged to someone who has died, carried out by the executors or administrators of their estate."],
    ["Can you sell a house before probate is granted?", 'You can put it on the market and accept an offer, but you normally cannot complete the sale until the grant of probate has been issued, because the buyer\'s solicitor will ask to see it. Our guide to <a href="/guides/selling-before-probate-is-granted">selling before probate is granted</a> explains the steps.'],
    ["Is auction a good way to handle a probate property sale?", "It often is. The property is sold as it stands, the date is fixed and every executor can see that the price was set by open bidding. " + GQ_AUCTION]],
  "/estate-agents-staffordshire": [
    ["Are you an independent estate agent in Staffordshire?", "Yes. Assured Estates is an independent estate agent, owned and run by its founders. We are not part of a chain or a franchise."],
    ["Do you cover North Staffordshire?", 'Yes. We cover Stoke-on-Trent, Newcastle-under-Lyme, Kidsgrove, Leek and Cheadle, as well as Stafford, Stone, Lichfield, Cannock, Tamworth and Burton upon Trent. See the <a href="/areas">areas we cover</a>.'],
    ["How do I sell my property in Staffordshire?", "Start with a free valuation. We visit, compare your property with recent sales nearby and send you a written figure within 72 hours, for the open market and for auction, with our view on which suits it."]],
  "/estate-agents-wolverhampton": [
    ["Are you an independent estate agent in Wolverhampton?", "Yes. Assured Estates is an independent estate agent, owned and run by its founders. We are not part of a chain or a franchise."],
    ["Do you cover Wednesfield?", "Yes. We sell homes across Wolverhampton and the areas around it, including Wednesfield, Tettenhall, Penn, Bushbury and Bilston."],
    ["How do I choose an estate agent in Wolverhampton?", 'Ask each agent for the sold prices behind their valuation, every fee in writing, how long you are tied in and who you will deal with. Our guide to <a href="/guides/choosing-an-estate-agent">choosing an estate agent</a> has the full list of questions.']],
  "/estate-agents-warwickshire": [
    ["Do you cover Warwick?", "Yes. We sell homes in Warwick and across Warwickshire, including Leamington Spa, Kenilworth, Stratford-upon-Avon, Rugby and Nuneaton."],
    ["How do I choose between Warwickshire estate agents?", 'Ask each agent for the sold prices behind their valuation, every fee in writing, how long you are tied in and who you will deal with. Our guide to <a href="/guides/choosing-an-estate-agent">choosing an estate agent</a> has the full list of questions.']],
  "/guides/first-time-buyer-guide": [
    ["What is a first-time buyer?", "For stamp duty, a first-time buyer is someone who has never owned a home, or a share in one, anywhere in the world, and who is buying a home to live in."],
    ["Who counts as a first-time buyer if two people buy together?", "Everyone buying must be a first-time buyer. If one of you has owned a home before, including one you inherited, you do not get first-time buyer relief on that purchase."]],
  "/guides/auction-buyer-fees-compared": [
    ["Do you pay stamp duty on auction property?", 'Yes. Stamp duty is charged at the same rates however you buy, worked out on the winning bid and due within 14 days of completion. Our <a href="/calculators/auction-buying-costs">auction buying costs calculator</a> adds it up for you.'],
    ["What fees do you pay when buying at auction?", "A buyer's fee to the auction house on top of your winning bid, which some call a buyer's premium or an administration fee, then your solicitor, stamp duty and anything the seller has added in the special conditions. Read the legal pack before you bid."],
    ["When do I pay the auction buyer fee?", "On auction day, together with the deposit, which is usually 10% of your winning bid."]],
  "/price-guide": [
    ["How do I find out what a house sold for?", "Type its postcode into the box above. The price guide lists the sales HM Land Registry has recorded at that postcode over the last two to three years, with the address, the date and the price paid."],
    ["How can I find out when a house was last sold?", "Type the postcode into the box above. The price guide shows every sale HM Land Registry has recorded at that postcode over the last two to three years, with the date it sold and the price paid. For older sales, HM Land Registry's own price paid search goes back to 1995."],
    ["Is this house price checker free?", "Yes. You can check house prices as often as you like without signing up or giving us your details."],
    ["Can I see a house's sale history by address?", "Enter the postcode and look for the address in the list. Each sale from the last two to three years is shown on its own line, so a home that has sold more than once in that time appears more than once."]],
  "/sell": [
    ["How do I sell my house with Assured Estates?", "Fill in the form on this page. We visit, compare your home with recent sales nearby and send you a written valuation within 72 hours, for the open market and for auction. If you go ahead, we handle the photographs, the listing, viewings, offers and the sale through to completion."],
    ["How can I sell my house fast in Birmingham or Solihull?", 'A realistic price from the first day and having your paperwork ready do the most to speed up a sale. If speed matters more than the last pound, auction gives you a fixed date. Our guide on <a href="/guides/how-to-sell-a-property-fast">how to sell a property fast</a> goes through the options.'],
    ["What should I know about selling a house in Staffordshire in 2026?", 'Prices and demand vary a lot from town to town and even street to street, so look at recent sold prices for your own postcode before you settle on a price. Our <a href="/price-guide">price guide</a> shows them for free.']],
};
function gqHtml(path, band) {
  const list = GQ[path];
  const strip = (s) => s.replace(/<[^>]+>/g, "");
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: list.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: strip(q[1]) } })) };
  const qa = list.map((q) => "<h3>" + q[0] + "</h3><p>" + q[1] + "</p>").join("");
  return { open: '<section class="gq' + (band ? " gq-band" : "") + '" id="gr-qa" aria-labelledby="gr-qa-h">' + (band ? '<div class="gq-in">' : "") + '<h2 id="gr-qa-h">Questions people ask</h2>' + qa,
    ld: '<script type="application/ld+json">' + JSON.stringify(ld).split("</").join("<\\/") + "</script>", close: (band ? "</div>" : "") + "</section>" };
}
function gqAfter(h, path) {
  if (!GQ[path] || h.includes('id="gr-qa"') || h.includes('id=\\"gr-qa\\"')) return h;
  const REL = '<section class="related">', ART = "</article>", FOOT = '<footer id="ae-foot"', TFOOT = '<footer id=\\"ae-foot\\"';
  // Only one FAQ list per page may be marked up for search engines.
  const hasFaq = /"@type":\s*"FAQPage"/.test(h) || /\\"@type\\":\s*\\"FAQPage\\"/.test(h);
  if (grCount(h, TFOOT) === 1 && grCount(h, FOOT) === 1) {
    // Bundler page: a band above the footer, in the page and in its template.
    const q = gqHtml(path, true), sec = q.open + q.close;
    const t = h.indexOf(TFOOT); h = h.slice(0, t) + grTpl(sec) + h.slice(t);
    const TH = "<\\u002Fhead>"; if (grCount(h, TH) === 1) { const th = h.indexOf(TH); h = h.slice(0, th) + grTpl(GQ_CSS) + h.slice(th); }
    const f = h.lastIndexOf(FOOT); h = h.slice(0, f) + sec + h.slice(f);
    if (!hasFaq) h = grHead(h, q.ld.replace("<script ", '<script id="gr-qa-ld" '), "gr-qa-ld");
    return grHead(h, GQ_CSS, "gq-css");
  }
  const at = grCount(h, REL) === 1 ? h.indexOf(REL) : grCount(h, ART) === 1 ? h.indexOf(ART) : -1;
  if (at < 0) return h;
  const q = gqHtml(path, false);
  h = h.slice(0, at) + "<!--gr-->" + q.open + (hasFaq ? "" : q.ld) + q.close + "<!--/gr-->" + h.slice(at);
  return grHead(h, GQ_CSS, "gq-css");
}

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

// ---- Growth v1.1: rents and yields for investors on the local auction pages (/property-auction-<town>) ----
// The figures are kept by the report pages' Worker (assured-reports) and reached over the service binding REPORTS
// (Worker settings: Bindings, Service binding, name REPORTS, service assured-reports). With no binding, a slow
// answer or nothing to show, the page is served exactly as before.
const GI_MEM = new Map();
async function giFetch(slug) {
  const hit = GI_MEM.get(slug);
  if (hit && Date.now() - hit.at < 600000) return hit.v;
  let v = "";
  try {
    if (GR_ENV && GR_ENV.REPORTS) {
      const r = await Promise.race([GR_ENV.REPORTS.fetch("https://assuredestates.co.uk/house-prices/frag/invest/" + slug), new Promise((done) => setTimeout(() => done(null), 1500))]);
      if (r && r.status === 200) { const t = await r.text(); if (t.startsWith('<section class="gi"') && t.endsWith("</section>") && t.length < 20000) v = t; }
      else if (!r || r.status !== 204) return "";          // a failure is not remembered: the next view tries again
    }
  } catch (e) { return ""; }
  GI_MEM.set(slug, { at: Date.now(), v });
  return v;
}
async function giAfter(h, path) {
  const m = /^\/property-auction-([a-z-]+)$/.exec(path), ART = "</article>";
  if (!m || !GR_TOWNS[m[1]] || h.includes('<section class="gi"') || grCount(h, ART) !== 1) return h;
  const frag = await giFetch(m[1]);
  if (!frag) return h;
  const at = h.indexOf(ART);
  return h.slice(0, at) + "<!--gr-->" + frag + "<!--/gr-->" + h.slice(at);
}

// ---- Growth v1.1: a copy of the instant valuation by email ----
// After the estimate is shown, the page asks for a copy to be emailed to the address the visitor has just given.
// Rules: the email is only ever built here from the postcode, type and bedrooms (no text from the visitor goes into
// it), it needs the ticket that the estimate address hands out after the security check (good for 20 minutes, for
// that one property), one email per ticket and three a day per address. It is sent through the same Google Apps
// Script as the other website emails (RG_SCRIPT, action "mail"), so replies go to enquiries@.
const GE_TTL = 20 * 60;
const geB64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function geSign(text) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode("ge1:" + RG_TS_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return geB64(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text)));
}
async function geTicket(pc, type, beds, now) { const exp = Math.floor(now / 1000) + GE_TTL; return exp + "." + (await geSign([pc, type, beds, exp].join("|"))); }
async function geCheck(tk, pc, type, beds, now) {
  const m = /^(\d{9,11})\.([A-Za-z0-9_-]{43})$/.exec(String(tk || ""));
  if (!m || +m[1] < now / 1000 || +m[1] > now / 1000 + GE_TTL + 60) return false;
  const want = await geSign([pc, type, beds, m[1]].join("|"));
  let diff = want.length ^ m[2].length; for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ m[2].charCodeAt(i % m[2].length);
  return diff === 0;
}
// Best-effort counters in Cloudflare's cache: true when `key` has been seen `max` times within `secs`.
async function geSeen(key, max, secs) {
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  if (!cache) return false;
  const rq = new Request("https://assuredestates.co.uk/__gr/ge/" + encodeURIComponent(key));
  let n = 0; try { const hit = await cache.match(rq); if (hit) n = parseInt(await hit.text(), 10) || 0; } catch (e) {}
  if (n >= max) return true;
  try { await cache.put(rq, new Response(String(n + 1), { headers: { "cache-control": "public, max-age=" + secs } })); } catch (e) {}
  return false;
}
const GE_T = { D: "detached", S: "semi-detached", T: "terraced", F: "flat" };
const geGbp = (n) => "\u00a3" + Math.round(n).toLocaleString("en-GB");
const geEsc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const geWhen = (m) => (m === 12 ? "the last 12 months" : m === 24 ? "the last two years" : "the last three years");
// The email itself: { subject, text, html }. o is what gvEstimate returns (with o.est set).
function geMail(o, type, beds, follow) {
  const e = o.est, T = GE_T[type], D = o.pc.split(" ")[0], site = "https://assuredestates.co.uk";
  const home = (beds ? beds + " bedroom " : "") + T + " home at " + o.pc;
  const basis = "This is the middle price of " + e.n + " " + T + " homes" + (e.beds ? " with " + beds + (beds === "1" ? " bedroom" : " bedrooms") : "") + " sold within a quarter of a mile in " + geWhen(e.months) + ", with the range most of them sold within. It cannot see inside your home, so size, condition and the exact street can move it either way.";
  const comps = (e.comps || []).map((c) => { const d = new Date(c.date + "T12:00:00Z"); return [c.addr, d.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }) + (c.beds ? ", " + c.beds + " bed" : ""), geGbp(c.price)]; });
  const facts = [];
  if (o.asking) facts.push(o.asking.n + " " + T + " homes with " + o.asking.beds + (o.asking.beds === 1 ? " bedroom" : " bedrooms") + " are for sale within a quarter of a mile, asking " + geGbp(o.asking.lo) + (o.asking.hi > o.asking.lo ? " to " + geGbp(o.asking.hi) : "") + ". Asking prices are what sellers hope for, not what buyers paid.");
  if (o.market && o.market.forSale) facts.push("In " + o.market.area + " there are " + o.market.forSale + " homes for sale" + (o.market.sstc ? ", " + o.market.sstc + " of them already sold subject to contract" : "") + (o.market.perMonth ? ", and about " + o.market.perMonth + " sell each month" : "") + ".");
  const report = GR_REPORTS ? site + "/house-prices/" + D.toLowerCase() : site + "/price-guide";
  const foot = "You are getting this email because you asked for an instant valuation on assuredestates.co.uk. " + (follow ? "You also ticked the box asking for one follow-up email in about a week. It will carry an unsubscribe link, or reply to this email and we will stop it." : "We have not added you to a mailing list.") + " Reply to this email or call 0121 815 0208, Monday to Saturday, 8am to 6pm.";
  const legal = "Assured Estates is a trading name of Assured Estates Group Limited, company number 17612381. Registered office: Osbourne Suite, 2.08 Imperial and Whitehall, 23 Colmore Row, Birmingham, B3 2BS." + (o.src === "pd" ? " Sold prices from HM Land Registry and market figures from online property listings." : "") + " Contains HM Land Registry data \u00a9 Crown copyright and database right 2026, licensed under the Open Government Licence v3.0. An online estimate is a guide, not a formal valuation.";
  const subject = "Your instant valuation for " + o.pc;
  const text = ["Your instant valuation", "", "For a " + home + ".", "", "Estimate: " + geGbp(e.lo) + " to " + geGbp(e.hi), "Typical for similar homes nearby: about " + geGbp(e.mid), "", basis, ""]
    .concat(comps.length ? ["Recent " + T + " sales within a quarter of a mile:"].concat(comps.map((c) => "- " + c[0] + " (" + c[1] + "): " + c[2]), [""]) : [])
    .concat(facts.length ? facts.concat([""]) : [])
    .concat(["Turn this into a figure you can rely on: book a free valuation visit at " + site + "/sell#form", "Sold prices street by street in " + D + ": " + report, "", foot, "", legal]).join("\n");
  const p = (t, st) => '<p style="margin:0 0 14px;font-size:16px;line-height:1.55;color:#22262B' + (st || "") + '">' + t + "</p>";
  const html = '<div style="max-width:600px;margin:0 auto;padding:24px 20px;font-family:Arial,Helvetica,sans-serif;color:#22262B">'
    + '<p style="margin:0 0 18px;font-size:14px;letter-spacing:.12em;font-weight:bold;color:#22262B">ASSURED ESTATES</p>'
    + '<h1 style="margin:0 0 8px;font-size:24px;line-height:1.25;color:#12213F">Your instant valuation</h1>' + p("For a " + geEsc(home) + ".")
    + '<div style="margin:0 0 16px;padding:18px 20px;border:1px solid #D8DDE2;background:#F5F6F7"><p style="margin:0;font-size:30px;line-height:1.2;font-weight:bold;color:#12213F">' + geGbp(e.lo) + " to " + geGbp(e.hi) + '</p><p style="margin:6px 0 0;font-size:16px;color:#22262B">Typical for similar homes nearby: about ' + geGbp(e.mid) + "</p></div>"
    + p(geEsc(basis))
    + (comps.length ? '<h2 style="margin:22px 0 8px;font-size:18px;color:#12213F">Recent ' + T + ' sales within a quarter of a mile</h2><table role="presentation" style="width:100%;border-collapse:collapse;margin:0 0 16px">' + comps.map((c) => '<tr><td style="padding:9px 0;border-top:1px solid #E4E7EA;font-size:15px;line-height:1.4">' + geEsc(c[0]) + '<br><span style="font-size:13px;color:#5B5E66">' + geEsc(c[1]) + '</span></td><td style="padding:9px 0;border-top:1px solid #E4E7EA;font-size:15px;font-weight:bold;text-align:right;white-space:nowrap">' + c[2] + "</td></tr>").join("") + "</table>" : "")
    + facts.map((f) => p(geEsc(f))).join("")
    + '<p style="margin:22px 0 18px"><a href="' + site + '/sell#form" style="display:inline-block;padding:13px 22px;background:#12213F;color:#ffffff;font-size:16px;font-weight:bold;text-decoration:none">Book a free valuation visit</a></p>'
    + p('We look round, compare your home with the sales near it and send a written valuation within 72 hours of the visit. No obligation. See <a href="' + report + '" style="color:#1E3A6E">sold prices street by street in ' + D + "</a>.")
    + p(geEsc(foot), ";font-size:13px;color:#5B5E66") + p(geEsc(legal), ";font-size:12px;color:#5B5E66") + "</div>";
  return { subject, text, html };
}
async function geRoute(request) {
  const reply = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
  try {
    if (typeof RG_TS_SECRET !== "string" || typeof RG_SCRIPT !== "string" || typeof RG_KEY !== "string") return reply({ error: "off" }, 503);
    if (!/application\/json/i.test(request.headers.get("content-type") || "") || +(request.headers.get("content-length") || 0) > 2000) return reply({ error: "bad" }, 400);
    const d = await request.json(), now = Date.now();
    const email = String(d.email || "").trim(), type = String(d.type || ""), beds = String(d.beds || "");
    const v = String(d.postcode || "").toUpperCase().replace(/[^A-Z0-9]/g, ""), m = ENG_PC_RE.exec(v);
    if (!m || !GV_TYPES[type] || !/^([1-4]|5\+)$/.test(beds) || email.length > 120 || !/^[^@\s<>",;]+@[^@\s<>",;]+\.[a-z]{2,}$/i.test(email)) return reply({ error: "bad" }, 400);
    const pc = m[1] + " " + m[2];
    if (!(await geCheck(d.tk, pc, type, beds, now))) return reply({ error: "ticket" }, 403);
    if (await geSeen("t:" + String(d.tk).slice(-43), 1, GE_TTL + 120)) return reply({ error: "sent" }, 409);
    if (await geSeen("e:" + email.toLowerCase() + ":" + new Date(now).toISOString().slice(0, 10), 3, 86400)) return reply({ error: "limit" }, 429);
    const o = await gvEstimate(pc, type, beds, new Date(now));
    if (!o || !o.ok || !o.est) return reply({ error: "none" }, 404);
    const follow = d.follow === true && (await gfuBook({ e: email, pc, t: type, b: beds, lo: o.est.lo, hi: o.est.hi, n: o.est.n, m: o.est.months }, now));
    const mail = geMail(o, type, beds, follow);
    const r = await fetch(RG_SCRIPT, { method: "POST", redirect: "follow", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: RG_KEY, action: "mail", to: email, subject: mail.subject, text: mail.text, html: mail.html }) });
    const j = await r.json().catch(() => null);
    return j && j.ok ? reply({ ok: true, follow: !!follow }) : reply({ error: "send" }, 502);
  } catch (e) { return reply({ error: "server" }, 500); }
}

// ---- Growth v1.2: one follow-up email a week later, only for visitors who ticked the box ----
// The report pages' Worker (assured-reports, service binding REPORTS) keeps the short list and the unsubscribe
// link, and posts each one back here when it is due; this Worker builds and sends the email. Messages between the
// two are signed with a key made from the secret both hold (PROPERTYDATA_KEY). See reports-worker/src/followup.js.
async function gfuSign(text) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode("fu1:" + GR_ENV.PROPERTYDATA_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return geB64(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text)));
}
// Books the follow-up. True only when the list has taken it (false if that address unsubscribed or already has one).
async function gfuBook(item, now) {
  try {
    if (!GR_ENV || !GR_ENV.REPORTS || !GR_ENV.PROPERTYDATA_KEY) return false;
    const ts = Math.floor(now / 1000), text = JSON.stringify(item);
    const r = await Promise.race([GR_ENV.REPORTS.fetch("https://assuredestates.co.uk/house-prices/fu/add", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ts, item: text, sig: await gfuSign(ts + "|" + text) }) }), new Promise((done) => setTimeout(() => done(null), 2500))]);
    const j = r && r.ok ? await r.json().catch(() => null) : null;
    return !!(j && j.ok && j.booked);
  } catch (e) { return false; }
}
// The email: { subject, text, html }, built only from checked fields.
function gfuMail(x) {
  const T = GE_T[x.t], D = x.pc.split(" ")[0], site = "https://assuredestates.co.uk";
  const home = x.b + " bedroom " + T + " home at " + x.pc, range = geGbp(x.lo) + " to " + geGbp(x.hi);
  const report = GR_REPORTS ? site + "/house-prices/" + D.toLowerCase() : site + "/price-guide";
  const subject = "Your " + D + " valuation, one week on";
  const intro = "A week ago you asked us for an instant valuation of your " + home + ". You ticked the box asking us to follow up once, so here we are.";
  const basis = "That figure came from " + x.n + " similar " + (x.n === 1 ? "home" : "homes") + " sold within a quarter of a mile. It is a fair starting point, but it could not see inside your home. The kitchen, an extension, the condition and the exact street can each move the price by thousands, in either direction.";
  const steps = [
    ["Get an exact figure.", "We visit, look round and send a written valuation within 72 hours. It is free and you are under no obligation to sell with us.", site + "/sell#form", "Book a free valuation visit"],
    ["Check your own street.", "See what homes on your street and in " + D + " have sold for.", report, "Sold prices in " + D],
    ["Compare your options.", "Estate agency or auction? Our two-minute check shows which suits your home and your timescale.", site + "/which-route", "The two-minute check"],
  ];
  const later = "Not ready yet? That is fine. Reply to this email or call 0121 815 0208 whenever you are, Monday to Saturday, 8am to 6pm.";
  const foot = "This is the only follow-up we will send. You asked for it when you got your instant valuation on assuredestates.co.uk.";
  const legal = "Assured Estates is a trading name of Assured Estates Group Limited, company number 17612381. Registered office: Osbourne Suite, 2.08 Imperial and Whitehall, 23 Colmore Row, Birmingham, B3 2BS. Sold prices from HM Land Registry. An online estimate is a guide, not a formal valuation.";
  const text = ["Your valuation, one week on", "", intro, "", "Our online estimate was " + range + ".", "", basis, "", "Three things worth doing next"]
    .concat(steps.map((s, i) => (i + 1) + ". " + s[0] + " " + s[1] + " " + s[3] + ": " + s[2]))
    .concat(["", later, "", foot + " Unsubscribe and we will not send it again: " + x.stop, "", legal]).join("\n");
  const p = (t, st) => '<p style="margin:0 0 14px;font-size:16px;line-height:1.55;color:#22262B' + (st || "") + '">' + t + "</p>";
  const a = (u, t) => '<a href="' + geEsc(u) + '" style="color:#1E3A6E">' + geEsc(t) + "</a>";
  const html = '<div style="max-width:600px;margin:0 auto;padding:24px 20px;font-family:Arial,Helvetica,sans-serif;color:#22262B">'
    + '<p style="margin:0 0 18px;font-size:14px;letter-spacing:.12em;font-weight:bold;color:#22262B">ASSURED ESTATES</p>'
    + '<h1 style="margin:0 0 8px;font-size:24px;line-height:1.25;color:#12213F">Your valuation, one week on</h1>' + p(geEsc(intro))
    + '<div style="margin:0 0 16px;padding:18px 20px;border:1px solid #D8DDE2;background:#F5F6F7"><p style="margin:0;font-size:14px;color:#5B5E66">Our online estimate was</p><p style="margin:4px 0 0;font-size:30px;line-height:1.2;font-weight:bold;color:#12213F">' + range + "</p></div>"
    + p(geEsc(basis))
    + '<h2 style="margin:22px 0 8px;font-size:18px;color:#12213F">Three things worth doing next</h2>'
    + steps.map((s, i) => p("<b>" + (i + 1) + ". " + geEsc(s[0]) + "</b> " + geEsc(s[1]) + (i ? " " + a(s[2], s[3]) + "." : ""), ";margin:0 0 10px")).join("")
    + '<p style="margin:22px 0 18px"><a href="' + site + '/sell#form" style="display:inline-block;padding:13px 22px;background:#12213F;color:#ffffff;font-size:16px;font-weight:bold;text-decoration:none">Book a free valuation visit</a></p>'
    + p(geEsc(later))
    + p(geEsc(foot) + " " + a(x.stop, "Unsubscribe") + " and we will not send it again.", ";font-size:13px;color:#5B5E66") + p(geEsc(legal), ";font-size:12px;color:#5B5E66") + "</div>";
  return { subject, text, html };
}
// POST /instant-valuation/follow-up: only the report pages' Worker can call it (signed, fresh), one email per address a day.
async function gfuRoute(request) {
  const reply = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
  try {
    if (!GR_ENV || !GR_ENV.PROPERTYDATA_KEY || typeof RG_SCRIPT !== "string" || typeof RG_KEY !== "string") return reply({ error: "off" }, 503);
    if (+(request.headers.get("content-length") || 0) > 3000) return reply({ error: "bad" }, 400);
    const d = await request.json(), now = Date.now();
    if (!d || typeof d.item !== "string" || d.item.length > 1500 || typeof d.sig !== "string" || !Number.isFinite(+d.ts) || Math.abs(now / 1000 - +d.ts) > 300) return reply({ error: "bad" }, 403);
    const want = await gfuSign(+d.ts + "|" + d.item);
    let diff = want.length ^ d.sig.length; for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ d.sig.charCodeAt(i % (d.sig.length || 1));
    if (diff !== 0) return reply({ error: "bad" }, 403);
    const x = JSON.parse(d.item), num = (v, lo, hi) => Number.isFinite(+v) && +v >= lo && +v <= hi;
    const okPc = ENG_PC_RE.exec(String(x.pc || "").replace(/[^A-Z0-9]/g, ""));
    if (!x || String(x.e || "").length > 120 || !/^[^@\s<>",;]+@[^@\s<>",;]+\.[a-z]{2,}$/i.test(String(x.e || "")) || !okPc || okPc[1] + " " + okPc[2] !== x.pc || !GE_T[x.t] || !/^([1-4]|5\+)$/.test(String(x.b || ""))
      || !num(x.lo, 1000, 5e7) || !num(x.hi, 1000, 5e7) || !num(x.n, 1, 500) || !/^https:\/\/assuredestates\.co\.uk\/house-prices\/fu\/stop\?h=[0-9a-f]{40}&s=[A-Za-z0-9_-]{43}$/.test(String(x.stop || ""))) return reply({ error: "bad" }, 400);
    if (await geSeen("fu:" + x.stop.slice(-43), 1, 86400)) return reply({ ok: true, already: true });
    const mail = gfuMail({ e: x.e, pc: x.pc, t: x.t, b: String(x.b), lo: +x.lo, hi: +x.hi, n: Math.round(+x.n), stop: x.stop });
    const r = await fetch(RG_SCRIPT, { method: "POST", redirect: "follow", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: RG_KEY, action: "mail", to: x.e, subject: mail.subject, text: mail.text, html: mail.html }) });
    const j = await r.json().catch(() => null);
    return j && j.ok ? reply({ ok: true }) : reply({ error: "send" }, 502);
  } catch (e) { return reply({ error: "server" }, 500); }
}

// One line in the privacy notice about the follow-up email (the notice already covers emails sent with consent).
function gfuPrivacy(h, p) {
  if (p !== "/privacy" || h.includes('id="gfu-p"')) return h;
  const at = "<li>To send you new listings, auction catalogues and news: <b>consent</b>";
  if (grCount(h, at) !== 1) return h;
  return h.replace(at, () => '<li id="gfu-p">To send you one follow-up email about a week after an instant online valuation, only if you tick the box asking for it: <b>consent</b>. We keep your email address for this for up to two weeks, and you can stop it with the unsubscribe link in the email or by telling us.</li>' + at);
}

// ---- Growth v1.1: words in the text link to their pages (thanby 20 Dec 2026: "if i click porpeorty acutions it
// should take me to that page") ----
// In the running text of an article, the first mention of a subject that has its own page becomes an ordinary,
// visible link to it. Kept modest so pages still read well: at most GX_MAX new links a page, one per target, never
// to the page itself or to a page the text already links to, and never inside a heading, a link, a button, a form,
// a table or a calculator. Only whole phrases are matched.
const GX_MAX = 6;
const GX_LINKS = [
  ["/auctions", ["property auctions", "property auction", "online auctions", "online auction"]],
  ["/estate-agency", ["estate agency service", "estate agency"]],
  ["/instant-valuation", ["instant online valuation", "instant valuation", "online valuation"]],
  ["/sell#form", ["free written valuation", "free valuation", "valuation visit"]],
  ["/fees", ["our fees", "estate agent fees", "estate agency fees"]],
  ["/calculators/stamp-duty-calculator", ["stamp duty land tax", "stamp duty"]],
  ["/calculators/rental-yield-calculator", ["rental yield", "gross yield"]],
  ["/calculators/auction-buying-costs", ["costs of buying at auction", "auction buying costs"]],
  ["/guides/what-is-in-an-auction-legal-pack", ["auction legal pack", "legal pack"]],
  ["/guides/guide-price-vs-reserve-price", ["reserve price", "guide price"]],
  ["/guides/bridging-loans-and-auction-finance", ["bridging loans", "bridging loan", "auction finance", "bridging finance"]],
  ["/guides/conveyancing-for-sellers", ["conveyancing"]],
  ["/guides/exchange-and-completion-explained", ["exchange of contracts", "exchange and completion"]],
  ["/guides/capital-gains-tax-when-you-sell", ["capital gains tax"]],
  ["/probate-valuation", ["probate valuation"]],
  ["/probate-property-auction", ["probate property", "probate sale", "probate sales"]],
  ["/landlords-and-investors", ["buy-to-let investors", "landlords and investors"]],
  ["/developers-and-land", ["development land", "development sites", "development site"]],
  ["/properties/commercial", ["commercial property for sale", "commercial properties"]],
  ["/price-guide", ["sold prices", "sold price"]],
  ["/market-reports", ["house price reports", "house prices"]],
  ["/which-route", ["estate agency or auction", "auction or estate agent"]],
  ["/our-promise", ["our 12 promises", "our promises"]],
  ["/areas", ["areas we cover"]],
  ["/glossary", ["glossary"]],
];
let GX_RE = null, GX_TO = null;
function gxBuild() {
  GX_TO = {}; const all = [];
  for (const [to, ps] of GX_LINKS) for (const p of ps) { GX_TO[p] = to; all.push(p); }
  // Towns that have their own estate agency page.
  for (const slug of Object.keys(GR_TOWNS)) { const n = GR_TOWNS[slug]; if (n.length > 4) { GX_TO["estate agents in " + n.toLowerCase()] = "/estate-agents-" + slug; all.push("estate agents in " + n.toLowerCase()); } }
  all.sort((a, b) => b.length - a.length);
  GX_RE = new RegExp("(^|[^A-Za-z0-9-])(" + all.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?![A-Za-z0-9-])", "gi");
}
const GX_SKIP = /^(a|h1|h2|h3|h4|h5|h6|button|script|style|form|label|select|option|textarea|table|summary|nav|aside|figure|figcaption|svg|code|template|noscript)$/;
function gxAfter(h, path) {
  if (path === "/" || /^\/(privacy|cookies|terms|terms-of-business|auction-terms|legal|complaints|anti-money-laundering|anti-harassment|accessibility|register|contact|account|properties|sold)(\/|$)/.test(path)) return h;
  const a0 = h.indexOf("<article"), a1 = h.indexOf("</article>");
  if (a0 < 0 || a1 < a0 || grCount(h, "</article>") !== 1 || h.includes(' class="gx"')) return h;
  if (!GX_RE) gxBuild();
  const art = h.slice(a0, a1), have = new Set(), self = path.replace(/#.*$/, "");
  art.replace(/<a\b[^>]*\shref="([^"#?]*)/g, (x, u) => { have.add(u.replace(/^https:\/\/assuredestates\.co\.uk/, "").replace(/\/$/, "") || "/"); return x; });
  const parts = art.split(/(<[^>]+>)/), stack = [];
  let added = 0, inText = 0, skip = 0;
  for (let i = 0; i < parts.length && added < GX_MAX; i++) {
    const s = parts[i];
    if (!s) continue;
    if (s[0] === "<") {
      const m = /^<(\/?)([a-zA-Z0-9]+)/.exec(s);
      if (!m || /\/>$/.test(s) || /^(br|img|hr|input|meta|link|source|wbr)$/i.test(m[2])) continue;
      const tag = m[2].toLowerCase(), off = GX_SKIP.test(tag) || /\sclass="[^"]*\b(gc|gf|gl|gq|gi|cta|crumbs|toc|box|iv|rp)[\w-]*/.test(s) || /<!--/.test(s);
      if (!m[1]) { stack.push([tag, off]); if (off) skip++; if (tag === "p" || tag === "li") inText++; }
      else { for (let k = stack.length - 1; k >= 0; k--) { const t = stack.pop(); if (t[1]) skip--; if (t[0] === "p" || t[0] === "li") inText--; if (t[0] === tag) break; } }
      continue;
    }
    if (skip > 0 || inText <= 0 || s.length < 12) continue;
    let done = false;
    parts[i] = s.replace(GX_RE, (all, pre, phrase) => {
      if (done || added >= GX_MAX) return all;
      const to = GX_TO[phrase.toLowerCase()], bare = to.replace(/#.*$/, "");
      if (!to || bare === self || have.has(bare)) return all;
      have.add(bare); added++; done = true;                              // one new link in any one run of text
      return pre + '<a class="gx" href="' + to + '">' + phrase + "</a>";
    });
  }
  return added ? h.slice(0, a0) + parts.join("") + h.slice(a1) : h;
}

// ---- Growth v1.3: visitor counter ----
// Every page carried an Umami website id that is not in the company's Umami account (admin@), so that account
// showed no visits at all. This swaps the id for the account's own website, and records a few signs of
// engagement (how far people scroll, maps opened, calculators used) so time on page can be judged.
// Undo: remove gmAfter from grAfter. The old id's own history is not touched.
const GM_OLD = "5fb44a8c-5016-4e12-b092-5697e3657daf", GM_NEW = "4cf97075-95af-4d61-8f9d-fbca6ba80e58";
const GM_JS = '<script id="gm-js">(' + function () {
  var W = window, D = document; if (W.__aeGm) return; W.__aeGm = 1;
  var done = {};
  function t(n) { if (done[n]) return; done[n] = 1; try { if (W.umami) W.umami.track(n, { page: location.pathname }); } catch (e) {} }
  function depth() {
    var el = D.documentElement, max = el.scrollHeight - W.innerHeight; if (max < 400) return;
    var f = (W.pageYOffset || el.scrollTop) / max;
    if (f >= 0.5) t("Scrolled halfway"); if (f >= 0.9) { t("Scrolled to the end"); W.removeEventListener("scroll", depth); }
  }
  W.addEventListener("scroll", depth, { passive: true });
  D.addEventListener("click", function (e) {
    var x = e.target && e.target.closest ? e.target.closest("[data-rp-map],[data-rp-sv],[data-rp-svh],details>summary,.rp-show") : null; if (!x) return;
    if (x.hasAttribute("data-rp-map")) t("Map opened"); else if (x.hasAttribute("data-rp-sv") || x.hasAttribute("data-rp-svh")) t("Street View opened");
    else if (x.tagName === "SUMMARY") t("Section opened"); else t("Table expanded");
  });
  D.addEventListener("input", function (e) { if (e.target && e.target.closest && e.target.closest(".gc")) t("Calculator used"); });
  setTimeout(function () { t("Stayed 30 seconds"); }, 30000);
}.toString() + ")();</script>";
function gmAfter(h) {
  h = h.split('data-website-id="' + GM_OLD + '"').join('data-website-id="' + GM_NEW + '"');
  if (h.indexOf('id="gm-js"') < 0) h = h.replace("</body>", GM_JS + "</body>");
  return h;
}

// ---- Growth v1.4: SEO plan, batch one (21 Dec 2026) ----
// thanby said yes at 12:16 UK on 21 Dec 2026 to building from the SEO plan
// (https://claude.ai/artifact/8EZz2MrQ7kp7AoUUcVTC4C): one page per search, quick wins, answer-box
// paragraphs and shorter titles. Everything here rewrites the main Worker's finished HTML for a fixed
// list of addresses; nothing is changed for any other page.

// Titles Google cuts off past about 60 characters. Explicit choices first, then two safe rules.
const GS_TITLES = {
  "/": "Estate Agents and Property Auctions | Assured Estates",
  "/auctions": "Property Auctions in Staffordshire and the Midlands",
  "/auctions/buying-guide": "How to Buy a Property at Auction: Step by Step",
  "/calculators/auction-buying-costs": "Auction Buying Costs Calculator: Fees and Stamp Duty",
  "/calculators/stamp-duty-calculator": "Stamp Duty Calculator for England: 2026 Rates",
  "/commercial": "Sell Commercial Property in Staffordshire | Assured Estates",
  "/contact": "Contact Us: Phone, WhatsApp and Email | Assured Estates",
  "/developers-and-land": "Sell Land and Development Sites | Assured Estates",
  "/estate-agents-staffordshire": "Independent Estate Agents in Staffordshire",
  "/estate-agents-kidsgrove": "Estate Agents in Kidsgrove and Talke | Assured Estates",
  "/estate-agents-madeley-and-betley": "Estate Agents in Madeley and Betley | Assured Estates",
  "/estate-agents-silverdale": "Estate Agents in Silverdale and Knutton | Assured Estates",
  "/estate-agents-westlands": "Estate Agents in Westlands and Thistleberry",
  "/estate-agents-four-oaks": "Estate Agents in Four Oaks, Sutton Coldfield",
  "/estate-agents-wednesfield": "Estate Agents in Wednesfield, Wolverhampton",
  "/estate-agents-shirley": "Estate Agents in Shirley, Solihull | Assured Estates",
  "/glossary": "Property Glossary: Selling, Buying and Auction Terms",
  "/guides": "Property Guides: Selling, Buying and Auctions",
  "/guides/after-the-hammer-falls": "After the Hammer Falls: Deposit, Exchange and Completion",
  "/guides/beware-of-quick-sale-companies": "Quick House Sale Companies: Risks and Alternatives",
  "/guides/capital-gains-tax-when-you-sell": "Capital Gains Tax When You Sell a Rental or Inherited Home",
  "/guides/choosing-the-right-survey": "Which House Survey Do I Need? RICS Levels Explained",
  "/guides/cost-of-holding-an-empty-property": "What Does an Empty House Cost Each Month?",
  "/guides/estate-agent-fees-solihull-compared": "Estate Agent Fees in Solihull Compared",
  "/guides/funding-options-at-a-glance": "Property Finance Compared: Cash, Mortgage or Bridging",
  "/guides/handling-offers": "How to Handle Offers on Your House",
  "/guides/is-auction-right-for-my-property": "Should I Sell at Auction or With an Estate Agent?",
  "/guides/leasehold-flats-extra-checks": "Buying a Leasehold Flat: Lease, Ground Rent and Charges",
  "/guides/legal-pack-checklist-for-buyers": "Auction Legal Pack Checklist: 10 Checks Before You Bid",
  "/guides/paperwork-before-marketing": "Documents You Need to Sell a House",
  "/guides/preparing-your-home-for-viewings": "Preparing Your Home for Viewings",
  "/guides/property-auctions-stoke-on-trent": "Property Auctions in Stoke-on-Trent: Is It Right for You?",
  "/guides/refurbishment-and-development-finance": "Refurbishment and Development Finance Explained",
  "/guides/selling-a-development-site-with-planning": "Selling Land With Planning Permission",
  "/guides/selling-a-house-flat-or-hmo": "Selling a House, Flat or HMO: What Each Sale Involves",
  "/guides/selling-a-house-with-structural-problems": "Selling a House With Structural Problems",
  "/guides/selling-a-property-that-needs-refurbishment": "Selling a House That Needs Renovation",
  "/guides/selling-an-hmo-birmingham": "Selling an HMO in Birmingham: Licensing and Article 4",
  "/guides/selling-an-inherited-property": "Selling an Inherited Property: Keep, Let or Sell?",
  "/guides/selling-before-probate-is-granted": "Can I Sell a House Before Probate Is Granted?",
  "/guides/selling-land-without-planning": "Selling Land Without Planning: Hope Value and Overage",
  "/guides/selling-situations": "Selling Situations: Divorce, Probate and More",
  "/guides/special-conditions-and-hidden-costs": "Special Conditions and Hidden Auction Costs",
  "/guides/traditional-vs-modern-method-auction": "Traditional vs Modern Method of Auction",
  "/landlords-and-investors": "Selling a Rental Property or Portfolio | Assured Estates",
  "/our-promise": "Our Promise: 12 Commitments to Every Seller",
  "/probate-property-auction": "Probate Property Auction for Inherited Homes",
  "/sold": "Recently Sold Homes and Commercial Property",
  // Search Console 21 Dec 2026 (28 days to 19 Dec): words people searched with, put in the title.
  "/estate-agents-stoke-on-trent": "Independent Estate Agents in Stoke-on-Trent",
  "/guides/auction-seller-fees-compared": "How Much Does It Cost to Auction a House? Seller Fees",
  "/guides/first-time-buyer-guide": "What Is a First-Time Buyer? A Plain-English Guide",
  "/guides/how-to-buy-a-house-step-by-step": "How to Buy a House in England: Step by Step",
};
function gsTitle(p, cur) {
  if (GS_TITLES[p]) return GS_TITLES[p];
  if (cur.length <= 60) return null;
  let m;
  if ((m = /^Estate agents in (.+?): clear fees, no sale no fee( \| Assured Estates)?$/.exec(cur))) {
    const t = "Estate Agents in " + m[1] + " | Assured Estates";
    return t.length <= 60 ? t : "Estate Agents in " + m[1];
  }
  if ((m = /^Sell your house at auction in (.+?) \| Assured Estates$/.exec(cur))) return "Sell Your House at Auction in " + m[1];
  if (/ \| Assured Estates$/.test(cur)) { const t = cur.replace(/ \| Assured Estates$/, ""); if (t.length <= 60) return t; }
  return null;
}

// Descriptions over 160 characters, trimmed to one sentence and a reason to click.
const GS_DESCS = {
  "/guides/property-auctions-stoke-on-trent": "Property auctions in Stoke-on-Trent: which homes suit auction, local sold prices, how long it takes and what it costs.",
  "/areas": "Areas we cover across Staffordshire and the Midlands, with local sold prices and every fee published.",
  "/auctions/appraisal": "Free auction appraisal for property in Staffordshire and the Midlands: what it could achieve, with every cost up front.",
  "/auctions/buying-guide": "How to buy at our online auctions: registering, the legal pack, bidding, the deposit and completion, with every cost.",
  "/auctions/commercial": "Commercial auction lots in Staffordshire and the Midlands: shops, offices, industrial units and land. Every cost shown.",
  "/commercial": "Sell a shop, office, mixed-use building or land: a free written appraisal and a clear choice of agency or auction.",
  "/estate-agents-burton-upon-trent": "Estate agents in Burton upon Trent, Branston and Uttoxeter. Every fee published and a free written valuation.",
  "/estate-agents-dudley": "Estate agents in Dudley, Stourbridge, Halesowen and Sedgley. Every fee published and a free written valuation.",
  "/estate-agents-leamington-spa": "Estate agents in Leamington Spa, Warwick and Whitnash. Every fee published and a free written valuation.",
  "/estate-agents-newcastle-under-lyme": "Estate agents in Newcastle-under-Lyme, Kidsgrove and Keele. Every fee published and a free written valuation.",
  "/estate-agents-stafford": "Estate agents in Stafford and Stone. Every fee published, a free written valuation and one named contact.",
  "/estate-agents-staffordshire": "Independent estate agents across Staffordshire. Every fee published, local sold prices and a free valuation.",
  "/estate-agents-warwickshire": "Selling in Warwickshire? Every fee published, local sold prices and a free valuation within 72 hours.",
  "/estate-agents-wolverhampton": "Selling in Wolverhampton? Every fee published, local sold prices and a free valuation within 72 hours.",
  "/how-we-market": "How we market your home: professional photos, a floor plan, viewings, the major property portals and Friday updates.",
  "/terms-of-business": "Our terms for sellers: 1% + VAT estate agency on a 12-week agreement, auction at 1.5% + VAT, and your rights.",
  "/which-route": "Estate agent or auction? Answer five quick questions for a rough guide, then book a free valuation for both.",
};

// One page per search: a short pointer near the top of the pages that compete with the page we chose.
const GS_PICK = {
  "/estate-agents-stoke-on-trent": ['Thinking of auction? See <a href="/property-auction-stoke-on-trent">selling your house at auction in Stoke-on-Trent</a>, or read <a href="/guides/property-auctions-stoke-on-trent">property auctions in Stoke-on-Trent: is it right for you?</a>'],
  "/estate-agents-staffordshire": ['Thinking of auction? See <a href="/property-auction-staffordshire">selling your house at auction in Staffordshire</a>.'],
  "/property-auction-stoke-on-trent": ['New to auctions? Read <a href="/guides/property-auctions-stoke-on-trent">property auctions in Stoke-on-Trent: is it right for you?</a>'],
  "/property-auction-staffordshire": ['Selling in the city? See <a href="/property-auction-stoke-on-trent">selling your house at auction in Stoke-on-Trent</a>.'],
  "/guides/property-auctions-stoke-on-trent": ['Ready to sell at auction in Stoke-on-Trent? See <a href="/property-auction-stoke-on-trent">selling at auction in Stoke-on-Trent</a> for our fee, local prices and a free appraisal.'],
  "/guides/selling-a-house-in-stoke-on-trent": ['Selling now? See <a href="/estate-agents-stoke-on-trent">estate agents in Stoke-on-Trent</a> for our fee and local sold prices, or <a href="/sell-my-house-fast-stoke-on-trent">sell my house fast in Stoke-on-Trent</a> if timing matters most.'],
  "/guides/stoke-on-trent-house-prices": ['For the latest figures by postcode and street, see <a href="/house-prices/stoke-on-trent">house prices in Stoke-on-Trent</a>, updated every month.'],
};

// Answer-box paragraphs: one question and a short answer near the top of the page.
const GS_ANS = {
  "/guides/property-auctions-stoke-on-trent": ["Are there property auctions in Stoke-on-Trent?", "Yes. Regional auction houses sell Stoke-on-Trent homes in online auctions, and buyers can bid from anywhere. Ours are timed online auctions, with our first sale planned for around mid 2027."],
  "/property-auction-staffordshire": ["How does selling a house at auction work?", "You get a free appraisal, agree a guide and reserve price, and sign the auction agreement. Your solicitor prepares the legal pack, the lot is marketed for about four weeks, and buyers bid online. When the reserve is met, the highest bidder exchanges contracts at once and usually completes within 28 days."],
  "/guides/auction-seller-fees-compared": ["How much does it cost to sell a house at auction?", "Auction houses usually charge sellers a commission on the sale price, and some add an entry fee or charge for the legal pack. With us there is no entry fee, and the legal pack, marketing, photos, floor plan and EPC are included. Our fee is 1.5% + VAT of the sale price, with a minimum of £2,000 + VAT, and it is only due when the property sells. Your solicitor charges separately for handling the sale."],
  "/guides/guide-price-vs-reserve-price": ["What is the difference between a guide price and a reserve price?", "The guide price is the auctioneer's published estimate, there to attract bidders. The reserve is the confidential minimum the seller will accept, and it cannot be set above the guide price, or above the top of a guide range. If bidding does not reach the reserve, the lot is not sold."],
  "/property-auction-stoke-on-trent": ["How long does an auction sale take?", "Usually six to eight weeks from instruction to money in the bank: about four weeks of marketing, then exchange of contracts when the hammer falls, and completion normally 28 days later. A traditional sale with a mortgage buyer often takes three to six months."],
  "/guides/selling-before-probate-is-granted": ["Can I sell a house before probate is granted?", "You can market it and agree a sale, but you cannot exchange contracts or complete until the grant of probate is issued, because only the executors named in the grant can sign. Many executors start marketing while they wait, so the sale can move as soon as the grant arrives."],
  "/guides/tenants-in-situ-or-vacant-possession": ["Can I sell a house with tenants in it?", "Yes. You can sell to an investor with the tenancy in place, or give notice and sell empty. Selling with tenants avoids empty months and suits auction buyers; selling empty usually reaches more buyers. Check the tenancy agreement and deposit paperwork first."],
  "/guides/what-is-in-an-auction-legal-pack": ["What is in an auction legal pack?", "Title documents and plan, local authority and water searches, the special conditions of sale, any lease or tenancy, planning and building control papers, and replies to standard questions. Buyers should read it, ideally with a solicitor, before bidding."],
  "/guides/pre-auction-offers-and-unsold-lots": ["What happens if my property doesn't sell at auction?", "It can often still sell straight after the auction to a bidder or someone who registered interest, at a price you agree. If not, you can enter it in a later auction, usually with a revised guide, or sell through an estate agent."],
  "/guides/auction-buyer-fees-compared": ["Do buyers pay fees at a property auction?", "Usually yes: a buyer's fee to the auctioneer, the 10% deposit on exchange, stamp duty, their own legal costs, and any extra costs listed in the special conditions. Always read the special conditions before bidding."],
  "/guides/commercial-property-costs-tax-and-checks": ["Do you pay stamp duty on commercial property?", "Yes. Buying commercial or mixed-use property in England usually means paying Stamp Duty Land Tax at non-residential rates: nothing on the first £150,000, 2% on the next £100,000 and 5% on the part above £250,000. So a £400,000 shop pays £9,500. New leases are taxed differently, and Wales and Scotland have their own taxes."],
  "/guides/stamp-duty-in-england": ["Do you pay stamp duty on an auction property?", "Yes. An auction purchase pays stamp duty in the same way as any other purchase, at the rates in force on the completion date. Buy-to-let homes and second homes pay a higher rate. Use our stamp duty calculator to see the figure for your purchase."],
  "/guides/capital-gains-tax-when-you-sell": ["Do I pay capital gains tax when I sell a rental property?", "Usually yes, on the gain since you bought it, after allowable costs and your annual allowance. For UK residential property you must report and pay within 60 days of completion. Ask an accountant, as your own figures and reliefs change the answer."],
  "/guides/selling-an-inherited-property": ["Who signs when selling an inherited house?", "The executors named in the grant of probate sign the contract, or the administrators named in letters of administration if there was no will. Every executor who has taken up the role must sign."],
  "/guides/first-time-buyer-guide": ["What is a first-time buyer?", "Someone buying their first home who has never owned a home, or a share of one, anywhere in the world, including one they inherited. For first-time buyer stamp duty relief in England, every buyer must qualify and the home must be their main residence. They pay no stamp duty on the first \u00a3300,000 of a home costing up to \u00a3500,000."],
  "/guides/traditional-vs-modern-method-auction": ["What is the modern method of auction?", "A conditional online auction where the buyer usually has 28 working days to exchange and 56 to complete, and often pays a non-refundable reservation fee on top of the price. It allows mortgage buyers but is less certain than a traditional auction, where contracts exchange when the hammer falls."],
};

// The Staffordshire page owns "independent estate agents staffordshire".
const GS_H1 = { "/estate-agents-staffordshire": ["Estate agents in Staffordshire", "Independent estate agents in Staffordshire"],
  "/estate-agents-stoke-on-trent": ["Estate agents in Stoke-on-Trent and Staffordshire", "Independent estate agents in Stoke-on-Trent"],
  "/property-auction-stoke-on-trent": ["Property auctions in Stoke-on-Trent", "Sell your house at auction in Stoke-on-Trent"],
  "/property-auction-staffordshire": ["Property auctions in Staffordshire", "Sell your house at auction in Staffordshire"],
  "/guides/auction-seller-fees-compared": ["Auction seller fees compared", "How much does it cost to auction a house?"] };

const GS_CSS = '<style id="gs-css">.gs-ans{margin:0 0 26px;padding:18px 20px;background:#F3F5F7;border-left:3px solid #2F4558;border-radius:6px}.gs-ans h2{margin:0 0 8px!important;font-size:20px!important;line-height:1.3}.gs-ans p{margin:0;font-size:16px;line-height:1.6}.gs-pick{margin:0 0 22px;padding:12px 16px;border:1px solid #D5DCE3;border-radius:6px;font-size:15px;line-height:1.55;background:#fff}.gs-pick a{font-weight:600}.gs-wrap{max-width:860px;margin:28px auto 0;padding:0 20px}</style>';

// Every auction guide points up to the pillar page /sell-at-auction (SEO plan, topic cluster).
const GS_HUB = ["guide-price-vs-reserve-price", "what-is-in-an-auction-legal-pack", "traditional-vs-modern-method-auction", "pre-auction-offers-and-unsold-lots",
  "auction-seller-fees-compared", "tenants-in-situ-or-vacant-possession", "tips-for-a-successful-auction-sale", "what-happens-on-auction-day", "is-auction-right-for-my-property",
  "selling-at-auction-solihull", "property-auctions-stoke-on-trent"].map((g) => "/guides/" + g);
const GS_HUB_LINE = 'Part of our guide to <a href="/sell-at-auction">selling a property at auction</a>: how it works, what it costs and which homes suit it.';
// Small wording fixes inside a page: [old, new], applied once.
const GS_REPL = {
  "/guides/auction-seller-fees-compared": [["What it costs to sell at auction with Assured Estates against a typical West Midlands auction house.",
    "What it costs to sell at auction with us, fee by fee, against a typical Midlands auction house, with a worked example."]],
};
function gsBox(p) {
  let out = "";
  if (GS_HUB.includes(p)) out += '<p class="gs-pick">' + GS_HUB_LINE + "</p>";
  if (GS_PICK[p]) out += GS_PICK[p].map((t) => '<p class="gs-pick">' + t + "</p>").join("");
  if (GS_ANS[p]) out += '<section class="gs-ans"><h2>' + grEsc(GS_ANS[p][0]) + "</h2><p>" + grEsc(GS_ANS[p][1]) + "</p></section>";
  return out;
}

function gsAfter(h, path) {
  const p = grPath(path);
  // Title, Open Graph title and description.
  const tm = /<title>([^<]*)<\/title>/.exec(h);
  if (tm) {
    const cur = tm[1].replace(/&#39;/g, "'").replace(/&amp;/g, "&");
    const t = gsTitle(p, cur);
    if (t && t !== cur) {
      const e = grEsc(t);
      h = h.replace(tm[0], "<title>" + e + "</title>").replace(/(<meta property="og:title" content=")[^"]*(")/, "$1" + e + "$2");
    }
  }
  if (GS_DESCS[p]) {
    const e = grEsc(GS_DESCS[p]);
    h = h.replace(/(<meta name="description" content=")[^"]*(")/, "$1" + e + "$2").replace(/(<meta property="og:description" content=")[^"]*(")/, "$1" + e + "$2");
  }
  for (const [o, n] of GS_REPL[p] || []) h = h.split(o).join(n);
  if (GS_H1[p]) h = h.replace("<h1>" + GS_H1[p][0] + "</h1>", "<h1>" + GS_H1[p][1] + "</h1>");
  const box = gsBox(p);
  if (!box) return h;
  // run twice (another block calls this again on some pages): take out what an earlier run added first
  h = h.replace(/<div class="gs-wrap">[\s\S]*?<\/section><\/div>|<div class="gs-wrap">(?:<p class="gs-pick">[\s\S]*?<\/p>)+<\/div>/g, "")
    .replace(/<p class="gs-pick">[\s\S]*?<\/p>/g, "").replace(/<section class="gs-ans">[\s\S]*?<\/section>/g, "");
  let i = h.indexOf('<div class="prose">');
  if (i >= 0) {
    i += '<div class="prose">'.length;
    h = h.slice(0, i) + box + h.slice(i);
  } else {
    // Landing pages: after the hero section that holds the lede.
    const l = h.indexOf('<p class="px-lede">');
    const s = l >= 0 ? h.indexOf("</section>", l) : -1;
    if (s < 0) return h;
    h = h.slice(0, s + 10) + '<div class="gs-wrap">' + box + "</div>" + h.slice(s + 10);
  }
  if (!h.includes('id="gs-css"')) h = h.replace("</head>", GS_CSS + "</head>");
  return h;
}

// ---- Growth v1.3: "From us" notes on guides + "where to start" text on guide hubs (21 Dec 2026) ----
// Facts only from /about: three landlords, over 50 years in property between us, buying and selling as
// landlords, arranging development finance, building developments from bare land to finished homes.

const GU_TEXT = {
  auctionSell: "We've dealt with auction houses ourselves, on our own rentals and developments. Fees that only appeared after the guide price are one of the reasons we publish every fee before you sign.",
  auctionBuy: "We've bought property ourselves as landlords and developers, so we've written this from the buyer's side of the room as well as the seller's.",
  finance: "Between us we've arranged development finance and bought as landlords, so we know how lenders look at a deal. This is a guide, not advice: speak to a broker about your own case.",
  tax: "As landlords, we've planned for these taxes on our own purchases and sales. This is a guide, not advice: ask an accountant to work out your own figures.",
  develop: "We've built developments ourselves, from bare land and planning through to finished homes, so we know what a buyer of a site or a project will look for.",
  commercial: "Between us we've worked across most of the property world, from letting to development finance and building, so we look at a commercial deal the way a buyer and their lender will.",
  landlord: "We're landlords ourselves. We know what an empty month or a collapsed sale costs, because we've been the ones paying for it.",
  selling: "Before we sold anyone else's property, we sold our own. Valuations pitched to win the instruction and fees found out late are what we set out to fix.",
  legal: "We know what a delayed completion costs, because we've been the ones paying for it on our own sales. That's why we chase every step and tell you where things stand.",
  buying: "We've bought homes, rentals and development sites ourselves, so we write these guides from the buyer's side too.",
  personal: "We started Assured Estates after years on the client's side of the desk. In a sale like this, we keep you told at every step, and every fee is published before you sign.",
};

const GU_MAP = {
  auctionSell: ["auction-seller-fees-compared", "guide-price-vs-reserve-price", "how-a-property-auction-works-solihull", "is-auction-right-for-my-property", "pre-auction-offers-and-unsold-lots", "property-auctions-stoke-on-trent", "selling-at-auction-solihull", "tips-for-a-successful-auction-sale", "traditional-vs-modern-method-auction", "what-happens-on-auction-day"],
  auctionBuy: ["after-the-hammer-falls", "auction-buyer-fees-compared", "how-to-buy-at-auction-step-by-step", "legal-pack-checklist-for-buyers", "registering-to-bid", "special-conditions-and-hidden-costs", "viewing-an-auction-property", "what-is-in-an-auction-legal-pack"],
  finance: ["bridging-loans-and-auction-finance", "funding-options-at-a-glance", "refurbishment-and-development-finance", "residential-and-buy-to-let-mortgages"],
  tax: ["capital-gains-tax-when-you-sell", "stamp-duty-in-england"],
  develop: ["selling-a-development-site-with-planning", "selling-land-without-planning", "selling-a-property-that-needs-refurbishment", "should-i-renovate-before-selling"],
  commercial: ["buying-commercial-property-use-classes-and-leases", "commercial-property-costs-tax-and-checks"],
  landlord: ["landlords-selling-up-2026", "selling-a-house-flat-or-hmo", "selling-a-rental-or-hmo-in-stoke-on-trent", "selling-an-hmo-birmingham", "tenants-in-situ-or-vacant-possession", "cost-of-holding-an-empty-property"],
  selling: ["choosing-an-estate-agent", "estate-agent-fees-solihull-compared", "questions-to-ask-the-estate-agent", "handling-offers", "how-to-sell-a-property-fast", "how-to-sell-your-house-step-by-step", "preparing-your-home-for-viewings", "paperwork-before-marketing", "do-i-have-to-disclose-problems", "selling-a-house-in-stoke-on-trent", "beware-of-quick-sale-companies", "selling-a-house-with-structural-problems"],
  legal: ["conveyancing-costs-and-delays", "conveyancing-for-buyers", "conveyancing-for-sellers", "exchange-and-completion-explained"],
  buying: ["buying-a-home-in-stoke-on-trent", "buying-a-rural-home-in-staffordshire", "first-time-buyer-guide", "how-to-buy-a-house-step-by-step", "red-flags-when-buying", "what-to-check-at-a-viewing", "choosing-the-right-survey", "leasehold-flats-extra-checks", "coal-mining-searches-stoke-on-trent", "stoke-on-trent-house-prices"],
  personal: ["divorce-options-for-the-family-home", "inheriting-with-siblings", "probate-sales-steps-for-executors", "selling-a-house-during-divorce", "selling-an-inherited-property", "selling-before-probate-is-granted"],
};
const GU_BY = {};
for (const k in GU_MAP) for (const s of GU_MAP[k]) GU_BY["/guides/" + s] = k;

const guA = (slug, t) => '<a href="/guides/' + slug + '">' + t + "</a>";
const GU_HUB = {
  "/guides/selling": ["Where to start", "Most sellers start with " + guA("how-to-sell-your-house-step-by-step", "how to sell your house step by step") + ", then " + guA("choosing-an-estate-agent", "choosing an estate agent") + " and " + guA("paperwork-before-marketing", "the paperwork to gather before marketing") + ". We sell across Staffordshire and the Midlands in two ways: estate agency at 1% + VAT, no sale no fee, or auction at 1.5% + VAT with a £2,000 + VAT minimum. If you're weighing the two, read " + guA("is-auction-right-for-my-property", "is auction right for my property?") + " or our page on <a href=\"/sell-at-auction\">selling a property at auction</a>."],
  "/guides/buying": ["Where to start", "Buying on the open market? Start with " + guA("how-to-buy-a-house-step-by-step", "how to buy a house step by step") + " and " + guA("what-to-check-at-a-viewing", "what to check at a viewing") + ", then " + guA("choosing-the-right-survey", "choosing the right survey") + ". Buying at auction moves faster and the contract is binding when the bidding ends, so read " + guA("how-to-buy-at-auction-step-by-step", "how to buy at auction") + " and " + guA("legal-pack-checklist-for-buyers", "the legal pack checklist") + " before you bid. " + guA("stamp-duty-in-england", "Stamp duty") + " applies either way."],
  "/guides/auction-basics": ["Where to start", "New to auctions? " + guA("how-a-property-auction-works-solihull", "How a property auction works") + " covers the six stages in three minutes. Sellers should then read " + guA("guide-price-vs-reserve-price", "guide price vs reserve price") + " and " + guA("traditional-vs-modern-method-auction", "traditional vs modern method") + ". Buyers should read " + guA("what-happens-on-auction-day", "what happens on auction day") + " and " + guA("after-the-hammer-falls", "after the hammer falls") + ". Our <a href=\"/sell-at-auction\">selling at auction</a> page brings it all together, and our first auction is in late June 2027."],
  "/guides/commercial-land-and-property-types": ["Where to start", "Selling land or a site? Read " + guA("selling-a-development-site-with-planning", "selling a development site with planning") + " or " + guA("selling-land-without-planning", "selling land without planning") + ". Buying commercial property? Start with " + guA("buying-commercial-property-use-classes-and-leases", "use classes and leases") + ", then " + guA("commercial-property-costs-tax-and-checks", "costs, tax and checks") + ". Selling a house, flat or HMO raises different questions for buyers and lenders, covered in " + guA("selling-a-house-flat-or-hmo", "selling a house, a flat or an HMO") + "."],
  "/guides/finance-and-tax": ["Where to start", guA("funding-options-at-a-glance", "Funding options at a glance") + " compares seven ways to pay for a property. For auction purchases, where you usually have 28 days to complete, read " + guA("bridging-loans-and-auction-finance", "bridging loans and auction finance") + ". For projects, read " + guA("refurbishment-and-development-finance", "refurbishment and development finance") + ". On the tax side, buyers should check " + guA("stamp-duty-in-england", "stamp duty") + " and sellers of a second home or rental should check " + guA("capital-gains-tax-when-you-sell", "capital gains tax") + ". These are guides, not advice."],
  "/guides/legal-checks": ["Where to start", "Most sales that stall do so on paperwork. Sellers should read " + guA("conveyancing-for-sellers", "conveyancing for sellers") + " and " + guA("do-i-have-to-disclose-problems", "what you must disclose") + ". Buyers should read " + guA("conveyancing-for-buyers", "conveyancing for buyers") + ", and at auction " + guA("what-is-in-an-auction-legal-pack", "what is in a legal pack") + " and " + guA("special-conditions-and-hidden-costs", "special conditions and hidden costs") + ". " + guA("exchange-and-completion-explained", "Exchange and completion explained") + " covers the last two steps."],
  "/guides/selling-situations": ["Where to start", "Some sales come with more on your mind than the price. Executors should start with " + guA("probate-sales-steps-for-executors", "probate sales: steps for executors") + ". Couples separating should read " + guA("divorce-options-for-the-family-home", "options for the family home") + ". Landlords should read " + guA("landlords-selling-up-2026", "landlords selling up: the 2026 rules") + " and " + guA("tenants-in-situ-or-vacant-possession", "tenants in situ or vacant possession") + ". If you need speed, compare the routes in " + guA("how-to-sell-a-property-fast", "how to sell a property fast") + " and read " + guA("beware-of-quick-sale-companies", "beware of quick-sale companies") + " first."],
};

const GU_CSS = '<style id="gu-css">.gu-from{margin:28px 0;padding:14px 18px;border:1px solid #DDE3E9;border-radius:6px;font-size:15px;line-height:1.6;color:#2F4558}.gu-from b{color:#1F2D3A}.gu-from a{color:#2F4558}.gu-hub{margin:36px 0 8px;max-width:760px}.gu-hub h2{font-size:22px;margin:0 0 10px}.gu-hub p{font-size:16px;line-height:1.7;margin:0}.gu-hub a{color:#2F4558}</style>';

function guAfter(h, path) {
  const p = grPath(path);
  const k = GU_BY[p];
  if (k && !h.includes('class="gu-from"')) {
    const note = '<p class="gu-from"><b>From us:</b> ' + GU_TEXT[k] + ' <a href="/about">Who we are</a></p>';
    const s = h.indexOf('<div class="prose">');
    if (s >= 0) {
      // before the second h2 in the article, so it sits after the first section
      const g = h.indexOf("</section>", h.indexOf('<section class="gs-ans">', s) + 1);
      const from = h.indexOf('<section class="gs-ans">', s) >= 0 && g > 0 ? g : s;
      const a = h.indexOf("<h2", from);
      const b = a >= 0 ? h.indexOf("<h2", a + 3) : -1;
      const at = b >= 0 ? b : a >= 0 ? a : s + '<div class="prose">'.length;
      h = h.slice(0, at) + note + h.slice(at);
    }
  }
  const hub = GU_HUB[p];
  if (hub && !h.includes('class="gu-hub"')) {
    const c = h.indexOf('<section class="cat"');
    const e = c >= 0 ? h.indexOf("</section>", c) : -1;
    if (e >= 0) h = h.slice(0, e + 10) + '<section class="gu-hub"><h2>' + hub[0] + "</h2><p>" + hub[1] + "</p></section>" + h.slice(e + 10);
  }
  if ((k || hub) && !h.includes('id="gu-css"')) h = h.replace("</head>", GU_CSS + "</head>");
  return h;
}

// ---- Growth v1 (13): page data for Google and AI search (21 Dec 2026). gzAfter tidies the business details and adds
// breadcrumbs where a page has none; gzRobots names the AI crawlers in robots.txt; GZ_LLMS is served at /llms.txt. ----
const GZ_ORG = "https://assuredestates.co.uk/#org", GZ_BASE = "https://assuredestates.co.uk";
const GZ_PARENT = { guides: ["Guides", "/guides/"], areas: ["Areas we cover", "/areas"], calculators: ["Calculators", "/calculators"], auctions: ["Auctions", "/auctions"] };
const GZ_NAMES = { "/contact": "Contact us", "/about": "About us", "/auctions": "Auctions", "/buy": "Buy", "/sell": "Sell", "/our-promise": "Our promise", "/estate-agency": "Estate agency", "/landlords-and-investors": "Landlords and investors", "/developers-and-land": "Developers and land", "/commercial": "Commercial property", "/faq": "Questions", "/which-route": "Estate agency or auction?", "/calculators": "Calculators", "/price-guide": "Sold prices by postcode", "/instant-valuation": "Instant online valuation", "/areas": "Areas we cover", "/glossary": "Glossary" };
const GZ_SKIP = /^\/(properties|account|news|local-data|house-prices|admin|auctions\/(lot|api|admin|account))/;
function gzText(s) { return String(s).replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ").trim(); }
function gzLd(o) { return '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, "\\u003c") + "</script>"; }
// Our official profiles, listed in the business details so search engines link them to the site.
const GZ_SAME = ["https://www.instagram.com/assured.estates/", "https://www.tiktok.com/@assured.estates", "https://www.linkedin.com/company/147104509/", "https://www.facebook.com/profile.php?id=61597239700481"];
function gzAfter(h, path) {
  if (h.includes('\\"@context')) return h; // pages built in the browser from a template carry their own data
  // Business details: one business everywhere (same @id), covering the counties we now serve.
  h = h.replace(/(<script[^>]*application\/ld\+json[^>]*>)([\s\S]*?)(<\/script>)/g, (all, a, body, c) => {
    let j; try { j = JSON.parse(body); } catch (e) { return all; }
    let changed = false;
    const fix = (it) => {
      if (!it || it["@type"] !== "RealEstateAgent") return;
      if (!it["@id"]) { it["@id"] = GZ_ORG; it.url = GZ_BASE + "/"; changed = true; }
      if (it["@id"] === GZ_ORG && Array.isArray(it.areaServed)) for (const n of ["Worcestershire", "Shropshire"])
        if (!it.areaServed.some((x) => x && x.name === n)) { it.areaServed.push({ "@type": "AdministrativeArea", name: n }); changed = true; }
      if (it["@id"] === GZ_ORG) {
        const sa = Array.isArray(it.sameAs) ? it.sameAs : (it.sameAs ? [it.sameAs] : []);
        for (const u of GZ_SAME) if (!sa.some((x) => String(x).replace(/\/$/, "") === u.replace(/\/$/, ""))) { sa.push(u); changed = true; }
        if (sa.length) it.sameAs = sa;
      }
    };
    if (Array.isArray(j["@graph"])) j["@graph"].forEach(fix); else fix(j);
    return changed ? a + JSON.stringify(j).replace(/</g, "\\u003c") + c : all;
  });
  // Breadcrumbs on pages that have none.
  if (path !== "/" && !GZ_SKIP.test(path) && !h.includes("BreadcrumbList")) {
    const t = /<title>([\s\S]*?)<\/title>/.exec(h), h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(h);
    const name = GZ_NAMES[path] || (t ? gzText(t[1]).split(" | ")[0].trim() : "");
    if (name && name.length < 140 && !/can.t find/i.test(name + (h1 ? gzText(h1[1]) : ""))) {
      const parts = path.split("/").filter(Boolean), items = [["Home", "/"]];
      if (parts.length > 1 && GZ_PARENT[parts[0]]) items.push(GZ_PARENT[parts[0]]);
      items.push([name, path]);
      const ld = gzLd({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x[0], item: GZ_BASE + x[1] })) });
      const at = h.indexOf("</head>");
      if (at > 0) h = h.slice(0, at) + ld + h.slice(at);
    }
  }
  return h;
}
// robots.txt: name the AI search crawlers, with the same rules as everyone else. (A crawler that finds a group
// with its own name ignores the "*" group, so the Disallow lines are repeated.)
const GZ_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "CCBot"];
function gzRobots(t) {
  if (t.includes("GPTBot")) return t;
  const m = /User-agent:\s*\*\s*\n([\s\S]*?)(\n\s*\n|\nSitemap:)/.exec(t);
  if (!m) return t;
  const rules = m[1].trim();
  const add = "\n# AI search and assistants: welcome, same rules as above. Summary for them: https://assuredestates.co.uk/llms.txt\n" + GZ_BOTS.map((b) => "User-agent: " + b).join("\n") + "\n" + rules + "\n";
  const at = m.index + m[0].length - m[2].length;
  return t.slice(0, at) + "\n" + add + t.slice(at);
}
function gzLlms(idx) {
  const towns = idx && Array.isArray(idx.towns) ? idx.towns : [];
  const fees = towns.filter((t) => t.slug !== "solihull").map((t) => `- [Estate agent fees ${t.county ? "across" : "in"} ${t.name}](${GZ_BASE}/estate-agent-fees-${t.slug})`).join("\n");
  const prices = towns.map((t) => `- [${t.name} house prices](${GZ_BASE}/house-prices/${t.slug})`).join("\n");
  return `# Assured Estates

> Estate agents and property auctioneers across Staffordshire and the Midlands, including Stoke-on-Trent, Birmingham, Wolverhampton, Coventry, Solihull, Stafford, Worcestershire and Shropshire. Sales only (no lettings). Every fee is published before you sign.

Assured Estates is the trading name of Assured Estates Group Limited, company number 17612381, registered in England. Phone and WhatsApp 0121 815 0208, email enquiries@assuredestates.co.uk. Open 8:00 to 18:00, Monday to Saturday.

## Fees (as published on ${GZ_BASE}/fees)

- Estate agency, sellers: 1% + VAT of the sale price, paid on completion. No sale, no fee.
- Agreement: 12 weeks' sole agency, then two weeks' notice. Withdrawal fee of £300 + VAT if the home is taken off the market during the 12 weeks.
- Buyers on the open market pay no fee to us, only £50 + VAT (£60) per purchase for ID checks.
- Auction: sellers and buyers each pay 1.5% + VAT, minimum £2,000 + VAT. No entry fee, no legal pack fee, no marketing fee. Our first auction is in late June 2027.
- A free written valuation is given within 72 hours. Online marketing uses the major property portals, including Rightmove, Zoopla, PrimeLocation and OnTheMarket.

## Main pages

- [Our fees](${GZ_BASE}/fees): every fee, with worked examples
- [Sell your home](${GZ_BASE}/sell): free valuation
- [Instant online valuation](${GZ_BASE}/instant-valuation)
- [Auctions](${GZ_BASE}/auctions) and [selling at auction](${GZ_BASE}/sell-at-auction)
- [Estate agency or auction? A one-minute check](${GZ_BASE}/which-route)
- [House price reports](${GZ_BASE}/market-reports): sold prices by town, postcode and street, from HM Land Registry
- [Property calculators](${GZ_BASE}/calculators): stamp duty, cost of selling, rental yield
- [Guides](${GZ_BASE}/guides/) for sellers, buyers, landlords and auction buyers
- [Local data](${GZ_BASE}/local-data): schools, stations, crime, council tax, broadband and more
- [Areas we cover](${GZ_BASE}/areas)
- [Our 12 promises](${GZ_BASE}/our-promise) and [About us](${GZ_BASE}/about)
${fees ? `
## Estate agent fees by town

${fees}
- [Estate agent fees in Solihull compared](${GZ_BASE}/guides/estate-agent-fees-solihull-compared)
` : ""}${prices ? `
## House prices by town

${prices}
` : ""}
## Sitemaps

- ${GZ_BASE}/sitemap.xml
- ${GZ_BASE}/house-prices/sitemap.xml
- ${GZ_BASE}/local-data/sitemap.xml
- ${GZ_BASE}/news/sitemap.xml
`;
}

// ---- Growth v1 (14): local sold figures and questions on the Stoke and Staffordshire selling pages (SEO steps 1 to 3, Dec 2026) ----
// Figures come from the monthly HM Land Registry data in the repo (site-data/reports/town/<slug>.json), read at run time
// and kept for an hour, so they move on by themselves each month. With nothing to read, the page is served as before.
const GK_MEM = new Map();
async function gkTown(slug) {
  const hit = GK_MEM.get(slug), now = Date.now();
  if (hit && now - hit.at < 3600000) return hit.v;
  let v = null;
  try {
    const r = await Promise.race([fetch(GR_DATA + "town/" + slug + ".json", { cf: { cacheTtl: 3600, cacheEverything: true } }),
      new Promise((done) => setTimeout(() => done(null), 1500))]);
    const j = r && r.ok ? await r.json() : null;
    if (j && j.med > 0 && j.n > 0 && Array.isArray(j.types) && /^\d{8}$/.test(String(j.latest))) v = j;
  } catch (e) { v = null; }
  GK_MEM.set(slug, { at: v ? now : now - 3300000, v }); // a failed read is tried again after five minutes
  return v;
}
const GK_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const gkGbp = (n) => "£" + Math.round(n).toLocaleString("en-GB");
const gkPct = (c) => (c > 0 ? "up " : c < 0 ? "down " : "") + Math.abs(c).toFixed(1) + "%";
const gkMonth = (t) => GK_MONTHS[+String(t.latest).slice(4, 6) - 1] + " " + String(t.latest).slice(0, 4);
const GK_TYPE = { D: "Detached", S: "Semi-detached", T: "Terraced", F: "Flat" };

// The pages, and what each one gets.
const GK_PAGES = {
  "/guides/property-auctions-stoke-on-trent": { slug: "stoke-on-trent", name: "Stoke-on-Trent", kind: "guide" },
  "/estate-agents-stoke-on-trent": { slug: "stoke-on-trent", name: "Stoke-on-Trent", kind: "agent" },
  "/estate-agents-staffordshire": { slug: "staffordshire", name: "Staffordshire", kind: "agent" },
  "/guides/pre-auction-offers-and-unsold-lots": { slug: "stoke-on-trent", name: "Stoke-on-Trent", kind: "unsold" },
  "/property-auction-stoke-on-trent": { slug: "stoke-on-trent", name: "Stoke-on-Trent", kind: "auction" },
  "/property-auction-staffordshire": { slug: "staffordshire", name: "Staffordshire", kind: "auction" },
};

function gkTiles(t, cfg, lead) {
  const ty = t.types.filter((x) => GK_TYPE[x.t] && x.med > 0 && x.n >= 20);
  const top = Math.max(...ty.map((x) => x.med), 1);
  const terr = ty.find((x) => x.t === "T");
  const tiles = [["Typical sold price", gkGbp(t.med), gkPct(t.chg) + " on the year before"],
    ["Homes sold", t.n.toLocaleString("en-GB"), "in the 12 months to " + gkMonth(t)]];
  if (lead === "guide" && terr) tiles.push(["Typical terraced house", gkGbp(terr.med), "the type of home that most often suits auction"]);
  else tiles.push(["Our fee on a typical home", gkGbp(t.med * 0.012), "1.2% including VAT"]);
  const bars = ty.map((x) => '<div class="gk-row"><span class="gk-l">' + GK_TYPE[x.t] + '</span><span class="gk-t"><i style="width:' +
    Math.max(8, Math.round((x.med / top) * 100)) + '%"></i></span><b>' + gkGbp(x.med) + "</b></div>").join("");
  return '<div class="gk-g">' + tiles.map(([a, b, c]) => '<div class="gk-c"><span>' + a + "</span><strong>" + b + "</strong><em>" + c + "</em></div>").join("") + "</div>" +
    (bars ? '<div class="gk-bars"><p class="gk-h">Typical sold price by type of home</p>' + bars + "</div>" : "") +
    '<p class="gk-src">From HM Land Registry sold prices for ' + grEsc(cfg.name) + ", 12 months to " + gkMonth(t) + '. See the full <a href="/house-prices/' + cfg.slug +
    '">' + grEsc(cfg.name) + " house price report</a> for every postcode and street.</p>";
}

function gkGuide(t, cfg) {
  const terr = t.types.find((x) => x.t === "T");
  const facts = '<section class="gk"><h2 id="gk-facts">Stoke-on-Trent auction facts</h2><p>The homes that suit auction best here are older terraced houses, ' +
    "tenanted homes and anything a lender may not lend on. This is what homes in the city have sold for over the last year.</p>" + gkTiles(t, cfg, "guide") + "</section>";
  const qa = [
    ["What kind of Stoke-on-Trent homes sell well at auction?", "Terraced houses that need work, tenanted homes and HMOs, probate homes and anything a mortgage lender may not lend on. " +
      (terr ? "Terraced homes in Stoke-on-Trent sold for a typical " + gkGbp(terr.med) + " in the 12 months to " + gkMonth(t) + ", which keeps them in reach of cash buyers and investors." : "")],
    ["How long does it take to sell a house at auction?", "Usually six to eight weeks from instruction to money in the bank: about four weeks of marketing, then contracts exchange when the bidding closes, and completion normally follows within 28 days."],
    ["How much does it cost to sell at auction in Stoke-on-Trent?", "Every fee we charge is on our fees page, including VAT. Our page on selling at auction in Stoke-on-Trent works the total out at local prices, next to what our estate agency would charge."],
    ["When are your Stoke-on-Trent auctions?", "We run timed online auctions, so buyers bid online, with an automatic maximum bid if they prefer. Our first sale is planned for around mid 2027, and you can ask for a free auction appraisal now."],
  ];
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const faq = '<section class="gk gk-faq"><h2 id="gk-faq">Questions about selling at auction in Stoke-on-Trent</h2>' +
    qa.map(([q, a]) => "<h3>" + grEsc(q) + "</h3><p>" + grEsc(a).replace("on our fees page", 'on our <a href="/fees">fees page</a>')
      .replace("Our page on selling at auction in Stoke-on-Trent", 'Our page on <a href="/property-auction-stoke-on-trent">selling at auction in Stoke-on-Trent</a>') + "</p>").join("") +
    '<p>Ready to talk it through? See <a href="/property-auction-stoke-on-trent">selling your house at auction in Stoke-on-Trent</a> or ask for a <a href="/auctions/appraisal">free auction appraisal</a>.</p>' +
    '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, "\\u003c") + "</script></section>";
  return { facts, faq };
}

function gkUnsold(t, cfg) {
  const terr = t.types.find((x) => x.t === "T");
  const qa = [
    ["What happens to an unsold auction property in Stoke-on-Trent?", "If the bidding does not reach the reserve, the property does not sell on the day. " +
      "The people who registered to bid are often still interested, so we contact them straight away, and an unsold lot can often still sell in the days after. " +
      "If it does not, you can enter the next auction at a new guide price, or sell through our estate agency instead."],
    ["Should I lower the reserve or sell on the open market?", "Start with what similar homes have sold for. " +
      (terr ? "Terraced houses in Stoke-on-Trent sold for a typical " + gkGbp(terr.med) + " in the 12 months to " + gkMonth(t) + ". " : "") +
      "If your reserve was well above homes like yours, a lower reserve may be enough. If your home is in good order and a buyer could get a mortgage on it, the open market may get a better price. " +
      "We are an estate agent and an auction house, so we can compare both routes for you."],
  ];
  return '<section class="gk gk-faq"><h2 id="gk-unsold">Unsold at auction in Stoke-on-Trent?</h2><p>Here is what homes in the city have sold for over the last year, to help you set the next price.</p>' +
    gkTiles(t, cfg, "guide") + qa.map(([q, a]) => "<h3>" + grEsc(q) + "</h3><p>" + grEsc(a) + "</p>").join("") +
    '<p>See <a href="/property-auction-stoke-on-trent">selling at auction in Stoke-on-Trent</a>, <a href="/estate-agents-stoke-on-trent">our Stoke-on-Trent estate agency</a>, ' +
    'or ask for a <a href="/auctions/appraisal">free auction appraisal</a>.</p></section>';
}

// Extra questions for the two auction selling pages (SEO step 1, 24 Dec 2026). Searchers ask about cost, tenants, speed,
// probate and which towns we cover; each answer carries a live local figure, and fees stay on /fees (no figures here).
const GK_AUC_TOWNS = [["stafford", "Stafford"], ["lichfield", "Lichfield"], ["tamworth", "Tamworth"], ["burton-upon-trent", "Burton upon Trent"],
  ["cannock", "Cannock"], ["newcastle-under-lyme", "Newcastle-under-Lyme"], ["stoke-on-trent", "Stoke-on-Trent"]];
function gkAuction(t, cfg) {
  const n = cfg.name, terr = t.types.find((x) => x.t === "T"), price = terr && terr.n >= 20 ? terr : null;
  const fig = price ? "Terraced houses in " + n + " sold for a typical " + gkGbp(price.med) + " in the 12 months to " + gkMonth(t) + "."
    : "Homes in " + n + " sold for a typical " + gkGbp(t.med) + " in the 12 months to " + gkMonth(t) + ".";
  const cost = ["How much does it cost to sell a house at auction in " + n + "?",
    "You pay an entry fee when the property goes into an auction. A traditional auction adds a commission, due only if the property sells. Every figure is on our fees page, including VAT. " +
    "The comparison on this page works out what you would keep at auction and with our estate agency, at " + n + " prices."];
  const speed = ["How quickly can I sell my house at auction in " + n + "?",
    "Usually six to eight weeks from instruction to money in the bank: about four weeks of marketing, then contracts exchange when the bidding closes, and completion normally follows within 28 days. " + fig];
  const qa = cfg.slug === "stoke-on-trent" ? [cost,
    ["Can I sell a house with tenants at auction in Stoke-on-Trent?", "Yes. Tenanted homes are common auction lots, because many buyers are landlords who want the rent from day one. " +
      "The tenancy carries on and the buyer takes it over. Put the tenancy agreement, the deposit details and the rent record in the legal pack so bidders can see the income."],
    speed] : [cost, speed,
    ["Can I sell an inherited house at auction in Staffordshire?", "Yes. Executors often choose auction because the sale date is fixed and the buyer is committed when bidding ends. " +
      "As contracts exchange on the day, most executors wait for the grant of probate before the auction. We can value the home and plan the sale while you wait."],
    ["Which Staffordshire towns do you sell at auction in?", "All of them, from the Moorlands to the south of the county. We have pages for selling at auction in " +
      GK_AUC_TOWNS.map((x) => x[1]).join(", ").replace(/, ([^,]+)$/, " and $1") + "."]];
  const link = (a) => grEsc(a).replace("on our fees page", 'on our <a href="/fees">fees page</a>')
    .replace(/selling at auction in ([^.]+)\.$/, (m, list) => "selling at auction in " +
      GK_AUC_TOWNS.reduce((s, [slug, name]) => s.replace(grEsc(name), '<a href="/property-auction-' + slug + '">' + grEsc(name) + "</a>"), list) + ".");
  const html = qa.map(([q, a]) => '<div class="bj-q"><h3>' + grEsc(q) + "</h3><p>" + link(a) + "</p></div>").join("") + "\n";
  return { qa, html };
}
// Adds questions to the page's own FAQPage data, so there is still one FAQPage on the page. Skips any it already has.
function gkFaqLd(h, qa) {
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(h))) {
    if (m[1].indexOf('"FAQPage"') < 0) continue;
    let j;
    try { j = JSON.parse(m[1]); } catch (e) { return h; }
    const all = (Array.isArray(j) ? j : [j]).flatMap((x) => (x && Array.isArray(x["@graph"]) ? x["@graph"] : [x]));
    const f = all.find((x) => x && x["@type"] === "FAQPage" && Array.isArray(x.mainEntity));
    if (!f) return h;
    const have = new Set(f.mainEntity.map((x) => x && x.name));
    qa.forEach(([q, a]) => { if (!have.has(q)) f.mainEntity.push({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }); });
    const out = '<script type="application/ld+json">' + JSON.stringify(j).replace(/</g, "\\u003c") + "</script>";
    return h.slice(0, m.index) + out + h.slice(m.index + m[0].length);
  }
  return h;
}

function gkAgent(t, cfg) {
  return '<section class="gk"><h2 id="gk-facts">' + grEsc(cfg.name) + " market at a glance</h2>" + gkTiles(t, cfg, "agent") +
    '<p class="gk-src">How our fee compares with other agents: <a href="/estate-agent-fees-' + cfg.slug + '">estate agent fees in ' + grEsc(cfg.name) +
    '</a>. For your own home, get an <a href="/instant-valuation">instant online estimate</a>.</p></section>';
}

const GK_CSS = '<style id="gk-css">.gk{margin:30px 0;padding:22px 22px 18px;background:#F3F5F7;border-radius:8px}.gk h2{margin:0 0 10px!important}.gk>p{margin:0 0 14px}' +
  ".gk-g{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:0 0 16px}.gk-c{background:#fff;border:1px solid #D5DCE3;border-radius:6px;padding:14px 16px}" +
  ".gk-c span{display:block;font-size:13px;color:#5B6B7A;text-transform:uppercase;letter-spacing:.04em}.gk-c strong{display:block;font-size:26px;line-height:1.2;color:#1E2B38;margin:4px 0 2px;font-variant-numeric:tabular-nums}" +
  ".gk-c em{display:block;font-style:normal;font-size:14px;color:#5B6B7A;line-height:1.4}.gk-bars{background:#fff;border:1px solid #D5DCE3;border-radius:6px;padding:14px 16px;margin:0 0 12px}" +
  ".gk-h{margin:0 0 10px!important;font-size:14px;color:#5B6B7A}.gk-row{display:grid;grid-template-columns:120px 1fr 92px;gap:10px;align-items:center;margin:6px 0}" +
  ".gk-l{font-size:15px}.gk-t{height:10px;background:#E6EBF0;border-radius:5px;overflow:hidden}.gk-t i{display:block;height:100%;background:#2F4558;border-radius:5px}" +
  ".gk-row b{text-align:right;font-variant-numeric:tabular-nums}.gk-src{font-size:14px;color:#5B6B7A;margin:0!important}.gk-faq h3{margin:18px 0 6px!important;font-size:18px}.gk-faq p{margin:0 0 8px}" +
  ".gk-wrap{max-width:1224px;margin:32px 0 24px}.gk-wrap .gk{margin:0}" +
  "@media(max-width:700px){.gk{padding:18px 16px 14px}.gk-g{grid-template-columns:1fr}.gk-row{grid-template-columns:96px 1fr 80px}}</style>";

async function gkAfter(h, path) {
  const cfg = GK_PAGES[path];
  if (!cfg) return h;
  h = h.replace(/<!--gk-->[\s\S]*?<!--\/gk-->/g, "");
  const t = await gkTown(cfg.slug);
  if (!t) return h;
  const wrap = (s) => "<!--gk-->" + s + "<!--/gk-->";
  if (cfg.kind === "guide") {
    const { facts, faq } = gkGuide(t, cfg);
    const s2 = h.indexOf('<h2 id="s2"');
    if (s2 < 0) return h;
    h = h.slice(0, s2) + wrap(facts) + h.slice(s2);
    const rg = h.indexOf(">Related guides</h2>"), at = rg >= 0 ? h.lastIndexOf("<h2", rg) : -1;
    if (at > 0) h = h.slice(0, at) + wrap(faq) + h.slice(at);
  } else if (cfg.kind === "auction") {
    // Into the page's "Questions" list, just before the "Auctions nearby" heading.
    const an = h.indexOf(">Auctions nearby</h2>"), at = an >= 0 ? h.lastIndexOf("<h2", an) : -1;
    if (at < 0 || h.lastIndexOf('class="bj-q"', at) < 0) return h;
    const { qa, html } = gkAuction(t, cfg);
    h = h.slice(0, at) + wrap(html) + h.slice(at);
    h = gkFaqLd(h, qa);
  } else if (cfg.kind === "unsold") {
    const rg = h.indexOf(">Related guides</h2>"), at = rg >= 0 ? h.lastIndexOf("<h2", rg) : -1;
    if (at < 0) return h;
    h = h.slice(0, at) + wrap(gkUnsold(t, cfg)) + h.slice(at);
  } else {
    // Near the top: before the selling calculator (gcAfter), else after the hero, else at the start of the text.
    let at = h.indexOf('<!--gr--><section class="gc"');
    if (at < 0) { const l = h.indexOf('<p class="px-lede">'), s = l >= 0 ? h.indexOf("</section>", l) : -1; at = s >= 0 ? s + 10 : -1; }
    if (at < 0) { const p = h.indexOf('<div class="prose">'); at = p >= 0 ? p + 19 : -1; }
    if (at < 0) return h;
    h = h.slice(0, at) + wrap('<div class="gk-wrap">' + gkAgent(t, cfg) + "</div>") + h.slice(at);
  }
  if (!h.includes('id="gk-css"')) h = h.replace("</head>", GK_CSS + "</head>");
  return h;
}

// ---- Growth v1: the two entry points wired into the Worker ----
function grPath(p) { p = String(p || "/").replace(/\.html$/, ""); return p.length > 1 ? p.replace(/\/$/, "") : p; }
async function grFrame(request) {
  const url = new URL(request.url), src = new Request(url.origin + "/price-guide", { headers: request.headers });
  const res = await nxAfter(src, await AE_MAIN.fetch(src));
  return res && res.status === 200 ? res : null;
}
function grReply(res, body, type) {
  const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
  if (type) hd.set("content-type", type);
  return new Response(body, { status: 200, headers: hd });
}
async function grRoute(request) {
  const url = new URL(request.url), p = grPath(url.pathname);
  if (request.method === "POST" && p === "/instant-valuation/email") return geRoute(request);
  if (request.method === "POST" && p === "/instant-valuation/follow-up") return gfuRoute(request);
  if (request.method !== "GET") return null;
  let m;
  if (p === "/instant-valuation/estimate") return gvRoute(request, url);
  if (p === "/instant-valuation") {
    const res = await lbRoute(request);
    if (!res || res.status !== 200) return res;
    const html = await res.text();
    return grReply(res, gvPage(html) || html);
  }
  if ((m = /^\/calculators\/([a-z-]+)$/.exec(p)) && GC_PAGES[m[1]]) {
    if (url.pathname !== p) return Response.redirect(url.origin + p, 301);
    const res = await grFrame(request);
    if (!res) return null;
    const html = gcPageHtml(await res.text(), m[1]);
    return html ? grReply(res, html) : null;
  }
  // The report pages have their own Worker on exact addresses, which Cloudflare does not match once a "?" follows
  // (a tracking code, say). Those land here: send them to the plain address.
  if ((p === "/market-reports" || p === "/house-prices") && url.search) return new Response(null, { status: 301, headers: { location: "/market-reports", "cache-control": "public, max-age=3600" } });
  if (p === "/robots.txt" && GR_REPORTS) {
    const res = await AE_MAIN.fetch(request, GR_ENV);
    if (!res || res.status !== 200) return res;
    let t = await res.text();
    const line = "Sitemap: https://assuredestates.co.uk/house-prices/sitemap.xml";
    if (/^Sitemap:/m.test(t) && !t.includes(line)) t = t.replace(/\s*$/, "\n" + line + "\n");
    try { t = gzRobots(t); } catch (e) {}
    return grReply(res, t);
  }
  if (p === "/llms.txt") {
    let idx = null; try { idx = await grIndex(); } catch (e) {}
    return new Response(gzLlms(idx), { status: 200, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" } });
  }
  if (p === "/sitemap.xml") {
    const res = await lbRoute(request);
    if (!res || res.status !== 200) return res;
    let x = await res.text();
    const add = Object.keys(GC_PAGES).map((s) => "/calculators/" + s).filter((u) => !x.includes(u + "</loc>"))
      .map((u) => "<url><loc>https://assuredestates.co.uk" + u + "</loc><lastmod>2026-12-20</lastmod></url>").join("");
    if (add && x.includes("</urlset>")) x = x.replace("</urlset>", add + "</urlset>");
    try { x = await grDates(x); } catch (e) {}
    return grReply(res, x);
  }
  return null;
}
// Real "last changed" dates for /sitemap.xml: site-data/sitemap-dates.json is kept by tools/sitemap-dates/update.py
// (daily GitHub Action), which moves a page's date only when the words on it change. Pages it does not list keep
// the date they had. If the file cannot be read, the sitemap is served unchanged.
let GR_DATES = { at: 0, v: null };
async function grDates(x) {
  const now = Date.now();
  if (!GR_DATES.v || now - GR_DATES.at > 3600000) {
    let v = null;
    try {
      const r = await Promise.race([fetch(GR_DATA.replace(/reports\/$/, "") + "sitemap-dates.json", { cf: { cacheTtl: 3600, cacheEverything: true } }),
        new Promise((done) => setTimeout(() => done(null), 1500))]);
      const j = r && r.ok ? await r.json() : null;
      if (j && typeof j === "object" && Object.keys(j).length > 50) v = j;
    } catch (e) { v = null; }
    if (v || !GR_DATES.v) GR_DATES = { at: v ? now : now - 3300000, v: v || GR_DATES.v };
  }
  const d = GR_DATES.v;
  if (!d) return x;
  return x.replace(/<url>\s*<loc>\s*https:\/\/assuredestates\.co\.uk([^<\s]*)\s*<\/loc>\s*<lastmod>[^<]*<\/lastmod>/g, (m, p) => {
    const e = d[p || "/"];
    return e && /^\d{4}-\d{2}-\d{2}$/.test(e.d) ? m.replace(/<lastmod>[^<]*<\/lastmod>/, "<lastmod>" + e.d + "</lastmod>") : m;
  });
}
async function grAfter(html, path) {
  try {
    if (typeof html !== "string" || html.indexOf("</body>") < 0) return html;
    const p = grPath(path);
    let h = html, idx = null;
    try { idx = await grIndex(); } catch (e) {}
    try { h = gqAfter(h, p); } catch (e) {}
    try { h = await gcAfter(h, p, idx); } catch (e) {}
    try { h = gfAfter(h, p); } catch (e) {}
    try { h = gxAfter(h, p); } catch (e) {}
    try { h = await giAfter(h, p); } catch (e) {}
    try { h = glAfter(h, p, idx); } catch (e) {}
    try { h = gfuPrivacy(h, p); } catch (e) {}
    try { h = gsAfter(h, p); } catch (e) {}
    try { h = await gkAfter(h, p); } catch (e) {}
    try { h = guAfter(h, p); } catch (e) {}
    try { h = gzAfter(h, p); } catch (e) {}
    try { h = gmAfter(h); } catch (e) {}
    return h;
  } catch (e) { return html; }
}
// ---------- end of Growth v1 ----------
