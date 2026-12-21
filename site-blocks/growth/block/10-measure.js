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
