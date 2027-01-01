/* Polish v2, luxurious scrolling (PO2_MOTION in block.js). Below the first screen, sections, cards and photos fade up gently as they come into view (cards in a row one after another), photos settle, full-width hero photos and the homepage video drift slowly as you scroll away, and in-page links glide. Nothing is hidden without JavaScript or before the code has run, nothing on the first screen is hidden, and nothing moves for people who ask for reduced motion. No scroll-jacking: the page always scrolls at the visitor's own speed. */
(function () {
  var W = window, D = document, H = D.documentElement;
  if (!('IntersectionObserver' in W) || !W.matchMedia || !H.classList || !D.body || !/(^|\s)rs(\s|$)/.test(H.className)) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  W.__po2m = 1;
  var VH = 0, io = null, mo = null, EASE = 2000, vy = 0, ly = W.pageYOffset || 0, lt = 0;
  var LEAF = /^(P|H1|H2|H3|H4|H5|H6|TABLE|FIGURE|IMG|PICTURE|BLOCKQUOTE|FORM|DETAILS|PRE|VIDEO|IFRAME|SVG|CANVAS|A|BUTTON|LABEL|HR|DL)$/;
  var NOSPLIT = /^(P|H1|H2|H3|H4|H5|H6|TABLE|FORM|FIGURE|BLOCKQUOTE|PRE|DETAILS|A|BUTTON|LABEL|DL)$/;
  var SKIP = /^(SCRIPT|STYLE|LINK|NOSCRIPT|TEMPLATE|INPUT|SELECT|TEXTAREA|BR|META|FOOTER|HEADER|ELEVENLABS-CONVAI)$/;
  function bad(k, c) {
    if (SKIP.test(k.tagName) || k.hasAttribute('hidden') || k.__po2) return true;
    var cl = k.classList;
    if (cl.contains('hx-rv') || cl.contains('gl-band') || cl.contains('aef') || cl.contains('po2-skip')) return true;
    return c.display === 'none' || c.display === 'contents' || c.visibility === 'hidden' || +c.opacity < 0.1 || c.position === 'fixed' || c.position === 'sticky' || c.position === 'absolute';
  }
  function roots() {
    var r = [], m = D.querySelector('main');
    if (m) r.push(m);
    else [].forEach.call(D.body.children, function (k) { if (k.tagName === 'DIV' && k.querySelector('h1')) r.push(k); });
    [].forEach.call(D.querySelectorAll('body > section.gf-band, body > section.pt-band-portals, body > section.cg'), function (s) { r.push(s); });
    return r;
  }
  function rows(k) {
    var c = getComputedStyle(k);
    if (/(auto|scroll)/.test(c.overflowX) && k.scrollWidth > k.clientWidth + 8) return null;
    var kids = [], out = [], cur = null, top = null, i, e, r, side = false;
    for (i = 0; i < k.children.length; i++) {
      e = k.children[i];
      var ec = getComputedStyle(e);
      if (e.__po2 || e.querySelector('.po2-r')) return null;
      if (SKIP.test(e.tagName) || ec.display === 'none' || ec.position === 'absolute' || ec.position === 'fixed') continue;
      r = e.getBoundingClientRect();
      if (r.height < 4) continue;
      kids.push([e, Math.round(r.top)]);
    }
    if (kids.length < 2) return null;
    for (i = 0; i < kids.length; i++) {
      if (top === null || Math.abs(kids[i][1] - top) > 6) { cur = []; out.push(cur); top = kids[i][1]; } else side = true;
      cur.push(kids[i][0]);
    }
    return side ? out : null;
  }
  /* Inside a box that scrolls, moving an item down makes the box itself scrollable for a moment and it catches the wheel, so those only fade. */
  function boxed(e) {
    for (var p = e.parentElement, i = 0; p && p !== D.body && i < 4; p = p.parentElement, i++) if (/(auto|scroll)/.test(getComputedStyle(p).overflowY)) return true;
    return false;
  }
  function mark(els, target) {
    var g = { els: els };
    els.forEach(function (e, i) {
      e.__po2 = 1; e.__po2grp = g;
      e.classList.add('po2-r');
      if (boxed(e)) { e.__po2b = 1; e.style.setProperty('translate', 'none'); }
      if (i) e.style.setProperty('--po2d', Math.min(i, 4) * 0.09 + 's');
      var imgs = e.tagName === 'IMG' ? [e] : e.querySelectorAll('img');
      for (var j = 0; j < imgs.length && j < 8; j++) {
        var im = imgs[j], p = im.parentElement;
        if (p && p !== e.parentElement && /(hidden|clip)/.test(getComputedStyle(p).overflow)) { im.__po2i = 1; im.classList.add('po2-z'); }
        if (!im.complete) {
          im.__po2i = 1;
          im.classList.add('po2-il', 'po2-ilt');
          var fin = function () { this.classList.remove('po2-il'); var t = this; setTimeout(function () { t.classList.remove('po2-ilt'); }, 1000); };
          im.addEventListener('load', fin, { once: true }); im.addEventListener('error', fin, { once: true });
        }
      }
    });
    (target.__po2g = target.__po2g || []).push(g);
    io.observe(target);
  }
  function clean(g) {
    g.els.forEach(function (e) { e.classList.remove('po2-r', 'po2-in'); e.style.removeProperty('--po2d'); if (e.__po2b) e.style.removeProperty('translate'); [].forEach.call(e.querySelectorAll('.po2-z'), function (z) { z.classList.remove('po2-z'); }); if (e.classList.contains('po2-z')) e.classList.remove('po2-z'); });
  }
  function fast() { return vy > VH * 2.4 && performance.now() - lt < 140; }
  function show(g, now) {
    if (g.on) return; g.on = 1;
    if (now) { clean(g); return; }
    g.els.forEach(function (e) { e.classList.add('po2-in'); });
    setTimeout(function () { clean(g); }, EASE + 400);
  }
  function speed() {
    var n = performance.now(), y = W.pageYOffset || 0, dt = n - lt;
    if (dt > 4) { vy = Math.abs(y - ly) / dt * 1000; ly = y; lt = n; }
  }
  W.__po2fast = fast;
  /* Safety net (site review phone-1, 23 Dec 2026): other scripts sometimes copy a fading item's classes on to another element (className copy, cloneNode, innerHTML). A copy is not one we marked, so nothing would ever fade it in and it would stay invisible. Anything carrying our classes that we did not mark ourselves has them taken off at once. */
  function mine(e) {
    var c = e.classList; if (!c) return;
    if (!e.__po2grp && (c.contains('po2-r') || c.contains('po2-in'))) { c.remove('po2-r', 'po2-in'); if (e.style && e.style.removeProperty) e.style.removeProperty('--po2d'); }
    if (!e.__po2i && (c.contains('po2-il') || c.contains('po2-ilt') || c.contains('po2-z'))) c.remove('po2-il', 'po2-ilt', 'po2-z');
  }
  function sweep(root) {
    if (!root || root.nodeType !== 1) return;
    mine(root);
    if (root.firstElementChild) { var q = root.querySelectorAll('.po2-r,.po2-in,.po2-il,.po2-ilt,.po2-z'); for (var i = 0; i < q.length; i++) mine(q[i]); }
  }
  function guard() {
    if (mo || !W.MutationObserver) return;
    mo = new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) {
        var m = ms[i];
        if (m.type === 'attributes') mine(m.target);
        else for (var j = 0; j < m.addedNodes.length; j++) sweep(m.addedNodes[j]);
      }
    });
    mo.observe(D.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
  }
  function walk(el, depth) {
    var kids = el.children;
    for (var i = 0; i < kids.length; i++) {
      var k = kids[i], c = getComputedStyle(k);
      if (bad(k, c)) continue;
      var r = k.getBoundingClientRect();
      if (r.height < 4 || r.width < 4) continue;
      if (r.top < VH) { if (r.bottom > VH + 40 && !LEAF.test(k.tagName) && depth < 10) walk(k, depth + 1); continue; }
      if (k.querySelector('.hx-rv, .po2-r')) { if (depth < 10) walk(k, depth + 1); continue; }
      var rw = NOSPLIT.test(k.tagName) ? null : rows(k);
      if (rw) { rw.forEach(function (row) { mark(row, row[0]); }); continue; }
      if (LEAF.test(k.tagName) || r.height <= VH * 0.8 || depth >= 10) { mark([k], k); continue; }
      walk(k, depth + 1);
    }
  }
  function hero() {
    var h = D.querySelector('.hx-hero, .px-hero, .px-sellhero');
    if (!h || h.__po2h) return; h.__po2h = 1;
    var hr = h.getBoundingClientRect();
    if (hr.top > 200 || hr.height > VH * 1.15) return;
    var m = h.querySelector(':scope > img, :scope > video, :scope > picture > img');
    if (!m) return;
    var mr = m.getBoundingClientRect();
    if (mr.height < hr.height * 0.9) return;
    m.classList.add('po2-hs', 'po2-px');
  }
  function glide(e) {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!a || a.classList.contains('po2-skip') || a.hasAttribute('aria-controls') || a.getAttribute('role') === 'button') return;
    var id = a.getAttribute('href').slice(1); if (!id) return;
    var t; try { t = D.getElementById(decodeURIComponent(id)); } catch (x) { return; }
    if (!t || !t.getClientRects().length || (t.closest && t.closest('details:not([open])'))) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (history.pushState) history.pushState(null, '', '#' + id);
    if (!/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(t.tagName) && !t.hasAttribute('tabindex')) { t.setAttribute('tabindex', '-1'); t.addEventListener('blur', function () { t.removeAttribute('tabindex'); }, { once: true }); }
    try { t.focus({ preventScroll: true }); } catch (x) {}
  }
  function run() {
    try {
      VH = W.innerHeight || H.clientHeight || 800;
      if (!io) io = new IntersectionObserver(function (es) {
        es.forEach(function (en) {
          var br = en.boundingClientRect;
          if (en.isIntersecting || br.bottom < 0 || (!br.width && !br.height)) { io.unobserve(en.target); var f = fast() || br.bottom < 0; (en.target.__po2g || []).forEach(function (g) { show(g, f); }); }
        });
      }, { rootMargin: '0px 0px 0px 0px', threshold: 0 });
      H.classList.add('po2-m');
      guard(); sweep(D.body);
      hero();
      roots().forEach(function (r) { walk(r, 0); });
    } catch (x) { H.classList.remove('po2-m'); }
  }
  function wheel() {
    /* Gliding wheel scroll on computers (PO2_GLIDE in block.js sets __po2g). The page follows the wheel or trackpad with a short, soft ease instead of moving in steps. It never changes how far the page scrolls, leaves touch, keyboard, the scrollbar, zoom, sideways swipes and inner scrolling boxes (menus, chat, text boxes) alone, and stops the moment anything else moves the page. */
    if (!W.__po2g || !matchMedia('(hover: hover) and (pointer: fine)').matches || !W.requestAnimationFrame) return;
    var SE = D.scrollingElement || H, target = null, cur = 0, set = 0, raf = 0, last = 0, k = 8, nat = -1e9;
    function max() { return Math.max(0, SE.scrollHeight - W.innerHeight); }
    function inner(e, dy) {
      var path = e.composedPath ? e.composedPath() : [], n = path.length ? null : e.target, i = 0, el;
      for (;;) {
        el = path.length ? path[i++] : n;
        if (!el || el === D.body || el === H || el === D || el === W) return false;
        if (el.nodeType === 1) {
          if (/^(ELEVENLABS-CONVAI|TEXTAREA|SELECT|IFRAME|DIALOG)$/.test(el.tagName)) return true;
          var c = getComputedStyle(el);
          if (/(auto|scroll)/.test(c.overflowY) && el.scrollHeight > el.clientHeight + 1) return true;
        }
        if (!path.length) n = el.parentNode;
      }
    }
    /* Trackpads and Magic Mouse already glide by themselves: leave them to the browser for the whole gesture. Only real wheel notches are eased. */
    function pad(e) { var w = Math.abs(e.wheelDeltaY || 0); return e.deltaMode === 0 && (!w || w % 120 !== 0 || Math.abs(e.deltaX) > 0); }
    function stop() { target = null; if (raf) cancelAnimationFrame(raf); raf = 0; }
    function tick(t) {
      raf = 0;
      if (target === null) return;
      if (Math.abs((W.pageYOffset || 0) - set) > 3) { stop(); return; }
      var dt = Math.min(50, Math.max(1, t - last)) / 1000; last = t;
      cur += (target - cur) * (1 - Math.exp(-dt * k));
      if (Math.abs(target - cur) < 0.5) cur = target;
      W.scrollTo({ top: cur, left: W.pageXOffset || 0, behavior: 'instant' });
      set = W.pageYOffset || 0;
      if (cur === target) { target = null; return; }
      raf = requestAnimationFrame(tick);
    }
    W.addEventListener('wheel', function (e) {
      var now = performance.now();
      if (!e.cancelable || now - nat < 200 || pad(e)) { nat = now; stop(); return; }
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (/(hidden|clip)/.test(getComputedStyle(H).overflowY) || /(hidden|clip)/.test(getComputedStyle(D.body).overflowY) || getComputedStyle(D.body).position === 'fixed') { stop(); return; }
      if (inner(e, e.deltaY)) { stop(); return; }
      var dy = e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? W.innerHeight * 0.9 : 1), y = W.pageYOffset || 0, m = max();
      if (target === null) { if ((dy < 0 && y <= 0) || (dy > 0 && y >= m - 1)) return; cur = y; set = y; target = y; }
      e.preventDefault();
      target = Math.max(0, Math.min(m, target + dy));
      k = Math.abs(dy) >= 50 ? 8 : 12;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }, { passive: false });
    ['keydown', 'mousedown', 'touchstart'].forEach(function (n) { W.addEventListener(n, stop, { passive: true, capture: true }); });
  }
  run();
  W.addEventListener('scroll', speed, { passive: true });
  if (D.readyState === 'complete') wheel(); else W.addEventListener('load', wheel);
  D.addEventListener('click', glide);
  D.addEventListener('toggle', function (e) { var t = e.target; if (t && t.open && t.querySelectorAll) [].forEach.call(t.querySelectorAll('.po2-r'), function (x) { if (x.__po2grp) show(x.__po2grp); }); }, true);
  W.addEventListener('beforeprint', function () { [].forEach.call(D.querySelectorAll('.po2-r'), function (x) { if (x.__po2grp) show(x.__po2grp); }); });
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', run);
  W.addEventListener('load', function () { setTimeout(run, 60); });
})();
