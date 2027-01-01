// ---------- Simple navigation (26 December 2026) ----------
// The owner asked whether the site was too complicated and chose (card "Yes, but keep the two-row header") a simpler layout:
//   computer menu: Sell, Buy, Commercial, Lettings, Auctions, Advice, News, Contact, at most 5 links each (Lettings and News keep
//   their own menus); phone menu the same, opening with one big "Get a free valuation" button;
//   every valuation link in the header and footer goes to /valuation (the page that lets people pick a home visit,
//   a video call or an instant figure); the footer keeps its contact part and has five short link columns and fewer legal links,
//   and the separate "More on this site" link index above it is removed. The top row's valuation link shows the ways we value,
//   video call first (the owner prefers video valuations), and /valuation lists the video call first.
// The two-row top row stays; only its valuation link changes. No page is removed. This is the OUTERMOST block, so it sees
// the finished page. Each part checks its own anchors: if one is missing, that part is skipped and the page keeps what it had.
// OFF SWITCH: SN_ON = false.
const SN_ON = true;
const SN_INNER = SN_PREV;
// Virtual staging in the Sell menu (owner's pick, 1 Jan 2027): a ready-made link, as no older menu had one to borrow
const SN_STAGE = '<a class="nv-l" href="/virtual-staging" data-b="See virtual staging" data-img="/_vc/403e5c4/staging-after-800.jpg" data-k="Virtual staging" data-t="Empty rooms, furnished on screen"><span class="nv-ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 11V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v4"/><path d="M3 12a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v6H3z"/><path d="M6 18v2M18 18v2"/></svg></span><span><strong>Virtual staging</strong><em>Empty rooms furnished on screen, free</em></span></a>';
const SN_DESK = [
  // menu word, its own link, [links: address, or [address, borrow the link of, heading, line under it, small photo title]], card [href, small, strong, button] or null to keep the card it had, menu it takes the card and panel from
  ["Sell", "/sell", [["/valuation", "/sell", "Free valuation", "Video call, home visit or an instant figure", "Free valuation"], ["/estate-agency", "", "How selling works", ""], "/how-we-market", SN_STAGE, "/fees", "/sold"], ["/valuation", "Free valuation", "What is your home worth?", "Get a free valuation \u2192"], "Residential"],
  ["Buy", "/buy", ["/buy", "/price-guide", "/local-data", "/areas", "/calculators"], ["/buy", "Buying", "Looking for a home?", "Register as a buyer \u2192"], "Residential"],
  ["Commercial", "/commercial", ["/commercial", "/how-we-market-commercial", ["/developers-and-land", "", "Land and development", "Sites, plots and development deals"], "/farms-and-land", "/developers"], null, "Commercial"],
  // Lettings keeps its own menu as the site builds it; the owner asked for it back, 26 Dec 2026 17:18 UTC
  ["Lettings", "", "keep", null, "Lettings"],
  ["Auctions", "/auctions", [["/auctions", "", "Our auction house", ""], "/auctions/appraisal", "/auctions/buying-guide", "/account/create?for=auctions", "/how-we-market-auction"], null, "Auctions"],
  ["Advice", "/guides/", ["/guides/", "/calculators", "/faq", "/glossary"], null, "Resources"],
  // News keeps its own menu as the site builds it (latest weekly editions); the owner asked for it back, 26 Dec 2026 17:18 UTC
  ["News", "", "keep", null, "News"],
  ["Contact", "/contact", ["/contact", "tel:+441218150208", "https://wa.me/441218150208", "/about", "/our-promise"], ["/valuation", "Free valuation", "What is your home worth?", "Get a free valuation \u2192"], "Contact"],
];
const SN_PHONE = [
  ["Sell", [["/valuation", "Free valuation"], ["/estate-agency", "How selling works"], ["/how-we-market", "How we market your home"], ["/virtual-staging", "Virtual staging"], ["/fees", "Our fees"], ["/sold", "Homes that have sold"]]],
  ["Buy", [["/buy", "Buy a property"], ["/price-guide", "Price guide"], ["/local-data", "Local area facts"], ["/areas", "Areas we cover"], ["/calculators", "Calculators"]]],
  ["Commercial", [["/commercial", "Commercial property"], ["/how-we-market-commercial", "How we market commercial property"], ["/developers-and-land", "Land and development"], ["/farms-and-land", "Farms, land and smallholdings"], ["/developers", "Developers"]]],
  ["Lettings", [["/lettings", "Our lettings service, launching soon"], ["/lettings/rental-valuation", "What rent could I get?"], ["/lettings#calculators", "Landlord calculators"], ["/lettings/guides", "Landlord guides"]]],
  ["Auctions", [["/auctions", "Our auction house"], ["/auctions/appraisal", "Free auction valuation"], ["/auctions/buying-guide", "How to buy at auction"], ["/account/create?for=auctions", "Register for auctions"], ["/how-we-market-auction", "How we market at auction"]]],
  ["Advice", [["/guides/", "Guides"], ["/calculators", "Calculators"], ["/faq", "FAQs"], ["/glossary", "Glossary"]]],
  ["News", [["/news", "Property news"], ["/news/guides", "Local property guides"], ["/news#email", "News by email"]]],
  ["Contact", [["/contact", "Send us a message"], ["/about", "Who we are"], ["/our-promise", "Our 12 promises"]]],
];
// Footer link groups. The owner asked for a longer footer with more links (26 Dec 2026 18:23 UTC, "i dont mind if it looks too busy").
const SN_FOOT = [
  ["Selling", [["/valuation", "Free valuation"], ["/valuation#video", "Video valuation"], ["/instant-valuation", "Instant estimate"], ["/estate-agency", "How selling works"], ["/how-we-market", "How we market your home"], ["/fees", "Our fees"], ["/which-route", "Agent or auction?"], ["/sold", "Homes we have sold"], ["/landlords-and-investors", "Landlords and investors"], ["/virtual-staging", "Virtual staging"]]],
  ["Buying", [["/buy", "Buying with us"], ["/properties", "Homes for sale"], ["/properties/commercial", "Commercial for sale"], ["/off-plan-register", "New homes off plan"], ["/guides/how-to-buy-a-house-step-by-step", "How to buy a house"], ["/guides/first-time-buyer-guide", "First-time buyer guide"], ["/price-guide", "Sold prices near you"], ["/calculators/stamp-duty-calculator", "Stamp duty calculator"]]],
  ["Auctions", [["/auctions", "Property auctions"], ["/auctions/lots", "Current lots"], ["/auctions/results", "Auction results"], ["/auctions/appraisal", "Free auction appraisal"], ["/account/create?for=auctions", "Register to bid"], ["/auctions/buying-guide", "Buying at auction"], ["/auctions/selling-guide", "Selling at auction"], ["/how-we-market-auction", "How we market auction lots"], ["/traditional-or-conditional-auction", "Traditional or conditional?"], ["/probate-property-auction", "Probate property auctions"], ["/auction-help", "Auction help"]]],
  ["Commercial and land", [["/commercial", "Sell your commercial property"], ["/how-we-market-commercial", "How we market commercial"], ["/developers-and-land", "Land and development"], ["/farms-and-land", "Farms and land"], ["/developers", "Developers and new homes"], ["/developers/new-build-prices", "New-build prices"], ["/developers/how-to-sell-off-plan", "Selling off plan"], ["/services", "All our services"], ["/sectors", "Sectors we work in"], ["/consultancy", "Property consultancy"]]],
  ["Lettings", [["/lettings", "Lettings, launching soon"], ["/lettings/rental-valuation", "What rent could I get?"], ["/lettings/guides", "Landlord guides"], ["/lettings/guides/first-time-landlord-checklist", "First-time landlord checklist"], ["/lettings/guides/renters-rights-act-landlords-guide", "Renters' Rights Act explained"], ["/lettings/guides/let-or-sell-your-house", "Let or sell your house?"], ["/lettings/guides/rental-yields-staffordshire-midlands", "Rental yields in the Midlands"], ["/calculators/rental-yield-calculator", "Rental yield calculator"]]],
  ["Tools and local data", [["/calculators", "Calculators"], ["/calculators/cost-of-selling-a-house", "Cost of selling"], ["/calculators/auction-or-estate-agent", "Auction or estate agent?"], ["/calculators/auction-buying-costs", "Auction buying costs"], ["/local-data", "Local area facts"], ["/market-reports", "House price reports"], ["/market-report.pdf", "Download market report"], ["/glossary", "Property glossary"], ["/faq", "FAQs"]]],
  ["Company", [["/about", "About us"], ["/our-promise", "Our 12 promises"], ["/news", "Property news"], ["/guides/", "Guides"], ["/contact", "Contact us"], ["/book-a-valuation", "Book a home visit"], ["/account", "Log in"], ["/vulnerable-customers", "Extra help if you need it"]]],
];
// Wide rows under the columns (towns, auction areas, popular guides): one line of links each on a computer, an accordion on a phone.
const SN_ROWS = [
  ["Estate agents in", [["/estate-agents-stoke-on-trent", "Stoke-on-Trent"], ["/estate-agents-birmingham", "Birmingham"], ["/estate-agents-solihull", "Solihull"], ["/estate-agents-coventry", "Coventry"], ["/estate-agents-wolverhampton", "Wolverhampton"], ["/estate-agents-walsall", "Walsall"], ["/estate-agents-dudley", "Dudley"], ["/estate-agents-west-bromwich", "West Bromwich"], ["/estate-agents-sutton-coldfield", "Sutton Coldfield"], ["/estate-agents-newcastle-under-lyme", "Newcastle-under-Lyme"], ["/estate-agents-stafford", "Stafford"], ["/estate-agents-lichfield", "Lichfield"], ["/estate-agents-tamworth", "Tamworth"], ["/estate-agents-burton-upon-trent", "Burton upon Trent"], ["/estate-agents-cannock", "Cannock"], ["/estate-agents-nuneaton", "Nuneaton"], ["/estate-agents-rugby", "Rugby"], ["/estate-agents-leamington-spa", "Leamington Spa"], ["/estate-agents-staffordshire", "Staffordshire"], ["/estate-agents-warwickshire", "Warwickshire"], ["/areas", "All areas"]]],
  ["Property auctions in", [["/property-auction-birmingham", "Birmingham"], ["/property-auction-stoke-on-trent", "Stoke-on-Trent"], ["/property-auction-wolverhampton", "Wolverhampton"], ["/property-auction-coventry", "Coventry"], ["/property-auction-solihull", "Solihull"], ["/property-auction-walsall", "Walsall"], ["/property-auction-dudley", "Dudley"], ["/property-auction-west-bromwich", "West Bromwich"], ["/property-auction-sutton-coldfield", "Sutton Coldfield"], ["/property-auction-newcastle-under-lyme", "Newcastle-under-Lyme"], ["/property-auction-stafford", "Stafford"], ["/property-auction-lichfield", "Lichfield"], ["/property-auction-tamworth", "Tamworth"], ["/property-auction-burton-upon-trent", "Burton upon Trent"], ["/property-auction-cannock", "Cannock"], ["/property-auction-nuneaton", "Nuneaton"], ["/property-auction-rugby", "Rugby"], ["/property-auction-leamington-spa", "Leamington Spa"], ["/property-auction-staffordshire", "Staffordshire"], ["/property-auction-warwickshire", "Warwickshire"]]],
  ["Popular guides", [["/guides/how-to-sell-your-house-step-by-step", "How to sell your house"], ["/guides/choosing-an-estate-agent", "Choosing an estate agent"], ["/guides/how-to-sell-a-property-fast", "Selling fast"], ["/guides/probate-sales-steps-for-executors", "Selling for executors"], ["/guides/selling-a-house-during-divorce", "Selling during a divorce"], ["/guides/is-auction-right-for-my-property", "Is auction right for me?"], ["/guides/how-to-buy-at-auction-step-by-step", "Buying at auction step by step"], ["/guides/buying-at-auction-with-a-mortgage", "Auction with a mortgage"], ["/guides/stamp-duty-in-england", "Stamp duty explained"], ["/guides/capital-gains-tax-when-you-sell", "Capital gains tax"], ["/guides/stoke-on-trent-house-prices", "Stoke-on-Trent house prices"], ["/guides/selling-land-without-planning", "Selling land without planning"]]],
];
const SN_LEGAL = [["/terms-of-business", "Terms of business"], ["/auction-terms", "Auction terms"], ["/bidder-code-of-conduct", "Bidder code of conduct"], ["/terms", "Website terms"], ["/privacy", "Privacy"], ["/cookies", "Cookies"], ["/complaints", "Complaints"], ["/anti-money-laundering", "Anti-money laundering"], ["/anti-harassment", "Anti-harassment"], ["/accessibility", "Accessibility"], ["/legal", "All policies"], ["/site-map", "Site map"]];
const SN_X = ":not(#sn1):not(#sn2):not(#sn3):not(#sn4):not(#sn5):not(#sn6):not(#sn7)";
const SN_CSS = '<style id="sn-css">'
  + "html body header .nv-p.sn-p" + SN_X + "{grid-template-columns:500px 260px!important;width:760px!important;max-width:calc(100vw - 40px)!important;min-height:480px!important}html body header .nv-p.sn-p" + SN_X + " .nv-ls{grid-template-columns:minmax(0,1fr)!important;align-content:start!important}"
  // our menu pictures are drawn 600x1260: shown 260px wide from the top in a 480px card, the drawing (e.g. the five steps) stays whole above the caption (Thanby's screenshots, 26 Dec 2026)
  + "html body header .nv-p.sn-p" + SN_X + " .nv-f{min-height:480px!important;height:auto!important}html body header .nv-p" + SN_X + " .nv-f img{object-position:50% 0!important}"
  // every big menu lines up with the right-hand end of the menu bar (the bar ends 64px from the edge, 40px under 1440px), not the middle of the page (Thanby, 26 Dec 2026)
  + "@media (min-width:1261px){html body header nav.hx-words>.nv-i>.nv-p" + SN_X + "{left:auto!important;right:40px!important;margin:0!important;transform:none!important}}"
  + "@media (min-width:1440px){html body header nav.hx-words>.nv-i>.nv-p" + SN_X + "{right:64px!important}}"
  // the orange line under the page's own section hides while another menu is open, so only the open menu is underlined
  + "html body header nav.hx-words:has(>.nv-i.on)>.nv-i:not(.on)>.nv-h.tr-on::after{transform:scaleX(0)!important}"
  + "html body .hx-panel nav a.sn-big" + SN_X + "{display:block!important;background:#F47B20!important;color:#1B1B1B!important;text-align:center!important;font-weight:700!important;font-size:19px!important;line-height:1.3!important;padding:17px 12px!important;margin:4px 0 18px!important;text-decoration:none!important;border:0!important;border-radius:0!important}"
  + "html body .hx-panel nav a.sn-big" + SN_X + " small{display:block;font-weight:400;font-size:13px;margin-top:2px;color:#2B2B2B}"
  + "@media (min-width:1000px){html body footer#ae-foot" + SN_X + " nav.aef-cols.sn-cols{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:28px 32px!important}"
  + "html body footer#ae-foot" + SN_X + " nav.aef-cols.sn-cols>.aef-areas+.aef-areas{border-top:0!important;padding-top:4px!important;margin-top:0!important}"
  + "html body footer#ae-foot" + SN_X + " nav.aef-cols.sn-cols>.aef-areas{grid-column:1/-1!important;display:flex!important;flex-wrap:wrap!important;align-items:baseline!important;gap:8px 22px!important;border-top:1px solid rgba(255,255,255,.14)!important;padding-top:22px!important;margin-top:6px!important}"
  + "html body footer#ae-foot" + SN_X + " nav.aef-cols.sn-cols>.aef-areas>ul{display:flex!important;flex-wrap:wrap!important;gap:8px 22px!important;columns:auto!important;column-count:auto!important;grid-template-columns:none!important;margin:0!important;padding:0!important}"
  + "html body footer#ae-foot" + SN_X + " nav.aef-cols.sn-cols>.aef-areas>ul>li{margin:0!important}"
  + "html body footer#ae-foot" + SN_X + " nav.aef-cols.sn-cols>.aef-areas>.aef-h{margin:0!important;min-width:170px!important}}"
  + "html body footer#ae-foot" + SN_X + " nav.aef-cols.sn-cols>.aef-col:not(.aef-areas)>ul>li{margin:0 0 10px!important;padding:0!important;line-height:1.35!important}"
  + "html body footer#ae-foot" + SN_X + " nav.aef-cols.sn-cols a{white-space:normal!important}"
  + "@media (max-width:999px){html body footer#ae-foot" + SN_X + " nav.aef-cols.sn-cols>.aef-areas>ul{grid-template-rows:none!important;grid-auto-flow:row!important;grid-template-columns:repeat(auto-fill,minmax(140px,1fr))!important;gap:12px 20px!important}html body footer#ae-foot" + SN_X + " nav.aef-cols.sn-cols>.aef-areas>ul>li{min-width:0!important}}"
  + "html body .hx-panel nav p.sn-ways" + SN_X + "{display:flex!important;gap:8px!important;margin:-8px 0 18px!important;padding:0!important}"
  + "html body .hx-panel nav p.sn-ways" + SN_X + " a{flex:1 1 0;display:block!important;text-align:center!important;border:1px solid rgba(255,255,255,.45)!important;color:#fff!important;font-size:14px!important;font-weight:600!important;line-height:1.25!important;padding:10px 4px!important;text-decoration:none!important;border-radius:0!important}"
  + "html body .hx-panel nav p.sn-ways" + SN_X + " a em{display:block;font-style:normal;font-weight:500;font-size:11px;color:#F9A15C;letter-spacing:.04em}"
  + "html body .hx-panel .plph-mm a.rpb.rpb-m" + SN_X + ",html body .hx-panel .plph-mm a.rpb.rpb-m" + SN_X + ":hover{background:transparent!important;background-color:transparent!important;color:#fff!important;border:1px solid rgba(255,255,255,.45)!important;box-shadow:none!important}"
  + "html body #hx-hdr .tr-top" + SN_X + "{overflow:visible!important}"
  + ".sn-vw{position:relative;display:inline-flex;align-items:center;height:100%}"
  + ".sn-vm{display:none;position:absolute;top:100%;left:-14px;z-index:60;width:300px;background:#fff;color:#23262B;box-shadow:0 14px 34px rgba(0,0,0,.18);padding:8px 0;text-align:left;font:400 14px/1.35 'DM Sans',Helvetica,Arial,sans-serif}"
  + ".sn-vw:hover .sn-vm,.sn-vw:focus-within .sn-vm{display:block}"
  + ".sn-vm a{display:block!important;padding:10px 18px!important;color:#23262B!important;text-decoration:none!important;height:auto!important;opacity:1!important}"
  + ".sn-vm a:hover,.sn-vm a:focus{background:#F4F1EB!important}"
  + ".sn-vm b{display:block;font-weight:600;font-size:15px}.sn-vm b i{font-style:normal;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;background:#F47B20;color:#1B1B1B;padding:2px 6px;margin-left:8px;vertical-align:2px}"
  + ".sn-vm em{display:block;font-style:normal;color:#5F646B;font-size:13px;margin-top:2px}"
  + ".sn-vm a.sn-vall{border-top:1px solid #E9E4DA;margin-top:6px;color:#B4500B!important;font-weight:600}"
  + "</style>";
