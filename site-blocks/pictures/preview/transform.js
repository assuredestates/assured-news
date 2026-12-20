// Runs in the page. Rebuilds a saved copy of a live page into the proposed look, for pictures only.
// px(kind, D): D = { css, cards: { slug: "<li …>" }, photo: { key: { src, alt, pos } }, place }
function px(kind, D) {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const st = document.createElement("style"); st.id = "px-css"; st.textContent = D.css + "html.px-on figure.ae-hero-img:not(.tp-photo2){display:none}"; document.head.appendChild(st);
  const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const ico = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  const I = {
    house: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6", camera: "M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z",
    eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 100-6 3 3 0 000 6z", doc: "M6 3h9l4 4v14H6zM15 3v4h4M9 14l2 2 4-5",
    key: "M14 9a5 5 0 11-10 0 5 5 0 0110 0zM12.5 12.5L21 21M17 17l2-2M19.5 19.5l1.5-1.5", tag: "M3 12V4h8l10 10-8 8zM7.5 8h.01",
    shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4", user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6",
    fork: "M12 21v-7M12 14c0-4-6-3-6-8V3M12 14c0-4 6-3 6-8V3M3.5 5.5L6 3l2.5 2.5M15.5 5.5L18 3l2.5 2.5", id: "M3 6h18v12H3zM7 15c0-2 1.5-3 3-3s3 1 3 3M10 12a2 2 0 100-4 2 2 0 000 4M15 10h3M15 13h3",
    shop: "M4 9l2-5h12l2 5M4 9v11h16V9M4 9h16M9 20v-6h6v6", office: "M5 21V3h10v18M15 9h4v12M8 7h1M11 7h1M8 11h1M11 11h1M8 15h1M11 15h1M3 21h18",
    layers: "M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5", pin: "M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2.5 2.5 0 100-5 2.5 2.5 0 000 5z",
    bed: "M3 18V7M3 12h18v6M21 18v-3a3 3 0 00-3-3H9v-1a2 2 0 00-2-2H3M3 18h18", chart: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6",
  };
  const hero = (o) => el('<section class="px-hero"><img src="' + o.img.src + '" alt="' + o.img.alt + '" style="object-position:' + (o.img.pos || "50% 50%") + '"><div class="px-hero-in"><p class="px-crumbs">' + o.crumbs + "</p>" +
    (o.kick ? '<p class="px-kick">' + o.kick + "</p>" : "") + "<h1>" + o.h1 + '</h1><p class="px-lede">' + o.lede + '</p><div class="px-btns">' + o.btns + "</div>" +
    (o.facts && o.facts.length ? '<ul class="px-facts">' + o.facts.map((f) => "<li>" + f + "</li>").join("") + "</ul>" : "") + "</div></section>");
  const sold = (o) => el('<section class="px-sold' + (o.grey ? " px-grey" : "") + '"><div class="px-band' + (o.tight ? " px-tight" : "") + '"><div class="px-head"><div><h2>' + o.h2 + "</h2><p>" + o.p +
    '</p></div><a href="/sold">See all sold homes</a></div><ul class="hx-ours-grid hx-ours-3">' + o.slugs.map((s) => D.cards[s]).join("") + "</ul></div></section>");
  const crumbsOf = () => { const c = $("main .crumbs"); if (!c) return ""; const h = c.innerHTML; c.remove(); return h; };
  const main = $("main");
  const btnW = (t, h) => '<a class="px-btn px-w" href="' + h + '">' + t + "</a>", btnO = (t, h) => '<a class="px-btn px-o" href="' + h + '">' + t + "</a>";

  if (kind === "residential") {
    const ag = $(".ag-hero"), prose = $(".layout > article > .prose");
    const facts = $$(".meta > span", ag).map((e) => e.textContent.trim());
    const hr = hero({ img: D.photo.homes, crumbs: crumbsOf(), kick: "Estate agency · sales only", h1: $("h1", ag).textContent, lede: $(".lede", ag).textContent, btns: btnW("Get a free valuation", "/sell#form") + btnO("See how it works", "#px-how"), facts });
    main.prepend(hr);
    const s = sold({ h2: "Recently sold", p: "Homes we have sold across Staffordshire and the West Midlands.", slugs: D.res6 }); hr.after(s);
    // How it works: five picture steps
    const hs = $$("h2", prose), how = hs.find((h) => /How it works/.test(h.textContent)), howUl = how.nextElementSibling, icons = [I.house, I.camera, I.eye, I.doc, I.key];
    const steps = el('<section class="px-grey" id="px-how"><div class="px-band"><div class="px-head"><div><h2>How it works</h2><p>Five steps from the first visit to the day the keys are handed over.</p></div></div><ol class="px-steps">' +
      $$("li", howUl).map((li, i) => { const b = $("b", li).textContent.replace(/\.$/, ""); const rest = li.textContent.replace($("b", li).textContent, "").trim(); return "<li>" + ico(icons[i]) + "<b>" + b + "</b><span>" + rest + "</span></li>"; }).join("") + "</ol></div></section>");
    s.after(steps); how.remove(); howUl.remove();
    // Why sell with us: tiles
    const why = hs.find((h) => /Why sell with us/.test(h.textContent)), whyP = why.nextElementSibling, whyUl = whyP.nextElementSibling, wi = [I.tag, I.shield, I.id, I.user, I.fork];
    const tiles = el('<section><div class="px-band"><div class="px-head"><div><h2>Why sell with us</h2><p>' + whyP.textContent + '</p></div></div><ul class="px-tiles">' +
      $$("li", whyUl).map((li, i) => { const b = $("b", li).textContent.replace(/\.$/, ""); const rest = li.innerHTML.replace($("b", li).outerHTML, "").trim(); return "<li>" + ico(wi[i]) + "<b>" + b + "</b><span>" + rest + "</span></li>"; }).join("") +
      '<li class="px-dark" style="background:#1E2328"><b style="color:#fff;font-size:20px;font-weight:400">Want a figure for your home?</b><span style="color:rgba(255,255,255,.85);margin-bottom:16px">A written valuation within one working day, free and with no obligation.</span><a class="px-btn px-w" href="/sell#form" style="min-height:46px">Get a free valuation</a></li></ul></div></section>');
    steps.after(tiles); why.remove(); whyP.remove(); whyUl.remove();
    // What's included: folded
    const inc = hs.find((h) => /included/.test(h.textContent)); const fold = el('<details class="px-fold"><summary>' + inc.textContent + "</summary><div></div></details>");
    let n = inc.nextElementSibling; inc.replaceWith(fold); while (n && n.tagName !== "H2") { const nx = n.nextElementSibling; fold.lastElementChild.appendChild(n); n = nx; }
    // the three cards and the old top go; the calculator and the form stay
    ag.remove(); $$("figure.ae-hero-img").forEach((f) => f.remove());
    const lay = $(".layout"); lay.style.marginTop = "48px";
  }

  if (kind === "commercial") {
    const guides = $$("main a.card, main .grid a").filter((a) => /\/guides\//.test(a.getAttribute("href") || "")).slice(0, 5).map((a) => ({ href: a.getAttribute("href"), h: (a.querySelector("h3,h2,b") || a).textContent.trim(), p: (a.querySelector("p") || {}).textContent || "" }));
    const band = $("section.gf-band");
    $$("main > *").forEach((e) => e.remove());
    const hr = hero({ img: D.photo.bham, crumbs: '<a href="/">Home</a> / Commercial', kick: "Commercial property · sales only", h1: "Sell commercial property with clear advice and no surprises",
      lede: "Shops, offices, mixed-use buildings, land and going concerns across Staffordshire and the West Midlands. One named person, a written recommendation and every cost set out before you sign.",
      btns: btnW("Ask for a free appraisal", "#gf") + btnO("Read the commercial guides", "#px-guides"), facts: ["Free written appraisal", "Open market or auction", "Nothing to pay upfront"] });
    main.appendChild(hr);
    main.appendChild(el('<section><div class="px-band"><div class="px-head"><div><h2>What we sell</h2><p>Tell us what you have and we will say plainly how we would market it and what we think it will fetch.</p></div></div><ul class="px-tiles px-one">' +
      [[I.shop, "Shops and retail units", "High street units, parades and takeaways, vacant or let."], [I.office, "Offices", "Whole buildings, floors and converted houses."], [I.layers, "Mixed-use buildings", "A shop with flats above, part let or part vacant."],
       [I.pin, "Land and development sites", "With planning, without planning, or with a pre-application answer."], [I.bed, "Hospitality and going concerns", "Hotels, restaurants and cafes sold with or without the business."], [I.chart, "Tenanted investments", "Sold on the income, with the leases set out for buyers."]]
        .map((t) => "<li>" + ico(t[0]) + "<b>" + t[1] + "</b><span>" + t[2] + "</span></li>").join("") + "</ul></div></section>"));
    main.appendChild(el('<section class="px-grey"><div class="px-band"><div class="px-head"><div><h2>Two ways to sell</h2><p>We look at the property first, then recommend one route in writing. You choose.</p></div></div><div class="px-routes">' +
      '<div class="px-route"><img src="' + D.photo.walsall.src + '" alt="' + D.photo.walsall.alt + '" loading="lazy"><div class="px-route-in"><small>Open market</small><h3>Private treaty sale</h3><ul><li>Marketed to occupiers, investors and developers</li><li>Accompanied viewings and every offer reported to you</li><li>Suits let investments and property with a clear market price</li></ul><a class="px-btn px-s" href="#gf">Ask for an appraisal</a></div></div>' +
      '<div class="px-route"><img src="' + D.photo.solihull.src + '" alt="' + D.photo.solihull.alt + '" loading="lazy"><div class="px-route-in"><small>Auction</small><h3>Sale by auction</h3><ul><li>A fixed date, with exchange when the hammer falls</li><li>Suits vacant units, land, short leases and property that needs work</li><li>Our first auction is in late June 2027</li></ul><a class="px-btn px-s" href="/auctions">How our auctions work</a></div></div></div></div></section>'));
    if (band) { const h = band.querySelector("h2"); if (h) h.textContent = "Tell us about your commercial property"; const p = band.querySelector("h2 ~ p, .gf-copy p, p"); if (p) p.textContent = "Say what it is and where, and we will come back to you within one working day with a written appraisal. It is free and there is no obligation."; main.appendChild(band);  const sb = band.querySelector("button[type=submit],button"); if (sb) sb.textContent = "Request my free appraisal"; const li = band.querySelector("li"); if (li) li.lastChild.textContent = " A written appraisal, for the open market and for auction"; }
    main.appendChild(el('<section id="px-guides"><div class="px-band"><div class="px-head"><div><h2>Commercial guides</h2><p>Plain-English reading before you decide.</p></div></div><ul class="px-tiles px-one">' +
      guides.map((g) => '<li><a href="' + g.href + '" style="text-decoration:none"><b>' + g.h + "</b><span>" + g.p + "</span></a></li>").join("") +
      '<li class="px-dark" style="background:#1E2328"><a href="/guides/commercial-land-and-property-types" style="text-decoration:none"><b style="color:#fff">All commercial guides</b><span style="color:rgba(255,255,255,.85)">Planning, use classes, leases, tax and checks.</span></a></li></ul></div></section>'));
    document.title = "Commercial property sales | Assured Estates";
  }

  if (kind === "town") {
    const art = $(".layout > article"), fig = $("figure.tp-photo img", art);
    const facts = $$(".meta > span", art).map((e) => e.textContent.trim());
    const hr = hero({ img: fig ? { src: fig.currentSrc || fig.src, alt: fig.alt, pos: fig.style.objectPosition } : D.photo.homes, crumbs: crumbsOf(), kick: "Estate agency · sales only", h1: $("h1", art).textContent, lede: $(".lede", art).textContent,
      btns: btnW("Get a free valuation", "#gf") + btnO("See what homes sell for", "/house-prices/" + D.place.slug), facts });
    main.prepend(hr);
    hr.after(sold({ h2: "Recently sold in " + D.place.sold, p: "Homes we have sold nearby.", slugs: D.near3, tight: true }));
    [".pill", "h1", ".lede", ".meta", "figure.tp-photo"].forEach((q) => { const e = $(q, art); if (e && !e.closest("section")) e.remove(); });
    $(".layout").style.marginTop = "8px";
  }

  if (kind === "report" || kind === "valuation") {
    const art = $(".layout > article"), meta = $$(".meta > *", art).map((e) => e.textContent.trim());
    const hr = hero({ img: D.photo.place, crumbs: crumbsOf(), kick: kind === "report" ? "House price report" : "House valuation", h1: $("h1", art).textContent, lede: $(".lede", art).textContent,
      btns: kind === "report" ? btnW("What is my home worth?", "/instant-valuation") + btnO("Get a written valuation", "#gf") : btnW("Get an instant estimate", "/instant-valuation") + btnO("Book a written valuation", "#gf"), facts: meta });
    main.prepend(hr);
    ["h1", ".lede", ".meta"].forEach((q) => { const e = $(q, art); if (e) e.remove(); });
    if (kind === "report") { const c = $(".rp-cta", art); if (c) c.remove(); }
    const lay = $(".layout"); lay.style.marginTop = "36px";
    const wrap = lay.closest(".wrap");
    wrap.after(sold({ h2: "Recently sold in " + D.place.sold, p: "Homes we have sold nearby.", slugs: D.near3, grey: true }));
  }
  document.documentElement.classList.add("px-on", "px-k-" + kind);
  return true;
}
