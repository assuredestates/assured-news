// ---- Batch two (13 Dec 2026): two audience pages. Uses the batch one builder (bjMain, bjBuild, BJ_PAGES, side boxes). ----
const BJ2_CSS = `<style>.bj-ul{margin:4px 0 14px;padding:0 0 0 22px}.bj-ul li{font-size:17px;line-height:1.6;margin:0 0 6px;color:#181A1F}.bj-ul li::marker{color:#8A6A2F}
.bj-rt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:14px 0 6px}.bj-rt div{background:#fff;border:1px solid #E4DED1;border-radius:16px;padding:18px}
.bj-body a.btn{text-decoration:none;display:inline-flex;align-items:center;justify-content:center}.bj-rt b{display:block;font-size:18px;line-height:1.3;margin:0 0 6px;color:#12213F}.bj-rt span{display:block;font-size:15.5px;line-height:1.55;color:#3A3D45}
@media (max-width:760px){.bj-rt{grid-template-columns:1fr}}</style>`;
const BJ2_SIDE_APP = '<div class="box"><h3>Talk it through first</h3><p>Send us the address or the title number and what you have in mind. We will tell you honestly which route we think suits it.</p><a class="btn block" href="/register">Ask for a free appraisal</a></div>';

const BJ_DEV_PAGE = { path: "/developers-and-land", title: "Selling land and development sites in Staffordshire and the West Midlands", h1: "Developers and land", crumb: "Developers and land",
  lede: "Selling a plot, a site with planning, a building to convert or the homes you have just finished? We are landlords and developers ourselves, with a combined 20 years in property, so we know what a buyer and their lender will ask for.",
  desc: "Sell land, development sites, conversion projects and finished new homes across Staffordshire and the West Midlands. Free appraisal, published fees and an honest view of open market or auction.",
  meta: ["<b>For:</b> landowners, developers and builders", "Updated " + BJ_DATE],
  body: BJ2_CSS + `<h2 id="d1">What we sell</h2>
<ul class="bj-ul">
<li><b>Land without planning</b>, from garden plots to fields on the edge of a village.</li>
<li><b>Sites with planning permission</b>, outline or full.</li>
<li><b>Buildings to convert or refurbish</b>: shops with uppers, offices, barns, pubs and large houses.</li>
<li><b>Finished and part-finished schemes</b>, sold as single homes or as one lot.</li>
</ul>
<p>We cover Staffordshire, the West Midlands and Warwickshire. See <a href="/areas">the areas we cover</a>.</p>
<h2 id="d2">Three ways to sell a site</h2>
<div class="bj-rt">
<div><b>Open market</b><span>We market the site at a guide price and negotiate with buyers one by one. It suits most plots and small sites, and gives time for offers that depend on planning.</span></div>
<div><b>Best and final offers</b><span>We set a date and every interested buyer puts their best offer in writing. It suits a site several buyers want, and lets you weigh price against conditions.</span></div>
<div><b>Auction</b><span>The sale is binding when the hammer falls and completes in weeks. It suits land and buildings that are hard to value or to mortgage. Our <a href="/auctions">auctions</a> are launching soon.</span></div>
</div>
<p>We will tell you which we would choose for your site and why, and we will say so if we think you should wait.</p>
<h2 id="d3">Kinds of offer you may get</h2>
<table class="bj-tb"><thead><tr><th>Offer</th><th>What it means</th></tr></thead><tbody>
<tr><td><b>Unconditional</b></td><td>The buyer takes the site as it stands. The price is usually lower and the sale is quicker and more certain.</td></tr>
<tr><td><b>Subject to planning</b></td><td>The buyer completes only if they get the permission they want. The price is usually higher, and it can take many months.</td></tr>
<tr><td><b>Option agreement</b></td><td>A developer pays for the right to buy later, normally once they have won planning at their own cost.</td></tr>
<tr><td><b>Overage</b></td><td>You sell now and receive a further payment if the buyer later gets planning or sells for more than an agreed figure. It is also called clawback.</td></tr>
</tbody></table>
<p>These agreements are written by solicitors and the detail matters, so take legal advice before you accept one. Our guides explain more: <a href="/guides/selling-a-development-site-with-planning">selling a development site with planning</a> and <a href="/guides/selling-land-without-planning">selling land without planning</a>.</p>
<h2 id="d4">How a site is valued</h2>
<p>A developer works backwards. They start with what the finished homes would sell for, then take off the build cost, fees, finance, what the council will ask for and their profit. What is left is what they can pay for the land.</p>
<p>So we start in the same place: with sold prices for finished homes near your site, which we show you. A site is worth what can be built on it and sold, which is why planning, access and services move the price more than the size of the plot.</p>
<h2 id="d5">What to have ready</h2>
<ul class="bj-ck" style="margin-bottom:14px">
<li>The title number or a plan showing the boundary</li>
<li>Any planning permission, refusal or pre-application advice, with the reference number</li>
<li>Drawings, surveys and reports you have paid for, and whether the buyer can rely on them</li>
<li>How the site is reached, and who owns the road or track</li>
<li>What you know about drains, water, electricity and gas</li>
<li>Anything on the title that limits building: covenants, rights of way, overage from an earlier sale</li>
<li>Whether anyone occupies or uses the land</li>
</ul>
<p>You do not need all of it to talk to us. It is simply what a serious buyer will ask for first.</p>
<h2 id="d6">Selling the homes you build</h2>
<p>We sell finished homes one at a time on the open market, with professional photographs, a floor plan, accompanied viewings and a premium Rightmove listing. Buyers of new homes will ask about the warranty, building control sign-off and the reservation terms, so we agree those with you before the first viewing.</p>
<p>If you would rather sell a finished block or the last few units as one lot, we can market that to investors instead.</p>
<h2 id="d7">Fees</h2>
<p>Every fee is on our <a href="/fees">fees page</a>. We confirm the fee for your site in writing before you instruct us, there is nothing to pay up front and nothing to pay if it does not sell.</p>`,
  toc: [["d1", "What we sell"], ["d2", "Three ways to sell a site"], ["d3", "Kinds of offer"], ["d4", "How a site is valued"], ["d5", "What to have ready"], ["d6", "Selling the homes you build"], ["d7", "Fees"]],
  side: [BJ2_SIDE_APP, BJ_SIDE_TALK],
  cta: ["Have a site to sell?", "Send us the address and we will come back with an honest view.", "Ask for a free appraisal", "/register"] };

