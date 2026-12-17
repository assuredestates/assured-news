// ---------- Auction area pages (17 Dec 2026) ----------
// Thread "Add auction pages for every area". thanby chose 17 Dec 2026: auction landing pages for every area we cover and
// the bigger towns in it ("build for all of them", "and more areas", "just put live once done").
// 19 pages at /property-auction-<place>, built with the batch-one page builder (BJ_PAGES + bjBuild on the guide template),
// plus links from /auctions, /areas, the eight area pages, /probate-property-auction, /property-auction-solihull and the
// Stoke auction guide, and sitemap entries. Prices: UK House Price Index (HM Land Registry and ONS), October 2026,
// fetched 17 Dec 2026. Auctions are "launching soon": no lots, dates or results are claimed anywhere.
// WIRING: this block sits before the "Next improvements" block. nxHtml() calls aapLinks(h, path) last, and nxSitemap()
// calls aapSitemap(xml) first. UNDO: delete this block and those two call lines.
const AAP_DAY = "2026-12-17";
const AAP_DAY_TEXT = "17 December 2026";
const AAP_ORIGIN = "https://assuredestates.co.uk";
const AAP_TEL = '<a href="tel:+441218150208">0121 815 0208</a>';
const AAP_WA = '<a href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp</a>';
// [all homes, detached, semi-detached, terraced, flat or maisonette, % change on a year earlier], October 2026
const AAP_HPI = {
  "birmingham": [234548, 445041, 276220, 222517, 143965, -0.7],
  "cannock-chase": [238539, 360775, 229559, 189161, 107771, 1.1],
  "coventry": [228072, 413060, 269392, 211677, 129219, 3.9],
  "dudley": [233937, 364070, 244296, 203137, 119140, 2.8],
  "east-staffordshire": [232016, 362033, 232601, 180281, 105598, 2.3],
  "england": [292415, 474685, 292860, 245443, 213814, 0.6],
  "lichfield": [334288, 519854, 313621, 248737, 160480, 1.1],
  "newcastle-under-lyme": [200100, 308462, 193525, 156084, 87372, -1.8],
  "north-warwickshire": [270249, 418848, 264762, 209652, 135293, 2.6],
  "nuneaton-and-bedworth": [223870, 346315, 223474, 177932, 108349, -1.0],
  "rugby": [282701, 464921, 284431, 221730, 129532, 1.3],
  "sandwell": [213766, 341770, 236083, 198887, 114609, 2.7],
  "south-staffordshire": [305724, 446290, 275143, 234856, 144750, -0.6],
  "stafford": [257640, 394631, 249405, 193859, 109898, 1.1],
  "staffordshire": [250248, 389167, 239981, 188851, 119955, 0.8],
  "staffordshire-moorlands": [222551, 329138, 219834, 162365, 109382, -0.5],
  "stoke-on-trent": [153538, 240819, 165708, 130459, 92119, 1.0],
  "stratford-on-avon": [396623, 611817, 370801, 293355, 187907, 2.3],
  "tamworth": [241049, 389240, 245843, 203607, 120713, 3.5],
  "walsall": [220951, 364198, 236253, 195117, 123054, 4.9],
  "warwick": [373853, 660851, 395114, 327401, 215312, 2.4],
  "warwickshire": [309154, 506195, 297756, 243127, 171197, 1.5],
  "wolverhampton": [217763, 346803, 232721, 186685, 113059, 2.8]
};
// One entry per page. Text is plain English, UK spelling, and says nothing about lots, dates or results we do not have.
const AAP_PLACES = [
{ slug: "stoke-on-trent", name: "Stoke-on-Trent", hpi: "stoke-on-trent", ex: [130000, "terrace"],
  agency: ["/estate-agents-stoke-on-trent", "estate agents in Stoke-on-Trent"],
  desc: `Sell your house at auction in Stoke-on-Trent. Free appraisal, online auctions launching soon, 1.5% + VAT (min £2,000 + VAT) and nothing upfront.`,
  lede: `Selling a terrace that needs work, a rented house or a home you have inherited in Stoke-on-Trent? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `We view and value across the six towns, Tunstall, Burslem, Hanley, Stoke, Fenton and Longton, and the areas around them such as Meir, Bentilee, Abbey Hulton, Smallthorne, Penkhull, Hartshill and Trentham. Postcodes ST1 to ST4 and ST6. For Newcastle-under-Lyme and Kidsgrove, see <a href="/property-auction-newcastle-under-lyme">property auctions in Newcastle-under-Lyme</a>.`,
  suitsIntro: `Much of the city's housing is Victorian and Edwardian terraces, and many of them are owned by landlords. The property we expect to suit auction here is:`,
  suits: [`Terraces that need modernising, from a new kitchen to a full renovation, which a buyer with a mortgage may struggle to buy`,
    `Rented houses and HMOs sold with the tenants in place, to an investor. <a href="/guides/selling-a-rental-or-hmo-in-stoke-on-trent">Selling a rental or HMO in Stoke-on-Trent</a>`,
    `Inherited homes, where executors want a fixed timetable. <a href="/probate-property-auction">Probate property auctions</a>`,
    `Flats above shops and mixed-use buildings in the town centres`,
    `Homes with a problem a lender will not accept, such as past movement or non-standard construction`],
  suitsAfter: `A family home in good order will usually do better on the open market, and we will tell you so. More in our guide to <a href="/guides/property-auctions-stoke-on-trent">property auctions in Stoke-on-Trent</a>.`,
  local: [["Coal mining searches", `The city sits on the North Staffordshire Coalfield, so buyers' solicitors order a mining search as a matter of course. It is routine, and having one in the legal pack saves time. <a href="/guides/coal-mining-searches-stoke-on-trent">How the search works</a>.`],
    ["HMOs", `Turning a family house into a small HMO in the city now needs planning permission, so investors will ask whether an HMO has permission or an established use, and for its licence if it needs one.`],
    ["Conservation areas", `Parts of Penkhull, Hartshill and the Burslem and Longton town centres are conservation areas, where some changes to windows and doors need permission. Keep any consents with the deeds.`],
    ["Tenancy paperwork", `For a rented home, the legal pack should include the tenancy agreement, the deposit protection certificate, the gas safety record, the electrical report and the EPC.`]],
  faqs: [["Can I sell my house at auction in Stoke-on-Trent if it needs a lot of work?", `Yes. Homes that need work are among the lots that suit auction best, because many auction buyers pay cash or use bridging finance and expect to renovate. We set the guide price from what similar homes nearby have sold for in similar condition.`],
    ["Is auction cheaper than an estate agent in Stoke-on-Trent?", `Not usually. On a £130,000 terrace our auction fee is the £2,000 + VAT minimum, while our estate agency fee would be £1,300 + VAT. Auction is for speed and certainty rather than the lowest fee, so we will recommend the open market if it suits your home better.`]],
  near: ["newcastle-under-lyme", "staffordshire", "stafford"] },

{ slug: "staffordshire", name: "Staffordshire", hpi: "staffordshire", ex: [250000, "house"],
  areas: [["Staffordshire (county)", "staffordshire"], ["Lichfield", "lichfield"], ["South Staffordshire", "south-staffordshire"], ["Stafford", "stafford"], ["Tamworth", "tamworth"], ["Cannock Chase", "cannock-chase"], ["East Staffordshire", "east-staffordshire"], ["Staffordshire Moorlands", "staffordshire-moorlands"], ["Newcastle-under-Lyme", "newcastle-under-lyme"]],
  agency: ["/estate-agents-staffordshire", "estate agents in Staffordshire"],
  desc: `Sell your property at auction in Staffordshire: houses, cottages, barns and land. Free appraisal, online auctions launching soon, 1.5% + VAT, nothing upfront.`,
  lede: `Selling a cottage, a barn, a plot of land or an inherited house anywhere in Staffordshire? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `The whole county outside the city: Stafford, Stone, Lichfield, Burntwood, Tamworth, Cannock, Rugeley, Burton upon Trent, Uttoxeter, Newcastle-under-Lyme, Kidsgrove, Leek, Cheadle, Biddulph and the villages between them. For the city itself, see <a href="/property-auction-stoke-on-trent">property auctions in Stoke-on-Trent</a>.`,
  suitsIntro: `Staffordshire runs from the edge of the Black Country to the Peak District, so the property that suits auction varies more here than in a city. We expect to sell:`,
  suits: [`Rural homes with private drainage, an old septic tank or no mains gas, which some buyers and lenders find harder to deal with`,
    `Barns and outbuildings to convert, with or without planning permission`,
    `Paddocks, garden plots and small parcels of land. <a href="/guides/selling-land-without-planning">Selling land without planning</a>`,
    `Former mining terraces in Cannock, Rugeley and Burntwood, and Victorian terraces in Burton upon Trent, that need modernising`,
    `Inherited homes in the villages, where executors want a fixed timetable`],
  suitsAfter: `In the market towns, a family home in good order will usually do better on the open market, and we will tell you so.`,
  local: [["Septic tanks and private drainage", `Under the Environment Agency's general binding rules, a septic tank that drains straight into a ditch or stream has to be replaced or upgraded. Buyers will ask, so find any service records and know where the tank drains.`],
    ["Coal mining searches", `Parts of the county sit on the Cannock Chase and North Staffordshire coalfields, so buyers' solicitors often order a mining search. It is routine.`],
    ["Listed buildings and conservation areas", `Lichfield, Stafford, Leek and many villages have older homes where changes need consent. Keep the paperwork for any work done.`],
    ["Agricultural ties", `Some rural homes can only be lived in by someone who works, or last worked, in farming. A tie limits who can buy, and auction can suit such a property. Check the planning history first.`]],
  faqs: [["Can you sell land or a barn at auction in Staffordshire?", `Yes. Land and buildings to convert are often sold at auction, because they are hard to value and many buyers pay cash. Send us the title number or a plan and we will tell you what we think it is worth and which route suits it.`],
    ["Do you cover the Staffordshire Moorlands?", `Yes. We cover the whole county, including Leek, Cheadle, Biddulph and the Moorlands villages, and we visit every property we value.`]],
  near: ["stoke-on-trent", "stafford", "lichfield", "cannock", "tamworth", "burton-upon-trent", "newcastle-under-lyme"] },

