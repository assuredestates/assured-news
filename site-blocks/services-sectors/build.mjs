// node build.mjs -> dist/services-sectors-block.js. Goes at the very END of the main Worker script, after the last
// line-start "export default " there has been changed to "const SS_INNER = ". Prints length and checksum
// (a = (a * 31 + code) % 1000000007).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { SERVICES, SECTORS, ESG, CONSULT } from "./src/pages.mjs";
const at = (p) => new URL(p, import.meta.url);
const read = (p) => readFileSync(at(p), "utf8").trimEnd();
const h = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const ld = (o) => JSON.stringify({ "@context": "https://schema.org", ...o }).replace(/</g, "\\u003C");
const ORG = { "@type": "Organization", name: "Assured Estates", url: "https://assuredestates.co.uk/" };
const DATE = "2026-12-25";
// Switches. ESG_ON: Thanby 25 Dec 2026 23:45 UTC "get rid of the esg page", "leave it for now" (the code stays; set true to
// bring it back). CONSULT_ON: /consultancy goes live only after Thanby's yes.
const ESG_ON = process.env.ESG_ON === "1", CONSULT_ON = process.env.CONSULT_ON !== "0";
const img = (id, w, hh) => `https://images.unsplash.com/photo-${id}?w=${w}&amp;h=${hh}&amp;q=60&amp;auto=format&amp;fit=crop`;
const css = `<style id="ss-css">${read("src/ss.css")}</style>`;

