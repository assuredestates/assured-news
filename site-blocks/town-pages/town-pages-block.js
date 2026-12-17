// ---------- Town estate agency pages + tidy-ups (17 Dec 2026) ----------
// Thread "Add auction pages for every area". thanby tapped "Do 1 to 4" on 17 Dec 2026 01:12 UK: estate agency pages for
// the 12 towns that got auction pages, the /auctions wording ("England and Wales", "nationwide"), shorter page
// descriptions where Google cuts them off, put live, then ask Google to read the town pages.
// - 12 pages /estate-agents-<town>, built with the batch-one builder (BJ_PAGES + bjBuild on the guide template).
//   Prices: UK House Price Index October 2026 (AAP_HPI, aapPrices from the auction area pages block above).
// - Links: /areas "Towns we cover" chips, town chips on the parent area pages, and each town auction page's
//   "Selling on the open market instead?" link now points to its own town agency page (AAP_PAGES edited below).
// - ATP_SWAPS: /auctions wording. ATP_DESC: shorter meta + og descriptions (<= 155 characters) for 75 pages.
// WIRING: this block sits after the auction area pages block. nxHtml() calls atpLinks(h, path) right after
// aapLinks(h, path); nxSitemap() calls atpSitemap(xml) right after aapSitemap(xml). UNDO: delete this block and those
// two call lines.
const ATP_DAY = "2026-12-17";
const ATP_TEL = '<a href="tel:+441218150208">0121 815 0208</a>';
const ATP_AREAS = { "stoke-on-trent": "Stoke-on-Trent", "birmingham": "Birmingham", "solihull": "Solihull", "coventry": "Coventry",
  "wolverhampton": "Wolverhampton", "walsall": "Walsall", "staffordshire": "Staffordshire", "warwickshire": "Warwickshire" };
