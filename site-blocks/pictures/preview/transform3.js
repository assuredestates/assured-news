// Runs in the page. Third preview round: the calculators page and the single calculator pages. Pictures only, nothing is published.
// px3(D): D = { css, css3, cards: { slug: "<li …>" }, photo: { src, alt, pos }, sold: { h2, p, slugs } }
function px3(D) {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const st = document.createElement("style"); st.id = "px-css"; st.textContent = D.css + D.css3; document.head.appendChild(st);
  const el = (html) => { const t = document.createElement("template"); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const ico = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  const I = { tag: "M3 12V4h8l10 10-8 8zM7.5 8h.01", house: "M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6", scale: "M12 4v16M6 20h12M5 7h14M5 7l-3 7h6zM19 7l-3 7h6z",
    gavel: "M13 4l7 7M9 8l7 7M11 6l-6 6 3 3 6-6M14.5 13.5L21 20M3 21h9", chart: "M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6", key: "M14 9a5 5 0 11-10 0 5 5 0 0110 0zM12.5 12.5L21 21M17 17l2-2M19.5 19.5l1.5-1.5" };
  // The validated default categorical order. A colour belongs to a row (what the money is for), never to its rank.
  const C = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17"];
  const num = (t) => { const m = /-?£\s?([\d,]+(?:\.\d+)?)/.exec(t); return m ? Number(m[1].replace(/,/g, "")) : null; };
  const gbp = (n) => "£" + Math.round(n).toLocaleString("en-GB");
  const rowsOf = (ul) => [...ul.children].map((li) => ({ li, t: li.classList.contains("t"), label: (li.querySelector("span") || li).textContent.trim(), v: num((li.querySelector("b") || li).textContent) }));
  // Which rows make up the whole, for each calculator. "keep" puts the total row first as what is left.
  const RULES = {
    sd: { cap: "Tax by band", pick: (r) => r.filter((x) => !x.t) },
    sc: { cap: "What comes off the sale price", costs: true, pick: (r) => [...r.filter((x) => x.t), ...r.filter((x) => !x.t && !/^sale price/i.test(x.label))] },
    ab: { cap: "What the purchase costs in total", pick: (r) => r.filter((x) => !x.t) },
    ry: { cap: "Where a year's rent goes", pick: (r) => { const i = r.findIndex((x) => x.t); return i < 0 ? [] : [r[i], ...r.slice(1, i)]; } },
    mg: { cap: "What you repay in total", pick: (r) => r.filter((x) => /^loan$|^interest/i.test(x.label)) },
  };
  const seg = (x, i, whole) => '<i style="flex:' + Math.max(x.v / whole, 0.006).toFixed(4) + " 1 0;background:" + C[i % C.length] + '" tabindex="0" data-tip="' + x.label.replace(/"/g, "&quot;") + ": " + gbp(x.v) + " (" + (100 * x.v / whole).toFixed(x.v / whole < 0.1 ? 1 : 0) + '%)"></i>';
  function draw(ul, rule) {
    const host = ul.parentElement; let box = host.querySelector(':scope > .cb[data-for="' + ul.id + '"]');
    if (!box) { box = el('<div class="cb" data-for="' + ul.id + '"><p class="cb-cap">' + rule.cap + '</p><div class="cb-bar" role="img"></div></div>'); host.insertBefore(box, ul); }
    const picked = rule.pick(rowsOf(ul)).map((x, i) => ({ ...x, i })).filter((x) => x.v != null && !(rule.costs && x.t));
    const whole = picked.reduce((a, x) => a + x.v, 0), bar = box.querySelector(".cb-bar");
    $$(".cb-dot", ul).forEach((d) => d.parentNode.removeChild(d));
    box.hidden = !(whole > 0); if (!(whole > 0)) return;
    bar.innerHTML = picked.filter((x) => x.v > 0).map((x) => seg(x, x.i, whole)).join("");
    bar.setAttribute("aria-label", rule.cap + ": " + picked.filter((x) => x.v > 0).map((x) => x.label + " " + gbp(x.v)).join(", "));
    picked.forEach((x) => { const sp = x.li.querySelector("span") || x.li; sp.insertAdjacentHTML("afterbegin", '<i class="cb-dot" style="background:' + C[x.i % C.length] + (x.v > 0 ? "" : ";opacity:.3") + '"></i>'); });
  }
  // Auction or estate agency: one bar for each route on the same scale.
  function drawVs(ul, vs) {
    const host = ul.parentElement; let box = host.querySelector(":scope > .cb.cb-vs");
    if (!box) { box = el('<div class="cb cb-vs"><p class="cb-cap">What each route costs you</p><div class="cb-rowset"></div><ul class="cb-key"></ul></div>'); host.insertBefore(box, ul); }
    const r = rowsOf(ul), two = (x) => { const m = [...((x && x.li.querySelector("b")) || { textContent: "" }).textContent.matchAll(/£\s?([\d,]+)/g)].map((y) => Number(y[1].replace(/,/g, ""))); return m.length > 1 ? m : [m[0] || 0, m[0] || 0]; };
    const find = (re) => r.find((x) => re.test(x.label));
    const keep = $$("b", vs).map((b) => num(b.textContent) || 0), fo = find(/open.?market fee|estate agen.*fee/i), fa = find(/auction fee/i), sol = two(find(/solicitor/i)), kp = r.filter((x) => /^keeping the property/i.test(x.label)), hold = kp.length === 2 ? [kp[0].v || 0, kp[1].v || 0] : two(find(/holding/i));
    const parts = [["You keep", 0, 0], ["Our fee incl. VAT", fo ? fo.v : 0, fa ? fa.v : 0], ["Solicitor", sol[0], sol[1]], ["Holding costs", hold[0], hold[1]]];
    const tot = [0, 1].map((k) => parts.reduce((a, p) => a + p[k + 1], 0)), max = Math.max(tot[0], tot[1]);
    box.hidden = !(max > 0); if (!(max > 0)) return;
    box.querySelector(".cb-rowset").innerHTML = ["Open market", "Auction"].map((name, k) => '<div class="cb-row"><span>' + name + '</span><div class="cb-bar" role="img" aria-label="' + name + ": " + parts.map((p) => p[0] + " " + gbp(p[k + 1])).join(", ") + '" style="width:' + (100 * tot[k] / max).toFixed(2) + '%">' +
      parts.map((p, i) => p[k + 1] > 0 ? seg({ label: name + ", " + p[0].toLowerCase(), v: p[k + 1] }, i, tot[k]) : "").join("") + "</div><b>" + gbp(tot[k]) + "</b></div>").join("");
    box.querySelector(".cb-key").innerHTML = parts.map((p, i) => !(p[1] + p[2] > 0) ? "" : '<li><i class="cb-dot" style="background:' + C[i] + '"></i>' + p[0] + "</li>").join("");
  }
  function watch(ul, fn) { let busy = false; const go = () => { if (busy) return; busy = true; try { fn(); } finally { setTimeout(() => { busy = false; }, 0); } }; go(); new MutationObserver(go).observe(ul, { childList: true, subtree: true, characterData: true }); }
  const hero = (o) => el('<section class="px-hero px-k-art px-k-calc"><img src="' + D.photo.src + '" alt="' + D.photo.alt + '" style="object-position:' + D.photo.pos + '"><div class="px-hero-in"><p class="px-crumbs">' + o.crumbs + '</p><p class="px-kick">' + o.kick + "</p><h1>" + o.h1 +
    '</h1><p class="px-lede">' + o.lede + '</p><div class="px-btns">' + o.btns + '</div><ul class="px-facts">' + o.facts.map((f) => "<li>" + f + "</li>").join("") + "</ul></div></section>");
  const sold = () => el('<section class="px-sold px-grey"><div class="px-band"><div class="px-head"><div><h2>' + D.sold.h2 + "</h2><p>" + D.sold.p + '</p></div><a href="/sold">See all sold homes</a></div><ul class="hx-ours-grid hx-ours-3">' + D.sold.slugs.map((s) => D.cards[s]).join("") + "</ul></div></section>");
  const main = $("main"), crumbs = $("main .crumbs"), crumbHtml = crumbs ? crumbs.innerHTML : "";
  const CALCS = [["stamp-duty", "Stamp duty", "The tax on a purchase in England, band by band.", I.tag, "sd", "/calculators/stamp-duty-calculator"], ["selling-costs", "Selling costs", "What you walk away with after fees and your mortgage.", I.house, "sc", "/calculators/cost-of-selling-a-house"],
    ["auction-or-agency", "Auction or estate agency?", "What each route leaves you, side by side.", I.scale, "av", "/calculators/auction-or-estate-agent"], ["auction-buying-costs", "Auction buying costs", "What to pay on the day and in total.", I.gavel, "ab", "/calculators/auction-buying-costs"],
    ["rental-yield", "Rental yield", "Gross and net yield on a buy to let.", I.chart, "ry", "/calculators/rental-yield-calculator"], ["mortgage", "Mortgage", "The monthly payment, and what a rate change does.", I.key, "mg", ""]];
  const card = (c, i, href) => '<li><a href="' + href + '"><span class="cc-ico" style="background:' + C[i] + '1f;color:' + C[i] + '">' + ico(c[3]) + "</span><b>" + c[1] + "</b><span>" + c[2] + '</span><em>Open calculator</em></a></li>';
  const out = { bars: 0 };
  if (location.pathname === "/calculators") {
    const h = $(".cx-hero"), facts = $$(".meta span", h).map((s) => s.textContent.trim());
    main.insertBefore(hero({ crumbs: crumbHtml, kick: "Free tools", h1: $("h1", h).innerHTML, lede: $(".lede", h).innerHTML, facts, btns: '<a class="px-btn px-w" href="#stamp-duty">Start with stamp duty</a><a class="px-btn px-o" href="/sell#form">Get a free valuation</a>' }), main.firstChild);
    const grid = el('<section class="px-b cc-wrap"><div class="px-band px-tight"><ul class="cc-cards">' + CALCS.map((c, i) => card(c, i, "#" + c[0])).join("") + "</ul></div></section>");
    main.insertBefore(grid, main.children[1]);
    if (crumbs) crumbs.parentNode.removeChild(crumbs); h.parentNode.removeChild(h);
    for (const c of CALCS) { const s = document.getElementById(c[0]); if (!s) continue; const ul = $("ul.cx-rows", s), vs = $(".cx-vs", s);
      s.classList.add("cc-sec"); $("h2", s).insertAdjacentHTML("afterbegin", '<span class="cc-ico" style="background:' + C[CALCS.indexOf(c)] + "1f;color:" + C[CALCS.indexOf(c)] + '">' + ico(c[3]) + "</span>");
      if (c[4] === "av" && vs) { watch(ul, () => drawVs(ul, vs)); out.bars++; } else if (RULES[c[4]] && ul) { watch(ul, () => draw(ul, RULES[c[4]])); out.bars++; } }
    const last = document.getElementById("mortgage"); if (last) { const s = sold(); const w = last.closest("main > .wrap"); /* the strip is full width, so it goes after the calculators' column */ w.parentNode.insertBefore(s, w.nextSibling); const rest = el('<div class="wrap cc-rest"></div>'); let n = last.nextElementSibling; while (n) { const nx = n.nextElementSibling; rest.appendChild(n); n = nx; } s.parentNode.insertBefore(rest, s.nextSibling); }
  } else {
    const art = $("main article"), h1 = $("h1", art), le = $(".lede", art), me = $(".meta", art), slug = location.pathname.split("/").pop();
    const me2 = me ? $$("span", me).map((s) => s.textContent.trim()).filter(Boolean) : [], cur = CALCS.find((c) => c[5].endsWith("/" + slug));
    main.insertBefore(hero({ crumbs: crumbHtml, kick: "Calculator", h1: h1.innerHTML, lede: le.innerHTML, facts: me2, btns: '<a class="px-btn px-w" href="#gc">Use the calculator</a><a class="px-btn px-o" href="/calculators">All calculators</a>' }), main.firstChild);
    [crumbs, h1, le, me].forEach((n) => n && n.parentNode.removeChild(n));
    const ul = $(".gc ul.gc-rows"), vs = $(".gc .gc-vs, .gc .cx-vs");
    if (cur && ul) { if (cur[4] === "av" && vs) watch(ul, () => drawVs(ul, vs)); else if (RULES[cur[4]]) watch(ul, () => draw(ul, RULES[cur[4]])); out.bars++; }
    // Questions people ask: each question opens on a tap
    $$(".bj-body h3").forEach((h) => { const p = h.nextElementSibling; if (!p || p.tagName !== "P") return; const d = el('<details class="px-fold px-q"><summary>' + h.innerHTML + "</summary></details>"); h.parentNode.insertBefore(d, h); d.appendChild(p); h.parentNode.removeChild(h); });
    // "More calculators" sentence → cards
    const more = $$(".bj-body p").find((p) => /^More calculators/.test(p.textContent.trim()));
    if (more) { const others = CALCS.filter((c) => c[5] && c !== cur); more.parentNode.replaceChild(el('<div class="cc-more"><h2>More calculators</h2><ul class="cc-cards cc-four">' + others.map((c) => card(c, CALCS.indexOf(c), c[5])).join("") + "</ul></div>"), more); }
    const lay = art.closest("main > .wrap"); if (lay) lay.parentNode.insertBefore(sold(), lay.nextSibling);
    out.cur = cur && cur[4];
  }
  out.h1 = $$("h1").length; return JSON.stringify(out);
}
