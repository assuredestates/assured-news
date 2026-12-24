// node build.mjs -> dist/developers-block.js. Goes at the very END of the main Worker script (the last line-start
// "export default " before it becomes "const DV_INNER = "). Prints the length and checksum (a = (a * 31 + code) % 1000000007).
// Pages: /developers (src/developers.html), /off-plan-register (src/register.html), /developers/new-build-prices
// (prices.json, made by prices.py) and /developers/<slug> for each guides/*.json.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const at = (p) => new URL(p, import.meta.url);
const read = (p) => readFileSync(at(p), "utf8").trimEnd();
const h = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/£/g, "&pound;");
const gbp = (n) => "£" + n.toLocaleString("en-GB");
const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/&pound;/g, "£").replace(/&rsquo;/g, "’").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const ld = (o) => JSON.stringify({ "@context": "https://schema.org", ...o }).replace(/</g, "\\u003C");
const ORG = { "@type": "Organization", name: "Assured Estates", url: "https://assuredestates.co.uk/" };
const faqLd = (qa) => ld({ "@type": "FAQPage", mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
const pageFaq = (html) => faqLd([...html.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map((m) => [strip(m[1]), strip(m[2])]));
const PUBLISHED = "2026-12-23";

const prices = JSON.parse(read("prices.json")), towns = prices.towns;
const day = (n) => new Date(Date.UTC(Math.floor(n / 1e4), (Math.floor(n / 100) % 100) - 1, n % 100)).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const LAST = day(prices.last);
const guides = ["how-to-sell-off-plan", "pricing-new-homes", "off-plan-sales-development-finance"].map((s) => JSON.parse(read(`guides/${s}.json`)));
const cards = [{ slug: "new-build-prices", card: "New-build prices by town", blurb: `What new homes have sold for in ${towns.length} towns.` }, ...guides];
const card = (g) => `<li><a href="/developers/${g.slug}"><b>${h(g.card)}</b><span>${h(g.blurb)}</span></a></li>`;
const send = "<script>" + read("src/send.js") + '</script>\n<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>';
const band = `<section class="aec-w"><div class="aec-band"><h2>What would yours <span>sell for?</span></h2><p>Send us your scheme and get a free written price for every home on it, within 72 hours of getting your plans.</p><div class="aec-cta"><a class="aec-b aec-b3" href="/developers#scheme">Price my scheme <span aria-hidden="true" class="aec-ar">&rarr;</span></a><a class="aec-b aec-b2" href="/developers#calculator">Try the calculator</a></div></div></section>`;
const css = `<style>${read("src/guide.css")}</style>`;

function guide(g) {
  const sec = (s) => `<h2>${h(s.h)}</h2>`
    + [...(s.p || []), ...(s.p2 || [])].map((p) => `<p>${h(p)}</p>`).join("")
    + (s.steps ? `<ol>${s.steps.map((x) => `<li>${h(x)}</li>`).join("")}</ol>` : "")
    + (s.list ? `<ul>${s.list.map((x) => `<li>${h(x)}</li>`).join("")}</ul>` : "")
    + (s.table ? `<table class="rs-x"><thead><tr>${s.table.head.map((x) => `<th scope="col">${h(x)}</th>`).join("")}</tr></thead><tbody>${s.table.rows.map((r) => `<tr>${r.map((x) => `<td>${h(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>` : "");
  const main = hero("Guides for developers", h(g.h1), h(g.summary), g.facts)
    + `<section class="aec-w dg">${css}<div class="dg-in">${crumb(g.card)}${g.sections.map(sec).join("")}<h2>Questions developers ask</h2><div class="aec-qs">${g.faq.map(([q, a]) => `<details><summary>${h(q)}</summary><p>${h(a)}</p></details>`).join("")}</div>`
    + `<h2>More for developers</h2><ul class="dg-more">${cards.filter((x) => x.slug !== g.slug).map(card).join("")}</ul>`
    + `<p class="dg-src">Sources: ${g.sources.map(([n, u]) => `<a href="${h(u)}" target="_blank" rel="noopener">${h(n)}</a>`).join("; ")}. Checked in December 2026. General information for England, not legal or financial advice.</p></div></section>` + band;
  return { title: g.title, desc: g.desc, crumb: g.card, main, ld: [pageFaq(main), ld({ "@type": "Article", headline: g.h1, description: g.desc, inLanguage: "en-GB", datePublished: PUBLISHED, dateModified: PUBLISHED, mainEntityOfPage: "https://assuredestates.co.uk/developers/" + g.slug, author: ORG, publisher: ORG })] };
}
function hero(eyebrow, h1, sub, facts) {
  return `<section class="aec-hero"><div class="aec-w"><p class="aec-eb">${eyebrow}</p><h1>${h1}</h1><p class="aec-sub">${sub}</p><ul class="aec-facts dg-f${facts.length}">${facts.map(([b, s]) => `<li><b>${h(b)}</b><span>${h(s)}</span></li>`).join("")}</ul></div></section>`;
}
function crumb(name) { return `<p class="dg-crumb"><a href="/developers">For developers</a> &rsaquo; ${h(name)}</p>`; }

function pricePage() {
  const KINDS = [["D", "Detached"], ["S", "Semi-detached"], ["T", "Terraced"], ["F", "Flat"]];
  const total = towns.reduce((n, t) => n + t.n, 0);
  const rank = (k) => towns.filter((t) => t[k]).sort((a, b) => b[k][1] - a[k][1]);
  const det = rank("D"), semi = rank("S"), top = semi[0], low = semi[semi.length - 1];
  const cell = (t, [k, name]) => `<td data-l="${name}">${t[k] ? `<b>${h(gbp(t[k][1]))}</b><small>${t[k][3]} sold</small>` : '<span class="dg-no">Too few</span>'}</td>`;
  const bars = semi.map((t) => `<div class="dg-bar"><span>${h(t.name)}</span><i style="width:${(t.S[1] / top.S[1] * 100).toFixed(1)}%"></i><b>${h(gbp(t.S[1]))}</b></div>`).join("");
  const faq = [
    ["Which town has the highest new-build prices?", `Of the towns we compared, ${det[0].name}. New detached homes there had a middle price of ${gbp(det[0].D[1])}, and new semi-detached homes ${semi[0].name === det[0].name ? "" : "were highest in " + semi[0].name + " at "}${gbp(semi[0].S[1])}.`],
    ["Where are new semi-detached homes cheapest?", `${low.name}, with a middle price of ${gbp(low.S[1])} for ${low.S[3]} homes sold.`],
    ["Why are the latest months missing homes?", "New homes take longer than others to reach the Land Registry, often many months, because the plot needs a new title. Most of the sales here completed in 2024 and 2025."],
    ["Can I use these figures to price my scheme?", "As a starting point. They are for a whole town and every size of home. Send us your plans and we will price each plot for free."],
  ];
  const main = hero("New-build prices", "What new homes really sell for, <span>town by town.</span>", `Sold prices of ${total.toLocaleString("en-GB")} newly built homes in ${towns.length} towns across Staffordshire and the Midlands.`, [[gbp(top.S[1]), `highest: a new semi in ${top.name}`], [gbp(low.S[1]), `lowest: a new semi in ${low.name}`], [String(towns.length), "towns compared"]])
    + `<section class="aec-w dg">${css}<div class="dg-in dg-wide">${crumb("New-build prices")}<h2>Middle price by type of home</h2><p>Half of the homes sold for more than this and half for less.</p>`
    + `<table class="rs-x dg-t"><thead><tr><th scope="col">Town</th>${KINDS.map(([, n]) => `<th scope="col">${n}</th>`).join("")}</tr></thead><tbody>${towns.map((t) => `<tr id="${t.slug}"><th scope="row"><a href="/house-prices/${t.slug}">${h(t.name)}</a></th>${KINDS.map((k) => cell(t, k)).join("")}</tr>`).join("")}</tbody></table>`
    + `<h2>New semi-detached homes compared</h2><div class="dg-bars">${bars}</div>`
    + `<h2>Questions about these prices</h2><div class="aec-qs">${faq.map(([q, a]) => `<details><summary>${h(q)}</summary><p>${h(a)}</p></details>`).join("")}</div>`
    + `<h2>More for developers</h2><ul class="dg-more">${cards.slice(1).map(card).join("")}</ul>`
    + `<p class="dg-src">Sales of newly built homes from ${day(prices.first)}, as registered by ${LAST}. &ldquo;Too few&rdquo; means fewer than 10 sales, or most of them on one street. Contains HM Land Registry data &copy; Crown copyright and database right 2026. This data is licensed under the Open Government Licence v3.0.</p></div></section>` + band;
  return { title: `New-Build House Prices in ${towns.length} Midlands Towns, 2026`, desc: `What newly built homes have sold for in Birmingham, Stoke-on-Trent, Coventry and ${towns.length - 3} more towns, by type of home, from Land Registry sales.`, crumb: "New-build prices", main, ld: [pageFaq(main)] };
}

const fill = (html, map) => { for (const [k, v] of Object.entries(map)) { if (!html.includes(k)) throw new Error("missing " + k); html = html.replaceAll(k, () => v); } return html; };
const calc = towns.map((t) => ({ s: t.slug, n: t.name, ...Object.fromEntries(["D", "S", "T", "F"].filter((k) => t[k]).map((k) => [k, t[k].slice(0, 3)])) }));
const dev = fill(read("src/developers.html"), { __LAST__: LAST, __GUIDES__: cards.map(card).join(""), __PRICES__: JSON.stringify(calc), __SEND__: send });
const reg = fill(read("src/register.html"), { __COUNT__: String(towns.length), __SEND__: send });
const pages = {
  "/developers": { title: "Sell New Homes Off-Plan: For Developers | Assured Estates", desc: "Building homes in Staffordshire or the Midlands? Get a free written price for every home on your scheme within 72 hours, and sell off-plan. No upfront fee.", crumb: "For developers", main: dev, ld: [pageFaq(dev), ld({ "@type": "Service", name: "Off-plan and new homes sales for developers", serviceType: "New homes estate agency", provider: ORG, areaServed: ["Staffordshire", "West Midlands", "Warwickshire", "Worcestershire", "Shropshire"], url: "https://assuredestates.co.uk/developers" })] },
  "/off-plan-register": { title: "Off-Plan Property Register: Hear First | Assured Estates", desc: "Want to buy off-plan in Staffordshire or the Midlands? Join our free register and we will contact you when a new scheme fits your areas and budget.", crumb: "Off-plan register", main: reg, ld: [pageFaq(reg)] },
  "/developers/new-build-prices": pricePage(),
};
for (const g of guides) pages["/developers/" + g.slug] = guide(g);
for (const [p, x] of Object.entries(pages)) {
  if (x.title.length > 66 || x.desc.length > 160) throw new Error(`${p}: title ${x.title.length}, description ${x.desc.length}`);
  if (/[—–]|__[A-Z]+__/.test(x.main)) throw new Error("dash or placeholder left in " + p);
}
const text = read("src/block.js").replace("__PAGES__", () => JSON.stringify(pages).replace(/<\/script/gi, "<\\/script").replace(/[\u2028\u2029]/g, "")).replace("__DATE__", PUBLISHED) + "\n";
mkdirSync(at("dist/"), { recursive: true });
writeFileSync(at("dist/developers-block.js"), text);
let a = 0; for (const c of text.split("").map((x) => x.charCodeAt(0))) a = (a * 31 + c) % 1000000007;
console.log(Object.keys(pages).length, "pages,", text.length, "chars, checksum", a);