// Under the top row's "Book a free valuation": the ways we value, video call first (the owner prefers video valuations, 26 Dec 2026)
const SN_VJS = "<script>(function(){var b=document.querySelector('#hx-hdr .tr-bv');if(!b||!b.parentNode||b.parentNode.classList.contains('sn-vw'))return;"
  + "var w=document.createElement('span');w.className='sn-vw';b.parentNode.insertBefore(w,b);w.appendChild(b);b.setAttribute('aria-haspopup','true');"
  + "var m=document.createElement('span');m.className='sn-vm';m.innerHTML="
  + "'<a href=\"/valuation#video\"><b>Video call<i>Quickest<\\/i><\\/b><em>About half an hour from your sofa, by WhatsApp video, FaceTime or Zoom<\\/em><\\/a>'"
  + "+'<a href=\"/book-a-valuation\"><b>Home visit<\\/b><em>About an hour at your home, Monday to Saturday<\\/em><\\/a>'"
  + "+'<a href=\"/instant-valuation\"><b>Instant estimate<\\/b><em>A rough price range online in under a minute<\\/em><\\/a>'"
  + "+'<a class=\"sn-vall\" href=\"/valuation\">Compare all three \\u2192<\\/a>';w.appendChild(m);})();</script>";
const snEsc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
function snDesk(s) {
  const a = s.indexOf('<nav class="hx-words nv"'), b = a < 0 ? -1 : s.indexOf("</nav>", a);
  if (a < 0 || b < 0) return s;
  const nav = s.slice(a, b), parts = nav.split(/(?=<div class="nv-i[ "])/), open = parts.shift(), by = {}, links = {};
  for (const p of parts) { const m = p.match(/<a class="nv-h"[^>]*>([^<]+)</); if (!m) return s; by[m[1].trim()] = p; }
  for (const m of nav.matchAll(/<a class="nv-l(?: nv-wa)?" href="([^"]+)"[\s\S]*?<\/a>/g)) if (!(m[1] in links)) links[m[1]] = m[0];
  let out = "";
  for (const [word, href, ls, card, from] of SN_DESK) {
    const p = by[from]; if (!p) return s;
    if (ls === "keep") { out += p; continue; }
    const f = p.match(/<a class="nv-f"[\s\S]*?<\/a>/); if (!f) return s;
    let html = "";
    for (const l of ls) {
      if (l === SN_STAGE) { html += l; continue; }
      const [h, src, t, e, k] = Array.isArray(l) ? l : [l, "", "", "", ""];
      let one = links[src || h]; if (!one) return s;
      if (src) one = one.replace(/href="[^"]*"/, 'href="' + h + '"');
      if (t) one = one.replace(/<strong>[^<]*<\/strong>/, () => "<strong>" + t + "</strong>");
      if (e) one = one.replace(/<em>[^<]*<\/em>/, () => "<em>" + e + "</em>");
      if (k) one = one.replace(/data-k="[^"]*"/, () => 'data-k="' + snEsc(k) + '"').replace(/data-t="[^"]*"/, () => 'data-t="' + snEsc(e) + '"');
      html += one;
    }
    let fc = f[0];
    if (card) fc = fc.replace(/href="[^"]*"/, 'href="' + card[0] + '"').replace(/<small>[^<]*<\/small>/, "<small>" + card[1] + "</small>").replace(/<strong>[^<]*<\/strong>/, "<strong>" + card[2] + "</strong>").replace(/<b>[^<]*<\/b>/, "<b>" + card[3] + "</b>");
    out += '<div class="nv-i sn-i"><a class="nv-h" href="' + href + '">' + word + '<i></i></a><div class="nv-p sn-p"><div class="nv-ls">' + html + "</div>" + fc + "</div></div>";
  }
  return s.slice(0, a) + open + out + s.slice(b);
}
function snPhone(s) {
  const c = s.indexOf('<ol class="hx-nav"'), d = c < 0 ? -1 : s.indexOf("</ol>", c);
  if (c < 0 || d < 0) return s;
  const ol = s.slice(c, d), li = SN_PHONE.map(([w, ls], i) => "<li><details><summary><small>0" + (i + 1) + "</small>" + w + '<b aria-hidden="true"></b></summary><div>' + ls.map((x) => '<a href="' + x[0] + '">' + x[1] + "</a>").join("") + "</div></details></li>").join("");
  let t = s.slice(0, c) + ol.slice(0, ol.indexOf(">") + 1) + li + s.slice(d);
  const g = t.indexOf('<a class="hx-plog"');
  if (g > 0 && g < c && !t.includes('class="sn-big"')) t = t.slice(0, g) + '<a class="sn-big" href="/valuation">Get a free valuation<small>Video call, home visit or instant estimate</small></a><p class="sn-ways"><a href="/valuation#video">Video call<em>Quickest</em></a><a href="/book-a-valuation">Home visit</a><a href="/instant-valuation">Instant estimate</a></p>' + t.slice(g);
  return t;
}
function snHeaderLinks(s) {
  // the header, the two-row script after it and the phone menu panel (up to the </header> that closes the panel)
  const a = s.indexOf('id="hx-hdr"'), pn = a < 0 ? -1 : s.indexOf('id="hx-panel"', a);
  let b = pn < 0 ? -1 : s.indexOf("</header>", pn); if (b < 0 && pn > 0) b = s.indexOf("<main", pn);
  if (a < 0 || b < 0) return s;
  let h = s.slice(a, b);
  h = h.split('href="/sell#form"').join('href="/valuation"').split("href=/sell#form>").join("href=/valuation>").split("a('tr-bv','/sell#form'").join("a('tr-bv','/valuation'");
  // the orange underline under the current menu word (two-row header script)
  h = h.replace("var map={'/estate-agency':", "var map={'/sell':['/sell','/valuation','/instant-valuation','/book-a-valuation','/estate-agency','/how-we-market','/virtual-staging','/fees','/sold','/landlords-and-investors','/estate-agents-','/properties'],'/buy':['/buy','/price-guide','/local-data','/areas'],'/guides':['/guides','/calculators','/faq','/glossary'],'/estate-agency':");
  if (!h.includes("sn-vw")) h += SN_VJS;
  return s.slice(0, a) + h + s.slice(b);
}
function snFooter(s) {
  // the light "More on this site" link index above the footer goes: one footer, one set of link lists (bug check, 26 Dec 2026)
  const ga = s.indexOf('<nav class="gl-band"'), gb = ga < 0 ? -1 : s.indexOf("</nav>", ga);
  if (ga > 0 && gb > ga && s.indexOf('<footer id="ae-foot"') > gb) s = s.slice(0, ga) + s.slice(gb + 6);
  const f = s.indexOf('<footer id="ae-foot"'), e = f < 0 ? -1 : s.indexOf("</footer>", f);
  if (f < 0 || e < 0) return s;
  let F = s.slice(f, e);
  F = F.replace('class="aef-val" href="/sell#form"', 'class="aef-val" href="/valuation"');
  const ca = F.indexOf('<nav class="aef-cols"'), cb = ca < 0 ? -1 : F.indexOf("</nav>", ca);
  const ar = ca < 0 ? -1 : F.indexOf('<div class="aef-col aef-areas"', ca);
  if (ca > 0 && cb > ca && ar > ca && ar < cb) {
    const areas = SN_ROWS.map(([h, ls], i) => '<div class="aef-col aef-areas sn-row"><input type="checkbox" id="sn-r' + (i + 1) + '" class="aef-tg" aria-label="Show ' + h + ' links"><label for="sn-r' + (i + 1) + '" class="aef-h">' + h + "</label><ul>" + ls.map((x) => '<li><a href="' + x[0] + '">' + x[1] + "</a></li>").join("") + "</ul></div>").join("");
    const cols = SN_FOOT.map(([h, ls], i) => '<div class="aef-col"><input type="checkbox" id="sn-c' + (i + 1) + '" class="aef-tg" aria-label="Show ' + h + ' links"><label for="sn-c' + (i + 1) + '" class="aef-h">' + h + "</label><ul>" + ls.map((x) => '<li><a href="' + x[0] + '"' + (x[0] === "/calculators" ? ' data-ae-calc="1"' : "") + ">" + x[1] + "</a></li>").join("") + "</ul></div>").join("");
    F = F.slice(0, ca) + '<nav class="aef-cols sn-cols" aria-label="Footer">' + cols + areas + F.slice(cb);
  }
  const sa = F.indexOf('<div class="ssf"'), sb = F.indexOf('<div class="aef-bot">');
  if (sa > 0 && sb > sa) F = F.slice(0, sa) + F.slice(sb);
  const la = F.indexOf('<nav class="aef-legal"'), lb = la < 0 ? -1 : F.indexOf("</nav>", la);
  if (la > 0 && lb > la) F = F.slice(0, F.indexOf(">", la) + 1) + SN_LEGAL.map((x) => '<a href="' + x[0] + '">' + x[1] + "</a>").join("") + F.slice(lb);
  return s.slice(0, f) + F + s.slice(e);
}
function snValuation(s) {
  const a = s.indexOf('<div class="vc-cards">'); if (a < 0) return s;
  const c1 = s.indexOf('<article class="vc-card">', a), c2 = c1 < 0 ? -1 : s.indexOf('<article class="vc-card">', c1 + 10), e2 = c2 < 0 ? -1 : s.indexOf("</article>", c2);
  if (c1 < 0 || c2 < 0 || e2 < 0) return s;
  const home = s.slice(c1, c2), video = s.slice(c2, e2 + 10);
  if (!home.includes("<h2>Home visit</h2>") || !video.includes("<h2>Video call</h2>")) return s;
  return s.slice(0, c1) + video.replace('<span class="vc-tag">Quick and flexible</span>', '<span class="vc-tag">Recommended: quick and flexible</span>') + "\n" + home.replace(/\n$/, "") + s.slice(e2 + 10);
}
function snPage(s) {
  if (!SN_ON || s.includes('id="sn-css"')) return s;
  const hd = s.indexOf("</head>"); if (hd < 0) return s;
  let t = s;
  for (const fn of [snDesk, snPhone, snHeaderLinks, snFooter, snValuation]) { try { const n = fn(t); if (typeof n === "string" && n.length > 1000) t = n; } catch (e) {} }
  if (t === s) return s;
  const h2 = t.indexOf("</head>");
  return t.slice(0, h2) + SN_CSS + t.slice(h2);
}
async function snFetch(request, env, ctx) {
  const res = await SN_INNER.fetch(request, env, ctx);
  if (!SN_ON || request.method !== "GET") return res;
  try {
    if (!res || !res.body || res.status === 206 || res.headers.get("content-encoding") || !/^text\/html/i.test(res.headers.get("content-type") || "")) return res;
    const text = await res.text();
    let out = text;
    try { out = snPage(text); } catch (e) { out = text; }
    const hd = new Headers(res.headers);
    if (out !== text) { hd.delete("content-length"); hd.delete("etag"); }
    return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
  } catch (e) { return res; }
}
export default Object.assign({}, SN_INNER, { fetch(request, env, ctx) { return snFetch(request, env, ctx); } });
// ---------- end of Simple navigation ----------