{ slug: "birmingham", name: "Birmingham", hpi: "birmingham", ex: [220000, "terrace"],
  agency: ["/estate-agents-birmingham", "estate agents in Birmingham"],
  desc: `Sell your house or flat at auction in Birmingham. Free appraisal, online auctions launching soon, 1.5% + VAT (min £2,000 + VAT) and nothing upfront.`,
  lede: `Selling a house that needs work, a rented home, an HMO or a city-centre flat in Birmingham? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `Every part of the city, including Aston, Handsworth, Erdington, Kingstanding, Small Heath, Sparkhill, Moseley, Kings Heath, Selly Oak, Northfield, Harborne, Edgbaston, Hall Green, the city centre and the Jewellery Quarter. Postcodes B1 to B38 and B42 to B44. For Sutton Coldfield, see <a href="/property-auction-sutton-coldfield">property auctions in Sutton Coldfield</a>.`,
  suitsIntro: `Birmingham is the biggest market we cover, with a lot of investor buyers. The property we expect to suit auction here is:`,
  suits: [`Victorian terraces in areas such as Small Heath, Sparkhill, Aston and Handsworth that need work`,
    `Rented houses and HMOs sold with tenants in place, including student houses in Selly Oak`,
    `City-centre and Jewellery Quarter flats that are hard to mortgage, for example because of the lease or questions about the building`,
    `Flats above shops and mixed-use buildings on the city's high streets`,
    `Inherited homes, where executors want a fixed timetable. <a href="/probate-property-auction">Probate property auctions</a>`],
  suitsAfter: `A home in good order that a mortgage buyer could purchase will usually do better on the open market, and we will tell you so.`,
  local: [["HMOs need planning permission", `A city-wide Article 4 Direction has been in force since 8 June 2020, so turning a family house into a small HMO needs planning permission. If you are selling an HMO, put the permission, or proof the use began before that date, in the legal pack.`],
    ["Selective licensing", `Since 5 June 2023, most privately rented homes in 25 of the city's 69 wards need a licence. Buyers of a tenanted home will ask for it.`],
    ["Leasehold flats", `Buyers will want the lease, the service charge accounts, the ground rent and any building safety information. Ordering the management pack early stops it holding up the legal pack. <a href="/guides/leasehold-flats-extra-checks">Leasehold checks</a>.`]],
  faqs: [["Can I sell a city-centre flat at auction if buyers can't get a mortgage on it?", `Often, yes. Many auction buyers pay cash or use bridging finance, so a flat that lenders are wary of, for example because of a short lease or questions about the building, can still find a buyer. The legal pack needs to set out the problem clearly so that bidders can price it.`],
    ["Can I sell a rented house in Birmingham with the tenants in place?", `Yes. Many auction buyers are landlords who want a property that already has a tenant. Put the tenancy agreement, the deposit protection certificate, the safety certificates and any licence in the legal pack. <a href="/guides/tenants-in-situ-or-vacant-possession">Tenants in place or vacant?</a>`]],
  near: ["sutton-coldfield", "solihull", "west-bromwich", "dudley", "walsall", "coventry"] },

{ slug: "coventry", name: "Coventry", hpi: "coventry", ex: [210000, "terrace"],
  agency: ["/estate-agents-coventry", "estate agents in Coventry"],
  desc: `Sell your house, flat or HMO at auction in Coventry. Free appraisal, online auctions launching soon, 1.5% + VAT (min £2,000 + VAT) and nothing upfront.`,
  lede: `Selling a student house, a terrace that needs work or an inherited home in Coventry? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `Every part of the city, including Foleshill, Hillfields, Stoke, Earlsdon, Radford, Coundon, Tile Hill, Canley, Wyken, Binley, Cheylesmore and the city centre. Postcodes CV1 to CV6. For Nuneaton and Bedworth, see <a href="/property-auction-nuneaton">property auctions in Nuneaton</a>.`,
  suitsIntro: `Coventry has two universities and a large rental market, so many of its auction buyers are landlords. We expect to sell:`,
  suits: [`Student houses and HMOs near the city centre, Canley and Tile Hill, with or without tenants`,
    `Terraces in Foleshill, Hillfields and Stoke that need modernising`,
    `City-centre flats, including those that are hard to mortgage`,
    `Former council homes, including some of non-standard construction that lenders turn down`,
    `Inherited homes, where executors want a fixed timetable`],
  suitsAfter: `A home in good order will usually do better on the open market, and we will tell you so.`,
  local: [["HMO licensing", `Since 4 May 2025 the council's additional licensing scheme has covered the whole city, so HMOs with 3 or 4 occupiers need a licence. The scheme runs to 3 May 2030.`],
    ["HMO planning", `Coventry also has an Article 4 Direction on HMOs. Buyers will ask for the planning history so that they can rely on the use.`],
    ["Coal mining searches", `The north of the city is on the edge of the Warwickshire Coalfield, so some buyers' solicitors order a mining search. It is routine.`]],
  faqs: [["Can I sell a student HMO in Coventry at auction?", `Yes. HMOs are a common auction lot because the buyers are mostly investors. The legal pack should include the HMO licence, the planning position, the tenancy agreements and the safety certificates, so that bidders can check the income.`],
    ["Do you cover Kenilworth and Bedworth?", `Yes. We cover the whole city and the towns around it, including Kenilworth, Bedworth, Nuneaton and Rugby.`]],
  near: ["nuneaton", "rugby", "leamington-spa", "warwickshire", "birmingham", "solihull"] },

{ slug: "wolverhampton", name: "Wolverhampton", hpi: "wolverhampton", ex: [190000, "terrace"],
  agency: ["/estate-agents-wolverhampton", "estate agents in Wolverhampton"],
  desc: `Sell your house at auction in Wolverhampton. Free appraisal, online auctions launching soon, 1.5% + VAT (min £2,000 + VAT) and nothing upfront.`,
  lede: `Selling a house that needs work, a rented home or a property you have inherited in Wolverhampton? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `The whole city, including Whitmore Reans, Blakenhall, Low Hill, Bushbury, Wednesfield, Bilston, Ettingshall, Penn, Finchfield, Tettenhall and the city centre. Postcodes WV1 to WV4, WV6, WV9 to WV11 and WV14.`,
  suitsIntro: `Wolverhampton has a lot of Victorian and inter-war housing and an active investor market. We expect to sell:`,
  suits: [`Victorian terraces in Whitmore Reans, Blakenhall and around the city centre that need work`,
    `Large Victorian houses split into flats or let as HMOs`,
    `Rented houses sold with the tenants in place`,
    `Former council homes, including some of non-standard construction`,
    `Inherited homes, where executors want a fixed timetable`],
  suitsAfter: `A family home in good order will usually do better on the open market, and we will tell you so. See what homes are worth in our guide to <a href="/news/house-valuation-wolverhampton">Wolverhampton house prices</a>.`,
  local: [["Coal mining searches", `The Black Country sits on the South Staffordshire Coalfield, so most buyers' solicitors order a mining search. It is routine, and having one in the legal pack saves time.`],
    ["Certificates for work done", `Replacement windows, rewiring, new boilers and extensions all need certificates. Gather them before the legal pack is prepared. <a href="/guides/paperwork-before-marketing">Paperwork to find</a>.`],
    ["Flats in converted houses", `Buyers will want the lease, the share of the freehold if there is one, and who insures and repairs the building.`]],
  faqs: [["How quickly can I sell a house in Wolverhampton at auction?", `There are usually four to six weeks of marketing before the auction, and the sale is binding when the hammer falls. Completion is usually 28 days later.`],
    ["Can I sell a house with a structural problem at auction?", `Yes, as long as the problem is disclosed. Buyers who price in the repair are common at auction. Put any survey or engineer's report in the legal pack. <a href="/guides/do-i-have-to-disclose-problems">What you must disclose</a>.`]],
  near: ["walsall", "dudley", "west-bromwich", "cannock", "birmingham", "staffordshire"] },

