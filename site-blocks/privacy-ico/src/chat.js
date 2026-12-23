// ---- chat: load the chat only when "Ask a question" is tapped, with a random ID ----
// cookies.md "Website chat" and privacy.md: "The chat software loads only when you tap "Ask a question"" and "a random
// ID stored on your device". The live loader (window.__aeChatJs) fetched the ElevenLabs widget from unpkg.com on the
// first tap, key press or scroll anywhere, or a few seconds after the page settled, and the widget then made its own
// ID with FingerprintJS when a chat started. This swaps every copy of that loader (raw page and the JSON page template
// of bundler pages) for one that:
//   - shows a stand-in orb, drawn in CSS from the real one, in the same place (it sits inside <elevenlabs-convai>
//     until the widget is defined, so every page rule for that element still applies to it: the lift above the
//     phone bottom bar on <=900px, hidden while the phone menu is open, z-index 2147483600, hidden when printing);
//   - shows the "Ask a question" bubble on hover and keyboard focus, and the once-per-tab tip on touch screens
//     (sessionStorage hxAsk), as the live /_po2 orb code did for the real orb (that code's bubble is hidden here so
//     there is only ever one; ours also serves the real orb once the chat has loaded);
//   - on a tap (or Enter/Space): stores a new random elevenlabs_convai_user_id (crypto.randomUUID; if the browser
//     won't keep it, the same ID goes on the element as user-id, so the widget never makes one with FingerprintJS), sets
//     default-expanded="true", loads the widget script once (window flags, never a second <script src>), keeps the
//     stand-in with a loading ring until the widget has drawn itself, then opens it the way a tap on the real orb
//     does (terms first, then the chat). If nothing has drawn after 10 seconds: "Chat couldn't load. Call or
//     WhatsApp us on 0121 815 0208."
// Rule counts: chat:loader (raw page copies), chat:loader-json (copies inside a bundler page's JSON template).
const PI_CHAT_CSS = "elevenlabs-convai:not(:defined){position:fixed;inset:0;pointer-events:none;z-index:1000}" +
  "html .ae-chat-ph{position:absolute;right:32px;bottom:32px;z-index:1;display:block;box-sizing:border-box;width:48px;height:48px;min-width:0;min-height:0;margin:0;padding:0;border:0;border-radius:9999px;background:#fff;overflow:hidden;cursor:pointer;pointer-events:auto;-webkit-appearance:none;appearance:none;-webkit-tap-highlight-color:transparent;box-shadow:none;transition:transform .2s cubic-bezier(.4,0,.2,1)}" +
  "html .ae-chat-ph.ae-out{position:fixed;z-index:2147483600}" +
  "html .ae-chat-ph::before{content:\"\";position:absolute;inset:0;border-radius:inherit;" +
  "background:radial-gradient(closest-side,rgba(255,255,255,0) 80%,rgba(255,255,255,.2) 93%,rgba(255,255,255,.32)),conic-gradient(#6b849d 0deg,#a6b5c4 10deg,#e6eaee 15deg,#fdfdfe 20deg,#b7c3cf 35deg,#b2bfcc 45deg,#506a83 65deg,#2a3845 85deg,#889db0 95deg,#f3f5f7 115deg,#f7f8f9 131deg,#0d1216 133deg,#040608 140deg,#445a6f 170deg,#030507 200deg,#030507 206deg,#aab7c4 208deg,#dae0e6 215deg,#b0becb 230deg,#4d667d 250deg,#030506 290deg,#06090b 320deg,#455b70 345deg,#6b849d 360deg);" +
  "animation:ae-chat-sway 22s ease-in-out infinite alternate}" +
  "html .ae-chat-ph:hover{transform:scale(1.05)}html .ae-chat-ph:active{transform:scale(.95)}" +
  "html .ae-chat-ph:focus-visible{outline:2px solid #1E2328;outline-offset:3px}" +
  "html .ae-chat-ph.ae-busy::after{content:\"\";position:absolute;inset:13px;border-radius:50%;border:2.5px solid rgba(255,255,255,.35);border-top-color:#fff;box-shadow:0 0 0 14px rgba(30,35,40,.5);animation:ae-chat-spin .8s linear infinite}" +
  "@keyframes ae-chat-sway{from{transform:rotate(-24deg)}to{transform:rotate(24deg)}}@keyframes ae-chat-spin{to{transform:rotate(360deg)}}" +
  "@media (prefers-reduced-motion:reduce){html .ae-chat-ph::before{animation:none}html .ae-chat-ph{transition:none}}" +
  ".hx-askb{display:none!important}" +
  ".ae-chat-tip{position:fixed;z-index:2147483601;transform:translate(6px,-50%);background:#1E2328;color:#fff;font:600 14px/1 Inter,system-ui,sans-serif;padding:11px 14px;border-radius:2px;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .18s,transform .18s;box-shadow:0 6px 18px rgba(0,0,0,.18)}" +
  ".ae-chat-tip::after{content:\"\";position:absolute;right:-5px;top:50%;width:10px;height:10px;background:#1E2328;transform:translateY(-50%) rotate(45deg)}" +
  ".ae-chat-tip.on{opacity:1;transform:translate(0,-50%)}" +
  ".ae-chat-fail{position:fixed;z-index:2147483601;box-sizing:border-box;width:280px;max-width:calc(100vw - 32px);margin:0;padding:14px 40px 14px 16px;background:#fff;color:#1E2328;border:1px solid #DADDE1;border-radius:2px;box-shadow:0 6px 18px rgba(0,0,0,.14);font:400 14px/1.45 Inter,system-ui,sans-serif;text-align:left}" +
  ".ae-chat-fail p{margin:0;font:inherit;color:inherit}.ae-chat-fail a{color:#2F4558;font-weight:600;text-decoration:underline}" +
  ".ae-chat-fail .ae-chat-x{position:absolute;top:6px;right:6px;width:30px;height:30px;margin:0;padding:0;border:0;background:none;color:#5B636B;font:400 20px/30px Inter,system-ui,sans-serif;cursor:pointer}" +
  "@media (max-width:1199px){html:root:has(header details.ae-mm[open]) :is(.ae-chat-ph,.ae-chat-tip,.ae-chat-fail){visibility:hidden!important}}" +
  "@media print{.ae-chat-ph,.ae-chat-tip,.ae-chat-fail{display:none!important}}";

