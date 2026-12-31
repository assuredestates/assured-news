// ---- Growth v1.4: SEO plan, batch one (21 Dec 2026) ----
// thanby said yes at 12:16 UK on 21 Dec 2026 to building from the SEO plan
// (https://claude.ai/artifact/8EZz2MrQ7kp7AoUUcVTC4C): one page per search, quick wins, answer-box
// paragraphs and shorter titles. Everything here rewrites the main Worker's finished HTML for a fixed
// list of addresses; nothing is changed for any other page.

// Titles Google cuts off past about 60 characters. Explicit choices first, then two safe rules.
const GS_TITLES = {
  "/": "Estate Agents and Property Auctions | Assured Estates",
  "/auctions": "Property Auctions in Staffordshire and the Midlands",
  "/auctions/buying-guide": "How to Buy a Property at Auction: Step by Step",
  "/calculators/auction-buying-costs": "Auction Buying Costs Calculator: Fees and Stamp Duty",
  "/calculators/stamp-duty-calculator": "Stamp Duty Calculator for England: 2026 Rates",
  "/commercial": "Sell Commercial Property in Staffordshire | Assured Estates",
  "/contact": "Contact Us: Phone, WhatsApp and Email | Assured Estates",
  "/developers-and-land": "Sell Land and Development Sites | Assured Estates",
  "/estate-agents-staffordshire": "Independent Estate Agents in Staffordshire",
  "/estate-agents-kidsgrove": "Estate Agents in Kidsgrove and Talke | Assured Estates",
  "/estate-agents-madeley-and-betley": "Estate Agents in Madeley and Betley | Assured Estates",
  "/estate-agents-silverdale": "Estate Agents in Silverdale and Knutton | Assured Estates",
  "/estate-agents-westlands": "Estate Agents in Westlands and Thistleberry",
  "/estate-agents-four-oaks": "Estate Agents in Four Oaks, Sutton Coldfield",
  "/estate-agents-wednesfield": "Estate Agents in Wednesfield, Wolverhampton",
  "/estate-agents-shirley": "Estate Agents in Shirley, Solihull | Assured Estates",
  "/glossary": "Property Glossary: Selling, Buying and Auction Terms",
  "/guides": "Property Guides: Selling, Buying and Auctions",
  "/guides/after-the-hammer-falls": "After the Hammer Falls: Deposit, Exchange and Completion",
  "/guides/beware-of-quick-sale-companies": "Quick House Sale Companies: Risks and Alternatives",
  "/guides/capital-gains-tax-when-you-sell": "Capital Gains Tax When You Sell a Rental or Inherited Home",
  "/guides/choosing-the-right-survey": "Which House Survey Do I Need? RICS Levels Explained",
  "/guides/cost-of-holding-an-empty-property": "What Does an Empty House Cost Each Month?",
  "/guides/estate-agent-fees-solihull-compared": "Estate Agent Fees in Solihull Compared",
  "/guides/funding-options-at-a-glance": "Property Finance Compared: Cash, Mortgage or Bridging",
  "/guides/handling-offers": "How to Handle Offers on Your House",
  "/guides/is-auction-right-for-my-property": "Should I Sell at Auction or With an Estate Agent?",
  "/guides/leasehold-flats-extra-checks": "Buying a Leasehold Flat: Lease, Ground Rent and Charges",
  "/guides/legal-pack-checklist-for-buyers": "Auction Legal Pack Checklist: 10 Checks Before You Bid",
  "/guides/paperwork-before-marketing": "Documents You Need to Sell a House",
  "/guides/preparing-your-home-for-viewings": "Preparing Your Home for Viewings",
  "/guides/property-auctions-stoke-on-trent": "Property Auctions in Stoke-on-Trent: Is It Right for You?",
  "/guides/refurbishment-and-development-finance": "Refurbishment and Development Finance Explained",
  "/guides/selling-a-development-site-with-planning": "Selling Land With Planning Permission",
  "/guides/selling-a-house-flat-or-hmo": "Selling a House, Flat or HMO: What Each Sale Involves",
  "/guides/selling-a-house-with-structural-problems": "Selling a House With Structural Problems",
  "/guides/selling-a-property-that-needs-refurbishment": "Selling a House That Needs Renovation",
  "/guides/selling-an-hmo-birmingham": "Selling an HMO in Birmingham: Licensing and Article 4",
  "/guides/selling-an-inherited-property": "Selling an Inherited Property: Keep, Let or Sell?",
  "/guides/selling-before-probate-is-granted": "Can I Sell a House Before Probate Is Granted?",
  "/guides/selling-land-without-planning": "Selling Land Without Planning: Hope Value and Overage",
  "/guides/selling-situations": "Selling Situations: Divorce, Probate and More",
  "/guides/special-conditions-and-hidden-costs": "Special Conditions and Hidden Auction Costs",
  "/guides/traditional-vs-modern-method-auction": "Traditional vs Modern Method of Auction",
  "/landlords-and-investors": "Selling a Rental Property or Portfolio | Assured Estates",
  "/our-promise": "Our Promise: 12 Commitments to Every Seller",
  "/probate-property-auction": "Probate Property Auction for Inherited Homes",
  "/sold": "Recently Sold Homes and Commercial Property",
  // Search Console 21 Dec 2026 (28 days to 19 Dec): words people searched with, put in the title.
  "/estate-agents-stoke-on-trent": "Independent Estate Agents in Stoke-on-Trent",
  "/guides/auction-seller-fees-compared": "How Much Does It Cost to Auction a House? Seller Fees",
  "/guides/first-time-buyer-guide": "What Is a First-Time Buyer? A Plain-English Guide",
  "/guides/how-to-buy-a-house-step-by-step": "How to Buy a House in England: Step by Step",
};
function gsTitle(p, cur) {
  if (GS_TITLES[p]) return GS_TITLES[p];
  if (cur.length <= 60) return null;
  let m;
  if ((m = /^Estate agents in (.+?): clear fees, no sale no fee( \| Assured Estates)?$/.exec(cur))) {
    const t = "Estate Agents in " + m[1] + " | Assured Estates";
    return t.length <= 60 ? t : "Estate Agents in " + m[1];
  }
  if ((m = /^Sell your house at auction in (.+?) \| Assured Estates$/.exec(cur))) return "Sell Your House at Auction in " + m[1];
  if (/ \| Assured Estates$/.test(cur)) { const t = cur.replace(/ \| Assured Estates$/, ""); if (t.length <= 60) return t; }
  return null;
}

