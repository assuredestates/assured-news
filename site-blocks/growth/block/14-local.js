// ---- Growth v1 (14): local sold figures and questions on the Stoke and Staffordshire selling pages (SEO steps 1 to 3, Dec 2026) ----
// Figures come from the monthly HM Land Registry data in the repo (site-data/reports/town/<slug>.json), read at run time
// and kept for an hour, so they move on by themselves each month. With nothing to read, the page is served as before.
const GK_MEM = new Map();
async function gkTown(slug) {
  const hit = GK_MEM.get(slug), now = Date.now();
  if (hit && now - hit.at < 3600000) return hit.v;
  let v = null;
  try {
    const r = await Promise.race([fetch(GR_DATA + "town/" + slug + ".json", { cf: { cacheTtl: 3600, cacheEverything: true } }),
      new Promise((done) => setTimeout(() => done(null), 1500))]);
    const j = r && r.ok ? await r.json() : null;
    if (j && j.med > 0 && j.n > 0 && Array.isArray(j.types) && /^\d{8}$/.test(String(j.latest))) v = j;
  } catch (e) { v = null; }
  GK_MEM.set(slug, { at: v ? now : now - 3300000, v }); // a failed read is tried again after five minutes
  return v;
}
const GK_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const gkGbp = (n) => "£" + Math.round(n).toLocaleString("en-GB");
const gkPct = (c) => (c > 0 ? "up " : c < 0 ? "down " : "") + Math.abs(c).toFixed(1) + "%";
const gkMonth = (t) => GK_MONTHS[+String(t.latest).slice(4, 6) - 1] + " " + String(t.latest).slice(0, 4);
const GK_TYPE = { D: "Detached", S: "Semi-detached", T: "Terraced", F: "Flat" };

// The pages, and what each one gets.
const GK_PAGES = {
  "/guides/property-auctions-stoke-on-trent": { slug: "stoke-on-trent", name: "Stoke-on-Trent", kind: "guide" },
  "/estate-agents-stoke-on-trent": { slug: "stoke-on-trent", name: "Stoke-on-Trent", kind: "agent" },
  "/estate-agents-staffordshire": { slug: "staffordshire", name: "Staffordshire", kind: "agent" },
  "/guides/pre-auction-offers-and-unsold-lots": { slug: "stoke-on-trent", name: "Stoke-on-Trent", kind: "unsold" },
  "/property-auction-stoke-on-trent": { slug: "stoke-on-trent", name: "Stoke-on-Trent", kind: "auction" },
  "/property-auction-staffordshire": { slug: "staffordshire", name: "Staffordshire", kind: "auction" },
};

function gkTiles(t, cfg, lead) {
  const ty = t.types.filter((x) => GK_TYPE[x.t] && x.med > 0 && x.n >= 20);
  const top = Math.max(...ty.map((x) => x.med), 1);
  const terr = ty.find((x) => x.t === "T");
  const tiles = [["Typical sold price", gkGbp(t.med), gkPct(t.chg) + " on the year before"],
    ["Homes sold", t.n.toLocaleString("en-GB"), "in the 12 months to " + gkMonth(t)]];
  if (lead === "guide" && terr) tiles.push(["Typical terraced house", gkGbp(terr.med), "the type of home that most often suits auction"]);
  else tiles.push(["Our fee on a typical home", gkGbp(t.med * 0.012), "1.2% including VAT"]);
  const bars = ty.map((x) => '<div class="gk-row"><span class="gk-l">' + GK_TYPE[x.t] + '</span><span class="gk-t"><i style="width:' +
    Math.max(8, Math.round((x.med / top) * 100)) + '%"></i></span><b>' + gkGbp(x.med) + "</b></div>").join("");
  return '<div class="gk-g">' + tiles.map(([a, b, c]) => '<div class="gk-c"><span>' + a + "</span><strong>" + b + "</strong><em>" + c + "</em></div>").join("") + "</div>" +
    (bars ? '<div class="gk-bars"><p class="gk-h">Typical sold price by type of home</p>' + bars + "</div>" : "") +
    '<p class="gk-src">From HM Land Registry sold prices for ' + grEsc(cfg.name) + ", 12 months to " + gkMonth(t) + '. See the full <a href="/house-prices/' + cfg.slug +
    '">' + grEsc(cfg.name) + " house price report</a> for every postcode and street.</p>";
}

