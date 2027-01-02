// Words for /services, /sectors and /sustainability (Thanby, 25 Dec 2026: "shall we add an esg section to our website",
// then a list of a big agency's services and sectors: "can we have it"). Only what we really do today. Rules: no track
// record, no "specialists", no carbon claims, no rivals named, "Staffordshire and the Midlands", first auction "around mid 2027".
const U = (id, w, h) => `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&q=60&auto=format&fit=crop`;

export const SERVICES = {
  path: "/services",
  title: "Our Services: Sales, Auctions, Valuations and Research | Assured Estates",
  desc: "Every service we offer in Staffordshire and the Midlands: selling homes, commercial property and land, online auctions, free valuations and local market research.",
  crumb: "Our services",
  eyebrow: "Services and sectors",
  h1: ["Everything we do,", "in one place"],
  lede: "We are an estate agency and online auction house for Staffordshire and the Midlands. Here is every service we offer today, with a link to the full details of each.",
  photo: ["1697055783300-c9b593501aa7", "A Midlands town centre from the air, with offices, shops and a church spire"],
  jump: [["#selling", "Selling"], ["#auctions", "Auctions"], ["#valuations", "Valuations"], ["#buying", "Buying"], ["#research", "Research"], ["#lettings", "Lettings"], ["/sectors", "Property types we sell"]],
  groups: [
    { id: "selling", h: "Selling property", p: "We sell homes, commercial buildings and land on the open market, with every fee published before you sign.", cards: [
      ["/sell", "Selling your home", "A free valuation, professional photos, the main property portals and accompanied viewings."],
      ["/commercial", "Commercial property", "Shops, offices, industrial units and mixed-use buildings, sold to occupiers and investors."],
      ["/developers-and-land", "Land and development sites", "Plots, sites with or without planning, and buildings to convert."],
      ["/developers", "New homes for developers", "A free written price for every home on your scheme, and help selling off-plan."],
      ["/landlords-and-investors", "Landlords selling up", "Rental homes, HMOs and portfolios, sold with the tenant in place or empty."],
      ["/probate-property-auction", "Probate and inherited homes", "Clear steps for executors, from the probate valuation to completion."],
      ["/consultancy", "Property consultancy", "Development appraisals, pricing strategy, portfolio reviews and market research for developers, landlords and investors."],
      ["/auctions", "Repossessions and receiver sales", "For lenders, receivers and insolvency practitioners: sale by auction or on the open market, with a written report at each stage."],
    ] },
    { id: "auctions", h: "Property auctions", p: "Timed online auctions for homes, commercial property and land. Our first auction is around mid 2027 and we are taking entries now.", cards: [
      ["/auctions", "Sell at auction", "A fixed timetable and a sale that is binding when bidding ends."],
      ["/auctions/commercial", "Commercial and land lots", "Shops, offices, mixed-use buildings and land, sold the same way."],
      ["/auctions/appraisal", "Free auction valuation", "A guide price for your property within 72 hours."],
      ["/auctions/buying-guide", "Buying at auction", "From finding a lot and reading the legal pack to getting the keys."],
    ] },
    { id: "valuations", h: "Valuations", p: "Free valuations for selling, for probate and for letting. We tell you when you need a formal RICS valuation instead, and we can arrange one.", cards: [
      ["/book-a-valuation", "Home valuation visit", "Choose a time and we visit. Your figure in writing within 72 hours."],
      ["/instant-valuation", "Instant online valuation", "A price range in under a minute, from recent sold prices nearby."],
      ["/probate-valuation", "Probate valuation", "The value on the date of death, in writing, free of charge."],
      ["/lettings/rental-valuation", "Rental valuation", "What rent your property could get, from local figures."],
    ] },
    { id: "buying", h: "Buying", p: "Register once and hear about new homes and auction lots before they reach the portals.", cards: [
      ["/buy", "Buy a home", "Register what you are looking for and we will tell you first."],
      ["/off-plan-register", "Off-plan register", "For buyers who want a new-build home before it is finished."],
      ["/account/create?for=auctions", "Register for auctions", "Set up your account now, so you are ready to bid when lots go live."],
    ] },
    { id: "research", h: "Research and local data", p: "Free figures for anyone thinking about a move, taken from public sources such as the Land Registry.", cards: [
      ["/market-reports", "House price reports", "Prices and trends for every town and postcode district we cover."],
      ["/price-guide", "Price guide", "What homes near you have really sold for."],
      ["/local-data", "Local area facts", "Schools, broadband, flood risk and more for any postcode."],
      ["/market-report.pdf", "Weekly market report", "Our free Midlands property report, as a PDF."],
      ["/calculators", "Calculators", "Stamp duty, the cost of selling, rental yield and more."],
    ] },
    { id: "lettings", h: "Lettings", p: "Our lettings service is launching soon. You can already get a rental valuation and read our landlord guides.", soon: true, cards: [
      ["/lettings", "Lettings, launching soon", "Register your interest and we will be in touch when we open."],
      ["/lettings/guides", "Landlord guides", "Rules, licences and tax, explained."],
    ] },
  ],
  dont: {
    h: "What we do not do",
    p: "We would rather tell you now than let you find out later.",
    list: [
      ["We do not let or manage property yet.", "Our lettings service is launching soon."],
      ["We do not write RICS Red Book valuations, building surveys or planning applications ourselves.", "When you need one, we can introduce you to a qualified firm."],
      ["We do not give mortgage, legal or tax advice.", "Our guides explain the basics, and we will point you to someone qualified."],
      ["We do not sell businesses as going concerns.", "We sell the property: the freehold or the lease of the building."],
    ],
  },
};

