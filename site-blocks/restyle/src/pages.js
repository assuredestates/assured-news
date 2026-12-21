// ---- Resources hub (/guides) and News pages in the new look ----
const RS_PG = true;
const RP = { stoke: "1584132214649-86e5d5f185c9", birmingham: "1719669753130-38c2245c014b", solihull: "1697055783300-c9b593501aa7", coventry: "1597585444434-9d80cad08290", wolverhampton: "1706608936557-58e29826a511", walsall: "1653478344992-f6766a5c985f", staffordshire: "1629845964841-7e4287c36c71", warwick: "1698515497507-31ea92e47607", lichfield: "1775883513933-c497c933821d", sutton: "1642193928196-5d6f07892e53", leamington: "1771153607888-b144a86a2d8f", house: "1732721176814-c0bc82db3971", street: "1632301820155-d76aeaab01a5" , terrace: "1562235366-71082ae38803", estate: "1710883727427-59d1ccc368fa", newroad: "1710883727433-7ab092fcfb88", doors: "1779372371965-25140f06eecb", keys: "1737442886747-9fb768b96ed2", door: "1607900840367-a83dcd63296d", row: "1732721176808-e01cde012bc9", bay: "1595751100377-9954f1f99bad", aerial: "1790685648282-50377b02785e", doors2: "1776109205025-e8ed7f730ad0", brickst: "1780554193584-2e4da0bd7b36", redsemi: "1596292748295-1ab106b1f5a2", newhome: "1710883727434-01c65fc14c76", vterrace: "1547638599-d4bf222cf5d1", bluedoors: "1654522003210-3a862b908a19", reddoor: "1578730261175-0f096e896fe0", brickrow: "1761474910102-8759abf4771b", lane: "1763236685771-5344bc239601", close: "1784641337755-52a47cb15214", green: "1776163656886-825a1923c743", newhome2: "1710883727446-0bf5692fd709", green2: "1776163656904-d71d1d6aea61", newhome3: "1710883727426-0c9e50a5824a", brickwall: "1761474911445-3e5b46b50f3f", brum1: "1741846562658-833add670241", brum2: "1615469309844-c6146a57332c", brum3: "1610818648166-c25a926453fb", brum4: "1587995430048-dff2c324ce2f", culdesac: "1783858825531-cbd863fc4839", hillrow: "1762523454393-517bd0d99729"};
const RP_CAT = [[/auction/i, "row"], [/landlord|rent|let/i, "terrace"], [/mortgage|lend/i, "keys"], [/interest|rate|bank/i, "doors"], [/price/i, "brickst"], [/market|survey/i, "aerial"], [/rule|law|tax|budget/i, "door"]];
const RP_TOWN = [[/stoke|burslem|hanley|longton|tunstall|fenton/i, "stoke"], [/birmingham/i, "birmingham"], [/solihull/i, "solihull"], [/coventry/i, "coventry"], [/wolverhampton/i, "wolverhampton"], [/walsall/i, "walsall"], [/lichfield/i, "lichfield"], [/sutton/i, "sutton"], [/leamington/i, "leamington"], [/warwick/i, "warwick"], [/stafford/i, "staffordshire"]];
const RP_ROT = ["estate", "bay", "doors2", "newroad", "terrace", "row", "culdesac", "brum2", "green2", "brum3"];
function rpKey(text, n) {
  for (const [re, k] of RP_TOWN) if (re.test(text)) return k;
  for (const [re, k] of RP_CAT) if (re.test(text)) return k;
  return RP_ROT[(n || 0) % RP_ROT.length];
}
function rpImg(key, cls, big, eager) {
  const u = "https://images.unsplash.com/photo-" + RP[key] + "?q=72&auto=format&fit=crop&w=";
  const ws = big ? [800, 1200, 1600, 2000] : [480, 800, 1200];
  return '<img class="' + cls + '" src="' + u + ws[1] + '" srcset="' + ws.map((w) => u + w + " " + w + "w").join(", ") + '" sizes="' + (big ? "100vw" : "(max-width:700px) 100vw, 400px") + '" alt=""' + (eager ? ' fetchpriority="high"' : ' loading="lazy"') + ">";
}
const RS_HUB_TOOLS = [
  ["/calculators", "Tools", "Calculators", "Stamp duty, the cost of selling, auction costs and rental yield."],
  ["/price-guide", "Data", "Sold prices near you", "Every recorded sale on your street, from HM Land Registry."],
  ["/instant-valuation", "Tools", "Instant online valuation", "A price range for your home in under a minute."],
  ["/market-reports", "Data", "House price reports", "Prices and trends for every town and postcode we cover."],
  ["/news", "Weekly", "Property news", "The week's property news and what it means for you."],
  ["/sold", "Results", "Recently sold", "Homes and commercial property we have sold."],
  ["/faq", "Answers", "Questions we are asked", "Fees, timescales, viewings and auctions in plain English."],
  ["/glossary", "Answers", "Property jargon explained", "From completion to vacant possession, in one line each."],
];
function rsHub(h, p) {
  if (!RS_PG || p !== "/guides") return h;
  const m = /<section class="hero3">[\s\S]*?<\/section>/.exec(h);
  if (!m) return h;
  const old = m[0];
  const q = /<div class="qbox">[\s\S]*?<div class="qres" id="gr"><\/div><\/div>/.exec(old);
  const pop = /<div class="pop">[\s\S]*?<\/div>/.exec(old);
  const n = (/<div class="stamp"><b>(\d+)<\/b>/.exec(old) || [])[1] || "";
  const arrow = '<svg viewBox="0 0 40 12" aria-hidden="true"><path d="M0 6h38M33 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';
  const hero = '<section class="hb-hero">' + rpImg("street", "hb-bg", true, true) + '<div class="hb-in"><nav class="hb-crumbs" aria-label="Breadcrumb"><a href="/">Home</a><span>/</span>Resources</nav>' +
    '<p class="hx-eyebrow">Resources</p><h1>Guides, tools and prices in one place</h1>' +
    '<p class="hb-sub">' + (n ? n + " plain-English guides" : "Plain-English guides") + ", calculators, sold prices for your street and the week's property news. All free, and written by our own team.</p>" +
    (q ? q[0] : "") + (pop ? pop[0] : "") + "</div></section>" +
    '<section class="hb-tools"><div class="wrap"><div class="hb-tools-head"><p class="hb-k">Tools and data</p><h2>Work it out for yourself</h2></div><div class="hb-grid">' +
    RS_HUB_TOOLS.map((t) => '<a class="hb-tool" href="' + t[0] + '"><small>' + t[1] + "</small><b>" + t[2] + "</b><span>" + t[3] + "</span>" + arrow + "</a>").join("") + "</div></div></section>";
  h = h.replace(old, () => hero).replace("<main>", '<main class="hb">');
  // photos on the four "where are you starting from" cards
  const a = h.indexOf('<div class="who">');
  if (a >= 0) {
    const b = h.indexOf("</section>", a);
    const ph = { w1: "doors", w2: "bay", w3: "terrace", w4: "row" };
    h = h.slice(0, a) + h.slice(a, b).replace(/<div class="wcard (w[1-4])">/g, (x, w) => x + rpImg(ph[w], "hb-ph")) + h.slice(b);
  }
  return h;
}
function rsNews(h, p) {
  if (!RS_PG || !/^\/news(\/|$)/.test(p) || h.indexOf('<div class="nw">') < 0) return h;
  if (p === "/news") {
    h = h.replace(/<section class="nw-lead"><div>([\s\S]*?<a href="(\/news\/[^"#]+)")/, (x, rest, href) => '<section class="nw-lead nx-lead"><a class="nx-fig" href="' + href + '" tabindex="-1" aria-hidden="true">' + rpImg("street", "nx-img", true, true) + "</a><div>" + rest);
    h = h.replace(/(<li><a href="\/news\/[^"#]+#[^"]+">)(<small>([^<]*)<\/small>)/g, (x, a, s, cat) => a + rpImg(rpKey(cat, 0), "nx-img") + s);
  }
  if (p === "/news" || p === "/news/guides") {
    let i = 0;
    h = h.replace(/(<li><a href="\/news\/[^"]+">)(<span class="nw-k">([^<]*)<\/span>)/g, (x, a, s, k) => a + rpImg(rpKey(k, i++ + 1), "nx-img") + s);
    return h.replace('<div class="nw">', '<div class="nw nx">');
  }
  // an edition or article: a photo under the summary where the page has none of its own
  if (h.indexOf('<article class="nw-art">') >= 0 && h.indexOf('class="nw-img"') < 0) {
    const t = (/<h1>([^<]*)<\/h1>/.exec(h) || [])[1] || "";
    h = h.replace(/(<p class="nw-sum">[\s\S]*?<\/p>)/, (x) => x + rpImg(rpKey(t, 0), "nw-img nx-top", true, true));
  }
  return h.replace('<div class="nw">', '<div class="nw nx-a">');
}
// ---- photo band on pages that had no picture (thanby 21 Dec 2026 "add more poctures from unsplash"). Inserted before <main>, nothing moved. ----
const RS_TOPS = { "/guides/selling": "redsemi", "/guides/buying": "newhome", "/guides/auction-basics": "vterrace", "/guides/finance-and-tax": "bluedoors", "/guides/legal-checks": "reddoor", "/guides/selling-situations": "brickrow", "/guides/commercial-land-and-property-types": "brum1", "/faq": "lane", "/price-guide": "close", "/which-route": "hillrow", "/our-promise": "green", "/buy": "newhome2", "/landlords-and-investors": "brum4", "/developers-and-land": "newhome3", "/instant-valuation": "brickwall" };
function rsTop(h, p) {
  const k = RS_PG && RS_TOPS[p];
  if (!k || h.indexOf('<main><div class="wrap">') < 0 || h.indexOf('class="pt-band"') >= 0) return h;
  return h.replace('<main><div class="wrap">', () => '<div class="pt-band">' + rpImg(k, "pt-img", true, true) + '</div><main><div class="wrap">');
}
// ---- wording (thanby, 21 Dec 2026): "we reply" in place of "a real person replies"; no "honest", "honestly" about ourselves ----
const RS_WORDS = [
  [/Staffordshire, the West Midlands or Warwickshire/g, "Staffordshire or the Midlands"],
  [/Staffordshire or the West Midlands/g, "Staffordshire or the Midlands"],
  [/Staffordshire, (?:the )?West Midlands and Warwickshire/g, "Staffordshire and the Midlands"],
  [/Staffordshire and the West Midlands/g, "Staffordshire and the Midlands"],
  [/Staffordshire (&amp;|&|\\u0026) (?:the )?West Midlands/g, "Staffordshire $1 the Midlands"],
  [/We have sold prices for Staffordshire and the Midlands\. /g, "We have sold prices for Staffordshire and the Midlands. "],
  [/\b(tell you) honestly\b/g, "$1"],
  [/\b([Aa])n honest recommendation\b/g, "$1 clear recommendation"],
  [/\b([Oo]ur) honest (recommendation|view)\b/g, "$1 $2"],
  [/\ban honest view\b/g, "our view"],
  [/\ba free, honest view\b/g, "a free view"],
  [/\bthe same honest view\b/g, "the same view"],
  [/\b([Aa])n honest written valuation\b/g, "$1 written valuation"],
  [/\b([Aa])n honest valuation\b/g, "$1 realistic valuation"],
  [/\b([Aa])n honest number\b/g, "$1 realistic number"],
  [/\bHonest feedback\b/g, "Feedback"],
  [/\bhonest feedback\b/g, "feedback"],
  [/\bClear fees, honest advice\b/g, "Clear fees, clear advice"],
  [/\bWhatsApp a(?:\s|&nbsp;)+real(?:\s|&nbsp;)+person\b/g, "WhatsApp us"],
  [/\bhonest valuations\b/g, "written valuations"],
  [/\bfees and honest advice\b/g, "fees and clear advice"],
  [/\bA real person replies\b/g, "We reply"],
  [/\ba real person replies\b/g, "we reply"],
  [/\bA real person will reply\b/g, "We will reply"],
  [/\ba real person will reply\b/g, "we will reply"],
  [/\bA real person, the same day\b/g, "A reply the same day"],
];
function rsWords(h) {
  if (!RS_PG || !/honest|real person|West Midlands|We reply/.test(h)) return h;
  for (const [re, to] of RS_WORDS) h = h.replace(re, to);
  return h;
}
// ---- end Resources hub and News ----
