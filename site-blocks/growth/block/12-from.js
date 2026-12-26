// ---- Growth v1.3: "From us" notes on guides + "where to start" text on guide hubs (21 Dec 2026) ----
// Facts only from /about: three landlords, over 50 years in property between us, buying and selling as
// landlords, arranging development finance, building developments from bare land to finished homes.

const GU_TEXT = {
  auctionSell: "We've dealt with auction houses ourselves, on our own rentals and developments. Fees that only appeared after the guide price are one of the reasons we publish every fee before you sign.",
  auctionBuy: "We've bought property ourselves as landlords and developers, so we've written this from the buyer's side of the room as well as the seller's.",
  finance: "Between us we've arranged development finance and bought as landlords, so we know how lenders look at a deal. This is a guide, not advice: speak to a broker about your own case.",
  tax: "As landlords, we've planned for these taxes on our own purchases and sales. This is a guide, not advice: ask an accountant to work out your own figures.",
  develop: "We've built developments ourselves, from bare land and planning through to finished homes, so we know what a buyer of a site or a project will look for.",
  commercial: "Between us we've worked across most of the property world, from letting to development finance and building, so we look at a commercial deal the way a buyer and their lender will.",
  landlord: "We're landlords ourselves. We know what an empty month or a collapsed sale costs, because we've been the ones paying for it.",
  selling: "Before we sold anyone else's property, we sold our own. Valuations pitched to win the instruction and fees found out late are what we set out to fix.",
  legal: "We know what a delayed completion costs, because we've been the ones paying for it on our own sales. That's why we chase every step and tell you where things stand.",
  buying: "We've bought homes, rentals and development sites ourselves, so we write these guides from the buyer's side too.",
  personal: "We started Assured Estates after years on the client's side of the desk. In a sale like this, we keep you told at every step, and every fee is published before you sign.",
};

const GU_MAP = {
  auctionSell: ["auction-seller-fees-compared", "guide-price-vs-reserve-price", "how-a-property-auction-works-solihull", "is-auction-right-for-my-property", "pre-auction-offers-and-unsold-lots", "property-auctions-stoke-on-trent", "selling-at-auction-solihull", "tips-for-a-successful-auction-sale", "traditional-vs-modern-method-auction", "what-happens-on-auction-day"],
  auctionBuy: ["after-the-hammer-falls", "auction-buyer-fees-compared", "how-to-buy-at-auction-step-by-step", "legal-pack-checklist-for-buyers", "registering-to-bid", "special-conditions-and-hidden-costs", "viewing-an-auction-property", "what-is-in-an-auction-legal-pack"],
  finance: ["bridging-loans-and-auction-finance", "funding-options-at-a-glance", "refurbishment-and-development-finance", "residential-and-buy-to-let-mortgages"],
  tax: ["capital-gains-tax-when-you-sell", "stamp-duty-in-england"],
  develop: ["selling-a-development-site-with-planning", "selling-land-without-planning", "selling-a-property-that-needs-refurbishment", "should-i-renovate-before-selling"],
  commercial: ["buying-commercial-property-use-classes-and-leases", "commercial-property-costs-tax-and-checks"],
  landlord: ["landlords-selling-up-2026", "selling-a-house-flat-or-hmo", "selling-a-rental-or-hmo-in-stoke-on-trent", "selling-an-hmo-birmingham", "tenants-in-situ-or-vacant-possession", "cost-of-holding-an-empty-property"],
  selling: ["choosing-an-estate-agent", "estate-agent-fees-solihull-compared", "questions-to-ask-the-estate-agent", "handling-offers", "how-to-sell-a-property-fast", "how-to-sell-your-house-step-by-step", "preparing-your-home-for-viewings", "paperwork-before-marketing", "do-i-have-to-disclose-problems", "selling-a-house-in-stoke-on-trent", "beware-of-quick-sale-companies", "selling-a-house-with-structural-problems"],
  legal: ["conveyancing-costs-and-delays", "conveyancing-for-buyers", "conveyancing-for-sellers", "exchange-and-completion-explained"],
  buying: ["buying-a-home-in-stoke-on-trent", "buying-a-rural-home-in-staffordshire", "first-time-buyer-guide", "how-to-buy-a-house-step-by-step", "red-flags-when-buying", "what-to-check-at-a-viewing", "choosing-the-right-survey", "leasehold-flats-extra-checks", "coal-mining-searches-stoke-on-trent", "stoke-on-trent-house-prices"],
  personal: ["divorce-options-for-the-family-home", "inheriting-with-siblings", "probate-sales-steps-for-executors", "selling-a-house-during-divorce", "selling-an-inherited-property", "selling-before-probate-is-granted"],
};
const GU_BY = {};
for (const k in GU_MAP) for (const s of GU_MAP[k]) GU_BY["/guides/" + s] = k;