// The page script. Runs once per page (window.__aeChatJs, the live guard name); each copy that runs (a bundler page
// runs its template copy again after swapping the page in) calls window.__aeChatOn to put the stand-in into the
// <elevenlabs-convai> element of the document it is in. Listeners sit on document/window, which survive the swap.
const PI_CHAT_JS = "/*pi-chat*/(" + function () {
  var W = window, D = document;
  if (!W.__aeChatJs) {
    W.__aeChatJs = 1;
    var SRC = "https://unpkg.com/@elevenlabs/convai-widget-embed@0.30.0/dist/index.js", WAIT = 10000;
    var st = 0, t0 = 0, poll = 0, tipEl = null, tipT = 0, failEl = null, hinted = 0, uidAttr = "";
    var host = function () { return D.querySelector("elevenlabs-convai"); };
    var ph = function () { return D.querySelector(".ae-chat-ph"); };
    var uuid = function () {
      try { if (W.crypto && W.crypto.randomUUID) return W.crypto.randomUUID(); } catch (e) {}
      var b = new Uint8Array(16), i, h = "";
      try { W.crypto.getRandomValues(b); } catch (e) { for (i = 0; i < 16; i++) b[i] = Math.floor(Math.random() * 256); }
      b[6] = (b[6] & 15) | 64; b[8] = (b[8] & 63) | 128;
      for (i = 0; i < 16; i++) { h += (b[i] + 256).toString(16).slice(1); if (i === 3 || i === 5 || i === 7 || i === 9) h += "-"; }
      return h;
    };
    var orb = function (sr) {
      var bs = sr ? sr.querySelectorAll("button") : [], i, c;
      for (i = 0; i < bs.length; i++) { c = bs[i].classList; if (c.contains("rounded-full") && c.contains("w-12")) return bs[i]; }
      for (i = 0; i < bs.length; i++) if (bs[i].getAttribute("aria-label") === "Ask a question") return bs[i];
      return null;
    };
    var tip = function (b, on) {
      if (!on) { if (tipEl) tipEl.classList.remove("on"); clearTimeout(tipT); return; }
      var r = b && b.getBoundingClientRect(); if (!r || !r.width) return;
      if (!tipEl || !tipEl.isConnected) { tipEl = D.createElement("div"); tipEl.className = "ae-chat-tip"; tipEl.setAttribute("aria-hidden", "true"); tipEl.textContent = "Ask a question"; D.body.appendChild(tipEl); }
      tipEl.style.top = Math.round(r.top + r.height / 2) + "px"; tipEl.style.right = Math.round(W.innerWidth - r.left + 12) + "px";
      tipEl.classList.add("on");
    };
    var setExp = function () { var e = D.querySelectorAll("elevenlabs-convai"), i; for (i = 0; i < e.length; i++) { e[i].setAttribute("default-expanded", "true"); if (uidAttr) e[i].setAttribute("user-id", uidAttr); } };
    var busy = function (b, on) { if (!b) return; b.classList.toggle("ae-busy", !!on); if (on) b.setAttribute("aria-busy", "true"); else b.removeAttribute("aria-busy"); };
    /* Once the widget is defined its element hides what is inside it, so the stand-in moves to <body>, fixed where it is. */
    var lift = function (b) {
      if (!b || b.parentNode === D.body) return;
      var r = b.getBoundingClientRect(), de = D.documentElement, f = D.activeElement === b;
      if (!r.width) return;
      b.style.right = Math.round(de.clientWidth - r.right) + "px"; b.style.bottom = Math.round(de.clientHeight - r.bottom) + "px";
      b.classList.add("ae-out"); D.body.appendChild(b);
      if (f) { try { b.focus({ preventScroll: true }); } catch (e) {} }
    };
    var failBox = function (on) {
      if (!on) { if (failEl) { failEl.remove(); failEl = null; } return; }
      if (!failEl || !failEl.isConnected) {
        failEl = D.createElement("div"); failEl.className = "ae-chat-fail"; failEl.setAttribute("role", "status");
        failEl.innerHTML = "<p>Chat couldn't load. <a href=\"tel:+441218150208\">Call<\/a> or <a href=\"https://wa.me/441218150208\" target=\"_blank\" rel=\"noopener\">WhatsApp<\/a> us on 0121 815 0208.<\/p><button type=\"button\" class=\"ae-chat-x\" aria-label=\"Close\">\u00d7<\/button>";
        D.body.appendChild(failEl);
      }
      var b = ph(), de = D.documentElement, r = b && b.getBoundingClientRect();
      failEl.style.right = (r && r.width ? Math.max(8, Math.round(de.clientWidth - r.right)) : 32) + "px";
      failEl.style.bottom = (r && r.width ? Math.round(de.clientHeight - r.top + 12) : 92) + "px";
    };
    var fail = function () { st = 3; busy(ph(), 0); failBox(1); };
    var rendered = function () { var e = host(), sr = e && e.shadowRoot; return !!(sr && sr.querySelector("button")); };
    var wireReal = function () {
      var e = host(), sr = e && e.shadowRoot; if (!sr || sr.__aeTip) return; sr.__aeTip = 1;
      sr.addEventListener("mouseover", function (ev) { var b = orb(sr); if (b && ev.composedPath().indexOf(b) >= 0) tip(b, 1); });
      sr.addEventListener("mouseout", function (ev) { var b = orb(sr); if (!b || ev.composedPath().indexOf(b) >= 0) tip(null, 0); });
      sr.addEventListener("click", function () { tip(null, 0); });
    };
    var ready = function (late) {
      st = 2; clearInterval(poll); failBox(0);
      var a = D.activeElement, had = !!(a && a.classList && a.classList.contains("ae-chat-ph")), p = D.querySelectorAll(".ae-chat-ph"), i;
      for (i = 0; i < p.length; i++) p[i].remove();
      wireReal();
      if (late) return;
      var b = orb(host().shadowRoot);
      if (b) { if (had) { try { b.focus(); } catch (e) {} } b.click(); }
      else { try { D.dispatchEvent(new CustomEvent("elevenlabs-agent:expand", { detail: { action: "expand" } })); } catch (e) {} }
    };
    var check = function () {
      if (rendered()) return ready(st === 3); /* drawn after the "couldn't load" message: just show it, don't open it */
      if (st === 1 && Date.now() - t0 > WAIT) fail();
      if (Date.now() - t0 > 60000) clearInterval(poll);
    };
    var load = function () {
      if (W.__aeChatSrc || (W.customElements && W.customElements.get("elevenlabs-convai"))) return;
      W.__aeChatSrc = 1;
      var s = D.createElement("script"); s.src = SRC; s.async = true;
      s.onerror = function () { W.__aeChatSrc = 0; try { s.remove(); } catch (e) {} if (st === 1) fail(); };
      D.head.appendChild(s);
    };
    var open = function () {
      tip(null, 0);
      if (st === 1) { if (Date.now() - t0 > WAIT) fail(); return; }
      if (st === 2) return;
      failBox(0); st = 1; t0 = Date.now();
      var id = uuid(), kept = false;
      try { W.localStorage.setItem("elevenlabs_convai_user_id", id); kept = W.localStorage.getItem("elevenlabs_convai_user_id") === id; } catch (e) {}
      /* Storage full or blocked: the widget would make its own ID with FingerprintJS, so it gets ours as user-id. */
      if (!kept) uidAttr = id;
      setExp();
      var b = ph(); lift(b); busy(b, 1);
      load();
      clearInterval(poll); poll = setInterval(check, 150);
    };
    var hint = function () {
      if (hinted) return; hinted = 1;
      var touch = W.matchMedia && W.matchMedia("(hover:none)").matches, seen = false;
      try { seen = W.sessionStorage.getItem("hxAsk") === "1"; } catch (e) {}
      if (!touch || seen) return;
      setTimeout(function () { var b = ph(); if (!b || st) return; tip(b, 1); try { W.sessionStorage.setItem("hxAsk", "1"); } catch (e) {} tipT = setTimeout(function () { tip(null, 0); }, 4500); }, 1800);
    };
    D.addEventListener("click", function (ev) {
      var t = ev.target, b = t && t.closest ? t.closest(".ae-chat-ph,.ae-chat-x") : null; if (!b) return;
      ev.preventDefault();
      if (b.classList.contains("ae-chat-x")) failBox(0); else open();
    }, true);
    D.addEventListener("mouseover", function (ev) { var b = ev.target && ev.target.closest ? ev.target.closest(".ae-chat-ph") : null; if (b && st !== 1) tip(b, 1); });
    D.addEventListener("mouseout", function (ev) { var b = ev.target && ev.target.closest ? ev.target.closest(".ae-chat-ph") : null; if (b) tip(null, 0); });
    D.addEventListener("focusin", function (ev) { var b = ev.target; if (b && b.classList && b.classList.contains("ae-chat-ph") && st !== 1) { try { if (b.matches(":focus-visible")) tip(b, 1); } catch (e) {} } });
    D.addEventListener("focusout", function (ev) { var b = ev.target; if (b && b.classList && b.classList.contains("ae-chat-ph")) tip(null, 0); });
    W.addEventListener("scroll", function () { tip(null, 0); }, { passive: true });
    if (D.readyState === "complete") setTimeout(hint, 800); else W.addEventListener("load", function () { setTimeout(hint, 800); });
    W.__aeChatOn = function () {
      var e = host(); if (!e || !W.customElements) return; /* a browser without custom elements cannot run the chat anyway */
      if (st) setExp();
      if (st === 2 || ph() || (W.customElements && W.customElements.get("elevenlabs-convai"))) return;
      var b = D.createElement("button"); b.type = "button"; b.className = "ae-chat-ph"; b.setAttribute("aria-label", "Ask a question");
      e.appendChild(b);
      if (st === 1) { lift(b); busy(b, 1); }
    };
  }
  if (W.__aeChatOn) { try { W.__aeChatOn(); } catch (e) {} }
}.toString().replace(/\n\s+/g, "\n") + ")();"; // indentation dropped (no line comments or multi-line strings inside)

