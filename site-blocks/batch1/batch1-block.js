// ---------- Batch one: FAQ, glossary, Our promise, accessibility, four guides, mortgage calculator ----------
// Thread "Beat James du Pavey's website", December 2026. DRAFT until the owner approves the preview pictures.
// New pages are built from an existing guide page (same header, footer and styles), like the legal and Stoke pages.
// Facts checked 13 December 2026: GOV.UK stamp duty rates (first-time buyer relief), Lifetime ISA and First Time
// Buyer ISA (government response, 28 October 2026), Your First Home (GOV.UK, 3 November 2026), home buying and selling
// reform roadmap (19 June 2026), general binding rules for small sewage discharges. Our own fees and promises are
// the ones already on /fees, /sell and /estate-agency. Nothing here names a competitor.
const BJ_TEMPLATE = "/guides/landlords-selling-up-2026";
const BJ_ORIGIN = "https://assuredestates.co.uk";
const BJ_DATE = "13 December 2026";
const BJ_ISO = "2026-12-13";
const BJ_TEL = '<a href="tel:+441218150208">0121 815 0208</a>';
const BJ_WA = '<a href="https://wa.me/441218150208">WhatsApp</a>';
const BJ_EM = '<a href="mailto:enquiries@assuredestates.co.uk">enquiries@assuredestates.co.uk</a>';

const BJ_CSS = `<style>
.bj-jump{display:flex;flex-wrap:wrap;gap:8px;margin:22px 0 4px}
.bj-jump a{background:#fff;border:1px solid #E3DED3;border-radius:999px;padding:8px 14px;font-weight:600;font-size:15px;color:#181A1F;text-decoration:none}
.bj-jump a:hover{border-color:#12213F}
.bj-az a{min-width:40px;text-align:center;padding:8px 0}
.bj-body h2{font-size:30px;line-height:1.15;font-weight:800;letter-spacing:-.02em;margin:44px 0 6px;color:#181A1F;scroll-margin-top:96px}
.bj-body h3{font-size:19px;line-height:1.35;font-weight:700;margin:26px 0 6px;color:#181A1F;scroll-margin-top:96px}
.bj-body p{font-size:17px;line-height:1.6;margin:0 0 12px;color:#181A1F}
.bj-body a{color:#1E3A6E;text-decoration:underline;text-underline-offset:2px}
.bj-q{border-top:1px solid #E3DED3;padding:2px 0 6px}
.bj-q:first-of-type{border-top:0}
.bj-gl{margin:0;padding:0}
.bj-gl div{display:grid;grid-template-columns:230px minmax(0,1fr);gap:6px 24px;padding:14px 0;border-top:1px solid #E3DED3;scroll-margin-top:96px}
.bj-gl dt{font-weight:700;font-size:17px;line-height:1.45;color:#181A1F}
.bj-gl dd{margin:0;font-size:17px;line-height:1.6;color:#181A1F}
.bj-pl{list-style:none;margin:8px 0 0;padding:0;counter-reset:bjp}
.bj-pl li{position:relative;counter-increment:bjp;padding:20px 0 20px 62px;border-top:1px solid #E3DED3}
.bj-pl li:before{content:counter(bjp);position:absolute;left:0;top:20px;width:42px;height:42px;border-radius:50%;background:#12213F;color:#E2C892;font-weight:800;font-size:18px;display:flex;align-items:center;justify-content:center}
.bj-pl b{display:block;font-size:20px;line-height:1.3;margin:0 0 4px}
.bj-pl span{display:block;font-size:17px;line-height:1.6;color:#181A1F}
.bj-ck{list-style:none;margin:6px 0 0;padding:0}
.prose ul.bj-ck li,.bj-ck li{position:relative;margin:0;padding:9px 0 9px 34px;font-size:17px;line-height:1.55;border-top:1px solid #E3DED3}
.prose ul.bj-ck li:first-child,.bj-ck li:first-child{border-top:0}
.prose ul.bj-ck li:before,.bj-ck li:before{content:"";position:absolute;left:0;top:12px;width:18px;height:18px;border:2px solid #12213F;border-radius:5px;box-sizing:border-box}
.prose ul.bj-ck li small,.bj-ck li small{display:block;font-size:15px;line-height:1.5;color:#5B5E66;margin-top:2px}
.bj-tb{width:100%;border-collapse:collapse;font-size:16px;margin:10px 0 6px}
.bj-tb th,.bj-tb td{text-align:left;padding:11px 12px;border-bottom:1px solid #E3DED3;vertical-align:top;line-height:1.5}
.bj-tb th{font-size:14px;color:#5B5E66;font-weight:600}
.bj-src{font-size:14px;color:#5B5E66;margin:8px 0 0}
@media (max-width:700px){.bj-gl div{grid-template-columns:1fr;gap:2px;padding:12px 0}.bj-body h2{font-size:26px;margin-top:36px}.bj-pl li{padding-left:54px}.bj-tb{display:block;overflow-x:auto;font-size:15px}}
@media print{.bj-ck li:before{border-color:#000}}
</style>`;

const BJ_SIDE_VAL = '<div class="box"><h3>Free valuation</h3><p>A written valuation within one working day, from sold prices near you. No obligation.</p><a class="btn block" href="/sell">Request my free valuation</a></div>';
const BJ_SIDE_FEES = '<div class="feebox"><div><b>Estate agency</b>1% + VAT, paid on completion. No sale, no fee. No buyer fee (ID checks £50 + VAT per purchase).</div><div><b>Auction (launching soon)</b>1.5% + VAT for sellers and buyers, minimum £2,000 + VAT.</div></div>';
const BJ_SIDE_TALK = `<div class="box"><h3>Talk to us</h3><p>Call ${BJ_TEL}, message us on ${BJ_WA} or email ${BJ_EM}.</p><a class="btn block" href="https://wa.me/441218150208">WhatsApp us</a></div>`;
const BJ_SIDE_BUY = '<div class="box"><h3>Looking to buy?</h3><p>Tell us what you want and we will contact you when a matching home comes up. Buyers pay us no fee on the open market, only £50 + VAT (£60) per purchase for ID checks.</p><a class="btn block" href="/register">Register as a buyer</a></div>';

// Cards for "Related guides". New guides carry a read time and level; existing guides show a plain link line.
const BJ_CARDS = {
  "how-to-buy-a-house-step-by-step": ["How to buy a house step by step", "From budget to keys: each stage of an open-market purchase.", "5 min read", "Beginner"],
  "first-time-buyer-guide": ["First-time buyers: a plain-English guide", "Deposits, the help on offer, stamp duty relief and your first offer.", "5 min read", "Beginner"],
  "buying-a-rural-home-in-staffordshire": ["Buying a rural home in Staffordshire", "Drainage, water, heating, access and the checks a town house never needs.", "4 min read", "Intermediate"],
  "questions-to-ask-an-estate-agent": ["Questions to ask any estate agent", "A checklist to take to every valuation, whoever you choose.", "3 min read", "Beginner"],
  "what-to-check-at-a-viewing": ["What to check at a viewing", "A room-by-room list for a first and second viewing."],
  "conveyancing-for-buyers": ["Conveyancing for buyers", "What your solicitor does between the offer and the keys."],
  "residential-and-buy-to-let-mortgages": ["Residential and buy-to-let mortgages", "How lenders decide what you can borrow."],
  "stamp-duty-in-england": ["Stamp Duty in England", "The rates, the reliefs and when the tax is paid."],
  "buying-a-home-in-stoke-on-trent": ["Buying a home in Stoke-on-Trent", "The six towns, the wider area and the local checks."],
  "coal-mining-searches-stoke-on-trent": ["Coal mining searches in Stoke-on-Trent", "Why the mining search matters here and how to read it."],
  "choosing-an-estate-agent": ["Choosing an estate agent", "What to compare beyond the valuation figure."],
  "how-to-sell-your-house-step-by-step": ["How to sell your house step by step", "Eight steps from valuation to completion."],
  "is-auction-right-for-my-property": ["Is auction right for my property?", "When auction suits a sale, and when the open market is better."],
};
function bjCard(slug) {
  const c = BJ_CARDS[slug];
  const foot = c[2] ? `<span>${c[2]}</span><span>·</span><span>${c[3]}</span>` : "<span>Read the guide &rarr;</span>";
  return `<a class="card" href="/guides/${slug}"><h3>${c[0]}</h3><p>${c[1]}</p><div class="foot">${foot}</div></a>`;
}