const BJ_LL_PAGE = { path: "/landlords-and-investors", title: "For landlords and property investors: selling and buying rental property", h1: "Landlords and investors", crumb: "Landlords and investors",
  lede: "We are landlords ourselves, with a combined 20 years in property. We do not let or manage property. We help landlords sell, with tenants in place or empty, and we help investors buy.",
  desc: "Selling a rental property, an HMO or a portfolio, with tenants in place or vacant, in Staffordshire and the West Midlands. 1% + VAT, no sale no fee, and an honest view of open market or auction.",
  meta: ["<b>For:</b> landlords and investors", "Updated " + BJ_DATE],
  body: BJ2_CSS + `<h2 id="l1">Selling a rental property</h2>
<p>The first decision is whether to sell with the tenant in place or to sell it empty.</p>
<table class="bj-tb"><thead><tr><th></th><th>Tenant in place</th><th>Vacant</th></tr></thead><tbody>
<tr><td><b>Who buys</b></td><td>Other landlords and investors</td><td>Everyone, including people buying a home</td></tr>
<tr><td><b>Rent</b></td><td>Carries on until completion</td><td>Stops when the tenant leaves</td></tr>
<tr><td><b>Price</b></td><td>Set by the rent and the yield</td><td>Set by what similar homes sell for</td></tr>
<tr><td><b>Viewings</b></td><td>Arranged around the tenant, with notice</td><td>Any time</td></tr>
</tbody></table>
<p>Neither is always better. We work out both figures for your property and show you. Our guide on <a href="/guides/tenants-in-situ-or-vacant-possession">tenants in situ or vacant possession</a> goes through it, and <a href="/guides/landlords-selling-up-2026">landlords selling up in 2026</a> covers the rules as they stand now.</p>
<h2 id="l2">If the tenant is staying</h2>
<p>An investor's solicitor will ask for the same papers every time. Having them ready is the difference between a sale that completes and one that drifts.</p>
<ul class="bj-ck" style="margin-bottom:14px">
<li>The tenancy agreement and proof of the rent being paid</li>
<li>Where the deposit is protected, with the certificate</li>
<li>The gas safety record, the electrical report (EICR) and the energy certificate (EPC)</li>
<li>Any licence the property needs, including an HMO licence</li>
<li>For a flat: the lease, ground rent and service charge figures</li>
</ul>
<p>We treat your tenant with respect: viewings are booked with proper notice and at times that suit them. A tenant who is kept informed makes a sale far easier.</p>
<h2 id="l3">HMOs and portfolios</h2>
<p>An HMO is valued on its income and its licence as well as its bricks, so we market it to buyers who understand that. Read <a href="/guides/selling-an-hmo-birmingham">selling an HMO</a> and <a href="/guides/selling-a-rental-or-hmo-in-stoke-on-trent">selling a rental or HMO in Stoke-on-Trent</a>.</p>
<p>With several properties you can sell them one at a time, in small groups or as a single lot. Selling one by one usually raises more in total and takes longer. One lot is quicker and reaches fewer buyers. We will set out the figures each way before you decide.</p>
<h2 id="l4">Open market or auction</h2>
<p>The open market suits a rental in good order in a street where homes sell well. Auction suits a property that needs work, has a short lease or a problem tenant, or simply has to be sold by a date. Our <a href="/auctions">auctions</a> are launching soon, and our guide <a href="/guides/is-auction-right-for-my-property">is auction right for my property?</a> sets out the choice.</p>
<h2 id="l5">Tax</h2>
<p>Selling a property that is not your home can mean Capital Gains Tax, which has to be reported and paid within 60 days of completion. Our <a href="/guides/capital-gains-tax-when-you-sell">Capital Gains Tax guide</a> explains the outline. We are not tax advisers, so please speak to an accountant before you agree a sale.</p>
<h2 id="l6">Buying an investment</h2>
<p>Tell us what you are looking for and we will contact you when something that fits comes up. Buyers pay us no fee on our open-market sales, only £50 + VAT (£60) per purchase for ID checks.</p>
<ul class="bj-ul">
<li>Work out the return with our <a href="/calculators#rental-yield">rental yield calculator</a> and the monthly cost with the <a href="/calculators#mortgage">mortgage calculator</a>.</li>
<li>Check the tax with the <a href="/calculators#stamp-duty">stamp duty calculator</a>, which includes the higher rates for additional properties.</li>
<li>Read <a href="/guides/residential-and-buy-to-let-mortgages">residential and buy-to-let mortgages</a> and <a href="/guides/bridging-loans-and-auction-finance">bridging loans and auction finance</a>.</li>
</ul>
<p><a class="btn" href="/register">Register as a buyer</a></p>
<h2 id="l7">Fees</h2>
<p>Selling a home, let or empty, costs <b>1% + VAT</b> of the sale price, paid on completion. There is nothing to pay up front, no fee if it does not sell and no tie-in. Every figure is on our <a href="/fees">fees page</a>.</p>`,
  toc: [["l1", "Selling a rental property"], ["l2", "If the tenant is staying"], ["l3", "HMOs and portfolios"], ["l4", "Open market or auction"], ["l5", "Tax"], ["l6", "Buying an investment"], ["l7", "Fees"]],
  side: [BJ_SIDE_VAL, BJ_SIDE_FEES],
  cta: ["Selling a rental?", "We will work out the figures with the tenant in place and with the property empty.", "Book a free valuation", "/sell"] };
