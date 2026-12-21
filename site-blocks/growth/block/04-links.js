// ---- Growth v1 (4): links between our own pages. A "related pages" block at the end of each article, a sentence
// linking town and auction pages to their house price report, and a band of grouped links above the footer on
// every page. ----
const GL_CSS = `<style id="gl-css">
.gl{border-top:1px solid #E4DED1;margin:36px 0 0;padding:24px 0 0;max-width:780px}
.gl>h2{font-size:24px;line-height:1.2;margin:0 0 16px;color:#12213F}
.gl-g{margin:0 0 18px}.gl-g h3{font-size:14px;margin:0 0 9px;color:#5B5E66;font-weight:700}
.gl-chips{display:flex;flex-wrap:wrap;gap:8px}
.gl-chips a{display:inline-block;background:#fff;border:1px solid #DCD6CA;border-radius:999px;padding:8px 14px;font-size:14.5px;line-height:1.3;font-weight:600;color:#12213F;text-decoration:none!important}
.gl-chips a:hover{border-color:#12213F}
.gl-wide{max-width:1200px;margin:0 auto 40px;padding:0 48px;box-sizing:border-box}.gl-wide .gl{max-width:none}
@media (max-width:900px){.gl-wide{padding:0 20px}}
.gl-band{background:#F6F3EC;border-top:1px solid #E4DED1;padding:40px 0 34px;margin:0}
.gl-bin{max-width:1200px;margin:0 auto;padding:0 48px;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px;box-sizing:border-box}
.gl-band h2{font-size:15px;line-height:1.3;font-weight:800;color:#12213F;margin:0 0 11px}
.gl-band ul{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.gl-band li{margin:0;padding:0}.gl-band li:before{content:none!important}
.gl-band a{font-size:14.5px;line-height:1.35;color:#3A3D45;text-decoration:none}.gl-band a:hover{text-decoration:underline;color:#12213F}
@media (max-width:900px){.gl-bin{grid-template-columns:repeat(2,minmax(0,1fr));padding:0 20px;gap:26px 16px}.gl-band{padding:30px 0 24px}.gl-band a{display:inline-block;padding:3px 0}}
</style>`;
// Seller pages the report Worker serves for some towns only (render.js LIST_TOWNS / CASH_TOWNS).
const GL_LIST = new Set(["stoke-on-trent", "staffordshire"]), GL_CASH = new Set(["stoke-on-trent"]);
const GL_TOP = ["stoke-on-trent", "birmingham", "wolverhampton", "coventry", "solihull", "walsall", "stafford", "staffordshire"];
function glChips(list) { return '<div class="gl-chips">' + list.map((l) => '<a href="' + l[0] + '">' + l[1] + "</a>").join("") + "</div>"; }
function glGroup(title, list) { return list.length ? '<div class="gl-g"><h3>' + title + "</h3>" + glChips(list) + "</div>" : ""; }
function glKind(slug) { for (const k of Object.keys(GC_GUIDES)) if (GC_GUIDES[k].includes(slug)) return k; return ""; }
// The groups of related links for a page. idx: the report figures, or null while the reports are not live.
function glGroups(path, idx) {
  const rep = !!idx, out = [];
  const tools = { sell: [["/instant-valuation", "Instant online valuation"], [GC_PAGE.sell, "Cost of selling a house calculator"], ["/price-guide", "Sold prices in your postcode"], ["/which-route", "Estate agency or auction? A one-minute check"]],
    route: [["/which-route", "Estate agency or auction? A one-minute check"], [GC_PAGE.route, "Auction or estate agent calculator"], ["/instant-valuation", "Instant online valuation"], ["/auctions", "Our auctions"]],
    sdlt: [[GC_PAGE.sdlt, "Stamp duty calculator"], ["/buy", "Register as a buyer"], ["/price-guide", "Sold prices in your postcode"]],
    abuy: [[GC_PAGE.abuy, "Auction buying costs calculator"], [GC_PAGE.sdlt, "Stamp duty calculator"], ["/auctions", "Our auctions"]],
    yield: [[GC_PAGE.yield, "Rental yield calculator"], ["/landlords-and-investors", "Landlords and investors"], [GC_PAGE.abuy, "Auction buying costs calculator"]],
    "": [["/instant-valuation", "Instant online valuation"], ["/calculators", "Property calculators"], ["/price-guide", "Sold prices in your postcode"], ["/areas", "Areas we cover"]] };
  const local = (slug) => { const n = GR_TOWNS[slug]; return [["/estate-agents-" + slug, "Estate agents in " + n], ["/property-auction-" + slug, "Sell at auction in " + n]].concat(rep && grTown(idx, slug) ? [["/house-prices/" + slug, n + " house prices"]].concat(slug !== "solihull" ? [["/estate-agent-fees-" + slug, "Estate agent fees in " + n]] : []) : []); };
  const feesBy = () => rep ? GL_TOP.filter((s) => s !== "solihull" && grTown(idx, s)).slice(0, 6).map((s) => ["/estate-agent-fees-" + s, "Estate agent fees in " + GR_TOWNS[s]]) : [];
  // The neighbourhood pages under a town (index.places, served by the report Worker), and the seller pages for it.
  const hoods = (slug) => rep ? (idx.places || []).filter((x) => x.parent === slug).map((x) => ["/estate-agents-" + x.slug, "Estate agents in " + x.name]) : [];
  const selling = (slug) => { const n = GR_TOWNS[slug]; return rep && grTown(idx, slug) ? [["/house-valuation-" + slug, "House valuation in " + n], ["/sell-my-house-fast-" + slug, "Sell my house fast in " + n]]
    .concat(GL_LIST.has(slug) ? [["/list-my-house-" + slug, "List your house in " + n]] : [], GL_CASH.has(slug) ? [["/cash-house-buyers-" + slug, "Cash house buyers in " + n]] : []) : []; };
  const pcs = (slug) => rep ? idx.districts.filter((d) => d.town === slug).slice(0, 14).map((d) => ["/house-prices/" + d.d.toLowerCase(), d.d + " " + d.name]) : [];
  let m;
  if ((m = /^\/(estate-agents|property-auction)-([a-z-]+)$/.exec(path)) && GR_TOWNS[m[2]]) {
    const s = m[2], n = GR_TOWNS[s], ea = m[1] === "estate-agents";
    out.push(["More for " + n, local(s).filter((l) => l[0] !== path).concat(ea ? tools.sell.slice(0, 3) : tools.route.slice(0, 2))]);
    if (ea) out.push(["Neighbourhoods in " + n, hoods(s)], ["Selling in " + n, selling(s)]);
    out.push(["House prices by postcode in " + n, pcs(s)]);
    out.push([ea ? "Estate agents in other areas" : "Auctions in other areas", Object.keys(GR_TOWNS).filter((x) => x !== s).map((x) => ["/" + m[1] + "-" + x, GR_TOWNS[x]])]);
    return out;
  }
  if ((m = /^\/guides\/([a-z0-9-]+)$/.exec(path))) {
    const k = glKind(m[1]);
    out.push(["Tools", tools[k]]);
    const place = /stoke-on-trent/.test(m[1]) ? "stoke-on-trent" : /solihull/.test(m[1]) ? "solihull" : /birmingham/.test(m[1]) ? "birmingham" : /staffordshire/.test(m[1]) ? "staffordshire" : "";
    if (place) out.push([GR_TOWNS[place], local(place)]);
    if (k === "sell" || k === "route") out.push(["Estate agent fees by area", feesBy()]);
    else if (rep) out.push(["House prices", [["/market-reports", "House price reports by town and postcode"]].concat(GL_TOP.slice(0, 4).map((s) => ["/house-prices/" + s, GR_TOWNS[s] + " house prices"]))]);
    return out;
  }
  if (path === "/areas") {
    // /areas has "</article>" only inside a script string, so glAfter puts these above the footer band instead.
    for (const s of Object.keys(GR_TOWNS)) { const h = hoods(s); if (h.length) out.push(["Neighbourhoods in " + GR_TOWNS[s], h]); }
    return out;
  }
  const core = { "/estate-agency": "sell", "/auctions": "route", "/buy": "sdlt", "/landlords-and-investors": "yield", "/price-guide": "sell", "/our-promise": "sell", "/about": "", "/faq": "", "/developers-and-land": "route", "/instruct": "sell" };
  if (path in core) {
    out.push(["Tools", tools[core[path]].filter((l) => l[0] !== path)]);
    if (core[path] === "sell") out.push(["Estate agent fees by area", feesBy()]);
    if (rep) out.push(["House prices", [["/market-reports", "House price reports by town and postcode"]].concat(GL_TOP.slice(0, 5).map((s) => ["/house-prices/" + s, GR_TOWNS[s] + " house prices"]))]);
    out.push(["Areas", GL_TOP.slice(0, 6).map((s) => ["/estate-agents-" + s, "Estate agents in " + GR_TOWNS[s]]).concat([["/areas", "All areas"]])]);
    return out;
  }
  return out;
}
function glBand(idx) {
  const col = (t, list) => "<div><h2>" + t + "</h2><ul>" + list.map((l) => '<li><a href="' + l[0] + '">' + l[1] + "</a></li>").join("") + "</ul></div>";
  const prices = (idx ? [["/market-reports", "House price reports"]].concat(GL_TOP.map((s) => ["/house-prices/" + s, GR_TOWNS[s] + " house prices"])) : []).concat([["/price-guide", "Sold prices by postcode"]]);
  return '<nav class="gl-band" aria-label="More on this site"><div class="gl-bin">'
    + col("Selling", [["/sell#form", "Free valuation"], ["/instant-valuation", "Instant online valuation"], ["/which-route", "Estate agency or auction?"], ["/estate-agency", "Estate agency"], ["/auctions", "Auctions"], ["/probate-property-auction", "Probate property"], ["/landlords-and-investors", "Landlords and investors"], ["/our-promise", "Our 12 promises"]])
    + col("House prices", prices)
    + col("Calculators", [[GC_PAGE.sdlt, "Stamp duty calculator"], [GC_PAGE.sell, "Cost of selling a house"], [GC_PAGE.route, "Auction or estate agent?"], [GC_PAGE.abuy, "Auction buying costs"], [GC_PAGE.yield, "Rental yield calculator"], ["/calculators", "All calculators"]])
    + col("Areas", GL_TOP.map((s) => ["/estate-agents-" + s, "Estate agents in " + GR_TOWNS[s]]).concat([["/areas", "All areas we cover"]]))
    + "</div></nav>";
}
function glAfter(h, path, idx) {
  if (h.includes('class="gl-band"') || h.includes('class=\\"gl-band\\"')) return h;
  const FOOT = '<footer id="ae-foot"', TFOOT = '<footer id=\\"ae-foot\\"', ART = "</article>";
  if (grCount(h, FOOT) !== 1) return h;
  let m;
  // A sentence from the price section of a town or auction page to its full report.
  if (idx && (m = /^\/(estate-agents|property-auction)-([a-z-]+)$/.exec(path)) && grTown(idx, m[2])) {
    const n = GR_TOWNS[m[2]], link = '<!--gr--><p>See the full <a href="/house-prices/' + m[2] + '">' + n + " house price report</a>, with prices by postcode and by street, from HM Land Registry sold prices.</p><!--/gr-->";
    const re = m[1] === "estate-agents" ? /<h2 id="s3">Local prices<\/h2>/g : /<h2 id="u3">[^<]* house prices<\/h2>/g, hits = h.match(re);
    if (hits && hits.length === 1) h = h.replace(re, (x) => x + link);
  }
  const groups = glGroups(path, idx).filter((g) => g[1] && g[1].length);
  if (groups.length && path === "/areas") {
    const f0 = h.lastIndexOf(FOOT);
    h = h.slice(0, f0) + '<!--gr--><div class="gl-wide"><section class="gl" aria-labelledby="gr-rel"><h2 id="gr-rel">Neighbourhood pages</h2>' + groups.map((g) => glGroup(g[0], g[1])).join("") + "</section></div><!--/gr-->" + h.slice(f0);
  } else if (groups.length && grCount(h, ART) === 1) {
    const at = h.indexOf(ART);
    h = h.slice(0, at) + '<!--gr--><section class="gl" aria-labelledby="gr-rel"><h2 id="gr-rel">Related pages</h2>' + groups.map((g) => glGroup(g[0], g[1])).join("") + "</section><!--/gr-->" + h.slice(at);
  }
  const band = glBand(idx);
  if (grCount(h, TFOOT) === 1) {
    const t = h.indexOf(TFOOT); h = h.slice(0, t) + grTpl(band) + h.slice(t);
    const TH = "<\\u002Fhead>"; if (grCount(h, TH) === 1 && !h.includes('id=\\"gl-css\\"')) { const th = h.indexOf(TH); h = h.slice(0, th) + grTpl(GL_CSS) + h.slice(th); }
  }
  const f = h.lastIndexOf(FOOT); h = h.slice(0, f) + band + h.slice(f);
  return grHead(h, GL_CSS, "gl-css");
}
