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
.gf-cw,.gf-card>p.gf-cw{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 0;padding:0}
.gf-cw a{flex:1 1 auto;display:flex;align-items:center;justify-content:center;min-height:46px;padding:10px 8px;font-size:14px;font-weight:700;line-height:1.2;text-decoration:none!important;text-align:center;white-space:nowrap;box-sizing:border-box}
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
  seller: { h: "Free valuation", p: "A written valuation within one working day, from sold prices near you. No obligation.", b: "Request my free valuation",
    band: "Request a free valuation", bp: "Tell us where the property is and we will come back to you within one working day. It is free and there is no obligation.",
    li: ["A written valuation, for the open market and for auction", "Our recommendation on which route suits your property", "Open Monday to Saturday, 8am to 6pm"] },
  appraisal: { h: "Free auction appraisal", p: "We tell you whether auction or the open market suits your property, with a guide price. No obligation.", b: "Request my free appraisal",
    band: "Request a free auction appraisal", bp: "Tell us where the property is and we will come back to you within one working day with a guide price and our view on auction.",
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
    e.preventDefault(); go(null);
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
  if (h.includes('id="gf-form"') || h.includes('id=\\"gf-form\\"')) return h;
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


const LIVE = "https://assuredestates.co.uk";
const ENV = (typeof process !== "undefined" && process.env) || {};
const SNAP = ENV.MK_SNAP || "", SNAP_FS = SNAP ? await import("node:fs") : null;
const snap = (name) => (SNAP && SNAP_FS.existsSync(SNAP + "/" + name) ? SNAP_FS.readFileSync(SNAP + "/" + name, "utf8") : null);
// The live site may already carry an earlier build of this block. For a local test its pieces are taken out again.
function unmark(html) {
  return html.replace(/<style id="mk-css">[\s\S]*?<\/style>/, "").split(' <a href="/how-we-market">How we market your home</a>.').join("")
    .replace('<p><a href="/how-we-market">See how we market your home</a>, step by step.</p>', "").replace(' See <a href="/how-we-market-commercial">how we market commercial property</a>.', "")
    .replace(' See <a href="/how-we-market-auction">how we market your property at auction</a>.', "");
}
const MK_INNER = { async fetch(request) {
  const u = new URL(request.url), key = (u.pathname + u.search).slice(1).replace(/[\/?=&]/g, "_") || "home";
  if (u.pathname.startsWith("/how-we-market")) return new Response("not found", { status: 404, headers: { "content-type": "text/html; charset=utf-8" } });
  const saved = snap(key + ".html");
  if (saved !== null) return new Response(unmark(saved), { status: 200, headers: { "content-type": (key.endsWith(".xml") ? "application/xml" : "text/html") + "; charset=utf-8" } });
  const r = await fetch(LIVE + u.pathname + u.search, { redirect: "manual", headers: { accept: request.headers.get("accept") || "*/*" } });
  const hd = new Headers(r.headers); hd.delete("content-encoding"); hd.delete("content-length");
  if (r.status === 204 || r.status === 304 || (r.status > 300 && r.status < 309)) return new Response(null, { status: r.status, headers: hd });
  if (!(hd.get("content-type") || "").includes("text/html")) return new Response(r.body, { status: r.status, headers: hd });
  return new Response(unmark(await r.text()), { status: r.status, headers: hd });
} };
// The shared picture-page styles and the sold strip, as the live site serves them today (saved by harness/snap.mjs).
// With MK_NOPX=1 they are left out, to test that the page is then not answered.
const PX_CSS = snap("px.css"), PX_STRIP = snap("sold-strip.html");
const PX_STYLE = ENV.MK_NOPX || PX_CSS === null ? undefined : new TextEncoder().encode('<style id="px-css">' + PX_CSS + "</style>");
// The saved strip has six cards; the "mix" strip the page asks for has three, so the last three are dropped.
function pxSold(key, cls) {
  if (PX_STRIP === null) return "";
  const cards = PX_STRIP.split('<li class="hx-ours-card">');
  const three = cards.length > 4 ? cards.slice(0, 4).join('<li class="hx-ours-card">') + "</ul></div></section>" : PX_STRIP;
  return three.replace('<section class="px-sold">', '<section class="px-sold' + (cls ? " " + cls : "") + '">');
}
const LB_SITEKEY = "test";

// ---------- How we market (21 December 2026) ----------
// Three new pages: /how-we-market (what a seller gets when we market their home), /how-we-market-commercial (the
// same for commercial property) and /how-we-market-auction (homes and commercial lots at our auctions). The block
// wraps the Fixes block and everything inside it, so nothing in the older blocks is edited.
//   the three pages   the frame of an ordinary page (/glossary, as the Commercial page does) with a new middle.
//   /sitemap.xml      gains the three addresses.
//   six pages         gain one link each to one of the new pages (MK_LINKS), put in only where the wording it
//                     follows is found exactly once and the middle of the page does not link there already. If that
//                     wording changes, the link is simply left out. Links in the header and footer do not count.
// The pages are built from the shared picture-page parts (classes px-, styles PX_STYLE, sold strip pxSold) and the
// site's enquiry form (gfBand). Each is checked before use: without the styles the pages are not answered at all,
// without the sold strip or the form they are shown without them.
// Every statement is one the site already makes (/our-promise, /faq, /instruct, /auctions, /commercial, /fees, the
// auction pages and the auction buying guide) or one the
// owner has confirmed on 21 December 2026: the portals we use (named, but not promised per property or tied to the
// fee, at the owner's request), professional photographs included, a floor plan for homes, drone footage at extra
// cost and priced on request, viewings accompanied by us or shown by the seller, and the 12-week agreement for
// homes with its withdrawal fee. The commercial page gives no agreement length: none has been decided. The auction
// page names no portals and no drone footage for auction lots: neither has been confirmed for them.
// No page names a percentage fee, so a fee change does not touch them.
// OFF SWITCH: set MK_ON to false. The pages are no longer answered and the links and sitemap lines go.
const MK_ON = true;
const MK_SITE = "https://assuredestates.co.uk", MK_DATE = "2026-12-21";
const MK_PATH = "/how-we-market", MK_COM = "/how-we-market-commercial", MK_AUC = "/how-we-market-auction";
const MK_TITLE = "How we market your home | Assured Estates";
const MK_DESC = "Professional photographs, a measured floor plan, viewings and an update every Friday. We use the major property portals, including Rightmove, Zoopla, PrimeLocation and OnTheMarket.";
const MK_CTITLE = "How we market your commercial property | Assured Estates";
const MK_CDESC = "Professional photographs, details written for commercial buyers and an update every Friday. We use the commercial property portals, including CoStar and NovaLoca.";
const MK_ATITLE = "How we market your property at auction | Assured Estates";
const MK_ADESC = "Photographs, a legal pack, your own page in our online catalogue and viewings for buyers. Homes and commercial property, with our first auction in late June 2027.";
const mkBytes = (s) => new TextEncoder().encode(s);
// First place pat starts in b at or after from and before to, or -1.
function mkFind(b, pat, from, to) {
  const n = pat.length, c = pat[0], end = Math.min(to === undefined ? b.length : to, b.length) - n;
  let i = b.indexOf(c, from || 0);
  while (i !== -1 && i <= end) {
    let k = 1;
    while (k !== n && b[i + k] === pat[k]) k++;
    if (k === n) return i;
    i = b.indexOf(c, i + 1);
  }
  return -1;
}
// b with each [at, cut, bytes] edit applied, or null when two edits overlap.
function mkSplice(b, edits) {
  edits.sort((x, y) => x[0] - y[0]);
  let size = b.length;
  for (let i = 0; i < edits.length; i++) {
    if (i && edits[i][0] < edits[i - 1][0] + edits[i - 1][1]) return null;
    size += edits[i][2].length - edits[i][1];
  }
  const out = new Uint8Array(size);
  let from = 0, to = 0;
  for (const e of edits) {
    out.set(b.subarray(from, e[0]), to); to += e[0] - from;
    out.set(e[2], to); to += e[2].length; from = e[0] + e[1];
  }
  out.set(b.subarray(from), to);
  return out;
}
const MK_STYLE = mkBytes('<style id="mk-css">' + ".mk-page .px-stats{margin:0}.mk-page .px-band.mk-first{padding-bottom:0}.mk-page .px-band.mk-flow{padding-top:0}.mk-rows{display:grid;gap:72px}.mk-row{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);gap:64px;align-items:center}.mk-row:nth-child(even) .mk-pic{order:2}.mk-pic{position:relative;margin:0;overflow:hidden;background:#E9EDF0}.mk-pic img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover}.mk-tag{position:absolute;left:0;top:0;background:#1E2328;color:#fff;font-size:12px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;padding:10px 16px}.mk-txt>small{display:block;font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#2F4558;margin:0 0 10px}.mk-txt h2{font-weight:400;font-size:clamp(26px,2.8vw,36px);line-height:1.15;margin:0 0 16px;color:#1E2328}.mk-txt p{font-size:16.5px;line-height:1.65;color:#3C454D;margin:0 0 14px;max-width:34em}.mk-txt p a,.mk-q p a{color:#2F4558;text-decoration:underline;text-underline-offset:3px}.mk-ticks{list-style:none;margin:20px 0 0;padding:0;max-width:34em}.mk-ticks li{position:relative;margin:0;padding:11px 0 11px 30px;border-top:1px solid #DDE2E7;font-size:15.5px;line-height:1.5;color:#1E2328}.mk-ticks li:last-child{border-bottom:1px solid #DDE2E7}.mk-ticks li:before{content:\"\";position:absolute;left:2px;top:17px;width:11px;height:6px;border-left:2px solid #2F4558;border-bottom:2px solid #2F4558;transform:rotate(-45deg)}.mk-portals{list-style:none;margin:4px 0 18px;padding:0;display:flex;flex-wrap:wrap;gap:8px}.mk-portals li{margin:0;border:1px solid #C9D1D8;background:#fff;padding:9px 14px;font-size:14.5px;font-weight:600;color:#1E2328}.mk-note{margin:26px 0 0;font-size:14.5px;line-height:1.6;color:#56606A;max-width:52em}.mk-faqs{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.9fr);gap:72px;align-items:start}.mk-ask{position:sticky;top:112px}.mk-ask h2{font-weight:400;font-size:clamp(26px,3vw,38px);line-height:1.15;margin:0 0 12px;color:#1E2328}.mk-ask>p{margin:0;color:#56606A;font-size:16px;line-height:1.6}.mk-ask>p.gf-cw{margin-top:20px;max-width:340px}.mk-q{border-top:1px solid #DDE2E7;padding:22px 0}.mk-q:last-child{border-bottom:1px solid #DDE2E7}.mk-q h3{font-family:Inter,system-ui,sans-serif!important;font-size:18px;line-height:1.4;font-weight:600;margin:0 0 8px;color:#1E2328}.mk-q p{margin:0;font-size:16px;line-height:1.65;color:#3C454D}@media (max-width:900px){.mk-rows{gap:44px}.mk-row{grid-template-columns:1fr;gap:20px}.mk-row:nth-child(even) .mk-pic{order:0}.mk-pic img{aspect-ratio:16/10}.mk-txt p{font-size:16px}.mk-faqs{grid-template-columns:1fr;gap:26px}.mk-ask{position:static}.mk-q{padding:18px 0}.mk-q h3{font-size:17px}}.mk-cta{background:#1E2328;color:#fff}.mk-cta-in{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:48px;align-items:center}.mk-cta h2{font-weight:400;font-size:clamp(26px,3vw,38px);line-height:1.15;margin:0 0 12px;color:#fff}.mk-cta p{margin:0;font-size:16.5px;line-height:1.65;color:#D5DBE0;max-width:36em}.mk-cta-btns{display:flex;flex-wrap:wrap;gap:10px;justify-content:flex-end}.mk-cta .px-btn.mk-wa{background:#25D366;border-color:#25D366;color:#fff}.mk-cta .px-btn.mk-wa:hover{background:#1FB959;border-color:#1FB959;color:#fff}@media (max-width:1200px){.mk-cta-in{grid-template-columns:1fr;gap:24px}.mk-cta-btns{justify-content:flex-start}.mk-cta-btns .px-btn{flex:1 1 220px;text-align:center}}" + "</style>");
// Photos (Unsplash, free licence; no credit shown, as on the rest of the site). None is used on another page.
const MK_PHOTO = {
  cam: ["1780147333181-ae465cee9d33", "A camera on a tripod set up to photograph a bright living room", "70% 45%"],
  room: ["1633505899118-4ca6bd143043", "A bright living room with two sofas and tall windows", "50% 60%"],
  plan: ["1610650394144-a778795cf585", "A measured floor plan drawing on a desk with pencils and a ruler", "50% 50%"],
  web: ["1740220501390-90302389b06a", "A person looking at a phone beside an open laptop", "60% 50%"],
  drone: ["1773750923572-452c49f556b2", "A small camera drone in flight against a clear blue sky", "50% 50%"],
  cFloor: ["1542081403278-ba5973c25c7a", "An empty office floor with windows along two sides", "50% 55%"],
  cRoom: ["1785308269633-d4df5e40f942", "A bright, empty office with white walls and a row of windows", "50% 50%"],
  cFacts: ["1775163024488-e88e4a71179f", "Two people going through paperwork at a table", "50% 50%"],
  cWeb: ["1713947503717-b5b1deec8a0d", "A man checking paperwork at a laptop in an office", "60% 40%"],
  cAir: ["1758304481643-6fdd6864b895", "Industrial units with flat roofs seen from above", "50% 50%"],
  aTop: ["1769029265788-d7921a103403", "A wooden auction gavel resting on its block", "50% 50%"],
  aPhoto: ["1734417511653-252ab0709e32", "A phone taking a photograph of a bright kitchen", "50% 50%"],
  aPack: ["1468779036391-52341f60b55d", "A stack of thick document folders", "70% 50%"],
  aWeb: ["1536300099515-6c61b290b654", "A man looking at his phone beside a laptop by a window", "60% 40%"],
  aKeys: ["1741156386380-0236c72eb6f9", "A hand holding a set of house keys in a hallway", "40% 50%"],
};
const mkU = (id, w) => "https://images.unsplash.com/photo-" + id + "?w=" + w + "&amp;q=72&amp;auto=format&amp;fit=crop";
function mkImg(k, top) {
  const p = MK_PHOTO[k], ws = top ? [640, 960, 1400, 1920] : [480, 720, 1100];
  return '<img src="' + mkU(p[0], top ? 1400 : 720) + '" srcset="' + ws.map((w) => mkU(p[0], w) + " " + w + "w").join(", ") + '" sizes="' + (top ? "100vw" : "(max-width: 900px) 94vw, 620px") +
    '" alt="' + p[1] + '" width="' + (top ? 1600 : 1100) + '" height="' + (top ? 700 : 825) + '"' + (top ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"') + ' style="object-position:' + p[2] + '" onerror="this.remove()">';
}
const mkIco = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
const MK_I = {
  camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z", tick: "M6 3h9l4 4v14H6zM15 3v4h4M9 14l2 2 4-5",
  globe: "M12 21a9 9 0 100-18 9 9 0 000 18zM3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18", eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z",
  cal: "M4 6h16v15H4zM4 10h16M8 3v4M16 3v4M8 14h3M8 17h6",
  people: "M9 11a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM2.5 20c0-3.5 3-5.5 6.5-5.5s6.5 2 6.5 5.5M16 4.2a3.5 3.5 0 010 6.6M18 14.8c2.2.6 3.5 2.3 3.5 5.2",
  chat: "M4 5h16v11H9l-5 4zM8 10.5h.01M12 10.5h.01M16 10.5h.01", user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6",
  open: "M7 11V8a5 5 0 019.6-2M5 11h14v10H5zM12 15v2", page: "M4 5h16v14H4zM4 9h16M8 13h5M8 16h8", tag: "M3 12V4h8l10 10-8 8zM7.5 8h.01",
  chart: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6", gavel: "M13 5l6 6M10 8l6 6M11.5 6.5l-6 6M17.5 12.5l-3 3M9 10l-6 6 2 2 6-6M13 21h8",
};
// The questions, used for each page and for its data block, so the two can never differ. [question, answer, link added on the page only]
const MK_FAQ = [
  ["Do I pay anything up front?", "No. There is nothing to pay when you instruct us. The photographs and the floor plan are included in our fee, which is paid from the sale money on completion, and if we do not sell your home you do not pay us.", ' Every figure is on our <a href="/fees">fees page</a>.'],
  ["Where will my home be advertised?", "We use the major property portals, including Rightmove, Zoopla, PrimeLocation and OnTheMarket, alongside our own website.", ""],
  ["Can I see the listing before it goes live?", "Yes. You see the photographs, the floor plan and the description, and nothing is advertised until you have approved it.", ""],
  ["Do I have to show buyers round?", "No, it is your choice. We can accompany viewings for you, or you can show buyers round yourself if you prefer. Either way, within one working day you hear what the buyer thought.", ""],
  ["How much is drone footage?", "Drone footage is an optional extra and costs more. Ask us and we will give you a price before anything is booked.", ""],
  ["What if my home is not getting viewings?", "Your Friday update shows the week's viewings and enquiries, so you can see how the listing is doing. If we think something should change, such as the asking price, we show you the evidence first and you decide.", ""],
  ["How long do I sign up for?", "Our sole agency agreement runs for 12 weeks, with a two-week notice period after that. Sole agency means we are the only agent selling your home during the agreement. If you take your home off the market during the 12 weeks, there is a withdrawal fee of \u00a3300 + VAT (\u00a3360). If your home does not sell, you pay us nothing.", ""],
  ["What if I sell at auction instead?", "Photographs, marketing and the legal pack are included in the auction fee, with no entry fee to pay up front. Every lot has its own page, and the catalogue is published four to six weeks before the auction. Our first auction is in late June 2027.", ' See <a href="/how-we-market-auction">how we market property at auction</a>.'],
];
const MK_CFAQ = [
  ["Do I pay anything up front?", "No. There is nothing to pay when you instruct us. The photographs and the marketing are included in our fee, which is paid on completion, and every cost is set out before you sign.", ' Our commercial fee is on the <a href="/faq">questions page</a>.'],
  ["Where will my property be advertised?", "We use the commercial property portals, including CoStar and NovaLoca, alongside our own website.", ""],
  ["What kinds of commercial property do you sell?", "Shops and retail units, offices, mixed-use buildings, land and development sites, hospitality and going concerns, and tenanted investments, across Staffordshire and the Midlands. We sell commercial property. We do not let it.", ' See <a href="/commercial">what we sell</a>.'],
  ["My property is let. Can you still sell it?", "Yes. A tenanted property is sold on its income, with the leases set out for buyers.", ' Our guide to <a href="/guides/buying-commercial-property-use-classes-and-leases">use classes and leases</a> explains what buyers look at.'],
  ["Should I sell on the open market or at auction?", "We look at the property first, then recommend one route in writing, and you choose. The open market suits let investments and property with a clear market price. Auction suits vacant units, land, short leases and property that needs work. Our first auction is in late June 2027.", ' See <a href="/how-we-market-auction">how we market property at auction</a>.'],
  ["Can I see the listing before it goes live?", "Yes. You see the photographs and the details, and nothing is advertised until you have approved it.", ""],
  ["Do I have to show buyers round?", "No, it is your choice. We can accompany viewings for you, or you can show buyers round yourself if you prefer.", ""],
  ["How much is drone footage?", "Drone footage is an optional extra and costs more. Ask us and we will give you a price before anything is booked.", ""],
];
const MK_AFAQ = [
  ["Do I pay anything up front?", "No. There is no entry fee. Photographs, marketing and the legal pack are included in our fee, which is paid from the sale money on completion, and if the lot does not sell you do not pay us.", ' Every figure is on our <a href="/fees">fees page</a>.'],
  ["Do you sell commercial property at auction?", "Yes. Alongside houses and flats, we sell shops, offices, industrial units, mixed-use buildings, land and garages at auction, across Staffordshire and the Midlands.", ' See our <a href="/auctions/commercial">commercial lots</a>.'],
  ["When is your first auction?", "Our first auction is in late June 2027, with online bidding. We are taking entries now, and the catalogue is published four to six weeks before auction day.", ""],
  ["What does the legal pack cost me?", "Nothing up front. The legal pack is prepared with no upfront cost to you, and buyers download it free. If you withdraw the lot after the catalogue is published, we pass on the solicitor's legal pack invoice, and we tell you the figure before you sign anything.", ""],
  ["How do buyers view my property?", "Viewings are arranged for every lot, and the times are on its lot page. Buyers book a viewing by calling us or messaging us on WhatsApp.", ""],
  ["What happens on auction day?", "Bidding is online. If it passes your reserve, the highest bidder wins and contracts are exchanged there and then, so the sale is binding for both sides. The buyer pays a deposit at exchange and completes on the date in the legal pack, usually 28 days later.", ""],
  ["Who can bid on my property?", "Anyone who registers and passes our identity and anti-money laundering checks, from anywhere in England and Wales. Bidders can read the legal pack and see every cost before they bid.", ' Our <a href="/auctions/buying-guide">buying guide</a> takes them through every step.'],
  ["Should my property go to auction or the open market?", "Our free appraisal values it for both and tells you which route suits it. If we think it would do better on the open market, we will say so.", ' See <a href="/how-we-market">how we market homes on the open market</a>.'],
];
function mkData(pg) {
  const org = { "@type": "Organization", name: "Assured Estates", url: MK_SITE + "/" };
  const trail = [["Home", "/"]].concat(pg.crumbs, [[pg.name, pg.path]]);
  const d = { "@context": "https://schema.org", "@graph": [
    { "@type": "WebPage", name: pg.name, description: pg.desc, url: pg.url, dateModified: MK_DATE, publisher: org },
    { "@type": "BreadcrumbList", itemListElement: trail.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c[0], item: MK_SITE + c[1] })) },
    { "@type": "FAQPage", mainEntity: pg.faq.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) },
  ] };
  return '<script type="application/ld+json">' + JSON.stringify(d).replace(/</g, "\\u003c") + "</script>";
}
// The parts both pages are made of.
const mkBtn = (cls, text, href) => '<a class="px-btn ' + cls + '" href="' + href + '">' + text + "</a>";
const mkHead = (h, p) => '<div class="px-head"><div><h2>' + h + "</h2>" + (p ? "<p>" + p + "</p>" : "") + "</div></div>";
const mkTile = (x) => "<li>" + mkIco(x[0]) + "<b>" + x[1] + "</b><span>" + x[2] + "</span></li>";
const mkLink = (x) => '<li><a class="px-t" href="' + x[0] + '"><b>' + x[1] + "</b><span>" + x[2] + "</span></a></li>";
const mkRow = (k, tag, small, h, body) => '<div class="mk-row"><figure class="mk-pic">' + mkImg(k, false) + (tag ? '<span class="mk-tag">' + tag + "</span>" : "") + '</figure><div class="mk-txt"><small>' + small + "</small><h2>" + h + "</h2>" + body + "</div></div>";
const mkList = (cls, a) => '<ul class="' + cls + '">' + a.map((x) => "<li>" + x + "</li>").join("") + "</ul>";
const mkTicks = (a) => mkList("mk-ticks", a);
const mkHero = (k, trail, kick, h1, lede, btns, facts) => '<section class="px-hero px-k-mk">' + mkImg(k, true) + '<div class="px-hero-in"><p class="px-crumbs"><a href="/">Home</a><span>/</span>' + trail + '</p><p class="px-kick">' + kick + "</p>" +
  "<h1>" + h1 + '</h1><p class="px-lede">' + lede + '</p><div class="px-btns">' + btns + "</div>" + mkList("px-facts", facts) + "</div></section>";