// Descriptions over 160 characters, trimmed to one sentence and a reason to click.
const GS_DESCS = {
  "/guides/property-auctions-stoke-on-trent": "Property auctions in Stoke-on-Trent: which homes suit auction, local sold prices, how long it takes and what it costs.",
  "/areas": "Areas we cover across Staffordshire and the Midlands, with local sold prices and every fee published.",
  "/auctions/appraisal": "Free auction appraisal for property in Staffordshire and the Midlands: what it could achieve, with every cost up front.",
  "/auctions/buying-guide": "How to buy at our online auctions: registering, the legal pack, bidding, the deposit and completion, with every cost.",
  "/auctions/commercial": "Commercial auction lots in Staffordshire and the Midlands: shops, offices, industrial units and land. Every cost shown.",
  "/commercial": "Sell a shop, office, mixed-use building or land: a free written appraisal and a clear choice of agency or auction.",
  "/estate-agents-burton-upon-trent": "Estate agents in Burton upon Trent, Branston and Uttoxeter. Every fee published and a free written valuation.",
  "/estate-agents-dudley": "Estate agents in Dudley, Stourbridge, Halesowen and Sedgley. Every fee published and a free written valuation.",
  "/estate-agents-leamington-spa": "Estate agents in Leamington Spa, Warwick and Whitnash. Every fee published and a free written valuation.",
  "/estate-agents-newcastle-under-lyme": "Estate agents in Newcastle-under-Lyme, Kidsgrove and Keele. Every fee published and a free written valuation.",
  "/estate-agents-stafford": "Estate agents in Stafford and Stone. Every fee published, a free written valuation and one named contact.",
  "/estate-agents-staffordshire": "Independent estate agents across Staffordshire. Every fee published, local sold prices and a free valuation.",
  "/estate-agents-warwickshire": "Selling in Warwickshire? Every fee published, local sold prices and a free valuation within 72 hours.",
  "/estate-agents-wolverhampton": "Selling in Wolverhampton? Every fee published, local sold prices and a free valuation within 72 hours.",
  "/how-we-market": "How we market your home: professional photos, a floor plan, viewings, the major property portals and Friday updates.",
  "/terms-of-business": "Our terms for sellers: 1% + VAT estate agency on a 12-week agreement, auction at 1.5% + VAT, and your rights.",
  "/which-route": "Estate agent or auction? Answer five quick questions for a rough guide, then book a free valuation for both.",
};