{ slug: "walsall", name: "Walsall", hpi: "walsall", ex: [195000, "terrace"],
  agency: ["/estate-agents-walsall", "estate agents in Walsall"],
  desc: `Sell your house at auction in Walsall, Bloxwich, Willenhall or Aldridge. Free appraisal, online auctions launching soon, 1.5% + VAT and nothing upfront.`,
  lede: `Selling a house that needs work, a rented home or a property you have inherited in Walsall? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `The whole borough: Walsall town, Caldmore, Palfrey, Pleck, Bloxwich, Willenhall, Darlaston, Brownhills, Pelsall, Rushall, Aldridge and Streetly. Postcodes WS1 to WS5, WS8 to WS10, WV12, WV13 and B74.`,
  suitsIntro: `Walsall prices rose 4.9% in the year to October 2026, the biggest rise of any area we cover, and investor demand is strong. We expect to sell:`,
  suits: [`Terraces in Caldmore, Palfrey, Pleck, Willenhall and Darlaston that need work`,
    `Rented houses sold with the tenants in place`,
    `Former council homes, including some of non-standard construction`,
    `Flats above shops in the town centres`,
    `Larger homes in Aldridge and Streetly that need modernising, often sold by executors`],
  suitsAfter: `A home in good order will usually do better on the open market, and we will tell you so.`,
  local: [["Coal mining searches", `Walsall sits on the South Staffordshire Coalfield, so most buyers' solicitors order a mining search. It is routine here.`],
    ["Certificates for work done", `Replacement windows, rewiring, boilers and extensions all need certificates. Missing paperwork is one of the most common causes of delay.`],
    ["Landlords selling up", `If you are selling a rented home, read <a href="/guides/landlords-selling-up-2026">landlords selling up: the 2026 rules</a> before deciding whether to sell with the tenants in place.`]],
  faqs: [["Why sell in Walsall at auction rather than through an agent?", `Auction gives you a fixed date and a sale that is binding when the hammer falls, which suits homes that need work, tenanted homes and estates. For a home in good order, the open market usually gets a higher price for a lower fee, and we will tell you if that is the better route.`],
    ["Do you cover Aldridge, Streetly and Brownhills?", `Yes. We cover the whole borough and we visit every property we value.`]],
  near: ["wolverhampton", "west-bromwich", "birmingham", "sutton-coldfield", "cannock", "lichfield"] },

{ slug: "warwickshire", name: "Warwickshire", hpi: "warwickshire", ex: [300000, "house"],
  areas: [["Warwickshire (county)", "warwickshire"], ["Stratford-on-Avon", "stratford-on-avon"], ["Warwick (incl. Leamington and Kenilworth)", "warwick"], ["Rugby", "rugby"], ["North Warwickshire", "north-warwickshire"], ["Nuneaton and Bedworth", "nuneaton-and-bedworth"]],
  agency: ["/estate-agents-warwickshire", "estate agents in Warwickshire"],
  desc: `Sell your property at auction in Warwickshire: period homes, cottages and land. Free appraisal, online auctions launching soon, 1.5% + VAT, nothing upfront.`,
  lede: `Selling a period cottage, a home that needs work, land or an inherited house in Warwickshire? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `The whole county: Warwick, Leamington Spa, Kenilworth, Stratford-upon-Avon, Rugby, Nuneaton, Bedworth, Atherstone, Coleshill, Alcester, Shipston-on-Stour, Southam and the villages between them. Postcodes CV8 to CV12, CV21 to CV23, CV31 to CV37, CV47, B46, B49 and B50.`,
  suitsIntro: `Warwickshire has some of the highest prices we cover and a lot of older property. We expect to sell:`,
  suits: [`Period cottages, and listed and thatched homes, that need repair`,
    `Land, paddocks and buildings to convert`,
    `Homes with private drainage or an old septic tank`,
    `Terraces in Nuneaton, Bedworth and Rugby that need modernising`,
    `Inherited homes, where executors want a fixed timetable`],
  suitsAfter: `A home in good order will usually do better on the open market, and we will tell you so.`,
  local: [["Listed and thatched homes", `Buyers will ask for listed building consent for any changes, and for a thatched roof they will want its age, its condition and the cost of insuring it.`],
    ["Septic tanks and private drainage", `A septic tank that drains straight into a ditch or stream has to be replaced or upgraded under the Environment Agency's rules. Find any service records.`],
    ["Coal mining searches", `The north of the county, around Nuneaton, Bedworth and North Warwickshire, sits on the Warwickshire Coalfield, so solicitors often order a mining search.`]],
  faqs: [["Can I sell a listed or thatched cottage at auction?", `Yes. A period home that needs repair can do well at auction, because buyers who want a project bid with the cost of the work in mind. The legal pack should include the listing, any consents for past work and, for a thatched roof, its age and condition.`],
    ["Do you cover Stratford-upon-Avon and the south of the county?", `Yes. We cover the whole county, from Nuneaton and Atherstone in the north to Stratford-upon-Avon, Shipston-on-Stour and the villages in the south.`]],
  near: ["leamington-spa", "rugby", "nuneaton", "coventry", "solihull", "birmingham"] },
{ slug: "newcastle-under-lyme", name: "Newcastle-under-Lyme", hpi: "newcastle-under-lyme", ex: [155000, "terrace"],
  agency: ["/estate-agents-stoke-on-trent", "estate agents in Stoke-on-Trent and Newcastle-under-Lyme"],
  desc: `Sell your house at auction in Newcastle-under-Lyme, Kidsgrove or near Keele. Free appraisal, auctions launching soon, 1.5% + VAT and nothing upfront.`,
  lede: `Selling a terrace that needs work, a student house near Keele or a home you have inherited in Newcastle-under-Lyme? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `The town and the borough around it: Wolstanton, May Bank, Porthill, Westlands, Clayton, Silverdale, Knutton, Chesterton, Bradwell, Kidsgrove, Talke, Audley, Madeley and Keele. Postcodes ST5 and ST7. For the city next door, see <a href="/property-auction-stoke-on-trent">property auctions in Stoke-on-Trent</a>.`,
  suitsIntro: `Newcastle-under-Lyme sits beside Stoke-on-Trent but has its own market, from Victorian terraces near the town centre to student lets near Keele University and the former mining villages to the west. We expect to sell:`,
  suits: [`Terraces in the town and in Silverdale, Knutton and Chesterton that need work`,
    `Student houses and HMOs near Keele University, sold with or without tenants`,
    `Former council homes, including some of non-standard construction`,
    `Bungalows and older homes sold by executors`,
    `Flats above shops in the town centre`],
  suitsAfter: `A home in good order will usually do better on the open market, and we will tell you so.`,
  local: [["Coal mining searches", `The borough sits on the North Staffordshire Coalfield, and Silverdale, Kidsgrove and Audley grew up as mining communities, so a mining search is standard.`],
    ["Student lets", `Student tenancies usually run from summer to summer. Buyers will want the current tenancy agreements, any signed for next year, and the licence if the house needs one.`],
    ["The town centre", `The centre of Newcastle is a conservation area, so some changes to buildings there need consent.`]],
  faqs: [["Do you cover Kidsgrove and Audley?", `Yes. We cover the whole borough, including Kidsgrove, Talke, Audley and Madeley, and the city of Stoke-on-Trent next door.`],
    ["Can I sell a student house near Keele at auction?", `Yes. Student houses are mostly bought by investors, and auction gives you a fixed date. Timing matters: a house with next year's tenants already signed up is usually easier to sell to an investor than one that will be empty for the summer.`]],
  near: ["stoke-on-trent", "staffordshire", "stafford"] },