const ATP_TOWNS = [
{ slug: "newcastle-under-lyme", name: "Newcastle-under-Lyme", hpi: "newcastle-under-lyme", avg: 200000,
  parent: ["staffordshire", "stoke-on-trent"],
  desc: `Estate agents in Newcastle-under-Lyme, Kidsgrove and Keele. Sell your home for 1% + VAT, no sale no fee, with a free written valuation in one working day.`,
  lede: `We sell homes on the open market across Newcastle-under-Lyme, Kidsgrove and the villages for 1% + VAT, no sale no fee, with a free written valuation within one working day. Sales only, no lettings.`,
  cover: `The whole borough, including Wolstanton, May Bank, Porthill, Westlands, Clayton, Seabridge, Silverdale, Knutton, Chesterton, Bradwell, Kidsgrove, Talke, Audley, Madeley and Keele. We also cover Stoke-on-Trent next door and the rest of Staffordshire.`,
  postcodes: `ST5 (Newcastle, Wolstanton, Clayton, Silverdale, Chesterton and Keele) and ST7 (Kidsgrove, Talke and Audley) and CW3 (Madeley).`,
  living: [
    `Westlands, Clayton and Seabridge on the south side of town are popular with families for their larger 1930s and post-war homes. Wolstanton and May Bank have Victorian and Edwardian terraces close to the shops, while Silverdale, Knutton and Chesterton grew up around the pits. Kidsgrove, Talke and Audley in the north of the borough are more affordable, and Keele and Madeley are close to open country.`,
    `Stoke-on-Trent station, about two miles away, has direct trains to London Euston and Manchester, and Kidsgrove has its own station. The A34 and the A500 run through the borough, with the M6 at junctions 15 and 16.`,
    `Newcastle has a long-standing street market on the High Street, and Brampton Park is home to the Brampton Museum. Keele University has a large wooded campus on the edge of town, and Apedale Community Country Park sits on old mining land near Chesterton.`],
  local: [["Coal mining searches are standard", `The borough sits on the North Staffordshire Coalfield, so most buyers' solicitors order a mining search. It's routine here, not a warning sign.`],
    ["Shared houses near Keele", `A house let to five or more people from more than one household needs a mandatory HMO licence. If you're selling one, have the licence and the tenancy agreements ready.`],
    ["The town centre", `The centre of Newcastle is a conservation area, so buyers may ask for consent for changes to older buildings there.`]],
  near: ["stoke-on-trent", "stafford", "staffordshire"] },

{ slug: "stafford", name: "Stafford", hpi: "stafford", avg: 258000, parent: ["staffordshire"],
  desc: `Estate agents in Stafford and Stone. Sell your home for 1% + VAT with no sale no fee, a free written valuation and one named person from start to finish.`,
  lede: `We sell homes on the open market across Stafford, Stone and the villages around them for 1% + VAT, no sale no fee, with a free written valuation within one working day. Sales only, no lettings.`,
  cover: `Stafford and the whole borough, including Baswich, Weeping Cross, Wildwood, Walton-on-the-Hill, Highfields, Rising Brook, Holmcroft, Doxey, Stone, Eccleshall, Gnosall, Hixon and Great Haywood. We also cover Cannock, Lichfield, Stoke-on-Trent and the rest of Staffordshire.`,
  postcodes: `ST16, ST17 and ST18 (Stafford and nearby villages), ST15 (Stone), ST20 (Gnosall) and ST21 (Eccleshall).`,
  living: [
    `Baswich, Weeping Cross, Wildwood and Walton-on-the-Hill on the south-east side of town are popular with families and sit close to Cannock Chase. Highfields, Rising Brook, Holmcroft and Doxey offer more for the money, and there are period terraces and town houses near the centre. Stone is a busy canal town of its own, and Eccleshall, Gnosall and Great Haywood are sought-after villages.`,
    `Stafford station is on the West Coast Main Line, with direct trains to London Euston, Birmingham and Manchester. The M6 passes the town at junctions 13 and 14.`,
    `The Ancient High House is one of the largest timber-framed town houses in England, and the ruins of Stafford Castle stand on a hill west of town. Victoria Park follows the River Sow through the centre, and the Shugborough estate and Cannock Chase are a short drive away.`],
  local: [["The town centre", `Much of central Stafford is a conservation area, with listed buildings around Greengate Street. Some changes to older buildings there need consent, so keep any approvals with your paperwork.`],
    ["Septic tanks in the villages", `A septic tank that drains straight into a ditch or stream has to be replaced or upgraded under the Environment Agency's rules. Buyers will ask, so find any service records.`],
    ["Paperwork for work done", `Replacement windows, rewiring, boilers and extensions all need certificates. Missing paperwork is one of the most common causes of delay.`]],
  near: ["newcastle-under-lyme", "cannock", "lichfield", "stoke-on-trent", "staffordshire"] },

{ slug: "lichfield", name: "Lichfield", hpi: "lichfield", avg: 334000, parent: ["staffordshire"],
  desc: `Estate agents in Lichfield, Burntwood and the villages. Sell your home for 1% + VAT, no sale no fee and no tie-in, with a free written valuation.`,
  lede: `We sell homes on the open market across Lichfield, Burntwood and the villages for 1% + VAT, no sale no fee, with a free written valuation within one working day. Sales only, no lettings.`,
  cover: `The city and the whole district, including Boley Park, Darwin Park, Curborough, Burntwood, Chasetown, Shenstone, Whittington, Alrewas, Fradley, Armitage and Handsacre. We also cover Tamworth, Sutton Coldfield, Cannock and the rest of Staffordshire.`,
  postcodes: `WS13 and WS14 (Lichfield and nearby villages), WS7 (Burntwood and Chasetown), and parts of B78 and DE13.`,
  living: [
    `Period homes cluster around the cathedral and the pools in the city centre, and Boley Park and Darwin Park are large, popular estates of family homes. Burntwood and Chasetown offer more for the money, and villages such as Shenstone, Whittington and Alrewas have some of the highest prices in Staffordshire.`,
    `Lichfield has two stations: Lichfield City, on the Cross City line to Birmingham New Street, and Lichfield Trent Valley, which also has trains on the West Coast Main Line towards London Euston. The A38 and the M6 Toll pass close to the city.`,
    `Lichfield Cathedral is the only medieval English cathedral with three spires. Stowe Pool, Minster Pool and Beacon Park are close to the centre, and the National Memorial Arboretum at Alrewas and Chasewater Country Park near Burntwood are both within the district.`],
  local: [["Listed buildings and conservation areas", `Central Lichfield has many listed buildings and a large conservation area. Buyers will ask for consent for any changes, so keep the paperwork together.`],
    ["Coal mining searches in Burntwood", `Burntwood and Chasetown sit on the Cannock Chase Coalfield, so a mining search is standard there. It's routine, not a warning sign.`],
    ["HS2", `The HS2 line runs through the district east of the city. A buyer's searches will show how close a property is to it, so it helps to know before you go on the market.`]],
  near: ["tamworth", "cannock", "sutton-coldfield", "burton-upon-trent", "staffordshire"] },

{ slug: "tamworth", name: "Tamworth", hpi: "tamworth", avg: 241000, parent: ["staffordshire"],
  desc: `Estate agents in Tamworth, Wilnecote and Fazeley. Sell your home for 1% + VAT, no sale no fee, with a free written valuation within one working day.`,
  lede: `We sell homes on the open market across Tamworth, Wilnecote, Fazeley and the villages for 1% + VAT, no sale no fee, with a free written valuation within one working day. Sales only, no lettings.`,
  cover: `The whole town, including Amington, Belgrave, Bolehall, Dosthill, Glascote, Hockley, Kettlebrook, Stonydelph, Two Gates, Wilnecote and Fazeley, with Polesworth and Dordon just over the boundary. We also cover Lichfield, Sutton Coldfield, Nuneaton and the rest of Staffordshire.`,
  postcodes: `B77 (Amington, Belgrave, Glascote, Stonydelph and Wilnecote), B78 (Fazeley, Dosthill and Polesworth) and B79 (the town centre, Hopwas and the north of the town).`,
  living: [
    `Much of Tamworth was built in the 1960s and 1970s, when new estates such as Belgrave, Stonydelph and Glascote were laid out for families moving from Birmingham. Amington and Hockley have more recent family homes, and the streets near the town centre and in Kettlebrook have older terraces. Hopwas and the villages around the town are quieter and pricier.`,
    `Tamworth station has two levels, with West Coast Main Line trains towards London on one and Cross Country trains to Birmingham and Derby on the other. The A5 and the M42 run along the south of the town.`,
    `Tamworth Castle stands in the Castle Grounds where the rivers Tame and Anker meet. The town has a real-snow ski slope, Drayton Manor theme park is just to the south, and Kingsbury Water Park is a few minutes away.`],
  local: [["Non-standard construction", `Some homes built from the 1950s to the 1970s used concrete or steel frames instead of brick. Lenders treat some types with caution, so buyers will ask about the construction and any repair certificate.`],
    ["Leasehold maisonettes", `Buyers will want the lease, the ground rent, the service charge and who repairs the building. Ordering the management pack early saves weeks.`],
    ["Paperwork for work done", `Replacement windows, rewiring, boilers and extensions all need certificates. Gather them before you go on the market.`]],
  near: ["lichfield", "sutton-coldfield", "nuneaton", "staffordshire", "warwickshire"] },

{ slug: "burton-upon-trent", name: "Burton upon Trent", hpi: "east-staffordshire", hpiLabel: "East Staffordshire", avg: 232000, parent: ["staffordshire"],
  desc: `Estate agents in Burton upon Trent, Branston and Uttoxeter. Sell your home for 1% + VAT, no sale no fee, with a free written valuation in one working day.`,
  lede: `We sell homes on the open market across Burton upon Trent, Uttoxeter and the villages of East Staffordshire for 1% + VAT, no sale no fee, with a free written valuation within one working day. Sales only, no lettings.`,
  cover: `Burton and the villages around it, including Horninglow, Shobnall, Stapenhill, Winshill, Stretton, Branston, Outwoods, Anslow, Barton-under-Needwood, Tutbury and Rolleston on Dove, plus Uttoxeter. We also cover Lichfield, Tamworth and the rest of Staffordshire.`,
  postcodes: `DE13, DE14 and DE15 (Burton and nearby villages) and ST14 (Uttoxeter).`,
  living: [
    `Victorian terraces fill the streets of Horninglow, Shobnall and the town centre, and Stapenhill and Winshill sit across the River Trent. Stretton and Branston have more modern family homes, including the large new development at Branston Locks, and Barton-under-Needwood, Tutbury and Rolleston on Dove are popular villages.`,
    `Burton station has Cross Country trains to Birmingham and Derby. The A38 runs past the town, and the A50, just to the north, links it to Uttoxeter, Stoke-on-Trent and the M1.`,
    `Burton has been a brewing town for centuries, and the Washlands give it a long stretch of riverside parkland along the Trent. The town sits in the National Forest, Tutbury Castle is close by, and St George's Park, the national football centre, is just outside town.`],
  local: [["Flood risk by the river", `Parts of the town lie beside the River Trent. Buyers' solicitors check flood risk and insurers ask about it, so have any flood history and insurance details ready.`],
    ["Estate charges on newer homes", `Many newer estates pay a yearly charge for roads and open space the council has not adopted. Buyers will ask what it is and who collects it, so have the latest bill to hand.`],
    ["Paperwork for work done", `Many older terraces have had new windows, rewiring or a new boiler. Gather the certificates before you go on the market.`]],
  near: ["lichfield", "tamworth", "stafford", "staffordshire"] },

{ slug: "cannock", name: "Cannock", hpi: "cannock-chase", hpiLabel: "Cannock Chase district", avg: 239000, parent: ["staffordshire", "walsall"],
  desc: `Estate agents in Cannock, Hednesford and Rugeley. Sell your home for 1% + VAT with no sale no fee, a free written valuation and one named person.`,
  lede: `We sell homes on the open market across Cannock, Hednesford, Rugeley and the villages around Cannock Chase for 1% + VAT, no sale no fee, with a free written valuation within one working day. Sales only, no lettings.`,
  cover: `The whole district, including Cannock, Hednesford, Heath Hayes, Chadsmoor, Bridgtown, Pye Green, Norton Canes, Rugeley and Brereton. We also cover Stafford, Lichfield, Walsall, Wolverhampton and the rest of Staffordshire.`,
  postcodes: `WS11 (Cannock, Chadsmoor, Bridgtown and Norton Canes), WS12 (Hednesford and Heath Hayes) and WS15 (Rugeley and Brereton).`,
  living: [
    `Most of the district's towns grew up around collieries, so there are plenty of terraces and semis at sensible prices, alongside newer estates in Hednesford, Heath Hayes and Norton Canes. Homes on the edge of Cannock Chase, around Pye Green and Brereton, are in demand for the views and the walking.`,
    `The Chase Line runs from Rugeley through Hednesford and Cannock to Walsall and Birmingham, and Rugeley Trent Valley is on the West Coast Main Line. The M6 Toll and the A5 pass the south of Cannock, with the M6 a few minutes away.`,
    `Cannock Chase is a National Landscape of heath and forest, with trails, the Birches Valley visitor centre and plenty of space for walking and cycling. Hednesford Hills is closer to town, and the designer outlet beside the A5 draws shoppers from across the region.`],
  local: [["Coal mining searches are standard", `The district sits on the Cannock Chase Coalfield, so buyers' solicitors order a mining search as a matter of course. Having one ready saves time.`],
    ["Homes near Cannock Chase", `Homes in or beside the protected landscape face stricter planning rules for extensions and new building, so keep any permissions with your paperwork.`],
    ["Paperwork for work done", `Replacement windows, rewiring, boilers and extensions all need certificates. Missing paperwork is one of the most common causes of delay.`]],
  near: ["stafford", "lichfield", "walsall", "wolverhampton", "staffordshire"] },

{ slug: "dudley", name: "Dudley", hpi: "dudley", hpiLabel: "Dudley borough", avg: 234000, parent: ["wolverhampton", "birmingham"],
  desc: `Estate agents in Dudley, Stourbridge, Halesowen and Sedgley. Sell your home for 1% + VAT, no sale no fee, with a free written valuation in one working day.`,
  lede: `We sell homes on the open market across Dudley, Stourbridge, Halesowen and the rest of the borough for 1% + VAT, no sale no fee, with a free written valuation within one working day. Sales only, no lettings.`,
  cover: `The whole borough, including Dudley, Sedgley, Gornal, Coseley, Netherton, Brierley Hill, Kingswinford, Wordsley, Stourbridge, Pedmore, Lye, Amblecote and Halesowen. We also cover Wolverhampton, West Bromwich, Walsall and Birmingham.`,
  postcodes: `DY1, DY2 and DY3 (Dudley, Netherton, Sedgley and Gornal), DY5 (Brierley Hill), DY6 (Kingswinford), DY8 and DY9 (Stourbridge, Pedmore and Lye), B62 and B63 (Halesowen) and WV14 (Coseley).`,
  living: [
    `The borough is a string of towns, each with its own character. Stourbridge, Pedmore and Kingswinford have some of the most sought-after streets in the Black Country, Sedgley and Gornal are popular for family homes, and Halesowen sits close to the Clent Hills. Dudley, Netherton and Brierley Hill have more terraces and semis at lower prices.`,
    `Stourbridge Junction has trains to Birmingham and Worcester, and there are stations at Lye, Cradley Heath and Coseley. The M5 runs past Halesowen and Oldbury at junctions 2 and 3.`,
    `The Black Country Living Museum, Dudley Castle and Dudley Zoo are side by side near the town centre. Merry Hill is one of the region's biggest shopping centres, and the Red House Glass Cone at Wordsley recalls the area's glassmaking history.`],
  local: [["Mining searches", `The borough sits on the South Staffordshire Coalfield and also has old limestone workings, so buyers' solicitors order a mining search as standard. It's routine here.`],
    ["Conservation areas", `Older centres such as Stourbridge and parts of Dudley are conservation areas, where some changes to buildings need consent.`],
    ["Paperwork for work done", `Replacement windows, rewiring, boilers and extensions all need certificates. Gather them before you go on the market.`]],
  near: ["wolverhampton", "west-bromwich", "walsall", "birmingham"] },

{ slug: "west-bromwich", name: "West Bromwich", hpi: "sandwell", hpiLabel: "Sandwell", avg: 214000, parent: ["birmingham", "wolverhampton", "walsall"],
  desc: `Estate agents in West Bromwich and Sandwell, from Great Barr to Oldbury. Sell your home for 1% + VAT, no sale no fee, with a free written valuation.`,
  lede: `We sell homes on the open market across West Bromwich and the rest of Sandwell for 1% + VAT, no sale no fee, with a free written valuation within one working day. Sales only, no lettings.`,
  cover: `West Bromwich and the whole of Sandwell, including Great Barr, Hamstead, Charlemont, Friar Park, Tipton, Wednesbury, Oldbury, Smethwick, Rowley Regis and Cradley Heath. We also cover Birmingham, Dudley, Walsall and Wolverhampton.`,
  postcodes: `B70 and B71 (West Bromwich), B43 (Great Barr and Hamstead), B64 to B69 (Cradley Heath, Rowley Regis, Smethwick and Oldbury), DY4 (Tipton) and WS10 (Wednesbury).`,
  living: [
    `Great Barr, Hamstead and Charlemont on the north side of West Bromwich are popular for 1930s semis and their closeness to Sandwell Valley. Around the town centre, Wednesbury, Tipton and Smethwick there are plenty of Victorian terraces and former council homes, often well below the West Midlands average price.`,
    `The West Midlands Metro runs through West Bromwich to Birmingham and Wolverhampton, and Sandwell and Dudley, Smethwick Galton Bridge and Rowley Regis stations have trains into Birmingham. The M5 starts at junction 1 on the edge of town, and the M6 is close to Great Barr.`,
    `Sandwell Valley Country Park has woods, lakes, a working farm and an RSPB reserve. Oak House is a Tudor house museum in the town, The Hawthorns is home to West Bromwich Albion, and the Galton Valley canals in Smethwick are worth a walk.`],
  local: [["Coal mining searches", `Much of Sandwell sits on the South Staffordshire Coalfield, so buyers' solicitors usually order a mining search. It's routine here.`],
    ["Rented homes and licensing", `If you're selling a rented home, check whether it needs a licence from the council and have it ready. Buyers' solicitors will ask.`],
    ["Former council homes", `Buyers will ask whether a home was bought from the council and, for flats, for the lease and service charges. Having the paperwork ready keeps the sale moving.`]],
  near: ["birmingham", "dudley", "walsall", "wolverhampton", "sutton-coldfield"] },

{ slug: "sutton-coldfield", name: "Sutton Coldfield", avg: 400000, parent: ["birmingham"],
  desc: `Estate agents in Sutton Coldfield, Four Oaks, Walmley and Boldmere. Sell your home for 1% + VAT, no sale no fee, with a free written valuation.`,
  lede: `We sell homes on the open market across Royal Sutton Coldfield, from Four Oaks and Mere Green to Walmley and Boldmere, for 1% + VAT, no sale no fee, with a free written valuation within one working day. Sales only, no lettings.`,
  cover: `The whole of Royal Sutton Coldfield, including the town centre, Four Oaks, Mere Green, Little Aston, Streetly, Boldmere, Wylde Green, Maney, Walmley, Minworth and New Oscott. We also cover the rest of Birmingham, Lichfield, Tamworth and Walsall.`,
  postcodes: `B72, B73, B74, B75 and B76, from Boldmere and Wylde Green to Four Oaks, Little Aston, Mere Green and Walmley.`,
  living: [
    `Four Oaks, Little Aston and Mere Green have large detached homes on wide, leafy roads, and some of the highest prices in the Birmingham area. Boldmere and Wylde Green have Edwardian and 1930s homes close to the shops and the park, and Walmley and Minworth have newer family estates.`,
    `The Cross City line has stations at Chester Road, Wylde Green, Sutton Coldfield, Four Oaks and Butlers Lane, with frequent trains to Birmingham New Street and Lichfield. The A38, the M6 Toll and the M42 are all close by.`,
    `Sutton Park is one of the largest urban parks in Europe and a National Nature Reserve, with heath, woods and seven lakes. New Hall Valley Country Park is on the east side of town, and Mere Green and Boldmere have busy high streets of independent shops and restaurants.`],
  prices: `<p>Sutton Coldfield is part of Birmingham, so the official UK House Price Index does not publish a figure for it on its own. Its prices are well above the Birmingham average of £235,000 in October 2026. You can check recent sold prices on any street with GOV.UK's <a href="https://www.gov.uk/search-house-prices" target="_blank" rel="noopener">house price search</a>, and we value your home from those sales.</p>`,
  local: [["Retirement flats", `Buyers will want the lease, any age restriction, the service charge, any fee due on resale and what the manager provides. Ordering the pack early saves weeks.`],
    ["Large gardens and building plots", `A plot is worth far more with planning permission. If your home has a large garden, check the planning history and any covenants before you decide how to sell. Read <a href="/guides/selling-a-development-site-with-planning">selling a site with planning</a>.`],
    ["Conservation areas", `Parts of Sutton Coldfield, including the old town centre, are conservation areas, where some changes need consent.`]],
  near: ["birmingham", "lichfield", "tamworth", "walsall", "west-bromwich"] },

{ slug: "nuneaton", name: "Nuneaton", hpi: "nuneaton-and-bedworth", hpiLabel: "Nuneaton and Bedworth", avg: 224000, parent: ["warwickshire", "coventry"],
  desc: `Estate agents in Nuneaton and Bedworth. Sell your home for 1% + VAT with no sale no fee, a free written valuation and an update from us every Friday.`,
  lede: `We sell homes on the open market across Nuneaton, Bedworth and the villages around them for 1% + VAT, no sale no fee, with a free written valuation within one working day. Sales only, no lettings.`,
  cover: `Nuneaton, Bedworth and the areas around them, including Weddington, Whitestone, St Nicolas Park, Attleborough, Chilvers Coton, Camp Hill, Stockingford, Galley Common, Bulkington, Exhall, Ash Green and Keresley End. We also cover Coventry, Rugby, Tamworth and the rest of Warwickshire.`,
  postcodes: `CV10 and CV11 (Nuneaton), CV12 (Bedworth and Bulkington) and parts of CV7 (Ash Green and Keresley End).`,
  living: [
    `Weddington, Whitestone and St Nicolas Park are popular for family homes on the east side of Nuneaton, while Attleborough, Chilvers Coton and Stockingford have older terraces and semis. Bedworth is a smaller town of its own, and Bulkington is a sought-after village between the two and Coventry.`,
    `Nuneaton station is on the West Coast Main Line, with direct trains to London Euston, and also has trains to Coventry, Birmingham and Leicester. Bedworth has its own station on the Coventry line, and the A444, the A5 and the M6 are close by.`,
    `Riversley Park runs through the centre of Nuneaton beside the town's museum and art gallery. The novelist George Eliot was born nearby, Hartshill Hayes Country Park has woodland walks and wide views, and the Coventry and Ashby canals are good for walking.`],
  local: [["Coal mining searches", `Both towns sit on the Warwickshire Coalfield, so buyers' solicitors usually order a mining search. It's routine here.`],
    ["Estate charges on newer homes", `Some newer estates around both towns pay a yearly management charge for shared roads and green space. If yours does, have the latest bill ready for the buyer's solicitor.`],
    ["Paperwork for work done", `Replacement windows, rewiring, boilers and extensions all need certificates. Missing paperwork is one of the most common causes of delay.`]],
  near: ["coventry", "rugby", "tamworth", "warwickshire"] },

{ slug: "rugby", name: "Rugby", hpi: "rugby", avg: 283000, parent: ["warwickshire", "coventry"],
  desc: `Estate agents in Rugby, Bilton, Hillmorton and the villages. Sell your home for 1% + VAT, no sale no fee and no tie-in, with a free written valuation.`,
  lede: `We sell homes on the open market across Rugby and the villages around it for 1% + VAT, no sale no fee, with a free written valuation within one working day. Sales only, no lettings.`,
  cover: `The whole town, including Bilton, Hillmorton, New Bilton, Brownsover, Overslade, Cawston, Houlton and Long Lawford, and villages such as Dunchurch and Clifton upon Dunsmore. We also cover Coventry, Nuneaton, Leamington Spa and the rest of Warwickshire.`,
  postcodes: `CV21 and CV22 (Rugby) and CV23 (the villages around it).`,
  living: [
    `Bilton and Hillmorton are established areas with a mix of period and 1930s homes, and the streets near Rugby School have some of the town's largest houses. Cawston and Houlton, a new community on the old radio station land, have newer family homes, and Dunchurch is one of the most popular villages nearby.`,
    `Rugby station is on the West Coast Main Line, with fast trains to London Euston in under an hour, which makes the town popular with commuters. The M1, the M6 and the M45 all meet close to the town.`,
    `Rugby School is where the game of rugby began, and the story is told at the Webb Ellis Rugby Football Museum. Caldecott Park is in the centre, the Oxford Canal winds round the town, and Draycote Water is a large reservoir with walking, cycling and sailing.`],
  local: [["Estate charges on newer homes", `Many of the newer estates, including Houlton, have a yearly charge for roads and open space the council has not adopted. Buyers will ask what it is and who collects it.`],
    ["Village homes", `Listed homes need consent for changes, and a septic tank that drains straight into a ditch or stream has to be replaced or upgraded. Find the paperwork before you go on the market.`],
    ["Paperwork for work done", `Replacement windows, rewiring, boilers and extensions all need certificates. Missing paperwork is one of the most common causes of delay.`]],
  near: ["coventry", "nuneaton", "leamington-spa", "warwickshire"] },

{ slug: "leamington-spa", name: "Leamington Spa", hpi: "warwick", hpiLabel: "Warwick district (including Leamington Spa)", avg: 374000, parent: ["warwickshire", "coventry", "solihull"],
  desc: `Estate agents in Leamington Spa, Warwick and Whitnash. Sell your home for 1% + VAT, no sale no fee, with a free written valuation in one working day.`,
  lede: `We sell homes on the open market across Royal Leamington Spa, Warwick and the villages around them for 1% + VAT, no sale no fee, with a free written valuation within one working day. Sales only, no lettings.`,
  cover: `Royal Leamington Spa, including the town centre, Milverton, Lillington, Cubbington, Sydenham, Whitnash and Radford Semele, with Warwick and Kenilworth close by. We also cover Coventry, Rugby, Solihull and the rest of Warwickshire.`,
  postcodes: `CV31 and CV32 (Leamington Spa, Whitnash and Lillington), CV34 (Warwick) and CV8 (Kenilworth).`,
  living: [
    `The centre of Leamington is full of Regency terraces and villas, many split into flats, and Milverton and North Leamington have some of the town's largest houses. Lillington, Cubbington, Whitnash and Sydenham have more family homes, and many students from the University of Warwick rent in the old town south of the river.`,
    `Leamington Spa station has Chiltern Railways trains to London Marylebone and Birmingham, and Cross Country trains south to Oxford. The M40 is a few minutes away at junctions 13 to 15.`,
    `Jephson Gardens and the Royal Pump Rooms sit beside the River Leam, and the Parade is lined with shops and cafés. Warwick Castle is a short drive away, and the town is home to so many video games studios that it is often called Silicon Spa.`],
  local: [["Listed buildings and the conservation area", `Much of central Leamington is a conservation area and many Regency buildings are listed. Buyers will ask for consent for any changes, including new windows.`],
    ["Flats in converted houses", `Buyers will want the lease, the service charge, who manages the building and any work planned. Ordering the management pack early saves weeks.`],
    ["Shared houses", `The council controls new HMOs in parts of the town, so buyers of a shared house will ask for its planning status and its licence if it needs one.`]],
  near: ["warwickshire", "coventry", "rugby", "solihull"] },
];
const ATP_BY = Object.fromEntries(ATP_TOWNS.map((t) => [t.slug, t]));
function atpHref(slug) { return "/estate-agents-" + slug; }
function atpName(slug) { return ATP_BY[slug] ? ATP_BY[slug].name : ATP_AREAS[slug]; }
const ATP_TOP = `<div class="aap-st"><div><b>1% + VAT</b><span>paid only when your sale completes, with nothing up front</span></div><div><b>1 working day</b><span>to a free written valuation, from sold prices near you</span></div><div><b>Every Friday</b><span>an update from the one named person handling your sale</span></div></div>
<div class="aap-cta"><a class="btn" href="/sell">Book a free valuation</a><a class="btn aap-ghost" href="tel:+441218150208">Call 0121 815 0208</a></div>`;
const ATP_SIDE = `<div class="box"><h3>Free valuation</h3><p>A written valuation within one working day, from sold prices near you. No obligation.</p><a class="btn block" href="/sell">Request my free valuation</a><small>Or call ${ATP_TEL} or <a href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a>.</small></div>`;
const ATP_FEES = '<div class="feebox"><div><b>Homes</b>1% + VAT, paid on completion. No sale, no fee. No buyer fee (ID checks £50 + VAT per purchase).</div><div><b>Commercial</b>2% + VAT, minimum £5,000 + VAT, paid on completion.</div><div><b>Auction (launching soon)</b>1.5% + VAT for sellers and buyers, minimum £2,000 + VAT.</div></div>';
function atpPage(t) {
  const fee = Math.round(t.avg / 100);
  const ex = t.hpi
    ? `On a ${aapGbp(t.avg)} sale, close to the ${t.hpiLabel || t.name} average, our fee is ${aapGbp(fee)} + VAT, ${aapGbp(fee * 1.2)} in total, paid only when the sale completes.`
    : `On a ${aapGbp(t.avg)} sale, our fee is ${aapGbp(fee)} + VAT, ${aapGbp(fee * 1.2)} in total, paid only when the sale completes. Fees quoted as a percentage add up quickly at ${t.name} prices, so always compare the total in pounds.`;
  const near = t.near.map((s) => `<a href="${atpHref(s)}">${atpName(s)}</a>`).join("") + `<a href="/areas">All areas</a>`;
  const secs = [
    ["t1", "Selling your home with us", `<ul class="aap-ul">
<li><b>One published fee.</b> 1% + VAT of the sale price, paid on completion. No upfront, marketing or admin fees.</li>
<li><b>No sale, no fee, no tie-in.</b> If we don't sell your home, you don't pay us.</li>
<li><b>No fee for your buyer</b>, only £50 + VAT (£60) per purchase for ID checks on the open market.</li>
<li><b>One named person</b> from valuation to completion, with an update every Friday.</li>
<li><b>Message us on WhatsApp</b> on 0121 815 0208 whenever suits you.</li>
</ul>
<div class="example"><b>At ${t.name} prices</b>${ex}</div>`],
    ["t2", "Where we cover", `<p>${t.cover}</p>\n<p><b>Postcodes we cover:</b> ${t.postcodes}</p>`],
    ["living", `Living in ${t.name}`, ["Neighbourhoods", "Getting around", "Out and about"].map((h, i) => `<p><b>${h}.</b> ${t.living[i]}</p>`).join("\n")],
    ["t3", "Local prices", aapPrices(t)],
    ["t4", "Things worth knowing locally", `<ul class="bj-ck">${t.local.map(([b, x]) => `<li><b>${b}.</b> ${x}</li>`).join("")}</ul>`],
    ["t5", "Commercial property", `<p>We also sell shops, offices, industrial units, mixed-use buildings and land in and around ${t.name}, kept separate from our homes for sale. The fee is 2% + VAT, minimum £5,000 + VAT, paid on completion. See <a href="/fees">our fees</a>.</p>`],
    ["t6", "Auctions: launching soon", `<p>For homes that need work, tenanted properties and probate sales, our online auctions are launching soon at 1.5% + VAT (minimum £2,000 + VAT). We'll value your home for both routes and tell you honestly which suits it. Read <a href="${aapHref(t.slug)}">selling at auction in ${t.name}</a>.</p>`],
    ["t7", "Other areas we cover", `<div class="aap-ch">${near}</div>`],
  ];
  const path = atpHref(t.slug), url = AAP_ORIGIN + path, title = `Estate agents in ${t.name}: sell for 1% + VAT`;
  const org = { "@type": "Organization", name: "Assured Estates", url: AAP_ORIGIN + "/" };
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "WebPage", "@id": url, name: title, description: t.desc, url, inLanguage: "en-GB", dateModified: ATP_DAY, publisher: org },
    { "@type": "BreadcrumbList", itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: AAP_ORIGIN + "/" },
      { "@type": "ListItem", position: 2, name: "Areas we cover", item: AAP_ORIGIN + "/areas" },
      { "@type": "ListItem", position: 3, name: t.name, item: url }] },
    { "@type": "RealEstateAgent", name: "Assured Estates", url: AAP_ORIGIN + "/", telephone: "+441218150208",
      email: "enquiries@assuredestates.co.uk", areaServed: { "@type": "Place", name: t.name } }] };
  return { path, title, h1: `Estate agents in ${t.name}`, crumb: `<a href="/areas">Areas we cover</a><span>/</span>${t.name}`,
    lede: t.lede, desc: t.desc,
    meta: ["<b>Fee:</b> 1% + VAT", "No sale, no fee", "No buyer fee (ID checks £50 + VAT per purchase)", "Call 0121 815 0208"],
    top: AAP_CSS + ATP_TOP,
    body: secs.map(([id, h, b]) => `<h2 id="${id}">${h}</h2>\n${b}`).join("\n"),
    toc: secs.map(([id, h]) => [id, h]),
    side: [ATP_SIDE, ATP_FEES],
    cta: [`Selling in ${t.name}?`, "Start with a free valuation and an honest recommendation.", "Book a free valuation", "/sell"],
    ld };
}
const ATP_PAGES = ATP_TOWNS.map(atpPage);
BJ_PAGES.push(...ATP_PAGES);
// Each town auction page now sends open-market sellers to its own town page instead of the county or city page.
for (const t of ATP_TOWNS) {
  const pl = AAP_PLACES.find((x) => x.slug === t.slug), pg = AAP_PAGES.find((x) => x.path === aapHref(t.slug));
  if (pl && pg) pg.body = pg.body.split(`<a href="${pl.agency[0]}">${pl.agency[1]}</a>`).join(`<a href="${atpHref(t.slug)}">estate agents in ${t.name}</a>`);
}
const ATP_CHIPS = (list) => '<div style="display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 18px">' +
  list.map((s) => `<a href="${atpHref(s)}" ${AAP_CHIP}>${ATP_BY[s].name}</a>`).join("") + "</div>";
