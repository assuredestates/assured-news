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
    .replace('<p><a href="/how-we-market">See how we market your home</a>, step by step.</p>', "");
}
const MK_INNER = { async fetch(request) {
  const u = new URL(request.url), key = (u.pathname + u.search).slice(1).replace(/[\/?=&]/g, "_") || "home";
  if (u.pathname === "/how-we-market") return new Response("not found", { status: 404, headers: { "content-type": "text/html; charset=utf-8" } });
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
// A new page, /how-we-market: what a seller gets when we market their home. It wraps the finished Worker (the Fixes
// block and everything inside it), so nothing in the older blocks is edited.
//   /how-we-market    the frame of an ordinary page (/glossary, as the Commercial page does) with a new middle.
//   /sitemap.xml      gains the page's address.
//   four pages        gain one link each to the new page (MK_LINKS), put in only where the wording it follows is
//                     found exactly once. If that wording changes, the link is simply left out.
// The page is built from the shared picture-page parts (classes px-, styles PX_STYLE, sold strip pxSold) and the
// site's enquiry form (gfBand). Each is checked before use: without the styles the page is not answered at all,
// without the sold strip or the form it is shown without them.
// Every statement on the page is one the site already makes (/our-promise, /faq, /instruct, /auctions) or one the
// owner has confirmed: the portals we use (21 December 2026; named, but not promised per home or tied to the fee,
// at the owner's request), professional photographs and a floor plan included, drone
// footage at extra cost and priced on request. It names no fee figure, so a fee change does not touch it.
// OFF SWITCH: set MK_ON to false. The page is no longer answered and the links and sitemap line go.
const MK_ON = true;
const MK_PATH = "/how-we-market", MK_URL = "https://assuredestates.co.uk/how-we-market", MK_DATE = "2026-12-21";
const MK_TITLE = "How we market your home | Assured Estates";
const MK_DESC = "Professional photographs, a measured floor plan, viewings and an update every Friday. We use the major property portals, including Rightmove, Zoopla, PrimeLocation and OnTheMarket.";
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
const MK_STYLE = mkBytes('<style id="mk-css">' + ".mk-page .px-stats{margin:0}.mk-page .px-band.mk-first{padding-bottom:0}.mk-rows{display:grid;gap:72px}.mk-row{display:grid;grid-template-columns:minmax(0,1.08fr) minmax(0,1fr);gap:64px;align-items:center}.mk-row:nth-child(even) .mk-pic{order:2}.mk-pic{position:relative;margin:0;overflow:hidden;background:#E9EDF0}.mk-pic img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover}.mk-tag{position:absolute;left:0;top:0;background:#1E2328;color:#fff;font-size:12px;font-weight:600;letter-spacing:.12em;text-transform:uppercase;padding:10px 16px}.mk-txt>small{display:block;font-size:12px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#2F4558;margin:0 0 10px}.mk-txt h2{font-weight:400;font-size:clamp(26px,2.8vw,36px);line-height:1.15;margin:0 0 16px;color:#1E2328}.mk-txt p{font-size:16.5px;line-height:1.65;color:#3C454D;margin:0 0 14px;max-width:34em}.mk-txt p a,.mk-q p a{color:#2F4558;text-decoration:underline;text-underline-offset:3px}.mk-ticks{list-style:none;margin:20px 0 0;padding:0;max-width:34em}.mk-ticks li{position:relative;margin:0;padding:11px 0 11px 30px;border-top:1px solid #DDE2E7;font-size:15.5px;line-height:1.5;color:#1E2328}.mk-ticks li:last-child{border-bottom:1px solid #DDE2E7}.mk-ticks li:before{content:\"\";position:absolute;left:2px;top:17px;width:11px;height:6px;border-left:2px solid #2F4558;border-bottom:2px solid #2F4558;transform:rotate(-45deg)}.mk-portals{list-style:none;margin:4px 0 18px;padding:0;display:flex;flex-wrap:wrap;gap:8px}.mk-portals li{margin:0;border:1px solid #C9D1D8;background:#fff;padding:9px 14px;font-size:14.5px;font-weight:600;color:#1E2328}.mk-note{margin:26px 0 0;font-size:14.5px;line-height:1.6;color:#56606A;max-width:52em}.mk-faqs{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.9fr);gap:72px;align-items:start}.mk-ask{position:sticky;top:112px}.mk-ask h2{font-weight:400;font-size:clamp(26px,3vw,38px);line-height:1.15;margin:0 0 12px;color:#1E2328}.mk-ask>p{margin:0;color:#56606A;font-size:16px;line-height:1.6}.mk-ask>p.gf-cw{margin-top:20px;max-width:340px}.mk-q{border-top:1px solid #DDE2E7;padding:22px 0}.mk-q:last-child{border-bottom:1px solid #DDE2E7}.mk-q h3{font-family:Inter,system-ui,sans-serif!important;font-size:18px;line-height:1.4;font-weight:600;margin:0 0 8px;color:#1E2328}.mk-q p{margin:0;font-size:16px;line-height:1.65;color:#3C454D}@media (max-width:900px){.mk-rows{gap:44px}.mk-row{grid-template-columns:1fr;gap:20px}.mk-row:nth-child(even) .mk-pic{order:0}.mk-pic img{aspect-ratio:16/10}.mk-txt p{font-size:16px}.mk-faqs{grid-template-columns:1fr;gap:26px}.mk-ask{position:static}.mk-q{padding:18px 0}.mk-q h3{font-size:17px}}" + "</style>");
// Photos (Unsplash, free licence; no credit shown, as on the rest of the site). None is used on another page.
const MK_PHOTO = {
  cam: ["1780147333181-ae465cee9d33", "A camera on a tripod set up to photograph a bright living room", "70% 45%"],
  room: ["1633505899118-4ca6bd143043", "A bright living room with two sofas and tall windows", "50% 60%"],
  plan: ["1610650394144-a778795cf585", "A measured floor plan drawing on a desk with pencils and a ruler", "50% 50%"],
  web: ["1740220501390-90302389b06a", "A person looking at a phone beside an open laptop", "60% 50%"],
  drone: ["1773750923572-452c49f556b2", "A small camera drone in flight against a clear blue sky", "50% 50%"],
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
  chart: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6",
};
// The questions, used for the page and for its data block, so the two can never differ.
const MK_FAQ = [
  ["Do I pay anything up front?", "No. There is nothing to pay when you instruct us. The photographs and the floor plan are included in our fee, which is paid from the sale money on completion, and if we do not sell your home you do not pay us.", ' Every figure is on our <a href="/fees">fees page</a>.'],
  ["Where will my home be advertised?", "We use the major property portals, including Rightmove, Zoopla, PrimeLocation and OnTheMarket, alongside our own website.", ""],
  ["Can I see the listing before it goes live?", "Yes. You see the photographs, the floor plan and the description, and nothing is advertised until you have approved it.", ""],
  ["Do I have to show buyers round?", "No, it is your choice. We can accompany viewings for you, or you can show buyers round yourself if you prefer. Either way, within one working day you hear what the buyer thought.", ""],
  ["How much is drone footage?", "Drone footage is an optional extra and costs more. Ask us and we will give you a price before anything is booked.", ""],
  ["What if my home is not getting viewings?", "Your Friday update shows the week's viewings and enquiries, so you can see how the listing is doing. If we think something should change, such as the asking price, we show you the evidence first and you decide.", ""],
  ["How long do I sign up for?", "Our agreement with sellers runs for 12 weeks, with a two-week notice period. That gives us time to photograph your home, market it and find the right buyer.", ""],
  ["What if I sell at auction instead?", "Photographs, marketing and the legal pack are included in the auction fee, with no entry fee to pay up front. Every lot has its own page, and the catalogue is published four to six weeks before the auction. Our first auction is in late June 2027.", ' See <a href="/auctions">how our auctions work</a>.'],
];
function mkData() {
  const org = { "@type": "Organization", name: "Assured Estates", url: "https://assuredestates.co.uk/" };
  const d = { "@context": "https://schema.org", "@graph": [
    { "@type": "WebPage", name: "How we market your home", description: MK_DESC, url: MK_URL, dateModified: MK_DATE, publisher: org },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "https://assuredestates.co.uk/" }, { "@type": "ListItem", position: 2, name: "How we market your home", item: MK_URL }] },
    { "@type": "FAQPage", mainEntity: MK_FAQ.map((q) => ({ "@type": "Question", name: q[0], acceptedAnswer: { "@type": "Answer", text: q[1] } })) },
  ] };
  return '<script type="application/ld+json">' + JSON.stringify(d).replace(/</g, "\\u003c") + "</script>";
}
// The middle of the page. Made once.
let MK_MAIN = null;
function mkMain() {
  if (MK_MAIN) return MK_MAIN;
  let band = "", sold = "";
  try { if (typeof gfBand === "function") band = gfBand("seller"); } catch (e) { band = ""; }
  try { if (typeof pxSold === "function") sold = pxSold("mix", "") || ""; } catch (e) { sold = ""; }
  const val = band ? "#gf" : "/sell#form";
  const btn = (cls, text, href) => '<a class="px-btn ' + cls + '" href="' + href + '">' + text + "</a>";
  const head = (h, p) => '<div class="px-head"><div><h2>' + h + "</h2>" + (p ? "<p>" + p + "</p>" : "") + "</div></div>";
  const tile = (x) => "<li>" + mkIco(x[0]) + "<b>" + x[1] + "</b><span>" + x[2] + "</span></li>";
  const link = (x) => '<li><a class="px-t" href="' + x[0] + '"><b>' + x[1] + "</b><span>" + x[2] + "</span></a></li>";
  const row = (k, tag, small, h, body) => '<div class="mk-row"><figure class="mk-pic">' + mkImg(k, false) + (tag ? '<span class="mk-tag">' + tag + "</span>" : "") + '</figure><div class="mk-txt"><small>' + small + "</small><h2>" + h + "</h2>" + body + "</div></div>";
  const ticks = (a) => '<ul class="mk-ticks">' + a.map((x) => "<li>" + x + "</li>").join("") + "</ul>";
  const html = '<main class="mk-page">' +
    '<section class="px-hero px-k-mk">' + mkImg("cam", true) + '<div class="px-hero-in"><p class="px-crumbs"><a href="/">Home</a><span>/</span>How we market your home</p><p class="px-kick">Estate agency &middot; marketing</p>' +
    "<h1>How we market your home</h1>" +
    '<p class="px-lede">Professional photographs and a measured floor plan, advertised where buyers search. We can accompany viewings for you, and we update you every Friday until the day you complete.</p>' +
    '<div class="px-btns">' + btn("px-w", "Get a free valuation", val) + btn("px-o", "See what is included", "#mk-inc") + "</div>" +
    '<ul class="px-facts"><li>Nothing to pay up front</li><li>You approve the listing first</li><li>No sale, no fee</li></ul></div></section>' +

    '<section id="mk-inc"><div class="px-band mk-first"><div class="px-stats">' +
    "<div><b>Every Friday</b><span>An update on viewings, feedback, enquiries and offers, whether or not there is news.</span></div>" +
    "<div><b>&pound;0 up front</b><span>Nothing to pay when you instruct us. Our fee is paid from the sale money on completion.</span></div>" +
    "<div><b>1 working day</b><span>The longest you wait to hear what a buyer thought of your home after a viewing.</span></div>" +
    "</div></div>" +
    '<div class="px-band"><div class="mk-rows">' +
    row("room", "", "Photography", "Photographs taken by a professional",
      "<p>Most buyers see your home on a screen before they see it in person, so the photographs are the first viewing. Every home we sell is photographed by a professional photographer, not on a phone.</p>" +
      '<p>Getting ready for the photographer? Read <a href="/guides/preparing-your-home-for-viewings">preparing your home for viewings</a>.</p>' +
      ticks(["Included in the fee", "You see every photograph before the listing goes live"])) +
    row("plan", "", "Floor plan", "A floor plan, measured and drawn",
      "<p>A floor plan shows a buyer how the rooms fit together before they book a viewing, so the people who come round already know the layout could suit them.</p>" +
      ticks(["Measured and drawn for your listing", "Included in the fee"])) +
    row("web", "", "Online", "Listed where buyers search",
      "<p>Most buyers start their search on a property portal, so that is where we advertise. We use the major portals, including these.</p>" +
      '<ul class="mk-portals"><li>Rightmove</li><li>Zoopla</li><li>PrimeLocation</li><li>OnTheMarket</li></ul>' +
      "<p>It is on our own website too, where a buyer can save it, work out the mortgage and ask for a viewing.</p>" +
      ticks(["A description written for your home, not copied from a template", "You approve the listing before it goes live"])) +
    row("drone", "Optional extra", "Drone footage", "Drone footage, if you want it",
      "<p>Drone footage shows what a photograph from the ground cannot: the whole plot, the land and what is around it. It suits homes with a large garden, land or a view.</p>" +
      "<p>It costs extra. Ask us and we will give you a price first, and nothing is added without your say-so.</p>") +
    "</div></div></section>" +

    '<section class="px-grey"><div class="px-band">' + head("Also included", "What every seller gets from us, from the first viewing to the day you complete.") + '<ul class="px-tiles">' +
    [[MK_I.eye, "Viewings, your choice", "We can accompany viewings for you, or you can show buyers round yourself. Tell us which you prefer."],
      [MK_I.people, "Buyers registered with us", "Buyers who have told us what they are looking for are contacted when a matching home comes up."],
      [MK_I.chat, "Enquiries by phone, WhatsApp or online", "Buyers can call, message us on WhatsApp or ask through the website, 8am to 6pm, Monday to Saturday."],
      [MK_I.user, "One named person", "The same person looks after your sale from the valuation to completion."],
      [MK_I.tag, "Every offer passed on", "We tell you about every offer as soon as we receive it, with the buyer&rsquo;s position checked. The decision is always yours."],
      [MK_I.cal, "Chased to completion", "Once you accept an offer, we chase both solicitors, the buyer and the rest of the chain every week."]].map(tile).join("") +
    "</ul></div></section>" +

    '<section><div class="px-band">' + head("From your go-ahead to your first viewing", "Marketing starts once you have signed our agreement and we have confirmed your identity, as the law requires.") + '<ol class="px-steps">' +
    [[MK_I.camera, "Photographs and floor plan", "We arrange both, at a time that suits you."],
      [MK_I.tick, "You approve the listing", "You see the photographs, floor plan and description. Nothing goes live until you say yes."],
      [MK_I.globe, "Your home goes live", "On the portals and on our own website."],
      [MK_I.eye, "Viewings begin", "We accompany them, or you show buyers round yourself. Within one working day you hear what each buyer thought."],
      [MK_I.cal, "An update every Friday", "Viewings, feedback, enquiries and offers, until the day you complete."]].map(tile).join("") +
    "</ol></div></section>" +

    '<section class="px-grey"><div class="px-band">' + head("You always know how it is going", "") + '<ul class="px-tiles px-inv">' +
    [[MK_I.page, "Your own progress page", "A private page for your sale, with no login needed. It shows your viewings, your enquiries and how many offers have come in."],
      [MK_I.cal, "What each Friday update covers", "The week&rsquo;s viewings and what each buyer said, the viewings booked, new enquiries and any offers."],
      [MK_I.chart, "Evidence before any price change", "If we ever suggest changing your asking price, we show you the sold prices behind it first."]].map(tile).join("") +
    '</ul><p class="mk-note">These are among the commitments we make to every seller. <a href="/our-promise">Read all twelve</a>.</p></div></section>' +

    sold + band +

    '<section><div class="px-band"><div class="mk-faqs"><div class="mk-ask"><h2>Questions sellers ask</h2><p>Something else you would like to know? Call or WhatsApp us, 8am to 6pm, Monday to Saturday.</p>' +
    '<p class="gf-cw"><a class="gf-call" href="tel:+441218150208">Call 0121 815 0208</a><a class="gf-wa gf-btn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></p></div><div class="mk-faq">' +
    MK_FAQ.map((q) => '<div class="mk-q"><h3>' + q[0] + "</h3><p>" + q[1].replace(/'/g, "&rsquo;") + q[2] + "</p></div>").join("") +
    "</div></div></div></section>" +

    '<section class="px-grey"><div class="px-band">' + head("Read next", "") + '<ul class="px-tiles">' +
    [["/our-promise", "Our 12 promises", "The commitments behind this page, written down so you can hold us to them."],
      ["/fees", "Our fees", "Every figure, with worked examples."],
      ["/sold", "Recently sold", "Homes sold across Staffordshire and the Midlands."],
      ["/guides/preparing-your-home-for-viewings", "Preparing your home for viewings", "Simple things that help, room by room."],
      ["/which-route", "Estate agency or auction?", "A one-minute check of which route suits your property."]].map(link).join("") +
    '<li class="px-dark"><a class="px-t" href="/instruct"><b>Ready to sell?</b><span>Instruct us online in about three minutes.</span></a></li></ul></div></section>' +
    "</main>";
  return (MK_MAIN = mkBytes(html));
}
const MK_P = { head: mkBytes("</head>"), main: mkBytes("<main"), mainEnd: mkBytes("</main>"), title: mkBytes("<title>"), titleEnd: mkBytes("</title>"), desc: mkBytes('<meta name="description" content="'),
  canon: mkBytes('<link rel="canonical" href="'), ogt: mkBytes('<meta property="og:title" content="'), ogd: mkBytes('<meta property="og:description" content="'), ogu: mkBytes('<meta property="og:url" content="'),
  q: mkBytes('"'), ld: mkBytes('<script type="application/ld+json">'), ldEnd: mkBytes("</script>"), px: mkBytes('<style id="px-css">'), done: mkBytes('<style id="mk-css">'), html: mkBytes("text/html") };
// The frame page's bytes with its middle and its title lines swapped for this page's, or null.
function mkPage(b) {
  const P = MK_P, head = mkFind(b, P.head, 0), m = head < 0 ? -1 : mkFind(b, P.main, head), z = m < 0 ? -1 : mkFind(b, P.mainEnd, m);
  if (z < 0 || mkFind(b, P.main, m + 1) > -1) return null;
  const edits = [], esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  let swaps = 0;
  const swap = (open, close, val) => { const a = mkFind(b, open, 0, head), s = a + open.length, e = a < 0 ? -1 : mkFind(b, close, s, head); if (e > -1) { edits.push([s, e - s, mkBytes(val)]); swaps++; } };
  swap(P.title, P.titleEnd, esc(MK_TITLE)); swap(P.desc, P.q, esc(MK_DESC)); swap(P.canon, P.q, MK_URL);
  swap(P.ogt, P.q, esc(MK_TITLE)); swap(P.ogd, P.q, esc(MK_DESC)); swap(P.ogu, P.q, MK_URL);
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
  const data = mkBytes(mkData()), top = new Uint8Array(styles.length + data.length);
  top.set(styles, 0); top.set(data, styles.length);
  edits.push([head, 0, top]);
  edits.push([m, z + P.mainEnd.length - m, mkMain()]);
  return mkSplice(b, edits);
}
async function mkServe(request, env, ctx, inner) {
  const url = new URL(request.url), hd = new Headers({ accept: "text/html" }), ck = request.headers.get("cookie"), ua = request.headers.get("user-agent");
  if (ck) hd.set("cookie", ck);
  if (ua && ua !== "assured-reports") hd.set("user-agent", ua);
  const res = await inner.fetch(new Request(url.origin + "/glossary", { headers: hd }), env, ctx);
  if (!res || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return null;
  const out = mkPage(new Uint8Array(await res.arrayBuffer()));
  if (!out) return null;
  const oh = new Headers(res.headers); oh.delete("content-length"); oh.delete("etag"); oh.delete("last-modified");
  oh.set("content-type", "text/html; charset=utf-8"); oh.set("cache-control", "public, max-age=300");
  return new Response(request.method === "HEAD" ? null : out, { status: 200, headers: oh });
}
// One link to the new page on each of four pages that already talk about marketing. [wording it follows, what is added].
const MK_A = '<a href="' + MK_PATH + '">';
const MK_LINKS = {
  "/instruct": ["<p>Everything in this list is included in the fee.</p>", "<p>" + MK_A + "See how we market your home</a>, step by step.</p>"],
  "/estate-agency": ["so you don't have to show people round yourself.", " " + MK_A + "How we market your home</a>."],
  "/faq": ["<p>On Rightmove, Zoopla, PrimeLocation and OnTheMarket, and on our own website. All of these are included in the fee.", " " + MK_A + "How we market your home</a>."],
  "/our-promise": ["You see the listing and approve it before it goes live.", " " + MK_A + "How we market your home</a>."],
};
const MK_LINKB = {};
for (const k in MK_LINKS) MK_LINKB[k] = [mkBytes(MK_LINKS[k][0]), mkBytes(MK_LINKS[k][1])];
// The page's bytes with its link added, or null to leave the page exactly as it is.
function mkLinked(b, p) {
  const L = MK_LINKB[p];
  if (!L) return null;
  const a = mkFind(b, L[0], 0);
  if (a < 0 || mkFind(b, L[0], a + 1) > -1 || mkFind(b, mkBytes('href="' + MK_PATH + '"'), 0) > -1) return null;
  return mkSplice(b, [[a + L[0].length, 0, L[1]]]);
}
function mkSitemap(text) {
  if (text.includes(MK_URL + "</loc>") || !text.includes("</urlset>")) return text;
  return text.replace("</urlset>", "<url><loc>" + MK_URL + "</loc><lastmod>" + MK_DATE + "</lastmod></url></urlset>");
}
async function mkFetch(request, env, ctx, inner) {
  // Without the picture-page styles the page cannot be drawn, so the block steps aside altogether: no page, no links to it.
  if (!MK_ON || typeof PX_STYLE === "undefined" || !PX_STYLE || (request.method !== "GET" && request.method !== "HEAD")) return inner.fetch(request, env, ctx);
  let p = "";
  try { p = new URL(request.url).pathname; } catch (e) { return inner.fetch(request, env, ctx); }
  if (p === MK_PATH) {
    try { const r = await mkServe(request, env, ctx, inner); if (r) return r; } catch (e) {}
    return inner.fetch(request, env, ctx);
  }
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || request.method !== "GET" || res.status !== 200) return res;
    if (p === "/sitemap.xml") {
      const spare = res.clone();
      try { const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag"); return new Response(mkSitemap(await res.text()), { status: 200, headers: hd }); } catch (e) { return spare; }
    }
    if (!MK_LINKB[p] || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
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
export default Object.assign({}, MK_INNER, { fetch(request, env, ctx) { return mkFetch(request, env, ctx, MK_INNER); } });
// ---------- end of How we market ----------

export { mkPage, mkMain, mkLinked, mkSitemap, mkFind, mkSplice, MK_FAQ, MK_LINKS, MK_PHOTO, MK_TITLE, MK_DESC };