// One builder for guides and for the stand-alone pages. A page has: path, title, h1, crumbs, lede, meta, desc,
// body (HTML) and toc ([id, label] pairs), or sections ([heading, html] pairs) from which both are made.
function bjMain(p) {
  const secs = p.sections || [];
  const body = p.body || secs.map(([h, b], i) => `<h2 id="s${i + 1}">${h}</h2>\n${b}`).join("\n");
  const toc = (p.toc || secs.map(([h], i) => ["s" + (i + 1), h])).map(([id, t]) => `<a href="#${id}">${t}</a>`).join("");
  const crumbs = p.guide
    ? `<a href="/">Home</a><span>/</span><a href="/guides/">Guides</a><span>/</span><a href="/guides/${p.cat[0]}">${p.cat[1]}</a><span>/</span>${p.crumb}`
    : `<a href="/">Home</a><span>/</span>${p.crumb}`;
  const related = p.related ? `<section class="related"><h2>Related guides</h2><div class="grid">${p.related.map(bjCard).join("")}</div></section>` : "";
  const cta = p.cta || ["Thinking of selling?", "Start with a free valuation and an honest recommendation.", "Book a free valuation", "/sell"];
  return `<main><div class="wrap">
<div class="crumbs">${crumbs}</div>
<div class="layout"><article>
<h1>${p.h1 || p.title}</h1>
<p class="lede">${p.lede}</p>
<div class="meta">${p.meta.map((m) => `<span>${m}</span>`).join("")}</div>
${p.top || ""}
<div class="${p.guide ? "prose" : "bj-body"}">${body}</div>
${related}
</article>
<aside class="side">
${p.side.join("\n")}
<div class="box toc"><h3 style="font-size:18px">${p.guide ? "In this guide" : "On this page"}</h3>${toc}</div>
</aside></div></div><div class="wrap"><div class="cta"><div><h2>${cta[0]}</h2><p>${cta[1]}</p></div><a class="btn" href="${cta[3]}">${cta[2]}</a></div></div>
${BJ_CSS}
</main>`;
}
function bjBuild(html, p) {
  const path = p.path;
  const title = p.title + " | Assured Estates";
  const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  const org = { "@type": "Organization", name: "Assured Estates", url: BJ_ORIGIN + "/" };
  const ld = p.ld || (p.guide
    ? { "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.desc, url: BJ_ORIGIN + path, dateModified: BJ_ISO, author: org, publisher: org }
    : { "@context": "https://schema.org", "@type": "WebPage", name: p.title, description: p.desc, url: BJ_ORIGIN + path, dateModified: BJ_ISO, publisher: org });
  html = html.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`);
  html = html.replace(/<meta name="description" content="[^"]*">/, () => `<meta name="description" content="${esc(p.desc)}">`);
  html = html.replace(/<link rel="canonical" href="[^"]*">/, () => `<link rel="canonical" href="${BJ_ORIGIN}${path}">`);
  html = html.replace(/<meta property="og:title" content="[^"]*">/, () => `<meta property="og:title" content="${esc(title)}">`);
  html = html.replace(/<meta property="og:description" content="[^"]*">/, () => `<meta property="og:description" content="${esc(p.desc)}">`);
  html = html.replace(/<meta property="og:url" content="[^"]*">/, () => `<meta property="og:url" content="${BJ_ORIGIN}${path}">`);
  if (!p.guide) html = html.replace(/<meta property="og:type" content="[^"]*">/, () => '<meta property="og:type" content="website">');
  html = html.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, "");
  html = html.replace("</head>", () => `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>\n</head>`);
  html = html.replace(/<main>[\s\S]*<\/main>/, () => bjMain(p));
  if (!p.guide) html = html.replace('<a class="on" href="/guides/">Guides</a>', '<a href="/guides/">Guides</a>');
  return html;
}

// ---- Four new guides under /guides/ ----
const BJ_GOV = (href, text) => `<a href="${href}" target="_blank" rel="noopener">${text}</a>`;
const BJ_GUIDES = [
// 1 ----------------------------------------------------------------------------------------------
{ guide: true, slug: "how-to-buy-a-house-step-by-step", cat: ["buying", "Buying"],
  title: "How to buy a house step by step",
  crumb: "How to buy a house step by step",
  lede: "Each stage of buying a home on the open market in England, from working out your budget to collecting the keys, and what it costs along the way.",
  read: "5 min read", level: "Beginner",
  desc: "A plain-English, step-by-step guide to buying a house on the open market in England: budget, viewings, offers, conveyancing, exchange and completion, with the costs at each stage.",
  sections: [
["Step 1: work out your budget", `<p>Start with what you can borrow and what you have saved. A lender or a mortgage adviser can give you an <b>agreement in principle</b>: a short statement of what they would be likely to lend. It isn't a mortgage offer, but sellers and agents take an offer more seriously when you have one.</p>
<p>Then add up the costs on top of the price:</p>
<ul>
<li><b>Stamp duty.</b> Use our <a href="/calculators#stamp-duty">stamp duty calculator</a>. First-time buyers pay none on homes up to £300,000.</li>
<li><b>Your solicitor or conveyancer.</b> Ask for a fixed quote that includes searches and other payments made on your behalf.</li>
<li><b>A survey.</b> Optional, but wise on anything older or unusual.</li>
<li><b>Mortgage fees and removals.</b> Some mortgages carry an arrangement fee.</li>
</ul>
<p>Our <a href="/calculators#mortgage">mortgage calculator</a> shows what a loan would cost each month, and what a rate rise would add.</p>`],
["Step 2: find and view homes", `<p>Register with the agents who sell in the area you want, so you hear about homes as they come up. You can <a href="/register">register with us</a> free of charge.</p>
<p>View more than once and at different times of day. On a second viewing take our <a href="/guides/what-to-check-at-a-viewing">viewing checklist</a>, and ask the agent why the owner is selling, how long the home has been for sale and whether there have been other offers.</p>`],
["Step 3: make an offer", `<p>Tell the agent your offer, then confirm it in writing. Say what puts you in a strong position: an agreement in principle, a deposit ready, nothing to sell, or a buyer already found for your own home.</p>
<p>The agent will ask for proof of your deposit and mortgage, and will check your identity. The law requires those checks of every estate agent.</p>
<p>In England an accepted offer is <b>subject to contract</b>. Neither side is legally bound until contracts are exchanged, so keep things moving.</p>
<div class="example"><b>What buyers pay us</b>No fee. On our open-market sales the seller pays our fee. The only charge to a buyer is £50 + VAT (£60) per purchase for the identity checks the law requires.</div>`],
["Step 4: instruct a solicitor and apply for the mortgage", `<p>Once your offer is accepted the agent sends a <b>memorandum of sale</b> to both solicitors. Instruct yours straight away and send them your ID and proof of funds the same week.</p>
<p>Make your full mortgage application now. The lender will value the property for its own purposes. That valuation is not a survey, and it is not written for you.</p>`],
["Step 5: survey, searches and enquiries", `<p>Your solicitor orders <b>searches</b> (local authority, drainage and water, environmental, and in much of North Staffordshire a <a href="/guides/coal-mining-searches-stoke-on-trent">coal mining search</a>). They read the title and the seller's forms, and raise questions called enquiries.</p>
<p>If you want a survey, book it early. A Level 2 survey suits most modern homes in fair condition. A Level 3 survey is fuller and suits older, altered or unusual buildings.</p>
<p>If the survey finds a problem, get a quote for the repair before you decide whether to ask for a lower price. See <a href="/guides/conveyancing-for-buyers">conveyancing for buyers</a> for what happens at each point.</p>`],
["Step 6: exchange contracts", `<p>When the enquiries are answered and your mortgage offer is in, you sign the contract and pay the deposit, usually 10% of the price. The solicitors then <b>exchange contracts</b> and fix a completion date.</p>
<p>From exchange you are legally bound to buy, and you would lose your deposit if you pulled out. Arrange buildings insurance to start on the day of exchange.</p>`],
["Step 7: completion", `<p>On completion day your solicitor sends the rest of the money to the seller's solicitor. When it arrives, the agent releases the keys. Your solicitor then pays your stamp duty and registers you as the owner at HM Land Registry.</p>`],
["How long it takes", `<p>Allow three to four months from an accepted offer to completion. A purchase with no chain and no mortgage can be much quicker. A long chain can take longer, because every sale in it has to be ready on the same day.</p>
<p>The two things that save the most time are instructing a solicitor on day one and answering every request within a day or two.</p>`],
["Changes on the way", `<p>In June 2026 the government published a ${BJ_GOV("https://www.gov.uk/government/consultations/home-buying-and-selling-reform/outcome/home-buying-and-selling-reform-roadmap", "roadmap for reforming home buying and selling")}. It plans to make sellers provide a pack of information before a home is listed, and to make offers binding earlier. Both need new law, and neither is in force yet. This guide describes the process as it works today.</p>`],
  ],
  related: ["first-time-buyer-guide", "what-to-check-at-a-viewing", "conveyancing-for-buyers"],
  side: "buy", cta: ["Looking for a home?", "Register free and hear about new homes as soon as we take them on.", "Register as a buyer", "/register"] },

