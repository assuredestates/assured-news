// Chart lift part "quick" (23 Dec 2026). The owner: "make sure people arent just reading/seeing long texts ... it needs to
// have useful info on". Turns the text-heavy pages into quick reads without removing a word:
//  - /guides/*: key figures at the top (CL_Q_FACTS), each section keeps its main sentence and lists, longer paragraphs open
//    under "Read more" (native <details>, so search engines and find-in-page still see them), checklists can be ticked off (nothing is stored);
//  - /how-we-market, -commercial, -auction: a "what you pay us" slider with our published fees, shorter sections, questions
//    that open on tap;
//  - /auction-help: questions that open on tap, with a search box;
//  - /our-promise: the twelve promises open on tap; /about and /landlords-and-investors: key figures, shorter sections.
// Contract: string work only, idempotent (data-clq), never throws. Runs after every other part (file name order).
// A key figure is only shown while the page itself still states it (third value = text that must be on the page).

const CL_Q_FACTS = {
  "how-to-buy-a-house-step-by-step": [["3 to 4 months", "Usual time from accepted offer to completion", "three to four months"], ["10%", "Usual deposit, paid when contracts are exchanged", "usually 10% of the price"], ["£0", "Stamp duty for a first-time buyer on a home up to £300,000", "pay none on homes up to £300,000"], ["£60", "All we charge a buyer, for the ID checks", "£60 per purchase"]],
  "buying-a-rural-home-in-staffordshire": [["Drains", "Ask if it is a septic tank, treatment plant or cesspit, and who pays for any upgrade", "septic tank"], ["Water", "Mains or private supply? Ask for the latest water test", "latest water test"], ["Access", "Check your legal right to use the lane, and who maintains it", "legal right to use it"], ["Level 3", "The survey to choose for an older or unusual home", "Level 3 survey"]],
  "pre-auction-offers-and-unsold-lots": [["10%", "Deposit on an accepted early offer for a traditional lot, with exchange straight away", "a 10% deposit"], ["28 days", "To exchange on a conditional lot, after the reservation fee", "28 days to exchange"], ["£0", "New entry fee when an unsold lot is re-entered once with us", "re-entered once without a new entry fee"]],
  "first-time-buyer-guide": [["5%", "The smallest deposit most lenders want", "at least 5% of the price"], ["£0", "Stamp duty on the first £300,000 of a home costing up to £500,000", "first £300,000 of a home costing up to £500,000"], ["25%", "Added to Lifetime ISA savings, up to £1,000 a year", "government adds 25%"]],
  "after-the-hammer-falls": [["12 noon", "Next working day: the rest of the 10% deposit is due on a traditional lot", "12 noon on the next working day"], ["£2,400", "Buyer fee on a traditional lot, plus the £235 admin fee", "£2,400"], ["3.6%", "Reservation fee on a conditional lot, minimum £6,000", "3.6% reservation fee"], ["14 days", "To pay Stamp Duty after completion", "within 14 days"]],
  "guide-price-vs-reserve-price": [["Guide", "Published. Shows where bidding is expected to start", "where bidding is expected to start"], ["Reserve", "Confidential. The least the seller will accept", "confidential minimum the seller will accept"], ["10%", "The most a reserve can sit above a single-figure guide", "no more than 10% above a single-figure guide"]],
  "selling-a-house-in-stoke-on-trent": [["£150,767", "Average Stoke-on-Trent price, September 2026", "£150,767 in September 2026"], ["1.2%", "Our fee, paid on completion", "1.2% of the sale price"], ["£1,800", "What that is on a £150,000 sale", "the fee is £1,800"], ["72 hours", "To get your written valuation after our visit", "within 72 hours of the visit"]],
  "selling-a-rental-or-hmo-in-stoke-on-trent": [["3 to 6 sharers", "Turning a family house into a small HMO now needs planning permission", "three to six unrelated people"], ["5 or more", "People from two or more households: an HMO licence is needed", "five or more people from two or more households"], ["1 May 2026", "Section 21 notices ended", "Since 1 May 2026"]],
  "buying-at-auction-with-a-mortgage": [["28 days", "To exchange on a conditional lot, so there is time for a mortgage offer", "28 days to exchange"], ["About 4 weeks", "To complete on a traditional lot", "About 4 weeks to completion"], ["10%", "Of the price at exchange, plus the fees", "10% of the price at exchange"]],
  "buying-a-home-in-stoke-on-trent": [["Six towns", "Tunstall, Burslem, Hanley, Stoke, Fenton and Longton", "Tunstall, Burslem, Hanley, Stoke, Fenton and Longton"], ["M6 J15 and J16", "Joined by the A500, which runs through the city", "junctions 15 and 16"], ["£60", "All we charge a buyer, for the ID checks", "£60 per purchase"]],
  "what-happens-on-auction-day": [["Addendum", "Read it first. It lists late changes and is part of the contract", "forms part of the contract"], ["Free", "Set an automatic maximum bid online", "automatic maximum bid for free"], ["£115", "A lot for us to bid by phone or proxy, only if you win", "£115 a lot"]]
};