const BJ2_PAGES = [BJ_DEV_PAGE, BJ_LL_PAGE];
BJ_PAGES.push(...BJ2_PAGES);

// ---- "Living in ..." on the eight area pages: a short section added before "Local prices". ----
// Place names, stations, roads and landmarks only: nothing that goes out of date quickly (no journey times, no school ratings).
const BJ_LIVING = {
"Stoke-on-Trent": [
  "The city is six towns in one: Hanley, Burslem, Tunstall, Longton, Fenton and Stoke. Hanley is the main shopping centre, and each town has its own high street and character. Trentham, Penkhull and Hartshill are among the most sought-after addresses, and Newcastle-under-Lyme sits alongside.",
  "Stoke-on-Trent station is on the West Coast Main Line, with direct trains to Manchester, Birmingham and London Euston. The A500 runs through the city to the M6 at junctions 15 and 16, and the A50 heads east towards Derby.",
  "The Potteries heritage is everywhere, from Middleport Pottery and the Gladstone Pottery Museum to World of Wedgwood at Barlaston. Trentham Gardens, Hanley Park and Westport Lake are on the doorstep, and the Peak District is a short drive away. The city has two league football clubs, Staffordshire University, and Keele University close by."],
"Birmingham": [
  "Birmingham is a city of distinct neighbourhoods. Harborne, Edgbaston, Moseley and Kings Heath have Victorian and Edwardian streets and busy high streets. Bournville was built as a garden village. Sutton Coldfield, to the north, has its own town centre. The Jewellery Quarter and the city centre are mostly flats.",
  "New Street, Moor Street and Snow Hill stations are all in the centre. The Cross-City line serves Sutton Coldfield, Erdington, Selly Oak and Northfield, and the West Midlands Metro tram runs to Wolverhampton. The M6, M5 and M42 ring the city, and Birmingham Airport is just over the boundary.",
  "Sutton Park is one of the largest urban parks in Europe, and Cannon Hill Park and the Lickey Hills are favourites in the south. The city has miles of canal towpath, three universities, Symphony Hall, the Library of Birmingham and the Bullring."],
"Solihull": [
  "Solihull town has Touchwood and the High Street at its centre, with Malvern Park and Brueton Park a short walk away. Shirley and Olton sit between the town and Birmingham. Knowle and Dorridge feel like villages, and Balsall Common, Hampton-in-Arden and Meriden are surrounded by countryside.",
  "Solihull, Olton, Widney Manor and Dorridge stations are on the Chiltern line, with trains to Birmingham Moor Street and London Marylebone. Birmingham International has trains to London Euston. The M42 runs down the east side of the borough at junctions 4, 5 and 6, and Birmingham Airport and the NEC are both in the borough.",
  "Much of the borough is green belt, which is part of why homes here hold their value. Jaguar Land Rover's Lode Lane plant, the airport and the NEC are major local employers."],
"Coventry": [
  "Earlsdon is known for its independent shops and Victorian terraces. Cheylesmore, Styvechale and Finham are popular family areas south of the centre, with Allesley and Coundon to the north-west. Canley and Tile Hill are close to the University of Warwick, and the city centre has a growing number of flats.",
  "Coventry station is on the West Coast Main Line, with direct trains to Birmingham and London Euston, and Tile Hill and Canley have their own stations. The A45 and A46 run round the city, with the M6 to the north and the M69 towards Leicester.",
  "The War Memorial Park is the city's largest park, and Coombe Abbey Country Park is just outside it. The cathedral, the Belgrade Theatre and two universities, Coventry and Warwick, give the city a lot for its size."],
"Wolverhampton": [
  "Tettenhall, with its village green, and Penn, Finchfield and Compton on the west side are the most sought-after areas. Wednesfield and Bilston have their own town centres and markets, and the countryside of South Staffordshire and Shropshire starts at the city's edge.",
  "Wolverhampton station is on the West Coast Main Line and the West Midlands Metro tram runs to Birmingham. The M54 and the M6 are both a few minutes from the ring road, and the i54 business park sits on the northern edge of the city.",
  "West Park is one of the best-kept Victorian parks in the region. Bantock House and Wightwick Manor are close by, and the city has the Grand Theatre, the University of Wolverhampton and Molineux."],
"Walsall": [
  "The borough is a group of towns. Aldridge, Streetly and Pelsall on the east side are popular with families and border open country. Bloxwich, Willenhall, Darlaston and Brownhills each have their own centre, and Walsall town has the market and the main shops.",
  "Walsall station has trains to Birmingham New Street, and Bloxwich has two stations on the line north. The M6 passes the town at junctions 9 and 10, which puts Birmingham, Wolverhampton and the M5 within easy reach.",
  "Walsall Arboretum is a large Victorian park beside the town centre, Barr Beacon has wide views over the region, and Sutton Park borders Streetly. The New Art Gallery and the Leather Museum reflect the town's history as the home of English saddle making."],
"Staffordshire": [
  "Staffordshire runs from the edge of the Black Country to the Peak District. Stafford is the county town. Lichfield is a cathedral city, Tamworth and Burton upon Trent are busy market and brewing towns, and Stone, Leek, Uttoxeter and Eccleshall are smaller towns with their own high streets. Between them are villages and a lot of open country.",
  "Stafford, Lichfield Trent Valley and Tamworth are on the West Coast Main Line. The M6 runs the length of the county, with the M6 Toll, the A38 and the A50 linking the towns in the south and east.",
  "Cannock Chase is a protected landscape of heath and forest in the middle of the county, and the Roaches and the Staffordshire Moorlands lie beyond Leek. The National Memorial Arboretum, Lichfield Cathedral, Shugborough and Alton Towers are all here."],
"Warwickshire": [
  "Warwick and Leamington Spa sit side by side, one medieval and one Regency. Kenilworth has its castle and a strong demand for family homes. Stratford-upon-Avon draws visitors from around the world. Rugby, Nuneaton and Bedworth in the north of the county offer more for the money, and the villages in between are much sought after.",
  "Warwick, Warwick Parkway and Leamington Spa are on the Chiltern line to Birmingham and London Marylebone. Rugby and Nuneaton are on the West Coast Main Line. The M40 crosses the south of the county, with the M6 and M69 in the north and the A46 joining the two.",
  "Warwick Castle, Kenilworth Castle and the Royal Shakespeare Company's theatres are the best-known attractions. Jephson Gardens in Leamington, the River Avon and the canal network give the county a lot of green space, and the University of Warwick is on the boundary with Coventry."],
};
const BJ_LIVING_HEADS = ["Neighbourhoods", "Getting around", "Out and about"];
function bjLiving(html) {
  const m = /<h1>Estate agents in ([^<]+?)(?: and [^<]+)?<\/h1>/.exec(html); // Stoke's heading adds "and Staffordshire"
  const d = m && BJ_LIVING[m[1]];
  if (!d || html.includes('id="living"')) return html;
  const at = /<h2 id="s\d+">Local prices<\/h2>/.exec(html), toc = /<a href="#s\d+">Local prices<\/a>/.exec(html);
  if (!at || !toc) return html;
  const sec = `<h2 id="living">Living in ${m[1]}</h2>\n` + d.map((t, i) => `<p><b>${BJ_LIVING_HEADS[i]}.</b> ${t}</p>`).join("\n") + "\n";
  return html.replace(at[0], () => sec + at[0]).replace(toc[0], () => `<a href="#living">Living in ${m[1]}</a>` + toc[0]);
}