// One page per search: a short pointer near the top of the pages that compete with the page we chose.
const GS_PICK = {
  "/estate-agents-stoke-on-trent": ['Thinking of auction? See <a href="/property-auction-stoke-on-trent">selling your house at auction in Stoke-on-Trent</a>, or read <a href="/guides/property-auctions-stoke-on-trent">property auctions in Stoke-on-Trent: is it right for you?</a>'],
  "/estate-agents-staffordshire": ['Thinking of auction? See <a href="/property-auction-staffordshire">selling your house at auction in Staffordshire</a>.'],
  "/property-auction-stoke-on-trent": ['New to auctions? Read <a href="/guides/property-auctions-stoke-on-trent">property auctions in Stoke-on-Trent: is it right for you?</a>'],
  "/property-auction-staffordshire": ['Selling in the city? See <a href="/property-auction-stoke-on-trent">selling your house at auction in Stoke-on-Trent</a>.'],
  "/guides/property-auctions-stoke-on-trent": ['Ready to sell at auction in Stoke-on-Trent? See <a href="/property-auction-stoke-on-trent">selling at auction in Stoke-on-Trent</a> for our fee, local prices and a free appraisal.'],
  "/guides/selling-a-house-in-stoke-on-trent": ['Selling now? See <a href="/estate-agents-stoke-on-trent">estate agents in Stoke-on-Trent</a> for our fee and local sold prices, or <a href="/sell-my-house-fast-stoke-on-trent">sell my house fast in Stoke-on-Trent</a> if timing matters most.'],
  "/guides/stoke-on-trent-house-prices": ['For the latest figures by postcode and street, see <a href="/house-prices/stoke-on-trent">house prices in Stoke-on-Trent</a>, updated every month.'],
};