{ slug: "stafford", name: "Stafford", hpi: "stafford", ex: [195000, "terrace"],
  agency: ["/estate-agents-staffordshire", "estate agents in Staffordshire"],
  desc: `Sell your house at auction in Stafford, Stone or Eccleshall. Free appraisal, online auctions launching soon, 1.5% + VAT (min £2,000 + VAT), nothing upfront.`,
  lede: `Selling a house that needs work, a village cottage or a home you have inherited in or around Stafford? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `Stafford and the borough around it, including Baswich, Weeping Cross, Rising Brook, Highfields, Wildwood, Holmcroft, Doxey, Stone, Eccleshall, Gnosall, Hixon and Great Haywood. Postcodes ST15 to ST18, ST20 and ST21.`,
  suitsIntro: `Stafford is the county town, with Victorian terraces near the centre, post-war estates around it and village homes across the borough. We expect to sell:`,
  suits: [`Terraces near the town centre that need modernising`,
    `Former council homes on the post-war estates, including some of non-standard construction`,
    `Village homes and cottages that need work, some with private drainage`,
    `Land and buildings to convert around the villages`,
    `Inherited homes, where executors want a fixed timetable`],
  suitsAfter: `A family home in good order will usually do better on the open market, and we will tell you so.`,
  local: [["The town centre", `Much of central Stafford, around the Ancient High House and St Mary's Church, is a conservation area. Some changes to older buildings there need consent.`],
    ["Septic tanks in the villages", `A septic tank that drains straight into a ditch or stream has to be replaced or upgraded under the Environment Agency's rules. Buyers will ask, so find any service records.`],
    ["Getting around", `Stafford station is on the West Coast Main Line, with direct trains to London, Birmingham and Manchester, and the M6 passes the town at junctions 13 and 14.`]],
  faqs: [["Do you cover Stone and Eccleshall?", `Yes. We cover the whole borough, including Stone, Eccleshall, Gnosall and the villages, and the rest of Staffordshire.`],
    ["Should I sell my Stafford house at auction or through an agent?", `If it is in good order and a buyer could get a mortgage on it, the open market usually gets a higher price for a lower fee: our estate agency fee is 1% + VAT. Auction suits homes that need work, homes with a legal or structural problem and sales that need a fixed date. We value for both and tell you which we would choose.`]],
  near: ["stoke-on-trent", "newcastle-under-lyme", "cannock", "lichfield", "staffordshire"] },

{ slug: "lichfield", name: "Lichfield", hpi: "lichfield", ex: [330000, "house"],
  agency: ["/estate-agents-staffordshire", "estate agents in Staffordshire"],
  desc: `Sell your property at auction in Lichfield, Burntwood or the villages. Free appraisal, online auctions launching soon, 1.5% + VAT and nothing upfront.`,
  lede: `Selling a period home that needs work, a plot, or a house you have inherited in or around Lichfield? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `Lichfield, Burntwood, Chasetown, Shenstone, Whittington, Alrewas, Fradley, Armitage, Handsacre, Fazeley and the villages around them. Postcodes WS7, WS13 and WS14, and parts of B78 and DE13.`,
  suitsIntro: `Lichfield district has the highest average price in Staffordshire, but it also has older homes in the cathedral city and former mining streets in Burntwood and Chasetown. We expect to sell:`,
  suits: [`Period homes in and around the city that need repair, some of them listed`,
    `Terraces and former council homes in Burntwood and Chasetown`,
    `Village homes and cottages, some with private drainage`,
    `Building plots, land and large gardens with potential. <a href="/guides/selling-a-development-site-with-planning">Selling a site with planning</a>`,
    `Inherited homes, where executors want a fixed timetable`],
  suitsAfter: `A good home without problems will usually sell for more on the open market, and we will tell you so.`,
  local: [["Listed buildings and conservation areas", `Central Lichfield has many listed buildings and a large conservation area around the cathedral. Buyers will ask for consent for any changes made.`],
    ["Coal mining searches", `Burntwood and Chasetown sit on the Cannock Chase Coalfield, so a mining search is standard there.`],
    ["HS2", `The HS2 line runs through the district, east of the city. A buyer's searches will show whether a property is close to it.`]],
  faqs: [["Do you cover Burntwood and the villages?", `Yes. We cover the whole district, including Burntwood, Chasetown, Shenstone, Whittington, Alrewas and Fradley, and we visit every property we value.`],
    ["Is auction a good idea for an expensive home in Lichfield?", `Sometimes. Auction suits a home with a problem, such as major repairs, a short lease or a title issue, or a sale that needs a fixed date. A good home without problems will usually sell for more on the open market, where our fee is 1% + VAT. We value for both and give you a straight recommendation.`]],
  near: ["tamworth", "cannock", "sutton-coldfield", "burton-upon-trent", "walsall", "staffordshire"] },

{ slug: "tamworth", name: "Tamworth", hpi: "tamworth", ex: [240000, "house"],
  agency: ["/estate-agents-staffordshire", "estate agents in Staffordshire"],
  desc: `Sell your house or maisonette at auction in Tamworth. Free appraisal, online auctions launching soon, 1.5% + VAT (min £2,000 + VAT) and nothing upfront.`,
  lede: `Selling a former council house, a maisonette, a rented home or an inherited house in Tamworth? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `Tamworth and its estates, including Glascote, Amington, Belgrave, Stonydelph, Wilnecote, Kettlebrook, Bolehall, Dosthill and Fazeley, with Polesworth and Dordon just over the county boundary. Postcodes B77, B78 and B79.`,
  suitsIntro: `Tamworth grew fast in the 1960s and 1970s, when new estates were built for families moving out of Birmingham, so a lot of its housing is from that era. We expect to sell:`,
  suits: [`Former council homes, including some of non-standard construction that some lenders will not lend on`,
    `Leasehold flats and maisonettes on the post-war estates`,
    `Older terraces near the town centre and in Kettlebrook and Wilnecote that need work`,
    `Rented homes sold with the tenants in place`,
    `Inherited homes, where executors want a fixed timetable`],
  suitsAfter: `A home in good order will usually do better on the open market, and we will tell you so.`,
  local: [["Non-standard construction", `Some houses built from the 1950s to the 1970s used concrete or steel frames instead of brick. Lenders treat some of these types with caution, so buyers will ask about the construction and any repair certificate. Cash buyers at auction are often comfortable with them.`],
    ["Leasehold maisonettes", `Buyers will want the lease, the ground rent, the service charge and who repairs the building.`],
    ["Getting around", `Tamworth station has two levels, with West Coast Main Line trains towards London and Cross Country trains to Birmingham and Derby, and the A5 and M42 are close by.`]],
  faqs: [["Can I sell a non-standard construction house at auction?", `Yes. Because many auction buyers pay cash, a house that some lenders turn down can still sell well. The legal pack should say what the construction is and include any repair certificate or survey you have.`],
    ["Do you cover Polesworth and Dordon?", `Yes. We cover Tamworth and the villages around it on both sides of the county boundary, including Polesworth, Dordon, Fazeley and Kingsbury.`]],
  near: ["lichfield", "sutton-coldfield", "nuneaton", "birmingham", "staffordshire", "warwickshire"] },

{ slug: "burton-upon-trent", name: "Burton upon Trent", hpi: "east-staffordshire", hpiLabel: "East Staffordshire (including Burton upon Trent)", ex: [180000, "terrace"],
  agency: ["/estate-agents-staffordshire", "estate agents in Staffordshire"],
  desc: `Sell your house at auction in Burton upon Trent or Uttoxeter. Free appraisal, online auctions launching soon, 1.5% + VAT (min £2,000 + VAT), nothing upfront.`,
  lede: `Selling a terrace that needs work, a rented house or a home you have inherited in Burton upon Trent? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `Burton upon Trent and the villages around it, including Horninglow, Shobnall, Stapenhill, Winshill, Stretton, Branston, Outwoods, Anslow, Barton-under-Needwood, Tutbury and Rolleston on Dove. Postcodes DE13, DE14 and DE15. We also cover Uttoxeter (ST14).`,
  suitsIntro: `Burton grew with its breweries, and many streets of Victorian terraces were built for the people who worked in them. We expect to sell:`,
  suits: [`Victorian terraces in Shobnall, Horninglow, Stapenhill and Winshill that need modernising`,
    `Rented houses and flats sold with the tenants in place`,
    `Flats above shops in the town centre`,
    `Village homes and cottages, some with private drainage`,
    `Inherited homes, where executors want a fixed timetable`],
  suitsAfter: `A home in good order will usually do better on the open market, and we will tell you so.`,
  local: [["Flood risk", `Parts of the town lie beside the River Trent. Buyers' solicitors check flood risk and insurers ask about it, so have any flood history and insurance details ready.`],
    ["Older terraces", `Many terraces have had new windows, rewiring or a new boiler. Gather the certificates before the legal pack is prepared.`],
    ["Getting around", `Burton station has Cross Country trains to Birmingham and Derby, and the A38 and A50 link the town to the M6, the M1 and the East Midlands.`]],
  faqs: [["Do you cover Uttoxeter and the villages?", `Yes. We cover the whole of East Staffordshire, including Uttoxeter, Barton-under-Needwood, Tutbury and Rolleston on Dove.`],
    ["What happens if my property doesn't sell at auction?", `You pay us nothing. If bidding does not reach your reserve, we will ask the bidders whether they would like to buy after the auction, and talk to you about the next step, including the open market. <a href="/guides/pre-auction-offers-and-unsold-lots">Unsold lots</a>.`]],
  near: ["lichfield", "tamworth", "stafford", "staffordshire"] },