// 2 ----------------------------------------------------------------------------------------------
{ guide: true, slug: "first-time-buyer-guide", cat: ["buying", "Buying"],
  title: "First-time buyers: a plain-English guide",
  crumb: "First-time buyers",
  lede: "What counts as a first-time buyer, the help on offer in December 2026, what you will pay in stamp duty, and how to make your first offer a strong one.",
  read: "5 min read", level: "Beginner",
  desc: "A first-time buyer guide for England, checked in December 2026: deposits, the Lifetime ISA and its replacement, 95% mortgages, shared ownership, Your First Home, stamp duty relief and making an offer.",
  sections: [
["Who counts as a first-time buyer", `<p>For stamp duty, you are a first-time buyer if you have never owned a home, or a share in one, anywhere in the world, and you will live in the one you are buying. If you buy with someone else, you must both qualify. An inherited home counts as one you have owned.</p>`],
["Your deposit", `<p>Most lenders want at least 5% of the price. A larger deposit usually means a lower interest rate.</p>
<p>If family are helping, your solicitor and lender will ask for a signed <b>gifted deposit letter</b> confirming the money is a gift and not a loan. Have it ready before you offer.</p>`],
["The help on offer", `<p>These are the main schemes in England, as they stood on ${BJ_DATE}. Rules change, so follow the links for the current position.</p>
<table class="bj-tb"><tr><th>Scheme</th><th>What it does</th></tr>
<tr><td>${BJ_GOV("https://www.gov.uk/lifetime-isa", "Lifetime ISA")}</td><td>Save up to £4,000 a year and the government adds 25%. You must open it before you turn 40 and hold it for 12 months before you buy, and the home must cost £450,000 or less.</td></tr>
<tr><td>${BJ_GOV("https://www.gov.uk/government/consultations/first-time-buyer-isa-consultation/outcome/first-time-buyer-isa-consultation-government-response", "First Time Buyer ISA")}</td><td>Replaces the Lifetime ISA for new savers from April 2029. Existing Lifetime ISAs carry on under their present terms.</td></tr>
<tr><td>${BJ_GOV("https://www.gov.uk/government/publications/2025-mortgage-guarantee-scheme", "Mortgage Guarantee Scheme")}</td><td>A government guarantee that lets lenders offer mortgages with a 5% deposit. You apply through a lender or adviser, not to the government.</td></tr>
<tr><td>${BJ_GOV("https://www.gov.uk/shared-ownership-scheme", "Shared ownership")}</td><td>Buy a share of a home, between 10% and 75%, and pay rent on the rest. You can buy more of it later.</td></tr>
<tr><td>${BJ_GOV("https://www.gov.uk/first-homes-scheme", "First Homes")}</td><td>Selected new-build homes sold to first-time buyers at 30% or more below market value. The discount stays with the home when you sell.</td></tr>
<tr><td>${BJ_GOV("https://www.gov.uk/government/publications/your-first-home/your-first-home", "Your First Home")}</td><td>A new scheme for new-build homes: a deposit of 2.5% and a government loan of 20% of the price, interest-free for five years. Applications are expected to open in February 2027.</td></tr></table>
<p class="bj-src">A mortgage adviser can tell you which of these fit your income and the home you want. ${BJ_GOV("https://www.moneyhelper.org.uk/en/homes/buying-a-home", "MoneyHelper")} has free, impartial guidance.</p>`],
["Stamp duty relief", `<p>First-time buyers in England pay no stamp duty on the first £300,000, and 5% on anything between £300,001 and £500,000. If the price is over £500,000 there is no relief, and the standard rates apply to the whole price.</p>
<div class="example"><b>Worked examples</b>A first-time buyer pays £0 on a £150,000 home, close to the Stoke-on-Trent average. On a £350,000 home the bill is £2,500: nothing on the first £300,000, then 5% of the remaining £50,000.</div>
<p>Check your own figure with our <a href="/calculators#stamp-duty">stamp duty calculator</a>, or read <a href="/guides/stamp-duty-in-england">stamp duty in England</a>.</p>`],
["The other costs", `<ul>
<li><b>Solicitor or conveyancer.</b> Get a fixed quote that includes searches.</li>
<li><b>Survey.</b> The lender's valuation is for the lender. A survey is for you.</li>
<li><b>Mortgage fees.</b> Compare the total cost over the fixed period, not only the rate.</li>
<li><b>Moving in.</b> Removals, buildings insurance from the day you exchange, and the first bills.</li>
</ul>`],
["Why sellers like first-time buyers", `<p>You have nothing to sell, so there is no chain below you. That makes your offer less likely to fall through, and many sellers will take a slightly lower offer from a buyer who can move.</p>
<p>Make it count. Have your agreement in principle, proof of deposit and a solicitor's details ready when you offer, and say so.</p>`],
["Viewing and offering", `<p>See several homes before you offer on one, so you know what the money buys. Take our <a href="/guides/what-to-check-at-a-viewing">viewing checklist</a>, and look up recent sold prices on the street.</p>
<p>When you offer, tell the agent you are a first-time buyer and tell them your timescale. Then follow <a href="/guides/how-to-buy-a-house-step-by-step">how to buy a house step by step</a> from the offer to the keys.</p>`],
["Four mistakes to avoid", `<ul>
<li><b>Offering before you know your budget.</b> Get the agreement in principle first.</li>
<li><b>Forgetting the costs on top.</b> Solicitor, survey, fees and moving can come to several thousand pounds.</li>
<li><b>Skipping the survey on an older home.</b> A repair you find after you move in is yours to pay for.</li>
<li><b>Taking on new credit before completion.</b> Lenders can check again before they release the money.</li>
</ul>`],
  ],
  related: ["how-to-buy-a-house-step-by-step", "stamp-duty-in-england", "residential-and-buy-to-let-mortgages"],
  side: "buy", cta: ["Buying your first home?", "Register free and tell us what you are looking for.", "Register as a buyer", "/register"] },

// 3 ----------------------------------------------------------------------------------------------
{ guide: true, slug: "buying-a-rural-home-in-staffordshire", cat: ["buying", "Buying"],
  title: "Buying a rural home in Staffordshire",
  crumb: "Buying a rural home in Staffordshire",
  lede: "A cottage, farmhouse or barn conversion comes with questions a town house never raises. These are the checks to make before you offer and the ones to hand to your solicitor.",
  read: "4 min read", level: "Intermediate",
  desc: "What to check before buying a rural home in Staffordshire: septic tanks and drainage rules, private water, oil and LPG heating, access over private lanes, land and boundaries, planning limits and broadband.",
  sections: [
["Drainage", `<p>Many rural homes are not on mains drainage. They use a septic tank, a small sewage treatment plant or a cesspit. Ask which, where it is, when it was last emptied and whether it is shared with neighbours.</p>
<p>The system must meet the ${BJ_GOV("https://www.gov.uk/permits-you-need-for-septic-tanks", "general binding rules")}. A septic tank must not discharge straight into a stream or ditch. If it does, it has to be replaced or upgraded, so agree who pays for that before you exchange.</p>
<p>The seller must tell you in writing that the system is there, with a description of it and its maintenance records. Ask your surveyor or a drainage firm to inspect it.</p>`],
["Water", `<p>Check whether the home has mains water or a private supply from a borehole, well or spring. For a private supply, ask for the latest water test, who maintains the pump and pipes, and whether the supply is shared or crosses someone else's land.</p>`],
["Heating and energy", `<p>Mains gas is uncommon outside towns and larger villages. Expect oil, LPG, electric heating or a heat pump. Ask for a year of fuel bills, the age of the boiler and the tank, and where the tank sits.</p>
<p>The EPC shows the current rating and what improvements would cost. Older stone and solid-wall homes cost more to heat, so budget for it.</p>`],
["Access and rights of way", `<p>If the home is reached by a private lane or shared track, your solicitor must confirm that you have a legal right to use it and who pays for its upkeep. Ask whether there is a written agreement between the neighbours.</p>
<p>Look for public footpaths and bridleways across the land. Staffordshire County Council keeps the definitive map of rights of way, and your solicitor's searches will show them.</p>`],
["Land and boundaries", `<p>Walk the boundary with the title plan in your hand. Fences and hedges do not always match the plan, and paddocks are sometimes held on a separate title.</p>
<p>Ask your solicitor about three things in particular:</p>
<ul>
<li><b>Agricultural occupancy conditions.</b> A planning condition that limits who may live in the house. It lowers the value and narrows the lenders who will consider it.</li>
<li><b>Overage.</b> A clause that pays a past owner a share of any rise in value if planning permission is granted later.</li>
<li><b>Grazing agreements and tenancies.</b> Anyone using the land may have rights that continue after you buy.</li>
</ul>`],
["Planning limits", `<p>Large parts of rural Staffordshire are green belt. Part of the Staffordshire Moorlands lies inside the Peak District National Park, and Cannock Chase is a protected National Landscape. In all of these, extensions and outbuildings are more tightly controlled.</p>
<p>Check whether the building is listed or in a conservation area. Barn conversions often have their permitted development rights removed, which means even small changes need planning permission.</p>`],
["Flood, mining and ground", `<p>Check the ${BJ_GOV("https://www.gov.uk/check-long-term-flood-risk", "long-term flood risk")} for the postcode, and ask the seller whether the home or the lane has ever flooded. Parts of North Staffordshire need a <a href="/guides/coal-mining-searches-stoke-on-trent">coal mining search</a>.</p>`],
["Broadband and mobile signal", `<p>Use the ${BJ_GOV("https://checker.ofcom.org.uk/", "Ofcom checker")} for the exact address, then test your own phone at the viewing, indoors and out. If you work from home, ask the seller what speed they actually get.</p>`],
["Survey and mortgage", `<p>Choose a Level 3 survey for an older, extended or unusual building, and ask the surveyor to comment on the roof, damp, timber and drainage. Add specialist reports where the survey recommends them.</p>
<p>Tell your mortgage adviser at the start about any land, outbuildings, an occupancy condition or a private water supply. Lenders treat these differently, and it is better to know before you pay for a survey.</p>`],
["Checklist to take with you", `<ul>
<li><b>Drainage:</b> type, location, last emptied, shared or not.</li>
<li><b>Water:</b> mains or private, and the latest test.</li>
<li><b>Heating:</b> fuel, yearly cost, age of boiler and tank.</li>
<li><b>Access:</b> who owns the lane and who maintains it.</li>
<li><b>Land:</b> boundaries walked against the title plan.</li>
<li><b>Planning:</b> listed, conservation area, green belt or occupancy condition.</li>
<li><b>Signal:</b> broadband speed and mobile coverage tested on site.</li>
</ul>`],
  ],
  related: ["how-to-buy-a-house-step-by-step", "what-to-check-at-a-viewing", "coal-mining-searches-stoke-on-trent"],
  side: "buy", cta: ["Looking for a home in Staffordshire?", "Register free and tell us what you are looking for.", "Register as a buyer", "/register"] },