export const SECTORS = {
  path: "/sectors",
  title: "Property Types We Sell: Homes, Commercial and Land | Assured Estates",
  desc: "The property we sell across Staffordshire and the Midlands: houses, flats, new homes, rental investments, shops, offices, industrial units, mixed use and land.",
  crumb: "Property types we sell",
  eyebrow: "Services and sectors",
  h1: ["The property", "we sell, by type"],
  lede: "Homes, commercial buildings and land across Staffordshire and the Midlands. Each type sells to different buyers, so here is who usually buys it and how we would sell it.",
  photo: ["1790685648282-50377b02785e", "Homes, gardens and tree-lined roads seen from above"],
  jump: [["#homes", "Homes"], ["#commercial", "Commercial"], ["#land", "Land"]],
  groups: [
    { id: "homes", h: "Homes", cards: [
      ["/sell", "Houses and flats", "Families, first-time buyers, downsizers and investors.", ["Estate agency", "Auction"]],
      ["/developers", "New-build homes", "Buyers who want a new home, often reserved off-plan.", ["Estate agency"]],
      ["/landlords-and-investors", "Rental homes and portfolios", "Landlords and investors, or home buyers if it is sold empty.", ["Estate agency", "Auction"]],
      ["/guides/selling-an-hmo-birmingham", "HMOs and shared houses", "Investors who value it on its rent and its licence.", ["Estate agency", "Auction"]],
      ["/guides/is-auction-right-for-my-property", "Homes that are hard to mortgage", "Cash buyers: short leases, non-standard construction, homes that need work.", ["Auction"]],
    ] },
    { id: "commercial", h: "Commercial", cards: [
      ["/commercial", "Shops and retail units", "Local businesses and investors, with or without a tenant.", ["Estate agency", "Auction"]],
      ["/commercial", "Offices", "Firms buying their own premises, and investors.", ["Estate agency", "Auction"]],
      ["/commercial", "Industrial units and warehouses", "Trade, storage and manufacturing businesses, and investors.", ["Estate agency", "Auction"]],
      ["/guides/commercial-land-and-property-types", "Mixed use", "Shops with flats above, and buildings with more than one use.", ["Estate agency", "Auction"]],
      ["/commercial", "Pubs, restaurants and takeaways", "The building itself, freehold or leasehold. We do not sell the business as a going concern.", ["Estate agency", "Auction"]],
    ] },
    { id: "land", h: "Land and development", cards: [
      ["/developers-and-land", "Development sites", "Builders and developers, for sites with or without planning.", ["Estate agency", "Auction"]],
      ["/guides/selling-land-without-planning", "Plots and garden land", "Self-builders and small builders.", ["Estate agency", "Auction"]],
      ["/developers-and-land", "Buildings to convert", "Developers: barns, offices, shops with uppers and large houses.", ["Estate agency", "Auction"]],
      ["/farms-and-land", "Farmland, paddocks and smallholdings", "Fields, paddocks and homes with land. Each one is valued by a qualified rural valuer.", ["Estate agency", "Auction"]],
    ] },
  ],
  dont: {
    h: "Not on the list?",
    p: "Some property needs a specialist with a particular licence or track record, such as care homes, hotels sold as going concerns, petrol stations or large country estates. If yours is one of these, we will tell you honestly and point you to a firm that can help.",
  },
};