{ slug: "cannock", name: "Cannock", hpi: "cannock-chase", hpiLabel: "Cannock Chase district", ex: [230000, "semi"],
  agency: ["/estate-agents-staffordshire", "estate agents in Staffordshire"],
  desc: `Sell your house at auction in Cannock, Hednesford or Rugeley. Free appraisal, online auctions launching soon, 1.5% + VAT (min £2,000 + VAT), nothing upfront.`,
  lede: `Selling a house that needs work, a rented home or a property you have inherited in Cannock, Hednesford or Rugeley? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `Cannock, Hednesford, Heath Hayes, Chadsmoor, Bridgtown, Norton Canes, Rugeley and Brereton, and the villages around Cannock Chase. Postcodes WS11, WS12 and WS15.`,
  suitsIntro: `Cannock, Hednesford and Rugeley were mining towns, and many streets of terraces and semis were built for the pits. We expect to sell:`,
  suits: [`Terraces and semis in Hednesford, Chadsmoor and Heath Hayes that need work`,
    `Former council homes, including some of non-standard construction`,
    `Bungalows sold by executors`,
    `Rented homes sold with the tenants in place`,
    `Land and homes on the edge of the Chase`],
  suitsAfter: `A home in good order will usually do better on the open market, and we will tell you so.`,
  local: [["Coal mining searches", `The district sits on the Cannock Chase Coalfield, and most of its towns grew around collieries, so a mining search is standard. Having one in the legal pack saves time.`],
    ["Cannock Chase National Landscape", `Homes in or beside the protected landscape of Cannock Chase face stricter planning rules for extensions and new building.`],
    ["Getting around", `The Chase Line runs from Rugeley through Hednesford and Cannock to Walsall and Birmingham, and the M6 Toll and the A5 pass the south of the town.`]],
  faqs: [["Do you cover Hednesford and Rugeley?", `Yes. We cover the whole district, including Hednesford, Heath Hayes, Norton Canes, Rugeley and Brereton.`],
    ["How is the guide price set for an auction?", `We look at what similar homes nearby have sold for in similar condition, and recommend a guide price and a reserve. The reserve is the lowest price you will accept, and it is never published. <a href="/guides/guide-price-vs-reserve-price">Guide price and reserve</a>.`]],
  near: ["lichfield", "stafford", "walsall", "wolverhampton", "staffordshire"] },
{ slug: "dudley", name: "Dudley", hpi: "dudley", hpiLabel: "Dudley borough", ex: [200000, "terrace"],
  agency: ["/estate-agents-wolverhampton", "estate agents in Wolverhampton and the Black Country"],
  desc: `Sell your house at auction in Dudley, Stourbridge, Halesowen or Brierley Hill. Free appraisal, online auctions launching soon, 1.5% + VAT, nothing upfront.`,
  lede: `Selling a house that needs work, a rented home or a property you have inherited in Dudley, Stourbridge or Halesowen? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `The whole borough: Dudley, Sedgley, Gornal, Coseley, Netherton, Brierley Hill, Kingswinford, Wordsley, Stourbridge, Lye, Amblecote and Halesowen. Postcodes DY1 to DY3, DY5, DY6, DY8, DY9, B62, B63 and WV14 (Coseley).`,
  suitsIntro: `Dudley borough has a lot of Victorian terraces and inter-war semis, and an active investor market. We expect to sell:`,
  suits: [`Terraces in Dudley, Netherton, Lye and Brierley Hill that need work`,
    `Former council homes, including some of non-standard construction`,
    `Rented houses sold with the tenants in place`,
    `Larger period homes in Stourbridge and Sedgley that need modernising, often sold by executors`,
    `Flats above shops on the high streets`],
  suitsAfter: `A home in good order will usually do better on the open market, and we will tell you so.`,
  local: [["Mining searches", `The borough sits on the South Staffordshire Coalfield and also has old limestone workings, so buyers' solicitors order a mining search as standard. Having one in the legal pack saves time.`],
    ["Certificates for work done", `Replacement windows, rewiring, boilers and extensions all need certificates. Gather them before the legal pack is prepared.`],
    ["Conservation areas", `Older centres such as Stourbridge and Dudley have conservation areas, where some changes to buildings need consent.`]],
  faqs: [["Do you cover Stourbridge and Halesowen?", `Yes. We cover the whole borough, including Stourbridge, Halesowen, Kingswinford, Brierley Hill and Sedgley.`],
    ["Do I need a mining search to sell in Dudley?", `The buyer's solicitor usually orders one, but you can order it yourself and put it in the legal pack, which saves time and avoids a late surprise. A search that shows old workings is common here and does not usually stop a sale.`]],
  near: ["wolverhampton", "west-bromwich", "walsall", "birmingham"] },

{ slug: "west-bromwich", name: "West Bromwich", hpi: "sandwell", hpiLabel: "Sandwell (including West Bromwich)", ex: [195000, "terrace"],
  agency: ["/estate-agents-birmingham", "estate agents in Birmingham and the Black Country"],
  desc: `Sell your house at auction in West Bromwich, Smethwick, Oldbury or Tipton. Free appraisal, online auctions launching soon, 1.5% + VAT, nothing upfront.`,
  lede: `Selling a house that needs work, a rented home or a property you have inherited in West Bromwich or anywhere in Sandwell? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `West Bromwich and the rest of Sandwell, including Great Barr, Hamstead, Charlemont, Tipton, Wednesbury, Oldbury, Smethwick, Rowley Regis and Cradley Heath. Postcodes B70, B71, B43, B64 to B69, DY4 and WS10.`,
  suitsIntro: `Sandwell has the lowest average price of the seven West Midlands boroughs, which draws a lot of investors. We expect to sell:`,
  suits: [`Victorian terraces in West Bromwich, Smethwick, Tipton and Wednesbury that need work`,
    `Rented houses and HMOs sold with the tenants in place`,
    `Former council homes and flats, including some of non-standard construction`,
    `Flats above shops and mixed-use buildings on the high streets`,
    `Inherited homes, where executors want a fixed timetable`],
  suitsAfter: `A home in good order will usually do better on the open market, and we will tell you so.`,
  local: [["Coal mining searches", `Much of Sandwell sits on the South Staffordshire Coalfield, so a mining search is standard.`],
    ["Landlord licensing", `If you are selling a rented home, check whether it needs a licence from the council and put it in the legal pack. Buyers will ask.`],
    ["Getting around", `The West Midlands Metro runs through West Bromwich to Birmingham and Wolverhampton, and the M5 starts at junction 1 on the edge of the town.`]],
  faqs: [["Do you cover Smethwick, Oldbury and Tipton?", `Yes. We cover the whole of Sandwell, including Smethwick, Oldbury, Tipton, Wednesbury, Rowley Regis and Cradley Heath.`],
    ["Can I sell a flat in a tower block at auction?", `Often, yes. Some lenders will not lend on flats in tall blocks, so cash buyers at auction are a common route. The legal pack should include the lease, the service charge and any information about the building's safety.`]],
  near: ["birmingham", "dudley", "wolverhampton", "walsall", "sutton-coldfield"] },