// ---- /instruct: "Instruct us online". Sends to the existing /register/submit as a seller entry (same sheet tab and
// email to the office), with the extra answers folded into the notes. Nothing is signed here: we reply with our terms. ----
const BJ_INSTRUCT_SITEKEY = typeof RG_SITEKEY === "string" ? RG_SITEKEY : "";
const BJ_INSTRUCT_FORM = `<style>
.bj-fm{background:#fff;border:1px solid #E4DED1;border-radius:22px;padding:28px;margin:22px 0 8px}
.bj-fm fieldset{border:0;padding:0;margin:0 0 22px}.bj-fm legend{font-weight:800;font-size:14px;text-transform:uppercase;letter-spacing:.05em;color:#5B5E66;margin:0 0 12px;padding:0}
.bj-fr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px 16px}
.bj-ff{display:flex;flex-direction:column;gap:6px;min-width:0}.bj-ff.full{grid-column:1/-1}
.bj-ff label{font-weight:600;font-size:15px;color:#181A1F}.bj-ff label i{font-style:normal;font-weight:400;color:#5B5E66}
.bj-ff input,.bj-ff select,.bj-ff textarea{font:inherit;font-size:16px;color:#181A1F;background:#fff;border:1.5px solid #CFC8B9;border-radius:10px;padding:11px 12px;width:100%;min-width:0;box-sizing:border-box}
.bj-ff textarea{min-height:92px;resize:vertical}
.bj-ff input:focus,.bj-ff select:focus,.bj-ff textarea:focus{outline:0;border-color:#1E3A6E;box-shadow:0 0 0 3px rgba(30,58,110,.18)}
.bj-ff em{display:none;font-style:normal;color:#B3261E;font-size:13px}.bj-ff.bad em{display:block}.bj-ff.bad input,.bj-ff.bad select{border-color:#B3261E}
.bj-fc{background:#F6F3EC;border-radius:14px;padding:16px 18px;font-size:14.5px;line-height:1.55;color:#3A3D45;margin:0 0 20px}
.bj-fc label{display:flex;gap:10px;align-items:flex-start;color:#181A1F;font-size:15px;margin-top:10px;cursor:pointer}.bj-fc input{width:18px;height:18px;margin:2px 0 0;flex:none;accent-color:#12213F}
.bj-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.bj-fs{font:inherit;font-weight:700;font-size:17px;background:#C9A66B;color:#181A1F;border:0;border-radius:12px;padding:15px 26px;cursor:pointer}.bj-fs[disabled]{opacity:.6;cursor:wait}
.bj-fs:focus-visible{outline:3px solid #12213F;outline-offset:3px}
.bj-fail{color:#B3261E;font-weight:600;margin:0 0 14px}
.bj-done{text-align:center;padding:34px 16px}.bj-done h2{margin:0 0 10px;font-size:28px}.bj-done p{color:#3A3D45;max-width:520px;margin:0 auto 10px;font-size:17px;line-height:1.55}
.bj-fm [hidden]{display:none!important}
@media (max-width:700px){.bj-fr{grid-template-columns:minmax(0,1fr)}.bj-fm{padding:22px 18px;border-radius:18px}.bj-fs{width:100%}}
</style>
<form class="bj-fm" id="bj-instruct" novalidate>
<fieldset><legend>About you</legend><div class="bj-fr">
<div class="bj-ff full"><label for="bi-name">Your full name</label><input id="bi-name" name="name" required autocomplete="name" maxlength="120"><em>Please tell us your name.</em></div>
<div class="bj-ff"><label for="bi-phone">Phone</label><input id="bi-phone" name="phone" type="tel" required autocomplete="tel" maxlength="40"><em>Please give a phone number.</em></div>
<div class="bj-ff"><label for="bi-email">Email</label><input id="bi-email" name="email" type="email" required autocomplete="email" maxlength="120"><em>Please check the email address.</em></div>
<div class="bj-ff full"><label for="bi-owner">Your link to the property</label><select id="bi-owner" data-extra="Link to the property"><option>I am the owner</option><option>I own it jointly with someone else</option><option>I am an executor or administrator</option><option>I act for the owner (attorney or adviser)</option></select></div>
</div></fieldset>
<fieldset><legend>The property</legend><div class="bj-fr">
<div class="bj-ff full"><label for="bi-address">Address</label><input id="bi-address" name="address" required autocomplete="street-address" maxlength="200"><em>Please give the address.</em></div>
<div class="bj-ff"><label for="bi-town">Town or city <i>(optional)</i></label><input id="bi-town" name="town" maxlength="80"></div>
<div class="bj-ff"><label for="bi-postcode">Postcode</label><input id="bi-postcode" name="postcode" required autocomplete="postal-code" maxlength="12"><em>Please give the postcode.</em></div>
<div class="bj-ff"><label for="bi-type">Type of property</label><select id="bi-type" name="type"><option>Detached house</option><option>Semi-detached house</option><option>Terraced house</option><option>Bungalow</option><option>Flat or maisonette</option><option>Commercial or mixed use</option><option>Land or a development site</option><option>Something else</option></select></div>
<div class="bj-ff"><label for="bi-beds">Bedrooms <i>(optional)</i></label><input id="bi-beds" name="beds" inputmode="numeric" maxlength="3"></div>
<div class="bj-ff full"><label for="bi-occ">Who is in it now?</label><select id="bi-occ" name="occupancy"><option>I live there</option><option>It is empty</option><option>It is let to a tenant</option><option>Someone else lives there</option></select></div>
</div></fieldset>
<fieldset><legend>Your sale</legend><div class="bj-fr">
<div class="bj-ff"><label for="bi-route">How would you like to sell?</label><select id="bi-route" name="route"><option>On the open market</option><option>At auction (launching soon)</option><option>I would like your advice</option></select></div>
<div class="bj-ff"><label for="bi-time">When do you want to be on the market?</label><select id="bi-time" name="timescale"><option>As soon as possible</option><option>Within a month</option><option>In one to three months</option><option>Later, I am planning ahead</option></select></div>
<div class="bj-ff"><label for="bi-val">Have we valued it already?</label><select id="bi-val" data-extra="Valued by us already"><option>No, please arrange a valuation</option><option>Yes</option></select></div>
<div class="bj-ff"><label for="bi-price">Price you are hoping for <i>(optional)</i></label><input id="bi-price" data-extra="Hoping for" inputmode="numeric" maxlength="20" placeholder="£"></div>
<div class="bj-ff"><label for="bi-call">Best time to call <i>(optional)</i></label><input id="bi-call" name="call_time" maxlength="80"></div>
<div class="bj-ff full"><label for="bi-notes">Anything we should know? <i>(optional)</i></label><textarea id="bi-notes" data-notes maxlength="1500"></textarea></div>
</div></fieldset>
<div class="bj-fc">We use what you tell us to contact you about selling this property and to prepare our agreement. See our <a href="/privacy">privacy notice</a>. Sending this form does not commit you to anything.
<label><input type="checkbox" name="marketing" value="yes">Also email me occasional news and market updates (optional)</label></div>
<div class="bj-hp" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>
<div class="cf-turnstile" data-sitekey="${BJ_INSTRUCT_SITEKEY}" data-size="flexible" style="margin:0 0 18px;max-width:340px"></div>
<p class="bj-fail" hidden></p>
<button class="bj-fs" type="submit">Send my instruction</button>
</form>
<div class="bj-fm bj-done" id="bj-instruct-done" hidden tabindex="-1"><h2>Thank you, we have your details</h2><p>We will call you within one working day, then send our agreement for you to read and sign. Nothing is advertised until you have signed it.</p><p>Prefer to talk now? Call ${BJ_TEL} or message us on ${BJ_WA}.</p></div>
<script>(function(){var f=document.getElementById("bj-instruct"),done=document.getElementById("bj-instruct-done");if(!f)return;
f.addEventListener("submit",function(e){e.preventDefault();var ok=true,first=null;
f.querySelectorAll("[required]").forEach(function(i){var w=i.closest(".bj-ff"),v=i.value.trim(),bad=!v||(i.type==="email"&&!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(v));w.classList.toggle("bad",bad);if(bad){ok=false;first=first||i;}});
if(!ok){first.focus();return;}
var btn=f.querySelector(".bj-fs"),fail=f.querySelector(".bj-fail"),fd=new FormData(f),lines=["INSTRUCTION REQUEST (sent from the Instruct us online page)"];
f.querySelectorAll("[data-extra]").forEach(function(i){if(i.value.trim())lines.push(i.getAttribute("data-extra")+": "+i.value.trim());});
var n=f.querySelector("[data-notes]").value.trim();if(n)lines.push("Notes: "+n);
fd.append("notes",lines.join(" | "));fd.append("form","seller");fail.hidden=true;btn.disabled=true;
fetch("/register/submit",{method:"POST",body:fd}).then(function(r){return r.json();}).then(function(j){if(!j.ok)throw new Error(j.error||"error");
f.hidden=true;f.reset();done.hidden=false;done.focus();done.scrollIntoView({block:"center"});
}).catch(function(err){fail.textContent=String(err.message).indexOf("check")>-1?"Please complete the security check and try again.":"Sorry, something went wrong. Please try again, or call 0121 815 0208.";fail.hidden=false;
}).finally(function(){btn.disabled=false;if(window.turnstile)try{window.turnstile.reset(f.querySelector(".cf-turnstile"));}catch(x){}});});})();</script>
<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>`;

