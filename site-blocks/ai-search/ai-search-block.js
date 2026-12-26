// ==== AI search v2 (26 Dec 2026): fresher /llms.txt and question-and-answer data for AI assistants and search ====
// AS2_ prefix. Wraps the handler above. /llms.txt: replaces the opening summary (business facts, services, fees) and
// adds service and Birmingham neighbourhood links; the town lists from the earlier block are kept. HTML: adds one
// FAQPage + Service JSON-LD to /fees, /auctions, /commercial and /about, worded from facts already shown on those pages.
// Nothing visible changes. To undo: set AS2_ON = false.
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

## Birmingham neighbourhoods

${["edgbaston:Edgbaston", "harborne:Harborne", "moseley:Moseley", "kings-heath:Kings Heath", "erdington:Erdington", "great-barr:Great Barr", "castle-bromwich:Castle Bromwich", "selly-oak:Selly Oak", "bournville:Bournville", "hall-green:Hall Green", "acocks-green:Acocks Green", "kings-norton:Kings Norton", "stechford:Stechford", "sheldon:Sheldon", "boldmere:Boldmere", "four-oaks:Four Oaks", "walmley:Walmley"].map((x) => { const [s, n] = x.split(":"); return `- [Estate agents in ${n}](${AS2_B}/estate-agents-${s})`; }).join("\n")}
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
      if (AS2_FAQ[path] && ct.includes("text/html")) {
        const t = await res.text(), h = new Headers(res.headers); h.delete("content-length");
        return new Response(as2Html(t, path), { status: 200, headers: h });
      }
    } catch (e) {}
    return res;
  }
};
export default AS2_INNER;
// ==== end AI search v2 ====