const mkStats = (a) => '<div class="px-band mk-first"><div class="px-stats">' + a.map((x) => "<div><b>" + x[0] + "</b><span>" + x[1] + "</span></div>").join("") + "</div></div>";
const mkAsk = (h, faq) => '<section><div class="px-band"><div class="mk-faqs"><div class="mk-ask"><h2>' + h + "</h2><p>Something else you would like to know? Call or WhatsApp us, 8am to 6pm, Monday to Saturday.</p>" +
  '<p class="gf-cw"><a class="gf-call" href="tel:+441218150208">Call 0121 815 0208</a><a class="gf-wa gf-btn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></p></div><div class="mk-faq">' +
  faq.map((q) => '<div class="mk-q"><h3>' + q[0] + "</h3><p>" + q[1].replace(/'/g, "&rsquo;").replace(/\u00a3/g, "&pound;") + q[2] + "</p></div>").join("") + "</div></div></div></section>";
const mkNext = (links, dark) => '<section class="px-grey"><div class="px-band">' + mkHead("Read next", "") + '<ul class="px-tiles">' + links.map(mkLink).join("") +
  '<li class="px-dark"><a class="px-t" href="' + dark[0] + '"><b>' + dark[1] + "</b><span>" + dark[2] + "</span></a></li></ul></div></section>";
// The site's enquiry form, or "" without it. For the commercial page it takes the wording the Commercial page gives the same form.
function mkBand(com) {
  let band = "";
  try { if (typeof gfBand === "function") band = gfBand("seller") || ""; } catch (e) { band = ""; }
  if (!band || !com) return band;
  return band.replace('aria-label="Request a free valuation"', 'aria-label="Tell us about your commercial property"').replace("<h2>Request a free valuation</h2>", "<h2>Tell us about your commercial property</h2>")
    .replace(/(<div class="gf-copy"><h2>[^<]*<\/h2><p>)[^<]*(<\/p>)/, "$1Say what it is and where, and we will come back to you within one working day with a written appraisal. It is free and there is no obligation.$2")
    .replace("<li>A written valuation, for the open market and for auction</li>", "<li>A written appraisal, for the open market and for auction</li>").replace(">Request my free valuation</button>", ">Request my free appraisal</button>");
}
// The middle of the page for homes.
function mkHomeHtml() {
  let sold = "";
  try { if (typeof pxSold === "function") sold = pxSold("mix", "") || ""; } catch (e) { sold = ""; }
  const band = mkBand(false), val = band ? "#gf" : "/sell#form";
  return '<main class="mk-page">' +
    mkHero("cam", "How we market your home", "Estate agency &middot; marketing", "How we market your home",
      "Professional photographs and a measured floor plan, advertised where buyers search. We can accompany viewings for you, and we update you every Friday until the day you complete.",
      mkBtn("px-w", "Get a free valuation", val) + mkBtn("px-o", "See what is included", "#mk-inc"), ["Nothing to pay up front", "You approve the listing first", "No sale, no fee"]) +

    '<section id="mk-inc">' + mkStats([
      ["Every Friday", "An update on viewings, feedback, enquiries and offers, whether or not there is news."],
      ["&pound;0 up front", "Nothing to pay when you instruct us. Our fee is paid from the sale money on completion."],
      ["1 working day", "The longest you wait to hear what a buyer thought of your home after a viewing."]]) +
    '<div class="px-band"><div class="mk-rows">' +
    mkRow("room", "", "Photography", "Photographs taken by a professional",
      "<p>Most buyers see your home on a screen before they see it in person, so the photographs are the first viewing. Every home we sell is photographed by a professional photographer, not on a phone.</p>" +
      '<p>Getting ready for the photographer? Read <a href="/guides/preparing-your-home-for-viewings">preparing your home for viewings</a>.</p>' +
      mkTicks(["Included in the fee", "You see every photograph before the listing goes live"])) +
    mkRow("plan", "", "Floor plan", "A floor plan, measured and drawn",
      "<p>A floor plan shows a buyer how the rooms fit together before they book a viewing, so the people who come round already know the layout could suit them.</p>" +
      mkTicks(["Measured and drawn for your listing", "Included in the fee"])) +
    mkRow("web", "", "Online", "Listed where buyers search",
      "<p>Most buyers start their search on a property portal, so that is where we advertise. We use the major portals, including these.</p>" +
      mkList("mk-portals", ["Rightmove", "Zoopla", "PrimeLocation", "OnTheMarket"]) +
      "<p>It is on our own website too, where a buyer can save it, work out the mortgage and ask for a viewing.</p>" +
      mkTicks(["A description written for your home, not copied from a template", "You approve the listing before it goes live"])) +
    mkRow("drone", "Optional extra", "Drone footage", "Drone footage, if you want it",
      "<p>Drone footage shows what a photograph from the ground cannot: the whole plot, the land and what is around it. It suits homes with a large garden, land or a view.</p>" +
      "<p>It costs extra. Ask us and we will give you a price first, and nothing is added without your say-so.</p>") +
    "</div></div></section>" +

    '<section class="px-grey"><div class="px-band">' + mkHead("Also included", "What every seller gets from us, from the first viewing to the day you complete.") + '<ul class="px-tiles">' +
    [[MK_I.eye, "Viewings, your choice", "We can accompany viewings for you, or you can show buyers round yourself. Tell us which you prefer."],
      [MK_I.people, "Buyers registered with us", "Buyers who have told us what they are looking for are contacted when a matching home comes up."],
      [MK_I.chat, "Enquiries by phone, WhatsApp or online", "Buyers can call, message us on WhatsApp or ask through the website, 8am to 6pm, Monday to Saturday."],
      [MK_I.user, "One named person", "The same person looks after your sale from the valuation to completion."],
      [MK_I.tag, "Every offer passed on", "We tell you about every offer as soon as we receive it, with the buyer&rsquo;s position checked. The decision is always yours."],
      [MK_I.cal, "Chased to completion", "Once you accept an offer, we chase both solicitors, the buyer and the rest of the chain every week."]].map(mkTile).join("") +
    "</ul></div></section>" +

    '<section><div class="px-band">' + mkHead("From your go-ahead to your first viewing", "Marketing starts once you have signed our agreement and we have confirmed your identity, as the law requires.") + '<ol class="px-steps">' +
    [[MK_I.camera, "Photographs and floor plan", "We arrange both, at a time that suits you."],
      [MK_I.tick, "You approve the listing", "You see the photographs, floor plan and description. Nothing goes live until you say yes."],
      [MK_I.globe, "Your home goes live", "On the portals and on our own website."],
      [MK_I.eye, "Viewings begin", "We accompany them, or you show buyers round yourself. Within one working day you hear what each buyer thought."],
      [MK_I.cal, "An update every Friday", "Viewings, feedback, enquiries and offers, until the day you complete."]].map(mkTile).join("") +
    "</ol></div></section>" +

    '<section class="px-grey"><div class="px-band">' + mkHead("You always know how it is going", "") + '<ul class="px-tiles px-inv">' +
    [[MK_I.page, "Your own progress page", "A private page for your sale, with no login needed. It shows your viewings, your enquiries and how many offers have come in."],
      [MK_I.cal, "What each Friday update covers", "The week&rsquo;s viewings and what each buyer said, the viewings booked, new enquiries and any offers."],
      [MK_I.chart, "Evidence before any price change", "If we ever suggest changing your asking price, we show you the sold prices behind it first."]].map(mkTile).join("") +
    '</ul><p class="mk-note">These are among the commitments we make to every seller. <a href="/our-promise">Read all twelve</a>.</p></div></section>' +

    sold + band + mkAsk("Questions sellers ask", MK_FAQ) +
    mkNext([["/our-promise", "Our 12 promises", "The commitments behind this page, written down so you can hold us to them."],
      ["/fees", "Our fees", "Every figure, with worked examples."],
      ["/guides/preparing-your-home-for-viewings", "Preparing your home for viewings", "Simple things that help, room by room."],
      ["/which-route", "Estate agency or auction?", "A one-minute check of which route suits your property."],
      [MK_COM, "Selling a shop, an office or land?", "How we market commercial property."]], ["/instruct", "Ready to sell?", "Instruct us online in about three minutes."]) +
    "</main>";
}
// The middle of the page for commercial property. It has no sold strip: the strip shows homes.
function mkComHtml() {
  const band = mkBand(true), ask = band ? "#gf" : "/commercial#gf";
  return '<main class="mk-page mk-com">' +
    mkHero("cFloor", '<a href="/commercial">Commercial</a><span>/</span>How we market your commercial property', "Commercial property &middot; marketing", "How we market your commercial property",
      "Professional photographs and details written for commercial buyers, advertised where occupiers, investors and developers search. One named person looks after your sale, with an update every Friday.",
      mkBtn("px-w", "Ask for a free appraisal", ask) + mkBtn("px-o", "See what is included", "#mk-inc"), ["Free written appraisal", "You approve the listing first", "Nothing to pay up front"]) +

    '<section id="mk-inc">' + mkStats([
      ["1 working day", "How soon we come back to you with a free written appraisal, for the open market and for auction."],
      ["&pound;0 up front", "Nothing to pay when you instruct us. Our fee is paid on completion."],
      ["Every Friday", "An update on viewings, enquiries and offers, whether or not there is news."]]) +
    '<div class="px-band"><div class="mk-rows">' +
    mkRow("cRoom", "", "Photography", "Photographs taken by a professional",
      "<p>A buyer decides from the photographs whether a building is worth a visit. Your property is photographed by a professional photographer, not on a phone.</p>" +
      mkTicks(["Included in the fee", "You see every photograph before the listing goes live"])) +
    mkRow("cFacts", "", "The details", "The facts a commercial buyer asks for",
      "<p>Commercial buyers want the facts before they book a viewing. We write the details around them: what the property is and what it can be used for, its size and, if it is let, the tenancy and the rent.</p>" +
      '<p>A tenanted property is sold on its income, with the leases set out for buyers. Our guides explain <a href="/guides/buying-commercial-property-use-classes-and-leases">use classes and leases</a> and <a href="/guides/commercial-property-costs-tax-and-checks">costs, tax and checks</a>.</p>' +
      mkTicks(["Written for your property, not copied from a template", "You approve the details before they go live"])) +
    mkRow("cWeb", "", "Online", "Advertised where occupiers and investors search",
      "<p>Occupiers, investors and developers look for property on the commercial portals, so that is where we advertise. We use the commercial property portals, including these.</p>" +
      mkList("mk-portals", ["CoStar", "NovaLoca"]) +
      "<p>It is on our own website too.</p>") +
    mkRow("cAir", "Optional extra", "Drone footage", "Drone footage, if you want it",
      "<p>Drone footage shows what a photograph from the ground cannot: the roof, the yard, the access and the boundaries. It suits land, development sites and larger buildings.</p>" +
      "<p>It costs extra. Ask us and we will give you a price first, and nothing is added without your say-so.</p>") +
    "</div></div></section>" +

    '<section class="px-grey"><div class="px-band">' + mkHead("Also included", "What every commercial seller gets from us, from the appraisal to the day you complete.") + '<ul class="px-tiles">' +
    [[MK_I.eye, "Viewings, your choice", "We can accompany viewings for you, or you can show buyers round yourself. Tell us which you prefer."],
      [MK_I.chat, "Enquiries by phone, WhatsApp or online", "Buyers can call, message us on WhatsApp or ask through the website, 8am to 6pm, Monday to Saturday."],
      [MK_I.user, "One named person", "The same person looks after your sale from the appraisal to completion."],
      [MK_I.tag, "Every offer reported to you", "We tell you about every offer as soon as we receive it. The decision is always yours."],
      [MK_I.page, "Every cost set out first", "You see every cost in writing before you sign anything."],
      [MK_I.cal, "Chased to completion", "Once you accept an offer, we chase both solicitors and the buyer every week."]].map(mkTile).join("") +
    "</ul></div></section>" +

    '<section><div class="px-band">' + mkHead("Open market or auction", "We look at the property first, then recommend one route in writing. You choose.") + '<ul class="px-tiles px-inv">' +
    [[MK_I.globe, "On the open market", "Advertised to occupiers, investors and developers. It suits let investments and property with a clear market price."],
      [MK_I.gavel, "At auction", "A fixed date, with exchange when the hammer falls. It suits vacant units, land, short leases and property that needs work. Our first auction is in late June 2027."],
      [MK_I.chart, "One appraisal for both", "Your written appraisal covers the open market and auction, so you can compare the two before you decide."]].map(mkTile).join("") +
    '</ul><p class="mk-note">See <a href="/commercial">what we sell</a> and <a href="/auctions">how our auctions work</a>.</p></div></section>' +

    '<section><div class="px-band mk-flow">' + mkHead("From your first call to your first viewing", "Marketing starts once you have signed our agreement and we have confirmed your identity, as the law requires.") + '<ol class="px-steps">' +
    [[MK_I.page, "A free written appraisal", "Tell us what it is and where. Within one working day we come back with a written appraisal and the route we recommend."],
      [MK_I.camera, "Photographs and details", "We arrange the photographs and write the details."],
      [MK_I.tick, "You approve the listing", "You see the photographs and the details. Nothing goes live until you say yes."],
      [MK_I.globe, "Your property goes live", "On the commercial portals and on our own website."],
      [MK_I.eye, "Viewings and offers", "Every offer is reported to you, with an update every Friday."]].map(mkTile).join("") +
    "</ol></div></section>" +

    band + mkAsk("Questions commercial sellers ask", MK_CFAQ) +
    mkNext([["/commercial", "Commercial property", "What we sell and the two ways to sell it."],
      ["/guides/buying-commercial-property-use-classes-and-leases", "Commercial: use classes and leases", "What the use class allows and what the lease is worth."],
      ["/guides/commercial-property-costs-tax-and-checks", "Commercial: costs, tax and checks", "VAT, Stamp Duty, business rates, EPC and asbestos."],
      ["/auctions", "How our auctions work", "Our first auction is in late June 2027."],
      [MK_PATH, "Selling a home?", "How we market houses and flats."]], [ask, "Ready to talk?", "Ask for a free written appraisal. There is no obligation."]) +
    "</main>";
}
// The middle of the auction page, for homes and commercial lots. It has no sold strip (no auction has been held yet)
// and no enquiry form: the free auction appraisal has its own form on /auctions/appraisal, which the page links to.
function mkAucHtml() {
  const ask = "/auctions/appraisal";
  return '<main class="mk-page mk-auc">' +
    mkHero("aTop", '<a href="/auctions">Auctions</a><span>/</span>How we market your property at auction', "Auctions &middot; marketing", "How we market your property at auction",
      "Homes and commercial property, photographed and given their own page in our online catalogue with the legal pack, then shown to buyers who have registered and passed our checks. Our first auction is in late June 2027, and we are taking entries now.",
      mkBtn("px-w", "Book a free auction appraisal", ask) + mkBtn("px-o", "See what is included", "#mk-inc"), ["Free auction appraisal", "No entry fee", "Nothing to pay if it does not sell"]) +

    '<section id="mk-inc">' + mkStats([
      ["1 working day", "How soon you get your free appraisal: a guide price, a suggested reserve, the costs and the timetable."],
      ["4 to 6 weeks", "How long before auction day the catalogue is published, with viewings and the legal pack for every lot."],
      ["Every Monday", "A report on your lot: page views, saves, legal pack downloads, approved bidders and bids."]]) +
    '<div class="px-band"><div class="mk-rows">' +
    mkRow("aPhoto", "", "Photography", "Photographs for your lot page",
      "<p>Buyers decide from the photographs whether a lot is worth a viewing and a look at the legal pack. Every lot is photographed for its own page in our catalogue.</p>" +
      mkTicks(["Included in the fee", "No entry fee to pay up front"])) +
    mkRow("aPack", "", "Legal pack", "The legal pack, ready for buyers",
      "<p>Serious bidders read the legal pack before they bid, and so do their solicitors. It is prepared with no upfront cost to you, and buyers download it free from your lot page.</p>" +
      "<p>If the pack changes, everyone who saved your lot or downloaded the pack is emailed, and the change is shown in the lot&rsquo;s legal pack history.</p>" +
      mkTicks(["Prepared with no upfront cost", "Free for buyers to download"])) +
    mkRow("aWeb", "", "Online catalogue", "Your lot&rsquo;s own page in our catalogue",
      "<p>Every lot has its own page: photographs, guide price, legal pack, viewing times and every cost a buyer will pay, with our buyer fee printed beside the guide price.</p>" +
      "<p>Buyers can save your lot, download the catalogue as a PDF and bid online from anywhere in England and Wales.</p>" +
      mkTicks(["Published four to six weeks before auction day", "Homes and commercial lots in their own sections"])) +
    mkRow("aKeys", "", "Viewings", "Viewings for buyers",
      "<p>Viewings are arranged for every lot, so bidders know what they are buying. The times are on the lot page, and buyers book by calling us or messaging us on WhatsApp.</p>" +
      mkTicks(["Viewing times on your lot page", "Buyers book by phone or WhatsApp"])) +
    "</div></div></section>" +

    '<section class="px-grey"><div class="px-band">' + mkHead("Also included", "What every auction seller gets from us, from the appraisal to auction day.") + '<ul class="px-tiles">' +
    [[MK_I.user, "Bidders checked first", "Everyone who bids registers first and passes identity and anti-money laundering checks."],
      [MK_I.globe, "Online bidding", "Buyers bid online from anywhere in England and Wales, not only the people who can get to a saleroom."],
      [MK_I.chat, "Buyers told about new lots", "People who have asked to hear about our auctions are told when the catalogue is published."],
      [MK_I.people, "Interest you can see", "Your lot page shows how many approved bidders are in the sale and how many people have saved the lot, once there are three or more."],
      [MK_I.tag, "Every cost shown to buyers", "Our buyer fee is printed beside the guide price, so bidders know the full cost before they bid."],
      [MK_I.tick, "Exchange on the day", "If bidding passes your reserve, contracts are exchanged when the lot sells, so the sale is binding for both sides."]].map(mkTile).join("") +
    "</ul></div></section>" +

    '<section><div class="px-band">' + mkHead("Homes and commercial property", "Homes and commercial lots are listed in their own sections of our catalogue.") + '<ul class="px-tiles">' +
    [["/auctions/residential", "Residential lots", "Houses and flats, probate and empty property, and tenanted homes."],
      ["/auctions/commercial", "Commercial lots", "Shops, offices, industrial units, mixed use, land and garages."],
      ["/lot-14-32-lode-lane-solihull", "See an example lot", "How a lot page looks: photographs, guide price, buyer fee, viewing times and legal pack."]].map(mkLink).join("") +
    "</ul></div></section>" +

    '<section><div class="px-band mk-flow">' + mkHead("From your appraisal to completion", "") + '<ol class="px-steps">' +
    [[MK_I.page, "A free appraisal", "A guide price, a suggested reserve, the costs and the timetable, within one working day."],
      [MK_I.camera, "We prepare the lot", "Photographs and the legal pack, with no entry fee."],
      [MK_I.globe, "The catalogue is published", "Four to six weeks before auction day, with viewings and the legal pack for every lot."],
      [MK_I.gavel, "Auction day", "Bidding is online. If it passes your reserve, the highest bidder wins and contracts are exchanged."],
      [MK_I.cal, "Completion", "The buyer completes on the date in the legal pack, usually 28 days after the auction."]].map(mkTile).join("") +
    "</ol></div></section>" +

    '<section class="px-grey"><div class="px-band">' + mkHead("You always know how it is going", "") + '<ul class="px-tiles px-inv">' +
    [[MK_I.cal, "A report every Monday", "Page views, saves, legal pack downloads, approved bidders and bids, and what is new since last week."],
      [MK_I.page, "Legal pack history", "Any change to the legal pack is shown on your lot page, and the buyers who saved the lot are told."],
      [MK_I.chart, "Every result published", "We publish every result after the auction. For a lot that does not sell, no figures are shown."]].map(mkTile).join("") +
    "</ul></div></section>" +

    '<section class="mk-cta"><div class="px-band"><div class="mk-cta-in"><div><h2>Thinking of selling at auction?</h2><p>Book a free auction appraisal. We tell you what we think your property could achieve, and whether auction is the right way to sell it. There is no obligation.</p></div>' +
    '<div class="mk-cta-btns">' + mkBtn("px-w", "Book a free auction appraisal", ask) + '<a class="px-btn px-o" href="tel:+441218150208">Call 0121 815 0208</a><a class="px-btn mk-wa" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></div></div></div></section>' +

    mkAsk("Questions auction sellers ask", MK_AFAQ) +
    mkNext([["/auctions", "Our auctions", "How our online auctions work, with our first sale in late June 2027."],
      ["/auctions/buying-guide", "The auction buying guide", "Every step and every cost, for the people who will bid on your lot."],
      ["/fees", "Our fees", "Every figure, with worked examples."],
      [MK_PATH, "Selling a home on the open market?", "How we market homes."],
      [MK_COM, "Selling commercial property on the open market?", "How we market commercial property."]], [ask, "Ready to talk?", "Book a free auction appraisal. There is no obligation."]) +
    "</main>";
}
// The three pages. bytes is the page's middle, made once.
const MK_PAGES = {};
MK_PAGES[MK_PATH] = { path: MK_PATH, url: MK_SITE + MK_PATH, name: "How we market your home", title: MK_TITLE, desc: MK_DESC, crumbs: [], faq: MK_FAQ, html: mkHomeHtml, bytes: null };
MK_PAGES[MK_COM] = { path: MK_COM, url: MK_SITE + MK_COM, name: "How we market your commercial property", title: MK_CTITLE, desc: MK_CDESC, crumbs: [["Commercial", "/commercial"]], faq: MK_CFAQ, html: mkComHtml, bytes: null };
MK_PAGES[MK_AUC] = { path: MK_AUC, url: MK_SITE + MK_AUC, name: "How we market your property at auction", title: MK_ATITLE, desc: MK_ADESC, crumbs: [["Auctions", "/auctions"]], faq: MK_AFAQ, html: mkAucHtml, bytes: null };
const mkMain = (pg) => pg.bytes || (pg.bytes = mkBytes(pg.html()));
const MK_P = { head: mkBytes("</head>"), main: mkBytes("<main"), mainEnd: mkBytes("</main>"), title: mkBytes("<title>"), titleEnd: mkBytes("</title>"), desc: mkBytes('<meta name="description" content="'),
  canon: mkBytes('<link rel="canonical" href="'), ogt: mkBytes('<meta property="og:title" content="'), ogd: mkBytes('<meta property="og:description" content="'), ogu: mkBytes('<meta property="og:url" content="'),
  q: mkBytes('"'), ld: mkBytes('<script type="application/ld+json">'), ldEnd: mkBytes("</script>"), px: mkBytes('<style id="px-css">') };
// The frame page's bytes with its middle and its title lines swapped for page pg's, or null.
function mkPage(b, pg) {
  const P = MK_P, head = mkFind(b, P.head, 0), m = head < 0 ? -1 : mkFind(b, P.main, head), z = m < 0 ? -1 : mkFind(b, P.mainEnd, m);
  if (z < 0 || mkFind(b, P.main, m + 1) > -1) return null;
  const edits = [], esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  let swaps = 0;
  const swap = (open, close, val) => { const a = mkFind(b, open, 0, head), s = a + open.length, e = a < 0 ? -1 : mkFind(b, close, s, head); if (e > -1) { edits.push([s, e - s, mkBytes(val)]); swaps++; } };
  swap(P.title, P.titleEnd, esc(pg.title)); swap(P.desc, P.q, esc(pg.desc)); swap(P.canon, P.q, pg.url);
  swap(P.ogt, P.q, esc(pg.title)); swap(P.ogd, P.q, esc(pg.desc)); swap(P.ogu, P.q, pg.url);
  if (swaps < 4) return null;
  // the frame page's own data block describes the frame page, so it goes
  const ld = mkFind(b, P.ld, 0, head), lz = ld < 0 ? -1 : mkFind(b, P.ldEnd, ld, head);
  if (lz > -1) edits.push([ld, lz + P.ldEnd.length - ld, new Uint8Array(0)]);
  // the shared picture-page styles, unless the frame already carries them; without them the page is not answered
  let styles = MK_STYLE;
  if (mkFind(b, P.px, 0, head) < 0) {
    if (typeof PX_STYLE === "undefined" || !PX_STYLE || !PX_STYLE.length) return null;
    styles = new Uint8Array(PX_STYLE.length + MK_STYLE.length); styles.set(PX_STYLE, 0); styles.set(MK_STYLE, PX_STYLE.length);
  }
  const data = mkBytes(mkData(pg)), top = new Uint8Array(styles.length + data.length);
  top.set(styles, 0); top.set(data, styles.length);
  edits.push([head, 0, top]);
  edits.push([m, z + P.mainEnd.length - m, mkMain(pg)]);
  return mkSplice(b, edits);
}
async function mkServe(request, env, ctx, inner, pg) {
  const url = new URL(request.url), hd = new Headers({ accept: "text/html" }), ck = request.headers.get("cookie"), ua = request.headers.get("user-agent");
  if (ck) hd.set("cookie", ck);
  if (ua && ua !== "assured-reports") hd.set("user-agent", ua);
  const res = await inner.fetch(new Request(url.origin + "/glossary", { headers: hd }), env, ctx);
  if (!res || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return null;
  const out = mkPage(new Uint8Array(await res.arrayBuffer()), pg);
  if (!out) return null;
  const oh = new Headers(res.headers); oh.delete("content-length"); oh.delete("etag"); oh.delete("last-modified");
  oh.set("content-type", "text/html; charset=utf-8"); oh.set("cache-control", "public, max-age=300");
  return new Response(request.method === "HEAD" ? null : out, { status: 200, headers: oh });
}
// One link to a new page on each of six pages that already talk about marketing: [wording it follows, what is added, the page it links to].
// The wording is as this block sees it, before the Agreement block outside it swaps some of these sentences.
const MK_A = '<a href="' + MK_PATH + '">';
const MK_LINKS = {
  "/instruct": ["<p>Everything in this list is included in the fee.</p>", "<p>" + MK_A + "See how we market your home</a>, step by step.</p>", MK_PATH],
  "/estate-agency": ["so you don't have to show people round yourself.", " " + MK_A + "How we market your home</a>.", MK_PATH],
  "/faq": ["<p>On Rightmove, Zoopla, PrimeLocation and OnTheMarket, and on our own website. All of these are included in the fee.", " " + MK_A + "How we market your home</a>.", MK_PATH],
  "/our-promise": ["You see the listing and approve it before it goes live.", " " + MK_A + "How we market your home</a>.", MK_PATH],
  "/commercial": ["We look at the property first, then recommend one route in writing. You choose.", ' See <a href="' + MK_COM + '">how we market commercial property</a>.', MK_COM],
  "/auctions": ["Photos, marketing and the legal pack are included in our fee, with no entry fee to pay up front.", ' See <a href="' + MK_AUC + '">how we market your property at auction</a>.', MK_AUC],
};
const MK_LINKB = {};
for (const k in MK_LINKS) MK_LINKB[k] = [mkBytes(MK_LINKS[k][0]), mkBytes(MK_LINKS[k][1]), mkBytes('href="' + MK_LINKS[k][2] + '"')];
// The page's bytes with its link added, or null to leave the page exactly as it is. The header and footer link to
// the new pages on every page, so only a link already in the middle of the page (between <main and </main>) keeps this one out.
function mkLinked(b, p) {
  const L = MK_LINKB[p];
  if (!L) return null;
  const a = mkFind(b, L[0], 0), m = mkFind(b, MK_P.main, 0), z = m < 0 ? -1 : mkFind(b, MK_P.mainEnd, m);
  if (a < 0 || z < 0 || a < m || a > z || mkFind(b, L[0], a + 1) > -1 || mkFind(b, L[2], m, z) > -1) return null;
  return mkSplice(b, [[a + L[0].length, 0, L[1]]]);
}
function mkSitemap(text) {
  if (!text.includes("</urlset>")) return text;
  let add = "";
  for (const k in MK_PAGES) if (!text.includes(MK_PAGES[k].url + "</loc>")) add += "<url><loc>" + MK_PAGES[k].url + "</loc><lastmod>" + MK_DATE + "</lastmod></url>";
  return add ? text.replace("</urlset>", add + "</urlset>") : text;
}
async function mkFetch(request, env, ctx, inner) {
  // Without the picture-page styles the pages cannot be drawn, so the block steps aside altogether: no pages, no links to them.
  if (!MK_ON || typeof PX_STYLE === "undefined" || !PX_STYLE || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let p = "";
  try { p = new URL(request.url).pathname; } catch (e) { return inner.fetch(request, env, ctx); }
  if (Object.prototype.hasOwnProperty.call(MK_PAGES, p)) {
    try { const r = await mkServe(request, env, ctx, inner, MK_PAGES[p]); if (r) return r; } catch (e) {}
    return inner.fetch(request, env, ctx);
  }
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || request.method !== "GET" || res.status !== 200) return res;
    if (p === "/sitemap.xml") {
      const spare = res.clone();
      try { const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag"); return new Response(mkSitemap(await res.text()), { status: 200, headers: hd }); } catch (e) { return spare; }
    }
    if (!Object.prototype.hasOwnProperty.call(MK_LINKB, p) || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
    let buf = null;
    try {
      buf = new Uint8Array(await res.arrayBuffer());
      const out = mkLinked(buf, p);
      if (!out) return new Response(buf, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return buf ? new Response(buf, { status: res.status, statusText: res.statusText, headers: res.headers }) : inner.fetch(request, env, ctx); }
  } catch (e) { return res; }
}
const AG_INNER = Object.assign({}, MK_INNER, { fetch(request, env, ctx) { return mkFetch(request, env, ctx, MK_INNER); } });
// ---------- end of How we market ----------

// ---------- Agreement wording (21 December 2026) ----------
// The owner changed the seller agreement on 21 December 2026: a 12-week sole agency agreement with a two-week
// notice period, a withdrawal fee during the 12 weeks, "we use" the property portals (not "included in the fee"),
// and viewings accompanied by us or shown by the seller. This block swaps the old sentences for the new ones on the
// pages that carry them. It wraps the finished Worker (How we market and everything inside it), so it sees each
// page last, after the other blocks have added their links. Nothing inside the older blocks is edited.
// Each swap is an exact sentence. If a sentence is not on the page (someone reworded it), nothing happens there.
// The full list with "before" and "after" for each page is in site-blocks/agreement/src/rules.mjs in the
// assured-news repository; the tests check every sentence is found the expected number of times.
// OFF SWITCH: set AG_ON to false. Nothing else needs undoing.
const AG_ON = true;
const AG_RULES = [[["/our-promise"],"<b>No tie-in</b><span>You can change agent, move to auction or withdraw at any time. There is no notice period and no charge for leaving.</span>","<b>A clear 12-week agreement</b><span>Our sole agency agreement runs for 12 weeks, with a two-week notice period after that. We explain it before you sign. If you take your home off the market during the 12 weeks, the withdrawal fee is £300 + VAT. You can move your sale to our auction at any time without a fee.</span>"],[["/our-promise"],"<span>We accompany every viewing. Within one working day you hear what the buyer thought, good or bad.","<span>We can accompany viewings for you, or you can show buyers round yourself. Either way, within one working day you hear what the buyer thought, good or bad."],[["/our-promise"]," And because there is no tie-in, you are free to leave at any point.",""],[["/our-promise"],"Valuations pitched to win the instruction, long contracts, fees that appeared late","Valuations pitched to win the instruction, contracts that were hard to follow, fees that appeared late"],[["/our-promise"],"no sale no fee, no tie-in, viewing feedback","no sale no fee, a clear 12-week agreement, viewing feedback"],[["/faq"],"Is there a tie-in?","How long is the agreement?"],[["/faq"],"No. You can change agent, move to auction or take your home off the market at any time, and there is no charge for doing so.","Our sole agency agreement runs for 12 weeks, with a two-week notice period after that. Sole agency means we are the only agent selling your home during the agreement. If you sign at home, online or by post, you also have 14 days to cancel. If you take your home off the market during the 12 weeks, there is a withdrawal fee of £300 + VAT (£360). If your home does not sell, you pay us nothing."],[["/faq"],"a floor plan, listings on Rightmove, Zoopla, PrimeLocation and OnTheMarket, accompanied viewings, handling offers,","a floor plan, advertising your home online, viewings, handling offers,"],[["/faq"],"We do. Viewings are accompanied, so you do not need to be there unless you would like to be.","You choose. We can accompany viewings for you, so you do not need to be there, or you can show buyers round yourself."],[["/faq"],"On Rightmove, Zoopla, PrimeLocation and OnTheMarket, and on our own website. All of these are included in the fee.","We use the major property portals, including Rightmove, Zoopla, PrimeLocation and OnTheMarket, and our own website."],[["/faq"],"Commercial sales are 2% + VAT of the sale price, with a minimum of £5,000 + VAT, paid on completion.","Commercial sales are 2% + VAT of the sale price, with a minimum of £5,000 + VAT, paid on completion. We advertise commercial property on CoStar and NovaLoca."],[["/faq"],"no sale no fee, no tie-in, valuations,","no sale no fee, our 12-week agreement, valuations,"],[["/estate-agency"],"One published fee, no sale no fee, no tie-in period, and one named person","One published fee, no sale no fee, a clear 12-week agreement, and one named person"],[["/estate-agency"],"We list your home online and accompany viewings, so you don't have to show people round yourself.","We list your home online. We can accompany viewings for you, or you can show buyers round yourself."],[["/estate-agency"],"<b>No sale, no fee, no tie-in</b><span>If we don't sell your home, you don't pay us, and you're not locked in.</span>","<b>No sale, no fee</b><span>If we don't sell your home, you don't pay us. Our agreement runs for 12 weeks, with a two-week notice period.</span>"],[["/estate-agency"],"<td>Accompanied viewings</td>","<td>Viewings, accompanied if you wish</td>"],[["/estate-agency"],"<td>No tie-in period</td>","<td>No fee if your home does not sell</td>"],[["/estate-agency"],"<td>No admin or withdrawal fee</td>","<td>No admin fee</td>"],[["/estate-agency"],"No sale, no fee. No tie-in. No buyer fee","No sale, no fee. 12-week agreement. No buyer fee"],[["/estate-agency"],"with every fee published, no sale no fee and no tie-in. Free written","with every fee published and no sale, no fee. Free written"],[["/estate-agency"],"for 1% + VAT, no sale no fee and no tie-in. Free written","for 1% + VAT, no sale no fee. Free written"],[["/instruct"],"a floor plan and your listings on Rightmove, Zoopla, PrimeLocation and OnTheMarket, with one named person","a floor plan and your home advertised on the major property portals, with one named person"],[["/instruct"],"<p>Everything in this list is included in the fee.</p>","<p>Here is what we do to find your buyer.</p>"],[["/instruct"],"<b>Rightmove, Zoopla, PrimeLocation and OnTheMarket.</b> Your home is listed on all four property portals, so buyers searching any of them can find it.","<b>The major property portals.</b> We use portals including Rightmove, Zoopla, PrimeLocation and OnTheMarket to put your home in front of buyers."],[["/instruct"],"<b>Accompanied viewings.</b> We show buyers round and tell you what they said.","<b>Viewings.</b> We can accompany viewings for you, or you can show buyers round yourself. Either way, we tell you what they said."],[["/instruct","/landlords-and-investors"],"There is nothing to pay up front, no fee if it does not sell and no tie-in.","There is nothing to pay up front and no fee if it does not sell. Our agreement runs for 12 weeks, with a two-week notice period, and there is a withdrawal fee of £300 + VAT if you take your home off the market within the 12 weeks."],[["/instruct"],"no sale no fee, nothing to pay up front and no tie-in.","no sale no fee and nothing to pay up front."],[["/fees"],"No sale, no fee. No tie-in period.","No sale, no fee. 12-week agreement, with a £300 + VAT withdrawal fee within it."],[["/fees"],"Are there other charges for the legal pack, marketing, withdrawing or a tie-in?","Are there other charges for the legal pack, marketing or withdrawing?"],[["/fees"],"No. Legal packs are free to download, marketing and photography are included on both routes, there is no fee if the property doesn't sell, and open-market instructions have no tie-in period. The one exception is withdrawing an auction lot after the catalogue is published. Then we pass on","Legal packs are free to download, marketing and photography are included on both routes, and there is no fee if the property does not sell. There are two exceptions. If you take your home off the open market during our 12-week agreement, the withdrawal fee is £300 + VAT (£360). If you withdraw an auction lot after the catalogue is published, we pass on"],[["/sell"],"Nothing upfront, no tie-in, and the fee comes out of the proceeds on completion.","Nothing upfront, and the fee comes out of the proceeds on completion."],[["/sell"],"sign a plain instruction with no tie-in period.","sign a plain 12-week agreement."],[["/sell"],"an online listing and accompanied viewings. You hear","an online listing and viewings, accompanied by us or shown by you. You hear"],[["/sell"],"Open-market instructions have no tie-in, so you can move to auction, change agent or withdraw at any time without a fee.","Our open-market agreement runs for 12 weeks, with a two-week notice period, and you can move to our auction at any time without a fee."],[["/sell"],"portal listing and accompanied viewings are included. No sale, no fee, and no tie-in period.","online marketing and viewings are included. No sale, no fee, on a 12-week agreement."],[["/sell","/"],"with every fee published, no sale no fee, no tie-in. First auction","with every fee published and no sale, no fee. First auction"],[["/"],"for 1% + VAT, no sale no fee and no tie-in. First auction","for 1% + VAT, no sale no fee. First auction"],[["/about"],"<b>Contracts that are hard to walk away from</b><span>Long sole-agency tie-ins, notice periods, and small print that can leave you owing a fee to an agent you've already left.</span>","<b>Contracts with surprises in the small print</b><span>Terms nobody explained at the start, and clauses that can leave you owing a fee to an agent you've already left.</span>"],[["/about"]," is 1% + VAT, no sale no fee, and no tie-in period. Auction is"," is 1% + VAT, no sale no fee, on a 12-week agreement explained before you sign. Auction is"],[["/about","/auctions"],"1% + VAT. No sale, no fee. No tie-in.","1% + VAT. No sale, no fee. 12-week agreement."],[["/about"],"Published fees, written valuations and no tie-in.","Published fees and written valuations."],[["/about"],"Published fees, written valuations, no tie-in, one named person.","Published fees, written valuations, one named person."],[["/register"],"1% + VAT on the open market. No sale, no fee. No tie-in.","1% + VAT on the open market. No sale, no fee. 12-week agreement."],[["/calculators"],"a buyer can pull out until exchange, but there's no tie-in with us. We value","a buyer can pull out until exchange. We value"],[["/glossary"],"A minimum time you must stay with an agent before you can leave. We do not have one.","A minimum time you must stay with an agent before you can leave. Ours is 12 weeks, with a two-week notice period after that."],[["/terms-of-business"],"<b>No tie-in period.</b> You can end our instruction at any time by telling us in writing.","<b>Sole agency for 12 weeks.</b> We are the only agent selling your property during the agreement. After the 12 weeks, you or we can end it with two weeks' written notice."],[["/terms-of-business"],"<b>Buyers you introduced before ending the instruction:</b> if you later sell to a buyer we introduced, our fee is still payable.","<b>When our fee is payable:</b> if contracts are exchanged with a buyer we introduced, or negotiated with, during the agreement, or with a buyer another agent introduced during the agreement."],[["/terms-of-business"],"<b>No extra charges.</b> No admin, marketing, photography or withdrawal fees.","<b>Withdrawal fee:</b> £300 + VAT (£360) if you take your property off the market during the 12 weeks. There are no admin, marketing or photography fees."],[["/terms-of-business"],"Last updated 1 December 2026.","Last updated 21 December 2026."],[["/terms-of-business"],"estate agency at 1% + VAT with no tie-in, auction","estate agency at 1% + VAT on a 12-week sole agency agreement, auction"],[["/estate-agents-birmingham","/estate-agents-burton-upon-trent","/estate-agents-cannock","/estate-agents-coventry","/estate-agents-dudley","/estate-agents-leamington-spa","/estate-agents-lichfield","/estate-agents-newcastle-under-lyme","/estate-agents-nuneaton","/estate-agents-rugby","/estate-agents-solihull","/estate-agents-stafford","/estate-agents-staffordshire","/estate-agents-stoke-on-trent","/estate-agents-sutton-coldfield","/estate-agents-tamworth","/estate-agents-walsall","/estate-agents-warwickshire","/estate-agents-west-bromwich","/estate-agents-wolverhampton"],"<b>No sale, no fee, no tie-in.</b>","<b>No sale, no fee.</b>"],[["/estate-agents-birmingham","/estate-agents-burton-upon-trent","/estate-agents-cannock","/estate-agents-coventry","/estate-agents-dudley","/estate-agents-leamington-spa","/estate-agents-lichfield","/estate-agents-newcastle-under-lyme","/estate-agents-nuneaton","/estate-agents-rugby","/estate-agents-solihull","/estate-agents-stafford","/estate-agents-staffordshire","/estate-agents-stoke-on-trent","/estate-agents-sutton-coldfield","/estate-agents-tamworth","/estate-agents-walsall","/estate-agents-warwickshire","/estate-agents-west-bromwich","/estate-agents-wolverhampton"],"with every fee published, no sale no fee, no tie-in. Free valuation","with every fee published and no sale, no fee. Free valuation"],[["/estate-agents-birmingham","/estate-agents-burton-upon-trent","/estate-agents-cannock","/estate-agents-coventry","/estate-agents-dudley","/estate-agents-leamington-spa","/estate-agents-lichfield","/estate-agents-newcastle-under-lyme","/estate-agents-nuneaton","/estate-agents-rugby","/estate-agents-solihull","/estate-agents-stafford","/estate-agents-staffordshire","/estate-agents-stoke-on-trent","/estate-agents-sutton-coldfield","/estate-agents-tamworth","/estate-agents-walsall","/estate-agents-warwickshire","/estate-agents-west-bromwich","/estate-agents-wolverhampton"],"with every fee published, no sale no fee and no tie-in, with a free written valuation","with every fee published and no sale, no fee, with a free written valuation"],[["/estate-agents-birmingham","/estate-agents-burton-upon-trent","/estate-agents-cannock","/estate-agents-coventry","/estate-agents-dudley","/estate-agents-leamington-spa","/estate-agents-lichfield","/estate-agents-newcastle-under-lyme","/estate-agents-nuneaton","/estate-agents-rugby","/estate-agents-solihull","/estate-agents-stafford","/estate-agents-staffordshire","/estate-agents-stoke-on-trent","/estate-agents-sutton-coldfield","/estate-agents-tamworth","/estate-agents-walsall","/estate-agents-warwickshire","/estate-agents-west-bromwich","/estate-agents-wolverhampton"],"for 1% + VAT, no sale no fee and no tie-in, with a free written valuation","for 1% + VAT, no sale no fee, with a free written valuation"],[["/guides/choosing-an-estate-agent"],"Watch for 12-week tie-ins.","Ours is 12 weeks, with a two-week notice period."],[["/guides/choosing-an-estate-agent"],"Ours includes listings on Rightmove, Zoopla, PrimeLocation and OnTheMarket.","We use the major portals, including Rightmove, Zoopla, PrimeLocation and OnTheMarket."],[["/guides/estate-agent-fees-solihull-compared"],"<td>Photography, floor plan, EPC and online marketing included</td>","<td>12-week agreement; photography, floor plan, EPC and online marketing included</td>"],[["/guides/selling-a-house-in-stoke-on-trent"],"No sale, no fee, no tie-in, and no fee for your buyer","No sale, no fee, and no fee for your buyer"],[["/commercial"],"Marketed to occupiers, investors and developers","Advertised on CoStar and NovaLoca to occupiers, investors and developers"]];
const agBytes = (s) => new TextEncoder().encode(s);
let AG_PAGES = null;
// path -> [[before bytes, after bytes], ...], built once per Worker instance.
function agPages() {
  if (AG_PAGES) return AG_PAGES;
  const m = {};
  for (const r of AG_RULES) {
    const pair = [agBytes(r[1]), agBytes(r[2])];
    for (const p of r[0]) (m[p] = m[p] || []).push(pair);
  }
  AG_PAGES = m;
  return m;
}
// First place pat starts in b at or after from, or -1.
function agFind(b, pat, from) {
  const n = pat.length, c = pat[0], end = b.length - n;
  let i = b.indexOf(c, from);
  while (i !== -1 && i <= end) {
    let k = 1;
    while (k !== n && b[i + k] === pat[k]) k++;
    if (k === n) return i;
    i = b.indexOf(c, i + 1);
  }
  return -1;
}
// The page with every swap made, or null when none of its sentences is on it.
function agPage(b, pairs) {
  const edits = [];
  for (const [from, to] of pairs) {
    let i = agFind(b, from, 0);
    while (i !== -1) { edits.push([i, from.length, to]); i = agFind(b, from, i + from.length); }
  }
  if (!edits.length) return null;
  edits.sort((x, y) => x[0] - y[0]);
  for (let k = 1; k < edits.length; k++) if (edits[k][0] < edits[k - 1][0] + edits[k - 1][1]) return null;
  let size = b.length;
  for (const e of edits) size += e[2].length - e[1];
  const out = new Uint8Array(size);
  let at = 0, to = 0;
  for (const e of edits) {
    out.set(b.subarray(at, e[0]), to); to += e[0] - at;
    out.set(e[2], to); to += e[2].length; at = e[0] + e[1];
  }
  out.set(b.subarray(at), to);
  return out;
}
async function agFetch(request, env, ctx, inner) {
  if (!AG_ON || request.method !== "GET") return inner.fetch(request, env, ctx);
  let p = "/";
  try { p = new URL(request.url).pathname; if (p.length > 1) p = p.replace(/\/+$/, ""); } catch (e) { return inner.fetch(request, env, ctx); }
  const pairs = agPages()[p];
  if (!pairs) return inner.fetch(request, env, ctx);
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
    let buf = null;
    try {
      buf = new Uint8Array(await res.arrayBuffer());
      const out = agPage(buf, pairs);
      if (!out) return new Response(buf, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return buf ? new Response(buf, { status: res.status, statusText: res.statusText, headers: res.headers }) : inner.fetch(request, env, ctx); }
  } catch (e) { return res; }
}
export default Object.assign({}, AG_INNER, { fetch(request, env, ctx) { return agFetch(request, env, ctx, AG_INNER); } });
// ---------- end of Agreement wording ----------

export { mkPage, mkMain, mkLinked, mkSitemap, mkFind, mkSplice, MK_PAGES, MK_FAQ, MK_CFAQ, MK_AFAQ, MK_LINKS, MK_PHOTO };