export const ESG = {
  path: "/sustainability",
  title: "Sustainability and Responsible Business (ESG) | Assured Estates",
  desc: "How we approach ESG as a small Midlands estate agency and auction house: energy ratings, digital paperwork, the causes we support, and how we are run.",
  crumb: "Sustainability (ESG)",
  eyebrow: "Environmental, social and governance",
  h1: ["Responsible business,", "in plain terms"],
  lede: "ESG stands for environmental, social and governance. We are a small, new firm, so we will not make big claims we cannot back up. This page sets out what we do now.",
  photo: ["1754015782879-85b3b3b8104d", "Modern brick homes with tiled roofs, chimneys and solar panels"],
  jump: [["#environment", "Environment"], ["#social", "Social"], ["#governance", "Governance"]],
  sections: [
    { id: "environment", k: "E", h: "Environment", p: "How we cut paper and travel, and show energy and climate facts clearly.", items: [
      ["Energy ratings up front", "Every home we market shows its energy performance certificate (EPC). A seller must have one before marketing starts, and we help you get one if yours has run out."],
      ["Help for landlords on EPC rules", "Rented homes must be rated E or better today, and the government plans to raise that to C by 1 October 2030. Commercial lets must be E or better too. Our <a href=\"/lettings/guides/epc-rules-landlords-2030\">guide to the 2030 EPC rules</a> explains what to do now."],
      ["Climate risk shown openly", "Our <a href=\"/local-data\">local area facts</a> include flood risk for every postcode, so buyers can see it before they view."],
      ["Digital by default", "Online and video valuations, online ID checks, instructions you can send us online, and online auctions with digital legal packs. That means less paper and fewer car journeys for you and for us."],
    ] },
    { id: "social", k: "S", h: "Social", p: "How we treat customers, tenants and the communities we work in.", items: [
      ["Causes we support", "We donate regularly to St Basils in Birmingham and Brighter Futures in Stoke-on-Trent, who help people who are homeless or at risk of losing their home."],
      ["Extra help when you need it", "After a bereavement, during illness or money worries, or if you have a disability, we will adapt how we work. Read <a href=\"/vulnerable-customers\">how we support you</a>."],
      ["Fair to tenants", "When a landlord sells with the tenant in place, we book viewings with proper notice and at times that suit the tenant."],
      ["Respect and access", "Read our <a href=\"/anti-harassment\">anti-harassment statement</a> and our <a href=\"/accessibility\">accessibility statement</a>."],
    ] },
    { id: "governance", k: "G", h: "Governance", p: "How the business is run, and the rules we follow.", items: [
      ["Every fee published", "Our <a href=\"/fees\">fees page</a> sets out every fee before you sign anything."],
      ["Anti-money laundering checks", "We check everyone we deal with under the Money Laundering Regulations 2017. Read <a href=\"/anti-money-laundering\">why we check and how</a>."],
      ["Your data", "We are registered with the Information Commissioner's Office. Our <a href=\"/privacy\">privacy notice</a> explains what we keep and why."],
      ["A clear complaints procedure", "We acknowledge every complaint within 3 working days. Read our <a href=\"/complaints\">complaints procedure</a>."],
      ["Who we are", "Assured Estates Group Limited, registered in England, company number 17612381. Read <a href=\"/about\">why we started</a>."],
    ] },
  ],
  honest: {
    h: "What we have not done yet",
    p: "We have not measured our own carbon footprint, so we make no carbon claims and we do not buy offsets. We will add to this page as we grow, and only with things we can show.",
  },
  faq: [
    ["What does ESG mean for an estate agent?", "ESG stands for environmental, social and governance. For an estate agent it covers things like showing energy ratings clearly, treating customers and tenants fairly, and running the business openly and within the rules."],
    ["Do I need an EPC to sell my home?", "Yes. In England you need a valid energy performance certificate before you start marketing your home. It lasts 10 years. We can arrange one if yours has run out."],
    ["What EPC rating does a rented home need?", "E or better today, unless the landlord has registered an exemption. The government plans to raise this to C by 1 October 2030, subject to Parliament."],
  ],
};