function gkGuide(t, cfg) {
  const terr = t.types.find((x) => x.t === "T");
  const facts = '<section class="gk"><h2 id="gk-facts">Stoke-on-Trent auction facts</h2><p>The homes that suit auction best here are older terraced houses, ' +
    "tenanted homes and anything a lender may not lend on. This is what homes in the city have sold for over the last year.</p>" + gkTiles(t, cfg, "guide") + "</section>";
  const qa = [
    ["What kind of Stoke-on-Trent homes sell well at auction?", "Terraced houses that need work, tenanted homes and HMOs, probate homes and anything a mortgage lender may not lend on. " +
      (terr ? "Terraced homes in Stoke-on-Trent sold for a typical " + gkGbp(terr.med) + " in the 12 months to " + gkMonth(t) + ", which keeps them in reach of cash buyers and investors." : "")],
    ["How long does it take to sell a house at auction?", "Usually six to eight weeks from instruction to money in the bank: about four weeks of marketing, then contracts exchange when the bidding closes, and completion normally follows within 28 days."],
    ["How much does it cost to sell at auction in Stoke-on-Trent?", "Every fee we charge is on our fees page, including VAT. Our page on selling at auction in Stoke-on-Trent works the total out at local prices, next to what our estate agency would charge."],
    ["When are your Stoke-on-Trent auctions?", "We run timed online auctions, so buyers bid online, with an automatic maximum bid if they prefer. Our first sale is planned for around mid 2027, and you can ask for a free auction appraisal now."],
  ];
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  const faq = '<section class="gk gk-faq"><h2 id="gk-faq">Questions about selling at auction in Stoke-on-Trent</h2>' +
    qa.map(([q, a]) => "<h3>" + grEsc(q) + "</h3><p>" + grEsc(a).replace("on our fees page", 'on our <a href="/fees">fees page</a>')
      .replace("Our page on selling at auction in Stoke-on-Trent", 'Our page on <a href="/property-auction-stoke-on-trent">selling at auction in Stoke-on-Trent</a>') + "</p>").join("") +
    '<p>Ready to talk it through? See <a href="/property-auction-stoke-on-trent">selling your house at auction in Stoke-on-Trent</a> or ask for a <a href="/auctions/appraisal">free auction appraisal</a>.</p>' +
    '<script type="application/ld+json">' + JSON.stringify(ld).replace(/</g, "\\u003c") + "</script></section>";
  return { facts, faq };
}

function gkUnsold(t, cfg) {
  const terr = t.types.find((x) => x.t === "T");
  const qa = [
    ["What happens to an unsold auction property in Stoke-on-Trent?", "If the bidding does not reach the reserve, the property does not sell on the day. " +
      "The people who registered to bid are often still interested, so we contact them straight away, and an unsold lot can often still sell in the days after. " +
      "If it does not, you can enter the next auction at a new guide price, or sell through our estate agency instead."],
    ["Should I lower the reserve or sell on the open market?", "Start with what similar homes have sold for. " +
      (terr ? "Terraced houses in Stoke-on-Trent sold for a typical " + gkGbp(terr.med) + " in the 12 months to " + gkMonth(t) + ". " : "") +
      "If your reserve was well above homes like yours, a lower reserve may be enough. If your home is in good order and a buyer could get a mortgage on it, the open market may get a better price. " +
      "We are an estate agent and an auction house, so we can compare both routes for you."],
  ];
  return '<section class="gk gk-faq"><h2 id="gk-unsold">Unsold at auction in Stoke-on-Trent?</h2><p>Here is what homes in the city have sold for over the last year, to help you set the next price.</p>' +
    gkTiles(t, cfg, "guide") + qa.map(([q, a]) => "<h3>" + grEsc(q) + "</h3><p>" + grEsc(a) + "</p>").join("") +
    '<p>See <a href="/property-auction-stoke-on-trent">selling at auction in Stoke-on-Trent</a>, <a href="/estate-agents-stoke-on-trent">our Stoke-on-Trent estate agency</a>, ' +
    'or ask for a <a href="/auctions/appraisal">free auction appraisal</a>.</p></section>';
}

// Extra questions for the two auction selling pages (SEO step 1, 24 Dec 2026). Searchers ask about cost, tenants, speed,
// probate and which towns we cover; each answer carries a live local figure, and fees stay on /fees (no figures here).
const GK_AUC_TOWNS = [["stafford", "Stafford"], ["lichfield", "Lichfield"], ["tamworth", "Tamworth"], ["burton-upon-trent", "Burton upon Trent"],
  ["cannock", "Cannock"], ["newcastle-under-lyme", "Newcastle-under-Lyme"], ["stoke-on-trent", "Stoke-on-Trent"]];
