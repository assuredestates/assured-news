// ---- Growth v1 (3): where each calculator goes, and the five single-calculator pages ----
const GR_TOWNS = { "stoke-on-trent": "Stoke-on-Trent", birmingham: "Birmingham", solihull: "Solihull", coventry: "Coventry", wolverhampton: "Wolverhampton", walsall: "Walsall",
  staffordshire: "Staffordshire", warwickshire: "Warwickshire", "newcastle-under-lyme": "Newcastle-under-Lyme", stafford: "Stafford", lichfield: "Lichfield", tamworth: "Tamworth",
  "burton-upon-trent": "Burton upon Trent", cannock: "Cannock", dudley: "Dudley", "west-bromwich": "West Bromwich", "sutton-coldfield": "Sutton Coldfield", nuneaton: "Nuneaton", rugby: "Rugby", "leamington-spa": "Leamington Spa" };
// The house price report pages (/market-reports, /house-prices/*) are a separate Worker. Links to them, and the
// local prices used to set up the calculators, only appear once this is true and the figures can be read.
const GR_REPORTS = true;
const GR_DATA = "https://raw.githubusercontent.com/assuredestates/assured-news/main/site-data/reports/";
let GR_IDX = null, GR_IDX_AT = 0;
async function grIndex() {
  if (!GR_REPORTS) return null;
  const now = Date.now();
  if (GR_IDX_AT && now - GR_IDX_AT < 3600000) return GR_IDX;
  try {
    const r = await fetch(GR_DATA + "index.json", { cf: { cacheTtl: 3600, cacheEverything: true } });
    const j = r.ok ? await r.json() : null;
    GR_IDX = j && Array.isArray(j.towns) && Array.isArray(j.districts) ? j : null;
  } catch (e) { GR_IDX = null; }
  GR_IDX_AT = GR_IDX ? now : now - 3300000; // a failed read is tried again after five minutes
  return GR_IDX;
}
function grTown(idx, slug) { return idx ? idx.towns.find((t) => t.slug === slug) || null : null; }
const GC_GUIDES = {
  sdlt: ["how-to-buy-a-house-step-by-step", "first-time-buyer-guide", "stamp-duty-in-england", "buying-a-home-in-stoke-on-trent", "buying-a-rural-home-in-staffordshire", "conveyancing-for-buyers", "leasehold-flats-extra-checks", "choosing-the-right-survey"],
  abuy: ["how-to-buy-at-auction-step-by-step", "registering-to-bid", "auction-buyer-fees-compared", "what-is-in-an-auction-legal-pack", "special-conditions-and-hidden-costs", "legal-pack-checklist-for-buyers", "viewing-an-auction-property", "what-happens-on-auction-day", "after-the-hammer-falls", "bridging-loans-and-auction-finance", "funding-options-at-a-glance", "how-a-property-auction-works-solihull"],
  route: ["selling-at-auction-solihull", "is-auction-right-for-my-property", "auction-seller-fees-compared", "tips-for-a-successful-auction-sale", "traditional-vs-modern-method-auction", "guide-price-vs-reserve-price", "pre-auction-offers-and-unsold-lots", "how-to-sell-a-property-fast", "property-auctions-stoke-on-trent", "selling-a-house-with-structural-problems", "selling-a-property-that-needs-refurbishment", "probate-sales-steps-for-executors", "selling-an-inherited-property", "beware-of-quick-sale-companies", "cost-of-holding-an-empty-property", "tenants-in-situ-or-vacant-possession"],
  sell: ["how-to-sell-your-house-step-by-step", "choosing-an-estate-agent", "estate-agent-fees-solihull-compared", "handling-offers", "paperwork-before-marketing", "preparing-your-home-for-viewings", "should-i-renovate-before-selling", "selling-a-house-during-divorce", "divorce-options-for-the-family-home", "conveyancing-for-sellers", "conveyancing-costs-and-delays", "capital-gains-tax-when-you-sell", "selling-a-house-in-stoke-on-trent", "stoke-on-trent-house-prices", "selling-before-probate-is-granted", "inheriting-with-siblings", "landlords-selling-up-2026", "selling-a-rental-or-hmo-in-stoke-on-trent", "selling-an-hmo-birmingham", "selling-a-house-flat-or-hmo"],
  yield: ["residential-and-buy-to-let-mortgages", "refurbishment-and-development-finance", "buying-commercial-property-use-classes-and-leases", "commercial-property-costs-tax-and-checks"],
};
const GC_PAGE = { sell: "/calculators/cost-of-selling-a-house", route: "/calculators/auction-or-estate-agent", sdlt: "/calculators/stamp-duty-calculator", abuy: "/calculators/auction-buying-costs", yield: "/calculators/rental-yield-calculator" };
const GC_ALL = ['<a href="/calculators">All calculators</a>'];
// Which calculator a page gets, and how it is set up. null = none.
function gcPick(path, idx) {
  let m;
  const more = (k) => [[GC_PAGE[k], "Open this calculator on its own page"], ["/calculators", "All calculators"]];
  if ((m = /^\/estate-agents-([a-z-]+)$/.exec(path)) && GR_TOWNS[m[1]]) {
    const t = grTown(idx, m[1]), n = GR_TOWNS[m[1]];
    return { k: "sell", pos: "top", h: "Selling in " + n + " with Assured Estates: what you would keep", price: t && t.med,
      p: "Slide to the price you hope for. It uses our fee of 1% + VAT, paid on completion." + (t && t.med ? " The sale price starts at the middle price of homes sold in " + n + " in the last 12 months." : ""), more: more("sell") };
  }
  if ((m = /^\/property-auction-([a-z-]+)$/.exec(path)) && GR_TOWNS[m[1]]) {
    const t = grTown(idx, m[1]), n = GR_TOWNS[m[1]];
    return { k: "route", pos: "top", h: "Our estate agency or our auction in " + n + ": which leaves you more?", price: t && t.med,
      p: "Slide to your price. It uses our own fees: 1% + VAT with our estate agency, 1.5% + VAT at our auction.", more: more("route") };
  }
  if (path === "/estate-agency") return { k: "sell", pos: "top", h: "Selling with Assured Estates: what you would keep", p: "Slide to the price you hope for. It uses our fee of 1% + VAT, paid on completion.", more: more("sell") };
  if (path === "/auctions") return { k: "route", pos: "top", h: "Our estate agency or our auction: which leaves you more?", p: "Slide to your price. It uses our own fees: 1% + VAT with our estate agency, 1.5% + VAT at our auction.", more: more("route") };
  if (path === "/landlords-and-investors") return { k: "route", pos: "end", h: "Our estate agency or our auction: which leaves you more?", p: "Slide to your price. It uses our own fees: 1% + VAT with our estate agency, 1.5% + VAT at our auction.", more: more("route") };
  if (path === "/buy") return { k: "sdlt", pos: "top", h: "Buying through Assured Estates? Your stamp duty", p: "Slide to the price and tap who is buying.", href: "/buy#gf", more: more("sdlt") };
  if ((m = /^\/guides\/([a-z0-9-]+)$/.exec(path))) {
    for (const k of Object.keys(GC_GUIDES)) if (GC_GUIDES[k].includes(m[1])) {
      const o = { sell: { h: "Selling with Assured Estates: what you would keep", p: "Slide to the price you hope for. It uses our fee of 1% + VAT, paid on completion." },
        route: { h: "Our estate agency or our auction: which leaves you more?", p: "Slide to your price. It uses our own fees: 1% + VAT with our estate agency, 1.5% + VAT at our auction." },
        sdlt: { h: "Buying through Assured Estates? Your stamp duty", p: "Slide to the price and tap who is buying.", href: "/buy#gf" },
        abuy: { h: "Buying at our auctions: what you would pay", p: "Slide to your winning bid. Our first auction is in late June 2027.", href: "/auctions#gf" },
        yield: { h: "Investing with us: the rental yield", p: "Slide to the price and the rent. Before mortgage costs and income tax.", href: "/buy#gf" } }[k];
      return Object.assign({ k, pos: "end", more: more(k) }, o);
    }
  }
  return null;
}
async function gcAfter(h, path, idx) {
  if (h.includes('id="gc"')) return h;
  const o = gcPick(path, idx);
  if (!o) return h;
  const html = "<!--gr-->" + gcHtml(o.k, o) + "<!--/gr-->";
  const PROSE = '<div class="prose">', BODY = '<div class="bj-body">', REL = '<section class="related">', ART = "</article>";
  let at = -1;
  if (o.pos === "top") at = grCount(h, PROSE) === 1 ? h.indexOf(PROSE) : grCount(h, BODY) === 1 ? h.indexOf(BODY) : -1;
  if (o.pos === "end") at = grCount(h, REL) === 1 ? h.indexOf(REL) : grCount(h, ART) === 1 ? h.indexOf(ART) : -1;
  if (at < 0) return h;
  h = h.slice(0, at) + html + h.slice(at);
  return grBody(grHead(h, GC_CSS, "gc-css"), gcJs());
}

