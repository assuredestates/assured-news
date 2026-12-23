// node build.mjs -> dist/lettings-block.js. Goes at the very END of the main Worker script (the last line-start
// "export default " before it becomes "const LT_INNER = "). Prints the length and checksum (a = (a * 31 + code) % 1000000007).
// Pages: /lettings (lettings-main.html), /lettings/guides (hub) and /lettings/guides/<slug> for each guides/*.json.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
const here = new URL(".", import.meta.url);
const h = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/£/g, "&pound;");
const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/&pound;/g, "£").replace(/&rarr;/g, "").replace(/&rsquo;/g, "’").replace(/&ldquo;|&rdquo;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const faqLd = (qa) => JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }).replace(/</g, "\\u003C");
const DATES = { "landlord-database-register-rental-property": "2026-12-23", "renters-rights-act-landlords-guide": "2026-12-23", "letting-agent-fees-stoke-on-trent-birmingham": "2026-12-23" };
const articleLd = (g) => JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: g.title.slice(0, 110), description: g.description, inLanguage: "en-GB", datePublished: g.published || DATES[g.slug] || "2026-12-23", dateModified: g.updated || g.published || "2026-12-23", mainEntityOfPage: "https://assuredestates.co.uk/lettings/guides/" + g.slug, author: { "@type": "Organization", name: "Assured Estates", url: "https://assuredestates.co.uk/" }, publisher: { "@type": "Organization", name: "Assured Estates", url: "https://assuredestates.co.uk/" }, about: g.area }).replace(/</g, "\\u003C");
const GROUPS = [["The new rules", ["renters-rights-act-landlords-guide", "landlord-database-register-rental-property", "tenancy-agreement-written-information-landlords", "can-a-landlord-refuse-pets"]], ["Rent, deposits and tenants", ["how-to-increase-rent-section-13", "tenancy-deposit-rules-landlords", "right-to-rent-checks-landlords", "how-to-evict-a-tenant-without-section-21"]], ["Safety and energy", ["landlord-safety-certificates-gas-electrical-alarms", "epc-rules-landlords-2030"]], ["Local rules and costs", ["stoke-on-trent-hmo-rules-landlords", "birmingham-landlord-licensing-selective-hmo", "letting-agent-fees-stoke-on-trent-birmingham"]]];
const FEATURED = ["landlord-database-register-rental-property", "renters-rights-act-landlords-guide", "how-to-increase-rent-section-13", "how-to-evict-a-tenant-without-section-21", "epc-rules-landlords-2030", "stoke-on-trent-hmo-rules-landlords"];
const guides = readdirSync(new URL("guides/", here)).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(readFileSync(new URL("guides/" + f, here), "utf8")));
const CSS = `<style>.lg{padding-top:10px;padding-bottom:10px}.lg-in{max-width:780px;margin:0 auto}.lg h2{font-family:Fraunces,Georgia,serif;font-size:30px;line-height:1.2;margin:38px 0 12px;color:#1E2328}.lg p,.lg li{font-size:17px;line-height:1.65;color:#2B3138}.lg p{margin:0 0 16px}.lg ul,.lg ol{margin:0 0 18px;padding-left:22px}.lg li{margin:0 0 8px}.lg table{width:100%;border-collapse:collapse;margin:8px 0 22px;font-size:15.5px}.lg th,.lg td{text-align:left;padding:11px 10px;border-bottom:1px solid #DDE2E7;vertical-align:top}.lg th{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:#2F4558}.lg-note{background:#F4F6F8;border-left:3px solid #2F4558;padding:16px 18px;margin:0 0 20px}.lg-note b{display:block;margin-bottom:4px;color:#1E2328}.lg-note p{margin:0;font-size:16px}.lg-src{font-size:14.5px;color:#56606A}.lg-src li{font-size:14.5px}.lg-crumb{font-size:14px;color:#56606A;margin:0 0 6px}.lg-list{list-style:none;padding:0;margin:18px 0;display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(260px,1fr))}.lg-list li{border:1px solid #D8DDE2;padding:18px 20px;margin:0;background:#fff}.lg-list li:before{content:none!important}.lg-list a{font-weight:700;font-size:17px;color:#1E2328;text-decoration:none;display:block;margin-bottom:6px}.lg-list a:hover{text-decoration:underline}.lg-list span{font-size:14.5px;line-height:1.5;color:#56606A;display:block}.lg details{border-bottom:1px solid #DDE2E7;padding:14px 0}.lg summary{font-weight:700;font-size:17px;cursor:pointer;color:#1E2328}.lg details p{margin:10px 0 0}@media(max-width:640px){.lg h2{font-size:24px}.lg table{font-size:14.5px}.lg th,.lg td{padding:9px 6px}}</style>`;
const link = (g) => `<li><a href="/lettings/guides/${g.slug}">${h(g.title)}</a><span>${h(g.description)}</span></li>`;
const bySlug = (s) => { const g = guides.find((x) => x.slug === s); if (!g) throw new Error("no guide " + s); return g; };
const band = `<section class="aec-w"><div class="aec-band"><h2>Lettings for landlords, <span>launching soon.</span></h2><p>Register your interest and we will tell you the day our lettings service opens.</p><div class="aec-cta"><a class="aec-b aec-b3" href="/lettings#interest">Register your interest <span aria-hidden="true" class="aec-ar">&rarr;</span></a><a class="aec-b aec-b2" href="/lettings#calculators">Landlord calculators</a></div></div></section>`;
function block(b) {
  if (b.p) return `<p>${h(b.p)}</p>`;
  if (b.list) return `<ul>${b.list.map((x) => `<li>${h(x)}</li>`).join("")}</ul>`;
  if (b.steps) return `<ol>${b.steps.map((x) => `<li>${h(x)}</li>`).join("")}</ol>`;
  if (b.note) return `<div class="lg-note">${b.title ? `<b>${h(b.title)}</b>` : ""}<p>${h(b.note)}</p></div>`;
  if (b.table) return `<table><thead><tr>${b.table.head.map((x) => `<th>${h(x)}</th>`).join("")}</tr></thead><tbody>${b.table.rows.map((r) => `<tr>${r.map((x) => `<td>${h(x)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  throw new Error("unknown block " + Object.keys(b));
}
function guidePage(g) {
  const main = `<section class="aec-hero"><div class="aec-w"><p class="aec-eb">Landlord guides &middot; ${h(g.area)}</p><h1>${h(g.title)}</h1><p class="aec-sub">${h(g.summary)}</p>`
    + `<ul class="aec-facts">${g.key_facts.map((k) => `<li><b>${h(k.value)}</b><span>${h(k.label)}</span></li>`).join("")}</ul></div></section>`
    + `<section class="aec-w lg">${CSS}<div class="lg-in"><p class="lg-crumb"><a href="/lettings">Lettings</a> &rsaquo; <a href="/lettings/guides">Landlord guides</a></p>`
    + g.sections.map((s) => `<h2 id="${h(s.id)}">${h(s.heading)}</h2>` + s.blocks.map(block).join("")).join("")
    + `<h2 id="questions">Questions landlords ask</h2>` + g.faq.map((f) => `<details><summary>${h(f.q)}</summary><p>${h(f.a)}</p></details>`).join("")
    + `<h2 id="more">More for landlords</h2><ul>${g.related.map((r) => `<li><a href="${h(r.href)}">${h(r.title)}</a></li>`).join("")}</ul>`
    + `<h2 id="sources">Sources</h2><ul class="lg-src">${g.sources.map((s) => `<li><a href="${h(s.url)}" target="_blank" rel="noopener">${h(s.name)}</a></li>`).join("")}</ul>`
    + `<p class="lg-src">General information for landlords in England, checked in December 2026. It is not legal or tax advice.</p></div></section>` + band;
  return { title: (g.seo_title || g.title) + " | Assured Estates", desc: g.description, crumb: "Landlord guides", main, ld: faqLd(g.faq.map((f) => [f.q, f.a])), art: articleLd(g) };
}
const pages = {};
let main = readFileSync(new URL("lettings-main.html", here), "utf8");
if (!main.includes("__GUIDE_LINKS__")) throw new Error("guide links placeholder");
main = main.replace("__GUIDE_LINKS__", () => FEATURED.map((s) => link(bySlug(s))).join("\n")).replace("</ul>\n<p><a href=\"/lettings/guides\">", () => "</ul>" + CSS.replace("<style>", "<style>#guides .lg-list{margin-top:22px}") + "\n<p><a href=\"/lettings/guides\">");
const faq = [...main.matchAll(/<details><summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map((m) => [strip(m[1]), strip(m[2])]);
if (faq.length < 5) throw new Error("questions not found");
pages["/lettings"] = { title: "Letting Agents in Staffordshire and the Midlands: Launching Soon | Assured Estates", desc: "Lettings and property management for landlords in Stoke-on-Trent, Birmingham, Staffordshire and the Midlands, launching soon. See our fees and register your interest.", crumb: "Lettings", main, ld: faqLd(faq) };
pages["/lettings/guides"] = { title: "Landlord Guides for Staffordshire and the Midlands | Assured Estates", desc: "Plain guides for landlords in Stoke-on-Trent, Birmingham, Staffordshire and the Midlands: the landlord database, the Renters' Rights Act, letting agent fees and more.", crumb: "Landlord guides",
  main: `<section class="aec-hero"><div class="aec-w"><p class="aec-eb">Landlord guides</p><h1>Guides for landlords in <span>Staffordshire and the Midlands.</span></h1><p class="aec-sub">Plain guides to the rules and the costs of letting a home, checked against GOV.UK.</p></div></section><section class="aec-w lg">${CSS}<p class="lg-crumb"><a href="/lettings">Lettings</a> &rsaquo; Landlord guides</p>${GROUPS.map(([t, list]) => `<h2>${h(t)}</h2><ul class="lg-list">${list.map((x) => link(bySlug(x))).join("")}</ul>`).join("")}</section>` + band,
  ld: JSON.stringify({ "@context": "https://schema.org", "@type": "ItemList", itemListElement: GROUPS.flatMap((g) => g[1]).map((x, i) => ({ "@type": "ListItem", position: i + 1, name: bySlug(x).title, url: "https://assuredestates.co.uk/lettings/guides/" + x })) }).replace(/</g, "\\u003C") };
{ const listed = GROUPS.flatMap((g) => g[1]); for (const g of guides) if (!listed.includes(g.slug)) throw new Error("guide not in a hub group: " + g.slug); }
// --no-rent leaves out the rental valuation page and its button (dist/lettings-block-no-rent.js) until it is approved.
const NO_RENT = process.argv.includes("--no-rent");
const rent = readFileSync(new URL("rent-main.html", here), "utf8");
pages["/lettings/rental-valuation"] = { title: "Free Rental Valuation: What Rent Could I Get? | Assured Estates", desc: "Find out what rent your property could get. Free rental valuations for landlords in Stoke-on-Trent, Birmingham, Staffordshire and the Midlands.", crumb: "Rental valuation", main: rent, ld: faqLd([...rent.matchAll(/<details><summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map((m) => [strip(m[1]), strip(m[2])])) };
if (NO_RENT) { delete pages["/lettings/rental-valuation"]; pages["/lettings"].main = pages["/lettings"].main.replace(/<a class="aec-b aec-b1" href="\/lettings\/rental-valuation">[\s\S]*?<\/a>\n<a class="aec-b aec-b2" href="#interest">Register your interest<\/a>/, '<a class="aec-b aec-b1" href="#interest">Register your interest <span aria-hidden="true" class="aec-ar">&rarr;</span></a>'); if (JSON.stringify(pages).includes("rental-valuation")) throw new Error("rent link left"); }
for (const g of guides) pages["/lettings/guides/" + g.slug] = guidePage(g);
const esc = (s) => JSON.stringify(s, null, 0).replace(/<\/script/gi, "<\\/script").replace(/\u2028|\u2029/g, "");
const src = readFileSync(new URL("src/block.js", here), "utf8");
const text = src.replace("__PAGES__", () => esc(pages)).replace("__DATE__", () => new Date().toISOString().slice(0, 10));
mkdirSync(new URL("dist/", here), { recursive: true });
const sum = (s) => { let a = 0; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) % 1000000007; return a; };
writeFileSync(new URL(NO_RENT ? "dist/lettings-block-no-rent.js" : "dist/lettings-block.js", here), text);
console.log("pages:", Object.keys(pages).length, "| dist/lettings-block.js", text.length, "chars, checksum", sum(text), ", without the last newline", sum(text.replace(/\n$/, "")));