function gkAuction(t, cfg) {
  const n = cfg.name, terr = t.types.find((x) => x.t === "T"), price = terr && terr.n >= 20 ? terr : null;
  const fig = price ? "Terraced houses in " + n + " sold for a typical " + gkGbp(price.med) + " in the 12 months to " + gkMonth(t) + "."
    : "Homes in " + n + " sold for a typical " + gkGbp(t.med) + " in the 12 months to " + gkMonth(t) + ".";
  const cost = ["How much does it cost to sell a house at auction in " + n + "?",
    "You pay an entry fee when the property goes into an auction. A traditional auction adds a commission, due only if the property sells. Every figure is on our fees page, including VAT. " +
    "The comparison on this page works out what you would keep at auction and with our estate agency, at " + n + " prices."];
  const speed = ["How quickly can I sell my house at auction in " + n + "?",
    "Usually six to eight weeks from instruction to money in the bank: about four weeks of marketing, then contracts exchange when the bidding closes, and completion normally follows within 28 days. " + fig];
  const qa = cfg.slug === "stoke-on-trent" ? [cost,
    ["Can I sell a house with tenants at auction in Stoke-on-Trent?", "Yes. Tenanted homes are common auction lots, because many buyers are landlords who want the rent from day one. " +
      "The tenancy carries on and the buyer takes it over. Put the tenancy agreement, the deposit details and the rent record in the legal pack so bidders can see the income."],
    speed] : [cost, speed,
    ["Can I sell an inherited house at auction in Staffordshire?", "Yes. Executors often choose auction because the sale date is fixed and the buyer is committed when bidding ends. " +
      "As contracts exchange on the day, most executors wait for the grant of probate before the auction. We can value the home and plan the sale while you wait."],
    ["Which Staffordshire towns do you sell at auction in?", "All of them, from the Moorlands to the south of the county. We have pages for selling at auction in " +
      GK_AUC_TOWNS.map((x) => x[1]).join(", ").replace(/, ([^,]+)$/, " and $1") + "."]];
  const link = (a) => grEsc(a).replace("on our fees page", 'on our <a href="/fees">fees page</a>')
    .replace(/selling at auction in ([^.]+)\.$/, (m, list) => "selling at auction in " +
      GK_AUC_TOWNS.reduce((s, [slug, name]) => s.replace(grEsc(name), '<a href="/property-auction-' + slug + '">' + grEsc(name) + "</a>"), list) + ".");
  const html = qa.map(([q, a]) => '<div class="bj-q"><h3>' + grEsc(q) + "</h3><p>" + link(a) + "</p></div>").join("") + "\n";
  return { qa, html };
}
// Adds questions to the page's own FAQPage data, so there is still one FAQPage on the page. Skips any it already has.
function gkFaqLd(h, qa) {
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(h))) {
    if (m[1].indexOf('"FAQPage"') < 0) continue;
    let j;
    try { j = JSON.parse(m[1]); } catch (e) { return h; }
    const all = (Array.isArray(j) ? j : [j]).flatMap((x) => (x && Array.isArray(x["@graph"]) ? x["@graph"] : [x]));
    const f = all.find((x) => x && x["@type"] === "FAQPage" && Array.isArray(x.mainEntity));
    if (!f) return h;
    const have = new Set(f.mainEntity.map((x) => x && x.name));
    qa.forEach(([q, a]) => { if (!have.has(q)) f.mainEntity.push({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } }); });
    const out = '<script type="application/ld+json">' + JSON.stringify(j).replace(/</g, "\\u003c") + "</script>";
    return h.slice(0, m.index) + out + h.slice(m.index + m[0].length);
  }
  return h;
}

function gkAgent(t, cfg) {
  return '<section class="gk"><h2 id="gk-facts">' + grEsc(cfg.name) + " market at a glance</h2>" + gkTiles(t, cfg, "agent") +
    '<p class="gk-src">How our fee compares with other agents: <a href="/estate-agent-fees-' + cfg.slug + '">estate agent fees in ' + grEsc(cfg.name) +
    '</a>. For your own home, get an <a href="/instant-valuation">instant online estimate</a>.</p></section>';
}