const guA = (slug, t) => '<a href="/guides/' + slug + '">' + t + "</a>";
const GU_HUB = {
  "/guides/selling": ["Where to start", "Most sellers start with " + guA("how-to-sell-your-house-step-by-step", "how to sell your house step by step") + ", then " + guA("choosing-an-estate-agent", "choosing an estate agent") + " and " + guA("paperwork-before-marketing", "the paperwork to gather before marketing") + ". We sell across Staffordshire and the Midlands in two ways: estate agency at 1% + VAT, no sale no fee, or auction at 1.5% + VAT with a £2,000 + VAT minimum. If you're weighing the two, read " + guA("is-auction-right-for-my-property", "is auction right for my property?") + " or our page on <a href=\"/sell-at-auction\">selling a property at auction</a>."],
  "/guides/buying": ["Where to start", "Buying on the open market? Start with " + guA("how-to-buy-a-house-step-by-step", "how to buy a house step by step") + " and " + guA("what-to-check-at-a-viewing", "what to check at a viewing") + ", then " + guA("choosing-the-right-survey", "choosing the right survey") + ". Buying at auction moves faster and the contract is binding when the bidding ends, so read " + guA("how-to-buy-at-auction-step-by-step", "how to buy at auction") + " and " + guA("legal-pack-checklist-for-buyers", "the legal pack checklist") + " before you bid. " + guA("stamp-duty-in-england", "Stamp duty") + " applies either way."],
  "/guides/auction-basics": ["Where to start", "New to auctions? " + guA("how-a-property-auction-works-solihull", "How a property auction works") + " covers the six stages in three minutes. Sellers should then read " + guA("guide-price-vs-reserve-price", "guide price vs reserve price") + " and " + guA("traditional-vs-modern-method-auction", "traditional vs modern method") + ". Buyers should read " + guA("what-happens-on-auction-day", "what happens on auction day") + " and " + guA("after-the-hammer-falls", "after the hammer falls") + ". Our <a href=\"/sell-at-auction\">selling at auction</a> page brings it all together, and our first auction is in late June 2027."],
  "/guides/commercial-land-and-property-types": ["Where to start", "Selling land or a site? Read " + guA("selling-a-development-site-with-planning", "selling a development site with planning") + " or " + guA("selling-land-without-planning", "selling land without planning") + ". Buying commercial property? Start with " + guA("buying-commercial-property-use-classes-and-leases", "use classes and leases") + ", then " + guA("commercial-property-costs-tax-and-checks", "costs, tax and checks") + ". Selling a house, flat or HMO raises different questions for buyers and lenders, covered in " + guA("selling-a-house-flat-or-hmo", "selling a house, a flat or an HMO") + "."],
  "/guides/finance-and-tax": ["Where to start", guA("funding-options-at-a-glance", "Funding options at a glance") + " compares seven ways to pay for a property. For auction purchases, where you usually have 28 days to complete, read " + guA("bridging-loans-and-auction-finance", "bridging loans and auction finance") + ". For projects, read " + guA("refurbishment-and-development-finance", "refurbishment and development finance") + ". On the tax side, buyers should check " + guA("stamp-duty-in-england", "stamp duty") + " and sellers of a second home or rental should check " + guA("capital-gains-tax-when-you-sell", "capital gains tax") + ". These are guides, not advice."],
  "/guides/legal-checks": ["Where to start", "Most sales that stall do so on paperwork. Sellers should read " + guA("conveyancing-for-sellers", "conveyancing for sellers") + " and " + guA("do-i-have-to-disclose-problems", "what you must disclose") + ". Buyers should read " + guA("conveyancing-for-buyers", "conveyancing for buyers") + ", and at auction " + guA("what-is-in-an-auction-legal-pack", "what is in a legal pack") + " and " + guA("special-conditions-and-hidden-costs", "special conditions and hidden costs") + ". " + guA("exchange-and-completion-explained", "Exchange and completion explained") + " covers the last two steps."],
  "/guides/selling-situations": ["Where to start", "Some sales come with more on your mind than the price. Executors should start with " + guA("probate-sales-steps-for-executors", "probate sales: steps for executors") + ". Couples separating should read " + guA("divorce-options-for-the-family-home", "options for the family home") + ". Landlords should read " + guA("landlords-selling-up-2026", "landlords selling up: the 2026 rules") + " and " + guA("tenants-in-situ-or-vacant-possession", "tenants in situ or vacant possession") + ". If you need speed, compare the routes in " + guA("how-to-sell-a-property-fast", "how to sell a property fast") + " and read " + guA("beware-of-quick-sale-companies", "beware of quick-sale companies") + " first."],
};

const GU_CSS = '<style id="gu-css">.gu-from{margin:28px 0;padding:14px 18px;border:1px solid #DDE3E9;border-radius:6px;font-size:15px;line-height:1.6;color:#2F4558}.gu-from b{color:#1F2D3A}.gu-from a{color:#2F4558}.gu-hub{margin:36px 0 8px;max-width:760px}.gu-hub h2{font-size:22px;margin:0 0 10px}.gu-hub p{font-size:16px;line-height:1.7;margin:0}.gu-hub a{color:#2F4558}</style>';

function guAfter(h, path) {
  const p = grPath(path);
  const k = GU_BY[p];
  if (k && !h.includes('class="gu-from"')) {
    const note = '<p class="gu-from"><b>From us:</b> ' + GU_TEXT[k] + ' <a href="/about">Who we are</a></p>';
    const s = h.indexOf('<div class="prose">');
    if (s >= 0) {
      // before the second h2 in the article, so it sits after the first section
      const g = h.indexOf("</section>", h.indexOf('<section class="gs-ans">', s) + 1);
      const from = h.indexOf('<section class="gs-ans">', s) >= 0 && g > 0 ? g : s;
      const a = h.indexOf("<h2", from);
      const b = a >= 0 ? h.indexOf("<h2", a + 3) : -1;
      const at = b >= 0 ? b : a >= 0 ? a : s + '<div class="prose">'.length;
      h = h.slice(0, at) + note + h.slice(at);
    }
  }
  const hub = GU_HUB[p];
  if (hub && !h.includes('class="gu-hub"')) {
    const c = h.indexOf('<section class="cat"');
    const e = c >= 0 ? h.indexOf("</section>", c) : -1;
    if (e >= 0) h = h.slice(0, e + 10) + '<section class="gu-hub"><h2>' + hub[0] + "</h2><p>" + hub[1] + "</p></section>" + h.slice(e + 10);
  }
  if ((k || hub) && !h.includes('id="gu-css"')) h = h.replace("</head>", GU_CSS + "</head>");
  return h;
}