function hero(pg) {
  const [id, alt] = pg.photo;
  return `<section class="ss-hero"><div class="ss-say"><nav class="sx-crumb" aria-label="You are here"><a href="/">Home</a><span aria-hidden="true">/</span>`
    + (pg.path === "/services" ? "" : `<a href="/services">Our services</a><span aria-hidden="true">/</span>`)
    + `<span>${h(pg.crumb)}</span></nav><p class="ss-eb">${h(pg.eyebrow)}</p><h1>${pg.h1.map((x) => `<span>${h(x)}</span>`).join(" ")}</h1><p class="ss-lede">${h(pg.lede)}</p>`
    + `<nav class="ss-jump" aria-label="On this page">${pg.jump.map(([href, t]) => `<a href="${href}">${h(t)}</a>`).join("")}</nav></div>`
    + `<div class="ss-pic"><img src="${img(id, 1100, 900)}" srcset="${img(id, 600, 400)} 600w, ${img(id, 1100, 900)} 1100w, ${img(id, 1500, 1200)} 1500w" sizes="(max-width:760px) 100vw, 44vw" width="1100" height="900" alt="${h(alt)}" fetchpriority="high" decoding="async"></div></section>`;
}
const card = ([href, b, s, tags]) => {
  const inner = `<b>${h(b)}</b><span>${h(s)}</span>` + (tags ? `<p class="ss-tags">${tags.map((t) => `<em${t === "Coming soon" ? ' class="ss-soon"' : ""}>${h(t)}</em>`).join("")}</p>` : `<i>Find out more <span aria-hidden="true">&rarr;</span></i>`);
  return href ? `<li><a class="ss-card" href="${h(href)}"${href.endsWith(".pdf") ? ' rel="nofollow"' : ""}>${inner}</a></li>` : `<li><div class="ss-card ss-off">${inner}</div></li>`;
};
const group = (g) => `<section class="ss-sec" id="${g.id}"><div class="sx-in"><div class="ss-head"><h2>${h(g.h)}${g.soon ? '<span class="ss-soonp">Launching soon</span>' : ""}</h2>${g.p ? `<p>${h(g.p)}</p>` : "<p></p>"}</div><ul class="ss-cards${[4, 7, 8].includes(g.cards.length) ? " ss-c4" : ""}">${g.cards.map(card).join("")}</ul></div></section>`;
const end = (h2, p, also) => `<section class="ss-end"><div class="sx-in"><div><h2>${h(h2)}</h2><p>${h(p)}</p>${also ? `<p class="ss-also">${also}</p>` : ""}</div><div class="ss-acts"><a class="ss-pri" href="/book-a-valuation">Book a free valuation</a><a href="tel:+441218150208">Call 0121 815 0208</a><a class="ss-wa sx-btn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></div></div></section>`;
const wrap = (inner) => `<div class="ae-page sx ss" id="po2-main" role="main" tabindex="-1">${css}${inner}</div>`;
const crumbLd = (pg) => ld({ "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: "https://assuredestates.co.uk/" }, ...(pg.path === "/services" ? [] : [{ "@type": "ListItem", position: 2, name: "Our services", item: "https://assuredestates.co.uk/services" }])] });

function services(pg) {
  const d = pg.dont;
  const main = wrap(hero(pg) + pg.groups.map(group).join("")
    + `<section class="ss-sec"><div class="sx-in"><div class="ss-box"><div><h2>${h(d.h)}</h2><p>${h(d.p)}</p></div><ul>${d.list.map(([b, s]) => `<li><b>${h(b)}</b>${h(s)}</li>`).join("")}</ul></div></div></section>`
    + end("Not sure which service you need?", "Tell us about the property and we will tell you honestly which route we would choose, and why.", `<a href="/sectors">Property types we sell</a><a href="/sustainability">Sustainability (ESG)</a><a href="/fees">Our fees</a>`));
  const list = ld({ "@type": "ItemList", name: "Assured Estates services", itemListElement: pg.groups.flatMap((g) => g.cards).map(([href, b], n) => ({ "@type": "ListItem", position: n + 1, name: b, url: href.startsWith("/") ? "https://assuredestates.co.uk" + href : href })) });
  return { title: pg.title, desc: pg.desc, crumb: pg.crumb, main, ld: [list] };
}
function sectors(pg) {
  const d = pg.dont;
  const main = wrap(hero(pg) + pg.groups.map(group).join("")
    + `<section class="ss-sec"><div class="sx-in"><div class="ss-box ss-one"><div><h2>${h(d.h)}</h2></div><p>${h(d.p)}</p></div></div></section>`
    + end("Have a property to sell?", "Whatever it is, start with a free valuation and an honest view of the best way to sell it.", `<a href="/services">All our services</a><a href="/which-route">Estate agency or auction?</a><a href="/fees">Our fees</a>`));
  return { title: pg.title, desc: pg.desc, crumb: pg.crumb, main, ld: [] };
}
function esg(pg) {
  const sec = (s) => `<section class="ss-sec" id="${s.id}"><div class="sx-in"><div class="ss-head"><h2 class="ss-kh"><span class="ss-k" aria-hidden="true">${s.k}</span>${h(s.h)}</h2><p>${h(s.p)}</p></div><div class="ss-items">${s.items.map(([b, p]) => `<div class="ss-item"><b>${h(b)}</b><p>${p}</p></div>`).join("")}</div></div></section>`;
  const o = pg.honest;
  const main = wrap(hero(pg) + pg.sections.map(sec).join("")
    + `<section class="ss-sec"><div class="sx-in"><div class="ss-box ss-one"><div><h2>${h(o.h)}</h2></div><p>${h(o.p)}</p></div></div></section>`
    + `<section class="ss-sec" id="questions"><div class="sx-in"><div class="ss-head"><h2>Questions people ask</h2><p></p></div><div class="ss-qs">${pg.faq.map(([q, a]) => `<details><summary>${h(q)}</summary><p>${h(a)}</p></details>`).join("")}</div></div></section>`
    + end("Selling or letting a property?", "We will check its energy rating with you and explain what it means for your sale.", `<a href="/services">All our services</a><a href="/sectors">Property types we sell</a><a href="/lettings/guides/epc-rules-landlords-2030">EPC rules for landlords</a>`));
  const faq = ld({ "@type": "FAQPage", mainEntity: pg.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  const art = ld({ "@type": "WebPage", name: pg.title, description: pg.desc, inLanguage: "en-GB", dateModified: DATE, publisher: ORG });
  return { title: pg.title, desc: pg.desc, crumb: pg.crumb, main, ld: [faq, art] };
}
function consult(pg) {
  const n = pg.not;
  const main = wrap(hero(pg)
    + `<section class="ss-sec" id="what"><div class="sx-in"><div class="ss-head"><h2>What we offer</h2><p>For developers, landlords, investors and anyone weighing up a property decision in Staffordshire and the Midlands.</p></div><div class="ss-items">${pg.offers.map(([b, p]) => `<div class="ss-item"><b>${h(b)}</b><p>${h(p)}</p></div>`).join("")}</div></div></section>`
    + `<section class="ss-sec" id="how"><div class="sx-in"><div class="ss-head"><h2>How it works</h2><p></p></div><ol class="ss-cards ss-steps">${pg.steps.map(([b, s], i) => `<li><div class="ss-card"><i class="ss-n">${i + 1}</i><b>${h(b)}</b><span>${h(s)}</span></div></li>`).join("")}</ol></div></section>`
    + `<section class="ss-sec" id="not"><div class="sx-in"><div class="ss-box"><div><h2>${h(n.h)}</h2><p>We would rather say so now.</p></div><ul>${n.list.map(([b, s]) => `<li><b>${h(b)}</b>${h(s)}</li>`).join("")}</ul></div></div></section>`
    + `<section class="ss-sec" id="questions"><div class="sx-in"><div class="ss-head"><h2>Questions people ask</h2><p></p></div><div class="ss-qs">${pg.faq.map(([q, a]) => `<details><summary>${h(q)}</summary><p>${h(a)}</p></details>`).join("")}</div></div></section>`
    + `<section class="ss-end"><div class="sx-in"><div><h2>Weighing up a property decision?</h2><p>Book a free first call and we will tell you honestly whether we can help.</p><p class="ss-also"><a href="/services">All our services</a><a href="/developers">For developers</a><a href="/landlords-and-investors">Landlords and investors</a></p></div><div class="ss-acts"><a class="ss-pri" href="/contact#enquiry">Ask about consultancy</a><a href="tel:+441218150208">Call 0121 815 0208</a><a class="ss-wa sx-btn" href="https://wa.me/441218150208" target="_blank" rel="noopener">WhatsApp us</a></div></div></section>`);
  const faq = ld({ "@type": "FAQPage", mainEntity: pg.faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
  const svc = ld({ "@type": "Service", name: "Property consultancy", serviceType: "Property consultancy", provider: ORG, areaServed: "Staffordshire and the West Midlands", description: pg.desc });
  return { title: pg.title, desc: pg.desc, crumb: pg.crumb, main, ld: [faq, svc] };
}
if (!CONSULT_ON) SERVICES.groups[0].cards = SERVICES.groups[0].cards.filter((c) => c[0] !== "/consultancy");
const PAGES = { "/services": services(SERVICES), "/sectors": sectors(SECTORS) };
if (ESG_ON) PAGES["/sustainability"] = esg(ESG);
if (CONSULT_ON) PAGES["/consultancy"] = consult(CONSULT);
const ALIAS = ESG_ON ? { "/esg": "/sustainability", "/services-and-sectors": "/services" } : { "/esg": "/services", "/sustainability": "/services", "/services-and-sectors": "/services" };
const noEsg = (t) => ESG_ON ? t : t.replace(/<a href="\/sustainability">Sustainability \(ESG\)<\/a>/g, "");
for (const p of Object.values(PAGES)) p.main = noEsg(p.main);
const ic = (d) => `<span class="nv-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg></span>`;
const MENU = `<a class="nv-l" href="/services" data-b="See our services" data-img="${SERVICES.photo[0]}" data-k="Services and sectors" data-t="Everything we do, in one place">${ic("M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z")}<span><strong>Our services</strong><em>Everything we do, and the property we sell</em></span></a>`
  + (ESG_ON ? "" : "<!--esg-off-->") + `<a class="nv-l" href="/sustainability" data-b="Read more" data-img="${ESG.photo[0]}" data-k="Sustainability" data-t="Environmental, social and governance">${ic("M5 19c0-8 6-14 14-14 0 8-6 14-14 14zM5 19l7-7")}<span><strong>Sustainability (ESG)</strong><em>How we run the business responsibly</em></span></a>`;
const CONSULT_MENU = `<a class="nv-l" href="/consultancy" data-b="Book a free first call" data-img="${CONSULT.photo[0]}" data-k="Consultancy" data-t="Appraisals, pricing and portfolio reviews">${ic("M4 19V9M10 19V5M16 19v-7M22 19H2")}<span><strong>Property consultancy</strong><em>Appraisals, pricing and portfolio reviews</em></span></a>`;
const FOOT_S = [["/sell", "Selling your home"], ["/commercial", "Commercial property"], ["/developers-and-land", "Land and development"], ["/developers", "New homes for developers"], ["/farms-and-land", "Farms, land and smallholdings"], ["/landlords-and-investors", "Landlords selling up"], ["/probate-property-auction", "Probate and inherited homes"], ["/auctions", "Property auctions"], ["/book-a-valuation", "Free valuations"], ["/probate-valuation", "Probate valuations"], ...(CONSULT_ON ? [["/consultancy", "Property consultancy"]] : []), ["/market-reports", "House price reports"], ["/lettings", "Lettings", "Soon"], ["/services", "All our services", "", 1]];
const FOOT_P = [["/sectors#homes", "Houses and flats"], ["/developers", "New-build homes"], ["/landlords-and-investors", "Rental homes and HMOs"], ["/commercial", "Shops, offices and industrial"], ["/guides/commercial-land-and-property-types", "Mixed use"], ["/developers-and-land", "Development sites"], ["/farms-and-land", "Farmland and paddocks"], ["/guides/is-auction-right-for-my-property", "Hard-to-mortgage homes"], ["/sectors", "All property types", "", 1]];
const fl = (a) => a.map(([u, t, soon, all]) => `<li${all ? ' class="ssf-all"' : ""}><a href="${u}">${h(t)}${soon ? `<em>${soon}</em>` : ""}</a></li>`).join("");
const FOOT = `<div class="ssf" aria-label="Services and sectors"><style id="ssf-css">${read("src/footer.css").replace(/\n/g, "")}</style>`
  + `<div class="aef-col ssf-s"><input type="checkbox" id="aef-c6" class="aef-tg" aria-label="Show Services links"><label for="aef-c6" class="aef-h">Services</label><ul>${fl(FOOT_S)}</ul></div>`
  + `<div class="aef-col ssf-p"><input type="checkbox" id="aef-c7" class="aef-tg" aria-label="Show Property we sell links"><label for="aef-c7" class="aef-h">Property we sell</label><ul>${fl(FOOT_P)}</ul></div></div>`;
const MENU_OUT = ESG_ON ? MENU : MENU.slice(0, MENU.indexOf("<!--esg-off-->"));
const AREAS_ON = process.env.AREAS_ON !== "0";
const AREA_GROUPS = [
  ["west-midlands", "West Midlands", [["stourbridge", "Stourbridge"], ["halesowen", "Halesowen"]]],
  ["worcestershire", "Worcestershire", [["worcester", "Worcester"], ["kidderminster", "Kidderminster"], ["redditch", "Redditch"], ["bromsgrove", "Bromsgrove"], ["malvern", "Malvern"], ["evesham", "Evesham"], ["droitwich-spa", "Droitwich Spa"]]],
  ["shropshire", "Shropshire", [["shrewsbury", "Shrewsbury"], ["telford", "Telford"], ["oswestry", "Oswestry"], ["bridgnorth", "Bridgnorth"], ["ludlow", "Ludlow"], ["market-drayton", "Market Drayton"], ["whitchurch", "Whitchurch"]]],
  ["warwickshire", "Warwickshire", [["stratford-upon-avon", "Stratford-upon-Avon"], ["kenilworth", "Kenilworth"], ["bedworth", "Bedworth"]]],
  ["staffordshire", "Staffordshire", [["rugeley", "Rugeley"]]],
];
const MT = "html body section#more-towns:not(#mt1):not(#mt2):not(#mt3)";
const MT_CSS = `${MT}{padding-top:8px}${MT} .mt-g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:32px;margin:36px 0 0;padding:28px 0 0;border-top:1px solid rgba(255,255,255,.16)}`
  + `${MT} .mt-g h3{margin:0 0 12px;font-size:22px;line-height:1.2}${MT} .mt-g h3 a{color:#fff;text-decoration:none;border-bottom:2px solid #F47B20;padding-bottom:2px}`
  + `${MT} .mt-g ul{list-style:none;margin:0;padding:0}${MT} .mt-g li{margin:0;padding:0}${MT} .mt-g li a{display:block;padding:7px 0;color:#D9D6D0;text-decoration:none;font-size:16px}`
  + `${MT} .mt-g a:hover,${MT} .mt-g a:focus-visible{color:#FF9440}`
  + `@media (max-width:1000px){${MT} .mt-g{grid-template-columns:repeat(3,minmax(0,1fr))}}@media (max-width:640px){${MT} .mt-g{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 20px}${MT} .mt-g li a{padding:9px 0}}`;
const AREAS = `<section class="ar-west" id="more-towns"><style id="mt-css">${MT_CSS}</style><div class="sx-in"><div class="ar-wh"><h2>Estate agents in more towns</h2><p>Each town has its own page with local sold prices and our published fees.</p></div><div class="mt-g">`
  + AREA_GROUPS.map(([c, n, towns]) => `<div><h3><a href="/estate-agents-${c}">${n}</a></h3><ul>${towns.map(([t, tn]) => `<li><a href="/estate-agents-${t}">${tn}</a></li>`).join("")}</ul></div>`).join("")
  + `</div></div></section>`;
let src = read("src/block.js").replace("__AREAS__", () => JSON.stringify(AREAS_ON ? AREAS : null)).replace("__CMENU__", () => JSON.stringify(CONSULT_ON ? CONSULT_MENU : null)).replace("__ALIAS__", () => JSON.stringify(ALIAS)).replace("__ESGLINKS__", () => JSON.stringify(ESG_ON)).replace("__FOOT__", () => JSON.stringify(FOOT)).replace("__PAGES__", () => JSON.stringify(PAGES)).replace("__MENU__", () => JSON.stringify(MENU_OUT)).replace("__DATE__", DATE);
src += "\n";
mkdirSync(at("dist/"), { recursive: true });
writeFileSync(at("dist/services-sectors-block.js"), src);
let a = 0; for (let i = 0; i < src.length; i++) a = (a * 31 + src.charCodeAt(i)) % 1000000007;
console.log("ESG_ON", ESG_ON, "CONSULT_ON", CONSULT_ON, "length", src.length, "checksum", a, "pages", Object.keys(PAGES).map((p) => p + " " + PAGES[p].main.length).join(", "));