const GK_CSS = '<style id="gk-css">.gk{margin:30px 0;padding:22px 22px 18px;background:#F3F5F7;border-radius:8px}.gk h2{margin:0 0 10px!important}.gk>p{margin:0 0 14px}' +
  ".gk-g{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:0 0 16px}.gk-c{background:#fff;border:1px solid #D5DCE3;border-radius:6px;padding:14px 16px}" +
  ".gk-c span{display:block;font-size:13px;color:#5B6B7A;text-transform:uppercase;letter-spacing:.04em}.gk-c strong{display:block;font-size:26px;line-height:1.2;color:#1E2B38;margin:4px 0 2px;font-variant-numeric:tabular-nums}" +
  ".gk-c em{display:block;font-style:normal;font-size:14px;color:#5B6B7A;line-height:1.4}.gk-bars{background:#fff;border:1px solid #D5DCE3;border-radius:6px;padding:14px 16px;margin:0 0 12px}" +
  ".gk-h{margin:0 0 10px!important;font-size:14px;color:#5B6B7A}.gk-row{display:grid;grid-template-columns:120px 1fr 92px;gap:10px;align-items:center;margin:6px 0}" +
  ".gk-l{font-size:15px}.gk-t{height:10px;background:#E6EBF0;border-radius:5px;overflow:hidden}.gk-t i{display:block;height:100%;background:#2F4558;border-radius:5px}" +
  ".gk-row b{text-align:right;font-variant-numeric:tabular-nums}.gk-src{font-size:14px;color:#5B6B7A;margin:0!important}.gk-faq h3{margin:18px 0 6px!important;font-size:18px}.gk-faq p{margin:0 0 8px}" +
  ".gk-wrap{max-width:1224px;margin:32px 0 24px}.gk-wrap .gk{margin:0}" +
  "@media(max-width:700px){.gk{padding:18px 16px 14px}.gk-g{grid-template-columns:1fr}.gk-row{grid-template-columns:96px 1fr 80px}}</style>";

async function gkAfter(h, path) {
  const cfg = GK_PAGES[path];
  if (!cfg) return h;
  h = h.replace(/<!--gk-->[\s\S]*?<!--\/gk-->/g, "");
  const t = await gkTown(cfg.slug);
  if (!t) return h;
  const wrap = (s) => "<!--gk-->" + s + "<!--/gk-->";
  if (cfg.kind === "guide") {
    const { facts, faq } = gkGuide(t, cfg);
    const s2 = h.indexOf('<h2 id="s2"');
    if (s2 < 0) return h;
    h = h.slice(0, s2) + wrap(facts) + h.slice(s2);
    const rg = h.indexOf(">Related guides</h2>"), at = rg >= 0 ? h.lastIndexOf("<h2", rg) : -1;
    if (at > 0) h = h.slice(0, at) + wrap(faq) + h.slice(at);
  } else if (cfg.kind === "auction") {
    // Into the page's "Questions" list, just before the "Auctions nearby" heading.
    const an = h.indexOf(">Auctions nearby</h2>"), at = an >= 0 ? h.lastIndexOf("<h2", an) : -1;
    if (at < 0 || h.lastIndexOf('class="bj-q"', at) < 0) return h;
    const { qa, html } = gkAuction(t, cfg);
    h = h.slice(0, at) + wrap(html) + h.slice(at);
    h = gkFaqLd(h, qa);
  } else if (cfg.kind === "unsold") {
    const rg = h.indexOf(">Related guides</h2>"), at = rg >= 0 ? h.lastIndexOf("<h2", rg) : -1;
    if (at < 0) return h;
    h = h.slice(0, at) + wrap(gkUnsold(t, cfg)) + h.slice(at);
  } else {
    // Near the top: before the selling calculator (gcAfter), else after the hero, else at the start of the text.
    let at = h.indexOf('<!--gr--><section class="gc"');
    if (at < 0) { const l = h.indexOf('<p class="px-lede">'), s = l >= 0 ? h.indexOf("</section>", l) : -1; at = s >= 0 ? s + 10 : -1; }
    if (at < 0) { const p = h.indexOf('<div class="prose">'); at = p >= 0 ? p + 19 : -1; }
    if (at < 0) return h;
    h = h.slice(0, at) + wrap('<div class="gk-wrap">' + gkAgent(t, cfg) + "</div>") + h.slice(at);
  }
  if (!h.includes('id="gk-css"')) h = h.replace("</head>", GK_CSS + "</head>");
  return h;
}
