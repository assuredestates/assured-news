// Runs in the page. Second preview round: local auction page, About, a guide, Fees and Sell. Pictures only, nothing is published.
// px2(kind, D): D = { css, css2, cards: { slug: "<li …>" }, photo: { key: { src, alt, pos } }, sold: { h2, p, slugs }, steps5 }
function px2(kind, D) {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const st = document.createElement("style"); st.id = "px-css"; st.textContent = D.css + D.css2; document.head.appendChild(st);
  const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const ico = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  const I = {
    house: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6", camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z",
    eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z", doc: "M6 3h9l4 4v14H6zM15 3v4h4M9 14l2 2 4-5",
    key: "M14 9a5 5 0 11-10 0 5 5 0 0110 0zM12.5 12.5L21 21M17 17l2-2M19.5 19.5l1.5-1.5", tag: "M3 12V4h8l10 10-8 8zM7.5 8h.01",
    shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4", user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6",
    fork: "M12 21v-7M12 14c0-4-6-3-6-8V3M12 14c0-4 6-3 6-8V3M3.5 5.5L6 3l2.5 2.5M15.5 5.5L18 3l2.5 2.5", id: "M3 6h18v12H3zM7 15c0-2 1.5-3 3-3s3 1 3 3M10 12a2 2 0 100-4 2 2 0 000 4M15 10h3M15 13h3",
    shop: "M4 9l2-5h12l2 5M4 9v11h16V9M4 9h16M9 20v-6h6v6", layers: "M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5",
    pin: "M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z", chart: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6",
    gavel: "M13 4l7 7M9 8l7 7M11 6l-6 6 3 3 6-6M14.5 13.5L21 20M3 21h9", clock: "M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2",
    tool: "M14 6a4 4 0 005 5l-9 9-3-3 9-9a4 4 0 01-2-2zM5 19l-1 1", people: "M8 11a3 3 0 100-6 3 3 0 000 6zM16 11a3 3 0 100-6 3 3 0 000 6zM2 20c0-3 3-5 6-5s6 2 6 5M14 15c3 0 8 1 8 5",
    scale: "M12 4v16M6 20h12M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z", tick: "M4 12l5 5L20 6",
  };
  const IC = [I.house, I.camera, I.eye, I.gavel, I.doc, I.key, I.shield, I.tag];
  const hero = (o) => el('<section class="px-hero' + (o.img ? "" : " px-nop") + '">' + (o.img ? '<img src="' + o.img.src + '" alt="' + (o.img.alt || "") + '" style="object-position:' + (o.img.pos || "50% 50%") + '">' : "") + '<div class="px-hero-in"><p class="px-crumbs">' + (o.crumbs || "") + "</p>" +
    (o.kick ? '<p class="px-kick">' + o.kick + "</p>" : "") + "<h1>" + o.h1 + '</h1><p class="px-lede">' + o.lede + '</p><div class="px-btns">' + o.btns + "</div>" +
    (o.facts && o.facts.length ? '<ul class="px-facts">' + o.facts.map((f) => "<li>" + f + "</li>").join("") + "</ul>" : "") + "</div></section>");
  const sold = (o) => el('<section class="px-sold' + (o.grey ? " px-grey" : "") + '"><div class="px-band' + (o.tight ? " px-tight" : "") + '"><div class="px-head"><div><h2>' + o.h2 + "</h2><p>" + o.p +
    '</p></div><a href="/sold">See all sold homes</a></div><ul class="hx-ours-grid hx-ours-3">' + o.slugs.map((s) => D.cards[s]).join("") + "</ul></div></section>");
  const crumbsOf = () => { const c = $("main .crumbs"); if (!c) return ""; const h = c.innerHTML; c.remove(); return h; };
  const btnW = (t, h) => '<a class="px-btn px-w" href="' + h + '">' + t + "</a>", btnO = (t, h) => '<a class="px-btn px-o" href="' + h + '">' + t + "</a>";
  const imgOf = (i, pos) => i ? { src: i.currentSrc || i.src, alt: i.alt, pos: pos || i.style.objectPosition || "50% 50%" } : null;
  // "<li><b>Title.</b> rest" or a plain "<li>" → a tile
  const tile = (li, d) => { const b = $("b", li); if (b && li.firstElementChild === b) { const rest = li.innerHTML.replace(b.outerHTML, "").trim(); return "<li>" + ico(d) + "<b>" + b.textContent.replace(/[.:]$/, "") + "</b><span>" + rest + "</span></li>"; } return "<li>" + ico(d) + "<span>" + li.innerHTML + "</span></li>"; };
  const tiles = (ul, icons, cls) => el('<ul class="px-tiles ' + (cls || "") + ($$(":scope > li", ul).length % 3 === 2 && !/px-two/.test(cls || "") ? " px-c5" : "") + '">' + $$(":scope > li", ul).map((li, i) => tile(li, icons[i % icons.length])).join("") + "</ul>");
  const band = (o) => el('<section class="' + (o.grey ? "px-grey" : "") + '"' + (o.id ? ' id="' + o.id + '"' : "") + '><div class="px-band"><div class="px-head"><div><h2>' + o.h2 + "</h2>" + (o.p ? "<p>" + o.p + "</p>" : "") + "</div></div></div></section>");
  const fold = (summary) => el('<details class="px-fold"><summary>' + summary + "</summary><div></div></details>");
  const main = $("main");

  if (kind === "auction") {
    const art = $(".layout > article"), ph = $("figure.tp-photo:not(.tp-photo2) img", art) || $("figure.ae-hero-img img", art);
    const facts = $$(".meta > span", art).slice(0, 2).map((e) => e.textContent.trim());
    const cta = $$(".aap-cta a", art);
    const hr = hero({ img: imgOf(ph), crumbs: crumbsOf(), kick: "Property auctions", h1: $("h1", art).textContent, lede: $(".lede", art).textContent,
      btns: btnW(cta[0].textContent, cta[0].getAttribute("href")) + (cta[1] ? btnO(cta[1].textContent, cta[1].getAttribute("href")) : ""), facts });
    main.prepend(hr);
    // three big figures + the page's own "How it works" as picture steps
    const stats = $$(".aap-st > div", art).map((d) => "<div><b>" + $("b", d).textContent + "</b><span>" + $("span", d).textContent + "</span></div>").join("");
    const how = $$("h2", art).find((h) => /How it works/.test(h.textContent)), ol = how && how.nextElementSibling;
    const lis = $$(":scope > li", ol), ic = [I.house, I.camera, I.eye, I.gavel, I.key, I.doc];
    const b1 = band({ h2: "How it works", p: "From the first visit to completion, with one named person throughout.", id: "px-how" });
    $(".px-band", b1).prepend(el('<div class="px-stats">' + stats + "</div>"));
    $(".px-band", b1).appendChild(el('<ol class="px-steps px-n' + lis.length + '">' + lis.map((li, i) => "<li>" + ico(ic[i % ic.length]) + "<b>" + $("b", li).textContent + "</b><span>" + $("span", li).innerHTML + "</span></li>").join("") + "</ol>"));
    hr.after(b1); how.remove(); ol.remove();
    b1.after(sold({ h2: D.sold.h2, p: D.sold.p, slugs: D.sold.slugs, grey: true }));
    // what sells at auction: tiles in the article
    const u = $("ul.aap-ul", art); if (u) u.replaceWith(tiles(u, [I.tool, I.people, I.doc, I.shop, I.shield], "px-two"));
    const ck = $("ul.bj-ck", art); if (ck) ck.replaceWith(tiles(ck, [I.layers, I.people, I.pin, I.doc, I.scale], "px-two"));
    // the price table folds away
    const tb = $("table.bj-tb", art); if (tb) { const f = fold("See the price table"); const src = tb.nextElementSibling; tb.replaceWith(f); f.lastElementChild.appendChild(tb); if (src && src.classList.contains("bj-src")) f.lastElementChild.appendChild(src); }
    // questions open on a tap
    $$(".bj-q", art).forEach((q, i) => { const h = $("h3", q); const f = fold(h.textContent); f.classList.add("px-q"); if (i === 0) f.open = true; h.remove(); while (q.firstChild) f.lastElementChild.appendChild(q.firstChild); q.replaceWith(f); });
    ["h1", ".lede", ".meta", "figure.tp-photo:not(.tp-photo2)", ".aap-st", ".aap-cta"].forEach((q) => { const e = $(q, art); if (e) e.remove(); });
    $(".layout").style.marginTop = "44px";
  }

  if (kind === "about") {
    const art = $(".layout > article"), prose = $(".prose", art), ph = $("figure.ae-hero-img img", prose);
    const facts = $$(".meta > span", art).slice(1).map((e) => e.textContent.trim()).concat(["Founded by three landlords"]);
    const hr = hero({ img: imgOf(ph, "50% 60%"), crumbs: crumbsOf(), kick: "Our story", h1: $("h1", art).textContent, lede: $(".lede", art).textContent, btns: btnW("Get a free valuation", "/sell#form") + btnO("See what we have sold", "/sold"), facts });
    main.prepend(hr);
    const intro = $(":scope > p", prose), hs = $$(":scope > h2", prose);
    const take = (h, grey, icons, cls) => { let n = h.nextElementSibling; const ps = []; let ul = null; while (n && n.tagName !== "H2") { const nx = n.nextElementSibling; if (n.tagName === "UL" && !ul) ul = n; else if (n.tagName === "P") ps.push(n); n = nx; }
      const b = band({ h2: h.textContent, p: ps.map((p) => p.innerHTML).join("</p><p>"), grey }); if (ul) { $(".px-band", b).appendChild(tiles(ul, icons, cls)); ul.remove(); } ps.forEach((p) => p.remove()); h.remove(); return b; };
    const b1 = take(hs[0], false, [I.chart, I.doc, I.tag, I.people, I.clock, I.eye]);
    if (intro) { const p = el('<p class="px-intro"></p>'); p.innerHTML = intro.innerHTML; $(".px-band", b1).prepend(p); intro.remove(); }
    const b2 = take(hs[1], true, [I.tag, I.shield, I.doc, I.user, I.scale, I.key], "px-inv");
    hr.after(b1); b1.after(b2);
    b2.after(sold({ h2: D.sold.h2, p: D.sold.p, slugs: D.sold.slugs }));
    $$(":scope > ul", prose).forEach((u) => u.replaceWith(tiles(u, [I.house, I.chart, I.eye, I.doc], "px-two")));
    ["h1", ".lede", ".meta"].forEach((q) => { const e = $(q, art); if (e) e.remove(); }); $$("figure.ae-hero-img", prose).forEach((f) => f.remove());
    $(".layout").style.marginTop = "44px";
  }

  if (kind === "guide") {
    const art = $(".layout > article"), prose = $(".prose", art), ph = $("figure.ae-hero-img img", art);
    const facts = $$(".meta > *", art).map((e) => e.textContent.trim()).filter(Boolean).slice(0, 3);
    const hr = hero({ img: imgOf(ph) || D.photo.homes, crumbs: crumbsOf(), kick: "Guide", h1: $("h1", art).textContent, lede: $(".lede", art).textContent,
      btns: btnW("Get a free valuation", "#gf") + ($("#gc") ? btnO("Open the calculator", "#gc") : btnO("See what we have sold", "/sold")), facts });
    main.prepend(hr);
    // each heading with a list becomes a numbered stage with tiles
    let n = 0; $$(":scope > h2", prose).forEach((h) => { let u = h.nextElementSibling; while (u && u.tagName === "P") u = u.nextElementSibling; if (!u || (u.tagName !== "UL" && u.tagName !== "OL")) return; n++;
      h.classList.add("px-stage"); h.insertAdjacentHTML("afterbegin", '<span class="px-num">' + n + "</span>"); u.replaceWith(tiles(u, IC.slice((n - 1) * 2).concat(IC), "px-two")); });
    ["h1", ".lede", ".meta"].forEach((q) => { const e = $(q, art); if (e) e.remove(); }); $$("figure.ae-hero-img", art).forEach((f) => f.remove());
    $(".layout").style.marginTop = "44px";
    const wrap = $(".layout").closest(".wrap"); wrap.after(sold({ h2: D.sold.h2, p: D.sold.p, slugs: D.sold.slugs, grey: true }));
  }

  if (kind === "fees") {
    const page = $(".ae-page"), secs = $$(":scope > section", page), top = secs[0], fig = $(":scope > figure.ae-hero-img img", page) || $("figure.ae-hero-img img");
    const h1 = $("h1", top), lede = h1.nextElementSibling, calc = secs.find((s) => /Fee calculator/.test(($("h2", s) || {}).textContent || ""));
    if (calc) calc.id = "px-calc";
    const hr = hero({ img: imgOf(fig, "50% 45%"), crumbs: '<a href="/">Home</a><span>/</span>Fees', kick: "Fees", h1: h1.textContent, lede: lede.textContent, btns: btnW("Work out your fee", "#px-calc") + btnO("Get a free valuation", "/sell#form"),
      facts: ["No sale, no fee", "Nothing to pay upfront", "No tie-in period"] });
    // four fee cards built from the page's own cards
    const grid = h1.parentElement.nextElementSibling, cs = $$(":scope > div", grid), com = $("#ae-com .ae-com-card");
    const big = (c) => [...c.querySelectorAll("div")].find((d) => /^\d+(\.\d+)?%$/.test(d.textContent.trim()));
    const card = (k, n, t, lis, dark) => '<div class="px-fee' + (dark ? " px-dark" : "") + '"><p class="px-fee-k">' + k + '</p><p class="px-fee-n">' + n + "</p><p>" + t + "</p>" + (lis.length ? "<ul>" + lis.map((l) => "<li>" + l + "</li>").join("") + "</ul>" : "") + "</div>";
    const out = cs.map((c, i) => { const n = big(c), ps = $$("p", c), k = ps[0].textContent, t = ps.slice(1).map((p) => p.innerHTML).join(" "), lis = $$("li", c).map((l) => l.innerHTML); return card(k, n.textContent.trim(), t, lis, i === 0); });
    if (com) out.splice(1, 0, card($(".ae-com-k", com).textContent, $(".ae-com-big", com).textContent, $(".ae-com-t", com).innerHTML, $$(".ae-com-u li", com).map((l) => l.innerHTML).slice(0, 3)));
    const fees = el('<section><div class="px-band px-tight"><div class="px-fees">' + out.join("") + "</div></div></section>");
    page.prepend(hr); hr.after(fees); top.remove(); $$(":scope > figure.ae-hero-img", page).forEach((f) => f.remove()); $$("#ae-com").forEach((c) => { c.hidden = true; }); $$(".ae-page *, .sc-host *").forEach((e) => { if (!e.closest(".px-hero") && /^Home ?\/? ?Our fees$/.test(e.textContent.trim().replace(/\s+/g, " "))) e.hidden = true; });
    // the long comparison table folds away, questions open on a tap
    const cmpH = $$("h2", page).find((h) => /How that compares/.test(h.textContent)); if (cmpH) { const box = cmpH.parentElement, f = fold("How that compares with other agents and auction houses"); const kids = [...box.children].filter((c) => c !== cmpH); cmpH.replaceWith(f); kids.forEach((c) => f.lastElementChild.appendChild(c)); }
    const q = secs.find((s) => /Fee questions/.test(($("h2", s) || {}).textContent || "")); if (q) { $$("h3", q).forEach((h, i) => { const w = h.parentElement, f = fold(h.textContent); f.classList.add("px-q"); if (i === 0) f.open = true; h.remove(); while (w.firstChild) f.lastElementChild.appendChild(w.firstChild); w.replaceWith(f); });
      q.before(sold({ h2: D.sold.h2, p: D.sold.p, slugs: D.sold.slugs, grey: true })); }
  }

  if (kind === "sell") {
    const page = $(".ae-page"), secs = $$(":scope > section", page), top = secs[0], left = top.firstElementChild, h1 = $("h1", top);
    top.classList.add("px-sellhero"); top.prepend(el('<img class="px-sellbg" src="' + D.photo.sell.src + '" alt="' + D.photo.sell.alt + '" style="object-position:' + D.photo.sell.pos + '">'));
    h1.insertAdjacentHTML("beforebegin", '<p class="px-kick">Sell your property</p>');
    // the page's own steps move out of the top into a picture band
    const stepBox = [...left.children].find((d) => /Step 1/.test(d.textContent) && d.tagName === "DIV" && d !== h1), steps = stepBox ? [...stepBox.children] : [];
    const ic = [I.house, I.doc, I.camera, I.key, I.gavel];
    const sb = band({ h2: "What happens next", p: "From your enquiry to the day the money reaches you.", id: "px-how" });
    $(".px-band", sb).appendChild(el('<ol class="px-steps px-n' + steps.length + '">' + steps.map((s, i) => { const k = s.firstElementChild, h = $("h3", s), p = $("p", s); return "<li>" + ico(ic[i % ic.length]) + "<b>" + h.textContent + "</b><span><em>" + k.textContent + "</em>" + (p ? p.innerHTML : "") + "</span></li>"; }).join("") + "</ol>"));
    top.after(sb); if (stepBox) stepBox.remove();
    sb.after(sold({ h2: D.sold.h2, p: D.sold.p, slugs: D.sold.slugs, grey: true }));
    // situations: link tiles
    const sit = secs.find((s) => /particular situation/.test(($("h2", s) || {}).textContent || "")); if (sit) { const as = $$("a", sit), si = [I.doc, I.clock, I.scale, I.people, I.key];
      const b = band({ h2: "Selling in a particular situation?", p: "Plain guides for the cases that need more care." }); $(".px-band", b).appendChild(el('<ul class="px-tiles px-five">' + as.map((a, i) => '<li><a class="px-t" href="' + a.getAttribute("href") + '">' + ico(si[i % si.length]) + "<b>" + a.textContent + "</b></a></li>").join("") + "</ul>")); sit.replaceWith(b); }
  }
  document.documentElement.classList.add("px-on", "px2-" + kind);
  // Fees and Sell sit in a narrow column: the new bands run the full width of the window
  if (kind === "fees" || kind === "sell") { const cw = document.documentElement.clientWidth; $$(".ae-page > .px-hero, .ae-page > section:not([data-dc-tpl]), .ae-page > .px-sellhero").forEach((e) => { e.style.marginLeft = e.style.marginRight = "0"; e.style.width = "auto"; const r = e.getBoundingClientRect(), l = r.left, rt = cw - r.right;
      if (e.classList.contains("px-sellhero")) { const cs = getComputedStyle(e); e.style.setProperty("padding-left", (parseFloat(cs.paddingLeft) + l) + "px", "important"); e.style.setProperty("padding-right", (parseFloat(cs.paddingRight) + rt) + "px", "important"); }
      e.style.marginLeft = -l + "px"; e.style.marginRight = -rt + "px"; }); }
  return true;
}