{ slug: "sutton-coldfield", name: "Sutton Coldfield", hpi: null, ex: [400000, "house"],
  agency: ["/estate-agents-birmingham", "estate agents in Birmingham and Sutton Coldfield"],
  desc: `Sell your house, bungalow or retirement flat at auction in Sutton Coldfield. Free appraisal, online auctions launching soon, 1.5% + VAT, nothing upfront.`,
  lede: `Selling a large home that needs modernising, a bungalow, a retirement flat or a house you have inherited in Sutton Coldfield? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `Royal Sutton Coldfield: the town centre, Four Oaks, Mere Green, Little Aston, Streetly, Boldmere, Wylde Green, Maney, Walmley, Minworth and New Oscott. Postcodes B72 to B76.`,
  suitsIntro: `Sutton Coldfield has many larger, older homes, and an older population than most of Birmingham. We expect to sell:`,
  suits: [`Larger homes in Four Oaks, Little Aston and Walmley that need modernising, often sold by executors`,
    `Bungalows that need updating`,
    `Retirement flats, which can be slow to sell on the open market because of age limits and service charges`,
    `Plots, and large gardens with potential to build`,
    `Flats in Boldmere and the town centre that are hard to mortgage`],
  suitsAfter: `A good home without problems will usually sell for more on the open market, and we will tell you so.`,
  prices: `<p>Sutton Coldfield is part of Birmingham, so the official UK House Price Index does not publish a separate figure for it. The Birmingham average was £235,000 in October 2026, but prices in Sutton Coldfield are generally well above the city average. You can look up recent sold prices for any street with GOV.UK's <a href="https://www.gov.uk/search-house-prices" target="_blank" rel="noopener">house price search</a>, and we value from those sales.</p>`,
  local: [["Retirement flats", `Buyers will want the lease, the age restriction, the service charge, any fee due when the flat is sold, and what the manager provides. Having these ready helps the legal pack.`],
    ["Building in a garden", `A plot is worth far more with planning permission. If you are selling a large garden or a house with land, check the planning history and any covenants first. <a href="/guides/selling-a-development-site-with-planning">Selling a site with planning</a>.`],
    ["Conservation areas", `Parts of Sutton Coldfield, including the old town centre, are conservation areas, where some changes need consent.`]],
  faqs: [["Can I sell a retirement flat at auction?", `Yes. Retirement flats can take a long time to sell on the open market, and auction gives a fixed date. The guide price needs to reflect the service charge and any fee due on resale, so we look at what similar flats nearby have actually sold for.`],
    ["Is Sutton Coldfield covered as part of Birmingham?", `We cover it in its own right. We view and value anywhere in B72 to B76, and our Birmingham, Walsall and Lichfield pages cover the areas around it.`]],
  near: ["birmingham", "lichfield", "tamworth", "walsall", "solihull"] },

{ slug: "nuneaton", name: "Nuneaton", hpi: "nuneaton-and-bedworth", hpiLabel: "Nuneaton and Bedworth", ex: [180000, "terrace"],
  agency: ["/estate-agents-warwickshire", "estate agents in Warwickshire"],
  desc: `Sell your house at auction in Nuneaton, Bedworth or Bulkington. Free appraisal, online auctions launching soon, 1.5% + VAT (min £2,000 + VAT), nothing upfront.`,
  lede: `Selling a terrace that needs work, a rented home or a house you have inherited in Nuneaton or Bedworth? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `Nuneaton, Bedworth and the areas around them, including Attleborough, Chilvers Coton, Camp Hill, Stockingford, Galley Common, Weddington, Whitestone, Bulkington, Exhall, Ash Green and Keresley End. Postcodes CV10, CV11, CV12 and parts of CV7.`,
  suitsIntro: `Nuneaton and Bedworth grew on coal mining and weaving, and both towns have streets of terraces and large post-war estates. We expect to sell:`,
  suits: [`Victorian terraces in Chilvers Coton, Attleborough and Stockingford that need work`,
    `Former council homes, including some of non-standard construction`,
    `Rented houses sold with the tenants in place`,
    `Flats above shops in the town centres`,
    `Inherited homes, where executors want a fixed timetable`],
  suitsAfter: `A home in good order will usually do better on the open market, and we will tell you so.`,
  local: [["Coal mining searches", `Both towns sit on the Warwickshire Coalfield, so a mining search is standard.`],
    ["Certificates for work done", `Replacement windows, rewiring, boilers and extensions all need certificates. Gather them before the legal pack is prepared.`],
    ["Getting around", `Nuneaton station is on the West Coast Main Line, with direct trains to London, and has lines to Coventry and Leicester. The A444 and the M6 link both towns to Coventry.`]],
  faqs: [["Do you cover Bedworth and Bulkington?", `Yes. We cover the whole borough, including Bedworth, Bulkington, Exhall and Ash Green, and Coventry next door.`],
    ["When does the buyer pay?", `The buyer pays a deposit when the hammer falls and contracts are exchanged, and the rest on completion, usually 28 days later. Our buyer fee is shown beside every guide price, so bidders know the full cost before they bid.`]],
  near: ["coventry", "rugby", "tamworth", "warwickshire"] },

{ slug: "rugby", name: "Rugby", hpi: "rugby", ex: [220000, "terrace"],
  agency: ["/estate-agents-warwickshire", "estate agents in Warwickshire"],
  desc: `Sell your house at auction in Rugby, Dunchurch or the villages. Free appraisal, online auctions launching soon, 1.5% + VAT (min £2,000 + VAT), nothing upfront.`,
  lede: `Selling a terrace that needs work, a village cottage, a rented home or a house you have inherited in or around Rugby? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `Rugby, New Bilton, Hillmorton, Bilton, Brownsover, Overslade, Cawston, Houlton, Dunchurch, Long Lawford and the villages around them. Postcodes CV21, CV22 and CV23.`,
  suitsIntro: `Rugby has Victorian terraces near the centre, post-war estates, large new developments and older homes in the villages around it. We expect to sell:`,
  suits: [`Terraces in New Bilton, Hillmorton and near the town centre that need modernising`,
    `Former council homes on the post-war estates, including some of non-standard construction`,
    `Rented homes sold with the tenants in place`,
    `Village homes and cottages that need work, some listed or with private drainage`,
    `Inherited homes, where executors want a fixed timetable`],
  suitsAfter: `A home in good order will usually do better on the open market, and we will tell you so.`,
  local: [["Estate charges on newer homes", `Many newer estates around the town pay an estate management charge for roads and open space that the council has not adopted. Buyers will ask what it is and who collects it.`],
    ["Village homes", `Listed homes need consent for changes, and a septic tank that drains straight into a ditch or stream has to be replaced or upgraded. Find the paperwork before the legal pack is prepared.`],
    ["Getting around", `Rugby station is on the West Coast Main Line, with fast trains to London Euston in under an hour, and the M1, M6 and M45 meet close to the town.`]],
  faqs: [["Do you cover Dunchurch and the villages?", `Yes. We cover the whole borough, including Dunchurch, Long Lawford, Clifton upon Dunsmore, Wolston and Brinklow.`],
    ["Can I sell a newer home at auction?", `Yes, though a newer home in good order usually sells best on the open market. Auction can suit one with a problem, such as a high estate charge or an onerous lease. We will tell you which route we would choose.`]],
  near: ["coventry", "nuneaton", "leamington-spa", "warwickshire"] },