// Thanby 25 Dec 2026 23:44 UTC: "we can do consultancy work too". Based only on what the founders have: three landlords
// with experience in developments and development finance, over 30 years between them. No RICS/Red Book, no planning
// advice, no regulated financial or tax advice. Fees: quoted in writing before we start (no prices published yet).
export const CONSULT = {
  path: "/consultancy",
  title: "Property Consultancy for Developers, Landlords and Investors | Assured Estates",
  desc: "Development appraisals, pricing and sales strategy, landlord portfolio reviews, auction strategy and local market research across Staffordshire and the Midlands.",
  crumb: "Property consultancy",
  eyebrow: "Consultancy",
  h1: ["Straight answers", "before you commit"],
  lede: "We are landlords and developers ourselves, and between us we have over 30 years of experience in property, developments and development finance. We put that to work on your site, your scheme or your portfolio.",
  photo: ["1641119268504-0d6e26aa81f8", "A digger on a cleared building plot beside a house"],
  jump: [["#what", "What we offer"], ["#how", "How it works"], ["#not", "What it is not"], ["#questions", "Questions"]],
  offers: [
    ["Development appraisals", "Before you buy a site: what the finished homes should sell for, from real sold prices nearby, and what that leaves for build costs, fees, finance and profit. A clear figure for what the land is worth to you."],
    ["Pricing and sales strategy for developers", "Which homes to build for the local market, what to price each one at, and when to release them, so the scheme sells and your lender is kept happy."],
    ["Portfolio reviews for landlords", "We go through your rental properties one by one: rent against local rents, yield, EPC exposure to the 2030 rules, and what each would sell for. You get a plain list of what to keep, improve or sell."],
    ["Auction or open market?", "For a property that is hard to sell or hard to value: which route suits it, the guide price we would set, and the timetable."],
    ["Local market research", "A written report on prices, rents, demand and new-build sales for a town or postcode district, for a purchase, a planning bid or a board paper."],
  ],
  steps: [
    ["A free first call", "Tell us what you are weighing up. We will say honestly whether we can help."],
    ["A fixed quote in writing", "What we will do, what you will get and the fee, agreed before we start."],
    ["Your written report", "Clear figures and our recommendation, with the evidence behind them."],
  ],
  not: {
    h: "What it is not",
    list: [
      ["Not a RICS valuation.", "Our appraisals are not Red Book valuations and cannot be used for a mortgage or loan. We can introduce you to a RICS registered valuer."],
      ["Not planning advice.", "We can tell you what similar schemes have sold for, but a planning consultant should advise on your chances of permission."],
      ["Not financial or tax advice.", "We do not arrange or advise on finance or tax. Speak to a qualified broker, accountant or adviser."],
    ],
  },
  faq: [
    ["How much does consultancy cost?", "It depends on the job. We give you a fixed quote in writing before we start, and the first call is free."],
    ["Do you only advise on property you will sell for us?", "No. You can use our consultancy on its own. If you later sell through us, we will tell you about any fee in writing first."],
    ["Can I show your appraisal to my lender?", "You can share it, but it is not a RICS valuation, so a lender will usually want its own valuation as well."],
  ],
};