// Answer-box paragraphs: one question and a short answer near the top of the page.
const GS_ANS = {
  "/guides/property-auctions-stoke-on-trent": ["Are there property auctions in Stoke-on-Trent?", "Yes. Regional auction houses sell Stoke-on-Trent homes in online auctions, and buyers can bid from anywhere. Ours are timed online auctions, with our first sale planned for around mid 2027."],
  "/property-auction-staffordshire": ["How does selling a house at auction work?", "You get a free appraisal, agree a guide and reserve price, and sign the auction agreement. Your solicitor prepares the legal pack, the lot is marketed for about four weeks, and buyers bid online. When the reserve is met, the highest bidder exchanges contracts at once and usually completes within 28 days."],
  "/guides/auction-seller-fees-compared": ["How much does it cost to sell a house at auction?", "Auction houses usually charge sellers a commission on the sale price, and some add an entry fee or charge for the legal pack. With us there is no entry fee, and the legal pack, marketing, photos, floor plan and EPC are included. Our fee is 1.5% + VAT of the sale price, with a minimum of £2,000 + VAT, and it is only due when the property sells. Your solicitor charges separately for handling the sale."],
  "/guides/guide-price-vs-reserve-price": ["What is the difference between a guide price and a reserve price?", "The guide price is the auctioneer's published estimate, there to attract bidders. The reserve is the confidential minimum the seller will accept, and it cannot be set above the guide price, or above the top of a guide range. If bidding does not reach the reserve, the lot is not sold."],
  "/property-auction-stoke-on-trent": ["How long does an auction sale take?", "Usually six to eight weeks from instruction to money in the bank: about four weeks of marketing, then exchange of contracts when the hammer falls, and completion normally 28 days later. A traditional sale with a mortgage buyer often takes three to six months."],
  "/guides/selling-before-probate-is-granted": ["Can I sell a house before probate is granted?", "You can market it and agree a sale, but you cannot exchange contracts or complete until the grant of probate is issued, because only the executors named in the grant can sign. Many executors start marketing while they wait, so the sale can move as soon as the grant arrives."],
  "/guides/tenants-in-situ-or-vacant-possession": ["Can I sell a house with tenants in it?", "Yes. You can sell to an investor with the tenancy in place, or give notice and sell empty. Selling with tenants avoids empty months and suits auction buyers; selling empty usually reaches more buyers. Check the tenancy agreement and deposit paperwork first."],
  "/guides/what-is-in-an-auction-legal-pack": ["What is in an auction legal pack?", "Title documents and plan, local authority and water searches, the special conditions of sale, any lease or tenancy, planning and building control papers, and replies to standard questions. Buyers should read it, ideally with a solicitor, before bidding."],
  "/guides/pre-auction-offers-and-unsold-lots": ["What happens if my property doesn't sell at auction?", "It can often still sell straight after the auction to a bidder or someone who registered interest, at a price you agree. If not, you can enter it in a later auction, usually with a revised guide, or sell through an estate agent."],
  "/guides/auction-buyer-fees-compared": ["Do buyers pay fees at a property auction?", "Usually yes: a buyer's fee to the auctioneer, the 10% deposit on exchange, stamp duty, their own legal costs, and any extra costs listed in the special conditions. Always read the special conditions before bidding."],
  "/guides/commercial-property-costs-tax-and-checks": ["Do you pay stamp duty on commercial property?", "Yes. Buying commercial or mixed-use property in England usually means paying Stamp Duty Land Tax at non-residential rates: nothing on the first £150,000, 2% on the next £100,000 and 5% on the part above £250,000. So a £400,000 shop pays £9,500. New leases are taxed differently, and Wales and Scotland have their own taxes."],
  "/guides/stamp-duty-in-england": ["Do you pay stamp duty on an auction property?", "Yes. An auction purchase pays stamp duty in the same way as any other purchase, at the rates in force on the completion date. Buy-to-let homes and second homes pay a higher rate. Use our stamp duty calculator to see the figure for your purchase."],
  "/guides/capital-gains-tax-when-you-sell": ["Do I pay capital gains tax when I sell a rental property?", "Usually yes, on the gain since you bought it, after allowable costs and your annual allowance. For UK residential property you must report and pay within 60 days of completion. Ask an accountant, as your own figures and reliefs change the answer."],
  "/guides/selling-an-inherited-property": ["Who signs when selling an inherited house?", "The executors named in the grant of probate sign the contract, or the administrators named in letters of administration if there was no will. Every executor who has taken up the role must sign."],
  "/guides/first-time-buyer-guide": ["What is a first-time buyer?", "Someone buying their first home who has never owned a home, or a share of one, anywhere in the world, including one they inherited. For first-time buyer stamp duty relief in England, every buyer must qualify and the home must be their main residence. They pay no stamp duty on the first \u00a3300,000 of a home costing up to \u00a3500,000."],
  "/guides/traditional-vs-modern-method-auction": ["What is the modern method of auction?", "A conditional online auction where the buyer usually has 28 working days to exchange and 56 to complete, and often pays a non-refundable reservation fee on top of the price. It allows mortgage buyers but is less certain than a traditional auction, where contracts exchange when the hammer falls."],
};

// The Staffordshire page owns "independent estate agents staffordshire".
const GS_H1 = { "/estate-agents-staffordshire": ["Estate agents in Staffordshire", "Independent estate agents in Staffordshire"],
  "/estate-agents-stoke-on-trent": ["Estate agents in Stoke-on-Trent and Staffordshire", "Independent estate agents in Stoke-on-Trent"],
  "/property-auction-stoke-on-trent": ["Property auctions in Stoke-on-Trent", "Sell your house at auction in Stoke-on-Trent"],
  "/property-auction-staffordshire": ["Property auctions in Staffordshire", "Sell your house at auction in Staffordshire"],
  "/guides/auction-seller-fees-compared": ["Auction seller fees compared", "How much does it cost to auction a house?"] };