// The five pages. Each is built from the price guide page's frame, like /which-route and /instant-valuation.
const GC_PAGES = {
  "stamp-duty-calculator": { k: "sdlt", crumb: "Stamp duty calculator", h1: "Stamp duty calculator",
    title: "Stamp duty calculator for England: 2026 rates | Assured Estates",
    desc: "Work out Stamp Duty Land Tax on a home in England at the current rates, for home movers, first-time buyers and second homes. Free, no sign-up.",
    lede: "Work out the Stamp Duty Land Tax on a home in England at the rates in force now, whether you are moving home, buying for the first time or buying an extra property.",
    calc: { h: "How much stamp duty will you pay?", p: "Slide to the price and tap who is buying. The answer updates as you go.", href: "/buy#gf" },
    body: `<h2 id="c2">Stamp duty rates in England</h2><p>These are the residential rates in force since 1 April 2025. You pay each rate only on the part of the price inside that band.</p>
<table><thead><tr><th>Part of the price</th><th>Moving home</th><th>Extra property</th></tr></thead><tbody><tr><td>Up to &pound;125,000</td><td>0%</td><td>5%</td></tr><tr><td>&pound;125,001 to &pound;250,000</td><td>2%</td><td>7%</td></tr><tr><td>&pound;250,001 to &pound;925,000</td><td>5%</td><td>10%</td></tr><tr><td>&pound;925,001 to &pound;1.5 million</td><td>10%</td><td>15%</td></tr><tr><td>Above &pound;1.5 million</td><td>12%</td><td>17%</td></tr></tbody></table>
<p>First-time buyers pay nothing on the first &pound;300,000 and 5% from &pound;300,001 to &pound;500,000. Above &pound;500,000 there is no first-time buyer relief and the standard rates apply. Buyers who are not UK residents pay 2% more on every band.</p>
<h2 id="c3">Worked example</h2><p>On a &pound;250,000 home, someone moving home pays nothing on the first &pound;125,000 and 2% on the next &pound;125,000, which is &pound;2,500. A first-time buyer pays nothing. Someone buying it as a second home or buy-to-let pays &pound;15,000.</p>`,
    faq: [["When do I pay stamp duty?", "Within 14 days of completion. Your solicitor normally sends the return and pays it for you from the money you give them for completion."],
      ["Do first-time buyers pay stamp duty?", "Not on the first &pound;300,000, as long as the price is &pound;500,000 or less and everyone buying has never owned a home anywhere in the world. From &pound;300,001 to &pound;500,000 the rate is 5%."],
      ["Do you pay stamp duty on a property bought at auction?", "Yes. Stamp duty is the same however you buy. At auction it is worked out on the winning bid and is due within 14 days of completion, which is normally 28 days after the auction."],
      ["Does this cover Scotland and Wales?", "No. Scotland has Land and Buildings Transaction Tax and Wales has Land Transaction Tax, each with its own rates."]],
    rel: [["/guides/stamp-duty-in-england", "Stamp duty in England: the guide"], ["/guides/first-time-buyer-guide", "First-time buyer guide"], ["/guides/how-to-buy-a-house-step-by-step", "How to buy a house, step by step"], ["/buy", "Register as a buyer"]] },
  "cost-of-selling-a-house": { k: "sell", crumb: "Cost of selling a house", h1: "Cost of selling a house calculator",
    title: "Cost of selling a house calculator: what you walk away with",
    desc: "Work out what it costs to sell a house and what you would walk away with after the estate agent, solicitor and mortgage. Free, no sign-up.",
    lede: "Put in the price you hope for, the fee you have been quoted and what is left on the mortgage, and see what you would walk away with.",
    calc: { h: "Selling with Assured Estates: what you would keep", p: "Slide to your price. It uses our fee of 1% + VAT, paid on completion." },
    body: `<h2 id="c2">What it costs to sell a house</h2><p>Most sellers pay for four things.</p><ul><li><b>The estate agent.</b> Usually a percentage of the sale price plus VAT, paid on completion. Ask whether there is a tie-in, a withdrawal fee or anything to pay upfront.</li><li><b>The solicitor or conveyancer.</b> The calculator starts at &pound;1,200 including VAT, which is our estimate for a straightforward sale. A leasehold flat usually costs more, so ask for a quote.</li><li><b>An energy performance certificate</b>, if the home does not have one from the last ten years.</li><li><b>Removals</b>, and paying off the mortgage, including any early repayment charge.</li></ul>
<h2 id="c3">Worked example</h2><p>On a &pound;250,000 sale with an estate agent's fee of 1% + VAT (&pound;3,000), a solicitor at &pound;1,200 and no mortgage, you would walk away with about &pound;245,800.</p>`,
    faq: [["How much does it cost to sell a house?", "For most homes it is the estate agent's fee plus VAT, the solicitor, an energy performance certificate if you need one, and removals. Put your own quotes into the calculator above to see the total, before paying off any mortgage."],
      ["When do I pay the estate agent?", "Normally on completion, out of the sale money, through your solicitor. Check your agreement for anything charged upfront or if you withdraw."],
      ["Is there tax to pay when I sell my home?", "Not usually. Your main home is normally free of capital gains tax. A second home, a rental or an inherited property can be different, so ask a tax adviser."]],
    rel: [["/guides/how-to-sell-your-house-step-by-step", "How to sell your house, step by step"], ["/guides/conveyancing-for-sellers", "Conveyancing for sellers"], ["/fees", "Our fees"], ["/instant-valuation", "Instant online valuation"]] },
  "auction-or-estate-agent": { k: "route", crumb: "Auction or estate agent", h1: "Auction or estate agent calculator",
    title: "Auction or estate agent calculator: which leaves you more?",
    desc: "Compare what you would keep selling a house at auction or through an estate agent, including fees and the cost of waiting. Free, no sign-up.",
    lede: "Compare what you would keep selling at auction or on the open market, once the fees and the cost of waiting are taken off.",
    calc: { h: "Which route leaves you more?", p: "Slide to your price. It uses our own fees: 1% + VAT with our estate agency, 1.5% + VAT at our auction." },
    body: `<h2 id="c2">How to compare the two</h2><p>The open market usually aims for the higher price but takes longer and a buyer can pull out until contracts are exchanged. At auction, contracts are exchanged when the hammer falls and completion is normally 28 days later, so the sale is quicker and certain, but the price can be lower.</p><p>Every month you keep the property costs money: mortgage interest, council tax, insurance and bills. For an empty or inherited home, that cost is often what decides it.</p>
<h2 id="c3">Worked example</h2><p>A &pound;200,000 home that costs &pound;600 a month to keep. On the open market with an estate agent's fee of 1% + VAT, completing in five months, you keep about &pound;194,600. At auction with a fee of 1.5% + VAT, completing in two months, you keep about &pound;195,200. If the auction price were &pound;10,000 lower, the open market would be ahead.</p>`,
    faq: [["Is it better to sell at auction or through an estate agent?", "It depends on the property and how quickly you need the money. Auction suits homes that need work, tenanted or probate properties and anything hard to mortgage. A home in good order usually does better on the open market."],
      ["How quickly does an auction sale complete?", "Normally 28 days after the auction, because contracts are exchanged the moment the hammer falls."],
      ["Can I try both?", "Yes. We value for both routes at the same visit and tell you which we would choose. Our first auction is in late June 2027."]],
    rel: [["/which-route", "Which route suits your property? A two-minute check"], ["/guides/is-auction-right-for-my-property", "Is auction right for my property?"], ["/guides/auction-seller-fees-compared", "Auction seller fees compared"], ["/auctions", "Our auctions"]] },
  "auction-buying-costs": { k: "abuy", crumb: "Auction buying costs", h1: "Auction buying costs calculator",
    title: "Auction buying costs calculator: fees, deposit and stamp duty",
    desc: "Work out what you pay on auction day and the full cost of buying a property at auction: deposit, buyer's fee, stamp duty and solicitor.",
    lede: "See what you would pay on auction day and in total if your bid wins: the deposit, the buyer's fee, stamp duty and your solicitor.",
    calc: { h: "What does it cost to buy at auction?", p: "Slide to your winning bid. The answer updates as you go.", href: "/auctions#gf" },
    body: `<h2 id="c2">What you pay, and when</h2><ul><li><b>On auction day:</b> the deposit, usually 10% of your bid, and the auction house's buyer's fee.</li><li><b>Within about 28 days:</b> the rest of the price, on completion.</li><li><b>Within 14 days of completion:</b> stamp duty, usually paid by your solicitor.</li><li><b>Along the way:</b> your solicitor, a survey if you want one, and anything the seller has added in the special conditions, such as their search fees.</li></ul>
<h2 id="c3">Worked example</h2><p>A winning bid of &pound;150,000 with a 10% deposit and a buyer's fee of 1.5% + VAT. On the day you pay &pound;15,000 deposit and &pound;2,700 in fees. With &pound;500 stamp duty for a home mover and &pound;1,500 for a solicitor, the total cost of buying is about &pound;154,700.</p>`,
    faq: [["What fees do buyers pay at auction?", "A buyer's fee to the auction house, sometimes called a buyer's premium or administration fee, on top of the winning bid. It varies a lot between auction houses, so check before you bid."],
      ["Do you pay stamp duty on auction property?", "Yes, at the same rates as any other purchase, worked out on the winning bid."],
      ["What happens if I cannot complete?", "You lose your deposit and the seller can claim their losses from you. Have your money and your solicitor ready before you bid."]],
    rel: [["/guides/how-to-buy-at-auction-step-by-step", "How to buy at auction, step by step"], ["/guides/auction-buyer-fees-compared", "Auction buyer fees compared"], ["/guides/legal-pack-checklist-for-buyers", "Legal pack checklist for buyers"], ["/auctions", "Our auctions"]] },
  "rental-yield-calculator": { k: "yield", crumb: "Rental yield calculator", h1: "Rental yield calculator",
    title: "Rental yield calculator: gross and net yield on a buy-to-let",
    desc: "Work out the gross and net rental yield on a buy-to-let, including empty weeks, running costs and stamp duty. Free, no sign-up.",
    lede: "Work out the gross and net yield on a rental property, with empty weeks, running costs and stamp duty taken into account.",
    calc: { h: "What yield would it give you?", p: "Slide to the price and the rent. The answer updates as you go.", href: "/buy#gf" },
    body: `<h2 id="c2">Gross and net yield</h2><p><b>Gross yield</b> is a full year's rent divided by the purchase price. It is the quick figure used to compare properties.</p><p><b>Net yield</b> takes off the weeks the property is empty and the yearly running costs, and divides by everything it cost you to buy: the price, stamp duty, and your solicitor and survey. It is the fuller figure.</p>
<h2 id="c3">Worked example</h2><p>A &pound;150,000 property let at &pound;850 a month brings in &pound;10,200 a year, a gross yield of 6.8%. Allow two empty weeks and &pound;1,000 of running costs, and add &pound;8,000 stamp duty and &pound;2,000 of buying costs, and the net yield is about 5.5%.</p>`,
    faq: [["What is a good rental yield?", "It depends on the area and the type of property. Yields are usually higher where prices are lower, and a higher yield often comes with more management and more risk. Compare like with like, and look at the net figure."],
      ["Does this include mortgage costs?", "No. It shows the yield before mortgage interest and income tax, so you can compare properties on the same footing."],
      ["Do you let or manage property?", "No. We sell property only. We help landlords and investors buy and sell, including at auction."]],
    rel: [["/landlords-and-investors", "Landlords and investors"], ["/guides/residential-and-buy-to-let-mortgages", "Residential and buy-to-let mortgages"], ["/guides/tenants-in-situ-or-vacant-possession", "Tenants in place or vacant possession?"], ["/buy", "Register as a buyer"]] },
};
function gcPageHtml(frame, slug) {
  const pg = GC_PAGES[slug], path = "/calculators/" + slug;
  frame = grStrip(frame);
  const a = frame.indexOf('<div class="bj-body">'), z = frame.indexOf("</article>", a);
  if (a < 0 || z < 0) return null;
  const others = Object.keys(GC_PAGES).filter((s) => s !== slug).map((s) => '<a href="/calculators/' + s + '">' + GC_PAGES[s].h1 + "</a>");
  const faq = '<h2 id="c4">Questions people ask</h2>' + pg.faq.map((q) => "<h3>" + q[0] + "</h3><p>" + q[1] + "</p>").join("");
  const rel = '<h2 id="c5">Related pages</h2><ul>' + pg.rel.map((r) => '<li><a href="' + r[0] + '">' + r[1] + "</a></li>").join("") + "</ul><p>More calculators: " + others.join(", ") + ', or <a href="/calculators">see them all on one page</a>.</p>';
  const note = '<p style="font-size:14px;color:#5B5E66">These results are a guide, not advice or a quote. They use the figures you enter and the rules as we understand them on ' + GC_CHECKED + '. Stamp duty rates come from <a href="https://www.gov.uk/stamp-duty-land-tax/residential-property-rates" target="_blank" rel="noopener">GOV.UK</a>. Please check with your solicitor or a tax adviser before you rely on any figure.</p>';
  let h = frame.slice(0, a) + '<div class="bj-body">' + gcHtml(pg.k, Object.assign({ more: [["/calculators", "All calculators"]] }, pg.calc)) + pg.body + faq + rel + note + "</div>\n" + frame.slice(z);
  const r = (re, s) => { h = h.replace(re, () => s); };
  r(/<h1>[^<]*<\/h1>/, "<h1>" + pg.h1 + "</h1>");
  r(/<p class="lede">[^<]*<\/p>/, '<p class="lede">' + pg.lede + "</p>");
  r(/<div class="meta">[\s\S]*?<\/div>/, '<div class="meta"><span><b>Free</b></span><span>No sign-up needed</span><span>Rates checked ' + GC_CHECKED + "</span></div>");
  r(/<div class="crumbs">[\s\S]*?<\/div>/, '<div class="crumbs"><a href="/">Home</a><span>/</span><a href="/calculators">Calculators</a><span>/</span>' + pg.crumb + "</div>");
  r(/<div class="box toc">[\s\S]*?<\/div>/, '<div class="box toc"><h3 style="font-size:18px">On this page</h3><a href="#gc">The calculator</a><a href="#c2">' + (/<h2 id="c2">([^<]*)</.exec(pg.body) || [0, "How it works"])[1] + '</a><a href="#c3">Worked example</a><a href="#c4">Questions people ask</a><a href="#c5">Related pages</a></div>');
  h = h.split('https://assuredestates.co.uk/price-guide"').join("https://assuredestates.co.uk" + path + '"').split("Instant price guide: what homes in your postcode sold for").join(pg.title);
  r(/(<meta name="description" content=")[^"]*/, '<meta name="description" content="' + pg.desc);
  r(/(<meta property="og:description" content=")[^"]*/, '<meta property="og:description" content="' + pg.desc);
  r(/("@type":"WebPage","name":"[^"]*","description":")[^"]*/, '"@type":"WebPage","name":"' + pg.title + '","description":"' + pg.desc);
  r(/<h2>Want a figure for your own home\?<\/h2><p>[^<]*<\/p>/, "<h2>Want a figure for your own home?</h2><p>A free valuation from sold prices near you, with no obligation.</p>");
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: pg.faq.map((q) => ({ "@type": "Question", name: q[0].replace(/&pound;/g, "£"), acceptedAnswer: { "@type": "Answer", text: q[1].replace(/&pound;/g, "£") } })) };
  h = grHead(h, '<script type="application/ld+json" id="gc-ld">' + JSON.stringify(ld).split("</").join("<\\/") + "</script>", "gc-ld");
  h = grBody(grHead(h, GC_CSS, "gc-css"), gcJs());
  return h.includes('id="gc"') && h.includes("<h1>" + pg.h1 + "</h1>") ? h : null;
}
