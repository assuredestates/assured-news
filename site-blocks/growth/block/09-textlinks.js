// ---- Growth v1.1: words in the text link to their pages (thanby 20 Dec 2026: "if i click porpeorty acutions it
// should take me to that page") ----
// In the running text of an article, the first mention of a subject that has its own page becomes an ordinary,
// visible link to it. Kept modest so pages still read well: at most GX_MAX new links a page, one per target, never
// to the page itself or to a page the text already links to, and never inside a heading, a link, a button, a form,
// a table or a calculator. Only whole phrases are matched.
const GX_MAX = 6;
const GX_LINKS = [
  ["/auctions", ["property auctions", "property auction", "online auctions", "online auction"]],
  ["/estate-agency", ["estate agency service", "estate agency"]],
  ["/instant-valuation", ["instant online valuation", "instant valuation", "online valuation"]],
  ["/sell#form", ["free written valuation", "free valuation", "valuation visit"]],
  ["/fees", ["our fees", "estate agent fees", "estate agency fees"]],
  ["/calculators/stamp-duty-calculator", ["stamp duty land tax", "stamp duty"]],
  ["/calculators/rental-yield-calculator", ["rental yield", "gross yield"]],
  ["/calculators/auction-buying-costs", ["costs of buying at auction", "auction buying costs"]],
  ["/guides/what-is-in-an-auction-legal-pack", ["auction legal pack", "legal pack"]],
  ["/guides/guide-price-vs-reserve-price", ["reserve price", "guide price"]],
  ["/guides/bridging-loans-and-auction-finance", ["bridging loans", "bridging loan", "auction finance", "bridging finance"]],
  ["/guides/conveyancing-for-sellers", ["conveyancing"]],
  ["/guides/exchange-and-completion-explained", ["exchange of contracts", "exchange and completion"]],
  ["/guides/capital-gains-tax-when-you-sell", ["capital gains tax"]],
  ["/probate-valuation", ["probate valuation"]],
  ["/probate-property-auction", ["probate property", "probate sale", "probate sales"]],
  ["/landlords-and-investors", ["buy-to-let investors", "landlords and investors"]],
  ["/developers-and-land", ["development land", "development sites", "development site"]],
  ["/properties/commercial", ["commercial property for sale", "commercial properties"]],
  ["/price-guide", ["sold prices", "sold price"]],
  ["/market-reports", ["house price reports", "house prices"]],
  ["/which-route", ["estate agency or auction", "auction or estate agent"]],
  ["/our-promise", ["our 12 promises", "our promises"]],
  ["/areas", ["areas we cover"]],
  ["/glossary", ["glossary"]],
];
let GX_RE = null, GX_TO = null;
function gxBuild() {
  GX_TO = {}; const all = [];
  for (const [to, ps] of GX_LINKS) for (const p of ps) { GX_TO[p] = to; all.push(p); }
  // Towns that have their own estate agency page.
  for (const slug of Object.keys(GR_TOWNS)) { const n = GR_TOWNS[slug]; if (n.length > 4) { GX_TO["estate agents in " + n.toLowerCase()] = "/estate-agents-" + slug; all.push("estate agents in " + n.toLowerCase()); } }
  all.sort((a, b) => b.length - a.length);
  GX_RE = new RegExp("(^|[^A-Za-z0-9-])(" + all.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")(?![A-Za-z0-9-])", "gi");
}
const GX_SKIP = /^(a|h1|h2|h3|h4|h5|h6|button|script|style|form|label|select|option|textarea|table|summary|nav|aside|figure|figcaption|svg|code|template|noscript)$/;
function gxAfter(h, path) {
  if (path === "/" || /^\/(privacy|cookies|terms|terms-of-business|auction-terms|legal|complaints|anti-money-laundering|anti-harassment|accessibility|register|contact|account|properties|sold)(\/|$)/.test(path)) return h;
  const a0 = h.indexOf("<article"), a1 = h.indexOf("</article>");
  if (a0 < 0 || a1 < a0 || grCount(h, "</article>") !== 1 || h.includes(' class="gx"')) return h;
  if (!GX_RE) gxBuild();
  const art = h.slice(a0, a1), have = new Set(), self = path.replace(/#.*$/, "");
  art.replace(/<a\b[^>]*\shref="([^"#?]*)/g, (x, u) => { have.add(u.replace(/^https:\/\/assuredestates\.co\.uk/, "").replace(/\/$/, "") || "/"); return x; });
  const parts = art.split(/(<[^>]+>)/), stack = [];
  let added = 0, inText = 0, skip = 0;
  for (let i = 0; i < parts.length && added < GX_MAX; i++) {
    const s = parts[i];
    if (!s) continue;
    if (s[0] === "<") {
      const m = /^<(\/?)([a-zA-Z0-9]+)/.exec(s);
      if (!m || /\/>$/.test(s) || /^(br|img|hr|input|meta|link|source|wbr)$/i.test(m[2])) continue;
      const tag = m[2].toLowerCase(), off = GX_SKIP.test(tag) || /\sclass="[^"]*\b(gc|gf|gl|gq|gi|cta|crumbs|toc|box|iv|rp)[\w-]*/.test(s) || /<!--/.test(s);
      if (!m[1]) { stack.push([tag, off]); if (off) skip++; if (tag === "p" || tag === "li") inText++; }
      else { for (let k = stack.length - 1; k >= 0; k--) { const t = stack.pop(); if (t[1]) skip--; if (t[0] === "p" || t[0] === "li") inText--; if (t[0] === tag) break; } }
      continue;
    }
    if (skip > 0 || inText <= 0 || s.length < 12) continue;
    let done = false;
    parts[i] = s.replace(GX_RE, (all, pre, phrase) => {
      if (done || added >= GX_MAX) return all;
      const to = GX_TO[phrase.toLowerCase()], bare = to.replace(/#.*$/, "");
      if (!to || bare === self || have.has(bare)) return all;
      have.add(bare); added++; done = true;                              // one new link in any one run of text
      return pre + '<a class="gx" href="' + to + '">' + phrase + "</a>";
    });
  }
  return added ? h.slice(0, a0) + parts.join("") + h.slice(a1) : h;
}