{ slug: "leamington-spa", name: "Leamington Spa", hpi: "warwick", hpiLabel: "Warwick district (Leamington Spa, Warwick and Kenilworth)", ex: [375000, "house"],
  agency: ["/estate-agents-warwickshire", "estate agents in Warwickshire"],
  desc: `Sell your flat, house or HMO at auction in Leamington Spa, Warwick or Kenilworth. Free appraisal, online auctions launching soon, 1.5% + VAT, nothing upfront.`,
  lede: `Selling a flat with a short lease, a student house, a period home that needs work or a property you have inherited in Leamington Spa? Our online auctions are launching soon. Book a free appraisal now and we will value it for auction and the open market, and tell you honestly which suits it.`,
  where: `Royal Leamington Spa, Whitnash, Lillington, Cubbington and Radford Semele, with Warwick and Kenilworth close by. Postcodes CV31, CV32, CV34 and CV8.`,
  suitsIntro: `Leamington is a Regency spa town, and many of its large townhouses have been split into flats. It also has a big rental market, with many students from the University of Warwick. We expect to sell:`,
  suits: [`Flats in converted Regency and Victorian houses, including those with short leases`,
    `Student houses and HMOs, sold with or without tenants`,
    `Period homes that need repair, many of them listed`,
    `Terraces in the Old Town, south of the river, that need modernising`,
    `Inherited homes, where executors want a fixed timetable`],
  suitsAfter: `A home in good order will usually do better on the open market, and we will tell you so.`,
  local: [["Listed buildings and the conservation area", `Much of central Leamington is a conservation area, and many Regency buildings are listed. Buyers will ask for consent for any changes, including windows.`],
    ["Short leases", `A flat with a short lease can be hard to mortgage. Auction is a common route, because many auction buyers pay cash and plan to extend the lease themselves. <a href="/guides/leasehold-flats-extra-checks">Leasehold checks</a>.`],
    ["HMOs", `The council controls new HMOs in parts of the town, so investors will ask whether a shared house has planning permission or an established use, and for its licence if it needs one.`]],
  faqs: [["Can I sell a flat with a short lease at auction?", `Yes. Short-lease flats are a common auction lot, because many auction buyers pay cash and plan to extend the lease themselves. The guide price reflects the cost of extending, so we work it out with you before the auction.`],
    ["Do you cover Warwick and Kenilworth?", `Yes. We cover the whole of Warwick district, including Warwick, Kenilworth, Whitnash and the villages, and the rest of Warwickshire.`]],
  near: ["warwickshire", "coventry", "rugby", "solihull"] },
];
const AAP_NAMES = { "solihull": "Solihull" };
for (const p of AAP_PLACES) AAP_NAMES[p.slug] = p.name;
function aapHref(slug) { return "/property-auction-" + slug; }
function aapGbp(n) { return "£" + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
function aapK(n) { return aapGbp(Math.round(n / 1000) * 1000); }
function aapChg(c) { return c > 0 ? "up " + c.toFixed(1) + "%" : c < 0 ? "down " + Math.abs(c).toFixed(1) + "%" : "unchanged"; }
function aapFee(p) { return Math.max(Math.round(p * 0.015), 2000); }
function aapStrip(s) { return s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(); }

const AAP_CSS = `<style>
.aap-st{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:20px 0 6px}
.aap-st div{background:#fff;border:1px solid #E4DED1;border-radius:16px;padding:16px 18px}
.aap-st b{display:block;font-size:22px;line-height:1.2;font-weight:800;color:#12213F;margin:0 0 4px}
.aap-st span{display:block;font-size:15px;line-height:1.5;color:#3A3D45}
.aap-cta{display:flex;flex-wrap:wrap;gap:12px;margin:16px 0 4px}
.aap-cta a.btn{text-decoration:none}
.aap-cta a.btn.aap-ghost{background:#fff;color:#12213F;border:1.5px solid #12213F;box-shadow:none}
.aap-ul{margin:4px 0 14px;padding:0 0 0 22px}
.aap-ul li{font-size:17px;line-height:1.6;margin:0 0 6px;color:#181A1F}
.aap-ul li::marker{color:#8A6A2F}
.bj-body .aap-ch{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 14px}
.bj-body .aap-ch a{border:1.5px solid #12213F;border-radius:999px;padding:9px 16px;font-weight:700;font-size:15px;line-height:1.3;color:#12213F;text-decoration:none;background:#fff}
.bj-body .aap-ch a:hover{background:#12213F;color:#fff}
@media (max-width:760px){.aap-st{grid-template-columns:1fr}.aap-st b{font-size:20px}.aap-cta a.btn{flex:1 1 100%;justify-content:center;text-align:center}}
</style>`;
const AAP_TOP = `<div class="aap-st"><div><b>1 working day</b><span>to a written valuation for auction and the open market</span></div><div><b>4 to 6 weeks</b><span>of marketing before the auction</span></div><div><b>£0 upfront</b><span>and nothing to pay if it doesn't sell</span></div></div>
<div class="aap-cta"><a class="btn" href="/auctions/appraisal">Book a free auction appraisal</a><a class="btn aap-ghost" href="/account/create">Register as a buyer</a></div>`;
const AAP_SIDE_APP = `<div class="box"><h3>Free auction appraisal</h3><p>We value your property for auction and for the open market, in writing within one working day, and tell you which we would choose.</p><a class="btn block" href="/auctions/appraisal">Book my free appraisal</a><small>Or call ${AAP_TEL} or message us on ${AAP_WA}.</small></div>`;
const AAP_SIDE_FEES = '<div class="feebox"><div><b>Auction (launching soon)</b>1.5% + VAT for sellers and buyers, minimum £2,000 + VAT. No entry fee. Legal pack, photos and marketing included.</div><div><b>Estate agency</b>1% + VAT, paid on completion. No sale, no fee. No buyer fee (ID checks £50 + VAT per purchase).</div></div>';
const AAP_FAQ_SOON = ["When is your first auction?", `Our online auctions are launching soon, and no dates are fixed yet. Book a free appraisal now and we will tell you as soon as the first date is set. If you need to sell before then, we will tell you honestly whether the open market would suit you better.`];

function aapPrices(pl) {
  if (pl.prices) return pl.prices;
  const src = `<p class="bj-src">Source: UK House Price Index (HM Land Registry and ONS), October 2026, the latest figures, which may be revised. The England average was ${aapK(AAP_HPI.england[0])}. Averages hide big differences between streets, so we value from recent sold prices nearby.</p>`;
  if (pl.areas) {
    return `<table class="bj-tb"><thead><tr><th>Area</th><th>Average price, October 2026</th><th>On a year earlier</th></tr></thead><tbody>` +
      pl.areas.map(([l, k]) => `<tr><td>${l}</td><td>${aapK(AAP_HPI[k][0])}</td><td>${aapChg(AAP_HPI[k][5])}</td></tr>`).join("") + `</tbody></table>` + src;
  }
  const h = AAP_HPI[pl.hpi], lab = pl.hpiLabel || pl.name;
  const rows = [["All homes", h[0]], ["Detached", h[1]], ["Semi-detached", h[2]], ["Terraced", h[3]], ["Flat or maisonette", h[4]]];
  return `<p>The average price in ${lab} was ${aapK(h[0])} in October 2026, ${aapChg(h[5])} on a year earlier.</p>` +
    `<table class="bj-tb"><thead><tr><th>${lab}, October 2026</th><th>Average price</th></tr></thead><tbody>` +
    rows.map(([l, v]) => `<tr><td>${l}</td><td>${aapK(v)}</td></tr>`).join("") + `</tbody></table>` + src;
}
function aapFees(pl) {
  const [p, what] = pl.ex, f = aapFee(p), ea = Math.round(p * 0.01);
  const min = f === 2000 ? " The £2,000 + VAT minimum applies to sales up to about £133,000, which covers many homes here." : "";
  return `<p><b>Auction: 1.5% + VAT of the sale price, minimum £2,000 + VAT</b>, paid only if your property sells. There is no entry fee, and the legal pack, photos and marketing are included. On a ${aapGbp(p)} ${what} in ${pl.name}, our fee would be ${aapGbp(f)} + VAT (${aapGbp(f * 1.2)} in total).${min}</p>
<p>Buyers pay the same fee, 1.5% + VAT with a £2,000 + VAT minimum, on top of the winning bid. It is shown beside every guide price, so bidders know the full cost before they bid.</p>
<p><b>Open market: 1% + VAT</b>, paid on completion, no sale no fee. On the same ${aapGbp(p)} sale that would be ${aapGbp(ea)} + VAT. For a home in good order, the open market is usually cheaper and often gets a higher price. Full details are on our <a href="/fees">fees page</a>.</p>`;
}
function aapSteps(pl) {
  const s = [["Free auction appraisal", `We visit your property anywhere in ${pl.name} and value it for auction and for the open market. You get our figures in writing within one working day, with the guide price and reserve we would recommend.`],
    ["We prepare the lot", `Photos, marketing and the legal pack are included in our fee, with nothing to pay up front. One named person looks after your sale, with an update every Friday.`],
    ["Marketing and viewings", `Four to six weeks of marketing, with viewings at the property and the legal pack free for buyers to download.`],
    ["The auction", `Bidding takes place online, with telephone and proxy bidding. If bidding passes your reserve, the highest bidder wins and contracts are exchanged there and then, so the sale is binding for both sides.`],
    ["Completion", `The buyer pays a deposit on exchange and completes on the date set out in the legal pack, usually 28 days later.`]];
  return `<ol class="bj-pl">${s.map(([h, t]) => `<li><b>${h}</b><span>${t}</span></li>`).join("")}</ol>`;
}
function aapPage(pl) {
  const faqs = [...pl.faqs, AAP_FAQ_SOON];
  const near = pl.near.map((s) => `<a href="${aapHref(s)}">${AAP_NAMES[s]}</a>`).join("") + `<a href="/auctions">All auctions</a>`;
  const secs = [
    ["u1", `Selling at auction in ${pl.name}`, `<p>${pl.suitsIntro}</p>\n<ul class="aap-ul">${pl.suits.map((s) => `<li>${s}</li>`).join("")}</ul>\n<p>${pl.suitsAfter}</p>`],
    ["u2", "Where we cover", `<p>${pl.where}</p>`],
    ["u3", `${pl.name} house prices`, aapPrices(pl)],
    ["u4", "What it costs", aapFees(pl)],
    ["u5", "How it works", aapSteps(pl)],
    ["u6", `What buyers ask about in ${pl.name}`, `<ul class="bj-ck">${pl.local.map(([b, t]) => `<li><b>${b}.</b> ${t}</li>`).join("")}</ul>`],
    ["u7", "Questions", faqs.map(([q, a]) => `<div class="bj-q"><h3>${q}</h3><p>${a}</p></div>`).join("\n")],
    ["u8", "Auctions nearby", `<div class="aap-ch">${near}</div>\n<p>Selling on the open market instead? See <a href="${pl.agency[0]}">${pl.agency[1]}</a>.</p>`],
  ];
  const path = aapHref(pl.slug), url = AAP_ORIGIN + path, title = `Sell your house at auction in ${pl.name}`;
  const org = { "@type": "Organization", name: "Assured Estates", url: AAP_ORIGIN + "/" };
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "WebPage", "@id": url, name: title, description: pl.desc, url, inLanguage: "en-GB", dateModified: AAP_DAY, publisher: org },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: AAP_ORIGIN + "/" },
      { "@type": "ListItem", position: 2, name: "Auctions", item: AAP_ORIGIN + "/auctions" },
      { "@type": "ListItem", position: 3, name: pl.name, item: url }] },
    { "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: aapStrip(a) } })) }] };
  return { path, title, h1: `Property auctions in ${pl.name}`, crumb: `<a href="/auctions">Auctions</a><span>/</span>${pl.name}`,
    lede: pl.lede, desc: pl.desc,
    meta: ["<b>Auctions:</b> launching soon", "<b>Fee:</b> 1.5% + VAT, min £2,000 + VAT", "Updated " + AAP_DAY_TEXT],
    top: AAP_CSS + AAP_TOP,
    body: secs.map(([id, h, b]) => `<h2 id="${id}">${h}</h2>\n${b}`).join("\n"),
    toc: secs.map(([id, h]) => [id, h]),
    side: [AAP_SIDE_APP, AAP_SIDE_FEES],
    cta: [`Selling in ${pl.name}?`, "Start with a free auction appraisal and an honest recommendation.", "Book a free auction appraisal", "/auctions/appraisal"],
    ld };
}
const AAP_PAGES = AAP_PLACES.map(aapPage);
BJ_PAGES.push(...AAP_PAGES);