const BJ_INSTRUCT_PAGE = { path: "/instruct", title: "Instruct us online: start your sale", h1: "Instruct us online", crumb: "Instruct us online",
  lede: "Ready to sell? Tell us about the property here, at any hour, and we will call you within one working day to get things moving.",
  desc: "Ready to sell your home in Staffordshire or the West Midlands? Instruct Assured Estates online in a few minutes. 1% + VAT, no sale no fee, nothing to pay up front and no tie-in.",
  meta: ["<b>Takes about three minutes</b>", "No obligation"],
  body: BJ2_CSS + `<h2 id="i1">What happens next</h2>
<ol class="bj-pl">
<li><b>We call you</b><span>Within one working day, to check the details and arrange a visit if we have not valued the property yet.</span></li>
<li><b>You get our agreement</b><span>Our <a href="/terms-of-business">terms of business</a> set out the fee and everything else in plain English. You read them and sign only if you are happy.</span></li>
<li><b>We check your identity</b><span>The law requires every estate agent to confirm who they are acting for before marketing starts.</span></li>
<li><b>We get you on the market</b><span>Professional photographs, a floor plan and your premium Rightmove listing, with one named person looking after the sale and an update every Friday.</span></li>
</ol>
<h2 id="i2">Your details</h2>
${BJ_INSTRUCT_FORM}
<h2 id="i4">How we market your home</h2>
<p>Everything in this list is included in the fee.</p>
<ul class="bj-ul">
<li><b>A premium Rightmove listing.</b> A larger advert with more photographs in the search results, so your home stands out from the standard listings around it.</li>
<li><b>Our own website.</b> Your home is advertised there too.</li>
<li><b>Professional photography.</b> Taken by a professional photographer, not on a phone.</li>
<li><b>A floor plan.</b> Measured and drawn for the listing.</li>
<li><b>Accompanied viewings.</b> We show buyers round and tell you what they said.</li>
</ul>
<p><b>Optional extras.</b> Drone footage is available at an extra cost. Ask us and we will give you a price, and nothing is added without your say-so.</p>
<h2 id="i3">What it costs</h2>
<p>Selling a home costs <b>1% + VAT</b> of the sale price, paid on completion. There is nothing to pay up front, no fee if it does not sell and no tie-in. Every figure is on our <a href="/fees">fees page</a>, and our commitments are on <a href="/our-promise">our promise</a>.</p>
<p>Not ready yet? <a href="/sell">Book a free valuation</a> first, with no obligation.</p>`,
  toc: [["i1", "What happens next"], ["i2", "Your details"], ["i4", "How we market your home"], ["i3", "What it costs"]],
  side: [BJ_SIDE_FEES, BJ_SIDE_TALK],
  cta: ["Not ready to instruct yet?", "Start with a free valuation and an honest recommendation.", "Book a free valuation", "/sell"] };