// The loader as it sits in the raw page, and as a string inside the bundler's JSON template (every "<" written as
// \u003C there, so no "</script" or "<!--" can end or confuse the template's own <script> element).
const PI_CHAT_HTML = '<style id="ae-chat-css">' + PI_CHAT_CSS + "</style><script>" + PI_CHAT_JS + "</script>";
const PI_CHAT_HTML_JSON = JSON.stringify(PI_CHAT_HTML).slice(1, -1).replace(/</g, "\\u003C");
// Any live loader copy: "<script>if(!window.__aeChatJs){window.__aeChatJs=1;" up to the first end of script, raw
// ("</script>") or JSON-escaped ("<\u002Fscript>" or "<\/script>"). The lazy match stops at whichever comes first,
// so a raw match never runs on into the template, and the terminator says which copy it is.
const PI_CHAT_RE = /<script>if\(!window\.__aeChatJs\)\{window\.__aeChatJs=1;([\s\S]*?)(<\/script>|<\\u002Fscript>|<\\\/script>)/g;
function piChat(s, path, url) {
  if (!s || s.indexOf("__aeChatJs") === -1) return s;
  let raw = 0, json = 0;
  const out = s.replace(PI_CHAT_RE, (all, body, end) => {
    if (body.length > 6000 || body.indexOf("convai-widget-embed") === -1) return all;
    if (end === "</script>") {
      if (body.indexOf('\\"') !== -1) return all; // an escaped copy without a recognised terminator: leave it
      raw++; return PI_CHAT_HTML;
    }
    json++; return PI_CHAT_HTML_JSON;
  });
  piCount("chat:loader", raw); piCount("chat:loader-json", json);
  return out;
}