// ---- Links to the new pages from existing pages (each swap only runs when the old text is found the expected number of times) ----
const AAP_ALL = Object.keys(AAP_NAMES).sort((a, b) => (AAP_NAMES[a] < AAP_NAMES[b] ? -1 : 1));
const AAP_CHIP = 'style="border:1.5px solid #12213F;border-radius:999px;padding:9px 16px;font-weight:700;font-size:14px;line-height:1.3;color:#12213F;text-decoration:none;background:#fff"';
const AAP_CHIPS = '<div style="display:flex;flex-wrap:wrap;gap:10px;margin:14px 0 10px">' + AAP_ALL.map((s) => `<a href="${aapHref(s)}" ${AAP_CHIP}>${AAP_NAMES[s]}</a>`).join("") + "</div>";
const AAP_PCHIP = 'style="border:1.5px solid #12213F;border-radius:999px;padding:9px 16px"';
const AAP_A3 = '<h2 id="a3">Get ready before the first auction</h2>';
const AAP_AREAS_AT = '<p style="margin-top:18px">Not sure if we cover your street?';
const AAP_STOKE_GUIDE = '<a href="/estate-agents-stoke-on-trent">Stoke-on-Trent estate agents page</a> has local prices, the areas and postcodes we cover, and a free valuation.</p>';
const AAP_ISAUC = 'Read <a href="/guides/is-auction-right-for-my-property">is auction right for my property?</a></p>';
const AAP_SWAPS = {
  "/auctions": [[AAP_A3, '<h2 id="a-near">Property auctions near you</h2>\n<p>Local pages with house prices, the kind of property we expect to sell at auction there, and what our fee comes to.</p>\n' + AAP_CHIPS + "\n" + AAP_A3, 1, null]],
  "/areas": [[AAP_AREAS_AT, '<h2 id="aap-areas" style="margin:44px 0 6px">Property auctions by area</h2>\n<p>Our online auctions are launching soon. Each local page has house prices, the property that suits auction there and what our fee comes to.</p>\n' + AAP_CHIPS + "\n" + AAP_AREAS_AT, 1, null]],
  "/estate-agents-stoke-on-trent": [['<a href="/guides/property-auctions-stoke-on-trent">Property auctions in Stoke-on-Trent</a>.</p>',
    'Read <a href="/property-auction-stoke-on-trent">selling at auction in Stoke-on-Trent</a>, or our guide to <a href="/guides/property-auctions-stoke-on-trent">property auctions in Stoke-on-Trent</a>.</p>', 1, null]],
  "/guides/property-auctions-stoke-on-trent": [[AAP_STOKE_GUIDE, AAP_STOKE_GUIDE + '\n<p class="ae-area-link" style="margin:0 0 24px"><b>Selling at auction?</b> Our page on <a href="/property-auction-stoke-on-trent">property auctions in Stoke-on-Trent</a> covers the areas, local prices and how to book a free auction appraisal.</p>', 1, null]],
  "/probate-property-auction": [["birmingham", "Birmingham"], ["coventry", "Coventry"], ["wolverhampton", "Wolverhampton"], ["walsall", "Walsall"], ["stoke-on-trent", "Stoke-on-Trent"]]
    .map(([s, n]) => [`<a href="/estate-agents-${s}" ${AAP_PCHIP}>${n}</a>`, `<a href="/property-auction-${s}" ${AAP_PCHIP}>${n}</a>`, 1, 1])
    .concat([[`<a href="/estate-agents-staffordshire" ${AAP_PCHIP}>Staffordshire</a>`, `<a href="/property-auction-staffordshire" ${AAP_PCHIP}>Staffordshire</a><a href="/property-auction-warwickshire" ${AAP_PCHIP}>Warwickshire</a>`, 1, 1]]),
  "/property-auction-solihull": [
    [`<a href="/estate-agents-birmingham" ${AAP_PCHIP}>Property auction Birmingham</a>`, `<a href="/property-auction-birmingham" ${AAP_PCHIP}>Property auction Birmingham</a>`, 1, 1],
    [`<a href="/estate-agents-coventry" ${AAP_PCHIP}>Property auction Coventry</a>`, `<a href="/property-auction-coventry" ${AAP_PCHIP}>Property auction Coventry</a>`, 1, 1],
    [`<a href="/estate-agents-birmingham" ${AAP_PCHIP}>Sutton Coldfield</a>`, `<a href="/property-auction-sutton-coldfield" ${AAP_PCHIP}>Sutton Coldfield</a>`, 1, 1]],
};
for (const [s, n] of [["birmingham", "Birmingham"], ["coventry", "Coventry"], ["staffordshire", "Staffordshire"], ["walsall", "Walsall"], ["warwickshire", "Warwickshire"], ["wolverhampton", "Wolverhampton"]])
  AAP_SWAPS["/estate-agents-" + s] = [[AAP_ISAUC, `Read <a href="/property-auction-${s}">selling at auction in ${n}</a>, or <a href="/guides/is-auction-right-for-my-property">is auction right for my property?</a></p>`, 1, null]];
function aapEsc(s) { return JSON.stringify(s).slice(1, -1).split("</").join("<\\u002F"); }
function aapCount(h, a) { return h.split(a).length - 1; }
function aapSwap(h, a, b, n, t) {
  if (n != null && !h.includes(b) && aapCount(h, a) === n) h = h.split(a).join(b);
  if (t != null) { const ea = aapEsc(a), eb = aapEsc(b); if (!h.includes(eb) && aapCount(h, ea) === t) h = h.split(ea).join(eb); }
  return h;
}
function aapLinks(h, path) {
  try {
    const list = AAP_SWAPS[String(path).replace(/\.html$/, "").replace(/(.)\/$/, "$1")];
    if (list) for (const [a, b, n, t] of list) h = aapSwap(h, a, b, n, t);
  } catch (e) {}
  return h;
}
function aapSitemap(xml) {
  if (xml.includes("/property-auction-stoke-on-trent</loc>") || !xml.includes("</urlset>")) return xml;
  const add = AAP_PLACES.map((p) => `<url><loc>${AAP_ORIGIN}${aapHref(p.slug)}</loc><lastmod>${AAP_DAY}</lastmod></url>`).join("\n");
  return xml.replace("</urlset>", () => add + "\n</urlset>");
}
// ---------- end of auction area pages ----------