// 4 ----------------------------------------------------------------------------------------------
{ guide: true, slug: "questions-to-ask-an-estate-agent", cat: ["selling", "Selling"],
  title: "Questions to ask any estate agent before you sign",
  crumb: "Questions to ask any estate agent",
  lede: "Take this list to every valuation, ours included. A good agent will answer each question plainly and put the answers in writing.",
  read: "3 min read", level: "Beginner",
  desc: "A checklist of questions to ask any estate agent before you sign: the fee, the contract and tie-in, charges to your buyer, referral fees, the valuation, marketing, updates and complaints.",
  sections: [
["The fee", `<ul class="bj-ck">
<li>What is your fee, and what does it come to in pounds including VAT at my asking price?</li>
<li>Is it a percentage or a fixed sum, and is there a minimum?</li>
<li>When do I pay: on completion, on exchange or up front?</li>
<li>Is there any charge for photos, the floor plan, marketing, a board or administration?</li>
<li>Do I pay anything if the home does not sell, or if I change my mind?</li>
</ul>`],
["The contract", `<ul class="bj-ck">
<li>How long am I tied in, and how much notice do I give to leave?</li>
<li>Is this sole agency or sole selling rights?<small>With sole selling rights you pay the agent even if you find the buyer yourself.</small></li>
<li>Does the contract say the fee is due if you find a "ready, willing and able" buyer?<small>That wording can make a fee payable even when the sale does not complete.</small></li>
<li>If I move to another agent later, could I end up paying two fees?</li>
</ul>`],
["Your buyer", `<ul class="bj-ck">
<li>Do you charge buyers anything, for example for identity checks or to reserve the property?<small>A charge to the buyer can put people off offering on your home.</small></li>
<li>Do you receive a referral fee from any solicitor, mortgage broker or surveyor you recommend, and how much?<small>Agents must tell you about referral fees.</small></li>
<li>How do you check that a buyer can afford the home before I accept an offer?</li>
</ul>`],
["The valuation", `<ul class="bj-ck">
<li>Which recent sales near me is your figure based on?</li>
<li>Will you put the valuation and your reasoning in writing?</li>
<li>What would you do, and when, if there were no offers in the first four weeks?</li>
<li>Would you suggest a different route, such as auction, for a home like mine?</li>
</ul>
<p>A high figure feels good on the day. The one that matters is the one supported by sold prices. See <a href="/guides/choosing-an-estate-agent">choosing an estate agent</a>.</p>`],
["Marketing and viewings", `<ul class="bj-ck">
<li>Where will my home be advertised, and from what date?</li>
<li>Who takes the photos and draws the floor plan?</li>
<li>Who carries out the viewings, and will I get feedback after each one?</li>
</ul>`],
["Keeping in touch", `<ul class="bj-ck">
<li>Who is my named contact, and will that person change after an offer is accepted?</li>
<li>How often will I hear from you when there is no news?</li>
<li>How can I reach you outside office hours?</li>
<li>Who chases the solicitors and the chain once a sale is agreed?</li>
</ul>`],
["If something goes wrong", `<ul class="bj-ck">
<li>Can I see your written complaints procedure?</li>
<li>Which redress scheme do you belong to?<small>Every estate agent must belong to one. It gives you a free, independent route if a complaint is not settled.</small></li>
</ul>`],
["Our own answers", `<p>We publish ours so you can compare. Our fee is 1% + VAT, paid on completion, with nothing up front and no minimum. There is no tie-in, and no fee if your home does not sell or you decide to leave. Buyers pay us no fee on the open market, only £50 + VAT (£60) per purchase for ID checks. You get a written valuation within one working day, one named person from start to finish, and an update every Friday.</p>
<p>The detail is on our <a href="/fees">fees page</a> and in <a href="/our-promise">our promise</a>.</p>`],
  ],
  related: ["choosing-an-estate-agent", "how-to-sell-your-house-step-by-step", "is-auction-right-for-my-property"],
  side: "sell", cta: ["Put these questions to us", "Book a free valuation and ask us every one of them.", "Book a free valuation", "/sell"] },
];
BJ_GUIDES.forEach((g) => {
  g.path = "/guides/" + g.slug;
  g.meta = [`<b>${g.read}</b>`, g.level, "Updated " + BJ_DATE, "Written by the Assured Estates team"];
  g.side = g.side === "buy" ? [BJ_SIDE_BUY, BJ_SIDE_FEES] : [BJ_SIDE_VAL, BJ_SIDE_FEES];
});