const ATP_AREAS_AT = '<h2 id="aap-areas"';
const ATP_LIVING = '<h2 id="living">';
const ATP_SWAPS = {
  "/areas": [[ATP_AREAS_AT, '<h2 id="atp-towns" style="margin:44px 0 6px">Towns we cover</h2>\n<p>Local pages for the bigger towns in our area, with house prices, the neighbourhoods and postcodes we cover, and what our fee comes to.</p>\n' +
    ATP_CHIPS(ATP_TOWNS.map((t) => t.slug).sort()) + "\n" + ATP_AREAS_AT, 1, null]],
  "/auctions": [
    ["sell residential and commercial properties quickly and efficiently across England and Wales.</p>",
      "sell residential and commercial properties quickly and efficiently across Staffordshire, the West Midlands and Warwickshire. Bidding is online, so buyers can take part from anywhere in England and Wales.</p>", 1, null],
    ["<span>Free auction valuations nationwide</span>", "<span>Free auction valuations across Staffordshire, the West Midlands and Warwickshire</span>", 1, null],
    ["<span>Access to a nationwide network of active buyers and investors</span>", "<span>Online bidding open to buyers and investors across England and Wales</span>", 1, null]],
};
for (const a of Object.keys(ATP_AREAS)) {
  const towns = ATP_TOWNS.filter((t) => t.parent.includes(a)).map((t) => t.slug);
  if (towns.length) ATP_SWAPS["/estate-agents-" + a] = [[ATP_LIVING, `<p style="margin:18px 0 0"><b>Town pages nearby</b>, with local prices and the streets we cover:</p>\n` + ATP_CHIPS(towns) + "\n" + ATP_LIVING, 1, null]];
}
// Shorter descriptions (155 characters or less) for pages whose description Google cuts off. Applied to the
// description and og:description tags, and to the template copy on bundler pages such as /fees.
const ATP_DESC = {
  "/accessibility": "Our accessibility statement: how the website is built to be usable by everyone, what we are still improving, and how to ask for another format.",
  "/buy": "Register as a buyer and hear first about new homes and auction lots in Staffordshire, the West Midlands and Warwickshire.",
  "/contact": "Call us on 0121 815 0208, WhatsApp or email. Open Monday to Saturday, 8am to 6pm. Estate agents covering Staffordshire and the West Midlands.",
  "/developers-and-land": "Sell land, development sites, conversions and new homes across Staffordshire and the West Midlands. Free appraisal, published fees and honest advice.",
  "/faq": "Answers to common questions: our 1% + VAT fee, no sale no fee, no tie-in, valuations, viewings, identity checks, auctions and how to contact us.",
  "/fees": "Estate agency 1% + VAT, no sale no fee. Auction 1.5% + VAT, minimum £2,000, for sellers and buyers. Buyer ID checks £50 + VAT. Calculator and examples.",
  "/glossary": "A plain-English glossary of property terms for sellers and buyers, from agreement in principle and conveyancing to reserve price and vacant possession.",
  "/guides/after-the-hammer-falls": "What happens after you win or sell at auction: the 10% deposit, exchange of contracts, insurance, the 28-day completion and what if a buyer misses it.",
  "/guides/auction-buyer-fees-compared": "What you pay on top of the hammer price: our 1.5% + VAT buyer fee compared with typical admin fees, premiums and reservation fees, with a worked example.",
  "/guides/auction-seller-fees-compared": "What it costs to sell at auction: our 1.5% fee with no entry fee, and the legal pack, marketing and photos included, compared with typical auction houses.",
  "/guides/beware-of-quick-sale-companies": "Thinking of a &quot;we buy any house&quot; offer? The risks of quick-sale companies, the checks to make first, and how auction gives speed without the discount.",
  "/guides/bridging-loans-and-auction-finance": "How bridging loans fund auction purchases and unmortgageable homes: common uses, costs, speed, the exit plan and allowing for buyer fees.",
  "/guides/buying-a-home-in-stoke-on-trent": "A buyer's guide to Stoke-on-Trent and North Staffordshire: the six towns, nearby areas such as Newcastle-under-Lyme and Leek, and the local checks.",
  "/guides/buying-a-rural-home-in-staffordshire": "What to check before buying a rural home in Staffordshire: septic tanks, private water, oil and LPG heating, private lanes, boundaries and broadband.",
  "/guides/buying-commercial-property-use-classes-and-leases": "Buying commercial property: planning use classes, what to check in a commercial lease, tenant strength and how yields set value.",
  "/guides/capital-gains-tax-when-you-sell": "Capital Gains Tax when selling a rental, inherited or second home: the 18% and 24% rates, working out the gain, Private Residence Relief, the 60-day rule.",
  "/guides/choosing-an-estate-agent": "Choosing an estate agent: what to ask about fees, tie-in periods, sole agency, portals and viewings, and why the highest valuation is not the best.",
  "/guides/choosing-the-right-survey": "RICS Level 1, 2 and 3 surveys compared, why a lender's valuation is not a survey, and which level suits a 1930s semi or an auction lot.",
  "/guides/coal-mining-searches-stoke-on-trent": "Why coal mining searches are standard in Stoke-on-Trent and North Staffordshire, what the report covers, and how sellers can avoid delays.",
  "/guides/commercial-property-costs-tax-and-checks": "The costs and checks when buying commercial property: VAT and TOGC, Stamp Duty, business rates, EPC rules, asbestos, fire safety and dilapidations.",
  "/guides/conveyancing-for-buyers": "Conveyancing for buyers: instructing a solicitor, searches, enquiries, mortgage offer, survey, report on title, exchange, completion and registration.",
  "/guides/conveyancing-for-sellers": "Conveyancing for sellers: instructing early, the property forms, documents to provide, answering enquiries, exchange, completion and paying the agent.",
  "/guides/cost-of-holding-an-empty-property": "The monthly cost of holding an empty inherited or project property: council tax premiums, unoccupied insurance, utilities, security and damage risk.",
  "/guides/divorce-options-for-the-family-home": "The four options for the family home when a couple separates: sell and split, buy out, delay the sale or transfer equity, and when auction helps.",
  "/guides/do-i-have-to-disclose-problems": "What sellers must disclose: the property information form, the agent's duty to share material information, and the risk of staying quiet.",
  "/guides/estate-agent-fees-solihull-compared": "What estate agents charge in Solihull: our 1% + VAT, no sale no fee rate compared with high-street, multi-agency and online agents, with a worked example.",
  "/guides/exchange-and-completion-explained": "What exchange and completion mean, how long conveyancing takes, why auction sales complete in 28 days and what happens on completion day.",
  "/guides/first-time-buyer-guide": "A first-time buyer guide for England: deposits, the Lifetime ISA, 95% mortgages, shared ownership, stamp duty relief and how to make an offer.",
  "/guides/funding-options-at-a-glance": "Seven ways to fund a property purchase compared, from cash and residential mortgages to bridging, refurbishment and commercial finance.",
  "/guides/handling-offers": "How to judge offers on your house: chain position, proof of funds or mortgage in principle, timescales, the memorandum of sale and avoiding fall-throughs.",
  "/guides/how-to-buy-a-house-step-by-step": "A plain-English guide to buying a house in England: budget, viewings, offers, conveyancing, exchange and completion, with the costs at each stage.",
  "/guides/how-to-buy-at-auction-step-by-step": "A practical step-by-step guide to buying property at auction, from the catalogue and legal pack to finance, registration, bidding and completion.",
  "/guides/how-to-sell-a-property-fast": "Need to sell a house quickly? Traditional auction, modern auction, a priced-to-sell listing and quick-sale companies compared on speed, price and fees.",
  "/guides/how-to-sell-your-house-step-by-step": "The eight steps from free valuation to completion, how to choose between estate agency at 1% and auction at 1.5%, and where sales fall through.",
  "/guides/inheriting-with-siblings": "Inherited a house with brothers, sisters or other relatives? How joint owners agree a sale, buy each other out, and what happens if one refuses to sell.",
  "/guides/is-auction-right-for-my-property": "Which properties sell best at auction and which do better through an estate agent. We offer both routes and tell you which fits before you sign.",
  "/guides/landlords-selling-up-2026": "Selling a buy-to-let after the Renters' Rights Act: the end of Section 21, the new ground for selling, what investors expect and selling at auction.",
  "/guides/leasehold-flats-extra-checks": "The extra checks when buying a leasehold flat: lease length and the 80-year rule, ground rent, service charges, building safety and restrictions.",
  "/guides/legal-pack-checklist-for-buyers": "A ten-point legal pack checklist for auction buyers: title, covenants, access, searches, leases, service charges, extra costs, deposit and the addendum.",
  "/guides/paperwork-before-marketing": "The paperwork to gather before selling a house: EPC, ID, title, planning and building regulation sign-offs, FENSA, guarantees and boiler records.",
  "/guides/pre-auction-offers-and-unsold-lots": "Can you make an offer before an auction, and what happens to lots that do not sell? How pre-auction and post-auction offers work with us.",
  "/guides/preparing-your-home-for-viewings": "How to prepare your home for viewings: declutter, small repairs, light and warmth, photos and floor plans, and how to present a project.",
  "/guides/probate-sales-steps-for-executors": "A step-by-step guide for executors selling a house: securing it, insurance, the probate valuation, the grant, selling and sharing the proceeds.",
  "/guides/property-auctions-stoke-on-trent": "Is auction right for your Stoke-on-Trent home? Which properties suit it, how our fee works at local prices, and when the open market is the better choice.",
  "/guides/questions-to-ask-the-estate-agent": "The questions to ask an estate agent at a viewing: why the sellers are moving, the chain, council tax, tenure, what is included and any offers so far.",
  "/guides/red-flags-when-buying": "Six red flags when buying a home: frequent sales, unapproved extensions, fresh paint on one wall, neighbour disputes, flood risk and vague sellers.",
  "/guides/refurbishment-and-development-finance": "How refurbishment and development finance work: staged drawdowns, light and heavy refurbishment, what lenders assess and how a free appraisal helps.",
  "/guides/registering-to-bid": "What you need to register for a property auction: ID and proof of funds for anti-money laundering checks, paying the deposit, and ways to bid.",
  "/guides/residential-and-buy-to-let-mortgages": "Residential and buy-to-let mortgages explained: what lenders assess, agreement in principle, deposits, limited company buy-to-let and auction timescales.",
  "/guides/selling-a-development-site-with-planning": "How to sell a development site with planning permission: the documents buyers ask for, expiry dates, Section 106 and CIL, and a free developer appraisal.",
  "/guides/selling-a-house-during-divorce": "How to sell a jointly owned home during divorce or separation: consent and home rights, splitting the equity, the sale process and when auction helps.",
  "/guides/selling-a-house-flat-or-hmo": "How selling a freehold house, a leasehold flat and an HMO differ: the buyers, documents, valuation, common delays and our fee for each.",
  "/guides/selling-a-house-in-stoke-on-trent": "Selling a house in Stoke-on-Trent: local prices from the UK House Price Index, the checks buyers make, and our 1% + VAT, no sale no fee service.",
  "/guides/selling-a-house-with-structural-problems": "Selling a house with subsidence, cracks, damp, wall tie failure or Japanese knotweed: what to disclose, how to document it, and why auction can work.",
  "/guides/selling-a-property-that-needs-refurbishment": "How to sell an unmodernised or unmortgageable house: who buys renovation projects, why auction suits them, how to present the property and what it costs.",
  "/guides/selling-a-rental-or-hmo-in-stoke-on-trent": "Selling a buy-to-let or HMO in Stoke-on-Trent: the city-wide Article 4 Direction, HMO licensing, the Renters' Rights Act and the documents buyers expect.",
  "/guides/selling-an-hmo-birmingham": "How to sell an HMO in Birmingham: licensing, the city-wide Article 4 direction, the documents buyers check, valuing on yield and selling at auction.",
  "/guides/selling-an-inherited-property": "Inherited a house? Your three options once it is in your name, the tax position, selling a home that needs work, and what it costs with us.",
  "/guides/selling-at-auction-solihull": "How selling at auction works with us: free appraisal, legal pack included, marketing, auction day, 28-day completion and a 1.5% fee with no entry fee.",
  "/guides/selling-before-probate-is-granted": "What executors can do before the grant of probate: valuing, marketing and agreeing a sale, why exchange must wait, and how long probate takes.",
  "/guides/selling-land-without-planning": "How to sell garden land, plots and sites without planning permission: hope value, selling as is, overage, subject to planning, and what affects value.",
  "/guides/should-i-renovate-before-selling": "Should you renovate before selling? Which improvements pay for themselves, which do not, and how to weigh the uplift against the real cost.",
  "/guides/special-conditions-and-hidden-costs": "The hidden costs in auction special conditions: seller's legal fees, search costs, buyer's premiums, arrears, apportionments, VAT and the addendum.",
  "/guides/stamp-duty-in-england": "Stamp Duty Land Tax rates in England, first-time buyer relief, the surcharge on additional homes and when it is due after an auction purchase.",
  "/guides/stoke-on-trent-house-prices": "Average house prices in Stoke-on-Trent and North Staffordshire from the official UK House Price Index, and how to look up sold prices on your street.",
  "/guides/tenants-in-situ-or-vacant-possession": "Should you sell a rental with the tenant in place or empty? The trade-offs on price, speed and possession, and what buyers want to see.",
  "/guides/tips-for-a-successful-auction-sale": "How to get the best price at auction: setting the guide price, having the legal pack ready, presentation, disclosure and pre-auction offers.",
  "/guides/traditional-vs-modern-method-auction": "Traditional and modern method auctions compared: when contracts exchange, deposits and reservation fees, completion times and who each suits.",
  "/guides/viewing-an-auction-property": "How to get the most from viewing an auction lot: what to check, who to bring, and when a survey before auction day is worth the money.",
  "/guides/what-is-in-an-auction-legal-pack": "What is in an auction legal pack: title, searches, TA6 and TA10 forms, the lease, EPC, tenancy and planning documents, and the special conditions.",
  "/guides/what-to-check-at-a-viewing": "A viewing checklist for house buyers: what to check outside and inside, local points like clay soils and 1930s wiring, and when to view again.",
  "/instruct": "Ready to sell your home in Staffordshire or the West Midlands? Instruct us online in a few minutes. 1% + VAT, no sale no fee and nothing up front.",
  "/landlords-and-investors": "Selling a rental, an HMO or a portfolio, with tenants in place or vacant, in Staffordshire and the West Midlands. 1% + VAT, no sale no fee.",
  "/our-promise": "Ten commitments to every seller: published fees, nothing up front, no sale no fee, no tie-in, a written valuation in one working day and a Friday update.",
  "/price-guide": "Free price guide: enter a postcode to see recent sold prices from HM Land Registry, with the lowest, middle and highest. No sign-up needed.",
};
function atpDesc(h, d) {
  const ed = JSON.stringify(d).slice(1, -1);
  return h.replace(/<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${d}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, () => `<meta property="og:description" content="${d}">`)
    .replace(/<meta name=\\"description\\" content=\\"[^"\\]*\\">/, () => `<meta name=\\"description\\" content=\\"${ed}\\">`)
    .replace(/<meta property=\\"og:description\\" content=\\"[^"\\]*\\">/, () => `<meta property=\\"og:description\\" content=\\"${ed}\\">`);
}
function atpLinks(h, path) {
  try {
    const p = String(path).replace(/\.html$/, "").replace(/(.)\/$/, "$1");
    const list = ATP_SWAPS[p];
    if (list) for (const [a, b, n, t] of list) h = aapSwap(h, a, b, n, t);
    if (ATP_DESC[p]) h = atpDesc(h, ATP_DESC[p]);
  } catch (e) {}
  return h;
}
function atpSitemap(xml) {
  if (xml.includes("/estate-agents-lichfield</loc>") || !xml.includes("</urlset>")) return xml;
  const add = ATP_TOWNS.map((t) => `<url><loc>${AAP_ORIGIN}${atpHref(t.slug)}</loc><lastmod>${ATP_DAY}</lastmod></url>`).join("\n");
  return xml.replace("</urlset>", () => add + "\n</urlset>");
}
// ---------- end of town estate agency pages ----------
