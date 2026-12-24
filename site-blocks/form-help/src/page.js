/* Form help: no enquiry form or postcode box may leave a visitor stuck without a clear message. */
(function () {
  var W = window, D = document;
  if (W.__aeFh) return; W.__aeFh = 1;
  var TEL = "tel:+441218150208", WA = "https://wa.me/441218150208";
  var MSG = ".gf-msg,.lb-msg,#iv-m1,#iv-m2,.aec-fail,.rg-fail,.rp-go-m";
  var FORMS = "#gf-form,form.lb-form,#iv-1,#iv-2,form.aec-fm,form.rg-form";
  function link(to, href, text, fn) {
    var a = D.createElement("a"); a.href = href; a.textContent = text; a.className = "fh-a";
    if (fn) a.addEventListener("click", fn);
    to.appendChild(a); return a;
  }
  function text(to, t) { to.appendChild(D.createTextNode(t)); }

  // ---- Postcodes: "ng15-7te." and the letter O typed for a nought are put right before the form checks them.
  function tidy(v) {
    var s = String(v).toUpperCase().replace(/[^A-Z0-9]/g, ""), m = /^([A-Z]{1,2}[0-9O][A-Z0-9]?)([0-9O])([A-Z]{2})$/.exec(s);
    if (!m) return null;
    var out = m[1].replace(/^([A-Z]{1,2})O/, "$10");
    if (!/^[A-Z]{1,2}\d[A-Z\d]?$/.test(out)) return null;
    return out + " " + m[2].replace("O", "0") + m[3];
  }
  D.addEventListener("change", function (e) {
    var i = e.target; if (!i || i.tagName !== "INPUT" || (i.name !== "postcode" && i.id !== "iv-pc")) return;
    var t = tidy(i.value); if (t && t !== i.value) i.value = t;
  }, true);

  // ---- Out-of-area postcodes: offer the enquiry form instead of a dead end.
  function toForm(pc) {
    return function (e) {
      var f = D.getElementById("gf-form"); if (!f || f.getAttribute("data-v") !== "seller") return;
      e.preventDefault();
      if (W.__aeGfGo) W.__aeGfGo(null, pc); else f.scrollIntoView();
    };
  }
  function offer(m, pc) {
    pc = tidy(pc) || "";
    text(m, (/[.?]$/.test(m.textContent.trim()) ? "" : ".") + " Want a valuation? "); link(m, "/sell" + (pc ? "?postcode=" + encodeURIComponent(pc) : "") + "#form", "Send us the address", toForm(pc));
    text(m, " and we will tell you if we can help, or "); link(m, TEL, "call 0121 815 0208"); text(m, ".");
  }

  // ---- Messages: put each one where the problem is, and make sure it is on the screen above the keyboard.
  function place(f, m) {
    var bad = f.querySelector('[aria-invalid="true"],.lb-bad,.gf-bad'), at = null;
    if (bad) {
      at = bad.closest(".gf-two,.plv-f,label") || bad;
      while (at.parentNode !== f && at.parentNode && getComputedStyle(at.parentNode).display === "flex" && getComputedStyle(at.parentNode).flexDirection === "row") at = at.parentNode;
      if (m.previousElementSibling !== at) at.parentNode.insertBefore(m, at.nextSibling);
    } else {
      at = f.querySelector('button[type="submit"]:not([hidden])') || f.querySelector("button");
      if (at && at.nextElementSibling !== m && m.nextElementSibling !== at) at.parentNode.insertBefore(m, at);
    }
  }
  function show(m) {
    var v = W.visualViewport, top = (v ? v.offsetTop : 0) + 90, end = v ? v.offsetTop + v.height : W.innerHeight, r = m.getBoundingClientRect();
    if (!r.height || (r.top >= top && r.bottom <= end - 12)) return;
    // Keep a red box just above its message in view as well.
    W.scrollBy(0, r.bottom - (top + (end - top) * 0.6));
  }
  function told(m) {
    var t = m.textContent.trim(); if (!t || m.hidden || t === m.__fh) return;
    if (/^Please complete the security check above/.test(t)) {
      m.textContent = "Your details have not been sent yet. Please tick the security check above the button, then press it again. No box to tick? ";
      link(m, TEL, "Call 0121 815 0208"); text(m, " or "); link(m, WA, "WhatsApp us"); text(m, ".");
    } else if (m.classList.contains("rp-go-m") && /^We do not have/.test(t)) {
      var g = m.closest("form").querySelector("input"); offer(m, g ? g.value : "");
    } else if (m.id === "iv-m1" && /outside the areas/.test(t)) {
      var p = D.getElementById("iv-pc"); m.textContent = "That postcode is outside the areas our instant estimate covers (Staffordshire and the Midlands)."; offer(m, p ? p.value : "");
    }
    m.__fh = m.textContent.trim();
    m.classList.add("fh-m");
    var f = m.closest(FORMS); if (f && m.id !== "iv-m1") place(f, m);
    show(m); setTimeout(function () { show(m); }, 350); // again once the keyboard has opened or closed
  }
  function look() { [].forEach.call(D.querySelectorAll(MSG), function (m) { if (!m.textContent.trim() || m.hidden) m.__fh = ""; else told(m); }); }
  D.addEventListener("submit", function (e) {
    var f = e.target; if (!f || !f.querySelectorAll) return;
    [].forEach.call(f.querySelectorAll(MSG), function (m) {
      m.__fh = ""; // the same message twice still scrolls into view the second time
      if (m.__fhO || !W.MutationObserver) return; m.__fhO = 1;
      new MutationObserver(function () { setTimeout(look, 0); }).observe(m, { childList: true, characterData: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
    });
    setTimeout(look, 60);
    if (f.classList.contains("rp-go")) countRight();
  }, true);
  // The thank-you panel replaces a long form, so it can also land off the screen.
  if (W.MutationObserver) D.addEventListener("submit", function (e) {
    var f = e.target, p = f && f.id === "gf-form" ? f.parentNode : null; if (!p || p.__fhD) return; p.__fhD = 1;
    new MutationObserver(function () { var d = p.querySelector(".gf-done"); if (d && !d.__fh) { d.__fh = 1; setTimeout(function () { show(d); }, 60); setTimeout(function () { show(d); }, 400); } }).observe(p, { childList: true });
  }, true);

  // ---- While sending: a send can take six seconds or more, so a greyed-out button alone looks stuck. The button is
  // watched from the first press, because some forms only grey it out once the security check answers. Forms that write
  // their own "Sending..." are left as they are. Only the words change, so an arrow in the button stays.
  D.addEventListener("submit", function (e) {
    var f = e.target, b = e.submitter || (f && f.querySelector ? f.querySelector('button[type="submit"]') : null);
    if (!b || b.tagName !== "BUTTON" || b.fhWatch || !W.MutationObserver) return;
    var t = [].filter.call(b.childNodes, function (n) { return n.nodeType === 3 && n.nodeValue.trim(); })[0]; if (!t) return;
    var was = t.nodeValue; b.fhWatch = 1;
    new MutationObserver(function () {
      if (!b.contains(t)) return;
      if (b.disabled) { if (t.nodeValue === was) t.nodeValue = "Sending... "; } else if (t.nodeValue === "Sending... ") t.nodeValue = was;
    }).observe(b, { attributes: true, attributeFilter: ["disabled"] });
  }, true);

  // ---- Address suggestions: the last line closes the list, so it never stands between a typed address and the button.
  D.addEventListener("click", function (e) {
    var n = e.target && e.target.closest ? e.target.closest(".ae-ac-note") : null; if (!n) return;
    if (D.activeElement && D.activeElement.blur) D.activeElement.blur();
  });

  // ---- The security check script: one failed download used to block every later press. Try twice more.
  var tries = 0;
  W.addEventListener("error", function (e) {
    var s = e && e.target; if (!s || s.tagName !== "SCRIPT" || String(s.src).indexOf("challenges.cloudflare.com/turnstile") < 0 || tries > 1 || !W.__aeLbTs) return;
    tries++; setTimeout(function () { if (W.turnstile) return; var n = D.createElement("script"); n.src = s.src; n.async = true; D.head.appendChild(n); }, 1500 * tries);
  }, true);

  // ---- Visitor counter: the sold-price postcode box was counted as "Form sent", the same as an enquiry.
  function countRight() {
    var u = W.umami; if (!u || !u.track) return;
    var was = u.track; u.track = function (n) { if (n === "Form sent") arguments[0] = "Postcode searched"; return was.apply(u, arguments); };
    setTimeout(function () { u.track = was; }, 0);
  }
})();
