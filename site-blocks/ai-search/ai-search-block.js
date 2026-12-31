// ==== AI search v2 (26 Dec 2026): fresher /llms.txt and question-and-answer data for AI assistants and search ====
// AS2_ prefix. Wraps the handler above. /llms.txt: replaces the opening summary (business facts, services, fees) and
// adds service and Birmingham neighbourhood links; the town lists from the earlier block are kept. HTML: adds one
// FAQPage + Service JSON-LD to /fees, /auctions, /commercial and /about, worded from facts already shown on those pages.
// 26 Dec 19:00: also lists every guide and neighbourhood page. Nothing visible changes. To undo: set AS2_ON = false.
const AS2_ON = true;
const AS2_B = "https://assuredestates.co.uk";
const AS2_HEAD = `# Assured Estates

> Independent estate agents and online property auctioneers for Staffordshire and the Midlands, including Stoke-on-Trent, Birmingham, the Black Country, Wolverhampton, Coventry, Solihull, Warwickshire, Worcestershire and Shropshire. We sell homes, commercial property, land and farms. Every fee is published, including VAT, before you sign.

Assured Estates is the trading name of Assured Estates Group Limited, company number 17612381, registered in England. It is owned and run by its founders: landlords and developers with over 50 years of experience between them in buying, selling, building and financing property. Phone and WhatsApp 0121 815 0208, email enquiries@assuredestates.co.uk. Open 8:00 to 18:00, Monday to Saturday.

## What we do

- Estate agency: selling houses and flats on the open market, with a free written valuation within 72 hours of our visit, at the home or by video call.
- Commercial property sales: shops, offices, industrial, mixed use, hotels and restaurants, and land.
- Land, development sites, farms and smallholdings; new homes sold off-plan for developers.
- Online property auctions (timed, traditional and conditional). Our first auction is around mid 2027.
- Probate valuations and probate property sales, repossessed property sales, and property consultancy.
- Lettings: launching soon (register your interest at ${AS2_B}/lettings). Today we sell; we do not yet let or manage property.
- Free house price reports for every town, postcode district and many streets, from HM Land Registry data.

## Fees (as published on ${AS2_B}/fees, all including VAT)

- Selling a home: 1.2% of the sale price, paid on completion. No sale, no fee, nothing upfront. Example: £3,000 on a £250,000 sale.
- Agreement for homes: 12 weeks' sole agency, then two weeks' notice. Withdrawal fee of £360 if the home is taken off the market during the 12 weeks.
- Selling commercial property: 2.4% of the sale price, minimum £6,000, paid on completion. 26 weeks' sole agency, then four weeks' notice.
- Buyers on the open market pay us no fee, only £60 per purchase for ID checks.
- Auction sellers: £350 entry fee (none if the home is already on the market with our estate agency), then 1.5% of the sale price (minimum £2,100) at a traditional auction, or no commission at a conditional auction. Auction buyers pay a £2,400 buyer fee at a traditional auction, or a 3.6% reservation fee (minimum £6,000) at a conditional one, plus a £235 admin fee.
- Online marketing uses the major property portals, including Rightmove, Zoopla, PrimeLocation, OnTheMarket and Home.co.uk; commercial property also goes on commercial portals including CoStar and NovaLoca.
`;
const AS2_MORE = `
## Services

- [All our services](${AS2_B}/services)
- [Sell your commercial property](${AS2_B}/commercial)
- [Farms, land and smallholdings](${AS2_B}/farms-and-land)
- [Probate valuation](${AS2_B}/probate-valuation) and [probate property at auction](${AS2_B}/probate-property-auction)
- [Book a valuation](${AS2_B}/book-a-valuation), at your home or by video call
- [Lettings, launching soon](${AS2_B}/lettings)
- [How we write our guides](${AS2_B}/how-we-write-our-guides) and [site map](${AS2_B}/site-map)

## Selling and buying guides

- [Down valuation: what to do next](${AS2_B}/news/mortgage-down-valuation-what-to-do)
- [Best and final offers explained](${AS2_B}/news/best-and-final-offers-explained)
- [Selling to a cash buyer: what to check](${AS2_B}/news/selling-to-a-cash-buyer)
- [Do I need an EPC to sell my house?](${AS2_B}/news/epc-when-selling-a-house)
- [Part exchange on a house explained](${AS2_B}/news/part-exchange-explained)
- [Offers over, OIRO and guide price explained](${AS2_B}/news/offers-over-oiro-and-guide-price-explained)
- [Selling a house with spray foam insulation](${AS2_B}/news/selling-a-house-with-spray-foam-insulation)
- [Selling a non-standard construction house](${AS2_B}/news/selling-a-non-standard-construction-house)
- [Selling an unregistered property](${AS2_B}/news/selling-an-unregistered-property)
- [Property boundaries when selling a house](${AS2_B}/news/property-boundaries-when-selling)
- [Restrictive covenants when selling a house](${AS2_B}/news/restrictive-covenants-when-selling-a-house)
- [Indemnity insurance when selling a house](${AS2_B}/news/indemnity-insurance-when-selling-a-house)
- [Property information form (TA6) explained](${AS2_B}/news/property-information-form-ta6-explained)
- [Flying freehold explained](${AS2_B}/news/flying-freehold-explained)
- [Rights of way and easements when selling](${AS2_B}/news/rights-of-way-and-easements-when-selling)
- [Selling a house on an unadopted road](${AS2_B}/news/selling-a-house-on-an-unadopted-road)
- [Selling a flat with a short lease](${AS2_B}/news/selling-a-flat-with-a-short-lease)
- [Leasehold management pack when selling a flat](${AS2_B}/news/leasehold-management-pack-when-selling-a-flat)
- [How to choose a conveyancing solicitor](${AS2_B}/news/how-to-choose-a-conveyancing-solicitor)
- [Moving house checklist: offer to moving day](${AS2_B}/news/moving-house-checklist)
- [Buyer wants a price reduction after survey](${AS2_B}/news/buyer-wants-price-reduction-after-survey)
- [Selling a house with power of attorney](${AS2_B}/news/selling-a-house-with-power-of-attorney)
- [Joint tenants or tenants in common?](${AS2_B}/news/joint-tenants-or-tenants-in-common)
- [Mortgage agreement in principle explained](${AS2_B}/news/mortgage-agreement-in-principle-explained)
- [FENSA certificates when selling a house](${AS2_B}/news/fensa-certificates-when-selling-a-house)
- [Gas and electrical certificates when selling a house](${AS2_B}/news/gas-and-electrical-certificates-when-selling-a-house)
- [Selling a house in a conservation area](${AS2_B}/news/selling-a-house-in-a-conservation-area)
- [Vacant possession explained](${AS2_B}/news/vacant-possession-explained)
- [Property searches explained](${AS2_B}/news/property-searches-explained)
- [Selling a house with an extension without planning permission](${AS2_B}/news/selling-a-house-with-an-extension-without-planning-permission)
- [Gifted deposits explained](${AS2_B}/news/gifted-deposits-explained)
- [Ground rent and service charges when selling a flat](${AS2_B}/news/ground-rent-and-service-charges-when-selling-a-flat)
- [Using a Lifetime ISA to buy your first home](${AS2_B}/news/lifetime-isa-buying-your-first-home)
- [Title register and title plan explained](${AS2_B}/news/title-register-and-title-plan-explained)
- [Chancel repair liability explained](${AS2_B}/news/chancel-repair-liability-explained)
- [Completion day: what happens and when you get the keys](${AS2_B}/news/completion-day-what-happens)
- [Buildings insurance between exchange and completion](${AS2_B}/news/buildings-insurance-between-exchange-and-completion)
- [Selling a house with a wood-burning stove](${AS2_B}/news/selling-a-house-with-a-wood-burning-stove)
- [Selling a house with a lodger](${AS2_B}/news/selling-a-house-with-a-lodger)
- [Selling a bungalow: tips and what buyers want](${AS2_B}/news/selling-a-bungalow)
- [Selling a house with an annexe](${AS2_B}/news/selling-a-house-with-an-annexe)
- [Selling a house in winter: tips that work](${AS2_B}/news/selling-a-house-in-winter)
- [Open house viewings explained](${AS2_B}/news/open-house-viewings-explained)
- [Selling a new-build home: what to know](${AS2_B}/news/selling-a-new-build-home)
- [Selling a house with a loft conversion](${AS2_B}/news/selling-a-house-with-a-loft-conversion)
- [Selling a house with asbestos](${AS2_B}/news/selling-a-house-with-asbestos)
- [Selling a house with an EV charger](${AS2_B}/news/selling-a-house-with-an-ev-charger)
- [Selling a house with damp](${AS2_B}/news/selling-a-house-with-damp)
- [Property chains and chain-free buyers explained](${AS2_B}/news/property-chains-and-chain-free-buyers)
- [Memorandum of sale explained](${AS2_B}/news/memorandum-of-sale-explained)
- [Fixtures and fittings form (TA10) explained](${AS2_B}/news/fixtures-and-fittings-form-explained)
- [Selling a house in a flood risk area](${AS2_B}/news/selling-a-house-in-a-flood-risk-area)
- [Selling a house with a shared driveway](${AS2_B}/news/selling-a-house-with-a-shared-driveway)
- [Tree preservation orders when buying or selling](${AS2_B}/news/tree-preservation-orders-when-buying-or-selling)
- [Council tax bands when buying a home](${AS2_B}/news/council-tax-bands-when-buying-a-home)
- [Gazumping and gazundering explained](${AS2_B}/news/gazumping-and-gazundering-explained)
- [What does sold STC mean?](${AS2_B}/news/what-does-sold-stc-mean)
- [Selling a house with Japanese knotweed](${AS2_B}/news/selling-a-house-with-japanese-knotweed)
- [Selling a house with solar panels](${AS2_B}/news/selling-a-house-with-solar-panels)
- [Selling a house without building regs approval](${AS2_B}/news/selling-a-house-without-building-regulations)
- [Selling a house with a septic tank](${AS2_B}/news/selling-a-house-with-a-septic-tank)
- [Material information in property listings](${AS2_B}/news/material-information-property-listings)
- [Selling a listed building: what to know](${AS2_B}/news/selling-a-listed-building)
- [How to sell and buy a house at the same time](${AS2_B}/news/sell-and-buy-a-house-at-the-same-time)
- [Selling a house with a mortgage: how it works](${AS2_B}/news/selling-a-house-with-a-mortgage)
- [Selling a house to pay for care home fees](${AS2_B}/news/selling-a-house-to-pay-for-care)
- [How long does it take to sell a house?](${AS2_B}/news/how-long-does-it-take-to-sell-a-house)
- [What adds value to a house before you sell?](${AS2_B}/news/what-adds-value-to-a-house)
- [Selling or buying a shared ownership home](${AS2_B}/news/shared-ownership-selling-and-buying)
- [Selling a house to a family member: what to know](${AS2_B}/news/selling-a-house-to-a-family-member)
- [Downsizing your home: pros, cons and costs](${AS2_B}/news/downsizing-your-home)
- [Buying before selling: stamp duty refund rules](${AS2_B}/news/buying-before-selling-stamp-duty-refund)
- [How to make an offer on a house in England](${AS2_B}/news/how-to-make-an-offer-on-a-house)
- [Proof of funds and documents to buy a house](${AS2_B}/news/proof-of-funds-documents-to-buy-a-house)
- [Right to Buy: buying and selling an ex-council home](${AS2_B}/news/right-to-buy-and-selling-an-ex-council-home)
- [Cheapest places to buy a house in the Midlands](${AS2_B}/news/cheapest-places-to-buy-a-house-midlands)
- [Buying a house together unmarried: what to know](${AS2_B}/news/buying-a-house-together-unmarried)
- [Selling part of your garden as a building plot](${AS2_B}/news/selling-part-of-your-garden-building-plot)
- [Leasehold reform: what has changed so far](${AS2_B}/news/leasehold-reform-what-has-changed)
- [Selling a terraced house in Stoke-on-Trent](${AS2_B}/news/selling-a-terraced-house-stoke-on-trent)
- [How to choose an estate agent in Birmingham](${AS2_B}/news/choosing-an-estate-agent-birmingham)
- [Sole agency vs sole selling rights explained](${AS2_B}/news/sole-agency-explained)
- [Video valuation in Birmingham: how it works](${AS2_B}/news/video-valuation-birmingham)
- [Repossessed property sales explained](${AS2_B}/news/repossessed-property-sales-explained)
- [House valuations explained: which one do you need?](${AS2_B}/news/house-valuations-explained)
- [Selling a farm or smallholding: a practical guide](${AS2_B}/news/selling-a-farm-or-smallholding)
- [How to sell a commercial property](${AS2_B}/news/how-to-sell-a-commercial-property)
- [Buying off-plan: checks before you reserve](${AS2_B}/news/buying-off-plan-checks)
- [Development appraisals explained](${AS2_B}/news/development-appraisal-explained)
- [Midlands house prices: 2026 review and our 2027 outlook](${AS2_B}/news/midlands-property-market-2026-review-2027-outlook)
- [Selling a flat in Birmingham: leases and cladding](${AS2_B}/news/sell-flat-birmingham)
- [Online house valuations: 49,442 sales tested](${AS2_B}/news/how-accurate-are-online-house-valuations)
- [Wolverhampton house valuation: what's it worth?](${AS2_B}/news/house-valuation-wolverhampton)
- [Sell your house fast in Stoke-on-Trent](${AS2_B}/news/sell-house-fast-stoke-on-trent)

## House prices by neighbourhood

- [Warwick and Leamington Spa house prices by area](${AS2_B}/news/warwick-and-leamington-house-prices-by-area)
- [Birmingham house prices by area](${AS2_B}/news/birmingham-house-prices-by-area)
- [Kidderminster, Bromsgrove and Redditch house prices by area](${AS2_B}/news/kidderminster-bromsgrove-and-redditch-house-prices-by-area)
- [Burton and Cannock house prices by area](${AS2_B}/news/burton-and-cannock-house-prices-by-area)
- [Shrewsbury and Telford house prices by area](${AS2_B}/news/shrewsbury-and-telford-house-prices-by-area)
- [Worcester house prices by area](${AS2_B}/news/worcester-house-prices-by-area)
- [Coventry house prices by area](${AS2_B}/news/coventry-house-prices-by-area)
- [Solihull house prices by area](${AS2_B}/news/solihull-house-prices-by-area)
- [Nuneaton and Rugby house prices by area](${AS2_B}/news/nuneaton-and-rugby-house-prices-by-area)
- [Wolverhampton house prices by area](${AS2_B}/news/wolverhampton-house-prices-by-area)
- [Dudley and Sandwell house prices by area](${AS2_B}/news/dudley-and-sandwell-house-prices-by-area)
- [Walsall house prices by area](${AS2_B}/news/walsall-house-prices-by-area)
- [Lichfield and Tamworth house prices by area](${AS2_B}/news/lichfield-and-tamworth-house-prices-by-area)
- [Newcastle-under-Lyme house prices by area](${AS2_B}/news/newcastle-under-lyme-house-prices-by-area)
- [Stafford house prices by area](${AS2_B}/news/stafford-house-prices-by-area)
- [Stoke-on-Trent house prices by area](${AS2_B}/news/stoke-on-trent-house-prices-by-area)

## Estate agents by neighbourhood

- Birmingham: [Sheldon](${AS2_B}/estate-agents-sheldon), [Stechford and Glebe Farm](${AS2_B}/estate-agents-stechford), [Kings Heath](${AS2_B}/estate-agents-kings-heath), [Bournville](${AS2_B}/estate-agents-bournville), [Edgbaston](${AS2_B}/estate-agents-edgbaston), [Harborne](${AS2_B}/estate-agents-harborne), [Moseley](${AS2_B}/estate-agents-moseley), [Erdington](${AS2_B}/estate-agents-erdington), [Great Barr](${AS2_B}/estate-agents-great-barr), [Castle Bromwich](${AS2_B}/estate-agents-castle-bromwich), [Selly Oak](${AS2_B}/estate-agents-selly-oak), [Hall Green](${AS2_B}/estate-agents-hall-green), [Acocks Green](${AS2_B}/estate-agents-acocks-green), [Kings Norton](${AS2_B}/estate-agents-kings-norton), [Northfield and Longbridge](${AS2_B}/estate-agents-northfield), [Quinton and Bartley Green](${AS2_B}/estate-agents-quinton), [Kingstanding and Perry Common](${AS2_B}/estate-agents-kingstanding), [Shard End and Buckland End](${AS2_B}/estate-agents-shard-end), [Perry Barr and Perry Beeches](${AS2_B}/estate-agents-perry-barr), [Handsworth Wood and Birchfield](${AS2_B}/estate-agents-handsworth-wood), [Sparkhill and Tyseley](${AS2_B}/estate-agents-sparkhill), [Ladywood and Edgbaston north](${AS2_B}/estate-agents-ladywood), [Rubery, Rednal and Frankley](${AS2_B}/estate-agents-rubery)
- Bromsgrove: [Catshill and north Bromsgrove](${AS2_B}/estate-agents-catshill), [Wythall, Hollywood and Drakes Cross](${AS2_B}/estate-agents-wythall)
- Burton upon Trent: [Stapenhill and Winshill](${AS2_B}/estate-agents-stapenhill), [Horninglow, Shobnall and Branston](${AS2_B}/estate-agents-horninglow), [Stretton, Tutbury and Barton under Needwood](${AS2_B}/estate-agents-stretton)
- Cannock: [Rugeley](${AS2_B}/estate-agents-rugeley), [Hednesford and Heath Hayes](${AS2_B}/estate-agents-hednesford), [Great Wyrley and Cheslyn Hay](${AS2_B}/estate-agents-great-wyrley), [Norton Canes](${AS2_B}/estate-agents-norton-canes), [Chadsmoor](${AS2_B}/estate-agents-chadsmoor)
- Coventry: [Earlsdon and Allesley](${AS2_B}/estate-agents-earlsdon), [Wyken and Walsgrave](${AS2_B}/estate-agents-wyken), [Cheylesmore and Binley](${AS2_B}/estate-agents-cheylesmore), [Tile Hill and Canley](${AS2_B}/estate-agents-tile-hill), [Foleshill and Radford](${AS2_B}/estate-agents-foleshill), [Keresley, Meriden and Balsall Common](${AS2_B}/estate-agents-keresley)
- Dudley: [Stourbridge](${AS2_B}/estate-agents-stourbridge), [Halesowen](${AS2_B}/estate-agents-halesowen), [Sedgley and Gornal](${AS2_B}/estate-agents-sedgley), [Brierley Hill](${AS2_B}/estate-agents-brierley-hill), [Kingswinford](${AS2_B}/estate-agents-kingswinford), [Netherton and Dudley Wood](${AS2_B}/estate-agents-netherton)
- Kidderminster: [Offmore, Comberton and Spennells](${AS2_B}/estate-agents-offmore), [Franche, Habberley and Foley Park](${AS2_B}/estate-agents-franche)
- Leamington Spa: [Lillington and north Leamington](${AS2_B}/estate-agents-lillington), [Whitnash and south Leamington](${AS2_B}/estate-agents-whitnash), [Wellesbourne, Kineton and Barford](${AS2_B}/estate-agents-wellesbourne)
- Lichfield: [Burntwood and Chasetown](${AS2_B}/estate-agents-burntwood), [Lichfield city, Leomansley and Fradley](${AS2_B}/estate-agents-fradley), [Boley Park, Whittington and Shenstone](${AS2_B}/estate-agents-boley-park)
- Newcastle under Lyme: [Wolstanton](${AS2_B}/estate-agents-wolstanton), [Westlands and Thistleberry](${AS2_B}/estate-agents-westlands), [Clayton](${AS2_B}/estate-agents-clayton), [Silverdale and Knutton](${AS2_B}/estate-agents-silverdale), [Chesterton](${AS2_B}/estate-agents-chesterton), [Kidsgrove and Talke](${AS2_B}/estate-agents-kidsgrove), [Madeley and Betley](${AS2_B}/estate-agents-madeley-and-betley), [Seabridge and Westbury Park](${AS2_B}/estate-agents-seabridge), [Cross Heath](${AS2_B}/estate-agents-cross-heath), [Audley and Bignall End](${AS2_B}/estate-agents-audley), [Keele and Baldwins Gate](${AS2_B}/estate-agents-baldwins-gate), [Newcastle town centre](${AS2_B}/estate-agents-newcastle-town-centre)
- Nuneaton: [Bedworth](${AS2_B}/estate-agents-bedworth), [Stockingford and Camp Hill](${AS2_B}/estate-agents-stockingford), [Whitestone and St Nicolas Park](${AS2_B}/estate-agents-whitestone)
- Redditch: [Webheath and Redditch west](${AS2_B}/estate-agents-webheath)
- Rugby: [Hillmorton, Newbold and Brownsover](${AS2_B}/estate-agents-hillmorton), [Bilton and Cawston](${AS2_B}/estate-agents-bilton)
- Shrewsbury: [Monkmoor and Abbey Foregate](${AS2_B}/estate-agents-monkmoor), [Meole Brace and Bayston Hill](${AS2_B}/estate-agents-meole-brace), [Castlefields, Harlescott and Shrewsbury town centre](${AS2_B}/estate-agents-castlefields)
- Shropshire: [Shrewsbury](${AS2_B}/estate-agents-shrewsbury), [Telford](${AS2_B}/estate-agents-telford), [Oswestry](${AS2_B}/estate-agents-oswestry), [Bridgnorth](${AS2_B}/estate-agents-bridgnorth), [Ludlow](${AS2_B}/estate-agents-ludlow), [Market Drayton](${AS2_B}/estate-agents-market-drayton), [Whitchurch](${AS2_B}/estate-agents-whitchurch), [Shifnal](${AS2_B}/estate-agents-shifnal), [Broseley](${AS2_B}/estate-agents-broseley), [Ironbridge and Coalbrookdale](${AS2_B}/estate-agents-ironbridge), [Much Wenlock](${AS2_B}/estate-agents-much-wenlock)
- Solihull: [Shirley](${AS2_B}/estate-agents-shirley), [Knowle and Dorridge](${AS2_B}/estate-agents-knowle-and-dorridge), [Olton](${AS2_B}/estate-agents-olton), [Chelmsley Wood and Marston Green](${AS2_B}/estate-agents-chelmsley-wood), [Hockley Heath, Earlswood and Lapworth](${AS2_B}/estate-agents-hockley-heath)
- Stafford: [Eccleshall](${AS2_B}/estate-agents-eccleshall), [Stone](${AS2_B}/estate-agents-stone), [Barlaston and Tittensor](${AS2_B}/estate-agents-barlaston), [Baswich and Weeping Cross](${AS2_B}/estate-agents-baswich), [Rising Brook and Highfields](${AS2_B}/estate-agents-rising-brook), [Rickerscote and Silkmore](${AS2_B}/estate-agents-rickerscote), [Holmcroft, Parkside and Stafford town](${AS2_B}/estate-agents-holmcroft), [Great Haywood, Hixon and the Stafford villages](${AS2_B}/estate-agents-great-haywood), [Walton and Yarnfield](${AS2_B}/estate-agents-walton-stone), [Penkridge](${AS2_B}/estate-agents-penkridge), [Gnosall and Woodseaves](${AS2_B}/estate-agents-gnosall)
- Staffordshire: [Biddulph](${AS2_B}/estate-agents-biddulph), [Leek](${AS2_B}/estate-agents-leek), [Cheadle](${AS2_B}/estate-agents-cheadle), [Uttoxeter](${AS2_B}/estate-agents-uttoxeter), [Endon and Stockton Brook](${AS2_B}/estate-agents-endon), [Werrington and Wetley Rocks](${AS2_B}/estate-agents-werrington), [Blythe Bridge and Forsbrook](${AS2_B}/estate-agents-blythe-bridge), [Tean and Checkley](${AS2_B}/estate-agents-tean), [Kingsley and Oakamoor](${AS2_B}/estate-agents-kingsley), [Knypersley and Biddulph Moor](${AS2_B}/estate-agents-knypersley), [Cheddleton and Leekbrook](${AS2_B}/estate-agents-cheddleton), [Brewood and Wheaton Aston](${AS2_B}/estate-agents-brewood)
- Stoke On Trent: [Hanley](${AS2_B}/estate-agents-hanley), [Burslem](${AS2_B}/estate-agents-burslem), [Tunstall](${AS2_B}/estate-agents-tunstall), [Longton](${AS2_B}/estate-agents-longton), [Fenton](${AS2_B}/estate-agents-fenton), [Trentham](${AS2_B}/estate-agents-trentham), [Penkhull and Hartshill](${AS2_B}/estate-agents-penkhull-and-hartshill), [Blurton](${AS2_B}/estate-agents-blurton), [Meir](${AS2_B}/estate-agents-meir), [Weston Coyney](${AS2_B}/estate-agents-weston-coyney), [Bucknall and Abbey Hulton](${AS2_B}/estate-agents-bucknall), [Norton and Ball Green](${AS2_B}/estate-agents-norton), [Chell](${AS2_B}/estate-agents-chell), [Milton and Baddeley Green](${AS2_B}/estate-agents-milton), [Bentilee](${AS2_B}/estate-agents-bentilee), [Stoke-upon-Trent](${AS2_B}/estate-agents-stoke-upon-trent), [Shelton and Etruria](${AS2_B}/estate-agents-shelton), [Cobridge](${AS2_B}/estate-agents-cobridge), [Birches Head and Sneyd Green](${AS2_B}/estate-agents-birches-head)
- Sutton Coldfield: [Four Oaks](${AS2_B}/estate-agents-four-oaks), [Walmley](${AS2_B}/estate-agents-walmley), [Boldmere](${AS2_B}/estate-agents-boldmere), [Wylde Green and Maney](${AS2_B}/estate-agents-wylde-green)
- Tamworth: [Wilnecote and Amington](${AS2_B}/estate-agents-wilnecote), [Leyfields, Gillway and Hopwas](${AS2_B}/estate-agents-leyfields), [Fazeley, Polesworth and Dordon](${AS2_B}/estate-agents-fazeley)
- Telford: [Wellington and Hadley](${AS2_B}/estate-agents-wellington), [Donnington, St Georges and Priorslee](${AS2_B}/estate-agents-donnington), [Dawley and Lawley](${AS2_B}/estate-agents-dawley), [Madeley and Sutton Hill](${AS2_B}/estate-agents-madeley), [Telford Centre, Hollinswood and Stirchley](${AS2_B}/estate-agents-hollinswood), [Newport, Shropshire](${AS2_B}/estate-agents-newport)
- Walsall: [Aldridge](${AS2_B}/estate-agents-aldridge), [Bloxwich and Pelsall](${AS2_B}/estate-agents-bloxwich), [Brownhills](${AS2_B}/estate-agents-brownhills), [Willenhall](${AS2_B}/estate-agents-willenhall), [Darlaston and Wednesbury](${AS2_B}/estate-agents-darlaston), [Rushall and Shelfield](${AS2_B}/estate-agents-rushall), [Pelsall](${AS2_B}/estate-agents-pelsall), [Park Hall](${AS2_B}/estate-agents-park-hall)
- Warwickshire: [Warwick](${AS2_B}/estate-agents-warwick), [Stratford-upon-Avon](${AS2_B}/estate-agents-stratford-upon-avon), [Kenilworth](${AS2_B}/estate-agents-kenilworth)
- West Bromwich: [Oldbury and Tividale](${AS2_B}/estate-agents-oldbury), [Smethwick and Bearwood](${AS2_B}/estate-agents-smethwick), [Tipton](${AS2_B}/estate-agents-tipton), [Cradley Heath](${AS2_B}/estate-agents-cradley-heath), [Rowley Regis and Blackheath](${AS2_B}/estate-agents-rowley-regis)
- Wolverhampton: [Wednesfield](${AS2_B}/estate-agents-wednesfield), [Tettenhall](${AS2_B}/estate-agents-tettenhall), [Penn](${AS2_B}/estate-agents-penn), [Bilston and Coseley](${AS2_B}/estate-agents-bilston), [Wombourne](${AS2_B}/estate-agents-wombourne), [Codsall and Bilbrook](${AS2_B}/estate-agents-codsall), [Bushbury, Fordhouses and Oxley](${AS2_B}/estate-agents-fordhouses), [Finchfield, Castlecroft and Merridale](${AS2_B}/estate-agents-finchfield)
- Worcester: [St Johns and Lower Wick](${AS2_B}/estate-agents-st-johns), [Warndon and Tolladine](${AS2_B}/estate-agents-warndon), [Battenhall, St Peters and Kempsey](${AS2_B}/estate-agents-st-peters)
- Worcestershire: [Worcester](${AS2_B}/estate-agents-worcester), [Kidderminster](${AS2_B}/estate-agents-kidderminster), [Redditch](${AS2_B}/estate-agents-redditch), [Bromsgrove](${AS2_B}/estate-agents-bromsgrove), [Malvern](${AS2_B}/estate-agents-malvern), [Evesham](${AS2_B}/estate-agents-evesham), [Droitwich Spa](${AS2_B}/estate-agents-droitwich-spa)
`;
function as2Llms(t) {
  const at = t.indexOf("## Main pages");
  if (at < 0 || t.includes("## What we do")) return t;
  let out = AS2_HEAD + "\n" + t.slice(at);
  const sm = out.indexOf("## Sitemaps");
  out = sm > 0 ? out.slice(0, sm) + AS2_MORE.trimStart() + "\n" + out.slice(sm) : out + AS2_MORE;
  return out;
}
const AS2_ORG = { "@id": AS2_B + "/#org" };
const AS2_FAQ = {
  "/fees": [
    ["How much does Assured Estates charge to sell a house?", "1.2% of the sale price, including VAT, paid on completion. There is nothing to pay upfront and no fee if the home does not sell. On a £250,000 sale the fee is £3,000."],
    ["How long is the agreement, and is there a withdrawal fee?", "Homes are sold on a 12-week sole agency agreement, then two weeks' notice. If you take the home off the market during the 12 weeks, there is a £360 withdrawal fee."],
    ["What does it cost to sell a commercial property?", "2.4% of the sale price, including VAT, with a minimum fee of £6,000, paid on completion. No sale, no fee."],
    ["What does it cost to sell at auction?", "A £350 entry fee when the property is listed (none if it is already on the market with our estate agency), then 1.5% of the sale price, minimum £2,100, at a traditional auction, or no commission at a conditional auction. All fees include VAT. Our first auction is around mid 2027."],
    ["Do buyers pay Assured Estates a fee?", "Buyers on the open market pay us no fee, only £60 per purchase for the identity checks that anti-money laundering law requires."]
  ],
  "/auctions": [
    ["When is the first Assured Estates auction?", "Our first online auction is planned for around mid 2027. You can register to bid, or ask for a free auction valuation, now."],
    ["What kind of auctions does Assured Estates run?", "Timed online auctions, traditional and conditional, for homes, commercial property, mixed-use buildings and land across Staffordshire and the Midlands."],
    ["What does it cost to sell at auction?", "A £350 entry fee when the property is listed (none if it is already on the market with our estate agency), then 1.5% of the sale price, minimum £2,100, at a traditional auction, or no commission at a conditional auction. All fees include VAT."],
    ["What does an auction buyer pay?", "At a traditional auction the buyer pays a £2,400 buyer fee; at a conditional auction a 3.6% reservation fee, minimum £6,000. Both add a £235 admin fee. All include VAT."],
    ["What sells well at auction?", "Inherited and probate property, homes that need work, rentals sold with tenants in place, property that is hard to mortgage, land and plots, and commercial or mixed-use buildings, or any sale that needs a fixed date."]
  ],
  "/commercial": [
    ["What commercial property does Assured Estates sell?", "Shops, offices, industrial units, mixed-use buildings, hotels and restaurants, and land, across Staffordshire and the Midlands, on the open market or at auction."],
    ["What is the fee for selling commercial property?", "2.4% of the sale price, including VAT, with a minimum of £6,000, paid on completion. Nothing upfront on the open market, and no sale, no fee."],
    ["How long is the commercial agency agreement?", "26 weeks' sole agency, then four weeks' notice."],
    ["How is commercial property marketed?", "Professional photographs are included, and the property goes on commercial property portals including CoStar and NovaLoca. Viewings are accompanied by us or shown by you, with an update every Friday."],
    ["Can I get a commercial appraisal?", "Yes. A free written appraisal for the open market and for auction, within 72 hours, on site or by video call."]
  ],
  "/about": [
    ["Who owns Assured Estates?", "Assured Estates is independent, owned and run by its founders: landlords and developers with over 50 years of experience between them in buying, selling, building and financing property."],
    ["Where does Assured Estates work?", "Staffordshire and the Midlands, including Stoke-on-Trent, Birmingham, the Black Country, Wolverhampton, Coventry, Solihull, Warwickshire, Worcestershire and Shropshire."],
    ["Is Assured Estates a registered company?", "Yes. Assured Estates is the trading name of Assured Estates Group Limited, company number 17612381, registered in England."],
    ["Does Assured Estates do lettings?", "Not yet. Our lettings service is launching soon; today we sell homes, commercial property and land, and run online property auctions."],
    ["How do I contact Assured Estates?", "Call or WhatsApp 0121 815 0208, or email enquiries@assuredestates.co.uk. We are open 8am to 6pm, Monday to Saturday."]
  ]
};
const AS2_SVC = {
  "/fees": [["Estate agency: selling homes", "1.2% of the sale price including VAT, paid on completion"], ["Commercial property sales", "2.4% including VAT, minimum £6,000, paid on completion"], ["Property auctions", "£350 entry fee, then 1.5% (minimum £2,100) at a traditional auction or no commission at a conditional auction, including VAT"]],
  "/auctions": [["Online property auctions", "Timed online auctions, traditional and conditional, first auction around mid 2027"]],
  "/commercial": [["Commercial property sales", "2.4% including VAT, minimum £6,000, paid on completion"]]
};
function as2Ld(path) {
  const qa = AS2_FAQ[path]; if (!qa) return "";
  const g = [{ "@type": "FAQPage", "@id": AS2_B + path + "#faq", url: AS2_B + path, about: AS2_ORG,
    mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }];
  for (const [n, d] of AS2_SVC[path] || []) g.push({ "@type": "Service", name: n, description: d, provider: AS2_ORG, url: AS2_B + path,
    areaServed: ["Staffordshire", "West Midlands", "Warwickshire", "Worcestershire", "Shropshire"].map((x) => ({ "@type": "AdministrativeArea", name: x })) });
  return '<script type="application/ld+json" data-as2>' + JSON.stringify({ "@context": "https://schema.org", "@graph": g }).replace(/</g, "\\u003c") + "</script>";
}
function as2Html(h, path) {
  if (h.includes("data-as2") || !AS2_FAQ[path]) return h;
  if (/"@type"\s*:\s*"FAQPage"/.test(h)) return h; // the page already answers questions in its own data
  const at = h.indexOf("</head>");
  return at > 0 ? h.slice(0, at) + as2Ld(path) + h.slice(at) : h;
}
// 27 Dec: "Local news" link in the header News menus (computer and phone), before "Local property guides".
const AS2_NAV_OLD = '<a href="/news/guides">Local property guides</a>';
function as2Nav(h) {
  if (h.includes('<a href="/news/local">Local news</a>') || !h.includes(AS2_NAV_OLD)) return h;
  return h.split(AS2_NAV_OLD).join('<a href="/news/local">Local news</a>' + AS2_NAV_OLD);
}
const AS2_INNER = {
  async fetch(request, env, ctx) {
    const res = await AS2_INNER_PREV.fetch(request, env, ctx);
    if (!AS2_ON || request.method !== "GET") return res;
    try {
      const path = new URL(request.url).pathname.replace(/\/+$/, "") || "/";
      const ct = res.headers.get("content-type") || "";
      if (res.status !== 200) return res;
      if (path === "/llms.txt" && ct.startsWith("text/plain")) {
        const t = await res.text(), h = new Headers(res.headers); h.delete("content-length");
        return new Response(as2Llms(t), { status: 200, headers: h });
      }
      if (ct.includes("text/html")) {
        const t = await res.text(), h = new Headers(res.headers); h.delete("content-length");
        return new Response(as2Nav(as2Html(t, path)), { status: 200, headers: h });
      }
    } catch (e) {}
    return res;
  }
};
export default AS2_INNER;
// ==== end AI search v2 ====