function clQStrip(s) { return String(s).replace(/<[^>]+>/g, " ").replace(/&[a-z#0-9]+;/gi, "x").replace(/\s+/g, " ").trim(); }
function clQWords(s) { const t = clQStrip(s); return t ? t.split(" ").length : 0; }
// Splits a run of HTML into its top-level pieces: {tag, open, html}. Loose text and comments are pieces with tag "".
function clQBlocks(s) {
  const out = [], re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g, voids = /^(img|br|hr|input|source|wbr|col|meta|link|area|embed|track)$/i;
  let depth = 0, start = 0, last = 0, tag = "", open = "", m;
  while ((m = re.exec(s))) {
    if (!m[2]) continue;
    const t = m[2].toLowerCase();
    if (m[1]) { depth--; if (depth < 0) return null; if (depth === 0) { out.push({ tag: tag, open: open, html: s.slice(start, re.lastIndex) }); last = re.lastIndex; } continue; }
    const selfClosed = voids.test(t) || /\/\s*$/.test(m[3]);
    if (depth === 0) { if (m.index > last) out.push({ tag: "", open: "", html: s.slice(last, m.index) }); start = m.index; tag = t; open = m[0]; }
    if (selfClosed) { if (depth === 0) { out.push({ tag: t, open: m[0], html: m[0] }); last = re.lastIndex; } continue; }
    if (t === "script" || t === "style") {
      const e = s.toLowerCase().indexOf("</" + t, re.lastIndex); if (e < 0) return null;
      re.lastIndex = s.indexOf(">", e) + 1;
      if (depth === 0) { out.push({ tag: t, open: m[0], html: s.slice(start, re.lastIndex) }); last = re.lastIndex; }
      continue;
    }
    depth++;
  }
  if (depth !== 0) return null;
  if (last < s.length) out.push({ tag: "", open: "", html: s.slice(last) });
  return out;
}
// The inside of the element whose opening tag ends at i: index of its closing tag.
function clQEnd(s, i, tag) {
  const re = new RegExp("<(/?)" + tag + "\\b(?:\"[^\"]*\"|'[^']*'|[^'\">])*>|<(script|style)\\b[\\s\\S]*?</\\2>", "gi"); re.lastIndex = i;
  let d = 1, m;
  while ((m = re.exec(s))) { if (m[2]) continue; d += m[1] ? -1 : 1; if (d === 0) return m.index; }
  return -1;
}
// Splits a paragraph's inner HTML after its first sentence, outside any tag. A very short first sentence takes the next one
// with it. Returns [first, rest] or null.
function clQLead(inner) {
  const re = /<(\/?)([a-z][a-z0-9]*)\b[^>]*>|([.?!])(?=\s+(?:<[a-z]+[^>]*>)?["\u201c\u2018£A-Z0-9])/g;
  let depth = 0, m;
  while ((m = re.exec(inner))) {
    if (m[2]) { if (m[2] !== "br") depth += m[1] ? -1 : 1; continue; }
    if (depth) continue;
    const a = inner.slice(0, m.index + 1);
    if (/\b(?:e\.g|i\.e|etc|vs|No|St|Mr|Mrs|Dr)\.$/.test(clQStrip(a))) continue;
    if (clQWords(a) < 9) continue;
    const b = inner.slice(m.index + 1).trim();
    return b ? [a, b] : null;
  }
  return null;
}
function clQMore(html, about) { return '<details class="clq-more"><summary><span class="clq-a">Read more</span><span class="clq-b">Show less</span><span class="clq-vh"> about ' + about + '</span></summary><div class="clq-in">' + html + "</div></details>"; }

// One section (everything between two h2 headings): the first sentence stays, runs of plain paragraphs fold.
function clQSection(blocks, about, min) {
  let out = "", run = "", lead = false;
  const flush = function () { if (!run) return; out += clQWords(run) >= min ? clQMore(run, about) : run; run = ""; };
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.tag === "" && !b.html.trim()) { if (run) run += b.html; else out += b.html; continue; }
    if (b.tag === "h3") { flush(); out += b.html; lead = false; continue; } // each sub-heading keeps its own main sentence
    const plain = b.tag === "p" && b.open === "<p>";
    let nx = i + 1; while (nx < blocks.length && blocks[nx].tag === "" && !blocks[nx].html.trim()) nx++;
    const intro = plain && nx < blocks.length && /^(ul|ol|table|div|figure)$/.test(blocks[nx].tag) && /(?::|these\.)\s*$/.test(clQStrip(b.html));
    if (!plain || intro) { flush(); out += b.tag === "ul" ? clQList(b.html) : b.html; if (b.tag !== "style" && b.tag !== "script") lead = lead || intro || /^(ul|ol)$/.test(b.tag); continue; }
    if (!lead) {
      lead = true;
      const inner = b.html.slice(3, -4), sp = clQLead(inner);
      if (sp) { out += "<p>" + sp[0] + "</p>"; run += "<p>" + sp[1] + "</p>"; } else out += b.html;
      continue;
    }
    run += b.html;
  }
  flush();
  return out;
}
// A long list whose items all start with a bold label: the label shows, the explanation opens on tap.
function clQList(html) {
  const m = /^<ul>([\s\S]*)<\/ul>$/.exec(html.trim()); if (!m || clQWords(html) < 75) return html;
  const items = clQBlocks(m[1]); if (!items) return html;
  const li = items.filter(function (b) { return b.tag; }); if (li.length < 3) return html;
  const parts = [];
  for (const b of li) {
    const k = /^<li>\s*<(b|strong)>([\s\S]*?)<\/\1>([\s\S]*)<\/li>$/.exec(b.html);
    if (!k || clQWords(k[2]) > 9) return html;
    const rest = k[3].replace(/^\s*[:.]\s*/, "").trim();
    if (clQWords(rest) < 4) return html;
    parts.push([k[2].replace(/[.:]\s*$/, ""), rest.replace(/^[a-z]/, function (c) { return c.toUpperCase(); })]);
  }
  return '<div class="clq-list">' + parts.map(function (p) { return "<details><summary>" + p[0] + '</summary><div class="clq-in"><p>' + p[1] + "</p></div></details>"; }).join("") + "</div>";
}
function clQFacts(slug, html) {
  const text = clQStripKeep(html), f = (CL_Q_FACTS[slug] || []).filter(function (x) { return text.indexOf(x[2]) !== -1; });
  if (f.length < 2) return "";
  return '<section class="clq-facts" aria-label="Key facts"><p class="clq-k">In short</p><div class="clq-fg clq-n' + f.length + '">' + f.map(function (x) { return '<div><b>' + x[0] + "</b><span>" + x[1] + "</span></div>"; }).join("") + "</div></section>";
}
function clQStripKeep(s) { return String(s).replace(/<[^>]+>/g, "").replace(/&pound;/g, "£").replace(/&#39;|&rsquo;/g, "'").replace(/\s+/g, " "); }

// Guides that are checklists from top to bottom: every plain list on them can be ticked off.
const CL_Q_TICK = ["what-to-check-at-a-viewing", "questions-to-ask-the-estate-agent", "legal-pack-checklist-for-buyers", "paperwork-before-marketing", "preparing-your-home-for-viewings"];
// The heading is marked, not the list: the pictures script rebuilds plain lists in the browser, so quick.js marks the lists after
// the page has loaded. Without JavaScript they stay ordinary bullets.
function clQGuide(html, slug) {
  const open = '<div class="prose">', i = html.indexOf(open); if (i < 0 || html.indexOf(open, i + 5) !== -1) return html;
  const a = i + open.length, e = clQEnd(html, a, "div"); if (e < 0) return html;
  const body = html.slice(a, e), blocks = clQBlocks(body); if (!blocks) return html;
  let out = "", sec = [], about = "", folded = 0;
  const flush = function () {
    if (!about) { out += sec.map(function (b) { return b.html; }).join(""); sec = []; return; }
    if (/checklist/i.test(about) || CL_Q_TICK.indexOf(slug) !== -1) out += sec.map(function (b) { return b.html; }).join("");
    else out += clQSection(sec, about, 22);
    sec = [];
  };
  for (const b of blocks) { if (b.tag === "h2") { flush(); about = clQStripKeep(b.html).trim(); out += /checklist/i.test(about) || CL_Q_TICK.indexOf(slug) !== -1 ? b.html.replace(/^<h2/, "<h2 data-clq-ticks") : b.html; } else sec.push(b); }
  flush();
  folded = out.split('class="clq-more"').length + out.split('class="clq-list"').length - 2;
  const facts = clQFacts(slug, body);
  if (!folded && !facts && out.indexOf("data-clq-ticks") === -1) return html;
  const all = folded > 1 ? '<p class="clq-allp"><button type="button" class="clq-all" aria-pressed="false" hidden>Open the full guide</button></p>' : "";
  return html.slice(0, i) + '<div class="prose" data-clq="guide">' + facts + all + out + html.slice(e);
}

// ---------- what you pay us ----------
const CL_Q_PAY = {
  "/how-we-market": { t: "What you would pay us", s: "Slide to your sale price. Every figure includes VAT.", p: 250000, lo: 50000, hi: 1000000, st: 5000, k: "home",
    rows: [["When you instruct us", "£0"], ["If your home does not sell", "£0"], ["If you withdraw in the first 12 weeks", "£360"]], big: ["Our fee when the sale completes", "1.2% of the sale price"] },
  "/how-we-market-commercial": { t: "What you would pay us", s: "Slide to your sale price. Every figure includes VAT.", p: 400000, lo: 50000, hi: 2000000, st: 10000, k: "com",
    rows: [["When you instruct us", "£0"], ["Smallest fee", "£6,000"], ["Agreement", "26 weeks, then four weeks\u2019 notice"]], big: ["Our fee when the sale completes", "2.4% of the sale price, minimum £6,000"] },
  "/how-we-market-auction": { t: "What you would pay us", s: "Slide to the price your lot might reach. Every figure includes VAT.", p: 180000, lo: 30000, hi: 1000000, st: 5000, k: "auc",
    rows: [["Entry fee, when you list", "£350"], ["Seller fee if the lot does not sell", "£0"], ["If you withdraw after it goes live", "£600"]], big: ["Traditional auction", "£350 entry fee plus 1.5%, minimum £2,100"], big2: ["Conditional auction", "£350 entry fee, no commission"] }
};
function clQGbp(n) { return "£" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
function clQFee(k, p) { return k === "home" ? p * 0.012 : k === "com" ? Math.max(6000, p * 0.024) : 350 + Math.max(2100, p * 0.015); }
function clQPay(path) {
  const c = CL_Q_PAY[path];
  const card = function (b, v, id) { return '<div class="clq-big"><span>' + b[0] + "</span><b" + (id ? ' data-clq-out aria-live="polite"' : "") + ">" + v + "</b><small>" + b[1] + "</small></div>"; };
  return '<section class="clq-pay" data-clq="pay" data-k="' + c.k + '" aria-labelledby="clq-pay-h"><div class="px-band"><h2 id="clq-pay-h">' + c.t + '</h2><p class="clq-sub">' + c.s + '</p><div class="clq-pg"><div class="clq-sl"><label for="clq-p">Sale price</label><output for="clq-p" data-clq-price>' + clQGbp(c.p) +
    '</output><input id="clq-p" type="range" min="' + c.lo + '" max="' + c.hi + '" step="' + c.st + '" value="' + c.p + '" aria-valuetext="' + clQGbp(c.p) + '"><div class="clq-ends"><span>' + clQGbp(c.lo) + "</span><span>" + clQGbp(c.hi) + '</span></div></div><div class="clq-bigs' + (c.big2 ? " clq-two" : "") + '">' +
    card(c.big, clQGbp(clQFee(c.k, c.p)), true) + (c.big2 ? card(c.big2, "£350", false) : "") + '</div></div><dl class="clq-rows">' + c.rows.map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; }).join("") + '</dl><p class="clq-foot"><a href="/fees">See every fee</a></p></div></section>';
}
function clQMarketing(html, path) {
  if (html.indexOf('<section id="mk-inc">') < 0) return html;
  // the four picture rows: heading, main sentence, ticks; the rest opens under "Read more"
  html = html.replace(/(<div class="mk-txt">)([\s\S]*?)(<\/div><\/div>)/g, function (all, a, body, z) {
    const h = /<h2[^>]*>([\s\S]*?)<\/h2>/.exec(body), bl = h && clQBlocks(body); if (!bl) return all;
    const k = bl.findIndex(function (b) { return b.tag === "h2"; });
    let rest = clQSection(bl.slice(k + 1), clQStripKeep(h[1]), 12), more = "";
    rest = rest.replace(/<details class="clq-more">[\s\S]*?<\/details>/g, function (d) { more += d; return ""; });
    return a + bl.slice(0, k + 1).map(function (b) { return b.html; }).join("") + rest + more + z;
  });
  // questions open on tap
  html = html.replace(/<div class="mk-q">\s*<h3>([\s\S]*?)<\/h3>([\s\S]*?)<\/div>/g, '<details class="mk-q clq-q"><summary><h3>$1</h3></summary><div class="clq-in">$2</div></details>');
  // tiles without a link: on a phone the title shows and a tap opens the line under it
  html = html.replace(/<ul class="px-tiles( px-inv)?">([\s\S]*?)<\/ul>/g, function (all, inv, body) { return body.indexOf('class="px-t"') !== -1 ? '<ul class="px-tiles clq-links' + (inv || "") + '">' + body + "</ul>" : '<ul class="px-tiles clq-tap' + (inv || "") + '">' + body + "</ul>"; });
  // the slider goes straight after the three headline figures; "See what is included" still lands on the picture rows
  const i = html.indexOf('<div class="px-band"><div class="mk-rows">'); if (i < 0) return html;
  return html.slice(0, i).replace('<section id="mk-inc">', "<section>") + "</section>" + clQPay(path) + '<section id="mk-inc">' + html.slice(i);
}

function clQHelp(html) {
  const a = html.indexOf('<h2 id="a1">'); if (a < 0) return html;
  let n = 0;
  const z = html.indexOf("</article>", a), end = z < 0 ? html.length : z;
  let body = html.slice(a, end).replace(/<h3>([^<]*)<\/h3>\s*((?:<p>(?:(?!<\/p>)[\s\S])*<\/p>\s*)+)/g, function (all, q, p) { n++; return '<details class="clq-q clq-hq"><summary><h3>' + q + '</h3></summary><div class="clq-in">' + p + "</div></details>"; });
  if (n < 10) return html;
  const bar = '<div class="clq-find" data-clq="help" hidden><label for="clq-s">Search the answers</label><input id="clq-s" type="search" autocomplete="off" placeholder="For example: card, legal pack, outbid"><p class="clq-none" role="status" hidden>No answer matches that. Call 0121 815 0208 or WhatsApp us and we will help.</p></div>';
  return html.slice(0, a) + bar + body + html.slice(end);
}

// ---------- our promise, about, landlords ----------
function clQFactsRow(f) { return '<section class="clq-facts" aria-label="Key facts"><p class="clq-k">In short</p>' + clQGrid(f) + "</section>"; }
function clQGrid(f) { return '<div class="clq-fg clq-n' + f.length + '">' + f.map(function (x) { return "<div><b>" + x[0] + "</b><span>" + x[1] + "</span></div>"; }).join("") + "</div>"; }
function clQHas(text, f) { return f.filter(function (x) { return text.indexOf(x[2]) !== -1; }); }
// Rewrites the text column section by section: fn(id, blocks) returns the new HTML of a section, or null to fold it the usual way.
function clQBody(html, fn) {
  const open = '<div class="bj-body">', i = html.indexOf(open); if (i < 0) return html;
  const a = i + open.length, e = clQEnd(html, a, "div"); if (e < 0) return html;
  const blocks = clQBlocks(html.slice(a, e)); if (!blocks) return html;
  let out = "", sec = [], id = "", about = "";
  const flush = function () { const raw = sec.map(function (b) { return b.html; }).join(""); const own = id ? fn(id, raw) : raw; out += own === null ? clQSection(sec, about, 18) : own; sec = []; };
  for (const b of blocks) { if (b.tag === "h2") { flush(); id = (/\bid="([^"]+)"/.exec(b.open) || [])[1] || "-"; about = clQStripKeep(b.html).trim(); out += id === "l2" ? b.html.replace(/^<h2/, "<h2 data-clq-ticks") : b.html; } else sec.push(b); }
  flush();
  return html.slice(0, a) + out + html.slice(e);
}
function clQPromise(html) {
  const li = /<li id="(promise-\d+)">\s*<b>([\s\S]*?)<\/b>\s*<span>([\s\S]*?)<\/span>\s*<\/li>/g;
  if ((html.match(li) || []).length !== 12) return html; // all twelve or nothing
  const text = clQStripKeep(html), f = clQHas(text, [["72 hours", "To get your valuation in writing after our visit", "Within 72 hours of our visit"], ["£0", "Up front, and no fee if we do not sell", "No charge to instruct us"], ["Every Friday", "An update until your sale completes", "every Friday until your sale completes"], ["1 working day", "To hear back when you contact us", "hear back within one working day"]]);
  html = clQBody(html, function (id, raw) {
    if (id === "p1") {
      // the twelve titles below now do the job of the "at a glance" card, so the card makes way for them
      const bl = clQBlocks(raw); if (!bl) return raw;
      return bl.filter(function (b) { return !(b.tag === "div" && b.open.indexOf('data-clco="promise-map"') !== -1); }).map(function (b) { return b.html; }).join("")
        .replace(li, function (all, n, t, s) { return '<li class="clq-pl"><details class="clq-q clq-pq" id="' + n + '"><summary><b>' + t + '</b></summary><div class="clq-in">' + s + "</div></details></li>"; });
    }
    if (id === "p2" && raw.indexOf("within three working days") !== -1 && raw.indexOf("within fifteen working days") !== -1) {
      const bl = clQBlocks(raw).filter(function (b) { return b.tag; });
      return bl[0].html + clQGrid([["3 working days", "To acknowledge a complaint in writing"], ["15 working days", "After that, for a full written reply"]]) + '<div class="clq-gap"></div>' + clQMore(bl.slice(1).map(function (b) { return b.html; }).join(""), "our complaints procedure");
    }
    return null;
  });
  return html.replace('<div class="bj-body">', '<div class="bj-body" data-clq="promise">' + (f.length === 4 ? clQFactsRow(f) : ""));
}
function clQLandlords(html) {
  const text = clQStripKeep(html), f = clQHas(text, [["1.2%", "Our fee to sell a rental, let or empty, paid on completion", "costs 1.2% of the sale price"], ["12 weeks", "Our agreement, then two weeks\u2019 notice", "Our agreement runs for 12 weeks"], ["60 days", "To report and pay any Capital Gains Tax after completion", "within 60 days of completion"], ["7.3%", "The highest gross yield on our map: B18, Hockley", "to 7.3% (B18, Hockley"]]);
  html = clQBody(html, function (id, raw) {
    // the two choices side by side; the full paragraphs open under them
    if (id === "l3" && raw.indexOf("One lot is quicker and reaches fewer buyers") !== -1) return clQGrid([["One by one", "Usually raises more in total, and takes longer"], ["One lot", "Quicker, and reaches fewer buyers"]]) + '<div class="clq-gap"></div>' + clQMore(raw, "HMOs and portfolios");
    if (id === "l4" && raw.indexOf("The open market suits a rental in good order") !== -1 && raw.indexOf("Auction suits a property that needs work") !== -1) return clQGrid([["Open market", "A rental in good order, in a street where homes sell well"], ["Auction", "Needs work, a short lease, a problem tenant, or a date to sell by"]]) + '<div class="clq-gap"></div>' + clQMore(raw, "open market or auction");
    if (id === "l5") return raw; // short, and "we are not tax advisers" stays in view
    if (id === "l6") return raw.replace(/<div class="clco-note">([\s\S]*?)<\/div>/, function (all, x) { return clQMore('<div class="clco-note">' + x + "</div>", "where these yields come from"); });
    if (id === "l7" && /no fee if it does not sell/.test(raw) && raw.indexOf("£360") !== -1 && raw.indexOf("1.2%") !== -1)
      return '<dl class="clq-fr"><div><dt>When you instruct us</dt><dd>£0</dd></div><div><dt>If it does not sell</dt><dd>£0</dd></div><div><dt>If you withdraw within the 12 weeks</dt><dd>£360</dd></div><div><dt>When the sale completes</dt><dd>1.2% of the price</dd></div></dl>' + clQMore(raw, "our fees");
    return null;
  });
  return html.replace('<div class="bj-body">', '<div class="bj-body" data-clq="landlords">' + (f.length > 1 ? clQFactsRow(f) : ""));
}
function clQAbout(html) {
  if (html.indexOf('<section id="story">') < 0) return html;
  html = html.replace(/<p class="px-intro"([^>]*)>([\s\S]*?)<\/p>/g, function (all, at, x) { const s = clQLead(x); return s ? '<p class="px-intro"' + at + '>' + s[0] + "</p>" + clQMore("<p>" + s[1] + "</p>", "our story") : all; });
  html = html.replace(/<ul class="px-tiles (px-two|px-inv)">/g, '<ul class="px-tiles $1 clq-tap">');
  const a = html.indexOf('<h2 id="s3v">'), z = html.indexOf('<h2 id="s3">', a); if (a < 0 || z < 0) return html;
  const from = html.indexOf("</h2>", a) + 5, bl = clQBlocks(html.slice(from, z)); if (!bl) return html;
  return (html.slice(0, from) + clQSection(bl, "how we value property", 18) + html.slice(z)).replace('<section id="story">', '<section id="story" data-clq="about">');
}

const CL_Q_CSS = `
S .clq-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
S .clq-facts{margin:0 0 26px;padding:18px 0 0;border:0;border-top:3px solid #1E2328;background:none}
S .clq-k{margin:0 0 12px;font:700 12px/1.3 "DM Sans",sans-serif;letter-spacing:.09em;text-transform:uppercase;color:#56606A}
S .clq-fg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;background:#D9DEE3;border:1px solid #D9DEE3}
S .clq-fg>div{background:#fff;padding:16px 14px}
S .clq-n3>div:last-child{grid-column:1/-1}
S .clq-fg b{display:block;margin:0 0 6px;font:400 25px/1.15 Fraunces,Georgia,serif;font-family:Fraunces,Georgia,serif!important;color:#1E2328}
S .clq-fg span{display:block;font:400 14px/1.45 "DM Sans",sans-serif;color:#4A545E}
S .clq-more{margin:-8px 0 14px;border:0;background:none;padding:0}
S .clq-more>summary{display:inline-flex;align-items:center;min-height:44px;padding:0;list-style:none;cursor:pointer;font:700 15px/1.3 "DM Sans",sans-serif;color:#2F4558;text-decoration:underline;text-decoration-color:#A9B6C2;text-underline-offset:4px}
S summary::-webkit-details-marker{display:none}
S .clq-more>summary::before,S .clq-more>summary::after{content:none}
S .clq-more>summary:hover{text-decoration-color:currentColor}
S .clq-more .clq-b,S .clq-more[open] .clq-a{display:none}
S .clq-more[open] .clq-b{display:inline}
S .clq-more>.clq-in{padding:2px 0 4px 16px;border-left:2px solid #C9D1D9}
S .clq-in>p:first-child{margin-top:0}S .clq-in>p:last-child{margin-bottom:0}
S .clq-allp{margin:0 0 20px}
S .clq-all{min-height:44px;padding:0 16px;border:1px solid #2F4558;border-radius:0;background:#fff;color:#2F4558;font:700 14px/1 "DM Sans",sans-serif;cursor:pointer}
S .clq-all:hover{background:#2F4558;color:#fff}
S .clq-list{margin:6px 0 22px;border-top:1px solid #D9DEE3}
S .clq-list>details,S .clq-q{margin:0;padding:0;border:0;border-bottom:1px solid #D9DEE3;background:none}
S .clq-list summary,S .clq-q>summary{position:relative;display:block;min-height:48px;box-sizing:border-box;padding:13px 40px 13px 0;list-style:none;cursor:pointer;font:700 16px/1.4 "DM Sans",sans-serif;color:#1E2328}
S .clq-q>summary h3{display:block;margin:0;padding:0;border:0;font:700 16px/1.4 "DM Sans",sans-serif;color:#1E2328}
S .clq-list summary::after,S .clq-q>summary::after{content:"";position:absolute;right:8px;top:19px;width:9px;height:9px;border:solid #2F4558;border-width:0 2px 2px 0;transform:rotate(45deg);transition:transform .2s}
S .clq-list details[open]>summary::after,S .clq-q[open]>summary::after{top:23px;transform:rotate(225deg)}
S .clq-list summary::before,S .clq-q>summary::before{content:none}
S .clq-list .clq-in,S .clq-q>.clq-in{padding:0 40px 16px 0}
S summary:focus-visible,S .clq-all:focus-visible,S .clq-tap b:focus-visible,S [data-clq-check]>li:focus-visible{outline:2px solid #2F6FA0;outline-offset:3px}
S [data-clq-check]{display:block!important;list-style:none!important;margin:0 0 22px!important;padding:0!important;border-top:1px solid #D9DEE3!important}
S [data-clq-check]>li>svg{display:none!important}
S [data-clq-check]>li{display:block!important;position:relative!important;margin:0!important;padding:12px 0 12px 40px!important;border-bottom:1px solid #D9DEE3!important;cursor:pointer!important}
S [data-clq-check]>li::before{content:""!important;position:absolute!important;left:4px!important;top:13px!important;width:20px!important;height:20px!important;box-sizing:border-box!important;border:2px solid #2F4558!important;border-radius:0!important;background:#fff!important;transform:none!important}
S [data-clq-check]>li[aria-checked=true]::before{background:#2F4558!important}
S [data-clq-check]>li[aria-checked=true]::after{content:""!important;position:absolute!important;left:11px!important;top:16px!important;width:6px!important;height:11px!important;border:solid #fff!important;border-width:0 2px 2px 0!important;transform:rotate(45deg)!important}
S [data-clq-check]>li[aria-checked=true]{color:#56606A}
S .clq-pay{background:#1E2328;color:#fff}
S .clq-pay h2{margin:0 0 8px;color:#fff}
S .clq-pay .clq-sub{margin:0 0 24px;color:#C6CED6;font-size:16px}
S .clq-pg{display:grid;gap:26px}
S .clq-sl label{display:block;font:700 14px/1.3 "DM Sans",sans-serif;color:#C6CED6}
S .clq-sl output{display:block;margin:4px 0 10px;font:400 34px/1.15 Fraunces,Georgia,serif;font-family:Fraunces,Georgia,serif!important;color:#fff}
S .clq-sl input{display:block;width:100%;height:44px;margin:0;padding:0;background:none;accent-color:#8FB4D1;cursor:pointer}
S .clq-ends{display:flex;justify-content:space-between;font-size:13px;color:#C6CED6}
S .clq-bigs{display:grid;gap:12px}
S .clq-big{padding:18px;background:#fff;color:#1E2328}
S .clq-big span{display:block;font:700 14px/1.35 "DM Sans",sans-serif;color:#2F4558}
S .clq-big b{display:block;margin:6px 0 6px;font:400 38px/1.1 Fraunces,Georgia,serif;font-family:Fraunces,Georgia,serif!important;color:#1E2328;font-variant-numeric:tabular-nums}
S .clq-big small{display:block;font:400 14px/1.4 "DM Sans",sans-serif;color:#4A545E}
S .clq-rows{margin:22px 0 0;border-top:1px solid #47525D}
S .clq-rows>div{display:flex;justify-content:space-between;gap:18px;padding:13px 0;border-bottom:1px solid #47525D}
S .clq-rows dt{margin:0;color:#DDE3E8;font-weight:400}S .clq-rows dd{margin:0;color:#fff;font-weight:700;text-align:right}
S .clq-foot{margin:18px 0 0}S .clq-foot a{display:inline-flex;align-items:center;min-height:44px;color:#fff;font-weight:700;text-decoration:underline;text-underline-offset:4px}
S .clq-gap{height:14px}
S .clq-pq{border:0}S .clq-pl{display:block!important;padding-top:0!important;padding-bottom:0!important}
S .clq-pl::before{top:9px!important;width:40px!important;height:40px!important;font-size:16px!important}
S .bj-body>.clq-facts{margin-top:22px}S .px-intro+.clq-more{margin-top:-14px}
S .clq-pq>summary{display:flex;align-items:center;min-height:58px;padding:10px 40px 10px 0}S .clq-pq>summary b{margin:0;font:700 16.5px/1.35 "DM Sans",sans-serif;color:#1E2328}
S .clq-pq>summary::after{top:50%;margin-top:-8px}S .clq-pq[open]>summary::after{top:50%;margin-top:-3px}
S .clq-fr{margin:0 0 14px;border-top:1px solid #D9DEE3}S .clq-fr>div{display:flex;justify-content:space-between;gap:18px;padding:12px 0;border-bottom:1px solid #D9DEE3}
S .clq-fr dt{margin:0;font-weight:400;color:#4A545E}S .clq-fr dd{margin:0;font-weight:700;color:#1E2328;text-align:right}
S .clq-find{margin:8px 0 26px;padding:18px;background:#F1F3F5}
S .clq-find[hidden],S .clq-none[hidden],S .clq-all[hidden],S .clq-hq[hidden]{display:none}
S .clq-off{display:none!important}
S .clq-find label{display:block;margin:0 0 6px;font:700 14px/1.3 "DM Sans",sans-serif;color:#1E2328}
S .clq-find input{display:block;width:100%;height:46px;box-sizing:border-box;margin:0;padding:0 12px;border:1px solid #8A96A1;border-radius:0;background:#fff;font:400 16px/1 "DM Sans",sans-serif;color:#1E2328}
S .clq-none{margin:12px 0 0}
@media(min-width:900px){
S .clq-fg{grid-template-columns:repeat(4,minmax(0,1fr))}S .clq-n3{grid-template-columns:repeat(3,minmax(0,1fr))}S .clq-n2{grid-template-columns:repeat(2,minmax(0,1fr))}S .clq-n3>div:last-child{grid-column:auto}
S .clq-pg{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:56px;align-items:center}
S .clq-two{grid-template-columns:1fr 1fr}
S .clq-rows{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0 36px;border-top:0}S .clq-rows>div{border-top:1px solid #47525D;border-bottom:0}
}
@media(max-width:760px){
html.clq-js S .clq-tap>li:not(.clq-on)>span{display:none!important}
html.clq-js S .clq-tap>li{cursor:pointer}
html.clq-js S .clq-tap>li>b{position:relative;padding-right:30px}
html.clq-js S .clq-tap>li>b::after{content:"";position:absolute;right:6px;top:5px;width:8px;height:8px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg)}
html.clq-js S .clq-tap>li.clq-on>b::after{top:9px;transform:rotate(225deg)}
S .clq-links .px-t>span{display:none!important}
}
@media(prefers-reduced-motion:reduce){S .clq-list summary::after,S .clq-q>summary::after{transition:none}}
@media print{S .clq-all,S .clq-find{display:none}}
`.replace(/html\.clq-js S(?=[ .])/g, "html.clq-js body:not(#clq-a):not(#clq-b):not(#clq-c):not(#clq-d)").replace(/(^|[,{}])S(?=[ .])/gm, "$1html body:not(#clq-a):not(#clq-b):not(#clq-c):not(#clq-d)");

const CL_Q_JS = `(function(){if(window.__clq)return;window.__clq=1;var d=document;
function all(s,r){return [].slice.call((r||d).querySelectorAll(s));}
function gbp(n){return '\\u00a3'+Math.round(n).toString().replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');}
function go(){
var pay=d.querySelector('.clq-pay');if(pay){var inp=pay.querySelector('input'),o=pay.querySelector('[data-clq-out]'),pr=pay.querySelector('[data-clq-price]'),k=pay.getAttribute('data-k');
var up=function(){var p=+inp.value,f=k==='home'?p*.012:k==='com'?Math.max(6000,p*.024):350+Math.max(2100,p*.015);pr.textContent=gbp(p);inp.setAttribute('aria-valuetext',gbp(p));o.textContent=gbp(f);};inp.addEventListener('input',up);up();}
var btn=d.querySelector('.clq-all'),prose=d.querySelector('[data-clq="guide"]');if(btn&&prose){btn.hidden=false;btn.addEventListener('click',function(){var on=btn.getAttribute('aria-pressed')!=='true';all('.clq-more,.clq-list>details',prose).forEach(function(x){x.open=on;});btn.setAttribute('aria-pressed',String(on));btn.textContent=on?'Show the short version':'Open the full guide';});}
all('.clq-tap>li').forEach(function(li){var b=li.querySelector('b'),s=li.querySelector('span');if(!b||!s)return;var mq=window.matchMedia('(max-width:760px)');
var set=function(){if(mq.matches){b.setAttribute('role','button');b.tabIndex=0;b.setAttribute('aria-expanded',String(li.classList.contains('clq-on')));}else{b.removeAttribute('role');b.removeAttribute('tabindex');b.removeAttribute('aria-expanded');}};
var t=function(){if(!mq.matches)return;li.classList.toggle('clq-on');set();};set();if(mq.addEventListener)mq.addEventListener('change',set);li.addEventListener('click',function(e){if(e.target.closest('a')||(e.target.closest('span')&&li.classList.contains('clq-on')))return;t();});b.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();t();}});});
var ticks=function(){all('h2[data-clq-ticks]').forEach(function(h){for(var e=h.nextElementSibling;e&&e.tagName!=='H2';e=e.nextElementSibling)if(e.tagName==='UL')e.setAttribute('data-clq-check','');});
all('[data-clq-check]>li').forEach(function(li){li.setAttribute('role','checkbox');li.tabIndex=0;li.setAttribute('aria-checked','false');var t=function(){li.setAttribute('aria-checked',String(li.getAttribute('aria-checked')!=='true'));};
li.addEventListener('click',function(e){if(!e.target.closest('a'))t();});li.addEventListener('keydown',function(e){if(e.target===li&&(e.key===' '||e.key==='Enter')){e.preventDefault();t();}});});};if(d.readyState==='complete')ticks();else addEventListener('load',ticks);
var fb=d.querySelector('.clq-find');if(fb){fb.hidden=false;var fi=fb.querySelector('input'),none=fb.querySelector('.clq-none'),qs=all('.clq-hq'),heads=all('h2[id]').filter(function(h){return /^a[0-9]+$/.test(h.id);});
fi.addEventListener('input',function(){var q=fi.value.trim().toLowerCase(),n=0;qs.forEach(function(x){var m=!q||x.textContent.toLowerCase().indexOf(q)>-1;x.hidden=!m;if(m)n++;x.open=!!(q.length>2&&m);});none.hidden=n>0;heads.forEach(function(h){var on=false,e=h.nextElementSibling;for(;e&&e.tagName!=='H2';e=e.nextElementSibling)if(e.classList.contains('clq-hq')&&!e.hidden)on=true;h.classList.toggle('clq-off',!on);for(e=h.nextElementSibling;e&&e.tagName!=='H2';e=e.nextElementSibling)if(!e.classList.contains('clq-hq'))e.classList.toggle('clq-off',!!q);});});}
var hash=function(){var el;try{el=location.hash.length>1&&d.getElementById(decodeURIComponent(location.hash.slice(1)));}catch(e){}for(var x=el;x;x=x.parentElement)if(x.tagName==='DETAILS')x.open=true;};hash();addEventListener('hashchange',hash);
var was=[];addEventListener('beforeprint',function(){was=all('.clq-more,.clq-list>details,.clq-q').filter(function(x){return !x.open;});was.forEach(function(x){x.open=true;});});addEventListener('afterprint',function(){was.forEach(function(x){x.open=false;});});
}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',go);else go();})();`;

const CL_Q_VER = (function () { let a = 0; const s = CL_Q_CSS + CL_Q_JS; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) % 1000000007; return a.toString(36); })();
CL_ASSETS["/_cl/quick.css"] = ["text/css; charset=utf-8", CL_Q_CSS];
CL_ASSETS["/_cl/quick.js"] = ["application/javascript; charset=utf-8", CL_Q_JS];

CL_PARTS.push(function clQuick(path, html) {
  try {
    if (html.indexOf("data-clq=") !== -1 || html.indexOf("__bundler") !== -1) return html;
    let out = html;
    if (CL_Q_PAY[path]) out = clQMarketing(html, path);
    else if (path === "/auction-help") out = clQHelp(html);
    else if (path === "/our-promise") out = clQPromise(html);
    else if (path === "/about") out = clQAbout(html);
    else if (path === "/landlords-and-investors") out = clQLandlords(html);
    else { const m = /^\/guides\/([a-z0-9-]+)$/.exec(path); if (m) out = clQGuide(html, m[1]); }
    if (out === html) return html;
    const h = out.indexOf("</head>"), b = out.lastIndexOf("</body>"); if (h < 0 || b < h) return html;
    return out.slice(0, h) + '<link rel="stylesheet" href="/_cl/quick.css?v=' + CL_Q_VER + '"><script>document.documentElement.classList.add("clq-js")</script>' + out.slice(h, b) + '<script defer src="/_cl/quick.js?v=' + CL_Q_VER + '"></script>' + out.slice(b);
  } catch (e) { return html; }
});
