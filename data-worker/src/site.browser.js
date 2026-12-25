/* Assured Estates live data: base rate, address finder, energy ratings, broadband. Served by the Worker
   "assured-data" at /ae-data/site.js; the Worker puts window.__aeDataOn (the parts switched on) in front of it.
   Every part only adds to a page and quietly does nothing if its data is missing. ?ae-try=1 shows every part for
   this browser tab (?ae-try=0 stops it), for checking before a part is switched on for everyone. */
(function () {
  "use strict";
  var W = window, D = document;
  if (W.__aeData) return;
  W.__aeData = 1;

  var TRY = false;
  try {
    var m = /[?&]ae-try=([01])/.exec(location.search);
    if (m) sessionStorage.setItem("aeTry", m[1]);
    TRY = sessionStorage.getItem("aeTry") === "1";
  } catch (e) {}
  var ON = W.__aeDataOn || [];
  // mcrates loads a script from mortgage-compare.uk, which the privacy notice doesn't name: never in test mode, only if switched on.
  function on(part) { return (TRY && part !== "mcrates") || ON.indexOf(part) !== -1; }
  if (!TRY && !ON.length) return;

  var PATH = location.pathname.replace(/\/+$/, "") || "/";
  var BAND_COL = { A: "#008054", B: "#19b459", C: "#8dce46", D: "#ffd500", E: "#fcaa65", F: "#ef8023", G: "#e9153b" };
  var BAND_INK = { A: "#fff", B: "#fff", C: "#1e2328", D: "#1e2328", E: "#1e2328", F: "#1e2328", G: "#fff" };
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function n0(n) { return Math.round(n).toLocaleString("en-GB"); }
  function pct(n) { return String(+(+n).toFixed(2)) + "%"; }
  function longDate(iso) { var p = String(iso || "").split("-"); return p.length === 3 ? (+p[2]) + " " + MONTHS[+p[1] - 1] + " " + p[0] : ""; }
  function monthYear(iso) { var p = String(iso || "").split("-"); return p.length >= 2 ? MONTHS[+p[1] - 1] + " " + p[0] : ""; }
  function getJson(url) {
    return fetch(url, { credentials: "same-origin", headers: { accept: "application/json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function track(name) { try { if (W.umami) W.umami.track(name, { page: PATH }); } catch (e) {} }

  function css() {
    if (D.getElementById("ae-d-css")) return;
    var s = D.createElement("style");
    s.id = "ae-d-css";
    s.textContent = [
      ".ae-d{margin:28px 0;font-size:16px;line-height:1.55}",
      ".ae-d.po2-r{opacity:1!important;translate:none!important;transform:none!important}",
      ".ae-d h2{margin:0 0 10px}",
      ".ae-d .ae-src{font-size:13px;color:#5b6570;margin-top:10px}",
      ".ae-d a{text-decoration:underline}",
      ".ae-rate{margin:10px 0 16px;padding:12px 14px;border:1px solid #c9d2db;background:#f6f8fa;font-size:14.5px;line-height:1.5}",
      ".ae-rate b{white-space:nowrap}",
      ".ae-rate small{display:block;color:#5b6570;font-size:12.5px;margin-top:4px}",
      ".ae-rate p.ae-rate-b:not(#ae-x){margin:0;font-size:14.5px;line-height:1.5}",
      ".ae-rate div.ae-rate-k:not(#ae-x){font-size:12px;line-height:1.2;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#4a545e;margin:14px 0 8px}",
      ".ae-rate ul.ae-rate-g:not(#ae-x){list-style:none;margin:0 0 8px;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px}",
      ".ae-rate ul.ae-rate-g:not(#ae-x) li{list-style:none;margin:0;padding:10px 12px;background:#fff;border:1px solid #e1e6eb;border-radius:8px}",
      ".ae-rate ul.ae-rate-g:not(#ae-x) li::before,.ae-rate ul.ae-rate-g:not(#ae-x) li::marker{content:none;display:none}",
      ".ae-rate ul.ae-rate-g:not(#ae-x) li b{display:block;font-size:20px;line-height:1.15;font-weight:600;color:#1e2328}",
      ".ae-rate ul.ae-rate-g:not(#ae-x) li span{display:block;font-size:13px;line-height:1.35;color:#3d4a57;margin-top:4px}",
      "@media (max-width:560px){.ae-rate ul.ae-rate-g:not(#ae-x){grid-template-columns:1fr;gap:6px}.ae-rate ul.ae-rate-g:not(#ae-x) li{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:9px 12px}.ae-rate ul.ae-rate-g:not(#ae-x) li b{order:2;font-size:17px}.ae-rate ul.ae-rate-g:not(#ae-x) li span{order:1;margin:0;font-size:14px}}",
      "html body .ae-nr{margin:30px 0 36px;padding:20px 22px 18px;border:1px solid #d5dce3;border-radius:12px;background:#f6f8fa;max-width:780px;box-sizing:border-box}",
      "html body .ae-nr-k{font-size:12px;line-height:1.2;font-weight:600;letter-spacing:.12em;text-transform:uppercase;color:#4a545e;margin:0 0 14px}",
      "html body .ae-nr-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}",
      "html body .ae-nr-t{background:#fff;border:1px solid #e1e6eb;border-radius:10px;padding:14px 16px 13px}",
      "html body .ae-nr-t b{display:block;font-size:30px;line-height:1.1;font-weight:600;color:#1e2328;margin:0 0 8px}",
      "html body .ae-nr-t span{display:block;font-size:15px;line-height:1.4;color:#1e2328}",
      "html body .ae-nr-t small{display:block;font-size:13px;line-height:1.45;color:#5b6570;margin-top:3px}",
      "html body .ae-nr-f{font-size:13px;line-height:1.55;color:#5b6570;margin:16px 0 0}",
      "html body .ae-book{display:flex;align-items:center;gap:18px;justify-content:space-between;margin:22px 0 26px;padding:18px 20px;border:1px solid #d5dce3;border-radius:12px;background:#f6f8fa}",
      "html body .ae-book-tx b{display:block;font-size:17px;line-height:1.3;font-weight:600;color:#1e2328;margin:0 0 4px}",
      "html body .ae-book-tx span{display:block;font-size:14.5px;line-height:1.5;color:#4a545e}",
      "html body a.ae-book-btn{flex:none;display:inline-block;background:#2f4558;color:#fff;text-decoration:none;font-weight:600;font-size:15px;line-height:1;padding:14px 20px;border-radius:8px;white-space:nowrap}",
      "html body a.ae-book-btn:hover{background:#22364a;color:#fff}",
      "html body .ae-book-alt{font-size:14px;line-height:1.5;margin:12px 0 0;text-align:center;color:#4a545e}",
      "html body .ae-book-alt a{color:#2f4558;text-decoration:underline;font-weight:600}",
      "html body .ae-rev{font-size:14px;line-height:1.5;margin:10px 0 0;text-align:center;color:#4a545e;display:flex;align-items:center;justify-content:center;gap:8px;flex-wrap:wrap}",
      "html body .ae-rev a{color:#2f4558;text-decoration:underline}",
      "html body .ae-stars{position:relative;display:inline-block;font-size:17px;line-height:1;letter-spacing:2px;color:#d3d7dc}",
      "html body .ae-stars::before{content:'\\2605\\2605\\2605\\2605\\2605'}",
      "html body .ae-stars>span{position:absolute;left:0;top:0;overflow:hidden;white-space:nowrap;color:#e2a925}",
      "html body .ae-stars>span::before{content:'\\2605\\2605\\2605\\2605\\2605'}",
      "@media (max-width:640px){html body .ae-book{display:block;padding:16px}html body a.ae-book-btn{display:block;text-align:center;margin-top:14px}}",
      "@media (max-width:640px){html body .ae-nr{padding:16px 16px 14px;margin:24px 0 30px}html body .ae-nr-g{grid-template-columns:1fr;gap:10px}html body .ae-nr-t{display:grid;grid-template-columns:88px 1fr;column-gap:12px;align-items:center;padding:12px 14px}html body .ae-nr-t b{grid-row:1 / span 2;font-size:26px;margin:0}html body .ae-nr-t span,html body .ae-nr-t small{grid-column:2;margin:0}}",
      ".ae-tiles{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:14px 0}",
      ".ae-tile{border:1px solid #c9d2db;padding:12px 12px 10px;background:#fff}",
      ".ae-tile b{display:block;font-size:24px;line-height:1.1;margin-bottom:4px}",
      ".ae-tile span{display:block;font-size:13px;line-height:1.35;color:#4a545e}",
      ".ae-tile b small{font-size:15px;font-weight:600}",
      "@media (max-width:700px){.ae-tiles{grid-template-columns:repeat(2,minmax(0,1fr))}}",
      ".ae-bars{margin:14px 0 6px;display:grid;gap:9px;max-width:680px}",
      ".ae-tb{width:100%;border-collapse:separate;border-spacing:0;border:1px solid #dde3e9;border-radius:10px;overflow:hidden;font-size:14.5px;margin:12px 0 4px;background:#fff}",
      ".ae-tb th{text-align:left;font-weight:600;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:#4a545e;background:#f3f5f7;border:0;padding:10px 14px}",
      ".ae-tb td{border:0;border-top:1px solid #e3e8ed;padding:10px 14px;vertical-align:top;background:none}",
      ".ae-tb td:nth-child(3),.ae-tb td:nth-child(4),.ae-tb th:nth-child(3),.ae-tb th:nth-child(4){white-space:nowrap}",
      "@media (max-width:560px){.ae-tb,.ae-tb tbody{display:block}.ae-tb thead{display:none}html body .ae-tb.rs-x tr{display:block;padding:10px 14px!important;border-top:1px solid #e3e8ed}html body .ae-tb.rs-x tr:first-child{border-top:0}html body .ae-tb.rs-x td{display:inline;border:0!important;padding:0 8px 0 0!important;background:none!important}html body .ae-tb.rs-x td:first-child{display:block;font-weight:600;margin-bottom:2px}html body .ae-tb.rs-x td:nth-child(2){display:block;color:#4a545e}.ae-sch td:nth-child(3):not(:empty)::before{content:\"Ages \"}.ae-sch td:nth-child(4):not(:empty)::before{content:\"\\00b7  Pupils \"}html body .ae-tb.rs-x td.ae-of{display:block;margin-top:3px}.ae-tb td.ae-of:not(:empty)::before{content:\"Ofsted: \";color:#4a545e}}",
      ".ae-tb td.ae-of{font-size:13.5px;line-height:1.45;white-space:normal}.ae-tb td.ae-of a{color:#2f4558}",
      ".ae-st{list-style:none;margin:10px 0 6px;padding:0;max-width:520px;border:1px solid #dde3e9;border-radius:10px;overflow:hidden;background:#fff}",
      ".ae-st li{display:flex;justify-content:space-between;gap:16px;padding:9px 14px;border-top:1px solid #e3e8ed;font-size:15px;line-height:1.4}",
      ".ae-st li:first-child{border-top:0}.ae-st b{white-space:nowrap;font-weight:600}",
      ".ae-st small.ae-kw{display:block;font-size:13px;color:#5b6570;margin-top:1px}",
      ".ae-nhs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 22px;max-width:980px}.ae-nhs .ae-st{max-width:none}",
      "p.ae-nhs-h:not(#ae-x){margin:12px 0 0;font-weight:600}",
      "@media (max-width:760px){.ae-nhs{grid-template-columns:1fr}}",
      ".ae-mct{margin:28px 0 8px}.ae-mct p.ae-mct-c:not(#ae-x){font-size:13px;line-height:1.4;color:#5b6570;margin:8px 0 0}",
      // Area pages number their own lists with ::before counters; these lists stay plain.
      "ul.ae-st.ae-st>li::before,ul.ae-st.ae-st>li::after{content:none!important;display:none!important}ul.ae-st.ae-st>li{counter-increment:none!important;list-style:none!important;padding:9px 14px!important;margin:0!important}",
      ".ae-more{margin-top:6px}.ae-more summary{cursor:pointer;text-decoration:underline;font-size:14.5px;padding:6px 0}",
      ".ae-bar{display:grid;grid-template-columns:200px minmax(0,1fr) 48px;align-items:center;gap:10px;font-size:14px}",
      "@media (max-width:560px){.ae-bar{grid-template-columns:minmax(0,1fr) 48px;row-gap:3px}.ae-bar span{grid-column:1 / -1}}",
      ".ae-bar i{display:block;height:18px;background:#eef1f4;position:relative}",
      ".ae-bar i em{position:absolute;left:0;top:0;bottom:0;display:block}",
      ".ae-bar b{text-align:right}",
      ".ae-epc{display:grid;gap:4px;margin:14px 0;max-width:560px}",
      ".ae-epc div{display:grid;grid-template-columns:minmax(0,1fr) 44px;align-items:center;gap:10px;font-size:14px}",
      ".ae-epc span{display:block;height:26px;line-height:26px;padding:0 10px;font-weight:700;min-width:36px;box-sizing:border-box;clip-path:polygon(0 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,0 100%)}",
      ".ae-epc b{text-align:right}",
      ".ae-home{margin:18px 0 6px;padding:16px;border:1px solid #c9d2db;background:#fff;display:grid;grid-template-columns:72px minmax(0,1fr);gap:14px;align-items:start;text-align:left}",
      ".ae-home .ae-badge{width:72px;height:72px;display:flex;align-items:center;justify-content:center;font-size:38px;font-weight:800}",
      ".ae-crs table.ae-cr{width:100%;max-width:720px;border-collapse:collapse;margin:12px 0 4px;font-size:15px}.ae-crs table.ae-cr caption{text-align:left;font-size:14px;color:#5b6570;padding:0 0 6px}.ae-crs table.ae-cr th,.ae-crs table.ae-cr td{padding:9px 10px;border-bottom:1px solid #e3e8ed;text-align:right;white-space:nowrap}.ae-crs table.ae-cr th:first-child{text-align:left;white-space:normal}.ae-crs table.ae-cr thead th{font-weight:600}",
      ".ae-crs{padding-bottom:8px}.ae-crs .ae-src{max-width:720px}.ae-crs p.ae-crcap:not(#ae-x){font-size:14px;font-weight:600;color:#5b6570;margin:14px 0 0}",
      ".ae-crs table.ae-cr thead th{background:#f3f5f7;font-size:12.5px;text-transform:uppercase;letter-spacing:.05em;color:#3d4a57;border-bottom:1px solid #d5dce3}.ae-crs table.ae-cr tbody th{font-weight:600}.ae-crs table.ae-cr td{font-variant-numeric:tabular-nums}",
      // Some pages give every table display:block and wide minimum cells; this one is small enough to fit as it is.
      ".ae-crs table.ae-cr.rs-x{display:table!important;overflow:visible!important}.ae-crs table.ae-cr.rs-x th,.ae-crs table.ae-cr.rs-x td{min-width:0!important}",
      "@media (max-width:560px){.ae-crs table.ae-cr.rs-x th,.ae-crs table.ae-cr.rs-x td{padding:9px 6px!important;font-size:14.5px!important}.ae-crs table.ae-cr.rs-x thead th{font-size:11px!important;letter-spacing:.03em!important}}",
      ".ae-home .ae-ctb{background:#eef1f4;color:#1e2328;border:1px solid #c9d2db}.ae-home p.ae-src:not(#ae-x){font-size:12.5px;color:#5b6570;margin-top:4px}",
      ".ae-home h3:not(#ae-x){margin:0 0 6px;font-size:18px;line-height:1.3}",
      ".ae-home p:not(#ae-x){margin:0 0 6px;font-size:14.5px;line-height:1.5}",
      ".ae-ac{position:absolute;left:0;right:0;z-index:60;margin:2px 0 0;padding:4px 0;list-style:none;background:#fff;border:1px solid #9aa6b2;box-shadow:0 8px 24px rgba(30,35,40,.16);max-height:300px;overflow:auto;text-align:left}",
      ".ae-ac li{padding:9px 12px;font-size:14.5px;line-height:1.35;cursor:pointer;color:#1e2328;font-weight:400}",
      ".ae-ac li[aria-selected=true],.ae-ac li:hover{background:#eef2f6}",
      ".ae-ac li.ae-ac-note{cursor:default;font-size:12.5px;color:#5b6570;background:none}",
      ".ae-acw{position:relative}",
      "@media (max-width:560px){.ae-home:not(#ae-x){grid-template-columns:48px minmax(0,1fr);gap:12px;padding:14px}.ae-home .ae-badge:not(#ae-x){width:48px;height:48px;font-size:28px}}",
      // Landlord tools (lettings pages): the page's own form fields and buttons (aec-) inside a soft box.
      ".ae-ltc{padding-top:8px}section.ae-ltc{margin:64px auto 0;padding:0 32px}",
      ".ae-ltc-in{background:#FBF7F2;border:1px solid #E2DDD6;padding:34px}",
      ".ae-ltc-in h2:not(#ae-x){margin:0 0 8px}.ae-ltc-in>p:not(#ae-x){margin:0 0 20px;max-width:660px}",
      ".ae-ltf{display:grid;grid-template-columns:1fr 1.6fr auto;gap:16px;align-items:end}.ae-ltf .aec-b{white-space:nowrap}",
      ".ae-ltf .aec-ff{position:relative}",
      "p.ae-ltm:not(#ae-x){margin:14px 0 0;color:#B3261E;font-weight:600}",
      ".ae-ltr{margin-top:24px;padding-top:24px;border-top:1px solid #E1D4C3;outline:0}p.ae-ltw:not(#ae-x){margin:0;color:#5C6067}",
      ".ae-ltg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}",
      ".ae-ltk{background:#fff;border:1px solid #E2DDD6;padding:18px 18px 14px;position:relative}",
      ".ae-ltk-h{font-size:12px;line-height:1.2;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:#5C6067;margin:0 0 8px}",
      ".ae-ltk-v{font-family:Fraunces,Georgia,serif;font-size:26px;line-height:1.15;color:#23262B;margin:0 0 10px;padding-right:56px}",
      ".ae-ltk p:not(#ae-x){margin:0 0 8px;font-size:14.5px;line-height:1.5}",
      ".ae-ltb{position:absolute;top:16px;right:16px;width:44px;height:44px;display:flex;align-items:center;justify-content:center;font-size:24px;font-weight:800}",
      ".ae-ltb-c{background:#FBF7F2;color:#23262B;border:1px solid #E2DDD6}",
      ".ae-lhf{display:flex;gap:12px;align-items:end;flex-wrap:wrap;margin:14px 0 4px}.ae-lhf .aec-ff{flex:1 1 200px;max-width:260px}.ae-lhf .aec-b{white-space:nowrap}",
      ".ae-lhrow{display:flex;gap:24px;align-items:end;flex-wrap:wrap}.ae-lhrow .ae-lhf{margin:6px 0 4px}.ae-ltl .ae-lhs{flex:1 1 220px;max-width:300px;margin:6px 0 4px}.ae-ltl .ae-lhs select{width:100%}",
      ".ae-lhl{margin-top:12px}.ae-lhl p:not(#ae-x){margin:0 0 6px}",
      ".ae-area{margin:22px 0 8px;container-type:inline-size}.ae-area h3{margin:0 0 10px}.ae-acw .ae-acr h3{margin:18px 0 10px}.ae-area .ae-ltk p,.ae-acw .ae-ltk p{font-size:15px}.ae-area .ae-ltk-v,.ae-acw .ae-ltk-v{padding-right:0}",
      "@container (max-width:700px){.ae-area .ae-ltg{grid-template-columns:minmax(0,1fr)}}",
      ".ae-acf{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end;margin:14px 0 6px}.ae-acf div{flex:0 1 280px}.ae-acf label{display:block;font-size:14px;font-weight:600;margin:0 0 6px}",
      ".ae-acf input{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:11px 12px;border:1px solid #C9C4BC;border-radius:8px;background:#fff;color:#23262B}",
      ".ae-acf button{font:inherit;font-size:16px;font-weight:600;padding:12px 22px;border:0;border-radius:8px;background:#F47B20;color:#23262B;cursor:pointer}.ae-acf button:hover{background:#E06A10}.ae-acf input:focus-visible,.ae-acf button:focus-visible{outline:3px solid #23262B;outline-offset:2px}",
      "@media(max-width:640px){.ae-acf div{flex-basis:100%}.ae-acf button{width:100%}}",
      ".ae-ic{display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;background:#FFF1E4;color:#B4500B;flex:0 0 38px}",
      ".ae-bdg{display:inline-block;font-size:13px;font-weight:600;line-height:1.3;padding:4px 10px;border-radius:999px;white-space:normal}.ae-bdg-g{background:#E5F3EA;color:#1D6B3F}.ae-bdg-w{background:#FFF1D6;color:#8A5A00}.ae-bdg-b{background:#FBE3E1;color:#A1261B}.ae-bdg-n{background:#F1EEE9;color:#3A3E44}.ae-bdg-o{background:#FFF1E4;color:#B4500B}",
      ".ae-dot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;vertical-align:1px;background:#C9C4BC}.ae-dot-g{background:#2E8B57}.ae-dot-w{background:#D99A00}.ae-dot-b{background:#C0392B}",
      ".ae-vcg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.35fr) minmax(0,1fr);gap:14px}.ae-area{container-type:inline-size}@container (max-width:700px){.ae-area .ae-vcg{grid-template-columns:minmax(0,1fr)}}@media (max-width:900px){.ae-vcg{grid-template-columns:minmax(0,1fr)}}",
      ".ae-vc{background:#fff;border:1px solid #E2DDD6;border-radius:14px;padding:18px}.ae-vc-h{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12.5px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:#5C6067;margin:0 0 10px}.ae-vc-h .ae-bdg{margin-left:auto;letter-spacing:0;text-transform:none}",
      ".ae-vc-big{font-family:Fraunces,Georgia,serif;font-size:34px;line-height:1.1;color:#23262B;margin:2px 0 2px}.ae-vc-big small{font-family:inherit;font-size:16px;color:#5C6067}.ae-vc-sub{font-size:14.5px;color:#5C6067;margin:0 0 12px}",
      ".ae-vc p:not(#ae-x){margin:0 0 8px;font-size:14.5px;line-height:1.5}.ae-vc p.ae-vc-k:not(#ae-x){font-size:12.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#5C6067;margin:14px 0 6px}p.ae-vc-b:not(#ae-x){margin:4px 0 10px}",
      ".ae-mtr{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin:6px 0 14px}.ae-mtr span{display:block;text-align:center}.ae-mtr i{display:block;height:10px;border-radius:5px;background:#EEE9E2}.ae-mtr em{display:block;font-style:normal;font-size:11.5px;white-space:nowrap;color:#5C6067;margin-top:5px}.ae-mtr .on em{color:#23262B;font-weight:700}.ae-mtr-g i{background:#2E8B57}.ae-mtr-w i{background:#D99A00}.ae-mtr-b i{background:#C0392B}",
      ".ae-sch{list-style:none;margin:0;padding:0}.ae-sch li{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;padding:8px 0;border-top:1px solid #EEE9E2;font-size:14.5px;line-height:1.4}.ae-sch li:first-child{border-top:0}.ae-sch b{display:block;font-weight:600}.ae-sch-o{display:block;font-size:13px;color:#5C6067;margin-top:2px}.ae-sch-o a{color:inherit}.ae-sch .ae-bdg{flex:0 0 auto}",
      ".ae-hb-r{display:grid;grid-template-columns:minmax(0,46%) 1fr;gap:10px;align-items:center;margin:0 0 7px;font-size:13.5px}.ae-hb-l{color:#23262B;line-height:1.25}.ae-hb-t{display:flex;align-items:center;gap:8px}.ae-hb-t i{display:block;height:12px;background:#E06A10;border-radius:0 4px 4px 0}.ae-hb-t b{font-weight:600;color:#23262B}",
      ".ae-sold-top{display:flex;gap:14px;align-items:flex-start;margin:4px 0 6px}.ae-sold-top .ae-vc-sub{margin:2px 0 8px}.ae-pc{display:block;width:100%;height:auto;max-width:620px;margin:6px 0 12px;overflow:visible}.ae-pc-ax{stroke:#E2DDD6;stroke-width:1}.ae-pc-a{fill:#F47B20;opacity:.1}.ae-pc-l{fill:none;stroke:#E06A10;stroke-width:2;stroke-linejoin:round;stroke-linecap:round}.ae-pc-d{fill:#E06A10;stroke:#fff;stroke-width:2}.ae-pc-d:hover{r:7}.ae-pc-v{font-size:14px;font-weight:600;fill:#23262B}.ae-pc-y{font-size:12.5px;fill:#5C6067}",
      ".ae-rts{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin:14px 0}.ae-rt{background:#fff;border:1px solid #E2DDD6;border-radius:14px;padding:16px}.ae-rt .ae-ic{margin:0 0 8px}.ae-rt-k{font-size:13px;font-weight:700;letter-spacing:.04em;color:#5C6067;margin:0 0 2px}",
      ".ae-rg{position:relative;height:10px;border-radius:5px;background:#EEE9E2;margin:10px 0 6px}.ae-rg-s{position:absolute;top:0;bottom:0;border-radius:5px;background:#F9C9A1}.ae-rg-d{position:absolute;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#E06A10;border:2px solid #fff;box-sizing:border-box}.ae-rg-l{font-size:13px;color:#5C6067}",
      ".ae-rv .ae-vc-h{margin-bottom:4px}",
      ".ae-invw{margin:28px auto}.ae-inv{display:flex;gap:18px;align-items:flex-start;text-align:left;background:#FBF7F2;border:1px solid #E2DDD6;border-radius:16px;padding:24px;max-width:960px;margin:0 auto}.ae-inv .ae-ic{width:48px;height:48px;flex-basis:48px}.ae-inv-b{flex:1;min-width:0}.ae-inv h2:not(#ae-x){margin:0 0 8px;padding:0;border:0}.ae-inv p:not(#ae-x){margin:0 0 14px;font-size:16px;line-height:1.55}",
      ".ae-invform{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 14px}.ae-invf label{display:block;font-size:14px;font-weight:600;margin:0 0 5px}.ae-invf input,.ae-invf select{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:11px 12px;border:1px solid #C9C4BC;border-radius:8px;background:#fff;color:#23262B}",
      ".ae-invhp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}.ae-inv p.ae-invc:not(#ae-x){grid-column:1/-1;font-size:13.5px;color:#5C6067;margin:2px 0 0}.ae-invform .ae-ts,.ae-invform .ae-ltm{grid-column:1/-1}.ae-invform button{grid-column:1/-1;justify-self:start;font:inherit;font-size:16px;font-weight:600;padding:13px 24px;border:0;border-radius:8px;background:#F47B20;color:#23262B;cursor:pointer}.ae-invform button:hover{background:#E06A10}.ae-invf input:focus-visible,.ae-invf select:focus-visible,.ae-invform button:focus-visible{outline:3px solid #23262B;outline-offset:2px}",
      ".ae-inv p.ae-invdone:not(#ae-x){font-size:16px;background:#fff;border:1px solid #E2DDD6;border-radius:10px;padding:14px 16px}",
      "@media(max-width:640px){.ae-inv{flex-direction:column;padding:18px}.ae-invform{grid-template-columns:minmax(0,1fr)}.ae-invform button{justify-self:stretch}}",
      ".ae-rv{text-align:left;max-width:640px;margin:16px auto 4px;padding:16px 18px;background:#fff;border:1px solid #E2DDD6;border-radius:10px}.ae-rv h4{margin:0 0 6px;font-size:17px}.ae-rv p:not(#ae-x){margin:0 0 8px;font-size:15px;line-height:1.5}.ae-rv p.ae-rv-big:not(#ae-x){font-family:Fraunces,Georgia,serif;font-size:24px;margin:4px 0 10px}.ae-rv-big span{font-family:inherit;font-size:16px;color:#5C6067}",
      "@media(max-width:640px){.ae-lhf .aec-ff,.ae-ltl .ae-lhs{max-width:none;flex-basis:100%}.ae-lhf .aec-b{width:100%}}",
      "@media (max-width:900px){.ae-ltf{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.ae-ltf .aec-b{grid-column:1 / -1}.ae-ltg{grid-template-columns:minmax(0,1fr)}}",
      "@media (max-width:640px){section.ae-ltc{margin-top:44px;padding:0 18px}}",
      "@media (max-width:560px){.ae-ltc-in{padding:24px 18px}.ae-ltf{grid-template-columns:minmax(0,1fr)}.ae-ltf .aec-b{width:100%;white-space:normal}}",
      ".ae-tb small.ae-sch-x{display:block;font-size:13px;line-height:1.45;color:#5b6570;margin-top:3px;font-weight:400}",
      ".ae-rts.ae-drv{grid-template-columns:repeat(3,minmax(0,1fr))}.ae-drv .ae-rt{padding:14px 16px}.ae-drv .ae-vc-big{font-size:30px}.ae-drv p.ae-vc-sub:not(#ae-x){margin:2px 0 0}@media (max-width:640px){.ae-rts.ae-drv{grid-template-columns:minmax(0,1fr);gap:8px}.ae-drv .ae-rt{display:grid;grid-template-columns:38px minmax(0,1fr) auto;column-gap:12px;align-items:center}.ae-drv .ae-rt .ae-ic{margin:0;grid-row:1 / span 2}.ae-drv p.ae-rt-k:not(#ae-x){margin:0}.ae-drv .ae-vc-big{grid-column:3;grid-row:1 / span 2;font-size:26px;white-space:nowrap}.ae-drv p.ae-vc-sub:not(#ae-x){grid-column:2;grid-row:2}}",
      ".ae-cmt .ae-src{max-width:none}.ae-cmtg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:16px 0 4px;text-align:left}.ae-cmtk{background:#fff;border:1px solid #E2DDD6;border-radius:14px;padding:18px}.ae-cmtk .ae-acf div{flex:1 1 100%}.ae-cmtk .ae-acf select{display:block;width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:11px 12px;border:1px solid #C9C4BC;border-radius:8px;background:#fff;color:#23262B}.ae-cmtk .ae-acf label small{font-weight:400;color:#5C6067}.ae-cmt-er,.ae-cmt-rr{margin-top:12px}.ae-cmtk .ae-vc{background:#FBF7F2}.ae-ndl{display:grid;gap:10px}.ae-ndc .ae-vc-h{text-transform:none;letter-spacing:0;font-size:15px;color:#23262B}.ae-ndc .ae-vc-h .ae-bdg{margin-left:auto}",
      "@media (max-width:860px){.ae-cmtg{grid-template-columns:minmax(0,1fr)}}",
      ".ae-gl{background:#23262B;color:#fff;border-radius:16px;padding:22px 22px 16px;margin:0 0 34px}.ae-gl-k{font-size:12.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#F7A35C;margin:0 0 14px}",
      ".ae-gl-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(142px,1fr));gap:10px}.ae-gl-t:not(#ae-x){display:grid;grid-template-columns:28px minmax(0,1fr);column-gap:8px;align-content:start;background:#2F343B;border:1px solid #3A4048;border-radius:12px;padding:14px;color:#fff;text-decoration:none;transition:background .15s,transform .15s}.ae-gl-t[hidden]{display:none!important}",
      ".ae-gl-t:not(#ae-x):hover{background:#383E46;transform:translateY(-2px)}.ae-gl-t:focus-visible{outline:3px solid #F47B20;outline-offset:2px}.ae-gl-t .ae-ic{background:rgba(244,123,32,.16);color:#F7A35C;width:28px;height:28px;flex-basis:28px;margin:0}.ae-gl-t .ae-ic svg{width:17px;height:17px}",
      ".ae-gl-l{font-size:12.5px;color:#C9CDD3;line-height:1.25;align-self:center}.ae-gl-t b{grid-column:1/-1;font-family:Fraunces,Georgia,serif;font-weight:600;font-size:21px;line-height:1.15;color:#fff;margin:10px 0 2px}.ae-gl-t b small{font-size:14px;color:#C9CDD3}.ae-gl-t>small{grid-column:1/-1;font-size:12.5px;color:#C9CDD3;line-height:1.35}",
      ".ae-gl-band{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:7px;font-family:'DM Sans',Arial,sans-serif;font-weight:800;font-size:22px}p.ae-gl-f:not(#ae-x){margin:12px 0 0;font-size:12.5px;color:#9EA3AA}",
      "@media (max-width:560px){.ae-gl{padding:18px 14px 12px;margin-left:-4px;margin-right:-4px}.ae-gl-g{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}.ae-gl-t:not(#ae-x){padding:12px}.ae-gl-t b{font-size:19px}}",
      ".ae-bbl{display:grid;gap:10px;margin:12px 0 6px}.ae-bbr{display:grid;grid-template-columns:150px minmax(0,1fr) 64px;gap:12px;align-items:center;background:#fff;border:1px solid #E2DDD6;border-radius:12px;padding:12px 14px}",
      ".ae-bbn b{display:block;font-size:15px}.ae-bbn span{display:block;font-size:12.5px;color:#5C6067}.ae-bbm i{display:block;height:12px;border-radius:6px;background:#EEE9E2;overflow:hidden}.ae-bbm em{display:block;height:100%;border-radius:6px;background:#E06A10}.ae-bbm small{display:block;font-size:12.5px;color:#5C6067;margin-top:5px}",
      ".ae-bbp{font-family:Fraunces,Georgia,serif;font-size:22px;font-weight:600;text-align:right;color:#23262B}@media (max-width:560px){.ae-bbr{grid-template-columns:minmax(0,1fr) 64px}.ae-bbm{grid-column:1/-1;grid-row:2}}",
      "p.ae-bbk:not(#ae-x){font-size:12.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#5C6067;margin:16px 0 8px}.ae-bbc p.ae-src:not(#ae-x),.ae-pa-o p.ae-src:not(#ae-x),section p.ae-src.ae-bbs:not(#ae-x){font-size:13px;line-height:1.5;color:#5b6570}.ae-pa-o .ae-pa-s{margin-top:14px}.ae-bbch{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}.ae-bbch li{font-size:13.5px;background:#fff;border:1px solid #E2DDD6;border-radius:999px;padding:5px 11px}.ae-bbch b{font-weight:600}",
      ".ae-bbc{margin:18px 0 8px;padding:16px 18px;background:#FBF7F2;border:1px solid #E2DDD6;border-radius:14px}.ae-bbc h3:not(#ae-x){margin:0 0 2px;font-size:18px}.ae-bbx{margin-top:14px}.ae-bbx>p:not(#ae-x){font-size:15px;margin:0 0 6px}",
      ".ae-pa-s{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.ae-pa{list-style:none;margin:10px 0;padding:0;display:grid;gap:10px}.ae-pa li{background:#fff;border:1px solid #E2DDD6;border-radius:12px;padding:14px 16px}",
      ".ae-pa-h{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 6px}.ae-pa-c{font-size:12.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#5C6067}.ae-pa p.ae-pa-p:not(#ae-x){margin:0 0 4px;font-size:15px;line-height:1.45}.ae-pa p.ae-pa-m:not(#ae-x){margin:0;font-size:13px;color:#5C6067}",
      ".ae-pa-b{font:inherit;font-size:16px;font-weight:600;padding:12px 22px;border:0;border-radius:8px;background:#F47B20;color:#23262B;cursor:pointer;margin:6px 0 4px}.ae-pa-b:hover{background:#E06A10}.ae-pa-b:disabled{opacity:.7;cursor:wait}.ae-pa-b:focus-visible{outline:3px solid #23262B;outline-offset:2px}.ae-pat{margin:10px 0 18px}",
      ".ae-buyc{background:#FBF7F2;padding:64px 24px}.ae-bc-in{max-width:1120px;margin:0 auto}.ae-bc-k{font-size:12.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#B4500B;margin:0 0 6px}.ae-buyc h2:not(#ae-x){font-family:Fraunces,Georgia,serif;font-size:clamp(28px,3.4vw,40px);line-height:1.15;margin:0 0 8px;color:#23262B}",
      ".ae-buyc p.ae-bc-lede:not(#ae-x){font-size:17px;color:#3A3E44;margin:0 0 26px;max-width:640px}.ae-bc-g{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:22px;align-items:start}",
      ".ae-bc-ctl{background:#fff;border:1px solid #E2DDD6;border-radius:16px;padding:20px 22px;display:grid;gap:16px}.ae-bc-q>span{display:block;font-size:13px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:#5C6067;margin:0 0 8px}",
      ".ae-bc-pr b{display:block;font-family:Fraunces,Georgia,serif;font-size:30px;font-weight:600;color:#23262B;margin:0 0 6px}.ae-bc-pr input{width:100%;accent-color:#E06A10}",
      ".ae-bc-seg{display:flex;flex-wrap:wrap;gap:6px}.ae-bc-seg button{font:inherit;font-size:14.5px;font-weight:600;padding:9px 14px;border:1px solid #C9C4BC;border-radius:999px;background:#fff;color:#23262B;cursor:pointer}.ae-bc-seg button:hover{border-color:#23262B}.ae-bc-seg button[aria-pressed=true]{background:#23262B;border-color:#23262B;color:#fff}.ae-bc-seg button:focus-visible,.ae-bc-rt input:focus-visible{outline:3px solid #F47B20;outline-offset:2px}",
      ".ae-bc-rt{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px}.ae-bc-rt input{width:84px;font:inherit;font-size:18px;font-weight:600;padding:8px 10px;border:1px solid #C9C4BC;border-radius:8px}.ae-bc-rt em{font-style:normal;font-weight:600}.ae-bc-rt small{flex:1 1 100%;font-size:13px;color:#5C6067}",
      ".ae-bc-out{background:#23262B;color:#fff;border-radius:16px;padding:22px;display:grid;gap:16px}.ae-bc-m span,.ae-bc-cash>span{display:block;font-size:12.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:#F7A35C}",
      ".ae-bc-m b{display:block;font-family:Fraunces,Georgia,serif;font-size:clamp(40px,5vw,54px);line-height:1.05;font-weight:600;margin:4px 0}.ae-bc-m small{display:block;font-size:13.5px;color:#C9CDD3}.ae-bc-st{font-size:14px;color:#E4E6E9;background:#2F343B;border-radius:10px;padding:10px 12px}.ae-bc-st b{color:#fff}",
      ".ae-bc-cash b{display:block;font-family:Fraunces,Georgia,serif;font-size:32px;font-weight:600;margin:4px 0 8px}.ae-bc-cash ul{list-style:none;margin:0;padding:0;display:grid;gap:7px}.ae-bc-cash li{display:grid;grid-template-columns:minmax(0,1fr) 70px 82px;gap:10px;align-items:center;font-size:13.5px;color:#E4E6E9}",
      ".ae-bc-cash li i{display:block;height:8px;border-radius:4px;background:#3A4048;overflow:hidden}.ae-bc-cash li em{display:block;height:100%;background:#F47B20;border-radius:4px}.ae-bc-cash li b{font-family:'DM Sans',Arial,sans-serif;font-size:14px;margin:0;text-align:right}",
      ".ae-bc-cta:not(#ae-x){display:inline-block;justify-self:start;font-weight:600;font-size:16px;padding:12px 22px;border-radius:8px;background:#F47B20;color:#23262B;text-decoration:none}.ae-bc-cta:not(#ae-x):hover{background:#E06A10}",
      ".ae-buyc p.ae-bc-f:not(#ae-x){font-size:13px;color:#5C6067;margin:18px 0 0;max-width:900px;line-height:1.5}",
      "@media (max-width:900px){.ae-bc-g{grid-template-columns:minmax(0,1fr)}}@media (max-width:560px){.ae-buyc{padding:44px 16px}.ae-bc-ctl,.ae-bc-out{padding:18px 16px}.ae-bc-cash li{grid-template-columns:minmax(0,1fr) 40px 74px}}",
    ].join("\n");
    D.head.appendChild(s);
  }

  // ---------- Bank of England base rate ----------
  var ratesP = null;
  function rates() { if (!ratesP) ratesP = getJson("/ae-data/rates.json"); return ratesP; }
  function rateLine(r) {
    if (!r || !r.bank || !isFinite(r.bank.rate)) return "";
    var h = "Bank of England base rate: <b>" + pct(r.bank.rate) + "</b>" + (r.bank.since ? " since " + longDate(r.bank.since) : "") + ".";
    if (r.bank.next) h += " Next decision: " + longDate(r.bank.next) + ".";
    return h;
  }
  // The typical rates from one month, as small tiles under the base rate line.
  function rateTiles(r) {
    if (!r || !r.fix2 || !r.fix5) return "";
    var m = r.fix5.month, rows = [[r.fix2, "2-year fixed"], [r.fix3, "3-year fixed"], [r.fix5, "5-year fixed"],
      [r.fix2s, "2-year fixed, 5% deposit"], [r.svr, "Standard variable rate"]].filter(function (x) { return x[0] && x[0].month === m && isFinite(x[0].rate); });
    return '<div class="ae-rate-k">Typical mortgage rates, ' + monthYear(m + "-01") + '</div><ul class="ae-rate-g">' + rows.map(function (x) {
      return "<li><b>" + pct(x[0].rate) + "</b><span>" + x[1] + "</span></li>";
    }).join("") + "</ul>";
  }
  var CALCS = [["mg-r", ".cx-intro"], ["pm-r", ".au-note"]];
  function doRates() {
    CALCS.forEach(function (c) {
      var inp = D.getElementById(c[0]);
      if (!inp || inp.getAttribute("data-ae-rate")) return;
      inp.setAttribute("data-ae-rate", "1");
      rates().then(function (r) {
        var line = rateLine(r);
        if (!line) return;
        var box = inp.closest("section") || inp.closest("form") || inp.parentNode;
        var intro = box.querySelector(c[1]);
        var p = D.createElement("div");
        p.className = "ae-rate";
        var started = false;
        if (r.fix5 && String(inp.value).trim() === "5" && !inp.getAttribute("data-ae-touched")) {
          inp.value = String(+(+r.fix5.rate).toFixed(2));
          ["input", "change"].forEach(function (t) { inp.dispatchEvent(new Event(t, { bubbles: true })); });
          started = true;
        }
        var tiles = rateTiles(r);
        p.innerHTML = '<p class="ae-rate-b">' + line + "</p>" + tiles + "<small>" +
          (tiles ? "Averages across lenders. Fixed rates are for a 25% deposit unless shown; the standard variable rate is what most lenders charge once a fixed rate ends. " : "") +
          "Source: Bank of England, updated automatically." + (started ? " The calculator starts at the typical 5-year fixed rate; put in the rate you have been offered." : "") + "</small>";
        if (intro && intro.parentNode) intro.parentNode.insertBefore(p, intro.nextSibling);
        else box.insertBefore(p, box.firstChild);
      });
    });
    // News: the base rate today, on the news front page and weekly editions that talk about rates.
    if (/^\/news(\/\d{4}-\d{2}-\d{2})?$/.test(PATH) && !D.getElementById("ae-news-rate")) {
      var main = D.querySelector("main") || D.body, h1 = main.querySelector("h1");
      if (!h1 || !/interest rate|base rate|bank rate|bank of england|mortgage rate/i.test(main.textContent || "")) return;
      var box = D.createElement("div");
      box.id = "ae-news-rate";
      box.className = "ae-nr";
      box.hidden = true;
      main.setAttribute("data-ae-news", "1");
      // After the intro paragraph under the heading, so the heading and intro read together.
      var at = h1, n = h1.nextElementSibling, k = 0;
      while (n && k < 3 && n.tagName !== "P") { n = n.nextElementSibling; k++; }
      if (n && n.tagName === "P") at = n;
      at.parentNode.insertBefore(box, at.nextSibling);
      rates().then(function (r) {
        if (!r || !r.bank || !isFinite(r.bank.rate)) { box.remove(); return; }
        var tiles = [[pct(r.bank.rate), "Bank of England base rate", r.bank.since ? "Since " + longDate(r.bank.since) : ""]];
        if (r.fix2 && r.fix5) {
          var when = monthYear(r.fix5.month + "-01") + ", 75% loan to value";
          tiles.push([pct(r.fix2.rate), "Typical 2-year fixed mortgage", when]);
          tiles.push([pct(r.fix5.rate), "Typical 5-year fixed mortgage", when]);
        }
        box.innerHTML = '<div class="ae-nr-k">Rates today</div><div class="ae-nr-g">' + tiles.map(function (t) {
          return '<div class="ae-nr-t"><b>' + t[0] + "</b><span>" + t[1] + "</span>" + (t[2] ? "<small>" + t[2] + "</small>" : "") + "</div>";
        }).join("") + '</div><div class="ae-nr-f">' + (r.bank.next ? "Next Bank of England decision: " + longDate(r.bank.next) + ". " : "") +
          "Updated automatically from the Bank of England. Figures in older editions are as they were that week.</div>";
        box.hidden = false;
      });
    }
  }

  // ---------- Address finder (Ideal Postcodes) ----------
  function postcodeFor(inp) {
    if (inp.id === "iv-addr") return D.getElementById("iv-pc");
    var f = inp.form || inp.closest("form");
    return f ? f.querySelector('input[name="postcode"]') : null;
  }
  function fillAddress(inp, a) {
    var line = [a.line1, a.line2].filter(Boolean).join(", ");
    inp.value = line;
    inp.setAttribute("data-ae-uprn", a.uprn || "");
    ["input", "change"].forEach(function (t) { inp.dispatchEvent(new Event(t, { bubbles: true })); });
    var pc = postcodeFor(inp);
    if (pc && a.postcode && pc.value.replace(/\s/g, "").toUpperCase() !== a.postcode.replace(/\s/g, "")) {
      pc.value = a.postcode;
      ["input", "change"].forEach(function (t) { pc.dispatchEvent(new Event(t, { bubbles: true })); });
    }
  }
  function finder(inp) {
    if (inp.getAttribute("data-ae-ac")) return;
    inp.setAttribute("data-ae-ac", "1");
    var host = inp.parentNode;
    if (getComputedStyle(host).position === "static") host.classList.add("ae-acw");
    var list = D.createElement("ul");
    var lid = "ae-ac-" + Math.random().toString(36).slice(2, 8);
    list.id = lid; list.className = "ae-ac"; list.setAttribute("role", "listbox"); list.setAttribute("aria-label", "Address suggestions"); list.hidden = true;
    host.appendChild(list);
    // Read out how many addresses were found (screen readers); visually hidden.
    var say = D.createElement("span");
    say.setAttribute("role", "status"); say.setAttribute("aria-live", "polite");
    say.style.cssText = "position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0";
    host.appendChild(say);
    inp.setAttribute("role", "combobox");
    inp.setAttribute("aria-autocomplete", "list");
    inp.setAttribute("aria-controls", lid);
    inp.setAttribute("aria-expanded", "false");
    var hits = [], sel = -1, timer = 0, seq = 0, lastQ = "";
    function place() { list.style.top = (inp.offsetTop + inp.offsetHeight) + "px"; list.style.left = inp.offsetLeft + "px"; list.style.width = inp.offsetWidth + "px"; list.style.right = "auto"; }
    function close() { list.hidden = true; inp.setAttribute("aria-expanded", "false"); inp.removeAttribute("aria-activedescendant"); say.textContent = ""; sel = -1; }
    function draw() {
      // Only while the address box has focus: a late answer must not open the list over the next box or the send button.
      if (!hits.length || D.activeElement !== inp) { close(); return; }
      list.innerHTML = hits.map(function (h, i) { return '<li role="option" id="' + lid + "-" + i + '" aria-selected="' + (i === sel) + '" data-i="' + i + '">' + esc(h.s) + "</li>"; }).join("") +
        '<li class="ae-ac-note" aria-hidden="true">Not listed? Just type your address.</li>';
      place();
      var wasHidden = list.hidden;
      list.hidden = false;
      inp.setAttribute("aria-expanded", "true");
      if (wasHidden) say.textContent = hits.length === 1 ? "1 address found." : hits.length + " addresses found. Use the down arrow to choose one.";
      if (sel >= 0) inp.setAttribute("aria-activedescendant", lid + "-" + sel); else inp.removeAttribute("aria-activedescendant");
    }
    function look() {
      var q = inp.value.trim(), pcEl = postcodeFor(inp), pc = pcEl ? pcEl.value.trim() : "";
      if (q.length < 3 && pc.replace(/\s/g, "").length < 5) { hits = []; close(); return; }
      var key = q + "|" + pc;
      if (key === lastQ) { draw(); return; }
      lastQ = key;
      var my = ++seq;
      getJson("/ae-data/address/find?q=" + encodeURIComponent(q) + "&pc=" + encodeURIComponent(pc)).then(function (j) {
        if (my !== seq) return;
        hits = (j && j.hits) || []; sel = -1; draw();
      });
    }
    function pick(i) {
      var h = hits[i];
      if (!h) return;
      close();
      inp.setAttribute("data-ae-touched", "1");
      getJson("/ae-data/address/get?id=" + encodeURIComponent(h.id)).then(function (a) {
        if (a && a.line1) { fillAddress(inp, a); track("Address picked"); }
        else { inp.value = h.s.split(",").slice(0, -2).join(",").trim() || h.s; }
      });
    }
    inp.addEventListener("input", function (e) { if (!e.isTrusted) return; inp.removeAttribute("data-ae-uprn"); clearTimeout(timer); if (D.activeElement !== inp) return; timer = setTimeout(look, 220); });
    inp.addEventListener("focus", function () { if (!inp.value.trim()) { clearTimeout(timer); timer = setTimeout(look, 150); } });
    inp.addEventListener("keydown", function (e) {
      if (list.hidden) return;
      if (e.key === "ArrowDown") { sel = Math.min(sel + 1, hits.length - 1); draw(); e.preventDefault(); }
      else if (e.key === "ArrowUp") { sel = Math.max(sel - 1, 0); draw(); e.preventDefault(); }
      else if (e.key === "Enter" && sel >= 0) { pick(sel); e.preventDefault(); }
      else if (e.key === "Escape" || e.key === "Tab") { close(); }
    });
    inp.addEventListener("blur", function () { setTimeout(close, 180); });
    list.addEventListener("mousedown", function (e) { e.preventDefault(); });
    list.addEventListener("click", function (e) { var li = e.target.closest("li[data-i]"); if (li) pick(+li.getAttribute("data-i")); });
  }
  function doAddress() {
    var inputs = D.querySelectorAll('form input[name="address"], #iv-addr');
    for (var i = 0; i < inputs.length; i++) {
      var inp = inputs[i];
      if (inp.type === "hidden" || inp.getAttribute("data-ae-ac")) continue;
      finder(inp);
    }
  }

  // ---------- Energy rating of the visitor's own home (instant valuation) ----------
  function doHomeEpc() {
    var res = D.getElementById("iv-3");
    if (!res || res.hidden || !res.textContent.trim() || res.querySelector(".ae-home:not(.ae-ctax)") || res.getAttribute("data-ae-epc")) return;
    res.setAttribute("data-ae-epc", "1");
    var pc = (D.getElementById("iv-pc") || {}).value || "", addrEl = D.getElementById("iv-addr");
    var a = addrEl ? addrEl.value : "", u = addrEl ? addrEl.getAttribute("data-ae-uprn") || "" : "";
    if (!pc && !u) return;
    getJson("/ae-data/epc/home?pc=" + encodeURIComponent(pc) + "&a=" + encodeURIComponent(a) + "&u=" + encodeURIComponent(u)).then(function (e) {
      if (!e) return;
      css();
      var box = D.createElement("div");
      box.className = "ae-home";
      if (e.band) {
        var h = '<div class="ae-badge" style="background:' + BAND_COL[e.band] + ";color:" + BAND_INK[e.band] + '" aria-hidden="true">' + e.band + "</div><div>";
        h += "<h3>Your home's energy rating: " + e.band + "</h3>";
        h += "<p>" + (e.expired ? "Its certificate ran out in " + monthYear(e.until) + ", so you will need a new one before your home goes on the market." : "Certificate dated " + monthYear(e.date) + ", valid until " + monthYear(e.until) + ". You need a valid one before your home goes on the market.") + "</p>";
        if (e.potential && e.potential !== e.band) h += "<p>It could reach <b>" + e.potential + "</b> with the improvements on the certificate.</p>";
        if (e.area) h += "<p>Floor area: " + n0(e.area) + " m² (" + n0(e.area * 10.7639) + " sq ft).</p>";
        if (e.cert) h += '<p><a href="https://find-energy-certificate.service.gov.uk/energy-certificate/' + encodeURIComponent(e.cert) + '" target="_blank" rel="noopener">See the full certificate on GOV.UK</a></p>';
        box.innerHTML = h + "</div>";
        track("EPC shown");
      } else if (e.why === "notfound") {
        box.style.gridTemplateColumns = "minmax(0,1fr)";
        box.innerHTML = "<div><h3>Energy performance certificate</h3><p>We could not match a certificate to this address on the government register. If your home has one from the last ten years you can use it; if not, you will need one before your home goes on the market. <a href=\"https://www.gov.uk/find-energy-certificate\" target=\"_blank\" rel=\"noopener\">Look it up on GOV.UK</a>.</p></div>";
      } else return;
      var after = res.querySelector(".iv-facts") || res.querySelector(".iv-res");
      if (after) after.parentNode.insertBefore(box, after.nextSibling);
      else res.insertBefore(box, res.querySelector(".iv-small"));
    });
  }

  // ---------- Energy ratings on a street page ----------
  function doStreetEpc() {
    var m = /^\/house-prices\/([a-z0-9]+)\/([a-z0-9-]+)$/i.exec(PATH);
    if (!m || W.__aeStreetDone) return;
    var anchor = D.getElementById("selling");
    if (!anchor) return;
    W.__aeStreetDone = 1;
    var before = anchor.closest("details") || anchor;
    var sec = D.createElement("section");
    sec.className = "ae-d";
    sec.hidden = true;
    before.parentNode.insertBefore(sec, before);
    getJson("/ae-data/epc/street?d=" + m[1] + "&s=" + m[2]).then(function (e) {
      if (!e || !e.n || e.none) { sec.remove(); return; }
      css();
      var top = "A", most = 0, bands = ["A", "B", "C", "D", "E", "F", "G"], max = 1;
      bands.forEach(function (b) { if (e.counts[b] > most) { most = e.counts[b]; top = b; } max = Math.max(max, e.counts[b]); });
      var good = (e.counts.A || 0) + (e.counts.B || 0) + (e.counts.C || 0);
      var h = '<h2 id="energy">Energy ratings on ' + esc(e.name) + "</h2>";
      h += "<p>The newest energy performance certificate for " + e.n + " homes on " + esc(e.name) + ", from the government register" + (e.first && e.last ? " (certificates from " + e.first + (e.first !== e.last ? " to " + e.last : "") + ")" : "") + ".</p>";
      h += '<div class="ae-epc" role="img" aria-label="' + bands.map(function (b) { return b + ": " + e.counts[b]; }).join(", ") + '">';
      bands.forEach(function (b, i) {
        var w = 14 + Math.round(e.counts[b] / max * 86);
        h += '<div><span style="width:' + w + "%;background:" + BAND_COL[b] + ";color:" + BAND_INK[b] + (e.counts[b] ? "" : ";opacity:.35") + '">' + b + "</span><b>" + e.counts[b] + "</b></div>";
      });
      h += "</div>";
      h += "<p>The most common rating here is <b>" + top + "</b>, and " + good + " of the " + e.n + " homes are rated C or better. Every home needs a valid certificate, less than ten years old, before it goes on the market.</p>";
      h += '<p class="ae-src">Source: Energy Performance of Buildings Register (MHCLG), Open Government Licence. Counts only; we do not show addresses. <a href="https://www.gov.uk/find-energy-certificate" target="_blank" rel="noopener">Look up any home\'s certificate on GOV.UK</a>.</p>';
      glance("energy", "bolt", "Typical energy rating", '<span class="ae-gl-band" style="background:' + BAND_COL[top] + ";color:" + BAND_INK[top] + '">' + top + "</span>", good + " of " + e.n + " homes rated C or better", "energy");
      sec.innerHTML = h;
      aeShow(sec);
    });
  }

  // ---------- Area sections: broadband, crime, schools (town, neighbourhood and postcode report pages) ----------
  // Each section gets its own slot, one after the other: after the "Local area" fold on report pages, or after the
  // "Living in ..." text on town pages. Slots stay hidden until their data arrives, and are removed if there is none.
  // Only postcode-district reports (/house-prices/ws13) have area data; the town reports (/house-prices/lichfield)
  // link to the local facts pages instead, so they make no requests.
  W.__aeSlots = W.__aeSlots || {};
  function areaSlot(id) {
    var isReport = /^\/house-prices\/[a-z]{1,2}\d[a-z\d]?$/i.test(PATH), isPlace = /^\/estate-agents-[a-z0-9-]+$/i.test(PATH);
    if ((!isReport && !isPlace) || W.__aeSlots[id]) return null;
    // Report and neighbourhood pages that already carry their own section on this (the "Schools, crime and flood
    // risk" fold on Stoke pages) are left alone, so nothing shows twice.
    var own = D.getElementById(id);
    if (own && !own.closest(".ae-d")) { W.__aeSlots[id] = 1; return null; }
    var local = D.getElementById("local"), living = D.getElementById("living"), selling = D.getElementById("selling");
    if (!local && !living && !selling) return null;
    W.__aeSlots[id] = 1;
    var det = local ? local.closest("details") : null;
    var sellFold = !local && !living && selling ? selling.closest("details") || selling : null;
    if (sellFold && sellFold.tagName === "DETAILS") det = sellFold;
    var holder = D.createElement(det ? "details" : "section");
    // Copy the fold's look, not its one-off reveal-on-scroll classes (po2-*), which would leave the new row invisible.
    if (det) { holder.className = det.className.replace(/\bpo2-\S+/g, "").replace(/\s+/g, " ").trim(); holder.open = det.open; }
    holder.classList.add("ae-d");
    holder.hidden = true;
    var last = W.__aeSlotLast && W.__aeSlotLast.isConnected ? W.__aeSlotLast : null;
    if (last) last.parentNode.insertBefore(holder, last.nextSibling);
    else if (local) { var after = det || local; after.parentNode.insertBefore(holder, after.nextSibling); }
    else if (sellFold) sellFold.parentNode.insertBefore(holder, sellFold);
    else {
      var nxt = living.nextElementSibling;
      while (nxt && !/^H2$/.test(nxt.tagName)) nxt = nxt.nextElementSibling;
      if (nxt) nxt.parentNode.insertBefore(holder, nxt); else living.parentNode.appendChild(holder);
    }
    W.__aeSlotLast = holder;
    return holder;
  }
  function fillSlot(holder, id, title, body) {
    css();
    var head = holder.tagName === "DETAILS" ? '<summary><h2 id="' + id + '">' + title + "</h2></summary>" : '<h2 id="' + id + '">' + title + "</h2>";
    holder.innerHTML = head + body;
    holder.hidden = false;
  }
  function bars(rows, label) {
    return '<div class="ae-bars" role="img" aria-label="' + esc(label) + '">' + rows.map(function (x) {
      return '<div class="ae-bar"><span>' + esc(x[0]) + '</span><i><em style="width:' + x[1] + "%;background:" + x[2] + '"></em></i><b>' + esc(x[3]) + "</b></div>";
    }).join("") + "</div>";
  }

  function doBroadband() {
    var holder = areaSlot("broadband");
    if (!holder) return;
    getJson("/ae-data/broadband?p=" + encodeURIComponent(PATH)).then(function (b) {
      if (!b || b.none || b.pending || !b.homes) { holder.remove(); return; }
      var h = "<p>The fastest broadband each home can get, from Ofcom's figures for " + n0(b.homes) + " homes" + (b.postcodes ? " in " + b.postcodes + " postcodes" : "") + " where homes change hands most often. The typical home here can get <b>" + n0(b.med) + " Mbps</b>.</p>";
      h += bars([["Gigabit, 1,000 Mbps", b.gig, "#2f4558", b.gig + "%"], ["Ultrafast, 300 Mbps or more", b.ultra, "#5b7083", b.ultra + "%"], ["Superfast, 30 Mbps or more", b.sf, "#8a96a3", b.sf + "%"]],
        "Gigabit " + b.gig + "%, ultrafast " + b.ultra + "%, superfast " + b.sf + "% of homes");
      h += '<p class="ae-src" style="margin-top:4px">Share of homes that can get each speed.</p>';
      h += '<p class="ae-src">Source: Ofcom Connected Nations, predicted speeds. To check one address, use <a href="https://checker.ofcom.org.uk/" target="_blank" rel="noopener">Ofcom\'s broadband checker</a>.</p>';
      fillSlot(holder, "broadband", "Broadband in " + esc(b.name), h);
    });
  }

  function doCrime() {
    var holder = areaSlot("crime");
    if (!holder) return;
    getJson("/ae-data/crime?p=" + encodeURIComponent(PATH)).then(function (c) {
      if (!c || c.none || !c.n) { holder.remove(); return; }
      var max = 1;
      c.cats.forEach(function (x) { max = Math.max(max, x[1]); });
      var h = "<p>In " + monthYear(c.month + "-01") + ", the police recorded <b>" + n0(c.n) + " crimes</b> within a mile of the centre of " + esc(c.name) + ".";
      if (c.prev != null) h += " In " + monthYear(c.prevMonth + "-01") + " it was " + n0(c.prev) + ".";
      h += "</p>";
      h += bars(c.cats.map(function (x) { return [x[0], Math.max(2, Math.round(x[1] / max * 100)), "#2f4558", n0(x[1])]; }), "Most common crimes: " + c.cats.map(function (x) { return x[0] + " " + x[1]; }).join(", "));
      h += '<p class="ae-src" style="margin-top:4px">The most common types, for one month. A one-mile circle takes in shops and town centres, so busier places show more crime. These are counts, not a rate per person.</p>';
      h += '<p class="ae-src">Source: data.police.uk, Open Government Licence. Crime locations are approximate. See the <a href="https://www.police.uk/" target="_blank" rel="noopener">crime map on police.uk</a>.</p>';
      fillSlot(holder, "crime", "Crime in " + esc(c.name), h);
    });
  }

  var PHASE_NAME = { P: "Primary", S: "Secondary", A: "All-through", "16": "Sixth form", N: "Nursery" };
  // Exam results (part "results"): GCSEs for secondaries, SATs for primaries, with the school's place among state
  // schools in England. ry: { ks4: "2025/26", ks2: "2025/26" }.
  function resLine(x, ry, short) {
    if (!x || !on("results")) return "";
    ry = ry || {};
    var place = x.p != null ? ", higher than " + x.p + "% of state schools in England" : "";
    if (x.k === 4 && x.e5 != null) return "GCSEs" + (ry.ks4 ? " " + esc(ry.ks4) : "") + ": " + x.e5 + (short ? "% got grade 5+ in English and maths" : "% got grade 5 or above in English and maths") + place;
    if (x.k === 2 && x.ex != null) return "SATs" + (ry.ks2 ? " " + esc(ry.ks2) : "") + ": " + x.ex + "% met the expected standard in reading, writing and maths" + place;
    return "";
  }
  function resLvl(x) { return x.p == null ? "n" : x.p >= 60 ? "g" : x.p >= 25 ? "w" : "b"; }
  function schoolKind(s) {
    var k = s.t === "Independent" ? "Independent" : s.t === "Special" ? "Special school" : (PHASE_NAME[s.p] || "School");
    var extra = [];
    if (s.t && s.t !== "Independent" && s.t !== "Special") extra.push(s.t === "Council" ? "council-run" : s.t.toLowerCase());
    if (s.g) extra.push(s.g.toLowerCase() + " only");
    if (s.rel) extra.push(s.rel);
    return k + (extra.length ? " (" + extra.join(", ") + ")" : "");
  }
  // Ofsted: report cards (from November 2025) grade each area; older inspections gave one overall grade.
  var RC_ORDER = ["Exceptional", "Strong standard", "Expected standard", "Needs attention", "Urgent improvement"];
  var RC_SHORT = { "Exceptional": "Exceptional", "Strong standard": "Strong", "Expected standard": "Expected", "Needs attention": "Needs attention", "Urgent improvement": "Urgent improvement" };
  function monYr(iso) { var p = String(iso || "").split("-"); return p.length >= 2 ? MONTHS[+p[1] - 1].slice(0, 3) + " " + p[0] : ""; }
  function ugNote(uo) {
    if (/concern|not as strong/i.test(uo)) return "concerns at a later check";
    if (/improv/i.test(uo)) return "improving at a later check";
    return "confirmed at a later check";
  }
  function ofstedCell(s) {
    var o = s.o;
    if (!o) return s.t === "Independent" ? "" : "Not inspected yet";
    var txt = "", last = "";
    if (o.rc && (!o.od || o.rc >= o.od)) {
      var n = {};
      Object.keys(o.g || {}).forEach(function (k) { n[o.g[k]] = (n[o.g[k]] || 0) + 1; });
      txt = "Report card " + monYr(o.rc) + ": " + RC_ORDER.filter(function (g) { return n[g]; }).map(function (g) { return n[g] + " " + RC_SHORT[g]; }).join(", ");
      if (o.sg === "Not met") txt += "; safeguarding not met";
      last = o.rc;
    } else if (o.oe) {
      txt = o.oe + " (" + o.od.slice(0, 4) + ")"; last = o.od;
    } else if (o.od) {
      txt = "Inspected " + monYr(o.od) + (o.qe ? ": quality of education " + o.qe : ""); last = o.od;
    }
    if (o.ud && o.uo && o.ud > last) txt = txt ? txt + ", " + ugNote(o.uo) + " (" + o.ud.slice(0, 4) + ")" : "Checked " + monYr(o.ud) + ": " + o.uo.replace(/ - S5 Next$/, "");
    if (!txt) return s.t === "Independent" ? "" : "Not inspected yet";
    return o.l ? '<a href="' + esc(o.l) + '" target="_blank" rel="noopener">' + esc(txt) + "</a>" : esc(txt);
  }

  function doSchools() {
    var holder = areaSlot("schools");
    if (!holder) return;
    getJson("/ae-data/schools?p=" + encodeURIComponent(PATH)).then(function (r) {
      if (!r || r.none || !r.n) { holder.remove(); return; }
      var c = r.counts, parts = [];
      if (c.P) parts.push(c.P + " primary");
      if (c.S + c.A) parts.push((c.S + c.A) + " secondary");
      if (c.Independent) parts.push(c.Independent + " independent");
      if (c.Special) parts.push(c.Special + " special");
      var h = "<p>There are <b>" + r.n + " schools</b> in " + esc(r.name) + (parts.length ? ": " + parts.join(", ") : "") + ".</p>";
      function row(s) {
        return "<tr><td><a href=\"https://get-information-schools.service.gov.uk/Establishments/Establishment/Details/" + encodeURIComponent(s.u) + "\" target=\"_blank\" rel=\"noopener\">" + esc(s.n) + "</a>" + (resLine(s.x, r.ry) ? '<small class="ae-sch-x">' + dot(resLvl(s.x)) + resLine(s.x, r.ry, true) + "</small>" : "") + "</td><td>" + esc(schoolKind(s)) + "</td><td>" + esc(s.a || "") + "</td><td>" + (s.pu ? n0(s.pu) : "") + '</td><td class="ae-of">' + ofstedCell(s) + "</td></tr>";
      }
      var head = '<table class="ae-tb ae-sch rs-x"><thead><tr><th>School</th><th>Type</th><th>Ages</th><th>Pupils</th><th>Ofsted</th></tr></thead><tbody>';
      var first = r.schools.slice(0, 8), rest = r.schools.slice(8);
      h += head + first.map(row).join("") + "</tbody></table>";
      if (rest.length) h += '<details class="ae-more"><summary>Show ' + rest.length + " more</summary>" + head + rest.map(row).join("") + "</tbody></table></details>";
      if (r.n > r.schools.length) h += '<p class="ae-src">These are the ' + r.schools.length + ' largest. <a href="https://get-information-schools.service.gov.uk/" target="_blank" rel="noopener">Find every school on GOV.UK</a>.</p>';
      h += '<p class="ae-src">Ofsted: since November 2025 each inspection gives a report card with a grade for each area (Exceptional, Strong, Expected, Needs attention or Urgent improvement), shown here as how many areas got each grade. Older inspections gave one overall grade. Independent schools are inspected separately and are not shown. Living near a school does not guarantee a place: check admissions with the council.</p>';
      if (r.ry && on("results")) h += '<p class="ae-src">Exam results: GCSEs are the share of pupils getting grade 5 or above in both English and maths; SATs are the share of pupils meeting the expected standard in reading, writing and maths. Each school is compared with state schools in England for the same year. Small schools can move a lot from year to year.</p>';
      h += '<p class="ae-src">Sources: Department for Education, Get Information about Schools' + (r.ry && on("results") ? " and school performance tables" : "") + '; Ofsted school inspection results. Open Government Licence. Updated monthly.</p>';
      fillSlot(holder, "schools", "Schools in " + esc(r.name), h);
    });
  }

  // ---------- Air quality on area pages (yearly fine particles, PM2.5) ----------
  function doAir() {
    var holder = areaSlot("air-quality");
    if (!holder) return;
    getJson("/ae-data/air?p=" + encodeURIComponent(PATH)).then(function (a) {
      if (!a || a.none || !(a.v > 0)) { holder.remove(); return; }
      var d = a.v - a.england, cmp = Math.abs(d) < 0.25 ? "about the same as" : d < 0 ? "lower than" : "higher than";
      var top = Math.max(a.v, a.england, a.who) * 1.15;
      function pc(x) { return Math.round(x / top * 100); }
      var h = "<p>Fine-particle pollution (PM2.5), the kind most linked to health, averaged <b>" + a.v.toFixed(1) + " µg/m³</b> across " + esc(a.council) + " in " + esc(a.year) + ", " + cmp + " England as a whole (" + a.england.toFixed(1) + "). The World Health Organization's guideline is " + a.who + ".</p>";
      h += bars([[a.council, pc(a.v), "#2f4558", a.v.toFixed(1)], ["England", pc(a.england), "#8a96a3", a.england.toFixed(1)], ["WHO guideline", pc(a.who), "#c9d1d9", String(a.who)]], "Yearly average fine-particle pollution, micrograms per cubic metre");
      h += '<p class="ae-src">Yearly average for the whole council area, so busy roads will be higher and parks lower. Source: DEFRA modelled background PM2.5, published by the Office for Health Improvement and Disparities (Fingertips). Open Government Licence.</p>';
      fillSlot(holder, "air-quality", "Air quality in " + esc(a.name), h);
    });
  }

  // ---------- Broadband and mobile signal on area pages (Ofcom Connected Nations, whole council area) ----------
  function pcs(v) { return v >= 99.5 && v < 100 ? "over 99%" : Math.round(v) + "%"; }
  function pcb(v) { return v >= 99.5 && v < 100 ? "99%+" : Math.round(v) + "%"; }
  function doConnect() {
    var holder = areaSlot("broadband-and-mobile");
    if (!holder) return;
    getJson("/ae-data/connect?p=" + encodeURIComponent(PATH)).then(function (c) {
      if (!c || c.none || !c.v) { holder.remove(); return; }
      var v = c.v, e = c.england, when = c.date ? monthYear(c.date + "-01") : "";
      var h = "<p>Across " + esc(c.council) + ", <b>" + pcs(v.ff) + " of homes can get full fibre</b> and " + pcs(v.gig) + " can get gigabit-capable broadband, against " + pcs(e.ff) + " and " + pcs(e.gig) + " across England. "
        + (v.sf >= 99.5 ? "Almost every home" : pcs(v.sf) + " of homes") + " can get superfast broadband of 30 Mbps or more.</p>";
      h += bars([["Full fibre", v.ff, "#1e2328", pcb(v.ff)], ["Gigabit-capable", v.gig, "#2f4558", pcb(v.gig)], ["100 Mbps or more", v.u100, "#5b7083", pcb(v.u100)], ["Superfast, 30 Mbps or more", v.sf, "#8a96a3", pcb(v.sf)]],
        "Homes that can get each: full fibre " + pcs(v.ff) + ", gigabit " + pcs(v.gig) + ", 100 Mbps " + pcs(v.u100) + ", superfast " + pcs(v.sf));
      h += '<p class="ae-src" style="margin-top:4px">Share of homes that can get each. England: full fibre ' + pcs(e.ff) + ", gigabit " + pcs(e.gig) + ", 100 Mbps " + pcs(e.u100) + ", superfast " + pcs(e.sf) + ".</p>";
      h += "<p><b>Mobile signal:</b> " + pcs(v.g4all) + " of homes and businesses get 4G indoors from all four networks (England " + pcs(e.g4all) + "), and " + pcs(v.g4any) + " get it from at least one. At least one network offers 5G outdoors at " + pcs(v.g5any) + " of them.</p>";
      h += bars([["4G indoors, all four networks", v.g4all, "#2f4558", pcb(v.g4all)], ["4G indoors, at least one network", v.g4any, "#5b7083", pcb(v.g4any)], ["5G outdoors, at least one network", v.g5any, "#8a96a3", pcb(v.g5any)]],
        "Mobile signal: 4G indoors from all four networks " + pcs(v.g4all) + ", from at least one " + pcs(v.g4any) + ", 5G outdoors " + pcs(v.g5any));
      h += '<p class="ae-src">Figures are for the whole council area' + (when ? ", at " + esc(when) : "") + ', so a single street can be better or worse. To check one address, use <a href="https://checker.ofcom.org.uk/" target="_blank" rel="noopener">Ofcom\'s broadband and mobile checker</a>. Source: Ofcom Connected Nations, Open Government Licence. See <a href="/local-data/broadband-and-mobile">every council area we cover</a>.</p>';
      fillSlot(holder, "broadband-and-mobile", "Broadband and mobile signal in " + esc(c.name), h);
      if (on("bbpc")) bbChecker(holder, "Check broadband for your postcode");
    });
  }

  // ---------- Lender mortgage rates table (Mortgage Compare's free embed, CC BY 4.0) ----------
  // Thanby's choice (21 Dec 2026): their table under the mortgage calculator on /calculators. It draws in its own
  // shadow root, sets no cookies (per Mortgage Compare) and carries its own representative example and warning;
  // their credit line must stay visible. The calculator's own card is too narrow on phones, so it sits just after it.
  function doMortgageTable() {
    if (PATH !== "/calculators" || D.getElementById("ae-mct")) return;
    var inp = D.getElementById("mg-r"), sec = inp && inp.closest("section");
    if (!sec || !sec.parentNode) return;
    var w = D.createElement("div");
    w.id = "ae-mct";
    w.className = "ae-mct";
    w.innerHTML = '<div data-mc-rates="residential,buy-to-let" data-purpose="first-time-buyer" data-term="5-year-fixed" data-ltv="75" data-rows="5" data-theme="light"></div>' +
      '<p class="ae-mct-c">Rates data: <a href="https://mortgage-compare.uk/best-mortgage-rates" target="_blank" rel="sponsored noopener">Mortgage Compare</a></p>';
    sec.parentNode.insertBefore(w, sec.nextSibling);
    var s = D.createElement("script");
    s.src = "https://mortgage-compare.uk/embed/rates.js";
    s.async = true;
    D.head.appendChild(s);
  }

  // ---------- Electric car charging (Open Charge Map) ----------
  function doEv() {
    var holder = areaSlot("ev-charging");
    if (!holder) return;
    getJson("/ae-data/ev?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none || !(v.sites > 0) || !v.near || !v.near.length) { holder.remove(); return; }
      var h = "<p>There " + (v.sites === 1 ? "is <b>1 public charging place</b>" : "are <b>" + n0(v.sites) + " public charging places</b>") +
        " within " + v.r + " miles of the middle of " + esc(v.name) + ", with " + n0(v.points) + " charge point" + (v.points === 1 ? "" : "s") + " between them" +
        (v.rapid ? ". " + (v.rapid === 1 ? "One has" : n0(v.rapid) + " have") + " rapid chargers (50 kW or more)." : ".") + "</p>";
      h += "<p>The nearest:</p>" + '<ul class="ae-st" aria-label="Nearest public charging places">' + v.near.map(function (s) {
        return "<li><span>" + esc(s.n) + (s.kw ? ' <small class="ae-kw">up to ' + s.kw + " kW</small>" : "") + "</span><b>" + (s.mi < 0.1 ? "under 0.1" : s.mi.toFixed(1)) + " miles</b></li>";
      }).join("") + "</ul>";
      var others = (v.src || []).filter(function (p) { return p.n && !/open charge map/i.test(p.n); });
      h += '<p class="ae-src">Distances are in a straight line from the middle of the area. Chargers can be out of use, so check the operator\'s app before you set off. Source: <a href="https://openchargemap.org/" target="_blank" rel="noopener">Open Charge Map</a> and its contributors (CC BY 4.0)' +
        (others.length ? ", with data from " + others.map(function (p) {
          // https only; the old National Chargepoint Registry site has closed, so it keeps its credit without a link.
          var u = p.u && !/chargepoints\.dft\.gov\.uk/i.test(p.u) ? String(p.u).replace(/^http:\/\//i, "https://") : "";
          return (u ? '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(p.n) + "</a>" : esc(p.n)) + (p.l ? " (" + esc(p.l) + ")" : ""); }).join("; ") : "") + ".</p>";
      fillSlot(holder, "ev-charging", "Electric car charging near " + esc(v.name), h);
    });
  }

  // ---------- GP practices and NHS dental practices (NHS Organisation Data Service) ----------
  function practiceList(list, label) {
    return '<ul class="ae-st" aria-label="' + esc(label) + '">' + list.map(function (s) {
      return "<li><span>" + esc(s.n) + ' <small class="ae-kw">' + esc(s.pc) + "</small></span><b>" + (s.mi < 0.1 ? "under 0.1" : s.mi.toFixed(1)) + " miles</b></li>";
    }).join("") + "</ul>";
  }
  function doNhs() {
    var holder = areaSlot("gps-and-dentists");
    if (!holder) return;
    getJson("/ae-data/nhs?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none || !v.gp || !v.dent) { holder.remove(); return; }
      function count(n, one, many) { return n === 0 ? "no " + many : n === 1 ? "1 " + one : n0(n) + " " + many; }
      var h = "<p>There " + (v.gp.n === 1 ? "is" : "are") + " <b>" + count(v.gp.n, "GP practice", "GP practices") + "</b> and <b>" +
        count(v.dent.n, "NHS dental practice", "NHS dental practices") + "</b> within " + v.r + " miles of the middle of " + esc(v.name) + ".</p>";
      h += '<div class="ae-nhs">';
      if (v.gp.near.length) h += '<div><p class="ae-nhs-h">Nearest GP practices</p>' + practiceList(v.gp.near, "Nearest GP practices") + "</div>";
      if (v.dent.near.length) h += '<div><p class="ae-nhs-h">Nearest NHS dentists</p>' + practiceList(v.dent.near, "Nearest NHS dental practices") + "</div>";
      h += "</div>";
      h += '<p>Whether a practice is taking on new patients can change week to week. To check, search the NHS website: <a href="https://www.nhs.uk/service-search/find-a-gp" target="_blank" rel="noopener">find a GP</a> or <a href="https://www.nhs.uk/service-search/find-a-dentist" target="_blank" rel="noopener">find a dentist</a>.</p>';
      h += '<p class="ae-src">Distances are in a straight line from the middle of the area. Source: NHS Organisation Data Service (GP practices, and dental practices with an NHS contract), Open Government Licence. See <a href="/local-data/gps-and-dentists">GPs and dentists in every town we cover</a>.</p>';
      fillSlot(holder, "gps-and-dentists", "GPs and dentists near " + esc(v.name), h);
    });
  }

  // ---------- Nurseries and pre-schools (Ofsted) ----------
  function ccGrade(g) {
    if (!g) return "Not inspected yet";
    if (g.t === "o") return g.o + (g.d ? " (" + g.d.slice(0, 4) + ")" : "");
    return "Report card" + (g.d ? " " + monYr(g.d) : "") + ": " + g.c.join(", ");
  }
  function doChildcare() {
    var holder = areaSlot("childcare");
    if (!holder) return;
    getJson("/ae-data/childcare?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none || !v.near || !v.near.length) { holder.remove(); return; }
      function count(n, one, many) { return n === 0 ? "no " + many : n === 1 ? "1 " + one : n0(n) + " " + many; }
      var h = "<p>There " + (v.n === 1 ? "is" : "are") + " <b>" + count(v.nN, "nursery", "nurseries") + "</b> and <b>" +
        count(v.nP, "pre-school", "pre-schools") + "</b> registered with Ofsted within " + v.r + " miles of the middle of " + esc(v.name) + ".</p>";
      function row(x) {
        var g = esc(ccGrade(x.g));
        if (x.u) g = '<a href="https://reports.ofsted.gov.uk/provider/16/' + encodeURIComponent(x.u) + '" target="_blank" rel="noopener">' + g + "</a>";
        return "<tr><td>" + esc(x.n) + "</td><td>" + (x.k === "P" ? "Pre-school" : "Nursery") + "</td><td>" + miText(x.mi) + '</td><td class="ae-of">' + g + "</td></tr>";
      }
      var head = '<table class="ae-tb rs-x"><thead><tr><th>Name</th><th>Type</th><th>Distance</th><th>Ofsted</th></tr></thead><tbody>';
      var first = v.near.slice(0, 5), rest = v.near.slice(5);
      h += head + first.map(row).join("") + "</tbody></table>";
      if (rest.length) h += '<details class="ae-more"><summary>Show ' + rest.length + " more</summary>" + head + rest.map(row).join("") + "</tbody></table></details>";
      h += '<p class="ae-src">Nurseries give full day care; pre-schools run shorter sessions. Since November 2025 Ofsted gives a report card with a grade for each area, shown here as how many areas got each grade; older inspections gave one overall grade. Childminders work from their own homes, so they are not listed here: <a href="https://reports.ofsted.gov.uk/" target="_blank" rel="noopener">search Ofsted for childminders near you</a>.</p>';
      h += '<p class="ae-src">Distances are in a straight line from the middle of the area. Source: Ofsted, childcare providers and inspections' + (v.asAt ? " (as at " + esc(v.asAt) + ")" : "") + ", Open Government Licence. Updated twice a year.</p>";
      fillSlot(holder, "childcare", "Nurseries and pre-schools near " + esc(v.name), h);
    });
  }

  // ---------- Supermarkets, parks, pharmacies and pubs (OpenStreetMap) ----------
  var PL = [["s", "supermarket", "supermarkets", "Supermarkets"], ["p", "park", "parks", "Parks"], ["ph", "pharmacy", "pharmacies", "Pharmacies"], ["pub", "pub", "pubs", "Pubs"]];
  var OSM_SRC = 'Source: <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">&copy; OpenStreetMap contributors</a>, Open Database Licence.';
  function miText(mi) { return (mi < 0.1 ? "under 0.1" : mi.toFixed(1)) + (mi === 1 ? " mile" : " miles"); }
  function placeList(list, label) {
    return '<ul class="ae-st" aria-label="' + esc(label) + '">' + list.map(function (s) {
      return "<li><span>" + esc(s.n) + "</span><b>" + miText(s.mi) + "</b></li>";
    }).join("") + "</ul>";
  }
  function doPlaces() {
    var holder = areaSlot("shops-and-parks");
    if (!holder) return;
    getJson("/ae-data/places?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none) { holder.remove(); return; }
      var parts = PL.filter(function (k) { return v[k[0]]; }).map(function (k) {
        var n = v[k[0]].n; return (n === 0 ? "no " + k[2] : n === 1 ? "1 " + k[1] : n0(n) + " " + k[2]);
      });
      var h = "<p>Within a mile of the middle of " + esc(v.name) + " there are <b>" + parts.slice(0, -1).join("</b>, <b>") + "</b> and <b>" + parts[parts.length - 1] + "</b>.</p>";
      h += '<div class="ae-nhs">' + PL.map(function (k) {
        var x = v[k[0]];
        return x && x.near.length ? '<div><p class="ae-nhs-h">Nearest ' + k[2] + "</p>" + placeList(x.near, "Nearest " + k[2]) + "</div>" : "";
      }).join("") + "</div>";
      if (on("ae") && v.ae && v.ae.length) h += '<p style="margin-top:16px"><b>Nearest A&amp;E:</b> ' + v.ae.map(function (x) { return esc(x.n) + " (" + miText(x.mi) + ")"; }).join(", then ") + ".</p>";
      h += '<p class="ae-src">Distances are in a straight line from the middle of the area, to the middle of each park. ' + OSM_SRC + "</p>";
      fillSlot(holder, "shops-and-parks", "Shops, parks and pubs near " + esc(v.name), h);
    });
  }
  function doStreetPlaces() {
    var t = streetSection("__aePlacesDone");
    if (!t) return;
    getJson("/ae-data/places/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || v.pending || !v.near) { t.sec.remove(); return; }
      css();
      var nr = v.near, rows = [];
      var label = { s: "Supermarket", p: "Park", ph: "Pharmacy", pub: "Pub", gp: "GP practice", ae: "A&E" };
      ["s", "gp", "ph", "p", "pub", "ae"].forEach(function (k) { if (nr[k] && (k !== "ae" || on("ae"))) rows.push({ k: label[k], n: nr[k].n, mi: nr[k].mi }); });
      var h = '<h2 id="nearby">Shops, parks and a GP near ' + esc(v.name) + "</h2>";
      h += "<p>The nearest of each to the middle of " + esc(v.name) + ":</p>";
      h += '<ul class="ae-st" aria-label="Nearest places">' + rows.map(function (r) {
        // A place with no name on the map is shown by its type alone.
        var same = String(r.n).toLowerCase() === r.k.toLowerCase();
        return "<li><span>" + esc(r.n) + (same ? "" : ' <small class="ae-kw">' + esc(r.k) + "</small>") + "</span><b>" + miText(r.mi) + "</b></li>";
      }).join("") + "</ul>";
      h += '<p class="ae-src">Distances are in a straight line, so the walk is a little longer. ' + OSM_SRC + " GP practices: NHS Organisation Data Service, Open Government Licence.</p>";
      if (nr.s) glance("nearby", "cart", "Nearest supermarket", miText(nr.s.mi), esc(nr.s.n), "nearby");
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // NaPTAN stop names end in a short indicator, e.g. "Witley Drive (opp)": spell the common ones out.
  var BUS_IND = { adj: "beside", opp: "opposite", "o/s": "outside", nr: "near", "o.s.": "outside", "o/s.": "outside" };
  function busName(n) {
    return String(n).replace(/\(([^)]+)\)$/, function (all, k) { var w = BUS_IND[k.toLowerCase().trim()]; return w ? "(" + w + ")" : all; });
  }

  // ---------- Food hygiene ratings (Food Standards Agency; counts per postcode district, no business names) ----------
  var FHRS = ["urgent improvement necessary", "major improvement necessary", "improvement necessary", "generally satisfactory", "good", "very good"];
  function doFood() {
    var holder = areaSlot("food-hygiene");
    if (!holder) return;
    getJson("/ae-data/food?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none || !v.n) { holder.remove(); return; }
      var r = v.r, n = v.n, max = Math.max.apply(null, r) || 1, low = r[0] + r[1] + r[2];
      var p5 = Math.round(r[5] / n * 100), p45 = Math.round((r[4] + r[5]) / n * 100);
      var ds = v.ds || [], where = ds.length > 1 && ds.length <= 6 ? "the " + esc(ds.slice(0, -1).join(", ") + " and " + ds[ds.length - 1]) + " postcode areas around " + esc(v.name) : esc(v.name);
      var h = "<p>Of the <b>" + n0(n) + " cafes, restaurants, takeaways and pubs</b> in " + where + " with a food hygiene rating, <b>" + p5 + "%</b> are rated 5 (very good) and " + p45 + "% are rated 4 or 5." +
        (low ? " " + n0(low) + (low === 1 ? " is" : " are") + " rated 2 or below, which means improvement is needed." : "") + "</p>";
      h += bars([5, 4, 3, 2, 1, 0].map(function (k) {
        return [k + ": " + FHRS[k], r[k] ? Math.max(2, Math.round(r[k] / max * 100)) : 0, "#2f4558", n0(r[k])];
      }), "Food hygiene ratings: " + [5, 4, 3, 2, 1, 0].map(function (k) { return "rated " + k + ", " + r[k]; }).join("; "));
      h += '<p class="ae-src">Ratings given by council food safety officers, for places in ' + (ds.length === 1 ? "the " + esc(ds[0]) + " postcode area" : esc(v.name) + '\'s postcode areas') + '. To check any business, search the <a href="https://ratings.food.gov.uk/" target="_blank" rel="noopener">Food Standards Agency\'s ratings</a>. Source: Food Standards Agency, Open Government Licence.</p>';
      fillSlot(holder, "food-hygiene", "Food hygiene ratings in " + esc(v.name), h);
    });
  }

  // ---------- New homes planned nearby (councils' brownfield land registers, planning.data.gov.uk) ----------
  function homesText(lo, hi) { return (lo === hi ? n0(hi) : n0(lo) + " to " + n0(hi)) + (hi === 1 ? " home" : " homes"); }
  var BF_SRC = "Brownfield land is land that has been built on before, such as old factories, yards and car parks. Being on a register doesn't mean homes will be built, and the numbers are the council's own estimates. Source: councils' brownfield land registers, via planning.data.gov.uk, Open Government Licence.";
  function doBrownfield() {
    var holder = areaSlot("new-homes");
    if (!holder) return;
    getJson("/ae-data/brownfield?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none || v.pending || !v.n) { holder.remove(); return; }
      var h = "<p>Within 3 km (about 2 miles) of the middle of " + esc(v.name) + ", councils list <b>" + (v.more ? "at least " : "") + v.n + (v.n === 1 ? " brownfield site" : " brownfield sites") +
        "</b> as suitable for new homes, with room for <b>" + homesText(v.lo, v.hi) + "</b> in all." +
        (v.ok ? " " + (v.ok === v.n ? (v.n === 1 ? "It already has" : "All of them already have") : v.ok + " of them already " + (v.ok === 1 ? "has" : "have")) + " planning permission." : "") + "</p>";
      if (v.top && v.top.length) {
        h += "<p>The biggest sites:</p>" + '<ul class="ae-st" aria-label="Biggest brownfield sites">' + v.top.map(function (x) {
          return "<li><span>" + esc(x.n) + ' <small class="ae-kw">' + miText(x.mi) + (x.ok ? ", planning permission" : "") + "</small></span><b>" + homesText(x.lo, x.hi) + "</b></li>";
        }).join("") + "</ul>";
      }
      h += '<p class="ae-src">' + BF_SRC + "</p>";
      fillSlot(holder, "new-homes", "New homes planned near " + esc(v.name), h);
    });
  }
  function doStreetBrownfield() {
    var t = streetSection("__aeBfDone");
    if (!t) return;
    getJson("/ae-data/brownfield/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || v.pending || !v.n) { t.sec.remove(); return; }
      css();
      var h = '<h2 id="new-homes">New homes planned near ' + esc(v.name) + "</h2>";
      h += "<p>Within 1 km (about 0.6 miles) of " + esc(v.name) + ", councils list <b>" + v.n + (v.n === 1 ? " brownfield site" : " brownfield sites") + "</b> as suitable for new homes, with room for <b>" + homesText(v.lo, v.hi) + "</b> in all." +
        (v.ok ? " " + (v.ok === v.n ? (v.n === 1 ? "It already has" : "All of them already have") : v.ok + " of them already " + (v.ok === 1 ? "has" : "have")) + " planning permission." : "") +
        (v.near != null ? " The nearest is " + miText(v.near) + " away." : "") + "</p>";
      h += '<p class="ae-src">' + BF_SRC + "</p>";
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Green belt, National Landscapes and National Parks (planning.data.gov.uk) ----------
  var CS_SRC = "Source: Planning Data (Ministry of Housing, Communities and Local Government), with green belt from councils and National Landscapes and National Parks from Natural England, Open Government Licence.";
  function landList(list, label) {
    return '<ul class="ae-st" aria-label="' + esc(label) + '">' + list.map(function (x) {
      return "<li><span>" + esc(x.n) + "</span><b>within " + x.mi + " miles</b></li>";
    }).join("") + "</ul>";
  }
  function doCountryside() {
    var holder = areaSlot("green-belt");
    if (!holder) return;
    getJson("/ae-data/countryside?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none || v.pending || !v.of) { holder.remove(); return; }
      var f = v.gb / v.of, word = !v.gb ? "none" : f <= 0.3 ? "some" : f <= 0.7 ? "about half" : f < 1 ? "most" : "all";
      var h;
      if (v.gb) {
        h = "<p>Green belt covers <b>" + word + "</b> of the land 1 to 2 miles from the middle of " + esc(v.name) + ": " + v.gb + " of the " + v.of +
          " spots we checked, in eight directions, are green belt. Green belt stops towns spreading into the countryside, so new estates on it are rare and the open land around is likely to stay open.</p>";
        var per = v.per || [];
        if (per.length === 2) h += bars([["1 mile out", Math.max(2, Math.round(per[0] / 8 * 100)), "#2f4558", per[0] + " of 8"], ["2 miles out", Math.max(2, Math.round(per[1] / 8 * 100)), "#5b7083", per[1] + " of 8"]],
          "Green belt: " + per[0] + " of 8 directions 1 mile out, " + per[1] + " of 8 directions 2 miles out");
      } else {
        h = "<p>None of the land 1 to 2 miles from the middle of " + esc(v.name) + " is green belt (we checked " + v.of + " spots, in eight directions).</p>";
      }
      if (v.land && v.land.length) h += "<p style=\"margin-top:16px\">Protected landscapes nearby, measured from the middle of " + esc(v.name) + ":</p>" + landList(v.land, "National Landscapes and National Parks nearby");
      else h += "<p>There is no National Landscape or National Park within 20 miles.</p>";
      h += '<p class="ae-src">National Landscapes were called Areas of Outstanding Natural Beauty until 2023. Distances are rounded up to 2, 5, 10 or 20 miles. ' + CS_SRC + "</p>";
      fillSlot(holder, "green-belt", "Green belt and countryside around " + esc(v.name), h);
    });
  }
  function doStreetCountryside() {
    var t = streetSection("__aeCsDone");
    if (!t) return;
    getJson("/ae-data/countryside/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || v.pending || !v.pcs) { t.sec.remove(); return; }
      css();
      var nm = esc(v.name), one = v.pcs === 1;
      var h = '<h2 id="green-belt">Green belt and protected countryside on ' + nm + "</h2>";
      if (!v.gb) h += "<p>" + (one ? nm + " is not" : "None of " + nm + "'s " + v.pcs + " postcodes are") + " in the green belt.</p>";
      else h += "<p>" + (v.gb === v.pcs ? (one ? nm + " is" : "All " + v.pcs + " of " + nm + "'s postcodes are") : "<b>" + v.gb + " of " + nm + "'s " + v.pcs + " postcodes</b> are") +
        " in the <b>green belt</b>. " +
        "New buildings there are allowed only in special cases, and extensions must stay modest next to the original house, so a big extension or a new home in the garden is harder to get permission for.</p>";
      (v.inside || []).forEach(function (x) {
        h += "<p>" + (x.c >= v.pcs ? nm + " is" : "Part of " + nm + " is") + " inside <b>" + esc(x.n) + "</b>. Planning decisions there must protect the landscape, and some extensions and changes that need no planning permission elsewhere do need it here.</p>";
      });
      if (v.near && v.near.length) h += "<p><b>" + v.near.map(esc).join("</b> and <b>") + "</b> " + (v.near.length > 1 ? "are" : "is") + " within " + v.mi + " miles, for walks and days out.</p>";
      else if (!(v.inside || []).length) h += "<p>There is no National Landscape or National Park within " + v.mi + " miles.</p>";
      h += '<p class="ae-src">Checked at ' + (one ? "the street's postcode" : "up to six of the street's postcodes") + ". A home near a boundary can sit just inside or outside it, so check with the council before you plan any work. National Landscapes were called Areas of Outstanding Natural Beauty until 2023. " + CS_SRC + "</p>";
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Price per square foot near a street (our data supplier: nearest sales with energy certificate floor areas) ----------
  function doStreetSqf() {
    var t = streetSection("__aeSqfDone");
    if (!t) return;
    getJson("/ae-data/sqf/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || v.pending || !v.avg) { t.sec.remove(); return; }
      css();
      var nm = esc(v.name), gbp = function (x) { return "£" + n0(x); };
      var tiles = [[gbp(v.avg), "average price per sq ft"]];
      if (v.lo && v.hi) tiles.push([gbp(v.lo) + "<small> to </small>" + gbp(v.hi), "what 7 in 10 homes sold for, per sq ft"]);
      if (v.house) tiles.push([gbp(v.house.avg), "average for houses (" + v.house.n + " sales)"]);
      if (v.flat) tiles.push([gbp(v.flat.avg), "average for flats (" + v.flat.n + " sales)"]);
      if (tiles.length < 4 && v.area) tiles.push([n0(v.area) + "<small> sq ft</small>", "typical size of the homes sold"]);
      var h = '<h2 id="price-per-sq-ft">Price per square foot near ' + nm + "</h2>";
      h += "<p>Homes sold near " + nm + " went for an average of <b>" + gbp(v.avg) + " per square foot</b>, from the " + v.n + " nearest sales" +
        (v.from && v.to ? " between " + monthYear(v.from + "-01") + " and " + monthYear(v.to + "-01") : "") + (v.mi ? ", all within " + (v.mi < 0.1 ? "0.1" : v.mi.toFixed(2).replace(/0$/, "")) + " miles" : "") + ".</p>";
      h += '<div class="ae-tiles">' + tiles.slice(0, 4).map(function (x) { return '<div class="ae-tile"><b>' + x[0] + "</b><span>" + esc(x[1]) + "</span></div>"; }).join("") + "</div>";
      h += "<p>As a rough guide, " + (v.house ? "a 1,000 sq ft house at the average rate for houses here" : "1,000 sq ft at the average rate") + " is about <b>" + gbp((v.house ? v.house.avg : v.avg) * 1000) + "</b>. Condition, layout, parking and the garden can move a home's price well away from the average, so ask us to value yours.</p>";
      h += '<p class="ae-src">Floor areas come from the homes\' energy performance certificates and prices from HM Land Registry.</p>';
      glance("sqf", "pound", "Price per sq ft", gbp(v.avg), "from the " + v.n + " nearest sales", "price-per-sq-ft");
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Freehold or leasehold: tenure of the street's recent sales (HM Land Registry) ----------
  function doStreetTenure() {
    var t = streetSection("__aeTenDone");
    if (!t) return;
    getJson("/ae-data/tenure/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || !v.n) { t.sec.remove(); return; }
      css();
      var nm = esc(v.name), fr = v.n - v.l, since = v.from ? " since " + v.from : "";
      var homes = function (n) { return n + (n === 1 ? " home" : " homes"); };
      var h = '<h2 id="tenure">Freehold or leasehold on ' + nm + "</h2>";
      if (!v.l) h += "<p>Every one of the " + homes(v.n) + " sold on " + nm + since + " was <b>freehold</b>: the buyer owns the building and the land it stands on, with no lease.</p>";
      else if (!fr) h += "<p>All " + homes(v.n) + " sold on " + nm + since + " were <b>leasehold</b>.</p>";
      else h += "<p>Of the " + homes(v.n) + " sold on " + nm + since + ", <b>" + fr + " " + (fr === 1 ? "was" : "were") + " freehold</b> and <b>" + v.l + " leasehold</b>.</p>";
      var max = Math.max(v.houses, v.flats, 1), rows = [];
      if (v.houses) { rows.push(["Houses, freehold", Math.round((v.houses - v.housesL) / max * 100), "#2f4558", String(v.houses - v.housesL)]); if (v.housesL) rows.push(["Houses, leasehold", Math.max(2, Math.round(v.housesL / max * 100)), "#5b7083", String(v.housesL)]); }
      if (v.flats) { if (v.flats - v.flatsL) rows.push(["Flats, freehold", Math.max(2, Math.round((v.flats - v.flatsL) / max * 100)), "#2f4558", String(v.flats - v.flatsL)]); rows.push(["Flats, leasehold", Math.max(2, Math.round(v.flatsL / max * 100)), "#5b7083", String(v.flatsL)]); }
      if (v.l && rows.length > 1) h += bars(rows, rows.map(function (r) { return r[0] + ": " + r[3]; }).join("; "));
      if (v.flatsL) h += "<p>Flats are almost always leasehold: you own the flat for a set number of years and usually pay ground rent and service charges to the freeholder.</p>";
      if (v.housesL) h += "<p><b>" + v.housesL + (v.housesL === 1 ? " house" : " houses") + "</b> sold here " + (v.housesL === 1 ? "was" : "were") + " leasehold" + (v.newL ? ", including " + v.newL + " new " + (v.newL === 1 ? "build" : "builds") : "") +
        ", which is less usual. Before you buy a leasehold house, ask your solicitor about the years left on the lease, the ground rent and any estate charges.</p>";
      h += '<p class="ae-src">Home sales registered with HM Land Registry' + (v.from && v.to && v.to > v.from ? " from " + v.from + " to " + v.to : since) + '. Contains HM Land Registry data &copy; Crown copyright and database right 2026, Open Government Licence.</p>';
      var lh = v.l > fr, k2 = lh ? v.l : fr;
      glance("tenure", "key", lh ? "Leasehold" : "Freehold", Math.round(k2 / v.n * 100) + "%", k2 + " of " + homes(v.n) + " sold" + since, "tenure");
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Licensed shared houses (HMOs) near a street (councils' registers, via our data supplier; counts only) ----------
  function doStreetHmo() {
    var t = streetSection("__aeHmoDone");
    if (!t) return;
    getJson("/ae-data/hmo/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || v.pending || v.got == null) { t.sec.remove(); return; }
      css();
      var nm = esc(v.name), hm = function (n) { return n + (n === 1 ? " licensed HMO" : " licensed HMOs"); };
      var near = (v.more ? "at least " : "") + v.near, h = '<h2 id="hmos">Shared houses (HMOs) near ' + nm + "</h2>";
      if (v.on) h += "<p>Councils' licence registers list <b>" + (v.more && v.on >= v.got ? "at least " : "") + hm(v.on) + " on " + nm + "</b>" + (v.near > v.on ? ", and " + near + " within a quarter of a mile" : "") + ".";
      else if (v.near) h += "<p>No licensed HMO is listed on " + nm + " itself, but councils' licence registers list <b>" + (v.more ? "at least " : "") + hm(v.near) + "</b> within a quarter of a mile.";
      else h += "<p>Councils' licence registers list <b>no licensed HMOs</b> on " + nm + " or within a quarter of a mile." + (v.next != null ? " The nearest is " + (v.next === 1 ? "1 mile" : v.next.toFixed(1) + " miles") + " away." : "");
      if (v.occ && (v.on || v.near)) h += " Most are for " + (v.occ[0] === v.occ[1] ? v.occ[0] : v.occ[0] + " to " + v.occ[1]) + " tenants.";
      h += "</p><p>An HMO (house in multiple occupation) is a home shared by three or more people who are not one household. Larger ones, for five or more people, need a licence from the council; smaller shared houses often don't, so there may be more than the registers show.</p>";
      h += '<p class="ae-src">From the ' + v.got + " registered HMOs nearest to " + esc(v.pc || nm) + ". Registers can be a few months behind with renewals. Counts only; we do not show addresses. Source: councils' HMO licence registers.</p>";
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Census 2021 town profile (ONS built-up areas; travel to work by council) ----------
  function doCensus() {
    var holder = areaSlot("census");
    if (!holder) return;
    getJson("/ae-data/census?p=" + encodeURIComponent(PATH)).then(function (c) {
      if (!c || c.none || !c.t || !c.eng) { holder.remove(); return; }
      var t = c.t, e = c.eng, a = t.age || {}, ea = e.age || {}, hm = t.homes || {}, eh = e.homes || {}, tn = t.ten || {}, et = e.ten || {};
      function pc(x) { return Math.round(x) + "%"; }
      var where = t.bua && t.bua !== c.name ? esc(c.name) + " (the " + esc(t.bua) + " built-up area)" : esc(c.name);
      var h = "<p>At the 2021 Census, <b>" + n0(t.pop) + " people</b> lived in " + where + ". The median age was " + t.med +
        ", against " + e.med + " across England" + (t.med >= e.med + 3 ? ", so it is an older town than most" : t.med <= e.med - 3 ? ", so it is a younger town than most" : "") + ".</p>";
      h += '<div class="ae-tiles">' +
        '<div class="ae-tile"><b>' + pc(a.u15) + "</b><span>children under 15 (England " + pc(ea.u15) + ")</span></div>" +
        '<div class="ae-tile"><b>' + pc(a.o65) + "</b><span>aged 65 and over (England " + pc(ea.o65) + ")</span></div>" +
        '<div class="ae-tile"><b>' + pc(t.deg) + "</b><span>of people 16 and over have a degree-level qualification (England " + pc(e.deg) + ")</span></div>" +
        '<div class="ae-tile"><b>' + pc(t.emp) + "</b><span>of people 16 and over were in work (England " + pc(e.emp) + ")</span></div></div>";
      h += "<p><b>Homes by type.</b> " + pc(hm.semi) + " are semi-detached, " + pc(hm.det) + " detached, " + pc(hm.ter) + " terraced and " + pc(hm.flat) + " flats or maisonettes.</p>";
      h += bars([["Semi-detached", hm.semi, "#1e2328", pc(hm.semi)], ["Detached", hm.det, "#2f4558", pc(hm.det)], ["Terraced", hm.ter, "#5b7083", pc(hm.ter)], ["Flat or maisonette", hm.flat, "#8a96a3", pc(hm.flat)]],
        "Homes by type: semi-detached " + pc(hm.semi) + ", detached " + pc(hm.det) + ", terraced " + pc(hm.ter) + ", flats " + pc(hm.flat));
      h += '<p class="ae-src" style="margin-top:4px">England: semi-detached ' + pc(eh.semi) + ", detached " + pc(eh.det) + ", terraced " + pc(eh.ter) + ", flats " + pc(eh.flat) + ".</p>";
      h += "<p><b>Owning and renting.</b> " + pc(tn.out + tn.mort) + " of households own their home (" + pc(tn.out) + " outright), " + pc(tn.priv) + " rent privately and " + pc(tn.soc) + " rent from a council or housing association.</p>";
      h += bars([["Own outright", tn.out, "#1e2328", pc(tn.out)], ["Own with a mortgage", tn.mort, "#2f4558", pc(tn.mort)], ["Rent privately", tn.priv, "#5b7083", pc(tn.priv)], ["Social rent", tn.soc, "#8a96a3", pc(tn.soc)]],
        "Households: own outright " + pc(tn.out) + ", own with a mortgage " + pc(tn.mort) + ", rent privately " + pc(tn.priv) + ", social rent " + pc(tn.soc));
      h += '<p class="ae-src" style="margin-top:4px">England: own outright ' + pc(et.out) + ", with a mortgage " + pc(et.mort) + ", rent privately " + pc(et.priv) + ", social rent " + pc(et.soc) + ".</p>";
      var w = c.work, we = c.workEng;
      if (w && we) {
        h += "<p><b>Getting to work.</b> Across " + esc(w.n) + ", " + pc(w.car) + " of working people drove to work, " + pc(w.home) + " worked mainly from home, " + pc(w.walk) + " walked, " + pc(w.bus) + " took the bus and " + (w.train + w.tram < 1 ? "under 1%" : pc(w.train + w.tram)) + " the train, metro or tram (England: " + pc(we.car) + " drove, " + pc(we.home) + " from home).</p>";
        h += '<p class="ae-src" style="margin-top:4px">Census day was in March 2021, during lockdown, so more people than usual worked from home.</p>';
      }
      h += '<p class="ae-src">Source: Office for National Statistics, Census 2021 (towns and cities by built-up area; travel to work by council), Open Government Licence. England figures for homes and people are for all of England\'s towns and cities. See <a href="/local-data/census">every town we cover</a>.</p>';
      fillSlot(holder, "census", "Who lives in " + esc(c.name) + ": Census 2021", h);
    });
  }

  // ---------- Flood risk on a street page (Environment Agency) ----------
  function doStreetFlood() {
    var m = /^\/house-prices\/([a-z0-9]+)\/([a-z0-9-]+)$/i.exec(PATH);
    if (!m || W.__aeFloodDone) return;
    var anchor = D.getElementById("selling");
    if (!anchor) return;
    W.__aeFloodDone = 1;
    var before = anchor.closest("details") || anchor;
    var sec = D.createElement("section");
    sec.className = "ae-d";
    sec.hidden = true;
    before.parentNode.insertBefore(sec, before);
    getJson("/ae-data/flood/street?d=" + m[1] + "&s=" + m[2]).then(function (f) {
      if (!f || f.none || !f.pcs) { sec.remove(); return; }
      css();
      var tot = f.h + f.m + f.l + f.vl;
      var h = '<h2 id="flood">Flood risk on ' + esc(f.name) + "</h2>";
      if (!tot) {
        h += "<p>None of the homes in " + esc(f.name) + "'s " + (f.pcs === 1 ? "postcode" : f.pcs + " postcodes") + " are in an area the Environment Agency shows at risk of flooding from rivers or the sea.</p>";
      } else {
        h += "<p>In " + esc(f.name) + "'s " + (f.pcs === 1 ? "postcode" : f.pcs + " postcodes") + ", <b>" + n0(tot) + " homes</b> are in areas with some risk of flooding from rivers or the sea.</p>";
        var mx = Math.max(1, f.h, f.m, f.l, f.vl);
        h += bars([["High: more than 3.3% a year", Math.round(f.h / mx * 100), "#1e2328", n0(f.h)], ["Medium: 1% to 3.3% a year", Math.round(f.m / mx * 100), "#2f4558", n0(f.m)],
          ["Low: 0.1% to 1% a year", Math.round(f.l / mx * 100), "#5b7083", n0(f.l)], ["Very low: under 0.1% a year", Math.round(f.vl / mx * 100), "#8a96a3", n0(f.vl)]],
          "Homes at high risk " + f.h + ", medium " + f.m + ", low " + f.l + ", very low " + f.vl);
        h += '<p class="ae-src" style="margin-top:4px">Homes in each band: the chance of flooding in any one year.</p>';
      }
      if (f.live && f.live.w) {
        if (f.live.w.length) h += "<p><b>In force nearby now:</b> " + f.live.w.map(function (w) { return esc(w.s) + " for " + esc(w.a); }).join("; ") + '. <a href="https://check-for-flooding.service.gov.uk/" target="_blank" rel="noopener">Latest from the Environment Agency</a>.</p>';
        else h += "<p>No flood alerts or warnings are in force within 5 km right now.</p>";
      }
      var sw = on("surface") ? "<div data-ae-sw></div>" : "";
      h += sw + '<p class="ae-src">' + (sw ? "" : "This covers rivers and the sea, not surface water. ") + 'To check one address, use <a href="https://check-long-term-flood-risk.service.gov.uk/postcode" target="_blank" rel="noopener">GOV.UK\'s long term flood risk service</a>.</p>';
      h += '<p class="ae-src">Source: Environment Agency, Risk of Flooding from Rivers and Sea' + (sw ? ", Risk of Flooding from Surface Water" : "") + ' and flood warnings, Open Government Licence. Contains OS data &copy; Crown copyright and database right and Royal Mail data &copy; Royal Mail copyright and database right.</p>';
      glance("flood", "drop", "Homes at flood risk", tot ? n0(tot) : "None", tot ? "from rivers or the sea; see the bands" : "in a river or sea flood area", "flood");
      sec.innerHTML = h;
      aeShow(sec);
      if (sw) doStreetSurface(m[1], m[2], sec.querySelector("[data-ae-sw]"));
    });
  }

  // Surface water (Environment Agency map), at the middle of each of the street's postcodes; shown inside the flood section.
  var SW_TXT = { h: "High: more than 3.3% a year", m: "Medium: 1% to 3.3% a year", l: "Low: 0.1% to 1% a year", vl: "Very low: under 0.1% a year" };
  function doStreetSurface(d, s, slot) {
    if (!slot) return;
    getJson("/ae-data/surface/street?d=" + d + "&s=" + s).then(function (v) {
      if (!v || v.none || v.pending || !v.pcs || !v.pcs.length) { slot.remove(); return; }
      var risk = v.pcs.filter(function (p) { return p.b !== "vl"; }).length, n = v.pcs.length;
      var h = "<h3>Surface water</h3><p>Surface water flooding happens when heavy rain can't drain away fast enough. ";
      if (!risk) h += "Near the middle of " + (n === 1 ? esc(v.name) + "'s postcode" : "each of " + esc(v.name) + "'s " + n + " postcodes") + ", the Environment Agency's surface water map shows a <b>very low</b> risk.</p>";
      else h += "On the Environment Agency's surface water map, <b>" + (n === 1 ? esc(v.name) + "'s postcode has" : risk === n ? (n === 2 ? "both" : "all " + n) + " of " + esc(v.name) + "'s postcodes have" : risk + " of " + esc(v.name) + "'s " + n + " postcodes " + (risk === 1 ? "has" : "have")) + " some risk</b> near " + (n === 1 || risk === 1 ? "its" : "their") + " middle. The chance of flooding in any one year:</p>";
      h += '<ul class="ae-st" aria-label="Surface water risk by postcode">' + v.pcs.map(function (p) { return "<li><span>" + esc(p.pc) + "</span><b>" + SW_TXT[p.b] + "</b></li>"; }).join("") + "</ul>";
      h += '<p class="ae-src">The map shows where rainwater could pool or flow, often along roads, not whether a home would flood.</p>';
      slot.innerHTML = h;
    });
  }

  // ---------- Street sections that sit before "Selling on ..." (planning, transport) ----------
  // Show a street box that arrived late without pushing down the text the visitor is reading:
  // if the box opens above the middle of the screen on a scrolled page, scroll by the same amount.
  function aeShow(sec) {
    var nx = sec.nextElementSibling, y0 = nx ? nx.getBoundingClientRect().top : null;
    sec.hidden = false;
    if (y0 === null) return;
    var d = nx.getBoundingClientRect().top - y0;
    if (d > 1 && y0 < (W.innerHeight || 0) / 2 && (W.pageYOffset || D.documentElement.scrollTop || 0) > 0) W.scrollBy(0, d);
  }
  function streetSection(flag) {
    var m = /^\/house-prices\/([a-z0-9]+)\/([a-z0-9-]+)$/i.exec(PATH);
    if (!m || W[flag]) return null;
    var anchor = D.getElementById("selling");
    if (!anchor) return null;
    W[flag] = 1;
    var before = anchor.closest("details") || anchor;
    var sec = D.createElement("section");
    sec.className = "ae-d";
    sec.hidden = true;
    before.parentNode.insertBefore(sec, before);
    return { sec: sec, d: m[1], s: m[2] };
  }
  function caName(n) { n = String(n || "").trim(); return /conservation area/i.test(n) ? n : n + " Conservation Area"; }

  // ---------- Planning: conservation areas, Article 4, protected trees, listed buildings (planning.data.gov.uk) ----------
  function doStreetPlanning() {
    var t = streetSection("__aePlanDone");
    if (!t) return;
    getJson("/ae-data/planning/street?d=" + t.d + "&s=" + t.s).then(function (p) {
      if (!p || p.none || p.pending || !p.name) { t.sec.remove(); return; }
      css();
      var nm = esc(p.name), ins = (p.ca || []).filter(function (c) { return c.in; }), near = (p.ca || []).filter(function (c) { return !c.in; });
      var h = '<h2 id="planning">Planning and listed buildings on ' + nm + "</h2>";
      if (ins.length) {
        h += "<p>" + (p.pcs > 1 ? "Part of " + nm + " is" : nm + " is") + " in the <b>" + ins.map(function (c) { return esc(caName(c.n)); }).join("</b> and the <b>") + "</b>. " +
          "In a conservation area, most changes to the outside of a home, and work on trees, need the council's permission first.</p>";
      } else if (near.length) {
        h += "<p>" + nm + " is not in a conservation area, but the " + esc(caName(near[0].n)) + " is close by.</p>";
      } else {
        h += "<p>The government's planning data shows no conservation area on " + nm + ".</p>";
      }
      if (p.a4 && p.a4.n) {
        // Most directions here are about shared houses (HMOs); say what those cover, and keep the general line for the rest.
        var a4n = p.a4.names || [], isHmo = function (x) { return /\bHMOs?\b|multiple occupation/i.test(x); };
        var hmo = a4n.filter(isHmo), oth = a4n.filter(function (x) { return !isHmo(x); });
        var caps = function (x) {
          if (x !== x.toUpperCase() || !/[A-Z]/.test(x)) return x;
          return x.toLowerCase().replace(/\b[a-z][a-z']*/g, function (w, i) { return i && /^(of|and|the|in|on|at|to)$/.test(w) ? w : w.charAt(0).toUpperCase() + w.slice(1); })
            .replace(/\bHmos?\b/g, function (w) { return w.toUpperCase().replace("HMOS", "HMOs"); });
        };
        if (hmo.length) {
          var wide = hmo.some(function (x) { return /\b(city|borough|district)\b|\bwide\b/i.test(x); });
          h += "<p>An <b>Article 4 direction</b> on shared houses covers " + (wide ? "" : "all or part of ") + nm +
            ". Turning a family home into a small shared house (an HMO, for three to six people who are not one household) needs planning permission here.</p>";
        }
        var allWide = oth.length && oth.every(function (x) { return /\bwide\b/i.test(x); });
        if (oth.length || !hmo.length) h += "<p>" + (hmo.length ? "Another" : "An") + " <b>Article 4 direction</b> covers " +
          (allWide ? "the whole council area" : "part of the street" + (oth.length ? " (" + oth.map(function (x) { return esc(caps(x)); }).join("; ") + ")" : "")) +
          ". Some work or changes of use that normally need no planning permission need it here. Ask the council what it covers before you plan any work.</p>";
      }
      if (p.tpz) h += "<p>Part of the street is in a <b>tree preservation</b> area, so some trees are protected and need the council's consent before work.</p>";
      var lb = p.lb || { n: 0 };
      if (lb.n) {
        var rank = function (k) { var i = ["I", "II*", "II"].indexOf(k); return i < 0 ? 9 : i; };
        var g = Object.keys(lb.g || {}).sort(function (x, y) { return rank(x) - rank(y); }).map(function (k) { return (k === "?" ? "grade not given" : "Grade " + esc(k)) + ": " + lb.g[k]; }).join(", ");
        h += "<p><b>" + lb.n + " listed " + (lb.n === 1 ? "building" : "buildings") + "</b> within 100 metres (" + g + ")" +
          (lb.names && lb.names.length ? ", including " + lb.names.map(function (x) { return esc(x[0]) + " (Grade " + esc(x[1]) + ")"; }).join(", ") : "") + ". " +
          "A listed building needs listed building consent for most changes, inside and out.</p>";
      } else {
        h += "<p>There are no listed buildings within 100 metres of " + nm + "'s postcodes.</p>";
      }
      h += '<p class="ae-src">Source: <a href="https://www.planning.data.gov.uk/" target="_blank" rel="noopener">Planning Data</a> (Ministry of Housing, Communities and Local Government), with conservation areas and listed buildings from councils and Historic England, Open Government Licence. Not every council has published all of its planning data yet, so check with the council before you plan any work.</p>';
      var lbn = lb.n ? lb.n + " listed " + (lb.n === 1 ? "building" : "buildings") + " close by" : "no listed buildings close by";
      if (ins.length || !(p.a4 && p.a4.n)) glance("planning", "doc", "Conservation area", ins.length ? "Yes" : "No", lbn, "planning");
      else glance("planning", "doc", "Planning rules", "Article 4", lbn, "planning");
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Road and rail noise on a street page (Defra strategic noise maps, 2022) ----------
  function noiseWord(db) {
    if (!db) return "below 40 dB, the quietest level the maps show";
    if (db < 50) return "quiet, like a side street with little through traffic";
    if (db < 55) return "moderate, like a street with steady local traffic";
    if (db < 60) return "noticeable, like a street close to a busy road";
    if (db < 65) return "loud, like a home facing a main road";
    return "very loud, like a home beside a major road or motorway";
  }
  function dbText(db) { return db ? db + " dB" : "under 40 dB"; }
  function doStreetNoise() {
    var t = streetSection("__aeNoiseDone");
    if (!t) return;
    getJson("/ae-data/noise/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || v.pending || !v.road || !v.rail) { t.sec.remove(); return; }
      css();
      var nm = esc(v.name), r = v.road, rl = v.rail;
      var h = '<h2 id="noise">Road and rail noise on ' + nm + "</h2>";
      h += "<p>Road traffic noise along " + nm + " is about <b>" + dbText(r.med) + "</b> averaged over the day, evening and night: " + noiseWord(r.med) + ".";
      if (v.pcs > 1 && r.max >= r.med + 3) h += " The noisiest part of the street reaches about " + dbText(r.max) + ".";
      h += "</p>";
      h += rl.max ? "<p>Railway noise reaches about <b>" + dbText(rl.max) + "</b> on the part of the street nearest the line.</p>"
        : "<p>The maps show no railway noise above 40 dB on " + nm + ".</p>";
      var pct = function (db) { return Math.max(3, Math.min(100, Math.round(((db || 38) - 35) / 40 * 100))); };
      var rows = [["Road traffic, typical on the street", pct(r.med), "#2f4558", dbText(r.med)]];
      if (v.pcs > 1 && r.max > r.med) rows.push(["Road traffic, noisiest part", pct(r.max), "#5b7083", dbText(r.max)]);
      rows.push(["Railway, noisiest part", pct(rl.max), "#8a96a3", dbText(rl.max)]);
      h += bars(rows, "Road noise typical " + dbText(r.med) + ", noisiest " + dbText(r.max) + "; railway " + dbText(rl.max));
      h += '<p class="ae-src" style="margin-top:4px">For comparison, the World Health Organization recommends keeping road traffic noise below 53 dB and railway noise below 54 dB on this measure.</p>';
      h += '<p class="ae-src">These are computer models of the yearly average 4 metres above the ground, not measurements. A home set back from the road, or with its bedrooms at the back, can be much quieter. Source: Defra strategic noise mapping 2022, &copy; Department for Environment, Food &amp; Rural Affairs copyright and/or database right 2023, Open Government Licence. Contains OS data &copy; Crown copyright and database right.</p>';
      glance("noise", "sound", "Road noise", dbText(r.med), capFirst(noiseWord(r.med).split(",")[0]), "noise");
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Trains and trams (NaPTAN) ----------
  function stationList(list, label) {
    return '<ul class="ae-st" aria-label="' + esc(label) + '">' + list.map(function (s) {
      return "<li><span>" + esc(s.n) + "</span><b>" + (s.mi < 0.1 ? "under 0.1" : s.mi.toFixed(1)) + " miles</b></li>";
    }).join("") + "</ul>";
  }
  var ST_SRC = '<p class="ae-src">Distances are in a straight line from the middle of the area, so the walk or drive is a little longer. Source: NaPTAN (Department for Transport), Open Government Licence.</p>';
  function doStreetTransport() {
    var t = streetSection("__aeTransDone");
    if (!t) return;
    getJson("/ae-data/transport/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      var bus = on("bus") && v && v.bus && v.bus.n ? v.bus : null;
      if (!v || v.none || (!(v.rail || []).length && !(v.tram || []).length && !bus)) { t.sec.remove(); return; }
      css();
      var h = '<h2 id="transport">' + (bus ? "Buses, trains and trams near " : "Trains and trams near ") + esc(v.name) + "</h2>";
      if (bus) h += "<p>There " + (bus.n === 1 ? "is <b>1 bus stop</b>" : "are <b>" + bus.n + " bus stops</b>") + " within a 5-minute walk (400 metres) of " + esc(v.name) + ". The nearest:</p>" +
        '<ul class="ae-st" aria-label="Nearest bus stops">' + bus.near.map(function (b) { return "<li><span>" + esc(busName(b.n)) + "</span><b>" + b.m + " metres</b></li>"; }).join("") + "</ul>";
      if ((v.rail || []).length) h += "<p>The nearest train stations:</p>" + stationList(v.rail, "Nearest train stations");
      if ((v.tram || []).length) h += "<p>The nearest tram stops (West Midlands Metro):</p>" + stationList(v.tram, "Nearest tram stops");
      if ((v.rail || []).length) glance("transport", "train", "Nearest station", (v.rail[0].mi < 0.1 ? "0.1" : v.rail[0].mi.toFixed(1)) + "<small> mi</small>", esc(v.rail[0].n), "transport");
      else if ((v.tram || []).length) glance("transport", "train", "Nearest tram stop", (v.tram[0].mi < 0.1 ? "0.1" : v.tram[0].mi.toFixed(1)) + "<small> mi</small>", esc(v.tram[0].n), "transport");
      else if (bus) glance("transport", "train", "Bus stops nearby", String(bus.n), "within a 5-minute walk", "transport");
      t.sec.innerHTML = h + ST_SRC.replace("the middle of the area", "the middle of the street");
      aeShow(t.sec);
    });
  }
  function doTransport() {
    var holder = areaSlot("transport");
    if (!holder) return;
    getJson("/ae-data/transport?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none || (!v.rail.length && !v.tram.length)) { holder.remove(); return; }
      var h = "";
      if (v.rail.length) h += "<p>Train stations within " + (v.rail.length > 1 ? "a few miles" : "reach") + " of the middle of " + esc(v.name) + ":</p>" + stationList(v.rail, "Train stations");
      if (v.tram.length) h += "<p>Tram stops (West Midlands Metro):</p>" + stationList(v.tram, "Tram stops");
      fillSlot(holder, "transport", "Train stations near " + esc(v.name), h + ST_SRC);
    });
  }

  // ---------- Valuation visit booking (Google Calendar booking page, plain variable BOOK_URL) ----------
  function doBooking() {
    var url = W.__aeBook || "";
    if (!url) return;
    if (PATH === "/book-a-valuation") return;
    var ext = /^https?:/.test(url) ? ' target="_blank" rel="noopener"' : "";
    function link(cls, text) { return '<a class="' + cls + '" href="' + esc(url) + '"' + ext + ">" + text + "</a>"; }
    function card(id) {
      var box = D.createElement("div");
      box.id = id;
      box.className = "ae-book";
      box.innerHTML = '<div class="ae-book-tx"><b>Pick a time for your free valuation visit</b><span>Choose a slot that suits you. We call you to confirm the booking, and send the written valuation within 72 hours of the visit.</span></div>' + link("ae-book-btn", "Choose a time");
      css();
      return box;
    }
    // Instant valuation: under "Get a figure you can rely on", and under the estimate once it is ready.
    var iv3 = D.getElementById("iv3");
    if (iv3 && !D.getElementById("ae-book-iv3")) {
      var nx = iv3.nextElementSibling;
      (nx && nx.tagName === "P" ? nx : iv3).insertAdjacentElement("afterend", card("ae-book-iv3"));
    }
    var res = D.getElementById("iv-3");
    if (res && !D.getElementById("ae-book-res")) {
      var small = res.querySelector(".iv-small");
      var c = card("ae-book-res");
      if (small) small.parentNode.insertBefore(c, small); else res.appendChild(c);
    }
    // The valuation form on /sell, and the "Free valuation" side card on guide and report pages.
    var f = /^\/sell$/.test(PATH) ? D.getElementById("form") : null;
    if (f && !D.getElementById("ae-book-sell")) {
      var btn = f.querySelector("button");
      if (btn) {
        var p1 = D.createElement("p");
        p1.id = "ae-book-sell";
        p1.className = "ae-book-alt";
        p1.innerHTML = "Prefer to pick a time now? " + link("", "Choose a valuation visit slot");
        btn.insertAdjacentElement("afterend", p1);
      }
    }
    // Only under valuation forms (seller, auction appraisal), not under the buyer or "keep me posted" forms.
    var cw = D.querySelector(".gf-card .gf-cw"), gf = D.getElementById("gf-form"), gfv = gf ? gf.getAttribute("data-v") || "" : "";
    if (cw && !D.getElementById("ae-book-gf") && (!gfv || gfv === "seller" || gfv === "appraisal")) {
      var p2 = D.createElement("p");
      p2.id = "ae-book-gf";
      p2.className = "ae-book-alt";
      p2.innerHTML = link("", "Or choose a visit time online");
      cw.parentNode.insertBefore(p2, cw);
    }
  }

  // ---------- Google review score (only once there are enough reviews) ----------
  var revAsked = false, rev = null;
  function revLine(id) {
    var p = D.createElement("p");
    p.id = id;
    p.className = "ae-rev";
    var w = Math.round(rev.rating / 5 * 1000) / 10;
    var stars = '<span class="ae-stars" aria-hidden="true"><span style="width:' + w + '%"></span></span>';
    var txt = "<b>" + esc(rev.rating.toFixed(1)) + "</b> from " + n0(rev.count) + " Google reviews";
    p.innerHTML = stars + (rev.url ? '<a href="' + esc(rev.url) + '" target="_blank" rel="noopener">' + txt + "</a>" : txt);
    p.setAttribute("aria-label", "Rated " + rev.rating.toFixed(1) + " out of 5 from " + rev.count + " Google reviews");
    return p;
  }
  function placeReviews() {
    if (!rev) return;
    var f = /^\/sell$/.test(PATH) ? D.getElementById("form") : null, btn = f && f.querySelector("button");
    if (btn && !D.getElementById("ae-rev-sell")) {
      var after = D.getElementById("ae-book-sell") || btn;
      after.insertAdjacentElement("afterend", revLine("ae-rev-sell"));
    }
    var cw = D.querySelector(".gf-card .gf-cw");
    if (cw && !D.getElementById("ae-rev-gf")) cw.parentNode.insertBefore(revLine("ae-rev-gf"), cw.nextSibling);
  }
  function doReviews() {
    if (rev) return placeReviews();
    if (revAsked) return;
    if (!/^\/sell$/.test(PATH) && !D.querySelector(".gf-card .gf-cw")) return;
    revAsked = true;
    getJson("/ae-data/reviews").then(function (r) {
      if (!r || r.none || !(r.rating >= 1) || !(r.count > 0)) return;
      rev = r;
      css();
      placeReviews();
    });
  }

  // ---------- Council tax (Valuation Office bands and council charges, via our data supplier) ----------
  function pounds(v) { return "£" + n0(v); }
  function ctaxYear(y) { return y ? " in " + esc(y) : ""; }
  function doHomeCtax() {
    var res = D.getElementById("iv-3");
    if (!res || res.hidden || !res.textContent.trim() || res.getAttribute("data-ae-ctax")) return;
    var pc = (D.getElementById("iv-pc") || {}).value || "", addrEl = D.getElementById("iv-addr");
    if (!pc) return;
    res.setAttribute("data-ae-ctax", "1");
    getJson("/ae-data/ctax/home?pc=" + encodeURIComponent(pc) + "&a=" + encodeURIComponent(addrEl ? addrEl.value : "")).then(function (c) {
      if (!c || c.none) return;
      var keys = Object.keys(c.bands || {}), band = c.band || (keys.length === 1 ? keys[0] : "");
      if (!band) return;
      css();
      var box = D.createElement("div");
      box.className = "ae-home ae-ctax";
      var h = '<div class="ae-badge ae-ctb" aria-hidden="true">' + esc(band) + "</div><div>";
      h += "<h3>" + (c.band ? "Your home's council tax band: " : "Council tax band for homes at this postcode: ") + esc(band) + "</h3>";
      if (c.charges && c.charges[band]) h += "<p>About <b>" + pounds(c.charges[band]) + " a year</b> with " + esc(c.council) + ctaxYear(c.year) + ", before any discounts.</p>";
      h += '<p class="ae-src">Bands from the Valuation Office Agency; charges are averages for two adults.</p>';
      box.innerHTML = h + "</div>";
      var epc = res.querySelector(".ae-home:not(.ae-ctax)"), after = epc || res.querySelector(".iv-facts") || res.querySelector(".iv-res");
      if (after) after.parentNode.insertBefore(box, after.nextSibling);
      else res.insertBefore(box, res.querySelector(".iv-small"));
      track("Council tax shown");
    });
  }
  // ---------- What the visitor's home has sold for (instant valuation) ----------
  var TYPE_WORD = { D: "detached house", S: "semi-detached house", T: "terraced house", F: "flat", O: "home" };
  // ---------- Visual helpers for the data boxes: icons, badges, gauges, charts (charcoal + orange) ----------
  var ICONS = {
    drop: '<path d="M12 3c3.5 4.6 6 8 6 11a6 6 0 0 1-12 0c0-3 2.5-6.4 6-11z"/>',
    school: '<path d="M2 9l10-5 10 5-10 5L2 9z"/><path d="M6 11v5c3.5 2.5 8.5 2.5 12 0v-5"/>',
    shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3z"/>',
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    bed: '<path d="M3 18V7"/><path d="M3 14h18v4"/><path d="M21 14v-3a3 3 0 0 0-3-3h-7v6"/><circle cx="7" cy="11" r="2"/>',
    pound: '<path d="M16 6.5A4 4 0 0 0 9 9v9"/><path d="M6 13h7"/><path d="M6 18h11"/>',
    wifi: '<path d="M2 9a15 15 0 0 1 20 0"/><path d="M5 12.5a10 10 0 0 1 14 0"/><path d="M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.5" r="1"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z"/>',
    train: '<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14"/><path d="M8 20l2-4"/><path d="M16 20l-2-4"/>',
    sound: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M18.5 6.5a8 8 0 0 1 0 11"/>',
    key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9"/><path d="M17 6l3 3"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    doc: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M10 13h6"/><path d="M10 17h6"/>',
    car: '<path d="M4 16V12l2.2-5h11.6L20 12v4z"/><path d="M4 12h16"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/>',
    cart: '<path d="M3 4h2l2.5 11h11L21 8H7"/><circle cx="10" cy="19" r="1.3"/><circle cx="17" cy="19" r="1.3"/>'
  };
  function icon(n) { return '<span class="ae-ic" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICONS[n] + "</svg></span>"; }
  function badge(txt, lvl) { return '<span class="ae-bdg ae-bdg-' + (lvl || "n") + '">' + txt + "</span>"; }
  function dot(lvl) { return '<i class="ae-dot ae-dot-' + (lvl || "n") + '" aria-hidden="true"></i>'; }
  function vcard(ic, head, big, sub, bdg, body) {
    return '<div class="ae-vc"><div class="ae-vc-h">' + icon(ic) + "<span>" + head + "</span>" + (bdg || "") + '</div><div class="ae-vc-big">' + big + "</div>" + (sub ? '<div class="ae-vc-sub">' + sub + "</div>" : "") + body + "</div>";
  }
  // Ofsted result -> good / warn / bad, for the coloured dot beside the words.
  function ofLevel(s) {
    var o = s.o; if (!o) return "n";
    if (o.rc && (!o.od || o.rc >= o.od)) {
      var g = Object.keys(o.g || {}).map(function (k) { return o.g[k]; });
      if (o.sg === "Not met" || g.indexOf("Urgent improvement") >= 0) return "b";
      return g.indexOf("Needs attention") >= 0 ? "w" : "g";
    }
    var t = String((o.ud && o.uo) || o.oe || o.qe || "");
    if (/inadequate|special measures|serious weakness/i.test(t)) return "b";
    if (/requires improvement|concern/i.test(t)) return "w";
    return /outstanding|good|maintained/i.test(t) ? "g" : "n";
  }
  // Four-step meter: very low, low, medium, high.
  function meter(level, word) {
    var steps = ["vl", "l", "m", "h"], names = ["Very low", "Low", "Medium", "High"], at = steps.indexOf(level), cls = ["g", "g", "w", "b"];
    return '<div class="ae-mtr" role="img" aria-label="' + esc(word) + '">' + steps.map(function (x, i) {
      return '<span class="' + (i === at ? "on ae-mtr-" + cls[i] : "") + '"><i></i><em>' + names[i] + "</em></span>";
    }).join("") + "</div>";
  }
  // Horizontal bars: rows [[label, value]]; value at the bar tip.
  function hbars(rows, label) {
    var max = Math.max.apply(null, rows.map(function (r) { return r[1]; })) || 1;
    return '<div class="ae-hb" role="list" aria-label="' + esc(label) + '">' + rows.map(function (r) {
      return '<div class="ae-hb-r" role="listitem"><span class="ae-hb-l">' + esc(r[0]) + '</span><span class="ae-hb-t"><i style="width:' + Math.max(3, Math.round((r[1] / max) * 100)) + '%"></i><b>' + n0(r[1]) + "</b></span></div>";
    }).join("") + "</div>";
  }
  // Price over time: sales [{ym, price}] newest first -> a small line chart with the first and last sale labelled.
  function priceChart(sales) {
    var pts = sales.slice().reverse(), W2 = 560, H2 = 170, L2 = 14, R2 = 14, T2 = 34, B2 = 30;
    var t = function (ym) { return Math.floor(ym / 100) + ((ym % 100) - 1) / 12; };
    var x0 = t(pts[0].ym), x1 = t(pts[pts.length - 1].ym); if (x1 - x0 < 1) { x0 -= 0.5; x1 += 0.5; }
    var lo = Math.min.apply(null, pts.map(function (p) { return p.price; })), hi = Math.max.apply(null, pts.map(function (p) { return p.price; }));
    var pad = (hi - lo) * 0.15 || hi * 0.1; lo = Math.max(0, lo - pad); hi += pad;
    var X = function (p) { return L2 + ((t(p.ym) - x0) / (x1 - x0)) * (W2 - L2 - R2); }, Y = function (p) { return T2 + (1 - (p.price - lo) / (hi - lo)) * (H2 - T2 - B2); };
    var path = pts.map(function (p, i) { return (i ? "L" : "M") + X(p).toFixed(1) + " " + Y(p).toFixed(1); }).join(" ");
    var first = pts[0], last = pts[pts.length - 1];
    var lab = function (p, anchor) { return '<text x="' + X(p).toFixed(1) + '" y="' + (Y(p) - 14).toFixed(1) + '" text-anchor="' + anchor + '" class="ae-pc-v">' + pounds(p.price) + "</text>"; };
    var yr = function (p, anchor) { return '<text x="' + X(p).toFixed(1) + '" y="' + (H2 - 8) + '" text-anchor="' + anchor + '" class="ae-pc-y">' + Math.floor(p.ym / 100) + "</text>"; };
    return '<svg class="ae-pc" viewBox="0 0 ' + W2 + " " + H2 + '" role="img" aria-label="Sale prices of this home over time, from ' + pounds(first.price) + " in " + Math.floor(first.ym / 100) + " to " + pounds(last.price) + " in " + Math.floor(last.ym / 100) + '">' +
      '<line x1="' + L2 + '" x2="' + (W2 - R2) + '" y1="' + (H2 - B2) + '" y2="' + (H2 - B2) + '" class="ae-pc-ax"/>' +
      '<path d="' + path + " L" + X(last).toFixed(1) + " " + (H2 - B2) + " L" + X(first).toFixed(1) + " " + (H2 - B2) + ' Z" class="ae-pc-a"/>' +
      '<path d="' + path + '" class="ae-pc-l"/>' +
      pts.map(function (p) { return '<circle cx="' + X(p).toFixed(1) + '" cy="' + Y(p).toFixed(1) + '" r="5" class="ae-pc-d"><title>' + monthYear(ymIso(p.ym)) + ": " + pounds(p.price) + "</title></circle>"; }).join("") +
      lab(first, pts.length > 1 ? "start" : "middle") + (pts.length > 1 ? lab(last, "end") : "") + yr(first, pts.length > 1 ? "start" : "middle") + (pts.length > 1 ? yr(last, "end") : "") + "</svg>";
  }
  function doHomeSold() {
    var res = D.getElementById("iv-3");
    if (!res || res.hidden || !res.textContent.trim() || res.getAttribute("data-ae-sold")) return;
    var pc = (D.getElementById("iv-pc") || {}).value || "", addrEl = D.getElementById("iv-addr"), a = addrEl ? addrEl.value : "";
    if (!pc || !a.trim()) return;
    res.setAttribute("data-ae-sold", "1");
    getJson("/ae-data/sold/home?pc=" + encodeURIComponent(pc) + "&a=" + encodeURIComponent(a)).then(function (v) {
      if (!v || (v.none && v.why !== "nomatch")) return;
      css();
      var box = D.createElement("div");
      box.className = "ae-home ae-sold";
      var h = "<div><h3>What your home has sold for</h3>";
      if (v.none) {
        h += "<p>We couldn't find a sale of this address in the Land Registry's records since " + v.from + ". Homes that haven't changed hands since then, or were passed on rather than sold, don't appear.</p>";
      } else {
        var s = v.sales, last = s[0];
        var dlt = "";
        if (s.length > 1) {
          var prev = s[1], diff = last.price - prev.price, pct = Math.round((diff / prev.price) * 100);
          dlt = badge((diff >= 0 ? "&#9650; " + pounds(diff) + " more" : "&#9660; " + pounds(-diff) + " less") + " than in " + monthYear(ymIso(prev.ym)) + " (" + (pct >= 0 ? "+" : "") + pct + "%)", diff >= 0 ? "g" : "w");
        }
        h += '<div class="ae-sold-top">' + icon("home") + '<div><div class="ae-vc-big">' + pounds(last.price) + '</div><div class="ae-vc-sub"><b>' + esc(v.home) + "</b> last sold in " + monthYear(ymIso(last.ym)) + "</div>" + dlt + "</div></div>";
        if (s.length > 1) h += priceChart(s);
        h += '<ul class="ae-st ae-sold-l" aria-label="Sales of this home">' + s.map(function (x) {
          return "<li><span>" + monthYear(ymIso(x.ym)) + " &middot; " + (TYPE_WORD[x.type] || "home") + (x.tenure === "L" ? ", leasehold" : x.tenure === "F" ? ", freehold" : "") + (x.newBuild ? ", new build" : "") + "</span><b>" + pounds(x.price) + "</b></li>";
        }).join("") + "</ul>";
        track("Sale history shown");
      }
      h += '<p class="ae-src">Every recorded sale since ' + v.from + ". Source: HM Land Registry Price Paid Data. Contains HM Land Registry data &copy; Crown copyright and database right " + new Date().getFullYear() + ". Open Government Licence.</p></div>";
      box.innerHTML = h;
      box.style.gridTemplateColumns = "minmax(0,1fr)";
      var prevBox = res.querySelectorAll(".ae-home:not(.ae-sold)"), after = prevBox.length ? prevBox[prevBox.length - 1] : res.querySelector(".iv-facts") || res.querySelector(".iv-res");
      if (after) after.parentNode.insertBefore(box, after.nextSibling);
      else res.insertBefore(box, res.querySelector(".iv-small"));
    });
  }
  // ---------- Area check for one postcode: flood risk, nearest schools, crime ----------
  var FL_WORD = { h: "high", m: "medium", l: "low", vl: "very low" };
  function miles1(m) { var x = m / 1609.344; return (x < 0.1 ? "under 0.1" : x.toFixed(1)) + " miles"; }
  function areaCards(v) {
    var gov = '<a href="https://check-long-term-flood-risk.service.gov.uk/postcode" target="_blank" rel="noopener">Check the address on GOV.UK</a>';
    var r = v.rivers || [0, 0, 0, 0], tot = r[0] + r[1] + r[2] + r[3], worst = r[0] ? "h" : r[1] ? "m" : r[2] ? "l" : r[3] ? "vl" : "";
    var sw = v.surface, rank = { h: 3, m: 2, l: 1, vl: 0 }, keyOf = ["vl", "l", "m", "h"];
    var top = Math.max(worst ? rank[worst] : 0, sw ? rank[sw] : 0), lvl = keyOf[top];
    var word = { vl: "Very low risk", l: "Low risk", m: "Medium risk", h: "High risk" }[lvl];
    var FL = '<p>' + (v.rivers ? (tot ? "<b>Rivers and the sea:</b> " + n0(tot) + (tot === 1 ? " home" : " homes") + " here " + (tot === 1 ? "is" : "are") + " in an area at " + FL_WORD[worst] + " risk or below." : "<b>Rivers and the sea:</b> no homes here are in an area at risk.") : "") + "</p>" +
      (sw ? "<p><b>Surface water</b> (heavy rain): " + FL_WORD[sw] + " risk at the postcode's centre.</p>" : "") + "<p>" + gov + "</p>";
    var flood = vcard("drop", "Flood risk", word, "", "", meter(lvl, word) + FL);
    var sc = v.schools || {};
    function rows(arr, label) {
      if (!arr || !arr.length) return '<p class="ae-vc-k">' + label + "</p><p>None within 3 miles.</p>";
      return '<p class="ae-vc-k">' + label + '</p><ul class="ae-sch">' + arr.map(function (x) {
        var o = ofstedCell(x);
        var xr = resLine(x.x, v.ry, true);
        return "<li><div><b>" + esc(x.n) + "</b>" + (o ? '<span class="ae-sch-o">' + dot(ofLevel(x)) + o + "</span>" : "") + (xr ? '<span class="ae-sch-o">' + dot(resLvl(x.x)) + xr + "</span>" : "") + "</div>" + badge(miles1(x.m).replace(" miles", " mi"), "n") + "</li>";
      }).join("") + "</ul>";
    }
    var near = sc.primary && sc.primary[0];
    var schools = vcard("school", "Schools", near ? miles1(near.m) : "None nearby", near ? "to the nearest state primary" : "", "", rows(sc.primary, "Nearest primary") + rows(sc.secondary, "Nearest secondary"));
    var c = v.crime, crime;
    if (c && c.n != null) {
      var bd = "";
      if (c.prev != null && c.prev > 0) {
        var ch = Math.round(((c.n - c.prev) / c.prev) * 100);
        bd = badge(ch === 0 ? "Same as a year ago" : (ch < 0 ? "&#9660; " + -ch + "% fewer" : "&#9650; " + ch + "% more") + " than " + monthYear(c.prevMonth + "-01"), ch <= 0 ? "g" : "w");
      }
      var cats = (c.cats || []).slice(0, 5).map(function (x) { return [x[0], x[1]]; });
      crime = vcard("shield", "Crime", n0(c.n), "crimes recorded within about a mile in " + monthYear(c.month + "-01"), "", (bd ? '<p class="ae-vc-b">' + bd + "</p>" : "") + (cats.length ? '<p class="ae-vc-k">Most common</p>' + hbars(cats, "Most common crimes") : ""));
    } else crime = vcard("shield", "Crime", "Not checked", "", "", "<p>The police figures didn't load just now. Please try again later.</p>");
    return '<div class="ae-vcg">' + flood + schools + crime + "</div>" +
      '<p class="ae-src">Flood risk from the Environment Agency, schools from the Department for Education with their latest Ofsted result, and street crime from data.police.uk. Open Government Licence. A guide only: check the details for a particular home.</p>';
  }
  function doAreaIv() {
    var res = D.getElementById("iv-3");
    if (!res || res.hidden || !res.textContent.trim() || res.getAttribute("data-ae-area")) return;
    var pc = (D.getElementById("iv-pc") || {}).value || "";
    if (!pc) return;
    res.setAttribute("data-ae-area", "1");
    getJson("/ae-data/area/check?pc=" + encodeURIComponent(pc)).then(function (v) {
      if (!v || v.none) return;
      css();
      var box = D.createElement("div");
      box.className = "ae-d ae-area";
      box.innerHTML = "<h3>Your area: " + esc(v.pc) + "</h3>" + areaCards(v);
      var small = res.querySelector(".iv-small");
      if (small) res.insertBefore(box, small); else res.appendChild(box);
      track("Area check shown");
    });
  }
  var AREA_AT = { "/local-data": ["after", "main p.lede"] };
  function doAreaTool() {
    var spot = ltSpot("area", AREA_AT);
    if (!spot) return;
    var h = '<h2 id="area-check">Check any postcode</h2><p>Flood risk, the nearest schools with their Ofsted results, and crime nearby, for any postcode we cover.</p>' +
      '<form class="ae-acf" novalidate><div><label for="ae-ac-pc">Postcode</label><input id="ae-ac-pc" autocomplete="postal-code" autocapitalize="characters" maxlength="9" placeholder="For example WS13 6EU"></div>' +
      '<button type="submit">Check this area</button></form><p class="ae-ltm" role="alert" hidden></p><div class="ae-acr" aria-live="polite"></div>';
    var box = ltPlace(spot, h, "ae-acw");
    var f = box.querySelector("form"), msg = box.querySelector(".ae-ltm"), out = box.querySelector(".ae-acr");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var pc = f.querySelector("input").value.trim().toUpperCase();
      msg.hidden = true;
      if (!/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/.test(pc)) { msg.textContent = "Please enter the full postcode, for example WS13 6EU."; msg.hidden = false; return; }
      out.innerHTML = '<p class="ae-src">Checking&hellip;</p>';
      getJson("/ae-data/area/check?pc=" + encodeURIComponent(pc)).then(function (v) {
        if (!v || v.none) {
          out.innerHTML = "";
          msg.textContent = v && v.why === "outside" ? "That postcode is outside the area we cover." : v && v.why === "limit" ? "You've checked a lot of postcodes today. Please try again tomorrow." : "We couldn't find that postcode. Please check it and try again.";
          msg.hidden = false; return;
        }
        out.innerHTML = "<h3>" + esc(v.pc) + (v.council ? ", " + esc(v.council) : "") + "</h3>" + areaCards(v);
        track("Area check");
      });
    });
  }
  function ymIso(ym) { var y = Math.floor(ym / 100), m = ym % 100; return y + "-" + (m < 10 ? "0" : "") + m + "-01"; }

  // A street we have no bands for yet: the council's average yearly charge for each band (government figures).
  function councilCtaxHtml(c) {
    var la = c.la, nm = esc(c.name || "this street");
    var h = '<h2 id="council-tax">Council tax on ' + nm + "</h2>";
    h += "<p>" + nm + " is in <b>" + esc(la.council) + "</b>. These are the council's yearly charges for each band. We don't have the bands for the homes on this street yet, but you can look up any home's band on " +
      '<a href="https://www.gov.uk/council-tax-bands" rel="noopener">GOV.UK</a>.</p>';
    h += '<ul class="ae-st" aria-label="Council tax by band">' + "ABCDEFGH".split("").filter(function (b) { return la.charges[b]; }).map(function (b) {
      return "<li><span>Band " + b + "</span><b>" + pounds(la.charges[b]) + " a year</b></li>";
    }).join("") + "</ul>";
    h += '<p class="ae-src">Average yearly charges in ' + esc(la.council) + ctaxYear(la.year) + ", with the county, police, fire and parish charges included, for two adults before any discounts. Source: Ministry of Housing, Communities and Local Government. Open Government Licence.</p>";
    return h;
  }
  function doStreetCtax() {
    var t = streetSection("__aeCtaxDone");
    if (!t) return;
    getJson("/ae-data/ctax/street?d=" + t.d + "&s=" + t.s).then(function (c) {
      if (!c || ((c.none || c.pending || !c.n) && !(c.la && c.la.charges))) { t.sec.remove(); return; }
      css();
      if (!c.n && c.la.charges.D) glance("ctax", "home", "Council tax, band D", pounds(c.la.charges.D), "a year in " + esc(c.la.council), "council-tax");
      if (!c.n) { t.sec.innerHTML = councilCtaxHtml(c); aeShow(t.sec); return; }
      var order = Object.keys(c.bands).sort(), top = order.slice().sort(function (x, y) { return c.bands[y] - c.bands[x]; })[0];
      glance("ctax", "home", "Council tax", "Band " + esc(top), c.charges && c.charges[top] ? pounds(c.charges[top]) + " a year" : "the most common band here", "council-tax");
      var h = '<h2 id="council-tax">Council tax on ' + esc(c.name) + "</h2>";
      h += "<p>" + (c.bands[top] === c.n ? "All " + c.n + " homes we checked on " + esc(c.name) + " are in <b>band " + esc(top) + "</b>." :
        "Most of the " + c.n + " homes we checked on " + esc(c.name) + " are in <b>band " + esc(top) + "</b>.") +
        (c.council ? " The council is " + esc(c.council) + "." : "") + "</p>";
      h += '<ul class="ae-st" aria-label="Council tax bands">' + order.map(function (b) {
        return "<li><span>Band " + esc(b) + ": " + c.bands[b] + (c.bands[b] === 1 ? " home" : " homes") + "</span><b>" + (c.charges && c.charges[b] ? pounds(c.charges[b]) + " a year" : "") + "</b></li>";
      }).join("") + "</ul>";
      h += '<p class="ae-src">Yearly charges' + ctaxYear(c.year) + " are averages for two adults, before any discounts. Bands from the Valuation Office Agency, for up to two of the street's postcodes.</p>";
      t.sec.innerHTML = h;
      aeShow(t.sec);
    });
  }

  // ---------- Commercial asking rents across our area (/commercial and /auctions/commercial) ----------
  function doComRents() {
    if ((PATH !== "/commercial" && PATH !== "/auctions/commercial") || W.__aeCrDone) return;
    var after = PATH === "/commercial" ? D.querySelector("section.sx-sold") || D.querySelector("main section.px-grey") : D.querySelector("main .au-card");
    if (!after) return;
    W.__aeCrDone = 1;
    getJson("/ae-data/comrents").then(function (v) {
      if (!v || v.none || v.pending || !v.rows || v.rows.length < 4) return;
      css();
      var cell = function (x) { return x ? "£" + (x >= 10 ? n0(x) : x.toFixed(2).replace(/\.00$/, "")) : "<span aria-label=\"not enough adverts\">–</span>"; };
      var t = '<p class="ae-crcap">Average asking rent per square foot a year</p><table class="ae-cr rs-x"><thead><tr><th scope="col">Town centre</th><th scope="col">Offices</th><th scope="col">Shops</th><th scope="col">Industrial</th></tr></thead><tbody>' +
        v.rows.map(function (r) { return '<tr><th scope="row">' + esc(r.town) + "</th><td>" + cell(r.offices) + "</td><td>" + cell(r.retail) + "</td><td>" + cell(r.industrial) + "</td></tr>"; }).join("") + "</tbody></table>";
      var h = '<h2 id="commercial-rents">Commercial rents across our area</h2><p>What landlords are asking for offices, shops and industrial units near each town centre. Rents for a single unit depend on its size, condition and lease terms, so ask us for a figure on yours.</p>' + t +
        '<p class="ae-src">Averages of current asking rents in adverts, ' + esc(monthYear(v.month + "-01")) + '. A dash means there were too few adverts.</p>';
      var box;
      if (PATH === "/commercial") {
        box = D.createElement("section");
        var sx = after.classList.contains("sx-sec");
        box.className = (sx ? "sx-sec " : "") + "ae-d ae-crs";
        box.innerHTML = sx ? '<div class="sx-in">' + h + "</div>" : '<div class="px-band"><div class="px-head"><div>' + h + "</div></div></div>";
      } else {
        box = D.createElement("div");
        box.className = "au-card ae-d ae-crs";
        box.innerHTML = h;
      }
      after.parentNode.insertBefore(box, after.nextSibling);
      track("Commercial rents shown");
    });
  }

  // ---------- Commercial property checks on /commercial and /auctions/commercial (part "comtools") ----------
  // Two small tools: a commercial building's energy rating (non-domestic EPC register, looked up when asked and not
  // kept) with what the letting rules mean for it, and an estimate of the 2026/27 business rates bill from a
  // rateable value. The VOA's rating list may only be used for rating purposes, so we don't copy it: visitors look
  // their value up on GOV.UK and we do the sum.
  var RATES_YEAR = "2026/27";
  // Non-domestic rating multipliers for 2026/27 (HM Treasury and MHCLG, confirmed at Budget 2025), in pounds per
  // pound of rateable value.
  var MULT = { small: 0.432, smallRhl: 0.382, std: 0.480, stdRhl: 0.430, high: 0.508 };
  function ratesFor(rv, rhl, only) {
    var m = rv >= 500000 ? ["high", "the high-value multiplier, for rateable values of £500,000 or more"]
      : rv >= 51000 ? (rhl ? ["stdRhl", "the standard retail, hospitality and leisure multiplier"] : ["std", "the standard multiplier"])
      : (rhl ? ["smallRhl", "the small business retail, hospitality and leisure multiplier"] : ["small", "the small business multiplier"]);
    var mult = MULT[m[0]], gross = rv * mult, relief = 0;
    if (only && rv <= 12000) relief = 1;
    else if (only && rv < 15000) relief = (15000 - rv) / 3000;
    return { mult: mult, word: m[1], gross: gross, relief: relief, net: gross * (1 - relief) };
  }
  function ndBadge(b) {
    var k = String(b || "").replace("+", "");
    return '<span class="ae-gl-band" style="background:' + (BAND_COL[k] || "#C9C4BC") + ";color:" + (BAND_INK[k] || "#1e2328") + '">' + esc(b) + "</span>";
  }
  function ndRules(c) {
    var b = c.band, worse = ND_ORDER.indexOf(b), out = [];
    if (c.expired) out.push(["w", "This certificate expired on " + longDate(c.until) + ". A new one is needed before the building is sold or let."]);
    if (b === "F" || b === "G") out.push(["b", "Below the minimum for letting. Since April 2023 a landlord generally can't let a commercial building rated F or G, or carry on letting it, unless it's improved to E or an exemption is registered."]);
    else if (b === "E") out.push(["w", "Meets today's minimum for letting (E), with no room to spare."]);
    else if (b) out.push(["g", "Meets today's minimum for letting, which is E."]);
    if (c.area > 1000 && worse > ND_ORDER.indexOf("B")) out.push(["w", "The government plans to require B for rented buildings over 1,000 square metres from 2031. That isn't law yet."]);
    return out;
  }
  var ND_ORDER = ["A+", "A", "B", "C", "D", "E", "F", "G"];
  function ndCard(c, one) {
    var lvl = c.band === "F" || c.band === "G" ? "b" : c.band === "E" ? "w" : "g";
    var h = '<div class="ae-vc ae-ndc"><div class="ae-vc-h">' + ndBadge(c.band) + "<span>" + esc(c.line || "This building") + "</span>" + badge(lvl === "b" ? "Can't be let as it is" : lvl === "w" ? "At the minimum" : "Meets the minimum", lvl) + "</div>";
    var bits = [];
    if (c.rating != null) bits.push("Asset rating " + c.rating);
    if (c.area) bits.push(n0(c.area) + " m² (" + n0(c.area * 10.7639) + " sq ft)");
    if (c.use) bits.push(esc(c.use));
    if (bits.length) h += '<p class="ae-vc-sub">' + bits.join(" · ") + "</p>";
    h += "<p>" + (c.expired ? "Certificate from " + esc(longDate(c.date)) + ", now expired." : "Certificate from " + esc(longDate(c.date)) + ", valid until " + esc(longDate(c.until)) + ".") + "</p>";
    if (one || lvl !== "g") h += ndRules(c).map(function (x) { return "<p>" + dot(x[0]) + esc(x[1]) + "</p>"; }).join("");
    if (c.cert) h += '<p class="ae-src"><a href="https://find-energy-certificate.service.gov.uk/energy-certificate/' + encodeURIComponent(c.cert) + '" target="_blank" rel="noopener">See the full certificate on GOV.UK</a></p>';
    return h + "</div>";
  }
  function doComTools() {
    if ((PATH !== "/commercial" && PATH !== "/auctions/commercial") || W.__aeCtDone) return;
    var after = PATH === "/commercial" ? D.querySelector("section.sx-sold") || D.querySelector("main section.px-grey") : D.querySelector("main .au-card");
    if (!after) return;
    W.__aeCtDone = 1;
    css();
    var h = '<h2 id="commercial-checks">Check a commercial property</h2><p>Two quick checks before you buy, sell or let: the building\'s energy rating, and roughly what the business rates will be.</p>' +
      '<div class="ae-cmtg"><div class="ae-cmtk"><div class="ae-vc-h">' + icon("bolt") + "<span>Energy rating</span></div>" +
      '<form class="ae-acf ae-cmt-e" novalidate><div><label for="ae-cmt-pc">Postcode</label><input id="ae-cmt-pc" autocomplete="postal-code" autocapitalize="characters" maxlength="9" placeholder="For example WS13 6EU"></div>' +
      '<div><label for="ae-cmt-a">Unit or building <small>(optional)</small></label><input id="ae-cmt-a" maxlength="60" placeholder="For example Unit 4"></div><button type="submit">Check the rating</button></form>' +
      '<p class="ae-ltm" role="alert" hidden></p><div class="ae-cmt-er" aria-live="polite"></div>' +
      '<p class="ae-src">From the government\'s energy certificate register for commercial buildings. We look it up when you ask and don\'t keep it.</p></div>' +
      '<div class="ae-cmtk"><div class="ae-vc-h">' + icon("pound") + "<span>Business rates " + RATES_YEAR + "</span></div>" +
      '<form class="ae-acf ae-cmt-r" novalidate><div><label for="ae-cmt-rv">Rateable value (£)</label><input id="ae-cmt-rv" inputmode="numeric" maxlength="11" placeholder="For example 14,500"></div>' +
      '<div><label for="ae-cmt-k">What is it used for?</label><select id="ae-cmt-k"><option value="0">Office, industrial or other</option><option value="1">Shop, café, pub, restaurant, hotel, gym or similar</option></select></div>' +
      '<div><label for="ae-cmt-o">Is it the business\'s only property?</label><select id="ae-cmt-o"><option value="1">Yes</option><option value="0">No</option></select></div>' +
      '<button type="submit">Work it out</button></form><p class="ae-ltm" role="alert" hidden></p><div class="ae-cmt-rr" aria-live="polite"></div>' +
      '<p class="ae-src">Find any property\'s rateable value on <a href="https://www.tax.service.gov.uk/business-rates-find/search" target="_blank" rel="noopener">GOV.UK</a>. ' +
      "This is an estimate before transitional relief and other reliefs (charity, empty buildings, the Supporting Small Business scheme). The council's bill is the final figure.</p></div></div>";
    var box;
    if (PATH === "/commercial") { box = D.createElement("section"); box.className = (after.classList.contains("sx-sec") ? "sx-sec " : "") + "ae-d ae-cmt"; box.innerHTML = after.classList.contains("sx-sec") ? '<div class="sx-in">' + h + "</div>" : '<div class="px-band"><div class="px-head"><div>' + h + "</div></div></div>"; }
    else { box = D.createElement("div"); box.className = "au-card ae-d ae-cmt"; box.innerHTML = h; }
    var rents = D.querySelector(".ae-crs");
    var at = rents && rents.parentNode === after.parentNode ? rents : after;
    at.parentNode.insertBefore(box, at.nextSibling);
    // Energy rating
    var fe = box.querySelector(".ae-cmt-e"), me = fe.nextElementSibling, oe = box.querySelector(".ae-cmt-er");
    fe.addEventListener("submit", function (e) {
      e.preventDefault();
      var pc = box.querySelector("#ae-cmt-pc").value.trim().toUpperCase(), a = box.querySelector("#ae-cmt-a").value.trim();
      me.hidden = true;
      if (!/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/.test(pc)) { me.textContent = "Please enter the full postcode, for example WS13 6EU."; me.hidden = false; return; }
      oe.innerHTML = '<p class="ae-src">Checking&hellip;</p>';
      getJson("/ae-data/epc/commercial?pc=" + encodeURIComponent(pc) + (a ? "&a=" + encodeURIComponent(a) : "")).then(function (v) {
        if (!v || v.none) {
          oe.innerHTML = "";
          me.textContent = !v ? "We couldn't check that just now. Please try again." : v.why === "limit" ? "You've checked a lot of buildings today. Please try again tomorrow."
            : v.why === "nomatch" ? "We found " + v.n + " commercial certificate" + (v.n === 1 ? "" : "s") + " at " + v.pc + ", but none matching \u201c" + a + "\u201d. Try leaving the unit or building blank."
            : v.why === "notfound" ? "There's no commercial energy certificate at that postcode. Shops, offices and industrial units need one before they're sold or let, so the building may need one."
            : "We couldn't check that postcode. Please check it and try again.";
          me.hidden = false; return;
        }
        var one = v.items.length === 1;
        oe.innerHTML = (one ? "" : "<p>" + v.n + " commercial certificates at " + esc(v.pc) + (v.n > v.items.length ? ", the first " + v.items.length + " shown" : "") + ". Add the unit or building to narrow it down.</p>") +
          '<div class="ae-ndl">' + v.items.map(function (c) { return ndCard(c, one); }).join("") + "</div>";
        track("Commercial EPC check");
      });
    });
    // Business rates
    var fr = box.querySelector(".ae-cmt-r"), mr = fr.nextElementSibling, or = box.querySelector(".ae-cmt-rr");
    fr.addEventListener("submit", function (e) {
      e.preventDefault();
      var rv = parseFloat(box.querySelector("#ae-cmt-rv").value.replace(/[£,\s]/g, ""));
      mr.hidden = true;
      if (!(rv > 0 && rv < 1e8)) { mr.textContent = "Please enter the rateable value in pounds, for example 14,500."; mr.hidden = false; return; }
      var rhl = box.querySelector("#ae-cmt-k").value === "1", only = box.querySelector("#ae-cmt-o").value === "1";
      var r = ratesFor(Math.round(rv), rhl, only);
      var big = r.net < 0.5 ? "£0" : pounds(r.net);
      var h = '<div class="ae-vc"><div class="ae-vc-big">' + big + " <small>a year</small></div>" +
        '<div class="ae-vc-sub">' + (r.net >= 0.5 ? "About " + pounds(r.net / 12) + " a month over 12 months" : "Small business rate relief covers the whole bill") + "</div>" +
        "<p>Rateable value " + pounds(rv) + " × " + (r.mult * 100).toFixed(1) + "p (" + esc(r.word) + ") = " + pounds(r.gross) + ".</p>";
      if (r.relief >= 1) h += "<p>" + dot("g") + "With a rateable value of £12,000 or less and no other property, small business rate relief takes off the whole bill.</p>";
      else if (r.relief > 0) h += "<p>" + dot("g") + "Small business rate relief takes off " + Math.round(r.relief * 100) + "%, because the value is between £12,000 and £15,000.</p>";
      else if (only && rv < 51000) h += "<p>Small business rate relief stops at a rateable value of £15,000, so none applies here.</p>";
      if (rhl && rv >= 500000) h += "<p>The lower retail, hospitality and leisure rate only applies below £500,000.</p>";
      or.innerHTML = h + "</div>";
      track("Business rates estimate");
    });
    track("Commercial checks shown");
  }

  // ---------- Landlord tools on the lettings pages ----------
  // Each tool fills a placeholder the page provides (<div data-ae-lt="check|lha|town"></div>), or, on the pages
  // below, puts itself in a fixed place. Nothing else on the page changes.
  var LT_CHECK_AT = {
    "/lettings": ["after", "main section#calculators"],
    "/lettings/rental-valuation": ["after", "main section.lrg"],
    "/lettings/guides/epc-rules-landlords-2030": ["before", "main h2#questions"],
    "/lettings/guides/birmingham-landlord-licensing-selective-hmo": ["before", "main h2#questions"],
    "/lettings/guides/stafford-newcastle-under-lyme-hmo-rules": ["before", "main h2#questions"],
  };
  var LT_LHA_AT = { "/lettings/guides/renting-to-tenants-benefits-children": ["before", "main h2#questions"] };
  function ltSpot(kind, table) {
    var ph = D.querySelector('[data-ae-lt="' + kind + '"]:not([data-ae-done])');
    if (ph) { ph.setAttribute("data-ae-done", "1"); W["__aeLt" + kind] = 1; return { ph: ph }; }
    var at = table[PATH];
    if (!at || W["__aeLt" + kind]) return null;
    var el = D.querySelector(at[1]);
    if (!el) return null;
    W["__aeLt" + kind] = 1;
    return { el: el, how: at[0] };
  }
  // Put a finished block in its place: a whole section after another section, or a block inside a guide's column.
  function ltPlace(spot, inner, cls) {
    var box;
    if (spot.ph) { box = D.createElement("div"); box.className = "ae-d " + cls; spot.ph.appendChild(box); }
    else if (spot.how === "after") { box = D.createElement("section"); box.className = "aec-w ae-d " + cls; spot.el.parentNode.insertBefore(box, spot.el.nextSibling); }
    else { box = D.createElement("div"); box.className = "ae-d " + cls; spot.el.parentNode.insertBefore(box, spot.el); }
    box.innerHTML = inner;
    return box;
  }
  function ltMoney(v) { return "£" + (v % 1 ? v.toFixed(2) : n0(v)); }
  var LT_BEDS = ["Room in a shared house", "1 bedroom", "2 bedrooms", "3 bedrooms", "4 bedrooms"];
  function lhaList(r) {
    return '<ul class="ae-st" aria-label="Most Universal Credit counts towards rent each month">' + r.map(function (v, i) {
      return "<li><span>" + LT_BEDS[i] + "</span><b>" + ltMoney(v) + " a month</b></li>";
    }).join("") + "</ul>";
  }
  function lhaSrc(year) {
    return '<p class="ae-src">Local Housing Allowance, the monthly Universal Credit rates for ' + esc(year) + ". Housing benefit uses the same rates worked out by the week. " +
      "The shared room rate applies to most single tenants under 35, and a tenant's own award can be lower. Rate areas don't always follow town or council boundaries: " +
      '<a href="https://lha-direct.voa.gov.uk/search.aspx" rel="noopener" target="_blank">check an address on LHA Direct</a>. Source: Valuation Office Agency and DWP. Open Government Licence.</p>';
  }

  // The rate-area answer for a postcode, drawn into a holder: the area, any neighbour within 150 m, the rates.
  function lhaForm(id) {
    return '<form class="ae-lhf" novalidate><div class="aec-ff"><label for="' + id + '-pc">Check a postcode</label><input id="' + id + '-pc" autocomplete="postal-code" autocapitalize="characters" maxlength="9" placeholder="For example WS13 6EU"></div>' +
      '<button class="aec-b aec-b1" type="submit">Show its rates</button></form><p class="ae-ltm" role="alert" hidden></p>';
  }
  function lhaWire(box, show) {
    var f = box.querySelector(".ae-lhf"), msg = box.querySelector(".ae-lhf + .ae-ltm");
    if (!f) return;
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var pc = f.querySelector("input").value.trim().toUpperCase();
      msg.hidden = true;
      if (!/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/.test(pc)) { msg.textContent = "Please enter the full postcode, for example WS13 6EU."; msg.hidden = false; return; }
      getJson("/ae-data/lt/lha?pc=" + encodeURIComponent(pc)).then(function (v) {
        if (!v || v.none) {
          msg.textContent = v && v.why === "outside" ? "That postcode is outside the area these rates cover. You can check it on LHA Direct." : "We couldn't find that postcode. Please check it and try again.";
          msg.hidden = false; return;
        }
        show("<p><b>" + esc(v.pc) + "</b> is in the <b>" + esc(v.area) + "</b> rate area." + (v.edge ? " It is close to the edge of " + v.edge.map(esc).join(" and ") + ", so check the exact address on LHA Direct." : "") + "</p>" + lhaList(v.r), v);
        track("LHA postcode");
      });
    });
  }

  function doLtCheck() {
    var spot = ltSpot("check", LT_CHECK_AT);
    if (!spot) return;
    var id = "ae-lt" + Math.random().toString(36).slice(2, 7);
    var h = '<div class="ae-ltc-in"><h2 id="' + id + '-t">Check a property you let</h2>' +
      "<p>Its energy rating against the letting rules, its council tax band, and whether it is on the council's licence register for shared houses (HMOs). Free, and no name needed.</p>" +
      '<form class="ae-ltf" novalidate aria-labelledby="' + id + '-t">' +
      '<div class="aec-ff"><label for="' + id + '-pc">Postcode</label><input id="' + id + '-pc" name="postcode" autocomplete="postal-code" autocapitalize="characters" maxlength="9"></div>' +
      '<div class="aec-ff"><label for="' + id + '-a">House number and street</label><input id="' + id + '-a" name="address" autocomplete="address-line1" placeholder="For example 12 High Street"></div>' +
      '<button class="aec-b aec-b1" type="submit">Check this property</button></form>' +
      '<p class="ae-ltm" role="alert" hidden></p><div class="ae-ltr" tabindex="-1" hidden></div></div>';
    var box = ltPlace(spot, h, "ae-ltc");
    var f = box.querySelector("form"), msg = box.querySelector(".ae-ltm"), out = box.querySelector(".ae-ltr");
    soon(); // lets the address finder attach to the new box
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var pc = f.querySelector('input[name="postcode"]').value.trim().toUpperCase(), ai = f.querySelector('input[name="address"]');
      var a = ai.value.trim(), u = ai.getAttribute("data-ae-uprn") || "";
      msg.hidden = true;
      if (!/^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/.test(pc)) { msg.textContent = "Please enter the full postcode, for example WS13 6EU."; msg.hidden = false; return; }
      if (!/\d/.test(a) && !u) { msg.textContent = "Please add the house or flat number and the street, or pick the address from the list."; msg.hidden = false; return; }
      out.hidden = false;
      out.innerHTML = '<p class="ae-ltw">Checking the registers…</p>';
      var qs = "pc=" + encodeURIComponent(pc) + "&a=" + encodeURIComponent(a);
      Promise.all([
        getJson("/ae-data/epc/home?" + qs + "&u=" + encodeURIComponent(u)),
        getJson("/ae-data/ctax/home?" + qs),
        getJson("/ae-data/hmo/home?" + qs),
      ]).then(function (r) {
        out.innerHTML = '<div class="ae-ltg">' + ltEpc(r[0]) + ltCtax(r[1]) + ltHmo(r[2]) + "</div>" +
          '<p class="ae-src">Energy ratings from the government\'s EPC register. Council tax bands from the Valuation Office Agency, with council charges for two adults. HMO licences from councils\' registers, which can be a few months behind. We don\'t keep the address you type. A guide, not legal advice.</p>';
        try { out.focus({ preventScroll: true }); } catch (x) {}
        track("Landlord check");
      });
    });
  }
  function ltCard(head, big, lines, badge) {
    return '<div class="ae-ltk"><div class="ae-ltk-h">' + head + "</div>" + (badge || "") + '<div class="ae-ltk-v">' + big + "</div>" + lines.map(function (l) { return "<p>" + l + "</p>"; }).join("") + "</div>";
  }
  function ltEpc(e) {
    var gov = '<a href="https://www.gov.uk/find-energy-certificate" rel="noopener" target="_blank">find it on GOV.UK</a>';
    if (!e || (!e.band && e.why !== "notfound" && e.why !== "several")) return ltCard("Energy rating", "Not checked", ["We couldn't reach the register just now. You can " + gov + "."]);
    if (e.why === "several") return ltCard("Energy rating", "More than one match", ["Several certificates fit that address. Pick it from the list as you type, or " + gov + "."]);
    if (!e.band) return ltCard("Energy rating", "No certificate found", ["We couldn't match a certificate to this address. You need a valid one, rated E or better, before you advertise the home or start a tenancy. If it has one, " + gov + "."]);
    var b = e.band, L = [];
    L.push(e.expired ? "<b>The certificate ran out in " + monthYear(e.until) + ".</b> You need a valid one before you advertise the home or start a new tenancy." : "Certificate valid until " + monthYear(e.until) + ".");
    if (b === "F" || b === "G") L.push("<b>Below the legal minimum.</b> Since April 2020 a home rated F or G can't be let, to a new or an existing tenant, unless an exemption is registered.");
    else if (b === "D" || b === "E") L.push("<b>Meets today's minimum of E.</b> Under the government's plan, every rented home must reach C by 1 October 2030, with spending capped at £10,000 a home.");
    else L.push("<b>Meets today's minimum, and the C planned for 2030.</b> Under the plan, a C or better on a certificate made before 1 October 2029 counts until that certificate runs out." + (e.until && e.until < "2030-10-01" && !e.expired ? " This one runs out in " + monthYear(e.until) + "." : ""));
    if (e.potential && e.potential !== b && "ABCDEFG".indexOf(e.potential) < "ABCDEFG".indexOf(b)) L.push("The certificate says it could reach " + e.potential + " with the improvements it lists.");
    if (e.cert) L.push('<a href="https://find-energy-certificate.service.gov.uk/energy-certificate/' + encodeURIComponent(e.cert) + '" target="_blank" rel="noopener">See the certificate on GOV.UK</a>');
    var badge = '<div class="ae-ltb" style="background:' + BAND_COL[b] + ";color:" + BAND_INK[b] + '" aria-hidden="true">' + b + "</div>";
    return ltCard("Energy rating", "Rated " + b, L, badge);
  }
  function ltCtax(c) {
    var gov = '<a href="https://www.gov.uk/council-tax-bands" rel="noopener" target="_blank">check the band on GOV.UK</a>';
    var tail = "Tenants usually pay it. You pay while the home is empty, and for most shared houses let room by room.";
    if (!c || c.none) return ltCard("Council tax", "Not checked", ["We couldn't look this up just now. You can " + gov + "."]);
    var keys = Object.keys(c.bands || {}).sort(), band = c.band || (keys.length === 1 ? keys[0] : "");
    if (band) {
      var L = [];
      if (!c.band) L.push("Every home we found at this postcode is in band " + esc(band) + ".");
      if (c.charges && c.charges[band]) L.push("About <b>" + pounds(c.charges[band]) + " a year</b> with " + esc(c.council) + ctaxYear(c.year) + ", before any discounts.");
      L.push(tail);
      return ltCard("Council tax", "Band " + esc(band), L, '<div class="ae-ltb ae-ltb-c" aria-hidden="true">' + esc(band) + "</div>");
    }
    if (!keys.length) return ltCard("Council tax", "Not found", ["We couldn't find bands for this postcode. You can " + gov + "."]);
    return ltCard("Council tax", "Band " + esc(keys[0]) + (keys.length > 1 ? " to " + esc(keys[keys.length - 1]) : ""), ["We couldn't match the exact address, but homes at this postcode are in these bands. You can " + gov + ".", tail]);
  }
  function ltHmo(h) {
    var why = "A licence is needed when five or more people from two or more households share a home. Some councils also license smaller shared houses, or every rented home in certain streets.";
    if (!h || h.none) return ltCard("HMO licence", "Not checked", ["We couldn't check the register just now. Your council's website has its register."]);
    var near = h.near ? (h.more ? "At least " : "") + h.near + " licensed shared " + (h.near === 1 ? "house is" : "houses are") + " within a quarter of a mile." : "No licensed shared houses within a quarter of a mile.";
    if (h.listed === true) {
      var L = [];
      if (h.occ) L.push("Licensed for up to <b>" + h.occ + " people</b>.");
      if (h.until) L.push(h.ended ? "The register shows the licence ended on " + longDate(h.until) + ". Registers are often slow to show renewals, so check with the council." : "Licence runs until " + longDate(h.until) + ".");
      L.push(near);
      return ltCard("HMO licence", "On the register", L);
    }
    if (h.listed === false) return ltCard("HMO licence", "Not on the register", [why, near]);
    return ltCard("HMO licence", "Couldn't tell", [h.many ? "There are more than ten licensed shared houses within a few doors, so check the council's own register." : "Add the house number to check the register.", why]);
  }

  function doLtTown() {
    var m = /^\/lettings\/letting-agents-([a-z-]+)$/.exec(PATH);
    var ph = D.querySelector('[data-ae-lt="town"]:not([data-ae-done])');
    if ((!m && !ph) || (!ph && W.__aeLttown)) return;
    var before = ph ? null : D.querySelector("main h2#licence") || D.querySelector("main h2#service");
    if (!ph && !before) return;
    if (ph) ph.setAttribute("data-ae-done", "1");
    W.__aeLttown = 1;
    var slug = ph ? ph.getAttribute("data-town") || (m && m[1]) : m[1];
    getJson("/ae-data/lt/town?t=" + encodeURIComponent(slug || "")).then(function (t) {
      if (!t || !t.lha) return;
      var nm = esc(t.name), h = '<h2 id="housing-benefit">Housing benefit rates in ' + nm + "</h2>";
      h += "<p>" + nm + " is in the <b>" + esc(t.area) + "</b> rate area. These are the most that Universal Credit counts towards a tenant's rent each month, by the size of home they are allowed. They have been frozen at " + esc(t.since) + " levels, so in many streets they fall short of the asking rent.</p>";
      h += '<div class="ae-lhl">' + lhaList(t.lha) + "</div>" + lhaForm("ae-lht") + lhaSrc(t.year);
      var d = t.demand;
      if (d) {
        h += '<h2 id="demand">How quickly homes let in ' + nm + "</h2>";
        h += '<div class="ae-tiles">' +
          '<div class="ae-tile"><b>' + n0(d.days) + " days</b><span>typical time a home stays advertised</span></div>" +
          (d.letPct != null && d.forRent ? '<div class="ae-tile"><b>' + n0(d.letPct) + "%</b><span>of the " + n0(d.forRent) + " homes advertised are already let agreed</span></div>" : "") +
          (d.perMonth ? '<div class="ae-tile"><b>' + n0(d.perMonth) + "</b><span>homes let a month, roughly</span></div>" : "") +
          (d.months ? '<div class="ae-tile"><b>' + (+d.months).toFixed(1) + " months</b><span>to let every advertised home at that pace</span></div>" : "") + "</div>";
        var rt = String(d.rating || "").toLowerCase();
        var word = /landlord/.test(rt) ? "Homes are letting quickly: more tenants are looking than there are homes to rent." :
          /tenant/.test(rt) ? "Tenants have plenty of choice at the moment, so price and presentation matter." :
          /balanced/.test(rt) ? "Supply and demand are fairly balanced at the moment." : "";
        if (word) h += "<p>" + word + "</p>";
        h += '<p class="ae-src">From homes advertised to let on the main property portals ' + (d.by === "town" ? "around the centre of " + nm : "in " + esc(d.by)) + ", " + esc(monthYear(d.at)) + ".</p>";
      }
      if (on("rooms") && t.rooms && t.rooms.rooms) h += '<h2 id="room-rents">Room rents in shared houses in ' + nm + "</h2>" + roomsHtml(t.rooms, nm);
      var box = D.createElement("div");
      box.className = "ae-d ae-ltt";
      box.innerHTML = h;
      if (ph) ph.appendChild(box); else before.parentNode.insertBefore(box, before);
      lhaWire(box, function (html) { box.querySelector(".ae-lhl").innerHTML = html; });
      track("Lettings town data");
    });
  }

  // ---------- Room rents in shared houses, and the instant rent estimate ----------
  var ROOM_WORD = { de: "Double room with en suite", ds: "Double room, shared bathroom", se: "Single room with en suite", ss: "Single room, shared bathroom" };
  function roomsHtml(v, place) {
    var ks = ["de", "ds", "se", "ss"].filter(function (k) { return v.rooms[k]; });
    var lo = Math.min.apply(null, ks.map(function (k) { return v.rooms[k][1]; })), hi = Math.max.apply(null, ks.map(function (k) { return v.rooms[k][2]; }));
    var span = Math.max(1, hi - lo), pos = function (x) { return Math.round(((x - lo) / span) * 100); };
    var tiles = ks.map(function (k) {
      var r = v.rooms[k];
      return '<div class="ae-rt">' + icon("bed") + '<div class="ae-rt-k">' + ROOM_WORD[k] + '</div><div class="ae-vc-big">£' + n0(r[0]) + '<small> a week</small></div><div class="ae-vc-sub">about £' + n0(Math.round(r[0] * 52 / 12)) + " a month</div>" +
        '<div class="ae-rg" role="img" aria-label="Most between £' + r[1] + " and £" + r[2] + ' a week"><span class="ae-rg-s" style="left:' + pos(r[1]) + "%;width:" + Math.max(2, pos(r[2]) - pos(r[1])) + '%"></span><span class="ae-rg-d" style="left:' + pos(r[0]) + '%"></span></div>' +
        '<div class="ae-rg-l">Most rooms £' + n0(r[1]) + " to £" + n0(r[2]) + " a week</div></div>";
    }).join("");
    var n = ks.reduce(function (a, k) { return a + v.rooms[k][3]; }, 0);
    return '<div class="ae-rts">' + tiles + "</div>" +
      (v.bills != null ? '<p class="ae-vc-b">' + badge(n0(v.bills) + "% include bills", "o") + " so compare like with like when you set a rent.</p>" : "") +
      '<p class="ae-src">Average asking rents from ' + n0(n) + " rooms advertised to let in " + esc(v.d || place) + ", " + esc(monthYear(v.at)) + ". Room types with too few adverts are left out.</p>";
  }
  var LT_ROOMS_AT = {
    "/lettings/guides/birmingham-landlord-licensing-selective-hmo": ["before", "main h2#questions"],
    "/lettings/guides/stafford-newcastle-under-lyme-hmo-rules": ["before", "main h2#questions"],
    "/lettings/guides/stoke-on-trent-hmo-rules-landlords": ["before", "main h2#questions"],
    "/lettings/guides/walsall-hmo-licensing-landlords": ["before", "main h2#questions"],
    "/lettings/guides/wolverhampton-hmo-rules-landlords": ["before", "main h2#questions"],
  };
  function doLtRooms() {
    var spot = ltSpot("rooms", LT_ROOMS_AT);
    if (!spot) return;
    var h = '<h2 id="room-rents">Room rents in shared houses near you</h2><p>What rooms in shared houses are advertised for around a postcode, by type of room.</p>' +
      '<form class="ae-acf" novalidate><div><label for="ae-rr-pc">Postcode</label><input id="ae-rr-pc" autocomplete="postal-code" autocapitalize="characters" maxlength="9" placeholder="For example ST4 2DF"></div><button type="submit">Show room rents</button></form>' +
      '<p class="ae-ltm" role="alert" hidden></p><div class="ae-rrr" aria-live="polite"></div>';
    var box = ltPlace(spot, h, "ae-rrw");
    var f = box.querySelector("form"), msg = box.querySelector(".ae-ltm"), out = box.querySelector(".ae-rrr");
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var pc = f.querySelector("input").value.trim().toUpperCase();
      msg.hidden = true;
      if (!/^[A-Z]{1,2}\d[A-Z\d]?(\s*\d[A-Z]{2})?$/.test(pc)) { msg.textContent = "Please enter a postcode, for example ST4 2DF."; msg.hidden = false; return; }
      out.innerHTML = '<p class="ae-src">Checking&hellip;</p>';
      getJson("/ae-data/lt/rooms?pc=" + encodeURIComponent(pc)).then(function (v) {
        out.innerHTML = "";
        if (!v || v.none) {
          msg.textContent = v && v.why === "outside" ? "That postcode is outside the area we cover." : v && v.why === "few" ? "There aren't enough rooms advertised around that postcode to give a fair figure." : "We couldn't get the figures just now. Please try again later.";
          msg.hidden = false; return;
        }
        out.innerHTML = roomsHtml(v, pc);
        track("Room rents");
      });
    });
  }
  var RV_TYPES = { "Terraced house": "T", "Semi-detached house": "S", "Detached house": "D", "Bungalow": "B", "Flat or maisonette": "F", "Shared house (HMO)": "H" };
  var RV_CONDS = { "Recently refurbished": "R", "Good": "G", "Dated but tidy": "D", "Needs work": "N" };
  var RV_WORD = { "terraced_house": "terraced house", "semi-detached_house": "semi-detached house", "detached_house": "detached house", "flat": "flat" };
  function doLtRent() {
    if (PATH !== "/lettings/rental-valuation") return;
    var done = D.getElementById("aec-done");
    if (!done || done.hidden || done.getAttribute("data-ae-rent")) return;
    done.setAttribute("data-ae-rent", "1");
    function val(id) { var x = D.getElementById(id); return x ? String(x.value || "").trim() : ""; }
    function txt(id) { var x = D.getElementById(id); return x && x.options ? x.options[x.selectedIndex].text : ""; }
    var pc = val("aec-pc").toUpperCase(), type = RV_TYPES[txt("aec-type")];
    if (!pc || !type) return;
    var box = D.createElement("div");
    box.className = "ae-d ae-rv";
    function show(h) { box.innerHTML = h; var p = done.querySelector("p"); if (p && p.nextSibling) done.insertBefore(box, p.nextSibling); else done.appendChild(box); }
    if (type === "H") {
      getJson("/ae-data/lt/rooms?pc=" + encodeURIComponent(pc)).then(function (v) {
        if (v && !v.none) { show("<h4>Room rents near you, while you wait</h4>" + roomsHtml(v, pc)); track("Rent estimate shown"); }
      });
      return;
    }
    var beds = txt("aec-beds"), b = beds === "Studio" ? 0 : parseInt(beds, 10) || 2;
    var q = "pc=" + encodeURIComponent(pc) + "&a=" + encodeURIComponent(val("aec-addr")) + "&type=" + type + "&beds=" + b + "&cond=" + (RV_CONDS[txt("aec-cond")] || "G");
    getJson("/ae-data/lt/rent?" + q).then(function (v) {
      if (!v || v.none || !v.month) return;
      var u = v.used, home = (u.bedrooms ? u.bedrooms + "-bedroom " : "studio ") + (RV_WORD[u.property_type] || "home");
      var used = [
        "about " + n0(u.internal_area) + " sq ft of floor space (" + (v.areaFrom === "epc" ? "from its energy certificate" : "typical for a home this size, as we couldn't match its energy certificate") + ")",
        "built " + (u.construction_date === "pre_1914" ? "before 1914" : u.construction_date === "2000_onwards" ? "since 2000" : "between 1914 and 2000") + (v.ageFrom === "epc" ? " (from the certificate)" : " (our assumption)"),
        u.bathrooms + (u.bathrooms === 1 ? " bathroom" : " bathrooms"),
        u.outdoor_space === "garden" ? "a garden" : "no garden",
        u.off_street_parking ? u.off_street_parking + " parking space" : "no off-road parking",
      ];
      show("<div class=\"ae-vc-h\">" + icon("pound") + "<span>Your instant estimate</span></div><p class=\"ae-rv-big\">About <b>£" + n0(v.month) + " a month</b> <span>(£" + n0(v.week) + " a week)</span></p><p class=\"ae-vc-b\">" + badge("Computer estimate", "o") + "</p>" +
        "<p>For a " + esc(home) + " in " + esc(v.pc) + ". It assumes " + used.slice(0, -1).join(", ") + " and " + used[used.length - 1] + ".</p>" +
        "<p>We'll still look at the property's details and send you our own view, which takes in what a computer model can't see.</p>" +
        '<p class="ae-src">A computer estimate based on homes advertised to let nearby. It is not a valuation or a guarantee of rent.</p>');
      track("Rent estimate shown");
    });
  }

  // ---------- Investor sign-up: email me tenanted homes we list or auction (a buyer entry, same route as /register) ----------
  var TS_KEY = "0x4AAAAAAGbGdV-0Ls9gjPTq";
  function whenTs(g) {
    if (W.turnstile && W.turnstile.render) return g();
    (W.__aeLbQ = W.__aeLbQ || []).push(g);
    if (W.__aeLbTsJs) return; W.__aeLbTsJs = 1;
    W.__aeLbTs = function () { var q = W.__aeLbQ || []; W.__aeLbQ = []; q.forEach(function (x) { try { x(); } catch (e) {} }); };
    var sc = D.createElement("script"); sc.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__aeLbTs"; sc.async = true; D.head.appendChild(sc);
  }
  var INV_AT = { "/lettings": ["after", "main section#guides"], "/landlords-and-investors": ["before", "main h2#l7"] };
  var INV_BUDGETS = ["Up to £100,000", "Up to £150,000", "Up to £200,000", "Up to £250,000", "Up to £300,000", "Up to £400,000", "Up to £500,000", "Up to £750,000", "£750,000+"];
  function doInvestor() {
    var spot = ltSpot("investor", INV_AT);
    if (!spot) return;
    var id = "ae-inv" + Math.random().toString(36).slice(2, 6);
    function fld(n, label, type, ac, extra) { return '<div class="ae-invf"><label for="' + id + n + '">' + label + '</label><input id="' + id + n + '" name="' + n + '" type="' + type + '" autocomplete="' + ac + '"' + (extra || "") + "></div>"; }
    var h = '<div class="ae-inv">' + icon("home") + '<div class="ae-inv-b"><h2 id="tenanted-homes">Tenanted homes for investors</h2>' +
      "<p>Want a home that comes with a tenant already paying rent? Leave your details and we'll email you when we list or auction one in the areas you choose. We've just opened, so there aren't any yet.</p>" +
      '<form class="ae-invform" novalidate>' + fld("name", "Full name", "text", "name") + fld("email", "Email", "email", "email") + fld("phone", "Phone", "tel", "tel") +
      fld("areas", "Areas you're interested in", "text", "off", ' placeholder="For example Stoke, Walsall"') +
      '<div class="ae-invf"><label for="' + id + 'budget">Budget</label><select id="' + id + 'budget" name="budget"><option value="">Choose</option>' + INV_BUDGETS.map(function (x) { return "<option>" + x + "</option>"; }).join("") + "</select></div>" +
      '<div class="ae-invhp" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>' +
      '<p class="ae-invc">We\'ll use your details to email you tenanted homes we list or auction, and you can ask us to stop at any time. See our <a href="/privacy">privacy notice</a>.</p>' +
      '<div class="ae-ts"></div><p class="ae-ltm" role="alert" hidden></p><button type="submit">Email me tenanted homes</button></form></div></div>';
    var box = ltPlace(spot, h, "ae-invw");
    var f = box.querySelector("form"), msg = box.querySelector(".ae-ltm"), tsb = box.querySelector(".ae-ts");
    function renderTs() {
      if (tsb.__w != null || tsb.__q) return; tsb.__q = 1;
      whenTs(function () { try { tsb.__w = W.turnstile.render(tsb, { sitekey: TS_KEY, size: "flexible", appearance: "interaction-only", callback: function (t) { f.__tok = t; }, "expired-callback": function () { f.__tok = ""; }, "error-callback": function () { f.__tok = ""; } }); } catch (e) {} });
    }
    f.addEventListener("focusin", renderTs);
    function v(n) { return String((f.elements[n] || {}).value || "").trim(); }
    function say(t) { msg.textContent = t; msg.hidden = !t; }
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      if (f.__busy) return;
      if (!v("name") || !v("areas")) return say("Please give your name and at least one area.");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v("email"))) return say("Please check your email address.");
      if (v("phone").replace(/\D/g, "").length < 10) return say("Please check your phone number.");
      say(""); renderTs(); f.__busy = 1;
      var btn = f.querySelector("button"), lab = btn.textContent; btn.disabled = true; btn.textContent = "Sending...";
      function fail(t) { f.__busy = 0; btn.disabled = false; btn.textContent = lab; say(t); }
      var t0 = Date.now();
      (function wait() {
        var tok = f.__tok;
        if (!tok && W.turnstile && tsb.__w != null) { try { tok = W.turnstile.getResponse(tsb.__w); } catch (x) {} }
        if (!tok) { if (Date.now() - t0 > 12000) return fail("Please complete the security check above the button, then press it again."); return setTimeout(wait, 150); }
        var fd = new FormData();
        fd.append("form", "buyer");
        ["name", "phone", "email", "areas", "budget", "website"].forEach(function (n) { fd.append(n, v(n)); });
        fd.append("type", "Investment"); fd.append("position", "Landlord or investor"); fd.append("route", "Both");
        fd.append("notes", "INVESTOR ALERTS: email tenanted homes we list or auction. Sent from the form on " + PATH);
        fd.append("cf-turnstile-response", tok);
        fetch("/register/submit", { method: "POST", body: fd }).then(function (x) { return x.json(); }).then(function (j) {
          if (!j || !j.ok) throw new Error((j && j.error) || "error");
          var first = v("name").split(/\s+/)[0];
          f.outerHTML = '<p class="ae-invdone" role="status" tabindex="-1"><b>Thank you' + (first ? ", " + esc(first) : "") + ".</b> We'll email you when we have a tenanted home in the areas you chose.</p>";
          track("Investor alerts sign-up");
        }).catch(function (err) {
          f.__tok = ""; try { W.turnstile.reset(tsb.__w); } catch (x) {}
          fail(String(err && err.message).indexOf("check") > -1 ? "Please complete the security check and try again." : "Sorry, that did not send. Please try again, or call us on 0121 815 0208.");
        });
      })();
    });
  }

  function doLtLha() {
    var spot = ltSpot("lha", LT_LHA_AT);
    if (!spot) return;
    getJson("/ae-data/lt/lha").then(function (v) {
      if (!v || !v.groups) return;
      var id = "ae-lha" + Math.random().toString(36).slice(2, 7), first = v.groups[0].areas[0];
      var opts = v.groups.map(function (g) {
        return '<optgroup label="' + esc(g.county) + '">' + g.areas.map(function (a) { return "<option>" + esc(a.name) + "</option>"; }).join("") + "</optgroup>";
      }).join("");
      var h = '<h2 id="housing-benefit-rates">Housing benefit rates near you</h2><p>The most that Universal Credit counts towards a tenant\'s rent each month depends on the rate area the home is in. Enter a postcode, or pick an area. The rates have been frozen at ' + esc(v.since) + " levels.</p>" +
        '<div class="ae-lhrow">' + lhaForm(id) + '<div class="aec-ff ae-lhs"><label for="' + id + '">Or pick a rate area</label><select id="' + id + '">' + opts + "</select></div></div>" +
        '<div class="ae-lhl"><p>The <b>' + esc(first.name) + "</b> rate area.</p>" + lhaList(first.r) + "</div>" + lhaSrc(v.year);
      var box = ltPlace(spot, h, "ae-ltl");
      lhaWire(box, function (html, a) {
        box.querySelector(".ae-lhl").innerHTML = html;
        var sel = box.querySelector("select");
        if ([].some.call(sel.options, function (o) { return o.text === a.area; })) sel.value = a.area;
      });
      var all = {};
      v.groups.forEach(function (g) { g.areas.forEach(function (a) { all[a.name] = a.r; }); });
      box.querySelector("select").addEventListener("change", function (e) { box.querySelector(".ae-lhl").innerHTML = "<p>The <b>" + esc(e.target.value) + "</b> rate area.</p>" + lhaList(all[e.target.value] || first.r); });
    });
  }

  // ---------- Drive times (part "drive"): Birmingham, the airport and the nearest motorway, clear roads ----------
  function mins(n) { n = Math.round(n); return n >= 60 ? Math.floor(n / 60) + " hr" + (n % 60 ? " " + (n % 60) + " min" : "") : n + " min"; }
  function minsBig(n) { n = Math.round(n); return n >= 60 ? Math.floor(n / 60) + "<small> hr</small>" + (n % 60 ? " " + (n % 60) + "<small> min</small>" : "") : n + "<small> min</small>"; }
  function driveHtml(v, from) {
    var card = function (label, n, note) {
      return '<div class="ae-rt">' + icon("car") + '<p class="ae-rt-k">' + label + '</p><div class="ae-vc-big">' + minsBig(n) + "</div>" + (note ? '<p class="ae-vc-sub">' + note + "</p>" : "") + "</div>";
    };
    var h = '<h2 id="drive-times">Drive times from ' + esc(from) + "</h2><p>How long the drive takes by car with clear roads. Allow longer at rush hour.</p>" +
      '<div class="ae-rts ae-drv">' + card("Birmingham city centre", v.city, "to New Street station") + card("Birmingham Airport", v.air, "") + card("Nearest motorway", v.mway, esc(v.j)) + "</div>";
    return h + '<p class="ae-src">Worked out from OpenStreetMap road data with the OSRM route planner, from the middle of the postcode sector, so a single home may be a minute or two either way. Times assume no traffic. Road data © OpenStreetMap contributors, ODbL.</p>';
  }
  function doStreetDrive() {
    var t = streetSection("__aeDriveDone");
    if (!t) return;
    getJson("/ae-data/drive/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || !(v.city > 0)) { t.sec.remove(); return; }
      css();
      t.sec.innerHTML = driveHtml(v, v.name);
      glance("drive", "car", "Birmingham by car", minsBig(v.city), esc(v.j) + " in " + mins(v.mway), "drive-times");
      aeShow(t.sec);
      track("Drive times shown");
    });
  }
  function doDrive() {
    var holder = areaSlot("drive-times");
    if (!holder) return;
    getJson("/ae-data/drive?p=" + encodeURIComponent(PATH)).then(function (v) {
      if (!v || v.none || !(v.city > 0)) { holder.remove(); return; }
      var h = driveHtml(v, v.name).replace(/^<h2 id="drive-times">[^<]*<\/h2>/, "");
      fillSlot(holder, "drive-times", "Drive times from " + esc(v.name), h);
    });
  }

  // ---------- Street "at a glance" panel (part "glance") ----------
  // A dark band of tiles near the top of a street page, one per data box, each linking down to its box. Tiles fill in
  // as each box's data arrives, always in the same order; the band shows once three tiles are in.
  var GL_ORDER = ["sqf", "bb", "energy", "flood", "transport", "drive", "ctax", "noise", "tenure", "planning", "nearby"];
  function glancePanel() {
    if (W.__aeGlance !== undefined) return;
    W.__aeGlance = null;
    var m = /^\/house-prices\/([a-z0-9]+)\/([a-z0-9-]+)$/i.exec(PATH);
    var at = m && D.getElementById("sales");
    if (!at || !D.getElementById("selling")) return;
    var h1 = D.querySelector("h1"), name = h1 ? String(h1.textContent).split(",")[0].trim() : "";
    if (!name || name.length > 60) name = "This street";
    var box = D.createElement("section");
    box.className = "ae-gl";
    box.hidden = true;
    box.setAttribute("aria-label", name + " at a glance");
    box.innerHTML = '<div class="ae-gl-k">' + esc(name) + ' at a glance</div><div class="ae-gl-g">' +
      GL_ORDER.map(function (k) { return '<a class="ae-gl-t" data-k="' + k + '" hidden></a>'; }).join("") +
      '</div><p class="ae-gl-f">Tap a tile for the details further down this page.</p>';
    at.parentNode.insertBefore(box, at);
    W.__aeGlance = box;
  }
  function glance(k, ic, label, big, note, id) {
    var box = W.__aeGlance;
    if (!box || !on("glance")) return;
    var t = box.querySelector('[data-k="' + k + '"]');
    if (!t) return;
    t.href = "#" + id;
    t.innerHTML = icon(ic) + '<span class="ae-gl-l">' + label + "</span><b>" + big + "</b>" + (note ? "<small>" + note + "</small>" : "");
    t.hidden = false;
    if (box.hidden && box.querySelectorAll(".ae-gl-t:not([hidden])").length >= 3) aeShow(box);
  }
  function capFirst(s) { s = String(s || ""); return s.charAt(0).toUpperCase() + s.slice(1); }

  // ---------- Broadband for every postcode (Ofcom Connected Nations 2026; part "bbpc") ----------
  // An HD film is about 5 GB: how long it takes at each speed, to make the numbers mean something.
  var BB_ROWS = [["gig", "Gigabit", "1,000 Mbps", "an HD film downloads in under a minute"],
    ["u300", "Ultrafast", "300 Mbps or more", "an HD film in about 2 minutes"],
    ["sf", "Superfast", "30 Mbps or more", "an HD film in about 20 minutes"]];
  function bbLevel(v) { return v.gig >= 50 ? ["g", "Gigabit"] : v.u300 >= 50 ? ["g", "Ultrafast"] : v.sf >= 50 ? ["w", "Superfast"] : ["b", "Slower than superfast"]; }
  function bbLadder(v) {
    return '<div class="ae-bbl">' + BB_ROWS.map(function (r) {
      var p = Math.max(0, Math.min(100, v[r[0]]));
      return '<div class="ae-bbr"><div class="ae-bbn"><b>' + r[1] + "</b><span>" + r[2] + '</span></div><div class="ae-bbm"><i><em style="width:' + p + '%"></em></i><small>' + capFirst(r[3]) + '</small></div><div class="ae-bbp">' + p + "%</div></div>";
    }).join("") + "</div>";
  }
  var BB_SRC = '<p class="ae-src">The share of addresses at each postcode that can get each speed, from Ofcom Connected Nations 2026 (coverage at July 2026), Open Government Licence. What you actually get depends on the package you buy. To check one address, use <a href="https://checker.ofcom.org.uk/" target="_blank" rel="noopener">Ofcom\'s broadband checker</a>.</p>';
  function bbResult(v) {
    var l = bbLevel(v.v);
    var h = '<div class="ae-bbx"><div class="ae-vc-h">' + icon("wifi") + "<span>" + esc(v.pc) + "</span>" + badge(l[1], l[0]) + "</div>";
    h += "<p>" + (v.v.gig >= 99.5 ? "Every address at " + esc(v.pc) + " can get gigabit broadband." :
      v.v.gig > 0 ? v.v.gig + "% of addresses at " + esc(v.pc) + " can get gigabit broadband." :
      "Gigabit broadband hasn't reached " + esc(v.pc) + " yet. " + (v.v.sf >= 99.5 ? "Every address can get superfast." : v.v.sf + "% of addresses can get superfast.")) +
      (v.v.nod > 0 ? " " + v.v.nod + "% can't get a decent 10 Mbps service from a fixed line." : "") + "</p>";
    h += bbLadder(v.v);
    if (v.area) h += '<p class="ae-src" style="margin-top:6px">Across ' + esc(v.d) + ", gigabit reaches " + v.area.gig + "% of addresses on average.</p>";
    return h + "</div>";
  }
  function bbChecker(host, title) {
    if (!host || host.querySelector(".ae-bbc")) return;
    var w = D.createElement("div");
    w.className = "ae-bbc";
    var id = "ae-bbpc-" + Math.random().toString(36).slice(2, 7);
    w.innerHTML = (title ? "<h3>" + title + "</h3>" : "") + '<form class="ae-acf" novalidate><div><label for="' + id + '">Postcode</label><input id="' + id + '" autocomplete="postal-code" placeholder="For example WS13 6EU" maxlength="9"></div><button type="submit">Check broadband</button></form><div class="ae-bbo" aria-live="polite"></div>';
    host.appendChild(w);
    var out = w.querySelector(".ae-bbo");
    w.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var pc = w.querySelector("input").value.trim();
      if (!/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(pc)) { out.innerHTML = '<p class="ae-ltm">Please type a full postcode, like WS13 6EU.</p>'; return; }
      out.innerHTML = '<p class="ae-ltw">Checking…</p>';
      getJson("/ae-data/bb/pc?pc=" + encodeURIComponent(pc)).then(function (v) {
        if (v && v.v) { out.innerHTML = bbResult(v); track("Broadband checked"); return; }
        var why = v && v.why;
        out.innerHTML = '<p class="ae-ltw">' + (why === "area" ? "That postcode is outside the areas we cover. " : why === "unknown" ? "We don't have Ofcom figures for that postcode. It may be new or business only. " : "Sorry, that didn't work. ") +
          'You can check any address on <a href="https://checker.ofcom.org.uk/" target="_blank" rel="noopener">Ofcom\'s broadband checker</a>.</p>';
      });
    });
  }
  function doStreetBB() {
    var t = streetSection("__aeBBDone");
    if (!t) return;
    getJson("/ae-data/bb/street?d=" + t.d + "&s=" + t.s).then(function (v) {
      if (!v || v.none || !v.all) { t.sec.remove(); return; }
      css();
      var nm = esc(v.name), a = v.all;
      var h = '<h2 id="broadband">Broadband on ' + nm + "</h2>";
      h += "<p>" + (a.gig >= 99.5 ? "<b>Every address</b> on " + nm + " can get gigabit broadband, the fastest kind." :
        a.gig >= 1 ? "<b>" + a.gig + "% of addresses</b> on " + nm + " can get gigabit broadband, the fastest kind." :
        "Gigabit broadband hasn't reached " + nm + " yet, but " + (a.sf >= 99.5 ? "every address" : a.sf + "% of addresses") + " can get superfast broadband of 30 Mbps or more.") +
        (v.area ? " Across " + esc(v.d) + " it's " + v.area.gig + "%." : "") + "</p>";
      h += bbLadder(a);
      if (v.pcs.length > 1) {
        h += '<p class="ae-bbk">By postcode</p><ul class="ae-bbch">' + v.pcs.map(function (p) {
          var l = bbLevel(p);
          return "<li>" + dot(l[0]) + "<b>" + esc(p.pc) + "</b> " + l[1] + "</li>";
        }).join("") + "</ul>";
        if (v.more) h += '<p class="ae-src" style="margin-top:4px">And ' + v.more + " more postcodes.</p>";
      }
      h += "<div data-ae-bbc></div>" + BB_SRC;
      t.sec.innerHTML = h;
      bbChecker(t.sec.querySelector("[data-ae-bbc]"), "Check another postcode");
      aeShow(t.sec);
      glance("bb", "wifi", "Gigabit broadband", a.gig + "%", "of addresses can get it", "broadband");
    });
  }
  function doBBTools() {
    var spot = D.querySelector("[data-ae-bb-tool]");
    if (spot && !spot.getAttribute("data-ae-done")) { spot.setAttribute("data-ae-done", "1"); css(); bbChecker(spot, "Check broadband for any postcode"); }
  }

  // ---------- Planning applications near a street or postcode (part "planapps") ----------
  var PA_WORD = { a: ["Approved", "g"], r: ["Refused", "b"], w: ["Withdrawn", "n"], p: ["Waiting for a decision", "w"], o: ["Decided", "n"] };
  function monShort(iso) { var p = String(iso || "").split("-"); return p.length >= 2 ? MONTHS[+p[1] - 1].slice(0, 3) + " " + p[0] : ""; }
  function planHtml(v, where) {
    if (!v || v.pending) return '<p class="ae-ltw">We\'ve had a lot of lookups today. Please try again tomorrow, or <a href="https://wa.me/441218150208" class="ae-wa-btn" target="_blank" rel="noopener">WhatsApp us</a> and we\'ll look it up for you.</p>';
    if (v.why === "area") return '<p class="ae-ltw">That postcode is outside the areas we cover.</p>';
    if (v.none || !v.items || !v.items.length) return '<p class="ae-ltw">No planning applications were found within a quarter of a mile of ' + esc(where) + " in the last two years.</p>";
    var chips = [];
    if (v.a) chips.push(badge(v.a + " approved", "g"));
    if (v.r) chips.push(badge(v.r + " refused", "b"));
    if (v.p) chips.push(badge(v.p + " waiting", "w"));
    if (v.w) chips.push(badge(v.w + " withdrawn", "n"));
    var h = '<div class="ae-pa-s">' + chips.join(" ") + "</div>";
    if (v.homes) h += "<p>" + (v.homes === v.n ? "All " + v.n : v.homes + " of the " + v.n) + " were home improvements, such as extensions, lofts and porches." + (v.a && v.homes ? " A good sign of what the council is likely to accept nearby." : "") + "</p>";
    h += '<ol class="ae-pa">' + v.items.map(function (x) {
      var w = PA_WORD[x.o] || PA_WORD.o, word = x.o === "o" && x.dec ? x.dec : w[0];
      var when = x.decided ? "Decided " + monShort(x.decided) : x.recv ? "Applied " + monShort(x.recv) : "";
      return '<li><div class="ae-pa-h">' + badge(esc(word), w[1]) + (x.cat ? '<span class="ae-pa-c">' + esc(x.cat) + "</span>" : "") + "</div>" +
        '<p class="ae-pa-p">' + esc(x.prop) + "</p>" +
        '<p class="ae-pa-m">' + [esc(x.addr), x.mi != null ? (x.mi < 0.1 ? "under 0.1 miles" : x.mi.toFixed(1) + " miles") + " away" : "", when].filter(Boolean).join(" · ") +
        (x.url ? ' · <a href="' + esc(x.url) + '" target="_blank" rel="noopener">See it on the council\'s website</a>' : "") + "</p></li>";
    }).join("") + "</ol>";
    h += '<p class="ae-src">The ' + v.n + " nearest applications within a quarter of a mile of " + esc(v.pc || where) + " in the last two years, from councils' planning registers" + (v.at ? ", checked " + longDate(v.at) : "") + ". New applications can take a few weeks to appear. Always check the council's website before you rely on one.</p>";
    return h;
  }
  function doStreetPlanApps() {
    var t = streetSection("__aePlanAppsDone");
    if (!t) return;
    css();
    var nm = esc((D.querySelector("h1") || {}).textContent ? String(D.querySelector("h1").textContent).split(",")[0].trim() : "this street");
    t.sec.innerHTML = '<h2 id="planning-applications">Planning applications near ' + nm + "</h2>" +
      "<p>See what neighbours have asked to build within a quarter of a mile over the last two years, and what the council decided. Useful before you buy, and a good guide to what you might be allowed to build yourself.</p>" +
      '<button type="button" class="ae-pa-b">Show planning applications</button><div class="ae-pa-o" aria-live="polite"></div>';
    var btn = t.sec.querySelector(".ae-pa-b"), out = t.sec.querySelector(".ae-pa-o");
    btn.addEventListener("click", function () {
      btn.disabled = true; btn.textContent = "Looking up…";
      getJson("/ae-data/planapps/street?d=" + t.d + "&s=" + t.s).then(function (v) {
        btn.remove();
        out.innerHTML = planHtml(v, (v && v.name) || nm);
        track("Planning applications shown");
      });
    });
    t.sec.hidden = false;
  }
  function doPlanTool() {
    var spot = D.querySelector("[data-ae-plan-tool]");
    if (!spot || spot.getAttribute("data-ae-done")) return;
    spot.setAttribute("data-ae-done", "1");
    css();
    var id = "ae-papc";
    spot.innerHTML = '<div class="ae-pat"><form class="ae-acf" novalidate><div><label for="' + id + '">Postcode</label><input id="' + id + '" autocomplete="postal-code" placeholder="For example WS13 6EU" maxlength="9"></div><button type="submit">Show planning applications</button></form><div class="ae-pa-o" aria-live="polite"></div></div>';
    var out = spot.querySelector(".ae-pa-o");
    spot.querySelector("form").addEventListener("submit", function (e) {
      e.preventDefault();
      var pc = spot.querySelector("input").value.trim();
      if (!/^[A-Za-z]{1,2}\d[A-Za-z\d]?\s*\d[A-Za-z]{2}$/.test(pc)) { out.innerHTML = '<p class="ae-ltm">Please type a full postcode, like WS13 6EU.</p>'; return; }
      out.innerHTML = '<p class="ae-ltw">Looking up…</p>';
      getJson("/ae-data/planapps/pc?pc=" + encodeURIComponent(pc)).then(function (v) {
        out.innerHTML = planHtml(v, pc.toUpperCase());
        track("Planning applications shown");
      });
    });
  }

  // ---------- Monthly cost and cash needed to buy, on /buy (part "buycalc"; Bank of England typical rates) ----------
  // Stamp duty for England from 1 April 2025: [band top, rate]. First-time buyers pay nothing to £300,000 and 5% to
  // £500,000 (above £500,000 the normal rates apply); a second home or buy-to-let pays 5% more on the whole price.
  var SD_BANDS = [[125000, 0], [250000, 2], [925000, 5], [1500000, 10], [Infinity, 12]];
  function sdBands(p, bands) { var t = 0, lo = 0; bands.forEach(function (b) { if (p > lo) t += (Math.min(p, b[0]) - lo) * b[1] / 100; lo = b[0]; }); return Math.round(t); }
  function stampDuty(p, who) {
    if (who === "ftb" && p <= 500000) return sdBands(p, [[300000, 0], [500000, 5]]);
    return sdBands(p, SD_BANDS) + (who === "second" && p >= 40000 ? Math.round(p * 0.05) : 0);
  }
  function monthly(loan, ratePct, years) {
    var r = ratePct / 1200, n = years * 12;
    return r > 0 ? loan * r / (1 - Math.pow(1 + r, -n)) : loan / n;
  }
  function doBuyCalc() {
    if (PATH !== "/buy" || D.getElementById("ae-buyc")) return;
    var sd = D.getElementById("stamp-duty");
    if (!sd || !sd.parentNode) return;
    css();
    var sec = D.createElement("section");
    sec.id = "ae-buyc";
    sec.className = "ae-buyc";
    sec.hidden = true;
    sd.parentNode.insertBefore(sec, sd.nextSibling);
    rates().then(function (r) {
      if (!r || !r.fix2 || !r.fix5 || !r.fix2s) { sec.remove(); return; }
      var st = { price: 250000, dep: 10, years: 30, fix: 5, who: "ftb", rate: null, edited: false };
      var src = D.getElementById("bx-price");
      function readSrc() { var v = src ? parseInt(String(src.value).replace(/[^0-9]/g, ""), 10) : NaN; return v >= 50000 && v <= 5000000 ? v : null; }
      if (readSrc()) st.price = readSrc();
      function seg(name, opts, cur) {
        return '<div class="ae-bc-q" role="group" aria-label="' + esc(name) + '"><span>' + esc(name) + '</span><div class="ae-bc-seg">' + opts.map(function (o) {
          return '<button type="button" data-v="' + o[0] + '" aria-pressed="' + (String(o[0]) === String(cur) ? "true" : "false") + '">' + o[1] + "</button>";
        }).join("") + "</div></div>";
      }
      function typical() {
        // Bank of England averages: 2- and 5-year fixed for a 25% deposit; 2-year fixed for a 5% deposit.
        if (st.dep >= 25) return st.fix === 2 ? [r.fix2.rate, "the typical 2-year fixed rate for a 25% deposit"] : [r.fix5.rate, "the typical 5-year fixed rate for a 25% deposit"];
        return [r.fix2s.rate, st.dep < 10 ? "the typical 2-year fixed rate for a 5% deposit" : "the typical rate for a 5% deposit (lenders don't publish one for " + st.dep + "%, so yours may well be lower)"];
      }
      var when = monthYear(r.fix5.month + "-01");
      sec.innerHTML = '<div class="ae-bc-in"><div class="ae-bc-top"><p class="ae-bc-k">Live rates, ' + esc(when) + '</p><h2 id="monthly-cost">What it costs you each month</h2><p class="ae-bc-lede">Your mortgage payment and the cash you need on day one, using the typical rates lenders are charging right now.</p></div>' +
        '<div class="ae-bc-g"><div class="ae-bc-ctl">' +
        '<div class="ae-bc-q"><span>Price</span><div class="ae-bc-pr"><b data-o="price"></b><input type="range" min="50000" max="1000000" step="5000" aria-label="Purchase price" data-i="price"></div></div>' +
        seg("Your deposit", [[5, "5%"], [10, "10%"], [15, "15%"], [25, "25%"], [40, "40%"]], st.dep) +
        seg("Mortgage term", [[25, "25 years"], [30, "30 years"], [35, "35 years"]], st.years) +
        seg("Fixed for", [[2, "2 years"], [5, "5 years"]], st.fix) +
        seg("You are", [["ftb", "A first-time buyer"], ["move", "Moving home"], ["second", "Buying a second home"]], st.who) +
        '<div class="ae-bc-q"><span>Interest rate</span><div class="ae-bc-rt"><input inputmode="decimal" aria-label="Interest rate, per cent" data-i="rate"><em>%</em><small data-o="ratewhy"></small></div></div>' +
        '</div><div class="ae-bc-out"><div class="ae-bc-m"><span>Each month</span><b data-o="pm"></b><small data-o="pmwhy"></small></div><div class="ae-bc-st" data-o="stress"></div>' +
        '<div class="ae-bc-cash"><span>Cash you need on day one</span><b data-o="cash"></b><ul data-o="cashlist"></ul></div>' +
        '<a class="ae-bc-cta" href="/register">Tell us your budget</a></div></div>' +
        '<p class="ae-bc-f">A guide, not advice. Rates are Bank of England averages across lenders, updated automatically; your own rate depends on your deposit, income and credit history, and many deals have fees. Repayment mortgage. Solicitor and survey figures are typical, so ask for quotes. Stamp duty is for England, for UK residents. Your home may be repossessed if you do not keep up repayments on your mortgage.</p></div>';
      var range = sec.querySelector('[data-i="price"]'), rateIn = sec.querySelector('[data-i="rate"]');
      function o(k) { return sec.querySelector('[data-o="' + k + '"]'); }
      function gbp(x) { return "£" + n0(x); }
      function draw() {
        var t = typical();
        if (!st.edited) { st.rate = +(+t[0]).toFixed(2); rateIn.value = String(st.rate); }
        o("ratewhy").textContent = st.edited ? "Your own rate. Clear it to go back to the typical rate." : "That's " + t[1] + ". Change it if you've been quoted a rate.";
        range.value = String(Math.min(1000000, st.price));
        o("price").textContent = gbp(st.price);
        var dep = Math.round(st.price * st.dep / 100), loan = st.price - dep, pm = monthly(loan, st.rate, st.years), pm1 = monthly(loan, st.rate + 1, st.years);
        o("pm").textContent = gbp(pm);
        o("pmwhy").textContent = "On a " + gbp(loan) + " mortgage over " + st.years + " years at " + st.rate + "%, fixed for " + st.fix + " years.";
        o("stress").innerHTML = "If rates were 1% higher when your fixed rate ends, it would be about <b>" + gbp(pm1) + "</b> a month.";
        var sdt = stampDuty(st.price, st.who), sol = 1800, surv = 600, id = 60;
        var rows = [["Deposit", dep], ["Stamp duty", sdt], ["Solicitor and searches (typical)", sol], ["Survey (typical)", surv], ["Our ID checks", id]];
        var tot = rows.reduce(function (a, x) { return a + x[1]; }, 0);
        o("cash").textContent = gbp(tot);
        o("cashlist").innerHTML = rows.map(function (x) { return '<li><span>' + esc(x[0]) + '</span><i><em style="width:' + Math.max(1, Math.round(x[1] / tot * 100)) + '%"></em></i><b>' + gbp(x[1]) + "</b></li>"; }).join("");
        sec.querySelectorAll(".ae-bc-seg button").forEach(function (b) {
          var g = b.closest(".ae-bc-q").getAttribute("aria-label"), v = b.getAttribute("data-v");
          var cur = g === "Your deposit" ? st.dep : g === "Mortgage term" ? st.years : g === "Fixed for" ? st.fix : st.who;
          b.setAttribute("aria-pressed", String(v) === String(cur) ? "true" : "false");
        });
      }
      sec.addEventListener("click", function (e) {
        var b = e.target.closest(".ae-bc-seg button");
        if (!b) return;
        var g = b.closest(".ae-bc-q").getAttribute("aria-label"), v = b.getAttribute("data-v");
        if (g === "Your deposit") st.dep = +v; else if (g === "Mortgage term") st.years = +v; else if (g === "Fixed for") st.fix = +v; else st.who = v;
        draw();
      });
      range.addEventListener("input", function () { st.price = +range.value; draw(); });
      rateIn.addEventListener("input", function () {
        var v = parseFloat(String(rateIn.value).replace(",", "."));
        if (rateIn.value.trim() === "") { st.edited = false; draw(); return; }
        if (v > 0 && v < 20) { st.edited = true; st.rate = v; var keep = rateIn.value; draw(); rateIn.value = keep; }
      });
      // Follow the stamp duty calculator's price above.
      function follow() { var v = readSrc(); if (v && v !== st.price) { st.price = v; draw(); } }
      if (src) { src.addEventListener("input", follow); src.addEventListener("change", follow); }
      var sl = sd.querySelector('input[type="range"]');
      if (sl) sl.addEventListener("input", function () { setTimeout(follow, 0); });
      draw();
      sec.hidden = false;
    });
  }

  var busy = false;
  function scan() {
    busy = false;
    try {
      css();
      if (on("rates")) doRates();
      if (on("address")) doAddress();
      if (on("epc")) doHomeEpc();
      if (on("glance")) glancePanel();
      if (on("sqf")) doStreetSqf();
      if (on("tenure")) doStreetTenure();
      if (on("street")) doStreetEpc();
      if (on("flood")) doStreetFlood();
      if (on("bbpc")) { doStreetBB(); doBBTools(); }
      if (on("broadband")) doBroadband();
      if (on("census")) doCensus();
      if (on("crime")) doCrime();
      if (on("schools")) doSchools();
      if (on("childcare")) doChildcare();
      if (on("nhs")) doNhs();
      if (on("places")) doPlaces();
      if (on("food")) doFood();
      if (on("brownfield")) doBrownfield();
      if (on("greenbelt")) doCountryside();
      if (on("air")) doAir();
      if (on("connect")) doConnect();
      if (on("ev")) doEv();
      if (on("mcrates")) { css(); doMortgageTable(); }
      if (on("book")) doBooking();
      if (on("planning")) doStreetPlanning();
      if (on("planapps")) { doStreetPlanApps(); doPlanTool(); }
      if (on("greenbelt")) doStreetCountryside();
      if (on("hmo")) doStreetHmo();
      if (on("brownfield")) doStreetBrownfield();
      if (on("places")) doStreetPlaces();
      if (on("noise")) doStreetNoise();
      if (on("transport")) { doStreetTransport(); doTransport(); }
      if (on("drive")) { doStreetDrive(); doDrive(); }
      if (on("ctax")) { doStreetCtax(); doHomeCtax(); }
      if (on("history")) doHomeSold();
      if (on("areacheck")) { doAreaIv(); doAreaTool(); }
      if (on("comrents")) doComRents();
      if (on("comtools")) doComTools();
      if (on("reviews")) doReviews();
      if (on("lettings")) { doLtCheck(); doLtTown(); doLtLha(); }
      if (on("rooms")) { doLtRooms(); doLtRent(); }
      if (on("investor")) doInvestor();
      if (on("buycalc")) doBuyCalc();
    } catch (e) {}
  }
  function soon() { if (!busy) { busy = true; setTimeout(scan, 250); } }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", scan); else scan();
  W.addEventListener("load", soon);
  // Some pages rebuild themselves after loading, and the instant valuation shows its answer later: watch for that.
  try { new MutationObserver(soon).observe(D, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] }); } catch (e) {}
})();