BJ2_PAGES.push(BJ_INSTRUCT_PAGE); BJ_PAGES.push(BJ_INSTRUCT_PAGE);

// ---- /contact: every way to reach us, with opening hours (thanby 13 Dec 2026: Monday to Saturday, 8am to 6pm). ----
const BJ_HOURS_CSS = `<style>.bj-ct{grid-template-columns:repeat(2,minmax(0,1fr))}.bj-ct div{min-width:0}.bj-ct .wide{grid-column:1/-1}.bj-ct span,.bj-ct a{overflow-wrap:anywhere}@media (max-width:760px){.bj-ct{grid-template-columns:minmax(0,1fr)}}.bj-hr{width:100%;max-width:460px;border-collapse:collapse;margin:8px 0 14px;font-size:17px}.bj-hr td{padding:11px 0;border-top:1px solid #E3DED3}.bj-hr tr:first-child td{border-top:0}.bj-hr td:last-child{text-align:right;font-weight:700;color:#12213F}</style>`;
const BJ_CONTACT_PAGE = { path: "/contact", title: "Contact Assured Estates: phone, WhatsApp, email and opening hours", h1: "Contact us", crumb: "Contact us",
  lede: "Call, message or email us. We are open Monday to Saturday, 8am to 6pm, and you can send a message at any hour.",
  desc: "Contact Assured Estates by phone on 0121 815 0208, by WhatsApp or by email. Open Monday to Saturday, 8am to 6pm. Estate agents covering Staffordshire and the West Midlands.",
  meta: ["<b>Open:</b> Monday to Saturday, 8am to 6pm"],
  body: BJ2_CSS + BJ_HOURS_CSS + `<h2 id="c1">Ways to reach us</h2>
<div class="bj-rt bj-ct">
<div><b>Phone</b><span>${BJ_TEL}<br>Answered during opening hours. Calls are recorded.</span></div>
<div><b>WhatsApp</b><span>${BJ_WA} us on the same number. Handy for photos and quick questions.</span></div>
<div class="wide"><b>Email</b><span>${BJ_EM}<br>We reply within one working day.</span></div>
</div>
<h2 id="c2">Opening hours</h2>
<table class="bj-hr"><tbody>
<tr><td>Monday to Saturday</td><td>8am to 6pm</td></tr>
<tr><td>Sunday</td><td>Closed</td></tr>
</tbody></table>
<p>WhatsApp messages, emails and the forms on this website can be sent at any time. Anything that arrives outside opening hours is answered the next day we are open.</p>
<h2 id="c3">What do you need?</h2>
<ul class="bj-ul">
<li><b>A valuation.</b> <a href="/sell">Book a free valuation</a>, with no obligation.</li>
<li><b>To start selling.</b> <a href="/instruct">Instruct us online</a> in about three minutes.</li>
<li><b>To buy.</b> <a href="/register">Register as a buyer</a> and we will contact you when something fits.</li>
<li><b>Fees.</b> Every figure is on our <a href="/fees">fees page</a>.</li>
<li><b>A quick answer.</b> Try the <a href="/faq">frequently asked questions</a>.</li>
<li><b>Something has gone wrong.</b> Our <a href="/complaints">complaints procedure</a> says how we put it right.</li>
</ul>
<h2 id="c4">Where we work</h2>
<p>We do not have a high-street shop. We come to you, across Staffordshire and the West Midlands. See the <a href="/areas">areas we cover</a>.</p>`,
  toc: [["c1", "Ways to reach us"], ["c2", "Opening hours"], ["c3", "What do you need?"], ["c4", "Where we work"]],
  side: [BJ_SIDE_VAL, BJ_SIDE_FEES],
  ld: { "@context": "https://schema.org", "@type": "RealEstateAgent", name: "Assured Estates", url: "https://assuredestates.co.uk/contact", telephone: "+441218150208", email: "enquiries@assuredestates.co.uk",
    openingHoursSpecification: [{ "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"], opens: "08:00", closes: "18:00" }] },
  cta: ["Thinking of selling?", "Start with a free valuation and an honest recommendation.", "Book a free valuation", "/sell"] };
BJ2_PAGES.push(BJ_CONTACT_PAGE); BJ_PAGES.push(BJ_CONTACT_PAGE);
