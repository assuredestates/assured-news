// ---- Growth v1 (13): page data for Google and AI search (21 Dec 2026). gzAfter tidies the business details and adds
// breadcrumbs where a page has none; gzRobots names the AI crawlers in robots.txt; GZ_LLMS is served at /llms.txt. ----
const GZ_ORG = "https://assuredestates.co.uk/#org", GZ_BASE = "https://assuredestates.co.uk";
const GZ_PARENT = { guides: ["Guides", "/guides/"], areas: ["Areas we cover", "/areas"], calculators: ["Calculators", "/calculators"], auctions: ["Auctions", "/auctions"] };
const GZ_NAMES = { "/contact": "Contact us", "/about": "About us", "/auctions": "Auctions", "/buy": "Buy", "/sell": "Sell", "/our-promise": "Our promise", "/estate-agency": "Estate agency", "/landlords-and-investors": "Landlords and investors", "/developers-and-land": "Developers and land", "/commercial": "Commercial property", "/faq": "Questions", "/which-route": "Estate agency or auction?", "/calculators": "Calculators", "/price-guide": "Sold prices by postcode", "/instant-valuation": "Instant online valuation", "/areas": "Areas we cover", "/glossary": "Glossary" };
const GZ_SKIP = /^\/(properties|account|news|local-data|house-prices|admin|auctions\/(lot|api|admin|account))/;
function gzText(s) { return String(s).replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&[a-z]+;/g, " ").replace(/\s+/g, " ").trim(); }
function gzLd(o) { return '<script type="application/ld+json">' + JSON.stringify(o).replace(/</g, "\\u003c") + "</script>"; }
// Our official profiles, listed in the business details so search engines link them to the site.
const GZ_SAME = ["https://www.instagram.com/assured.estates/", "https://www.tiktok.com/@assured.estates", "https://www.linkedin.com/company/147104509/", "https://www.facebook.com/profile.php?id=61597239700481"];
function gzAfter(h, path) {
  if (h.includes('\\"@context')) return h; // pages built in the browser from a template carry their own data
  // Business details: one business everywhere (same @id), covering the counties we now serve.
  h = h.replace(/(<script[^>]*application\/ld\+json[^>]*>)([\s\S]*?)(<\/script>)/g, (all, a, body, c) => {
    let j; try { j = JSON.parse(body); } catch (e) { return all; }
    let changed = false;
    const fix = (it) => {
      if (!it || it["@type"] !== "RealEstateAgent") return;
      if (!it["@id"]) { it["@id"] = GZ_ORG; it.url = GZ_BASE + "/"; changed = true; }
      if (it["@id"] === GZ_ORG && Array.isArray(it.areaServed)) for (const n of ["Worcestershire", "Shropshire"])
        if (!it.areaServed.some((x) => x && x.name === n)) { it.areaServed.push({ "@type": "AdministrativeArea", name: n }); changed = true; }
      if (it["@id"] === GZ_ORG) {
        const sa = Array.isArray(it.sameAs) ? it.sameAs : (it.sameAs ? [it.sameAs] : []);
        for (const u of GZ_SAME) if (!sa.some((x) => String(x).replace(/\/$/, "") === u.replace(/\/$/, ""))) { sa.push(u); changed = true; }
        if (sa.length) it.sameAs = sa;
      }
    };
    if (Array.isArray(j["@graph"])) j["@graph"].forEach(fix); else fix(j);
    return changed ? a + JSON.stringify(j).replace(/</g, "\\u003c") + c : all;
  });
  // Breadcrumbs on pages that have none.
  if (path !== "/" && !GZ_SKIP.test(path) && !h.includes("BreadcrumbList")) {
    const t = /<title>([\s\S]*?)<\/title>/.exec(h), h1 = /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(h);
    const name = GZ_NAMES[path] || (t ? gzText(t[1]).split(" | ")[0].trim() : "");
    if (name && name.length < 140 && !/can.t find/i.test(name + (h1 ? gzText(h1[1]) : ""))) {
      const parts = path.split("/").filter(Boolean), items = [["Home", "/"]];
      if (parts.length > 1 && GZ_PARENT[parts[0]]) items.push(GZ_PARENT[parts[0]]);
      items.push([name, path]);
      const ld = gzLd({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x[0], item: GZ_BASE + x[1] })) });
      const at = h.indexOf("</head>");
      if (at > 0) h = h.slice(0, at) + ld + h.slice(at);
    }
  }
  return h;
}
// robots.txt: name the AI search crawlers, with the same rules as everyone else. (A crawler that finds a group
// with its own name ignores the "*" group, so the Disallow lines are repeated.)
const GZ_BOTS = ["OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User"];
const GZ_NOBOTS = ["GPTBot", "Google-Extended", "Applebot-Extended", "CCBot", "Bytespider", "meta-externalagent", "cohere-training-data-crawler", "Diffbot", "ImagesiftBot", "Omgilibot", "Timpibot", "AI2Bot", "HTTrack", "Wget"];
function gzRobots(t) {
  if (t.includes("OAI-SearchBot")) return t;
  const m = /User-agent:\s*\*\s*\n([\s\S]*?)(\n\s*\n|\nSitemap:)/.exec(t);
  if (!m) return t;
  const rules = m[1].trim();
  const add = "\n# AI search and assistants: welcome, same rules as above. Summary for them: https://assuredestates.co.uk/llms.txt\n" + GZ_BOTS.map((b) => "User-agent: " + b).join("\n") + "\n" + rules + "\n\n# AI training crawlers and website copiers: not allowed (also blocked at our firewall)\n" + GZ_NOBOTS.map((b) => "User-agent: " + b).join("\n") + "\nDisallow: /\n";
  const at = m.index + m[0].length - m[2].length;
  return t.slice(0, at) + "\n" + add + t.slice(at);
}
function gzLlms(idx) {
  const towns = idx && Array.isArray(idx.towns) ? idx.towns : [];
  const fees = towns.filter((t) => t.slug !== "solihull").map((t) => `- [Estate agent fees ${t.county ? "across" : "in"} ${t.name}](${GZ_BASE}/estate-agent-fees-${t.slug})`).join("\n");
  const prices = towns.map((t) => `- [${t.name} house prices](${GZ_BASE}/house-prices/${t.slug})`).join("\n");
  return `# Assured Estates

> Estate agents and property auctioneers across Staffordshire and the Midlands, including Stoke-on-Trent, Birmingham, Wolverhampton, Coventry, Solihull, Stafford, Worcestershire and Shropshire. Sales only (no lettings). Every fee is published before you sign.

Assured Estates is the trading name of Assured Estates Group Limited, company number 17612381, registered in England. Phone and WhatsApp 0121 815 0208, email enquiries@assuredestates.co.uk. Open 8:00 to 18:00, Monday to Saturday.

## Fees (as published on ${GZ_BASE}/fees)

- Estate agency, sellers: 1% + VAT of the sale price, paid on completion. No sale, no fee.
- Agreement: 12 weeks' sole agency, then two weeks' notice. Withdrawal fee of £300 + VAT if the home is taken off the market during the 12 weeks.
- Buyers on the open market pay no fee to us, only £50 + VAT (£60) per purchase for ID checks.
- Auction: sellers and buyers each pay 1.5% + VAT, minimum £2,000 + VAT. No entry fee, no legal pack fee, no marketing fee. Our first auction is in late June 2027.
- A free written valuation is given within 72 hours. Online marketing uses the major property portals, including Rightmove, Zoopla, PrimeLocation and OnTheMarket.

## Main pages

- [Our fees](${GZ_BASE}/fees): every fee, with worked examples
- [Sell your home](${GZ_BASE}/sell): free valuation
- [Instant online valuation](${GZ_BASE}/instant-valuation)
- [Auctions](${GZ_BASE}/auctions) and [selling at auction](${GZ_BASE}/sell-at-auction)
- [Estate agency or auction? A one-minute check](${GZ_BASE}/which-route)
- [House price reports](${GZ_BASE}/market-reports): sold prices by town, postcode and street, from HM Land Registry
- [Property calculators](${GZ_BASE}/calculators): stamp duty, cost of selling, rental yield
- [Guides](${GZ_BASE}/guides/) for sellers, buyers, landlords and auction buyers
- [Local data](${GZ_BASE}/local-data): schools, stations, crime, council tax, broadband and more
- [Areas we cover](${GZ_BASE}/areas)
- [Our 12 promises](${GZ_BASE}/our-promise) and [About us](${GZ_BASE}/about)
${fees ? `
## Estate agent fees by town

${fees}
- [Estate agent fees in Solihull compared](${GZ_BASE}/guides/estate-agent-fees-solihull-compared)
` : ""}${prices ? `
## House prices by town

${prices}
` : ""}
## Sitemaps

- ${GZ_BASE}/sitemap.xml
- ${GZ_BASE}/house-prices/sitemap.xml
- ${GZ_BASE}/local-data/sitemap.xml
- ${GZ_BASE}/news/sitemap.xml
`;
}