const GS_CSS = '<style id="gs-css">.gs-ans{margin:0 0 26px;padding:18px 20px;background:#F3F5F7;border-left:3px solid #2F4558;border-radius:6px}.gs-ans h2{margin:0 0 8px!important;font-size:20px!important;line-height:1.3}.gs-ans p{margin:0;font-size:16px;line-height:1.6}.gs-pick{margin:0 0 22px;padding:12px 16px;border:1px solid #D5DCE3;border-radius:6px;font-size:15px;line-height:1.55;background:#fff}.gs-pick a{font-weight:600}.gs-wrap{max-width:860px;margin:28px auto 0;padding:0 20px}</style>';

// Every auction guide points up to the pillar page /sell-at-auction (SEO plan, topic cluster).
const GS_HUB = ["guide-price-vs-reserve-price", "what-is-in-an-auction-legal-pack", "traditional-vs-modern-method-auction", "pre-auction-offers-and-unsold-lots",
  "auction-seller-fees-compared", "tenants-in-situ-or-vacant-possession", "tips-for-a-successful-auction-sale", "what-happens-on-auction-day", "is-auction-right-for-my-property",
  "selling-at-auction-solihull", "property-auctions-stoke-on-trent"].map((g) => "/guides/" + g);
const GS_HUB_LINE = 'Part of our guide to <a href="/sell-at-auction">selling a property at auction</a>: how it works, what it costs and which homes suit it.';
// Small wording fixes inside a page: [old, new], applied once.
const GS_REPL = {
  "/guides/auction-seller-fees-compared": [["What it costs to sell at auction with Assured Estates against a typical West Midlands auction house.",
    "What it costs to sell at auction with us, fee by fee, against a typical Midlands auction house, with a worked example."]],
};
function gsBox(p) {
  let out = "";
  if (GS_HUB.includes(p)) out += '<p class="gs-pick">' + GS_HUB_LINE + "</p>";
  if (GS_PICK[p]) out += GS_PICK[p].map((t) => '<p class="gs-pick">' + t + "</p>").join("");
  if (GS_ANS[p]) out += '<section class="gs-ans"><h2>' + grEsc(GS_ANS[p][0]) + "</h2><p>" + grEsc(GS_ANS[p][1]) + "</p></section>";
  return out;
}

function gsAfter(h, path) {
  const p = grPath(path);
  // Title, Open Graph title and description.
  const tm = /<title>([^<]*)<\/title>/.exec(h);
  if (tm) {
    const cur = tm[1].replace(/&#39;/g, "'").replace(/&amp;/g, "&");
    const t = gsTitle(p, cur);
    if (t && t !== cur) {
      const e = grEsc(t);
      h = h.replace(tm[0], "<title>" + e + "</title>").replace(/(<meta property="og:title" content=")[^"]*(")/, "$1" + e + "$2");
    }
  }
  if (GS_DESCS[p]) {
    const e = grEsc(GS_DESCS[p]);
    h = h.replace(/(<meta name="description" content=")[^"]*(")/, "$1" + e + "$2").replace(/(<meta property="og:description" content=")[^"]*(")/, "$1" + e + "$2");
  }
  for (const [o, n] of GS_REPL[p] || []) h = h.split(o).join(n);
  if (GS_H1[p]) h = h.replace("<h1>" + GS_H1[p][0] + "</h1>", "<h1>" + GS_H1[p][1] + "</h1>");
  const box = gsBox(p);
  if (!box) return h;
  // run twice (another block calls this again on some pages): take out what an earlier run added first
  h = h.replace(/<div class="gs-wrap">[\s\S]*?<\/section><\/div>|<div class="gs-wrap">(?:<p class="gs-pick">[\s\S]*?<\/p>)+<\/div>/g, "")
    .replace(/<p class="gs-pick">[\s\S]*?<\/p>/g, "").replace(/<section class="gs-ans">[\s\S]*?<\/section>/g, "");
  let i = h.indexOf('<div class="prose">');
  if (i >= 0) {
    i += '<div class="prose">'.length;
    h = h.slice(0, i) + box + h.slice(i);
  } else {
    // Landing pages: after the hero section that holds the lede.
    const l = h.indexOf('<p class="px-lede">');
    const s = l >= 0 ? h.indexOf("</section>", l) : -1;
    if (s < 0) return h;
    h = h.slice(0, s + 10) + '<div class="gs-wrap">' + box + "</div>" + h.slice(s + 10);
  }
  if (!h.includes('id="gs-css"')) h = h.replace("</head>", GS_CSS + "</head>");
  return h;
}
