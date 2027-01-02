// ---------- Photo variety (2 January 2027) ----------
// Thanby: "same pics being used everywhere". On guides, calculators and local auction pages whose photo was also on other
// pages, this gives the page a photo of its own. It also takes turns with the sold homes in the "Recently sold" rows, which
// showed the same three homes on 80 pages. Town pages keep their own town photo. Sits outermost, so it sees the finished page.
// Each row: [photo on the page now, new photo, new alt text]. If the old photo is not there, nothing happens. OFF SWITCH: PV_ON.
const PV_ON = true;
const PV_SWAP = {
  "/calculators/auction-buying-costs": [["1615469309092-35a9530b2da0", "1611125832047-1d7ad1e8e48f", "A calculator and pen on a red notebook"]],
  "/calculators/auction-or-estate-agent": [["1653478344992-f6766a5c985f", "1703454468485-597564b73321", "A detached red-brick house among autumn trees"]],
  "/calculators/cost-of-selling-a-house": [["1771153607888-b144a86a2d8f", "1761474909885-f363cdbcb1a3", "Red-brick homes with white windows"]],
  "/calculators/rental-yield-calculator": [["1651589198784-5c9ddca3ceee", "1782024743342-32025f4c0000", "A row of Victorian terraced houses under a blue sky"]],
  "/calculators/stamp-duty-calculator": [["1453170274705-39f988a5b1ec", "1642043175009-5997b3a078d8", "A calculator on a desk"]],
  "/guides/after-the-hammer-falls": [["1775883513933-c497c933821d", "1589391886645-d51941baf7fb", "An auction gavel on a white table"]],
  "/guides/auction-basics": [["1618660920685-4505debb785a", "1676181739678-47d76dc38a87", "An auction gavel close up"]],
  "/guides/auction-buyer-fees-compared": [["1584132214649-86e5d5f185c9", "1628872767006-cf4247d1d857", "Pound coins on a white plate"]],
  "/guides/auction-seller-fees-compared": [["1776163656904-d71d1d6aea61", "1628873690006-344e1f0b2b96", "Stacks of pound coins on a wooden table"]],
  "/guides/beware-of-quick-sale-companies": [["1669306021375-51f740968e2c", "1776109205025-e8ed7f730ad0", "Two front doors side by side, one blue and one red"]],
  "/guides/bridging-loans-and-auction-finance": [["1592405747869-6da5c742b1ab", "1699021565888-473cb9491837", "A brick building wrapped in scaffolding"]],
  "/guides/buying-a-home-in-stoke-on-trent": [["1584132214649-86e5d5f185c9", "1572797983231-57de5753975e", "Rows of terraced houses in Stoke-on-Trent from above"]],
  "/guides/buying-a-rural-home-in-staffordshire": [["1629845964841-7e4287c36c71", "1622922218873-6ad3396e1f58", "Rocks and green hills in the Staffordshire Moorlands"]],
  "/guides/buying-commercial-property-use-classes-and-leases": [["1615469309092-35a9530b2da0", "1542081403278-ba5973c25c7a", "An empty office floor with wide windows"]],
  "/guides/capital-gains-tax-when-you-sell": [["1790685648282-50377b02785e", "1648201188793-418f2b9b4b32", "A calculator beside handwritten sums"]],
  "/guides/choosing-an-estate-agent": [["1653478344992-f6766a5c985f", "1792036829813-e84b6e272f84", "A row of brick cottages with climbing plants"]],
  "/guides/choosing-the-right-survey": [["1616874677279-3ef0e41027e5", "1547638600-6a225c984679", "An old brick house with a blue door and leaded windows"]],
  "/guides/coal-mining-searches-stoke-on-trent": [["1584132214649-86e5d5f185c9", "1555356342-45ae4c759e0f", "Stoke-on-Trent from above under a clear sky"]],
  "/guides/commercial-property-costs-tax-and-checks": [["1790685648282-50377b02785e", "1619216083420-6e54b895f730", "Modern buildings against a blue sky"]],
  "/guides/conveyancing-costs-and-delays": [["1771153607888-b144a86a2d8f", "1450101499163-c8848c66ca85", "Signing papers at a table"]],
  "/guides/conveyancing-for-buyers": [["1539081628726-fabb7960a9e0", "1564846824194-346b7871b855", "Going through a contract with a pen"]],
  "/guides/conveyancing-for-sellers": [["1761474910102-8759abf4771b", "1627518788331-b3b7fdaa382f", "Signing a document on a wooden desk"]],
  "/guides/cost-of-holding-an-empty-property": [["1790685648157-7869fa42ecad", "1732983989209-ae2fa3d1a9fc", "A brick house on a street corner"]],
  "/guides/divorce-options-for-the-family-home": [["1642193928196-5d6f07892e53", "1663625318264-695d2d04f11a", "Packed boxes by a window"]],
  "/guides/exchange-and-completion-explained": [["1584132214649-86e5d5f185c9", "1733244766159-f58f4184fd38", "A hand holding keys by an open door"]],
  "/guides/finance-and-tax": [["1654522003210-3a862b908a19", "1703437874457-560d410f82fa", ""]],
  "/guides/first-time-buyer-guide": [["1775883513933-c497c933821d", "1722487631997-cf1e0f92c2c4", "A hand holding a set of house keys"]],
  "/guides/funding-options-at-a-glance": [["1616874677279-3ef0e41027e5", "1768839720849-fef976b3ffff", "A green calculator and a white pen"]],
  "/guides/guide-price-vs-reserve-price": [["1790685648282-50377b02785e", "1767972463877-b64ba4283cd0", "An auction gavel on a dark table"]],
  "/guides/handling-offers": [["1539081628726-fabb7960a9e0", "1642522029691-029b5a432954", "Two people going through an agreement"]],
  "/guides/how-to-buy-a-house-step-by-step": [["1771153607888-b144a86a2d8f", "1609321579345-4a972804c911", "Brick cottages with white windows on a village road"]],
  "/guides/how-to-buy-at-auction-step-by-step": [["1509881511796-3a0c5a059ec1", "1687125373556-31fbade60fdd", "Brick cottages with blue doors around a green"]],
  "/guides/how-to-sell-a-property-fast": [["1790685648157-7869fa42ecad", "1790685648296-edd85ffc4f43", "A village and open fields from above"]],
  "/guides/how-to-sell-your-house-step-by-step": [["1547638599-d4bf222cf5d1", "1623241187960-4a57f68560ea", "A red-brick house covered in wisteria"]],
  "/guides/is-auction-right-for-my-property": [["1790685648157-7869fa42ecad", "1604775567578-712a3acce497", "A street of terraced houses at dusk"]],
  "/guides/landlords-selling-up-2026": [["1453170274705-39f988a5b1ec", "1652953374145-2db436dd01f1", "A tree-lined street of brick terraced houses"]],
  "/guides/leasehold-flats-extra-checks": [["1509881511796-3a0c5a059ec1", "1745354834180-203f6cfc3dd8", "Blocks of flats beside a green"]],
  "/guides/legal-checks": [["1592405747869-6da5c742b1ab", "1521791055366-0d553872125f", ""]],
  "/guides/legal-pack-checklist-for-buyers": [["1642193928196-5d6f07892e53", "1632152133952-98b268dc4b86", "Papers and a pen on a wooden desk"]],
  "/guides/paperwork-before-marketing": [["1615469309844-c6146a57332c", "1643224781823-5a6ed8e0835c", "Filling in a form with a pen"]],
  "/guides/pre-auction-offers-and-unsold-lots": [["1616874677279-3ef0e41027e5", "1763634707223-69ddc2c18273", "A red-brick house behind a garden wall"]],
  "/guides/preparing-your-home-for-viewings": [["1615469309844-c6146a57332c", "1606312321098-190837c01672", "A yellow house with roses around the door"]],
  "/guides/probate-sales-steps-for-executors": [["1547638599-d4bf222cf5d1", "1776757845431-87e426f718a4", "A cottage with tall brick chimneys and roses at the door"]],
  "/guides/questions-to-ask-the-estate-agent": [["1453170274705-39f988a5b1ec", "1753198412280-b4a9729c1c51", "Brick and timber-framed houses behind hedges"]],
  "/guides/red-flags-when-buying": [["1616874677279-3ef0e41027e5", "1606312253676-05aa1d174c1a", "An old brick building covered in ivy"]],
  "/guides/refurbishment-and-development-finance": [["1615469309844-c6146a57332c", "1709880945165-d2208c6ad2ec", "A calculator and plans on a desk"]],
  "/guides/registering-to-bid": [["1676551744102-43f48c6121ff", "1713947503717-b5b1deec8a0d", "A man working at a laptop"]],
  "/guides/residential-and-buy-to-let-mortgages": [["1761474910102-8759abf4771b", "1729855637715-99192904aac5", "A hand holding a bunch of keys"]],
  "/guides/selling": [["1676759527459-f6a622cdcb94", "1732721176854-4d03a05d292f", ""]],
  "/guides/selling-a-development-site-with-planning": [["1698515497507-31ea92e47607", "1642285107312-0bd44c0de456", "Green fields and hedgerows"]],
  "/guides/selling-a-house-during-divorce": [["1653478344992-f6766a5c985f", "1730154838368-c37b1fdebcf6", "Moving boxes and house plants"]],
  "/guides/selling-a-house-flat-or-hmo": [["1547638599-d4bf222cf5d1", "1570006876036-1a475a48a4df", "A row of brick cottages with blue gates"]],
  "/guides/selling-a-house-with-structural-problems": [["1642193928196-5d6f07892e53", "1682431504386-25cf997484ad", "An old brick house with tall chimneys"]],
  "/guides/selling-a-property-that-needs-refurbishment": [["1669306021375-51f740968e2c", "1732721176490-426bbe858bf9", "Old cottages at the end of a brick lane"]],
  "/guides/selling-an-hmo-birmingham": [["1719669753130-38c2245c014b", "1610818647551-866cce9f06d5", "A Birmingham street at dusk"]],
  "/guides/selling-an-inherited-property": [["1776163656904-d71d1d6aea61", "1719318701187-4f118bf4ecdd", "A garden chair outside an old house"]],
  "/guides/selling-land-without-planning": [["1669306021375-51f740968e2c", "1645791498650-2509fad63992", "A wooden fence along a green field"]],
  "/guides/selling-situations": [["1761474910102-8759abf4771b", "1789420909825-f8d59d54b8eb", ""]],
  "/guides/should-i-renovate-before-selling": [["1719669753130-38c2245c014b", "1783587354871-029252330061", "A conservatory on the back of a house"]],
  "/guides/special-conditions-and-hidden-costs": [["1683401456263-c72ac22fe857", "1761207299621-8babf85422f3", "A timber-framed house behind a hedge"]],
  "/guides/stamp-duty-in-england": [["1683401456263-c72ac22fe857", "1709534486708-fb8f94150d0a", "A phone calculator on printed charts"]],
  "/guides/tenants-in-situ-or-vacant-possession": [["1761474910102-8759abf4771b", "1759403478100-92a1acc2d07e", "A red post box on a street of brick houses"]],
  "/guides/traditional-vs-modern-method-auction": [["1596292748295-1ab106b1f5a2", "1636914719120-6e4e07a5ae3d", "Streets of red-roofed houses from above"]],
  "/guides/what-happens-on-auction-day": [["1776163656886-825a1923c743", "1763238638505-76f22e816560", "A quiet high street with white and brick houses"]],
  "/guides/what-is-in-an-auction-legal-pack": [["1578730261175-0f096e896fe0", "1763236606269-605e56dc1381", "White cottages on a village street"]],
  "/guides/what-to-check-at-a-viewing": [["1790685648157-7869fa42ecad", "1659647475972-22674b51e9aa", "A street of painted houses"], ["1547638599-d4bf222cf5d1", "1603196555254-654954281698", "A timber-framed house with a dark front door"]],
  "/lettings/guides/birmingham-landlord-licensing-selective-hmo": [["1596292748295-1ab106b1f5a2", "1773311431955-d435ec296fc2", "Homes in Birmingham with the city skyline behind"]],
  "/lettings/guides/buy-to-let-limited-company-or-own-name": [["1761474910102-8759abf4771b", "1604062215216-f417b2778726", "Rows of terraced rooftops"]],
  "/lettings/guides/deposit-deductions-fair-wear-and-tear": [["1737442886747-9fb768b96ed2", "1685886069739-c1b96bba7953", "House keys hanging in a door"]],
  "/lettings/guides/first-time-landlord-checklist": [["1737442886747-9fb768b96ed2", "1643804926339-e94f0a655185", "A bunch of keys on a wooden table"]],
  "/lettings/guides/furnished-or-unfurnished-letting": [["1584132214649-86e5d5f185c9", "1590151142931-510be840d603", "A stone cottage with a pale green door"]],
  "/lettings/guides/how-to-evict-a-tenant-without-section-21": [["1763729805496-b5dbf7f00c79", "1761509844483-38db3cfab696", "Terraced houses with the town behind"]],
  "/lettings/guides/how-to-give-notice-tenant-guide": [["1763729805496-b5dbf7f00c79", "1624137527136-66e631bdaa0e", "Packed moving boxes"]],
  "/lettings/guides/how-to-increase-rent-section-13": [["1763729805496-b5dbf7f00c79", "1639088654067-8175a8f45ef6", "Streets of homes from above"]],
  "/lettings/guides/joint-tenancies-house-shares-landlords": [["1618660920685-4505debb785a", "1680276553511-ba211ae1527a", "Terraced streets under a pink evening sky"]],
  "/lettings/guides/landlord-database-northamptonshire": [["1639088653566-0434c047faed", "1639088653528-b5854b189c3a", "Streets of homes from above"]],
  "/lettings/guides/landlord-database-register-rental-property": [["1578730261175-0f096e896fe0", "1783858825531-cbd863fc4839", "Brick homes on a quiet estate road"]],
  "/lettings/guides/landlord-database-staffordshire": [["1775883513933-c497c933821d", "1665656447244-94c575421f09", "A moorland pool in Staffordshire"]],
  "/lettings/guides/landlord-inspections-access-notice": [["1763729805496-b5dbf7f00c79", "1677951570313-b0750351c461", "A key in a front door lock"]],
  "/lettings/guides/landlord-ombudsman-decent-homes-dates": [["1763729805496-b5dbf7f00c79", "1784641337381-c51243c1e36c", "Brick homes on an estate road"]],
  "/lettings/guides/landlord-repairs-damp-mould-responsibilities": [["1774156720905-11b4f15b284d", "1642169958347-f163c14ebc6e", "Misty rooftops and trees"]],
  "/lettings/guides/landlord-safety-certificates-gas-electrical-alarms": [["1762523454393-517bd0d99729", "1621983209348-7b5a63f23866", "New brick homes with front doors side by side"]],
  "/lettings/guides/legionella-risk-assessment-landlords": [["1689867373120-355ce130d485", "1666560900588-324c2b398117", "A quiet road of homes in autumn"]],
  "/lettings/guides/let-or-sell-your-house": [["1592405747869-6da5c742b1ab", "1776163656914-70ebd94fe4f4", "A row of brick cottages on a green"]],
  "/lettings/guides/letting-agent-services-compared": [["1618660920685-4505debb785a", "1657991782715-57b6023f332d", "Rows of white terraced houses on a hill"]],
  "/lettings/guides/letting-to-students-ground-4a": [["1689867373120-355ce130d485", "1642721321037-a99fba8b4bc8", "A steep street of terraced houses above the city"]],
  "/lettings/guides/renters-rights-act-landlords-guide": [["1763729805496-b5dbf7f00c79", "1639088653908-f27007196f20", "Streets of homes from above"]],
  "/lettings/guides/renting-a-home-guide-for-tenants": [["1776163656886-825a1923c743", "1604445415362-2a9840bd5ff6", "A bunch of keys on a white table"]],
  "/lettings/guides/renting-to-tenants-benefits-children": [["1762523454393-517bd0d99729", "1642169969290-9e59a497ed95", "Homes among autumn trees from above"]],
  "/lettings/guides/selling-a-house-with-a-tenant": [["1776163656886-825a1923c743", "1732984606700-79232b2be284", "White cottages and a pink house on a village road"]],
  "/lettings/guides/stafford-newcastle-under-lyme-hmo-rules": [["1632301820155-d76aeaab01a5", "1642169953871-6721806dfaf8", "Rows of homes from above in evening light"]],
  "/lettings/guides/stamp-duty-buy-to-let-second-property": [["1592405747869-6da5c742b1ab", "1621983209344-d3152696e84f", "A new brick house with a young tree outside"]],
  "/lettings/guides/stoke-on-trent-hmo-rules-landlords": [["1774156720905-11b4f15b284d", "1660551552588-a86fb2b2e9c2", "The balconies of a block of flats"]],
  "/lettings/guides/tenancy-deposit-rules-landlords": [["1763729805496-b5dbf7f00c79", "1700047614820-0f32080db6f8", "Pound notes on a dark table"]],
  "/lettings/guides/tenant-not-paying-rent-what-landlords-can-do": [["1773665230660-161c58f76c5f", "1703634869882-a5743664565a", "Homes on a quiet lane"]],
  "/lettings/guides/walsall-hmo-licensing-landlords": [["1584132214649-86e5d5f185c9", "1591091421729-01e9cebccfc8", "A block of flats above the trees"]],
  "/property-auction-birmingham": [["1719669753130-38c2245c014b", "1596319412178-4e62171b4b4f", "The Library of Birmingham across the pool in Centenary Square"]],
  "/property-auction-coventry": [["1597585444434-9d80cad08290", "1597585444106-9f9b034b9b53", "A church spire in Coventry city centre"]],
  "/property-auction-leamington-spa": [["1771153607888-b144a86a2d8f", "1688047397637-5fb8b5491e2e", "A clock tower among flowers in Leamington Spa"]],
  "/property-auction-lichfield": [["1775883513933-c497c933821d", "1670483111853-97511f96ab2f", "Lichfield Cathedral from a nearby street"]],
  "/property-auction-staffordshire": [["1629845964841-7e4287c36c71", "1705770669288-366b2e8d6085", "Rocks above green fields in the Staffordshire Moorlands"]],
  "/property-auction-wolverhampton": [["1706608936557-58e29826a511", "1706608936527-b18d91b1b359", "A tram outside Wolverhampton bus station"]],
};
// The sold homes, copied from the cards the site already shows. PV_WM: the ones in the West Midlands.
const PV_SOLD = {
  "downing-street-halesowen": ["The front of the house", "&pound;285,000", "Downing Street, Halesowen", "3 bed house", "Sun room, kitchen with island and garden"],
  "regent-drive-tividale": ["The front of the house", "&pound;360,000", "Regent Drive, Tividale", "4 bed semi-detached house", "Redeveloped by our founders"],
  "foley-street-fenton": ["The front of the house", "&pound;85,000", "Foley Street, Fenton", "2 bed terraced house", "Living room with fireplace and a fitted kitchen"],
  "pitcairn-road-smethwick": ["The front of the house and driveway", "&pound;385,000", "Pitcairn Road, Smethwick", "3 bed semi-detached house", "Redeveloped by our founders"],
  "drayton-road-longton": ["The front of the bungalow", "&pound;120,000", "Drayton Road, Longton", "Semi-detached bungalow", "Driveway, carport, garage and landscaped garden"],
  "century-way-halesowen": ["The living room", "&pound;285,000", "Century Way, Halesowen", "4 bed town house", "Three floors, garage and garden"],
  "market-street-longton-3-bed": ["The fitted kitchen", "&pound;95,000", "Market Street, Longton", "3 bed flat", "Sold to a private investor"],
  "cradley-park-road-netherton": ["The front of the house and its garden", "&pound;220,000", "Cradley Park Road, Netherton, Dudley", "Terraced house", "Landscaped garden and garden room"],
  "market-street-longton-1-bed": ["The living room and its bay window", "&pound;80,000", "Market Street, Longton", "1 bed flat", "Guide price achieved"],
  "shenstone-valley-road-halesowen": ["The front of the house", "&pound;315,000", "Shenstone Valley Road, Halesowen", "3 bed semi-detached house", "Redeveloped by our founders"],
};
const PV_WM = ["downing-street-halesowen", "regent-drive-tividale", "pitcairn-road-smethwick", "century-way-halesowen", "cradley-park-road-netherton", "shenstone-valley-road-halesowen"];
const pvCard = (k) => { const [alt, price, street, meta, g] = PV_SOLD[k]; return '<li class="hx-ours-card"><a href="/sold/' + k + '"><div class="hx-ours-img"><img src="/sold-media/' + k + '/01-s.jpg" alt="' + alt + '" loading="lazy" width="800" height="600"><span class="hx-ours-tag">Sold</span></div><p class="hx-sold-price">' + price + '</p><p class="hx-sold-st">' + street + '</p><p class="hx-sold-meta">' + meta + '</p><p class="hx-ours-g">' + g + "</p></a></li>"; };
function pvHash(s) { let a = 7; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) % 1000000007; return a; }
// Three different homes for a page, always the same three for the same page.
function pvThree(path, list) { const h = pvHash(path), n = list.length, a = h % n, b = (a + 1 + (Math.floor(h / n) % (n - 1))) % n, rest = list.filter((x, i) => i !== a && i !== b); return [list[a], list[b], rest[Math.floor(h / 97) % rest.length]]; }
const PV_ROW = /(<ul class="hx-ours-grid hx-ours-3">)([\s\S]*?)(<\/ul>)/;
function pvPage(h, path) {
  for (const [was, now, alt] of PV_SWAP[path] || []) {
    if (!h.includes("photo-" + was)) continue;
    h = h.replace(/<img\b[^>]*>/g, (t) => (t.includes("photo-" + was) && alt ? t.replace(/\balt="[^"]*"/, () => 'alt="' + alt + '"') : t)).split("photo-" + was).join("photo-" + now);
  }
  const m = PV_ROW.exec(h);
  if (m) {
    const has = [...m[2].matchAll(/href="\/sold\/([\w-]+)"/g)].map((x) => x[1]).join(" ");
    const list = has === "downing-street-halesowen drayton-road-longton foley-street-fenton" ? Object.keys(PV_SOLD) : has === "downing-street-halesowen century-way-halesowen cradley-park-road-netherton" ? PV_WM : null;
    if (list) h = h.slice(0, m.index) + m[1] + pvThree(path, list).map(pvCard).join("") + m[3] + h.slice(m.index + m[0].length);
  }
  return h;
}
export default Object.assign({}, PV_PREV, {
  async fetch(request, env, ctx) {
    const res = await PV_PREV.fetch(request, env, ctx);
    try {
      if (!PV_ON || request.method !== "GET" || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html")) return res;
      const path = new URL(request.url).pathname.replace(/(.)\/+$/, "$1");
      if (!/^\/(guides|lettings|calculators|estate-agents-|property-auction-)/.test(path)) return res;
      const h = await res.clone().text(), out = pvPage(h, path);
      if (out === h) return res;
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: 200, statusText: res.statusText, headers: hd });
    } catch (e) { return res; }
  },
});
// ---------- end of Photo variety ----------