// ---- /faq: every answer showing (the owner prefers that to an accordion, as on /fees) ----
const BJ_FAQ = [
["fees", "Fees and contracts", [
["How much do you charge to sell a home?", `Our estate agency fee is <b>1% + VAT</b> of the sale price. On a £200,000 sale that is £2,000 + VAT, £2,400 in total. There is no minimum fee. Every figure is on our <a href="/fees">fees page</a>.`],
["Is there anything to pay up front?", `No. There is nothing to pay when you instruct us and nothing while your home is on the market. We do not charge for photos, the floor plan, marketing or administration.`],
["What does \"no sale, no fee\" mean?", `If we do not sell your home, you do not pay us. Our fee is due only when the sale completes, and it comes out of the sale money through your solicitor.`],
["Is there a tie-in?", `No. You can change agent, move to auction or take your home off the market at any time, and there is no charge for doing so.`],
["Is VAT included in the 1%?", `No. VAT at 20% is added, so 1% + VAT comes to 1.2% of the sale price in total. Our <a href="/fees">fee calculator</a> shows both figures for any price.`],
["What is included in the fee?", `The valuation, professional photography, a floor plan, a premium Rightmove listing, accompanied viewings, handling offers, checking buyers, and chasing the sale through to completion. You also get one named person and an update every Friday. Drone footage is available at an extra cost. Ask us for a price.`],
["What do you charge for commercial property?", `Commercial sales are 2% + VAT of the sale price, with a minimum of £5,000 + VAT, paid on completion.`],
]],
["valuation", "Valuations", [
["Is the valuation really free?", `Yes. It is free and you are under no obligation to instruct us afterwards.`],
["How do you decide what my home is worth?", `From recent sold prices on your street and the streets around it, adjusted for the size and condition of your home.`],
["When will I get the figure?", `We visit, then send you a written valuation within one working day. It covers both the open market and auction, with our view on which suits your property.`],
["How do I book one?", `Fill in the short form on our <a href="/sell">sell page</a>, call ${BJ_TEL} or message us on ${BJ_WA}.`],
]],
["selling", "Selling with us", [
["Who will I deal with?", `One named person, from the valuation to the day you complete.`],
["How often will I hear from you?", `Every Friday, whether or not there is news. We also pass on every offer as soon as we receive it.`],
["Can I check how my sale is going?", `Yes. You get your own private progress page, with no login needed. We send you the link, and it is in your Friday update too. It shows your viewings, enquiries and how many offers have come in, then every step of the sale with its date, and how to reach us. It is private to you, so it never shows buyers' names or what anyone offered.`],
["Who shows buyers round?", `We do. Viewings are accompanied, so you do not need to be there unless you would like to be.`],
["What paperwork do I need to sell?", `Proof of your identity, a valid Energy Performance Certificate, and any certificates for work done on the home, such as windows, electrics, a boiler or an extension. Our guide to <a href="/guides/paperwork-before-marketing">paperwork before marketing</a> has the full list.`],
["Why do you need to check my identity?", `The Money Laundering Regulations require every estate agent to check the identity of sellers and buyers. We use an online identity checking service to do it.`],
["How long will it take to sell?", `It depends on the price, the property and the chain. Once you accept an offer, allow three to four months to completion. We chase both solicitors every week to keep it moving.`],
["How do you check a buyer before I accept an offer?", `We ask every buyer how they are paying and for proof: a mortgage agreement in principle, proof of deposit, or proof of funds for a cash purchase. We also ask whether they have a home to sell first. You get our view on each offer, and the decision is yours.`],
["Can you sell a home with tenants in it, a probate property or one with problems?", `Yes. These are sales we know well. See our guides to <a href="/guides/tenants-in-situ-or-vacant-possession">selling with tenants in place</a>, <a href="/probate-property-auction">probate sales</a> and <a href="/guides/selling-a-house-with-structural-problems">selling a house with structural problems</a>.`],
["Do you offer lettings or property management?", `No. We sell property. We do not let or manage it.`],
]],
["buying", "Buying through us", [
["Where will my home be advertised?", `On Rightmove with a premium listing, which is larger and shows more photographs in the search results, and on our own website. Both are included in the fee.`],
["Do buyers pay you anything?", `Buyers pay us no fee. On our open-market sales the seller pays our fee. The only charge to a buyer is £50 + VAT (£60) per purchase for the identity checks the law requires, which we ask for once an offer is accepted.`],
["How do I hear about new homes?", `<a href="/register">Register as a buyer</a> and tell us what you are looking for. We will contact you when a matching home comes up.`],
["How do I arrange a viewing?", `Call ${BJ_TEL}, message us on ${BJ_WA} or email ${BJ_EM}. Viewings are free.`],
["How do I make an offer?", `Tell us the figure and your position, and we will pass it to the seller promptly and confirm it in writing. We will ask for proof of your funds and your solicitor's details. Our guide to <a href="/guides/how-to-buy-a-house-step-by-step">buying a house step by step</a> explains what happens next.`],
["Do I need a mortgage agreed before I view?", `No, but an agreement in principle from a lender makes your offer stronger. Our <a href="/calculators#mortgage">mortgage calculator</a> gives you an idea of the monthly cost.`],
]],
["auctions", "Auctions", [
["When do your auctions start?", `Our online auctions are launching soon. <a href="/auctions">Register your interest</a> and we will tell you when the first lots are listed.`],
["What will it cost to sell or buy at auction?", `Sellers will pay 1.5% + VAT of the sale price, with a minimum of £2,000 + VAT, and nothing if the lot does not sell. Buyers will pay the same fee, shown beside every guide price. There is no separate buyer's premium or administration fee.`],
["Should I sell at auction or through the estate agency?", `It depends on the property and how quickly you need to sell. Auction suits homes that need work, tenanted property and sales that need a fixed date. Our <a href="/calculators#auction-or-agency">calculator</a> compares the two, and our valuation covers both routes.`],
["What is a legal pack?", `The set of documents a buyer's solicitor needs to see before bidding: the title, searches, the property information forms and the conditions of sale. Ours will be free to download. See <a href="/guides/what-is-in-an-auction-legal-pack">what is in an auction legal pack</a>.`],
]],
["us", "About us and getting in touch", [
["Which areas do you cover?", `Staffordshire, the West Midlands and Warwickshire, including Stoke-on-Trent, Birmingham, Solihull, Coventry, Wolverhampton and Walsall. See <a href="/areas">the areas we cover</a>.`],
["Who is behind Assured Estates?", `We were founded by three landlords with a combined 20 years' experience of buying, selling, building and financing property. We started the business after poor experiences of our own with estate agents and auctioneers. <a href="/about">Read our story</a>.`],
["Do you have an office I can visit?", `We do not run a high-street branch. We come to you at the property, and you can reach us by phone, WhatsApp or email.`],
["Is the chat box on the website a real person?", `No. It is an automated assistant that answers common questions. For a person, message us on ${BJ_WA} or call ${BJ_TEL}.`],
["Are phone calls recorded?", `Yes. Calls to and from our office number are recorded, and we tell you so at the start of the call. We keep recordings for 12 months. See our <a href="/privacy">privacy notice</a>.`],
["Does the website track me?", `No. We use only the cookies the site needs to work, such as keeping you logged in. There are no advertising cookies. See our <a href="/cookies">cookie notice</a>.`],
["How do I make a complaint?", `Tell us by email, phone or post. We acknowledge every complaint in writing within three working days and send a full written reply within fifteen working days of that. The steps are in our <a href="/complaints">complaints procedure</a>.`],
]],
];
const BJ_STRIP = (s) => s.replace(/<[^>]+>/g, "").replace(/&rarr;/g, "").replace(/\s+/g, " ").trim();
const BJ_FAQ_PAGE = { path: "/faq", title: "Frequently asked questions", h1: "Frequently asked questions", crumb: "FAQs",
  lede: "Straight answers to the questions sellers and buyers ask us most, on fees, valuations, selling, buying and auctions.",
  desc: "Answers to common questions about selling and buying with Assured Estates: our 1% + VAT fee, no sale no fee, no tie-in, valuations, viewings, identity checks, auctions and how to contact us.",
  meta: [`<b>${BJ_FAQ.reduce((n, g) => n + g[2].length, 0)} questions</b>`, "Updated " + BJ_DATE],
  top: `<nav class="bj-jump" aria-label="Sections on this page">${BJ_FAQ.map(([id, h]) => `<a href="#${id}">${h}</a>`).join("")}</nav>`,
  body: BJ_FAQ.map(([id, h, qs]) => `<h2 id="${id}">${h}</h2>\n` + qs.map(([q, a]) => `<div class="bj-q"><h3>${q}</h3><p>${a}</p></div>`).join("\n")).join("\n"),
  toc: BJ_FAQ.map(([id, h]) => [id, h]),
  side: [BJ_SIDE_TALK, BJ_SIDE_VAL, BJ_SIDE_FEES],
  cta: ["Still have a question?", "Message us on WhatsApp and a real person will reply.", "WhatsApp us", "https://wa.me/441218150208"],
  ld: { "@context": "https://schema.org", "@type": "FAQPage", url: BJ_ORIGIN + "/faq",
    mainEntity: BJ_FAQ.flatMap((g) => g[2]).map(([q, a]) => ({ "@type": "Question", name: q.replace(/\\"/g, '"'), acceptedAnswer: { "@type": "Answer", text: BJ_STRIP(a) } })) } };

// ---- /glossary: plain-English property terms, A to Z ----
const BJ_TERMS = [
["Agreement in principle", "A lender's statement of how much it would be likely to lend you. It is not a mortgage offer, but it shows sellers you are serious."],
["Asking price", "The price a home is advertised at. Buyers can offer more or less."],
["Auction legal pack", "The documents a buyer's solicitor reads before bidding: title, searches, property forms and the conditions of sale."],
["Bridging loan", "A short-term loan, often used to buy at auction or to buy before a sale completes. It costs more than a mortgage."],
["Buildings insurance", "Insurance for the structure of a home. A buyer needs it from the day contracts are exchanged."],
["Buyer's premium", "An extra percentage some auction houses add to the winning bid. We do not charge one."],
["Capital Gains Tax", "Tax on the profit when you sell a property that is not your main home, such as a rental or an inherited house."],
["Cash buyer", "A buyer who has the full price available without a mortgage or the sale of another property."],
["Chain", "A line of linked sales and purchases. Each one depends on the others completing on the same day."],
["Chain-free", "A sale or purchase with no other transaction depending on it."],
["Commonhold", "A way of owning a flat outright, with the shared parts owned jointly by the flat owners. An alternative to leasehold."],
["Completion", "The day the money is paid, the keys are handed over and the buyer becomes the owner."],
["Completion statement", "Your solicitor's final account of the sale or purchase, showing every payment in and out."],
["Conditions of sale", "The terms on which an auction lot is sold. Special conditions are the ones written for that lot."],
["Conservation area", "An area with extra planning controls to protect its character. Some changes need permission that would not elsewhere."],
["Conveyancer", "A solicitor or licensed conveyancer who handles the legal work of a sale or purchase."],
["Conveyancing", "The legal work of transferring a property from seller to buyer."],
["Covenant", "A promise written into the title. A restrictive covenant limits what an owner can do with the property."],
["Deposit", "For a mortgage, the part of the price you pay from savings. On exchange, the sum paid to bind the contract, usually 10%."],
["Disbursements", "Payments your solicitor makes for you, such as search fees and Land Registry fees."],
["Easement", "A right over someone else's land, such as a right of way or a right to run pipes."],
["Energy Performance Certificate (EPC)", "A rating of a home's energy efficiency from A to G. A home needs a valid one before it is marketed."],
["Equity", "The value of a property less any mortgage or loan secured on it."],
["Exchange of contracts", "The point at which the sale becomes legally binding and the completion date is fixed."],
["Fixtures and fittings form", "The form on which a seller lists what is included in the sale and what is being taken."],
["Flying freehold", "Part of a freehold property that sits above or below a neighbour's, such as a room over a shared passage."],
["Freehold", "Outright ownership of a building and the land it stands on, with no time limit."],
["Gazumping", "When a seller accepts a higher offer from someone else after agreeing a sale."],
["Gazundering", "When a buyer lowers an agreed offer shortly before exchange."],
["Ground rent", "A yearly payment from a leaseholder to the freeholder under the lease."],
["Guide price", "At auction, an indication of the price the seller hopes for. It is not the reserve and not a valuation."],
["HMO", "A house in multiple occupation: a home let to three or more people from more than one household who share facilities."],
["Indemnity insurance", "A one-off policy covering a defect in the paperwork, such as a missing certificate for old building work."],
["Joint tenants", "Two or more owners who own the whole property together. If one dies, it passes to the others."],
["Land Registry", "HM Land Registry, the government body that records who owns land and property in England and Wales."],
["Lease", "The contract that sets out a leaseholder's rights and duties, and how long the ownership lasts."],
["Leasehold", "Ownership for a fixed number of years under a lease, usual for flats. The freeholder owns the land."],
["Lender's valuation", "A check carried out for the mortgage lender to confirm the property is worth the loan. It is not a survey."],
["Listed building", "A building protected for its historic interest. Changes inside and out need listed building consent."],
["Loan to value (LTV)", "The mortgage as a percentage of the property's value. A £180,000 loan on a £200,000 home is 90%."],
["Local authority search", "A search of council records for planning history, road schemes and other matters affecting a property."],
["Memorandum of sale", "The agent's written record of an agreed sale, sent to both solicitors so the legal work can start."],
["Modern method of auction", "An auction where the winning bidder pays a reservation fee and has around 56 days to complete. It is not the same as a traditional auction."],
["Mortgage offer", "A lender's formal, written offer to lend on a particular property."],
["Negative equity", "When the mortgage is larger than the property's value."],
["No sale, no fee", "The agent is paid only if the sale completes."],
["Overage", "A clause that pays a past owner a share of any rise in value, usually if planning permission is granted later."],
["Probate", "The legal authority to deal with the estate of someone who has died, including selling their property."],
["Proof of funds", "Evidence that a buyer has the money: bank statements, a mortgage agreement in principle or a solicitor's letter."],
["Property information form", "The form on which a seller answers standard questions about the home, from boundaries to building work."],
["Redemption figure", "The amount needed to pay off a mortgage on a given date."],
["Reserve price", "At auction, the lowest price the seller will accept. It is confidential."],
["Searches", "Checks ordered by the buyer's solicitor on matters such as planning, drainage, flooding and mining."],
["Service charge", "A leaseholder's share of the cost of maintaining and insuring the building."],
["Share of freehold", "When flat owners jointly own the freehold of their building as well as their own leases."],
["Sold STC", "Sold subject to contract. An offer has been accepted, but contracts have not been exchanged."],
["Sole agency", "An agreement with one agent. You pay that agent if they find the buyer, but not if you find one yourself."],
["Sole selling rights", "An agreement under which you pay the agent whoever finds the buyer, even if it is you."],
["Stamp Duty Land Tax", "The tax a buyer pays on property in England and Northern Ireland above a set price."],
["Subject to contract", "Agreed in principle but not yet legally binding."],
["Survey", "An inspection of the property's condition for the buyer. Level 2 suits most homes. Level 3 is fuller, for older or unusual buildings."],
["Tenants in common", "Two or more owners who each own a set share. Each share can be left in a will."],
["Tenant in situ", "A tenant who stays in the property when it is sold."],
["Tenure", "How a property is owned: freehold, leasehold or commonhold."],
["Tie-in period", "A minimum time you must stay with an agent before you can leave. We do not have one."],
["Title", "The legal ownership of a property, recorded at HM Land Registry in a title register and a title plan."],
["Transfer deed", "The document that passes ownership from seller to buyer, signed before completion."],
["Unadopted road", "A road the council does not maintain. The owners along it usually share the cost of its upkeep."],
["Under offer", "An offer has been accepted and the sale is going through."],
["Vacant possession", "The property is handed over empty, with no one living in it."],
["Valuation", "An agent's opinion of the price a property should sell for. Also called a market appraisal."],
["Vendor", "The seller."],
["Yield", "The yearly rent from a property as a percentage of its price."],
];
BJ_TERMS.sort((x, y) => x[0].localeCompare(y[0], "en", { sensitivity: "base" }));
const BJ_SLUG = (t) => t.toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const BJ_LETTERS = [...new Set(BJ_TERMS.map(([t]) => t[0].toUpperCase()))];
const BJ_GLOSSARY_PAGE = { path: "/glossary", title: "Property glossary: selling, buying and auction terms in plain English", h1: "Property glossary", crumb: "Glossary",
  lede: "The words you will hear from agents, solicitors and lenders when you sell or buy a property in England, each explained in a sentence or two.",
  desc: "A plain-English glossary of property terms for sellers and buyers in England, from agreement in principle and conveyancing to reserve price, sole agency and vacant possession.",
  meta: [`<b>${BJ_TERMS.length} terms</b>`, "Updated " + BJ_DATE],
  top: `<nav class="bj-jump bj-az" aria-label="Jump to a letter">${BJ_LETTERS.map((l) => `<a href="#gl-${l.toLowerCase()}">${l}</a>`).join("")}</nav>`,
  body: BJ_LETTERS.map((l) => `<h2 id="gl-${l.toLowerCase()}">${l}</h2>\n<dl class="bj-gl">` +
    BJ_TERMS.filter(([t]) => t[0].toUpperCase() === l).map(([t, d]) => `<div id="${BJ_SLUG(t)}"><dt>${t}</dt><dd>${d}</dd></div>`).join("") + "</dl>").join("\n"),
  toc: [["gl-a", "A to C"], ["gl-d", "D to G"], ["gl-h", "H to M"], ["gl-n", "N to S"], ["gl-t", "T to Y"]],
  side: [BJ_SIDE_TALK, BJ_SIDE_VAL],
  cta: ["A term we have missed?", "Ask us on WhatsApp and we will explain it in plain English.", "WhatsApp us", "https://wa.me/441218150208"],
  ld: { "@context": "https://schema.org", "@type": "DefinedTermSet", name: "Property glossary", url: BJ_ORIGIN + "/glossary",
    hasDefinedTerm: BJ_TERMS.map(([t, d]) => ({ "@type": "DefinedTerm", name: t, description: d })) } };

// ---- /our-promise: the commitments already made on /fees, /sell and /estate-agency, in one place ----
const BJ_PROMISES = [
["Every fee is published", `Our fees are on our <a href="/fees">fees page</a>, with worked examples. If a cost is not on that page, we do not charge it.`],
["Nothing to pay up front", `No charge to instruct us, and none for photos, the floor plan or marketing. Our fee is paid from the sale money on completion.`],
["No sale, no fee", `If we do not sell your property, you do not pay us.`],
["No tie-in", `You can change agent, move to auction or withdraw at any time. There is no notice period and no charge for leaving.`],
["A written valuation within one working day", `After we visit, you get our valuation in writing within one working day. It is based on sold prices near you and covers both the open market and auction, with our honest view of which suits your property.`],
["One named person", `The same person looks after your sale from the valuation to completion.`],
["An update every Friday", `You hear from us every Friday until your sale completes, whether or not there is news.`],
["Every offer passed on", `We tell you about every offer as soon as we receive it, with what we know about the buyer's position. The decision is always yours.`],
["No fee for your buyer", `On our open-market sales, buyers pay us no fee. The only charge to a buyer is £50 + VAT (£60) per purchase for the identity checks the law requires.`],
["A real person on WhatsApp", `Message us on ${BJ_WA} and a person replies. You do not have to phone and wait.`],
];
const BJ_PROMISE_PAGE = { path: "/our-promise", title: "Our promise: ten commitments to every seller", h1: "Our promise", crumb: "Our promise",
  lede: "Ten commitments we make to everyone who sells with us. They are written down so that you can hold us to them.",
  desc: "The ten commitments Assured Estates makes to every seller: published fees, nothing up front, no sale no fee, no tie-in, a written valuation within one working day, one named person and an update every Friday.",
  meta: ["<b>Ten commitments</b>", "Updated " + BJ_DATE],
  body: `<h2 id="p1">What we commit to</h2>
<ol class="bj-pl">${BJ_PROMISES.map(([h, t]) => `<li><b>${h}</b><span>${t}</span></li>`).join("")}</ol>
<h2 id="p2">If we fall short</h2>
<p>Tell the person looking after your sale, or contact us on ${BJ_TEL} or ${BJ_EM}. We would rather hear it and put it right.</p>
<p>If you are still unhappy, our <a href="/complaints">complaints procedure</a> sets out what happens next: a written acknowledgement within three working days and a full written reply within fifteen working days of that. And because there is no tie-in, you are free to leave at any point.</p>
<h2 id="p3">Why we wrote this down</h2>
<p>We started Assured Estates as landlords who had sold property through agents and auction houses ourselves. Valuations pitched to win the instruction, long contracts, fees that appeared late and weeks without a call were what we wanted to put right. <a href="/about">Read our story</a>.</p>`,
  toc: [["p1", "What we commit to"], ["p2", "If we fall short"], ["p3", "Why we wrote this down"]],
  side: [BJ_SIDE_VAL, BJ_SIDE_FEES],
  cta: ["Hold us to it", "Start with a free valuation and an honest recommendation.", "Book a free valuation", "/sell"] };

// ---- /accessibility ----
const BJ_ACCESS_PAGE = { path: "/accessibility", title: "Accessibility statement", h1: "Accessibility", crumb: "Accessibility",
  lede: "We want everyone to be able to use this website and our service. This page says what we aim for, what we know still needs work, and how to get help.",
  desc: "The Assured Estates accessibility statement: how the website is built to be usable by everyone, what we are still improving, and how to ask for information in another format.",
  meta: ["<b>Standard we work to:</b> WCAG 2.2, level AA", "Updated " + BJ_DATE],
  body: `<h2 id="a1">Using this website</h2>
<p>Our aim is that you can:</p>
<ul class="bj-ck" style="margin-bottom:14px">
<li>read it on a phone, a tablet or a computer without scrolling sideways</li>
<li>make the text larger with your browser's zoom</li>
<li>reach every link, button and form with a keyboard</li>
<li>use the calculators and forms with a screen reader</li>
<li>read every page in plain English</li>
</ul>
<p>The site uses no advertising or tracking cookies, so there is no cookie banner in the way.</p>
<h2 id="a2">The standard we work to</h2>
<p>We aim to meet level AA of the Web Content Accessibility Guidelines, version 2.2. We test new pages at computer and phone sizes before they are published.</p>
<h2 id="a3">What we know needs work</h2>
<p>The site has not yet had an independent accessibility audit, so there may be problems we have not found. The ones we know about are:</p>
<ul class="bj-ck" style="margin-bottom:14px">
<li>The chat box is supplied by another company, and we cannot change how it works with every screen reader. Everything it can tell you is also available by phone, WhatsApp and email.</li>
<li>Some of the short films on the site do not have captions yet. Nothing on a page depends on them.</li>
<li>Some documents, such as auction legal packs, are supplied by solicitors as PDF files and may not be fully accessible. Ask us and we will help.</li>
</ul>
<h2 id="a4">Help and other formats</h2>
<p>If you cannot use part of this site, or you need something in large print, read aloud or explained in person, contact us:</p>
<p>Call ${BJ_TEL}<br>Message us on ${BJ_WA}<br>Email ${BJ_EM}</p>
<p>We can go through any form with you over the phone, and we visit every seller at their property.</p>
<h2 id="a5">Reporting a problem</h2>
<p>If you find something that does not work for you, please tell us which page it was on and what you were trying to do. We will reply, and we will put it right as quickly as we can.</p>`,
  toc: [["a1", "Using this website"], ["a2", "The standard we work to"], ["a3", "What we know needs work"], ["a4", "Help and other formats"], ["a5", "Reporting a problem"]],
  side: [BJ_SIDE_TALK],
  cta: ["Need a hand?", "Message us on WhatsApp and a real person will reply.", "WhatsApp us", "https://wa.me/441218150208"] };

const BJ_PAGES = [BJ_FAQ_PAGE, BJ_GLOSSARY_PAGE, BJ_PROMISE_PAGE, BJ_ACCESS_PAGE];
// Guides that are written but not released. thanby, 13 Dec 2026: hold the agent checklist until a redress scheme is joined.
// Empty this list to release it (the hub row, search list and count follow by themselves).
const BJ_HELD = ["questions-to-ask-an-estate-agent"];
const BJ_LIVE_GUIDES = BJ_GUIDES.filter((g) => !BJ_HELD.includes(g.slug));
// Which new page, if any, a path asks for.
function bjFor(pathname) {
  const p = pathname.replace(/\.html$/, "").replace(/\/$/, "");
  return BJ_PAGES.find((x) => x.path === p) || BJ_LIVE_GUIDES.find((g) => g.path === p) || null;
}

// ---- Mortgage calculator: a sixth calculator on /calculators (added to the built page; leaves it alone if the
// page is not as expected). Its script is self-contained and uses document-level listeners only. ----
const BJ_MORT_JUMP = '<a href="#rental-yield">Rental yield</a>';
const BJ_MORT_BEFORE = '<div class="cx-note">';
const BJ_MORT_LEDE = ["and the rental yield on an investment.", "the rental yield on an investment, and what a mortgage would cost each month."];
const BJ_MORT_HTML = `<section class="cx" id="mortgage">
<style>@media (max-width:860px){#mortgage .cx-body{grid-template-columns:minmax(0,1fr)}}#mortgage .cx-f,#mortgage .cx-f>*,#mortgage .cx-r{min-width:0}#mortgage select{max-width:100%}#mg-what li b{white-space:normal;text-align:right}#mg-what li i{font-style:normal;white-space:nowrap}#mg-what li span{white-space:nowrap}</style>
<h2>Mortgage calculator</h2>
<p class="cx-intro">What a mortgage would cost each month, and what a change in the interest rate would do to it. Use a rate from a lender's current deals. This is an illustration, not a mortgage offer or advice.</p>
<div class="cx-body"><div class="cx-f">
<label for="mg-p">Property price<span class="cx-in"><span>£</span><input id="mg-p" type="text" inputmode="decimal" autocomplete="off" value="200,000"></span></label>
<label for="mg-d">Deposit<small id="mg-dp"></small><span class="cx-in"><span>£</span><input id="mg-d" type="text" inputmode="decimal" autocomplete="off" value="20,000"></span></label>
<div class="cx-two">
<label for="mg-r">Interest rate<span class="cx-in"><input id="mg-r" type="text" inputmode="decimal" autocomplete="off" value="5" style="padding-left:14px"><span class="r">%</span></span></label>
<label for="mg-y">Term<span class="cx-in"><input id="mg-y" type="text" inputmode="numeric" autocomplete="off" value="25" style="padding-left:14px"><span class="r">years</span></span></label>
</div>
<label for="mg-t">Type of mortgage<select id="mg-t">
<option value="rep">Repayment</option>
<option value="io">Interest-only</option>
</select></label>
</div><div class="cx-r" aria-live="polite">
<p class="cx-big">Monthly payment<b id="mg-out">£0</b></p>
<p class="cx-msg" id="mg-msg"></p>
<ul class="cx-rows" id="mg-rows"></ul>
<p class="cx-big" style="margin-top:18px">If the rate changed</p>
<ul class="cx-rows" id="mg-what" style="margin-top:6px"></ul>
<div class="cx-next"><a class="btn" href="/register">Register as a buyer</a><a class="btn ghost" href="#stamp-duty">Stamp duty calculator</a></div>
</div></div>
</section>
`;
// Runs in the visitor's browser. Must never contain a closing script tag.
function BJ_MORT_SCRIPT() {
  function $(id) { return document.getElementById(id); }
  function num(id) { var e = $(id); if (!e) return 0; var v = parseFloat(String(e.value).replace(/[^0-9.]/g, "")); return isFinite(v) && v > 0 ? v : 0; }
  function gbp(n) { n = Math.round(Math.abs(n)); return "£" + n.toLocaleString("en-GB"); }
  function pay(loan, ratePct, years, io) {
    var r = ratePct / 100 / 12, n = Math.round(years * 12);
    if (loan <= 0 || n <= 0) return 0;
    if (io) return loan * r;
    if (r === 0) return loan / n;
    return loan * r / (1 - Math.pow(1 + r, -n));
  }
  function rows(id, list) {
    $(id).innerHTML = list.map(function (x) { return "<li" + (x[2] ? " class=\"t\"" : "") + "><span>" + x[0] + "</span><b>" + x[1] + "</b></li>"; }).join("");
  }
  function run() {
    if (!$("mg-out")) return;
    var price = num("mg-p"), dep = Math.min(num("mg-d"), price), rate = Math.min(num("mg-r"), 25), years = Math.min(num("mg-y"), 40);
    var io = $("mg-t").value === "io", loan = price - dep, m = pay(loan, rate, years, io), n = Math.round(years * 12);
    var ltv = price > 0 ? loan / price * 100 : 0;
    $("mg-dp").textContent = price > 0 && dep > 0 ? (dep / price * 100).toFixed(1).replace(/\.0$/, "") + "% of the price" : "";
    $("mg-out").textContent = gbp(m);
    var total = io ? m * n + loan : m * n;
    rows("mg-rows", [
      ["Loan", gbp(loan)],
      ["Loan to value", ltv.toFixed(0) + "%"],
      ["Interest over " + (years || 0) + " years", gbp(Math.max(total - loan, 0))],
      [io ? "Total paid, including the loan at the end" : "Total repaid", gbp(total), 1]
    ]);
    $("mg-msg").textContent = !price ? "Enter a price to begin." : loan <= 0 ? "No mortgage needed: the deposit covers the price." :
      io ? "Interest-only: the " + gbp(loan) + " loan is still owed at the end of the term." :
      ltv > 95 ? "Most lenders want a deposit of at least 5%." : "";
    rows("mg-what", [[-1, "1% lower"], [1, "1% higher"], [2, "2% higher"]].map(function (d) {
      var r2 = Math.max(rate + d[0], 0), m2 = pay(loan, r2, years, io), diff = m2 - m;
      return [d[1] + " (" + r2.toFixed(2).replace(/\.?0+$/, "") + "%)", gbp(m2) + " a month <i>(" + (diff < 0 ? "-" : "+") + gbp(diff) + ")</i>"];
    }));
  }
  function tidy(e) {
    if (!e.target || !/^mg-[pd]$/.test(e.target.id || "")) return;
    var v = num(e.target.id); e.target.value = v ? Math.round(v).toLocaleString("en-GB") : "";
  }
  document.addEventListener("input", function (e) { if (e.target && /^mg-/.test(e.target.id || "")) run(); });
  document.addEventListener("change", function (e) { if (e.target && /^mg-/.test(e.target.id || "")) { tidy(e); run(); } });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run); else run();
}
function bjMortgage(html) {
  if (html.includes('id="mortgage"')) return html;
  if (html.split(BJ_MORT_JUMP).length !== 2 || html.split(BJ_MORT_BEFORE).length !== 2) return html;
  html = html.replace(BJ_MORT_JUMP, () => BJ_MORT_JUMP + '<a href="#mortgage">Mortgage</a>');
  html = html.replace(BJ_MORT_BEFORE, () => BJ_MORT_HTML + "<script>(" + BJ_MORT_SCRIPT.toString() + ")();</" + "script>\n" + BJ_MORT_BEFORE);
  if (html.split(BJ_MORT_LEDE[0]).length === 2) html = html.replace(BJ_MORT_LEDE[0], () => BJ_MORT_LEDE[1]);
  return html;
}

// ---- /guides hub: a "New guides" row above the Stoke row, the four guides in the search list, and the count ----
const BJ_INDEX_BEFORE = '<section class="sec"><style>.who.sg3{';
const BJ_INDEX_CARDS = [
  ["w2", "Buying a home", "From your budget to the keys.", ["how-to-buy-a-house-step-by-step", "first-time-buyer-guide"]],
  ["w4", "Buying in the countryside", "The extra checks a rural home needs.", ["buying-a-rural-home-in-staffordshire"]],
  ["w1", "Choosing an agent", "What to ask before you sign.", ["questions-to-ask-an-estate-agent"]],
].map((c) => [c[0], c[1], c[2], c[3].filter((sl) => !BJ_HELD.includes(sl))]).filter((c) => c[3].length);
const BJ_INDEX_SECTION = `<section class="sec" id="bj-new-guides"><div class="sechead"><div class="eyebrow">New guides</div><h2>${BJ_HELD.length ? "Buying a home" : "Buying a home, and choosing an agent"}</h2></div><style>.who.bjg{grid-template-columns:repeat(${BJ_INDEX_CARDS.length},1fr)}@media (max-width:980px){.who.bjg{grid-template-columns:1fr}}</style><div class="who bjg">` +
  BJ_INDEX_CARDS.map(([cls, h, p, slugs]) => `<div class="wcard ${cls}"><div class="top"><h3>${h}</h3><p>${p}</p></div><ul>` +
    slugs.map((sl) => `<li><a href="/guides/${sl}">${BJ_CARDS[sl][0]}</a></li>`).join("") + "</ul></div>").join("") + "</div></section>";
function bjGuidesIndex(html) {
  if (html.includes('id="bj-new-guides"')) return html;
  if (html.split(BJ_INDEX_BEFORE).length === 2) html = html.replace(BJ_INDEX_BEFORE, () => BJ_INDEX_SECTION + BJ_INDEX_BEFORE);
  if (html.split("var G=[{").length === 2) {
    const n = 65 + BJ_LIVE_GUIDES.length;
    const items = BJ_LIVE_GUIDES.map((g) => JSON.stringify({ t: BJ_CARDS[g.slug][0], d: BJ_CARDS[g.slug][1], c: g.cat[1], u: g.path })).join(",");
    html = html.replace("var G=[{", () => "var G=[" + items + ",{");
    html = html.split("Search 65 guides").join("Search " + n + " guides").split("<h2>All 65 guides</h2>").join("<h2>All " + n + " guides</h2>")
               .split('<div class="stamp"><b>65</b>').join('<div class="stamp"><b>' + n + "</b>");
  }
  return html;
}

/* ---- Lines to add inside fetch() ----
  next to the Stoke guide lines, before the template path is fetched:
    const bjPage = bjFor(url.pathname);
    if (bjPage) url.pathname = BJ_TEMPLATE;
  next to `if (stokeGuide && res.ok) html = buildStokeGuide(html, stokeGuide);`:
    if (bjPage && res.ok) html = bjBuild(html, bjPage);
  straight after the addStokeToGuidesIndex line:
    if (/^\/guides(\/|\/index(\.html)?)?$/.test(new URL(request.url).pathname) && res.ok) html = bjGuidesIndex(html);
  straight after `if (isCalc && res.ok) html = buildCalculators(html);`:
    if (isCalc && res.ok) html = bjMortgage(html);
  ---- Links (small edits to existing constants, each checked to match exactly once) ----
  SLIM_NAV, Resources menu, after the Calculators link:  <a href=/faq>FAQs<small>Straight answers on fees, selling and buying</small></a>
  MOBILE_MENU, Resources accordion, after Calculators:   <a href=/faq>FAQs</a>
  AEF_GROUPS Resources (footer thread's constant; tell that thread first): ['FAQs', '/faq'], ['Glossary', '/glossary'], ['Our promise', '/our-promise'] before ['My account', '/account']
  AEF_LEGAL: ['Accessibility', '/accessibility'] before ['Company information', '/legal']
  Sitemap: add the eight new addresses wherever the Worker lists extra pages for /sitemap.xml.
  UNDO: remove the four call lines (and the link edits). ---- */
// ---------- end of batch one ----------

// ---- Buyer ID check charge (thanby, 13 Dec 2026: buyers are charged £50 + VAT for ID checks). ----
// The site said in many places that buyers pay nothing. This corrects those lines on every page as it is served.
// Replacement text has no quotes or slashes, so it is safe inside the page templates and scripts too.
const ID_FEE_NOTE = "only £50 + VAT (£60) per purchase for ID checks";
const ID_FEE_RULES = [
  [/<span>Buyers pay nothing<\/span>/g, "<span>No buyer fee</span>"],
  [/(N|n)othing for your buyer to pay/g, (m, n) => (n === "N" ? "No" : "no") + " fee for your buyer, " + ID_FEE_NOTE],
  [/\b((?:Y|y)our buyer|(?:B|b)uyers) pays? (us )?nothing(?: to us)?/g, (m, who, us) => who + (/buyer$/.test(who) ? " pays " : " pay ") + (us || "") + "no fee, " + ID_FEE_NOTE],
  [/\b(N|n)o buyer fee(?! \(ID)/g, (m, n) => n + "o buyer fee (ID checks £50 + VAT per purchase)"],
];
// Founders' experience (thanby, 14 Dec 2026: "combined experience of 20 years" in property), on pages served from elsewhere.
const EXP_RULES = [
  ["Assured Estates was founded by three landlords. ", "Assured Estates was founded by three landlords with a combined 20 years' experience in property. "],
  ["<b>Founded by three landlords</b><span>With backgrounds in development and development finance</span>", "<b>20 years' combined experience</b><span>Three landlords with backgrounds in development and development finance</span>"],
  ["We've bought, sold and built property ourselves, so", "We've bought, sold and built property ourselves for a combined 20 years, so"],
  ["Buying? <span>You pay us nothing</span>", "Buying? <span>No fee to pay us</span>"],
  ["We don't charge buyers on the open market.", "We don't charge buyers a fee on the open market, only £50 + VAT (£60) per purchase for ID checks."],
];
function idFee(html) {
  for (const [a, b] of EXP_RULES) if (html.includes(a)) html = html.split(a).join(b);
  for (const [re, to] of ID_FEE_RULES) html = html.replace(re, to);
  return html;
}
