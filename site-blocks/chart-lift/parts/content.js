// Chart lift part "content" (23 Dec 2026). The owner asked for fewer "pages full of text". This part breaks up the most
// text-heavy main-site content pages with charts, figure cards and timelines built from real HTML text (no images), using
// each page's own figures or our published fees. All the page's words stay. Pages: /faq, /glossary, /our-promise,
// /landlords-and-investors, /developers-and-land, /commercial and 19 guides (see CL_CO_PAGES at the end).
// Contract: string work only, idempotent (a page that already has data-clco is returned as it is), never throws.
// Motion: bars grow / numbers count up once when scrolled into view (IntersectionObserver); none with reduced motion; the
// HTML already shows the final values, so a page without JS shows complete charts. Hover or tap a mark for its value.
// The CSS and the small script are served once, as /_cl/content.css and /_cl/content.js (cached), not inline.
// DEPLOY ORDER: some figures use wording that the Facts fix file facts-fix/src/more/r3-guides.js corrects (buyer fees
// £3,200, the Solihull 1.5% agent, the seller guide's 3% column, the deposit paid by 12 noon the next working day, the
// reserve up to 10% above the guide). Each of those figures checks the page first and is left out while the page still
// shows the old wording, so CL can go live before or after r3-guides.js without a chart and its page disagreeing.

function clCoGbp(n) { return "\u00a3" + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
function clCoEsc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function clCoStrip(s) { return String(s).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim(); }

// Stamp Duty Land Tax, England, residential, rates from 1 April 2025 (checked on GOV.UK 23 Dec 2026).
// type: "ftb" first-time buyer, "move" one home, "add" additional home (5% surcharge from £40,000).
function clCoSdlt(p, type) {
  if (type === "ftb" && p <= 500000) return Math.floor(Math.max(0, p - 300000) * 0.05);
  const bands = [[125000, 0], [250000, 0.02], [925000, 0.05], [1500000, 0.1], [Infinity, 0.12]];
  let t = 0, lo = 0;
  for (const [hi, r] of bands) { if (p > lo) t += (Math.min(p, hi) - lo) * r; lo = hi; }
  if (type === "add" && p >= 40000) t += p * 0.05;
  return Math.floor(t);
}

// ---------- building blocks ----------
// A figure panel. body is HTML; note is a plain-text sentence with the numbers (real text for readers and search engines).
function clCoFig(name, kicker, title, sub, body, note, cls) {
  return '<div class="clco clco-anim' + (cls ? " " + cls : "") + '" data-clco="' + name + '">' +
    (kicker ? '<div class="clco-k">' + kicker + "</div>" : "") +
    (title ? '<div class="clco-h" role="heading" aria-level="3">' + title + "</div>" : "") +
    (sub ? '<div class="clco-sub">' + sub + "</div>" : "") + body +
    (note ? '<div class="clco-note">' + note + "</div>" : "") + "</div>";
}
function clCoLegend(items) {
  return '<div class="clco-leg">' + items.map(function (it) { return '<span><i class="clco-sw' + (it[2] ? " " + it[2] : "") + '" style="background:' + it[0] + '"></i>' + it[1] + "</span>"; }).join("") + "</div>";
}
// Horizontal bars, label above each bar. rows: {l, v, t (value text), us, c (colour), save (pill text), sub}
function clCoBars(rows, aria, max) {
  if (!max) max = Math.max.apply(null, rows.map(function (r) { return r.v; })) || 1;
  let h = '<div class="clco-bars" role="img" aria-label="' + clCoEsc(aria) + '">';
  rows.forEach(function (r, i) {
    const f = Math.max(0, Math.min(1, r.v / max));
    h += '<div class="clco-row' + (r.us ? " clco-us" : "") + '" style="--i:' + i + '"><div class="clco-lab">' + r.l + (r.sub ? " <span>" + r.sub + "</span>" : "") +
      (r.save ? ' <em class="clco-save">' + r.save + "</em>" : "") + '</div><div class="clco-trk"><span class="clco-bar" style="--f:' + f.toFixed(4) +
      ";background:" + (r.c || (r.us ? "#2F6FA0" : "#B8C2CC")) + '"></span><b class="clco-val">' + (r.t || clCoGbp(r.v)) + "</b></div></div>";
  });
  return h + "</div>";
}
// Grouped bars: groups [{g: group label, gs: short group label, rows: [{l, v, c}]}]. On a computer each group is a
// heading and one bar per row (label left of the bar). On a phone each group is one compact row: the short label, then
// the rows side by side as value + mini bar, under a header row with the series names (cols = [[colour, name]]).
function clCoGroups(groups, aria, max, cols) {
  let h = '<div class="clco-bars clco-grp" role="img" aria-label="' + clCoEsc(aria) + '">', i = 0;
  if (cols) h += '<div class="clco-gcols"><span></span>' + cols.map(function (c) { return '<span><i class="clco-sw" style="background:' + c[0] + '"></i>' + c[1] + "</span>"; }).join("") + "</div>";
  groups.forEach(function (g) {
    h += '<div class="clco-gset">';
    if (g.g) h += '<div class="clco-gh">' + (g.gs ? '<span class="clco-gx">' + g.g.replace(g.gs, "") + "</span>" + g.gs : g.g) + "</div>";
    g.rows.forEach(function (r) {
      const f = Math.max(0, Math.min(1, r.v / max));
      h += '<div class="clco-grow2" style="--i:' + (i++) + '"><span class="clco-gl">' + r.l + '</span><span class="clco-trk"><span class="clco-bar" style="--f:' + f.toFixed(4) +
        ";background:" + r.c + '"></span><b class="clco-val">' + (r.t || clCoGbp(r.v)) + "</b></span></div>";
    });
    h += "</div>";
  });
  return h + "</div>";
}
// Waterfall (horizontal): steps [{l, v, k: "total"|"minus"|"result", c}] on a scale from 0 to max.
function clCoFall(steps, aria, max) {
  let run = 0, h = '<div class="clco-bars clco-fall" role="img" aria-label="' + clCoEsc(aria) + '">';
  steps.forEach(function (s, i) {
    let x0, x1;
    if (s.k === "total") { run = s.v; x0 = 0; x1 = s.v; }
    else if (s.k === "minus") { x0 = run - s.v; x1 = run; run -= s.v; }
    else { x0 = 0; x1 = s.v; run = s.v; }
    const c = s.c || (s.k === "minus" ? "#C47A2A" : "#2F6FA0");
    h += '<div class="clco-row clco-' + s.k + '" style="--i:' + i + '"><div class="clco-lab">' + s.l + '</div><div class="clco-trk"><span class="clco-bar" style="--x:' + (x0 / max).toFixed(4) +
      ";--f:" + Math.max((x1 - x0) / max, 0.004).toFixed(4) + ";background:" + c + '"></span><b class="clco-val">' + (s.k === "minus" ? "\u2212" : "") + clCoGbp(s.v) + "</b></div></div>";
  });
  return h + "</div>";
}
// Big figure tiles: [{n: shown text, num, pre, suf, dec, l: label, s: small text}]
function clCoTiles(tiles, cls) {
  return '<div class="clco-tiles' + (cls ? " " + cls : "") + '">' + tiles.map(function (t) {
    const cnt = t.num != null ? ' class="clco-cnt" data-n="' + t.num + '" data-p="' + (t.pre || "") + '" data-s="' + (t.suf || "") + '"' + (t.dec ? ' data-d="' + t.dec + '"' : "") : "";
    return '<div class="clco-tile"><b' + cnt + ">" + t.n + '</b><span class="clco-tl">' + t.l + "</span>" + (t.s ? '<span class="clco-ts">' + t.s + "</span>" : "") + "</div>";
  }).join("") + "</div>";
}

// ---------- shared: three routes on one weeks axis ----------
// om = [from, to] weeks for open-market completion, omText = how the page words it.
function clCoRoutes(om, omText) {
  const W = 20, pc = function (w) { return (w / W * 100).toFixed(2) + "%"; };
  const seg = function (a, b, cls, i) { return '<span class="clco-seg ' + cls + '" style="left:' + pc(a) + ";width:" + pc(b - a) + ";--i:" + i + '"></span>'; };
  const mk = function (w, cls, t) { return '<span class="clco-mk ' + cls + '" style="left:' + pc(w) + '" data-tip="' + clCoEsc(t) + '"></span>'; };
  // copper dot under the track: when the buyer pays fees or a deposit
  const pay = function (w, t) { return '<span class="clco-pay" style="left:' + pc(w) + '" data-tip="' + clCoEsc(t) + '"></span>'; };
  let ticks = "";
  for (let w = 0; w <= W; w += 4) ticks += '<span style="left:' + pc(w) + '">' + (w === 0 ? '<i class="clco-wk">Week </i>0' : w) + "</span>";
  // only the track is the picture (role=img with its own summary); the sentence under it stays plain text
  const row = function (name, what, aria, track, text) {
    return '<div class="clco-rt"><div class="clco-rth"><b>' + name + "</b><span>" + what + '</span></div><div class="clco-rtt" role="img" aria-label="' + clCoEsc(aria) + '" data-tipbox>' + track + '</div><div class="clco-rtx">' + text + "</div></div>";
  };
  const body = '<div class="clco-routes"><div class="clco-rtaxis" aria-hidden="true">' + ticks + "</div>" +
    row("Open market", "Our estate agency", "Open market timeline: either side can pull out until exchange; completion " + omText + " after the offer.",
      seg(0, om[0], "clco-free", 0) + seg(om[0], om[1], "clco-range", 1),
      "Offer accepted at week 0. Either side can pull out until exchange, usually one to four weeks before completion, when the buyer pays the deposit. Completion " + omText + " after the offer.") +
    row("Traditional auction", "Timed online bidding", "Traditional auction timeline: exchange when bidding ends, when the buyer pays a holding deposit and the fees; the rest of the 10% deposit by 12 noon the next working day; completion about 28 days later.",
      mk(0, "clco-ex", "Exchange when bidding ends") + seg(0, 4, "clco-bound", 2) + mk(4, "clco-done", "Completion, about 28 days later") +
      pay(0, "When the lot ends: a holding deposit, the \u00a32,400 buyer fee and the \u00a3235 admin fee. The rest of the 10% deposit by 12 noon the next working day."),
      "Exchange when bidding ends, so both sides are bound at once. A holding deposit, the \u00a32,400 buyer fee and the \u00a3235 admin fee are paid when the lot ends, and the rest of the 10% deposit by 12 noon the next working day. Completion about 28 days later.") +
    row("Conditional auction", "Timed online bidding", "Conditional auction timeline: reserved when bidding ends, when the buyer pays the reservation fee and the admin fee; exchange within 28 days, with the 10% deposit; completion about 8 weeks from the auction.",
      seg(0, 4, "clco-free", 3) + mk(4, "clco-ex", "Exchange, within 28 days") + seg(4, 8, "clco-bound", 4) + mk(8, "clco-done", "Completion, about 8 weeks from the auction") +
      pay(0, "When the lot ends: the 3.6% reservation fee (minimum \u00a36,000) and the \u00a3235 admin fee.") + pay(4, "At exchange: the 10% deposit."),
      "Reserved when bidding ends: the 3.6% reservation fee (minimum \u00a36,000) and the \u00a3235 admin fee are paid. Exchange within 28 days, with the 10% deposit. Completion about 8 weeks from the auction.") +
    "</div>";
  return clCoFig("routes", "Timeline", "How long each route takes, and when you are committed",
    "Weeks from the offer being accepted, or from the end of bidding.",
    clCoLegend([["#D6E3EF", "Either side can still pull out"], ["#2F6FA0", "Legally bound"], ["#D6E3EF", "Usually completes in this range", "clco-hatch"], ["#1E2328", "Exchange", "clco-swd"], ["#fff", "Completion", "clco-swc"], ["#C47A2A", "Buyer pays fees or a deposit", "clco-swpay"]]) + body, "");
}
// Pages whose own text still says the whole 10% deposit is paid on the day (before the r3-guides.js fix) get no timeline,
// because the timeline says a holding deposit, then the rest by 12 noon the next working day.
const CL_CO_OLD_DEPOSIT = /(?:10% deposit|the deposit)[^.<]{0,90}(?:on the day|straight away)/i;
function clCoRoutesPage(marker, om, omText, before) {
  return function (h) {
    if (CL_CO_OLD_DEPOSIT.test(h)) return h;
    const k = h.indexOf(marker);
    if (k < 0) return h;
    let at = k;
    if (before) { at = h.indexOf(before, k); if (at < 0) return h; }
    return h.slice(0, at) + clCoRoutes(om, omText) + h.slice(at);
  };
}

// ---------- pages ----------
function clCoInsBefore(html, marker, ins) { const k = html.indexOf(marker); return k < 0 ? html : html.slice(0, k) + ins + html.slice(k); }
// insert after the first closing tag `close` that follows `marker`
function clCoInsAfterNext(html, marker, close, ins) {
  const k = html.indexOf(marker); if (k < 0) return html;
  const j = html.indexOf(close, k); if (j < 0) return html;
  return html.slice(0, j + close.length) + ins + html.slice(j + close.length);
}

function clCoFaq(html) {
  const k0 = html.indexOf('<div class="bj-body">'), k1 = html.indexOf("<!--gr-->", k0);
  if (k0 < 0 || k1 < 0) return html;
  let body = html.slice(k0, k1), n = 0;
  const ids = {};
  body = body.replace(/<div class="bj-q"><h3>([\s\S]*?)<\/h3>([\s\S]*?)<\/div>(?=\s*(?:<div class="bj-q">|<h2 |<\/div>))/g, function (all, q, a) {
    if (/<div[\s>]/.test(a)) return all;
    n++;
    let id = "faq-" + clCoStrip(q).toLowerCase().replace(/&[a-z]+;/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
    while (ids[id]) id += "-2";
    ids[id] = 1;
    let extra = "";
    if (/How long will it take to sell\?/.test(q)) {
      extra = '<div class="clco-steps" role="list" aria-label="From valuation to completion">' +
        [["1", "Valuation", "In writing within 72 hours of our visit"], ["2", "Marketing", "Photos, floor plan and the major portals"], ["3", "Offer accepted", "We check the buyer first"], ["4", "Completion", "Allow three to four months from the offer"]]
          .map(function (s) { return '<div class="clco-step" role="listitem"><i>' + s[0] + "</i><b>" + s[1] + "</b><span>" + s[2] + "</span></div>"; }).join("") + "</div>";
    }
    return '<details class="bj-q clco-q" id="' + id + '"><summary><h3>' + q + '</h3></summary><div class="clco-qa">' + a + extra + "</div></details>";
  });
  if (n < 10) return html;
  // group each h2 and its questions into a section, for the topic filter
  const secs = [];
  body = body.replace(/<h2 id="([a-z0-9-]+)">([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2 id="|<\/div>\s*$)/g, function (all, id, t, rest) {
    const c = (rest.match(/<details class="bj-q/g) || []).length;
    if (!c) return all;
    secs.push([id, clCoStrip(t), c]);
    return '<section class="clco-fsec" data-s="' + id + '"><h2 id="' + id + '">' + t + "</h2>" + rest + "</section>";
  });
  const chips = '<a href="#faq-top" data-f="all" aria-current="true">All <span>' + n + "</span></a>" + secs.map(function (s) { return '<a href="#' + s[0] + '" data-f="' + s[0] + '">' + s[1] + " <span>" + s[2] + "</span></a>"; }).join("");
  // the chips are plain jump links without JS; the search box and the open-all button need the script, so they start
  // hidden and the script shows them
  const bar = '<div class="clco-faqbar" id="faq-top"><nav class="clco-fchips" aria-label="Show questions by topic">' + chips + "</nav>" +
    '<div class="clco-ftools" hidden><label class="clco-fsearch"><span>Search the questions</span><input type="search" autocomplete="off" placeholder="For example: fee, auction, viewing"></label>' +
    '<button type="button" class="clco-fall-btn" aria-pressed="false">Open all answers</button></div>' +
    '<div class="clco-none" hidden>No question matches that. Call <a href="tel:+441218150208">0121 815 0208</a> or use the green WhatsApp us button.</div></div>';
  const glance = clCoFig("faq-glance", "Fees at a glance", "Every fee, in one place", "All figures include VAT.",
    clCoTiles([
      { n: "1.2%", num: 1.2, dec: 1, suf: "%", l: "Estate agency fee", s: "\u00a32,400 on a \u00a3200,000 sale, paid on completion." },
      { n: "12 weeks", num: 12, suf: " weeks", l: "Sole agency agreement", s: "Then two weeks\u2019 notice. \u00a3360 withdrawal fee within the 12 weeks." },
      { n: "\u00a3350", num: 350, pre: "\u00a3", l: "Auction entry fee", s: "Then 1.5% (minimum \u00a32,100) at a traditional auction, or nothing more at a conditional one." },
      { n: "\u00a32,400", num: 2400, pre: "\u00a3", l: "Auction buyer fee", s: "Traditional lots. Conditional lots: a 3.6% reservation fee (minimum \u00a36,000). Plus a \u00a3235 admin fee." },
      { n: "2.4%", num: 2.4, dec: 1, suf: "%", l: "Commercial sales", s: "Minimum \u00a36,000, paid on completion." },
      { n: "\u00a360", num: 60, pre: "\u00a3", l: "Buyer ID checks", s: "Per purchase, on our open-market sales." }
    ], "clco-t3"),
    "Estate agency 1.2% (\u00a32,400 on \u00a3200,000). Auction sellers: \u00a3350 entry fee, then 1.5% with a \u00a32,100 minimum (traditional) or nothing more (conditional). Auction buyers: \u00a32,400 (traditional) or 3.6%, minimum \u00a36,000 (conditional), plus \u00a3235. Commercial 2.4%, minimum \u00a36,000. Buyer ID checks \u00a360.");
  body = body.replace('<div class="bj-body">', function () { return '<div class="bj-body clco-faq">' + bar + glance; });
  let out = html.slice(0, k0) + body + html.slice(k1);
  // the count in the meta line follows the questions on the page
  out = out.replace(/<span><b>\d+ questions<\/b><\/span>/, function () { return "<span><b>" + n + " questions</b></span>"; });
  // the old jump links are now the topic chips
  out = out.replace(/<nav class="bj-jump" aria-label="Sections on this page">[\s\S]*?<\/nav>/, "");
  return out;
}

function clCoGlossary(html) {
  const nav = html.match(/<nav class="bj-jump bj-az" aria-label="Jump to a letter">([\s\S]*?)<\/nav>/);
  if (!nav) return html;
  const have = {};
  nav[1].replace(/href="#gl-([a-z])"/g, function (a, l) { have[l] = 1; return a; });
  let az = "";
  "abcdefghijklmnopqrstuvwxyz".split("").forEach(function (l) {
    az += have[l] ? '<a href="#gl-' + l + '">' + l.toUpperCase() + "</a>" : '<span aria-hidden="true">' + l.toUpperCase() + "</span>";
  });
  const terms = (html.match(/<div id="[a-z0-9-]+"><dt>/g) || []).length;
  const j = [["valuation", "Valuation"], ["sold-stc", "Sold STC"], ["memorandum-of-sale", "Memorandum of sale"], ["searches", "Searches"], ["exchange-of-contracts", "Exchange of contracts"], ["completion", "Completion"]]
    .filter(function (t) { return html.indexOf('<div id="' + t[0] + '"><dt>') > -1; });
  // a real list of links, so each step is announced as a link in a list of six
  const journey = j.length < 4 ? "" : clCoFig("gloss-journey", "The words in order", "A sale, start to finish",
    "Tap a step to read what it means.",
    '<ol class="clco-journey">' + j.map(function (t, i) { return '<li><a href="#' + t[0] + '"><i aria-hidden="true">' + (i + 1) + "</i><b>" + t[1] + "</b></a></li>"; }).join("") + "</ol>", "");
  const bar = '<div class="clco-gbar"><nav class="bj-jump bj-az clco-az" aria-label="Jump to a letter">' + az + "</nav>" +
    '<div class="clco-gtools" hidden><label class="clco-fsearch"><span>Find a term</span><input type="search" autocomplete="off" placeholder="For example: lease, auction, tax"></label></div><div class="clco-gcount" aria-live="polite">' + terms + " terms</div>" +
    '<div class="clco-none" hidden>No term matches that. Call <a href="tel:+441218150208">0121 815 0208</a> or use the green WhatsApp us button and we will explain it.</div></div>';
  let out = html.replace(nav[0], function () { return journey + bar; });
  out = out.replace('<div class="bj-body">', '<div class="bj-body clco-gloss">');
  return out;
}

function clCoPromise(html) {
  const a = html.indexOf('<h2 id="p1">'), b = html.indexOf('<h2 id="p2">');
  if (a < 0 || b < a) return html;
  let part = html.slice(a, b), n = 0;
  const groups = [];
  part = part.replace(/<h3>([^<]+)<\/h3>(\s*)<ol class="bj-pl"([^>]*)>([\s\S]*?)<\/ol>/g, function (all, g, sp, attrs, lis) {
    const items = [];
    lis = lis.replace(/<li><b>([\s\S]*?)<\/b>/g, function (x, t) { n++; items.push([n, clCoStrip(t)]); return '<li id="promise-' + n + '"><b>' + t + "</b>"; });
    groups.push([clCoStrip(g), items]);
    return "<h3>" + g + "</h3>" + sp + '<ol class="bj-pl"' + attrs + ">" + lis + "</ol>";
  });
  if (groups.length < 3 || n < 8) return html;
  const icons = [
    '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4"/><path d="M9 13l2 2 4-4"/>',
    '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
    '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M17 6l3 3M15 8l2 2"/>'];
  const viz = clCoFig("promise-map", "At a glance", '<b class="clco-cnt" data-n="' + n + '">' + n + "</b> commitments, from valuation to completion",
    "Tap one to read it in full.",
    '<div class="clco-pmap">' + groups.map(function (g, i) {
      const r = g[1].length ? g[1][0][0] + (g[1].length > 1 ? "\u2013" + g[1][g[1].length - 1][0] : "") : "";
      return '<div class="clco-pg" style="--i:' + i + '"><div class="clco-pgh"><svg viewBox="0 0 24 24" aria-hidden="true">' + (icons[i] || icons[0]) + "</svg><span>" + r + "</span></div><b>" + g[0] + "</b>" +
        g[1].map(function (it) { return '<a href="#promise-' + it[0] + '"><i>' + it[0] + "</i>" + it[1] + "</a>"; }).join("") + "</div>";
    }).join("") + "</div>", "");
  part = part.replace(/^(<h2 id="p1">[\s\S]*?<\/h2>)/, function (m) { return m + viz; });
  return html.slice(0, a) + part + html.slice(b);
}

function clCoSellerFees(html) {
  const ex = clCoFig("sfees-ex", "Worked example", "What it costs to sell a \u00a3250,000 lot", "Including VAT. The typical figure is 3% commission, a \u00a3300 entry fee and \u00a3150 of extras, as in the table above.",
    clCoBars([
      { l: "Typical auction house", v: 7950 },
      { l: "Assured Estates, traditional auction", sub: "\u00a3350 entry fee + 1.5%", v: 4100, us: 1, save: "\u2193 \u00a33,850 less" },
      { l: "Assured Estates, conditional auction", sub: "\u00a3350 entry fee only", v: 350, us: 1, save: "\u2193 \u00a37,600 less" }
    ], "Cost to sell a 250,000 pound lot: typical auction house 7,950 pounds, Assured Estates traditional 4,100 pounds, conditional 350 pounds.") +
    '<div class="clco-sub2">And on a \u00a3120,000 lot, where our \u00a32,100 minimum applies</div>' +
    clCoBars([
      { l: "Typical auction house", v: 4050 },
      { l: "Assured Estates, traditional auction", v: 2450, us: 1, save: "\u2193 \u00a31,600 less" }
    ], "Cost to sell a 120,000 pound lot: typical auction house 4,050 pounds, Assured Estates 2,450 pounds.", 7950),
    "On a \u00a3250,000 sale: \u00a34,100 with us at a traditional auction and \u00a3350 at a conditional auction, against \u00a37,950 at a typical auction house. On a \u00a3120,000 lot: \u00a32,450 with us against \u00a34,050.");
  // fee against price, £100k to £500k. The typical auction house is a band, from the page's own fee table: 1.8% to 3%
  // commission (minimum often £3,000 to £3,600), plus the £300 entry fee and £150 of extras of its worked example.
  const ourFee = function (p) { return Math.max(0.015 * p, 2100) + 350; };
  const typLo = function (p) { return Math.max(0.018 * p, 3000) + 450; }, typHi = function (p) { return Math.max(0.03 * p, 3600) + 450; };
  const xs = [];
  for (let p = 100000; p <= 500000; p += 10000) xs.push(p);
  const Y = 16000, X0 = 100000, X1 = 500000;
  const px = function (p) { return ((p - X0) / (X1 - X0) * 100).toFixed(2); };
  const pt = function (p, v) { return px(p) + "," + (100 - v / Y * 100).toFixed(2); };
  const poly = function (fn, c, w) { return '<polyline points="' + xs.map(function (p) { return pt(p, fn(p)); }).join(" ") + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 2) + '" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>'; };
  const band = '<polygon points="' + xs.map(function (p) { return pt(p, typHi(p)); }).concat(xs.slice().reverse().map(function (p) { return pt(p, typLo(p)); })).join(" ") + '" fill="#B8C2CC" fill-opacity="0.38" stroke="none"/>';
  let grid = "", ylab = "", xlab = "", hov = "";
  [0, 4000, 8000, 12000, 16000].forEach(function (v) { grid += '<line x1="0" x2="100" y1="' + (100 - v / Y * 100) + '" y2="' + (100 - v / Y * 100) + '" stroke="#E4E7EA" stroke-width="1" vector-effect="non-scaling-stroke"/>'; ylab += '<span style="bottom:' + (v / Y * 100) + '%">' + (v ? "\u00a3" + v / 1000 + "k" : "\u00a30") + "</span>"; });
  [100000, 200000, 300000, 400000, 500000].forEach(function (p) { xlab += '<span style="left:' + px(p) + '%">\u00a3' + p / 1000 + "k</span>"; });
  // hover/tap points every £50,000: the three fees at that price
  for (let p = 100000; p <= 500000; p += 50000) hov += '<span class="clco-hx" style="left:' + px(p) + '%" data-tip="' + clCoEsc("On a " + clCoGbp(p) + " sale: typical " + clCoGbp(typLo(p)) + " to " + clCoGbp(typHi(p)) + "; us " + clCoGbp(ourFee(p)) + " traditional, \u00a3350 conditional") + '"></span>';
  const xm = (140000 - X0) / (X1 - X0) * 100;
  const dot = function (p, v, c, t, cls) { return '<span class="clco-dot" style="left:' + px(p) + "%;bottom:" + (v / Y * 100) + "%;background:" + c + '"></span><span class="clco-end' + (cls ? " " + cls : "") + '" style="bottom:' + (v / Y * 100) + '%">' + t + "</span>"; };
  const line = clCoFig("sfees-line", "Fee against sale price", "The higher the price, the more you keep",
    "What a seller pays at sale prices from \u00a3100,000 to \u00a3500,000, including VAT. Hover or tap the chart for the figures.",
    clCoLegend([["#B8C2CC", "Typical auction house: 1.8% to 3% (minimum often \u00a33,000 to \u00a33,600), plus \u00a3450 of fees", "clco-swband"], ["#2F6FA0", "Us, traditional: \u00a3350 + 1.5% (minimum \u00a32,100)"], ["#1E9C86", "Us, conditional: \u00a3350"]]) +
    '<div class="clco-line" role="img" aria-label="Line chart of the seller fee against sale price. At 500,000 pounds: typical 9,450 to 15,450 pounds, ours 7,850 pounds traditional, 350 pounds conditional. At 100,000 pounds: typical 3,450 to 4,050 pounds, ours 2,450 pounds. Our 2,100 pound minimum applies below 140,000 pounds.">' +
    '<div class="clco-ly">' + ylab + '</div><div class="clco-lp" data-tipbox><div class="clco-clip"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + grid + band +
    '<line x1="' + xm + '" x2="' + xm + '" y1="0" y2="100" stroke="#56606A" stroke-width="1.5" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>' +
    poly(typHi, "#B8C2CC") + poly(typLo, "#B8C2CC") + poly(ourFee, "#2F6FA0") + poly(function () { return 350; }, "#1E9C86") + "</svg></div>" +
    dot(500000, typHi(500000), "#B8C2CC", clCoGbp(typHi(500000))) + dot(500000, typLo(500000), "#B8C2CC", clCoGbp(typLo(500000)), "clco-end-up") + dot(500000, ourFee(500000), "#2F6FA0", clCoGbp(ourFee(500000)), "clco-end-dn") + dot(500000, 350, "#1E9C86", "\u00a3350") +
    hov + '<span class="clco-ref" style="left:' + xm + '%">Our minimum applies below \u00a3140,000</span></div><div class="clco-lx">' + xlab + "</div></div>",
    "At \u00a3500,000 a typical auction house charges about " + clCoGbp(typLo(500000)) + " to " + clCoGbp(typHi(500000)) + " and we charge " + clCoGbp(ourFee(500000)) + " (traditional) or \u00a3350 (conditional). At \u00a3250,000: " + clCoGbp(typLo(250000)) + " to " + clCoGbp(typHi(250000)) + ", against " + clCoGbp(ourFee(250000)) +
    " with us. At \u00a3100,000: " + clCoGbp(typLo(100000)) + " to " + clCoGbp(typHi(100000)) + ", against " + clCoGbp(ourFee(100000)) + " with us, because our \u00a32,100 minimum applies to sales below \u00a3140,000. The typical range is from the fee table above. Every figure includes VAT.");
  // the worked-example chart uses the 3% column; while the page still heads that column "at 2.5%" (before the
  // r3-guides.js fix) it is left out
  const exOk = html.indexOf("Typical auction house at 2.5%") < 0;
  return clCoInsBefore(html, '<h2 id="s3">', (exOk ? ex : "") + line);
}

function clCoSolihull(html) {
  const r = clCoFig("sol-range", "Agent by agent", "What each way of selling costs on a \u00a3350,000 home", "From the table above, including VAT. The hatched part of each bar is the range.",
    '<div class="clco-bars clco-wide" role="img" aria-label="Fees on a 350,000 pound sale: Assured Estates 4,200 pounds; typical Solihull high-street agent 4,200 to 6,300 pounds; multi-agency 8,400 to 12,600 pounds; fixed-fee online agent 900 to 1,500 pounds upfront.">' +
    [["Assured Estates, 1.2%", 4200, 4200, 1, "\u00a34,200", "paid on completion"], ["Typical high-street agent, 1.2%\u20131.8%", 4200, 6300, 0, "\u00a34,200\u2013\u00a36,300", ""],
      ["Multi-agency, 2.4%\u20133.6%", 8400, 12600, 0, "\u00a38,400\u2013\u00a312,600", ""], ["Fixed-fee online agent", 900, 1500, 0, "\u00a3900\u2013\u00a31,500", "upfront, paid whether or not you sell"]]
      .map(function (x, i) {
        return '<div class="clco-row' + (x[3] ? " clco-us" : "") + '" style="--i:' + i + '"><div class="clco-lab">' + x[0] + (x[5] ? " <span>" + x[5] + "</span>" : "") + '</div><div class="clco-trk"><span class="clco-bar clco-rng" style="--f:' + (x[2] / 12600).toFixed(4) +
          ";--a:" + (x[1] / x[2] * 100).toFixed(1) + "%;--c:" + (x[3] ? "#2F6FA0" : "#B8C2CC") + '"></span><b class="clco-val">' + x[4] + "</b></div></div>";
      }).join("") + "</div>",
    "On a \u00a3350,000 home: \u00a34,200 with us; \u00a34,200 to \u00a36,300 with a typical Solihull high-street agent; \u00a38,400 to \u00a312,600 with multi-agency; \u00a3900 to \u00a31,500 upfront with a fixed-fee online agent.");
  const ex = clCoFig("sol-ex", "Worked example", "A \u00a3350,000 Shirley semi: if it sells, and if it does not", "Including VAT.",
    '<div class="clco-two"><div><div class="clco-sub2">If it sells</div>' +
    clCoBars([{ l: "Typical agent at 1.5%", v: 5250 }, { l: "Assured Estates, 1.2%", v: 4200, us: 1, save: "\u2193 \u00a31,050 less" }, { l: "Online agent, upfront", v: 1200, t: "about \u00a31,200" }], "If it sells: typical agent 5,250 pounds, Assured Estates 4,200 pounds, online agent about 1,200 pounds.", 5250) +
    '</div><div><div class="clco-sub2">If it does not sell</div>' +
    clCoBars([{ l: "Assured Estates", v: 0, us: 1, t: "\u00a30" }, { l: "Online agent, upfront", v: 1200, t: "about \u00a31,200" }], "If it does not sell: Assured Estates nothing, online agent about 1,200 pounds already paid.", 5250) +
    "</div></div>",
    "If it sells: \u00a34,200 with us, \u00a35,250 with a typical agent at 1.5%, or about \u00a31,200 paid upfront to an online agent. If it does not sell: nothing with us, while the online agent\u2019s \u00a31,200 is already paid.");
  let out = clCoInsBefore(html, '<h2 id="s2">', r);
  // the example uses the corrected "Typical agent at 1.5%" (r3-guides.js); while the page says 1.25% it is left out
  if (out.indexOf("Typical agent at 1.5%") > -1) out = clCoInsBefore(out, '<h2 id="s3">', ex);
  return out;
}

function clCoBuyerFees(html) {
  // the chart uses the corrected £3,200 (r3-guides.js); while the table still says £3,840 the chart is left out
  if (html.indexOf("<td>\u00a33,200</td>") < 0 || html.indexOf("\u00a33,840") > -1) return html;
  const f = clCoFig("bfees-ex", "Worked example", "What a buyer pays the auction house on a \u00a3200,000 lot", "Fees on top of the winning bid, including VAT, compared like for like.",
    '<div class="clco-sub2">Traditional lot: bound when bidding ends</div>' +
    clCoBars([{ l: "Typical traditional auction house", sub: "\u00a31,200 admin fee + 1% premium", v: 3200 }, { l: "Assured Estates", sub: "\u00a32,400 buyer fee + \u00a3235 admin fee", v: 2635, us: 1, save: "\u2193 \u00a3565 less" }],
      "Traditional lot: typical auction house 3,200 pounds, Assured Estates 2,635 pounds.", 8400) +
    '<div class="clco-sub2">Conditional or modern method lot: exchange within 28 days</div>' +
    clCoBars([{ l: "Typical modern method auction", sub: "4.2%", v: 8400 }, { l: "Assured Estates, conditional", sub: "3.6% reservation fee + \u00a3235 admin fee", v: 7435, us: 1, save: "\u2193 \u00a3965 less" }],
      "Conditional lot: typical modern method auction 8,400 pounds, Assured Estates 7,435 pounds.", 8400),
    "On a \u00a3200,000 lot: \u00a32,635 with us on a traditional lot against about \u00a33,200 at a typical traditional house, and \u00a37,435 with us on a conditional lot (3.6% is \u00a37,200, plus \u00a3235) against \u00a38,400 under a typical 4.2% modern method. The deposit, stamp duty, your own solicitor and any legal pack cost the lot asks you to repay are left out, because they apply at any auction house.");
  return clCoInsBefore(html, '<h2 id="s3">', f);
}

function clCoStampChart(html, extraNote) {
  const prices = [150000, 250000, 300000, 500000];
  const S = [["ftb", "First-time buyer", "#2F6FA0"], ["move", "Moving home", "#C47A2A"], ["add", "Buy-to-let or second home", "#1E9C86"]];
  const groups = prices.map(function (p) { return { g: "At " + clCoGbp(p), gs: clCoGbp(p), rows: S.map(function (s) { return { l: s[1], v: clCoSdlt(p, s[0]), c: s[2] }; }) }; });
  const say = prices.map(function (p) { return clCoGbp(p) + ": " + S.map(function (s) { return s[1].toLowerCase() + " " + clCoGbp(clCoSdlt(p, s[0])); }).join(", "); }).join(". ");
  // link to the calculator further down this page (id="gc"), or to the calculator page
  const calc = html.indexOf('id="gc"') > -1 ? "#gc" : "/calculators/stamp-duty-calculator";
  return clCoFig("sdlt", "Stamp duty in England", "What three kinds of buyer pay at four prices", "Rates from 1 April 2025, checked on GOV.UK in December 2026.",
    clCoLegend(S.map(function (s) { return [s[2], s[1]]; })) + clCoGroups(groups, "Stamp duty by buyer type. " + say + ".", 40000, S.map(function (s) { return [s[2], s[1]]; })) + (extraNote || ""),
    say + '. Work out your own figure with <a href="' + calc + '">the stamp duty calculator' + (calc === "#gc" ? " on this page" : "") + "</a>.");
}

function clCoFtb(html) {
  const tiles = clCoFig("ftb-help", "At a glance", "The schemes, by their key number", "",
    clCoTiles([
      { n: "25%", num: 25, suf: "%", l: "Lifetime ISA bonus", s: "Save up to \u00a34,000 a year and the government adds 25%, up to \u00a31,000 a year. Homes up to \u00a3450,000." },
      { n: "5%", num: 5, suf: "%", l: "Deposit, Mortgage Guarantee Scheme", s: "Apply through a lender or adviser." },
      { n: "10\u201375%", l: "Shared ownership share", s: "Pay rent on the rest, and buy more later." },
      { n: "30%+", l: "First Homes discount", s: "Below market value, on selected new-build homes." },
      { n: "2.5%", num: 2.5, dec: 1, suf: "%", l: "Deposit, Your First Home", s: "New-build homes, with a government loan of 20%, interest-free for five years. Applications expected to open in February 2027." }
    ], "clco-t3"), "");
  const cliff = '<div class="clco-call"><b>The \u00a3500,000 cliff.</b> First-time buyer relief stops above \u00a3500,000. At \u00a3500,000 a first-time buyer pays ' + clCoGbp(clCoSdlt(500000, "ftb")) +
    "; at \u00a3510,000 the standard rates apply to the whole price, so the bill is " + clCoGbp(clCoSdlt(510000, "move")) + ".</div>";
  let out = clCoInsAfterNext(html, '<h2 id="s3">', "</p>", tiles);
  out = clCoInsAfterNext(out, '<h2 id="s4">', '</div>', clCoStampChart(html, cliff));
  return out;
}

function clCoStamp(html) { return clCoInsBefore(html, '<h2 id="s1">', clCoStampChart(html, "")); }

function clCoReserve(html) {
  // While the page's answer box still says the reserve "cannot be set above the guide price" (before r3-guides.js), a
  // picture of a reserve above the guide would side with one half of a page that contradicts itself: leave it out.
  if (html.indexOf("cannot be set above the guide price") > -1) return html;
  // the 10% band only where the page itself says the reserve can be up to 10% above a single-figure guide
  const ten = html.indexOf("up to 10% above a single-figure guide") > -1;
  const X0 = 170000, X1 = 210000, pc = function (v) { return ((v - X0) / (X1 - X0) * 100).toFixed(2) + "%"; };
  let ticks = "";
  for (let v = 170000; v <= 210000; v += 10000) ticks += '<span style="left:' + pc(v) + '">\u00a3' + v / 1000 + "k</span>";
  const tenLane = ten ? '<div class="clco-nlb"><span class="clco-n10" style="left:' + pc(180000) + ";width:" + pc(198000 + X0 - 180000) + '"></span><em style="margin-left:' + pc(180000) + '">The reserve can be up to 10% above a single-figure guide: up to \u00a3198,000 here</em></div>' : "";
  const f = clCoFig("reserve-line", "Worked example", "Guide, reserve and where bidding can go", "A lot in Lichfield, from the example above.",
    '<div class="clco-nl" role="img" aria-label="Number line: guide price 180,000 pounds, reserve 195,000 pounds. Below the reserve the lot does not sell. With a dozen bidders, bidding can run past 200,000 pounds.' + (ten ? " The reserve can be up to 10% above a single-figure guide, so up to 198,000 pounds here." : "") + '">' +
    '<div class="clco-nlt"><span class="clco-below" style="width:' + pc(195000) + '"><em>Below the reserve: not sold</em></span><span class="clco-run" style="left:' + pc(195000) + ";width:" + (100 - parseFloat(pc(195000))).toFixed(2) + '%"></span>' +
    '<span class="clco-pin clco-p1" style="left:' + pc(180000) + '"><b>\u00a3180,000</b>Guide price, published</span><span class="clco-pin clco-p2" style="left:' + pc(195000) + '"><b>\u00a3195,000</b>Reserve, confidential</span>' +
    '<span class="clco-pin clco-p3" style="left:100%"><b>Past \u00a3200,000</b>A dozen bidders</span></div><div class="clco-rtaxis clco-nla">' + ticks + "</div>" + tenLane + "</div>" +
    '<div class="clco-two clco-cases"><div><b>One bidder</b>It will not sell below \u00a3195,000.</div><div><b>A dozen bidders</b>Bidding can easily run past \u00a3200,000.</div></div>',
    "Guided at \u00a3180,000 with a \u00a3195,000 reserve: with one bidder it will not sell below \u00a3195,000; with a dozen, bidding can easily pass \u00a3200,000." +
    (ten ? " The reserve can be up to 10% above a single-figure guide, so up to \u00a3198,000 on a \u00a3180,000 guide; \u00a3195,000 is 8.3% above it." : ""));
  const k = html.indexOf('<h2 id="s3">');
  if (k < 0) return html;
  const e = html.indexOf('<div class="example">', k);
  if (e < 0) return html;
  return clCoInsAfterNext(html.slice(0, e) + "\u0000" + html.slice(e), "\u0000", "</div>", f).replace("\u0000", "");
}

function clCoEmpty(html) {
  let cols = "";
  for (let m = 1; m <= 9; m++) {
    const v = 640 * m, hi = m === 4 || m === 6;
    cols += '<div class="clco-colw' + (hi ? " clco-hi" : "") + '" style="--i:' + m + '" data-tip="' + m + (m === 1 ? " month" : " months") + " empty: " + clCoGbp(v) + '"><b class="clco-cv">' + (hi || m === 9 ? clCoGbp(v) : "") + '</b><span class="clco-col" style="--f:' + (v / 5760).toFixed(4) + ";background:" + (hi ? "#2F6FA0" : "#A9C4DD") + '"></span><span class="clco-cm">' + m + "</span></div>";
  }
  // reference: the extra fee for a traditional auction over our agency, on a £200,000 sale (our published fees)
  const P = 200000, auc = 350 + Math.max(2100, 0.015 * P), agy = 0.012 * P, diff = auc - agy;
  const ref = '<span class="clco-cref" style="--f:' + (diff / 5760).toFixed(4) + '"><em>' + clCoGbp(diff) + "</em></span>";
  const f = clCoFig("empty-cost", "Worked example", "What waiting costs on an empty bungalow in Cannock", "",
    clCoTiles([{ n: "\u00a3640", num: 640, pre: "\u00a3", l: "a month", s: "Council tax, insurance and utilities" }, { n: "\u00a32,560", num: 2560, pre: "\u00a3", l: "over four months", s: "What selling four months sooner saves" }, { n: "\u00a33,840", num: 3840, pre: "\u00a3", l: "over six months", s: "Before any damage or break-in" }], "clco-t3") +
    '<div class="clco-leg clco-leg2"><span><i class="clco-sw clco-swref"></i>' + clCoGbp(diff) + ": what a traditional auction costs in fees over our estate agency, on a " + clCoGbp(P) + " sale (fees only)</span></div>" +
    '<div class="clco-cols" role="img" data-tipbox aria-label="Running total of holding costs at 640 pounds a month: 640 pounds after 1 month, 1,280 after 2, 2,560 after 4, 3,840 after 6, 5,760 after 9. From the second month the total passes the ' + clCoGbp(diff).replace("\u00a3", "") + ' pounds a traditional auction costs in fees over our estate agency on a 200,000 pound sale. Fees only: an auction price can be lower than an open-market price.">' + cols + ref + '</div><div class="clco-cx">Months empty</div>',
    "At \u00a3640 a month the running total is \u00a3640, \u00a31,280, \u00a31,920, \u00a32,560, \u00a33,200, \u00a33,840, \u00a34,480, \u00a35,120 and \u00a35,760 over one to nine months. On a " + clCoGbp(P) + " sale a traditional auction costs " + clCoGbp(auc) +
    " in fees (the \u00a3350 entry fee plus 1.5%) against " + clCoGbp(agy) + " through our estate agency: " + clCoGbp(diff) + " more, which is less than two months of holding costs. That compares fees only: an auction price can be lower than an open-market price, so" +
    (html.indexOf('id="gc"') > -1 ? ' try both with <a href="#gc">the calculator below</a>.' : " compare both routes before you choose."));
  const k = html.indexOf('<h2 id="s3">');
  if (k < 0) return html;
  const e = html.indexOf('<div class="example">', k);
  if (e < 0) return html;
  return clCoInsAfterNext(html.slice(0, e) + "\u0000" + html.slice(e), "\u0000", "</div>", f).replace("\u0000", "");
}

function clCoCgt(html) {
  const sale = 200000, buy = 120000, fee = 2400, legal = 2000, gain = sale - buy - fee - legal, allow = 3000, taxable = gain - allow;
  // Basic-rate band 2026-27: £37,700 (GOV.UK Budget 2026 Annex A). With no other taxable income, the gain fills it at 18%
  // first and the rest is taxed at 24%; a higher-rate taxpayer pays 24% on all of it.
  const band = 37700, t24 = Math.round(taxable * 0.24), tLow = Math.round(Math.min(taxable, band) * 0.18 + Math.max(0, taxable - band) * 0.24);
  const f = clCoFig("cgt-fall", "Worked example", "How the gain is worked out on a rental sold for \u00a3200,000",
    "Say it was bought for \u00a3120,000, and the solicitor\u2019s fees for buying and selling came to \u00a32,000. An example, not advice.",
    clCoFall([
      { l: "Sale price", v: sale, k: "total" }, { l: "Purchase price", v: buy, k: "minus" }, { l: "Our 1.2% estate agency fee", v: fee, k: "minus" },
      { l: "Solicitor\u2019s fees, buying and selling", v: legal, k: "minus" }, { l: "The gain", v: gain, k: "result" }, { l: "Annual allowance", v: allow, k: "minus" },
      { l: "Taxable gain", v: taxable, k: "result" }
    ], "Waterfall: sale price 200,000 pounds, less purchase price 120,000, our fee 2,400, solicitor's fees 2,000, gives a gain of 75,600; less the 3,000 pound allowance gives a taxable gain of 72,600 pounds.", sale) +
    clCoTiles([{ n: clCoGbp(tLow), num: tLow, pre: "\u00a3", l: "If you have no other taxable income", s: "The first " + clCoGbp(Math.min(taxable, band)) + " of the gain at 18%, the other " + clCoGbp(Math.max(0, taxable - band)) + " at 24%." }, { n: clCoGbp(t24), num: t24, pre: "\u00a3", l: "For a higher-rate taxpayer", s: "All of it at 24%. A basic-rate taxpayer with other income pays somewhere between the two." }, { n: "60 days", num: 60, suf: " days", l: "To report and pay", s: "Counted from completion, on UK residential property" }], "clco-t3"),
    "Sale \u00a3200,000, less \u00a3120,000 purchase price, \u00a32,400 agency fee and \u00a32,000 solicitor\u2019s fees, gives a gain of " + clCoGbp(gain) + ". Less the \u00a33,000 allowance, the taxable gain is " + clCoGbp(taxable) +
    ". With no other taxable income in the tax year, the first " + clCoGbp(Math.min(taxable, band)) + " is taxed at 18% and the rest at 24%: " + clCoGbp(tLow) + ". A higher-rate taxpayer pays 24% on all of it: " + clCoGbp(t24) +
    ". Rates, the allowance and the \u00a337,700 basic-rate band as on GOV.UK in December 2026.");
  return clCoInsBefore(html, '<h2 id="s3">', f);
}

function clCoIdChecks(html) {
  const lane = function (who, by, when, need, cost) { return '<div class="clco-lane"><div class="clco-lw">' + who + '</div><div class="clco-lb"><b>' + by + "</b><span>" + when + "</span><span>" + need + '</span><em>' + cost + "</em></div></div>"; };
  const f = clCoFig("id-lanes", "Who checks whom", "Three kinds of check, three routes", "",
    '<div class="clco-lanes">' +
    lane("Sellers", "Checked by us", "Before we start marketing, including joint owners, executors, attorneys and company directors.", "Photo ID, proof of address, proof of ownership or the right to sell.", "No charge") +
    lane("Bidders", "Checked by our auction platform", "When you register, before you can bid. Usually a few minutes.", "Passport or photo driving licence, a selfie and your home address.", "Free") +
    lane("Open-market buyers", "Checked by us", "Once your offer is accepted, when you buy through our estate agency.", "An online identity check, as the law requires.", "\u00a360 per purchase") + "</div>" +
    clCoTiles([{ n: "Minutes", l: "Usual time for a bidder check", s: "Register a few days before bidding ends, in case it takes longer." }, { n: "25%", num: 25, suf: "%", l: "Company owners checked", s: "Anyone who owns or controls more than 25% of a bidding company." }, { n: "5 years", num: 5, suf: " years", l: "Records kept", s: "After the work ends, as the law requires." }], "clco-t3"), "");
  return clCoInsBefore(html, '<h2 id="i2">', f);
}

function clCoLease(html) {
  const pc = function (y) { return (y / 125 * 100).toFixed(2) + "%"; };
  let ticks = "";
  [0, 25, 50, 75, 100, 125].forEach(function (y) { ticks += '<span style="left:' + pc(y) + '">' + y + (y === 125 ? "+" : "") + "</span>"; });
  const f = clCoFig("lease-gauge", "Lease length", "Where the years left start to matter", "Years left on the lease.",
    '<div class="clco-gauge" role="img" aria-label="Lease length scale: under about 80 years left, extending costs noticeably more. Many lenders want about 70 to 85 years left at the end of the mortgage, so with a 25-year mortgage about 95 to 110 years left when you buy.">' +
    '<div class="clco-gt"><span class="clco-gz1" style="width:' + pc(80) + '"><em><span>Extending costs noticeably more</span></em></span><span class="clco-gz2" style="left:' + pc(80) + ";width:" + pc(45) + '"></span>' +
    '<span class="clco-gm" style="left:' + pc(80) + '"><b>80</b></span></div>' +
    '<div class="clco-gt clco-gt2"><span class="clco-gl1" style="left:' + pc(70) + ";width:" + pc(15) + '"></span><span class="clco-gl2" style="left:' + pc(95) + ";width:" + pc(15) + '"></span></div>' +
    '<div class="clco-rtaxis">' + ticks + "</div></div>" +
    clCoLegend([["#B8C2CC", "Under about 80 years left: a lease extension costs noticeably more", "clco-hatchg"], ["#A9C4DD", "70 to 85 years: what many lenders want left when the mortgage ends"], ["#2F6FA0", "95 to 110 years: the same rule today, with a 25-year mortgage"]]),
    "Under about 80 years left, extending the lease costs noticeably more. Many lenders want about 70 to 85 years left at the end of the mortgage, which on a 25-year mortgage means about 95 to 110 years left when you buy.");
  return clCoInsBefore(html, '<h2 id="l3">', f);
}

function clCoFallsThrough(html) {
  const box = function (t, s, cls) { return '<div class="clco-fb' + (cls ? " " + cls : "") + '"><b>' + t + "</b>" + (s ? "<span>" + s + "</span>" : "") + "</div>"; };
  const f = clCoFig("falls-flow", "At a glance", "What happens depends on the auction type, and on who caused it", "",
    '<div class="clco-flow"><div class="clco-fcol"><div class="clco-fh">Traditional auction<span>Both sides bound when bidding ends</span></div>' +
    box("If the rest of the deposit is late", "It is due by 12 noon the next working day. If it isn\u2019t paid, the seller can end the contract and the buyer loses the holding deposit and the fees paid.", "clco-fbad") +
    box("If the buyer doesn\u2019t complete", "The seller serves a notice to complete, usually 10 working days.") +
    box("Then the seller can", "End the contract and keep the 10% deposit, sell again, and claim any loss on the resale.", "clco-fbad") +
    box("If the seller doesn\u2019t complete", "The buyer can serve notice, get the deposit back and claim their losses.", "clco-fok") +
    '</div><div class="clco-fcol"><div class="clco-fh">Conditional auction<span>Reserved, not bound until exchange within 28 days</span></div>' +
    box("If the buyer pulls out or misses the 28 days", "They lose the reservation fee and the admin fee. The seller is free to sell again.", "clco-fbad") +
    box("If the seller pulls out", "The buyer gets the reservation fee and the admin fee back in full.", "clco-fok") +
    box("Once contracts are exchanged", "The same rules as a traditional sale.") +
    '</div></div><div class="clco-fnext"><b>Then for the property</b><span>1. The underbidders</span><span>2. The next auction, with one free re-entry</span><span>3. Our estate agency, with nothing to pay up front</span></div>', "");
  return clCoInsBefore(html, '<h2 id="f1">', f);
}

function clCoMistakes(html) {
  const k = html.indexOf('<h2 id="m1">');
  if (k < 0) return html;
  const o = html.indexOf("<ol>", k);
  if (o < 0 || o - k > 200) return html;
  return html.slice(0, o) + '<ol class="clco-cards" data-clco="mistakes">' + html.slice(o + 4);
}

function clCoReservation(html) {
  const steps = [["Day 0", "Bidding ends", "The property is reserved. The 3.6% reservation fee (minimum \u00a36,000) and the \u00a3235 admin fee are taken from your registered card."],
    ["Day 0", "Agreement sent", "We send the reservation agreement to both solicitors as soon as the lot ends."],
    ["By day 28", "Exchange", "Contracts exchanged and the deposit, usually 10%, paid through your solicitor. From here both sides are bound."],
    ["After exchange", "Completion", "Usually a few weeks later, on the date fixed at exchange."]];
  const tl = clCoFig("resv-days", "Timeline", "From the end of bidding to the keys", "",
    '<div class="clco-days" role="list">' + steps.map(function (s, i) { return '<div class="clco-day' + (i === 2 ? " clco-dk" : "") + '" role="listitem" style="--i:' + i + '"><i></i><em>' + s[0] + "</em><b>" + s[1] + "</b><span>" + s[2] + "</span></div>"; }).join("") + "</div>", "");
  const bids = [100000, 150000, 200000, 250000, 300000];
  const rows = bids.map(function (b) { const fee = Math.max(6000, 0.036 * b), min = fee === 6000; return { l: "Winning bid " + clCoGbp(b), v: fee + 235, t: clCoGbp(fee + 235), c: min ? "#C47A2A" : "#2F6FA0", sub: min ? "minimum \u00a36,000 + \u00a3235" : "3.6% = " + clCoGbp(fee) + " + \u00a3235" }; });
  const fees = clCoFig("resv-fee", "What you pay when you win", "The reservation fee at five winning bids", "Including VAT. Neither fee comes off the price.",
    clCoLegend([["#C47A2A", "\u00a36,000 minimum applies"], ["#2F6FA0", "3.6% applies"]]) + clCoBars(rows, "Reservation fee plus admin fee: " + rows.map(function (r) { return r.l + " " + r.t; }).join(", ") + ".", 11035) +
    '<div class="clco-call">The 3.6% fee passes the \u00a36,000 minimum on winning bids above about \u00a3166,700.</div>',
    "A \u00a3150,000 bid: 3.6% is \u00a35,400, so the \u00a36,000 minimum applies, plus \u00a3235: \u00a36,235. A \u00a3250,000 bid: \u00a39,000 plus \u00a3235: \u00a39,235.");
  let out = clCoInsBefore(html, '<h2 id="r1">', tl);
  out = clCoInsAfterNext(out, "<h3>What you pay when you win</h3>", "</p>", fees);
  return out;
}

function clCoCommercial(html) {
  const prices = [150000, 250000, 400000, 750000];
  const rows = prices.map(function (p) { const f = Math.max(6000, 0.024 * p), min = 0.024 * p < 6000; return { l: "Sale at " + clCoGbp(p), v: f, us: 1, c: min ? "#C47A2A" : "#2F6FA0", sub: min ? "the \u00a36,000 minimum" : (0.024 * p === 6000 ? "2.4%, the same as the minimum" : "2.4%") }; });
  const card = '<section class="clco-cband" data-clco="com-fee"><div class="px-band"><div class="clco clco-anim clco-cfee">' +
    '<div class="clco-cl"><div class="clco-k">Our commercial fee</div><div class="clco-big"><b class="clco-cnt" data-n="2.4" data-d="1" data-s="%">2.4%</b><span>including VAT</span></div>' +
    '<div class="clco-cfacts"><span><b>Minimum \u00a36,000</b>paid on completion</span><span><b>26 weeks</b>sole agency, then four weeks\u2019 notice</span><span><b>Nothing up front</b>on the open market</span></div></div>' +
    '<div class="clco-cr"><div class="clco-h" role="heading" aria-level="3">What the fee comes to</div>' +
    clCoLegend([["#C47A2A", "Minimum fee applies"], ["#2F6FA0", "2.4% applies"]]) + clCoBars(rows, "Commercial fee: " + rows.map(function (r) { return r.l + " " + clCoGbp(r.v); }).join(", ") + ".", 18000) +
    '<div class="clco-note">The \u00a36,000 minimum applies to sales up to \u00a3250,000. On a \u00a3400,000 sale the fee is \u00a39,600, and on \u00a3750,000 it is \u00a318,000. Every figure is on our <a href="/fees">fees page</a>.</div></div></div></div></section>';
  return clCoInsBefore(html, '<section class="gf-band"', card);
}

function clCoLandlords(html) {
  let out = html;
  // tenant in place vs vacant: the same words as two cards
  out = out.replace(/(<h2 id="l1">[\s\S]*?)<table class="bj-tb"><thead><tr><th><\/th><th>Tenant in place<\/th><th>Vacant<\/th><\/tr><\/thead><tbody>([\s\S]*?)<\/tbody><\/table>/, function (all, pre, rows) {
    const r = [];
    rows.replace(/<tr><td><b>([^<]+)<\/b><\/td><td>([\s\S]*?)<\/td><td>([\s\S]*?)<\/td><\/tr>/g, function (x, a, b, c) { r.push([a, b, c]); return x; });
    if (r.length < 3) return all;
    const card = function (t, idx, ic) { return '<div class="clco-vc"><div class="clco-vh"><svg viewBox="0 0 24 24" aria-hidden="true">' + ic + "</svg><b>" + t + '</b></div><dl>' + r.map(function (x) { return "<dt>" + x[0] + "</dt><dd>" + x[idx] + "</dd>"; }).join("") + "</dl></div>"; };
    return pre + '<div class="clco clco-vs" data-clco="ll-vs">' + card("Tenant in place", 1, '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><circle cx="12" cy="13" r="2"/><path d="M9 20c0-2 1.3-3.5 3-3.5s3 1.5 3 3.5"/>') +
      '<span class="clco-vsor">or</span>' + card("Vacant", 2, '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>') + "</div>";
  });
  // CGT: 60 days from completion
  const cgt = '<div class="clco clco-anim clco-sixty" data-clco="ll-cgt"><div class="clco-k">Capital Gains Tax</div><div class="clco-60" role="img" aria-label="Report and pay Capital Gains Tax within 60 days of completion.">' +
    '<span class="clco-60a"><b>Completion</b>Day 0</span><span class="clco-60t"><span class="clco-seg clco-bound" style="left:0;width:100%"></span></span><span class="clco-60b"><b>Report and pay</b>within 60 days</span></div></div>';
  out = clCoInsAfterNext(out, '<h2 id="l5">', "</p>", cgt);
  out = clCoInsAfterNext(out, '<h2 id="l6">', "</p>", clCoYieldFig());
  return out;
}

// Gross rental yield for every postcode on our house price pages (/house-prices/<town>, "Updated: December 2026"; asking
// prices and rents gathered by PropertyData), copied on 23 Dec 2026. Only postcodes with a figure. Town, page, then
// "postcode|area|yield" entries. Refresh from those pages when they change.
const CL_CO_YIELDS = [
  ["Birmingham", "birmingham", "B1|City centre and Jewellery Quarter|6.9;B3|City centre|6.9;B5|Digbeth and Highgate|6.0;B8|Saltley and Washwood Heath|3.9;B9|Bordesley Green|6.0;B11|Sparkhill and Tyseley|6.4;B12|Balsall Heath|6.3;B13|Moseley|4.5;B14|Kings Heath|4.7;B15|Edgbaston|5.7;B16|Edgbaston and Ladywood|6.1;B17|Harborne|4.1;B18|Hockley and Winson Green|7.3;B19|Lozells|5.2;B20|Handsworth Wood|3.8;B21|Handsworth|6.7;B23|Erdington|5.6;B24|Erdington and Tyburn|4.2;B25|Yardley|5.2;B26|Sheldon|5.2;B27|Acocks Green|5.0;B28|Hall Green|4.9;B29|Selly Oak|3.0;B30|Bournville and Stirchley|4.2;B31|Northfield and Longbridge|5.2;B32|Quinton and Bartley Green|5.7;B33|Stechford and Kitts Green|6.1;B36|Castle Bromwich|4.5;B37|Chelmsley Wood and Marston Green|6.1;B38|Kings Norton|5.3;B42|Perry Barr|6.1;B43|Great Barr|5.1;B44|Kingstanding|6.1"],
  ["Coventry", "coventry", "CV1|Coventry city centre|7.1;CV2|Wyken and Walsgrave|5.9;CV3|Cheylesmore and Binley|4.9;CV4|Tile Hill and Canley|6.0;CV5|Earlsdon and Allesley|4.4;CV6|Foleshill and Radford|5.7"],
  ["Stoke-on-Trent", "stoke-on-trent", "ST1|Hanley|6.3;ST2|Bucknall and Abbey Hulton|5.8;ST3|Longton|4.8;ST4|Stoke and Trent Vale|5.0;ST6|Burslem and Tunstall|6.0"],
  ["Walsall", "walsall", "WS1|Walsall town|4.6;WS2|Walsall west|6.1;WS3|Bloxwich and Pelsall|4.7;WS4|Rushall|4.4;WS5|Walsall south|3.9"],
  ["Wolverhampton", "wolverhampton", "WV1|Wolverhampton city centre|5.9;WV2|Blakenhall|5.5;WV3|Compton and Finchfield|3.9;WV4|Penn|4.2;WV6|Tettenhall|3.8;WV10|Bushbury and Fallings Park|5.7;WV11|Wednesfield|4.9"],
  ["Dudley", "dudley", "DY1|Dudley|4.5;DY2|Netherton|5.0;DY3|Sedgley and Gornal|4.4"],
  ["Solihull", "solihull", "B90|Shirley|4.7;B91|Solihull town|3.5;B92|Olton|4.3;B93|Knowle and Dorridge|3.9"],
  ["Stafford", "stafford", "ST16|Stafford north|4.0;ST17|Stafford south|4.6"]
];
// Strip chart: one row per town, a dot per postcode on a 0% to 8% axis, the highest named.
function clCoYieldFig() {
  const X = 8, pc = function (v) { return (v / X * 100).toFixed(2) + "%"; };
  let ticks = "", rows = "";
  for (let v = 0; v <= X; v += 2) ticks += '<span style="left:' + pc(v) + '">' + v + "%</span>";
  const say = [];
  let all = "", n = 0;
  CL_CO_YIELDS.forEach(function (t, i) {
    const pts = t[2].split(";").map(function (s) { const a = s.split("|"); return { pc: a[0], area: a[1], y: +a[2] }; });
    n += pts.length;
    const ys = pts.map(function (p) { return p.y; }), lo = Math.min.apply(null, ys), hi = Math.max.apply(null, ys);
    const top = pts.filter(function (p) { return p.y === hi; })[0], low = pts.filter(function (p) { return p.y === lo; })[0];
    const s = t[0] + " " + lo.toFixed(1) + "% (" + low.pc + ") to " + hi.toFixed(1) + "% (" + top.pc + ", " + top.area + ")";
    say.push(s);
    const dots = pts.slice().sort(function (a, b) { return a.y - b.y; }).map(function (p) {
      return '<span class="clco-yd' + (p === top ? " clco-ytop" : "") + '" style="left:' + pc(p.y) + '" data-tip="' + clCoEsc(p.pc + " " + p.area + ": " + p.y.toFixed(1) + "%") + '"></span>';
    }).join("");
    // the town name and link sit outside the picture; only the dot track is role=img, with its own summary
    rows += '<div class="clco-yrow" style="--i:' + i + '"><div class="clco-yl"><a href="/house-prices/' + t[1] + '">' + t[0] + "</a><span>" + pts.length + " postcodes</span></div>" +
      '<div class="clco-ytk" role="img" data-tipbox aria-label="' + clCoEsc(t[0] + ", " + pts.length + " postcodes: from " + lo.toFixed(1) + "% in " + low.pc + " " + low.area + " to " + hi.toFixed(1) + "% in " + top.pc + " " + top.area) + '"><span class="clco-yr" style="left:' + pc(lo) + ";width:" + pc(hi - lo) + '"></span>' + dots + "</div>" +
      '<div class="clco-yv"><b>' + hi.toFixed(1) + "%</b><span>" + top.pc + "</span></div></div>";
    // every postcode in real text, in a list that opens
    all += '<div class="clco-yt"><b><a href="/house-prices/' + t[1] + '">' + t[0] + "</a></b><ul>" + pts.map(function (p) { return "<li><span>" + p.pc + " " + p.area + "</span><em>" + p.y.toFixed(1) + "%</em></li>"; }).join("") + "</ul></div>";
  });
  const chart = '<div class="clco-ystrip">' +
    '<div class="clco-yrow clco-yax" aria-hidden="true"><div></div><div class="clco-rtaxis">' + ticks + "</div><div></div></div>" + rows + "</div>" +
    '<details class="clco-yall"><summary>All ' + n + " postcodes, town by town</summary>" + '<div class="clco-ylist">' + all + "</div></details>";
  return clCoFig("ll-yield", "For investors", "Gross rental yields, postcode by postcode", "Each dot is one postcode: hover or tap for its figure. A year\u2019s rent as a share of the price, before costs. Tap a town for its prices and rents.",
    clCoLegend([["#2F6FA0", "The highest in each town", "clco-swdot"], ["#77A2C8", "Other postcodes", "clco-swdot"], ["#D6E3EF", "From the lowest to the highest"]]) + chart,
    "Gross yields by postcode from our house price pages, December 2026 (asking prices and rents from online property listings), " + n + " postcodes in all: " + say.join("; ") +
    ". Yields vary street by street, so test a property with our <a href=\"/calculators/rental-yield-calculator\">rental yield calculator</a>.");
}

function clCoDevelopers(html) {
  const f = clCoFig("dev-fall", "How a developer works backwards", "From the sales value to the land value", "Example figures for a site with room for four homes, to show the method. Every site is different.",
    clCoFall([
      { l: "What the four finished homes would sell for", v: 1200000, k: "total" }, { l: "Build cost", v: 600000, k: "minus" }, { l: "Fees and finance", v: 120000, k: "minus" },
      { l: "What the council asks for", v: 60000, k: "minus" }, { l: "The developer\u2019s profit", v: 240000, k: "minus" }, { l: "What is left to pay for the land", v: 180000, k: "result" }
    ], "Waterfall example: sales value 1,200,000 pounds, less build cost 600,000, fees and finance 120,000, council contributions 60,000 and profit 240,000, leaves 180,000 pounds for the land.", 1200000),
    "In this example, four homes that would sell for \u00a31,200,000 in all, less \u00a3600,000 to build, \u00a3120,000 of fees and finance, \u00a360,000 for the council and \u00a3240,000 of profit, leave \u00a3180,000 for the land. A change in any one of them moves the land value, which is why we start from sold prices near your site.");
  return clCoInsBefore(html, '<h2 id="d5">', f);
}

// ---------- shared CSS (S = the specificity prefix) and the small script ----------
const CL_CO_CSS = `
S.clco{display:block;margin:30px 0 32px;padding:22px 24px 20px;background:#F6F8FA;border:1px solid #DDE2E7;border-radius:0;color:#1E2328;font-size:15px;line-height:1.5;text-align:left;box-shadow:none;max-width:100%;overflow:hidden}
S.clco *{box-sizing:border-box}
S.clco .clco-k{display:block;margin:0 0 4px;padding:0;font-size:12px;line-height:1.3;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#56606A;background:none;border:0}
S.clco .clco-h{display:block;margin:0 0 6px;padding:0;font-family:Fraunces,Georgia,"Times New Roman",serif!important;font-size:24px;line-height:1.2;font-weight:400;letter-spacing:-.01em;color:#1E2328;text-transform:none;border:0;background:none}
S.clco .clco-h b{font-family:inherit!important;font-weight:400}
S.clco .clco-sub{display:block;margin:0 0 16px;font-size:14.5px;line-height:1.5;color:#56606A}
S.clco .clco-sub2{display:block;margin:18px 0 10px;font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#56606A}
S.clco .clco-note{display:block;margin:16px 0 0;padding:10px 0 0;border-top:1px solid #DDE2E7;font-size:13.5px;line-height:1.5;color:#56606A}
S.clco .clco-note a,S.clco .clco-call a{color:#1E2328;text-decoration:underline}
S.clco .clco-call{display:block;margin:14px 0 0;padding:10px 14px;background:#fff;border-left:3px solid #C47A2A;font-size:14.5px;line-height:1.5;color:#1E2328}
S.clco .clco-leg{display:flex;flex-wrap:wrap;gap:6px 16px;margin:0 0 14px;font-size:13px;line-height:1.4;color:#56606A}
S.clco .clco-leg span{display:inline-flex;align-items:center;gap:7px}
S.clco .clco-sw{display:inline-block;flex:none;width:12px;height:12px;border-radius:0}
S.clco .clco-sw.clco-hatch{background:repeating-linear-gradient(135deg,#A9C4DD 0 3px,#EEF1F4 3px 6px)!important}
S.clco .clco-sw.clco-swd{width:10px;height:10px;transform:rotate(45deg);margin:0 1px}
S.clco .clco-sw.clco-swc{width:11px;height:11px;border-radius:50%;border:2px solid #1E2328}
S.clco .clco-bars{display:block;margin:0}
S.clco .clco-row{display:block;margin:0 0 13px}
S.clco .clco-lab{display:block;margin:0 0 4px;font-size:14px;line-height:1.35;font-weight:500;color:#1E2328}
S.clco .clco-lab span{font-weight:400;color:#56606A}
S.clco .clco-us .clco-lab{font-weight:700}
S.clco .clco-save{display:inline-block;margin:0 0 0 4px;padding:1px 8px;background:#DDF0EB;color:#1E2328;font-size:12.5px;font-style:normal;font-weight:700;line-height:1.5;white-space:nowrap}
S.clco .clco-trk{display:flex;align-items:center;gap:8px;min-height:22px}
S.clco .clco-bar{display:block;flex:none;height:20px;width:calc((100% - 104px) * var(--f));border-radius:0 4px 4px 0;transform-origin:0 50%}
S.clco .clco-fall .clco-bar{margin-left:calc((100% - 104px) * var(--x));min-width:3px}
S.clco .clco-wide .clco-bar{width:calc((100% - 136px) * var(--f))}
S.clco .clco-fall .clco-result .clco-lab,S.clco .clco-fall .clco-total .clco-lab{font-weight:700}
S.clco .clco-bar.clco-rng{background:linear-gradient(90deg,var(--c) 0 var(--a),transparent var(--a) 100%),repeating-linear-gradient(135deg,#B8C2CC 0 3px,#E4E7EA 3px 6px)!important}
S.clco .clco-val{flex:none;font-size:15px;line-height:1.2;font-weight:700;color:#1E2328;font-variant-numeric:tabular-nums;white-space:nowrap}
S.clco .clco-grp .clco-gh{display:block;margin:14px 0 6px;font-size:14px;font-weight:700;color:#1E2328}
S.clco .clco-grp .clco-gh:first-child{margin-top:0}
S.clco .clco-grp .clco-gset+.clco-gset{margin-top:14px}
S.clco .clco-grow2{display:grid;grid-template-columns:190px 1fr;align-items:center;gap:10px;margin:0 0 5px}
S.clco .clco-gl{font-size:13.5px;color:#56606A;line-height:1.3}
S.clco .clco-grp .clco-bar{height:16px}
S.clco .clco-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:6px 0 0}
S.clco .clco-tiles.clco-t3{grid-template-columns:repeat(3,1fr)}
S.clco .clco-tile{display:flex;flex-direction:column;gap:3px;padding:14px 16px 15px;background:#fff;border:1px solid #DDE2E7;border-top:3px solid #2F6FA0;min-width:0}
S.clco .clco-tile>b{display:block;font-family:Fraunces,Georgia,serif!important;font-size:32px;line-height:1.05;font-weight:400;color:#1E2328;font-variant-numeric:tabular-nums;white-space:nowrap}
S.clco .clco-tl{display:block;font-size:14px;font-weight:700;color:#1E2328;line-height:1.3}
S.clco .clco-ts{display:block;font-size:13px;color:#56606A;line-height:1.45}
S.clco .clco-two{display:grid;grid-template-columns:1fr 1fr;gap:10px 28px}
S.clco .clco-two .clco-sub2{margin-top:2px}
S.clco .clco-routes{position:relative;margin:4px 0 0;padding:0}
S.clco .clco-rtaxis{position:relative;height:20px;margin:0 8px 8px;font-size:12px;color:#56606A;border-bottom:1px solid #D8DDE2}
S.clco .clco-rtaxis span{position:absolute;top:0;transform:translateX(-50%);white-space:nowrap;font-variant-numeric:tabular-nums}
S.clco .clco-rtaxis span:first-child{transform:none}
S.clco .clco-rtaxis i{font-style:normal}
S.clco .clco-rtaxis span:last-child{transform:translateX(-100%)}
S.clco .clco-rt{display:block;margin:0 0 18px}
S.clco .clco-rth{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;margin:0 0 6px}
S.clco .clco-rth b{font-size:15px;color:#1E2328}
S.clco .clco-rth span{font-size:13px;color:#56606A}
S.clco .clco-rtt{position:relative;height:24px;margin:0 8px 18px;background:repeating-linear-gradient(90deg,#E4E7EA 0 1px,transparent 1px 20%)}
S.clco .clco-seg{position:absolute;top:3px;height:18px;transform-origin:0 50%}
S.clco .clco-free{background:#D6E3EF}
S.clco .clco-bound{background:#2F6FA0;border-radius:0 4px 4px 0}
S.clco .clco-range{background:repeating-linear-gradient(135deg,#A9C4DD 0 4px,#EEF1F4 4px 8px);border-radius:0 4px 4px 0}
S.clco .clco-mk{position:absolute;top:50%;z-index:2}
S.clco .clco-mk.clco-ex{width:12px;height:12px;margin:-6px 0 0 -6px;background:#1E2328;transform:rotate(45deg);box-shadow:0 0 0 2px #fff}
S.clco .clco-mk.clco-done{width:13px;height:13px;margin:-6.5px 0 0 -6.5px;border-radius:50%;background:#fff;border:2.5px solid #1E2328}
S.clco .clco-rtx{display:block;max-width:none;margin:0 8px;padding:0;font-size:13.5px;line-height:1.5;color:#56606A}
S.clco .clco-pay{position:absolute;top:100%;width:10px;height:10px;margin:3px 0 0 -5px;border-radius:50%;background:#C47A2A;box-shadow:0 0 0 2px #fff;z-index:2}
S.clco .clco-sw.clco-swpay{width:10px;height:10px;border-radius:50%;box-shadow:0 0 0 2px #fff;margin:0 1px}
S.clco .clco-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0 4px}
S.clco .clco-step,S.clco-faq .clco-step{display:flex;flex-direction:column;gap:2px;padding:10px 12px;background:#F6F8FA;border-top:3px solid #2F6FA0;font-size:13px;line-height:1.4;color:#56606A}
S.clco-faq .clco-steps{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:4px 0 14px}
S.clco-faq .clco-step i{font-style:normal;font-size:12px;font-weight:700;color:#56606A}
S.clco-faq .clco-step b{font-size:14.5px;color:#1E2328}
S.clco-faq .clco-faqbar{display:block;margin:8px 0 6px;padding:0}
S.clco-faq .clco-fchips{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}
S.clco-faq .clco-fchips a{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border:1px solid #C9D1D9;background:#fff;color:#1E2328;font-size:14px;line-height:1.3;font-weight:600;text-decoration:none;border-radius:0}
S.clco-faq .clco-fchips a span{font-weight:400;color:#56606A;font-variant-numeric:tabular-nums}
S.clco-faq .clco-fchips a[aria-current="true"]{background:#1E2328;border-color:#1E2328;color:#fff}
S.clco-faq .clco-fchips a[aria-current="true"] span{color:#D8DDE2}
S .clco-ftools{display:flex;flex-wrap:wrap;align-items:flex-end;gap:10px}
S .clco-fsearch{display:flex;flex-direction:column;gap:4px;flex:1 1 260px;margin:0;font-size:13px;font-weight:700;color:#56606A;letter-spacing:.02em}
S .clco-fsearch input{display:block;width:100%;height:44px;margin:0;padding:0 12px;border:1px solid #C9D1D9;border-radius:0;background:#fff;font-size:16px;font-weight:400;color:#1E2328;box-shadow:none}
S .clco-fall-btn{flex:none;height:44px;padding:0 16px;border:1px solid #2F4558;background:#fff;color:#2F4558;font-size:14px;font-weight:700;border-radius:0;cursor:pointer}
S .clco-none{display:block;margin:12px 0 0;padding:12px 14px;background:#F6F8FA;border:1px solid #DDE2E7;font-size:15px;color:#1E2328}
S .clco-none a{color:#1E2328}
S [hidden].clco-none,S [hidden].clco-ftools,S [hidden].clco-gtools,S .clco-faq [hidden],S .clco-gloss [hidden]{display:none!important}
S.clco-faq details.bj-q{display:block;margin:0;padding:0;border-top:1px solid #D8DDE2;background:none}
S.clco-faq .clco-fsec>h2+details.bj-q{border-top:0}
S.clco-faq details.bj-q>summary{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:15px 2px 15px 0;cursor:pointer;list-style:none}
S.clco-faq details.bj-q>summary::-webkit-details-marker{display:none}
S.clco-faq details.bj-q>summary::after{content:"";flex:none;width:10px;height:10px;margin:6px 6px 0 0;border-right:2px solid #2F4558;border-bottom:2px solid #2F4558;transform:rotate(45deg);transition:transform .2s}
S.clco-faq details.bj-q[open]>summary::after{transform:rotate(-135deg);margin-top:10px}
S.clco-faq details.bj-q>summary h3{margin:0;padding:0;font-size:17.5px;line-height:1.4;font-weight:700;color:#1E2328}
S.clco-faq details.bj-q>summary:hover h3{text-decoration:underline;text-underline-offset:3px}
S.clco-faq details.bj-q>summary:focus-visible{outline:2px solid #2F6FA0;outline-offset:2px}
S.clco-faq .clco-qa{display:block;padding:0 28px 14px 0}
S.clco-faq .clco-qa>p{margin:0 0 10px}
S.clco-faq .clco-fsec{display:block;margin:0 0 8px}
S.clco-faq .clco-fsec>h2{scroll-margin-top:96px}
S.clco-faq details.bj-q{scroll-margin-top:96px}
S.clco-gloss .bj-gl,S.clco-gloss dl.bj-gl{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:8px 0 26px;padding:0}
S.clco-gloss .bj-gl>div{display:block;margin:0;padding:14px 16px 15px;background:#fff;border:1px solid #DDE2E7;border-top:3px solid #D8DDE2;scroll-margin-top:110px;transition:border-color .3s,background-color .3s}
S.clco-gloss .bj-gl>div:target{border-color:#2F6FA0;border-top-color:#2F6FA0;background:#F3F7FB}
S.clco-gloss .bj-gl dt{display:block;margin:0 0 4px;padding:0;font-family:Fraunces,Georgia,serif!important;font-size:19px;line-height:1.25;font-weight:400;color:#1E2328}
S.clco-gloss .bj-gl dd{display:block;margin:0;padding:0;font-size:15px;line-height:1.55;color:#3B444C}
S.clco-gloss>h2{scroll-margin-top:96px}
S .clco-gbar{display:block;margin:10px 0 18px}
S .clco-gbar nav.clco-az{display:grid;grid-template-columns:repeat(13,minmax(0,1fr));gap:4px;margin:0 0 12px;padding:0;border:0;background:none}
S .clco-gbar nav.clco-az>a,S .clco-gbar nav.clco-az>span{display:flex;align-items:center;justify-content:center;width:auto;min-width:0;height:36px;margin:0;padding:0;border:1px solid #C9D1D9;background:#fff;color:#1E2328;font-size:15px;font-weight:700;text-decoration:none;border-radius:0}
S .clco-gbar nav.clco-az>a:hover{background:#1E2328;color:#fff;border-color:#1E2328}
S .clco-gbar nav.clco-az>span{color:#B8C2CC;border-color:#E4E7EA;background:#F6F8FA}
S .clco-gcount{display:block;margin:6px 0 0;font-size:13px;color:#56606A}
S.clco .clco-journey{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:0 14px;margin:4px 0 0;padding:0;list-style:none;counter-reset:none}
S.clco .clco-journey>li{position:relative;display:block;margin:0;padding:0;list-style:none;background:none;border:0;min-width:0}
S.clco .clco-journey>li::marker{content:""}
S.clco .clco-journey>li::before{content:"";position:absolute;left:0;right:-14px;top:15px;width:auto;height:2px;margin:0;padding:0;border:0;border-radius:0;transform:none;background:#A9C4DD;z-index:0}
S.clco .clco-journey>li:last-child::before{right:auto;width:30px}
S.clco .clco-journey a{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:6px;color:#1E2328;text-decoration:none;font-size:13.5px;line-height:1.3;overflow-wrap:break-word}
S.clco .clco-journey i{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;width:32px;height:32px;background:#2F6FA0;color:#fff;font-style:normal;font-weight:700;font-size:14px;box-shadow:0 0 0 3px #F6F8FA}
S.clco .clco-journey b{font-weight:700}
S.clco .clco-journey a:hover b{text-decoration:underline}
S.clco .clco-pmap{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:4px 0 0}
S.clco .clco-pg{display:flex;flex-direction:column;gap:6px;padding:14px 14px 12px;background:#fff;border:1px solid #DDE2E7;border-top:3px solid #2F6FA0;min-width:0}
S.clco .clco-pgh{display:flex;align-items:center;justify-content:space-between}
S.clco .clco-pgh svg{width:28px;height:28px;fill:none;stroke:#2F6FA0;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
S.clco .clco-pgh span{font-size:12px;font-weight:700;color:#56606A;letter-spacing:.04em}
S.clco .clco-pg>b{font-size:15px;line-height:1.3;color:#1E2328;margin:2px 0 2px}
S.clco .clco-pg a{display:flex;gap:8px;align-items:baseline;padding:6px 0 0;border-top:1px solid #EEF1F4;color:#1E2328;font-size:13.5px;line-height:1.35;text-decoration:none}
S.clco .clco-pg a i{flex:none;font-style:normal;font-size:12px;font-weight:700;color:#56606A;min-width:16px}
S.clco .clco-pg a:hover{text-decoration:underline}
S .bj-pl>li[id^="promise-"]{scroll-margin-top:100px}
S .bj-pl>li[id^="promise-"]:target{background:#F3F7FB;outline:2px solid #2F6FA0;outline-offset:4px}
S.clco .clco-line{position:relative;display:grid;grid-template-columns:44px 1fr;gap:0;margin:4px 0 0}
S.clco .clco-ly{position:relative;height:220px}
S.clco .clco-ly span{position:absolute;right:8px;transform:translateY(50%);font-size:12px;color:#56606A;font-variant-numeric:tabular-nums}
S.clco .clco-lp{position:relative;height:220px;margin-right:64px}
S.clco .clco-clip{position:absolute;inset:0}
S.clco .clco-lp svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
S.clco .clco-dot{position:absolute;width:10px;height:10px;margin:0 0 -5px -5px;border-radius:50%;box-shadow:0 0 0 2px #fff;z-index:2}
S.clco .clco-end{position:absolute;left:100%;margin:0 0 -9px 10px;font-size:13px;font-weight:700;color:#1E2328;white-space:nowrap;font-variant-numeric:tabular-nums}
S.clco .clco-ref{position:absolute;top:4px;margin-left:6px;font-size:12px;line-height:1.3;color:#56606A;background:#F6F8FA;padding:0 4px;white-space:nowrap;z-index:1}
S.clco .clco-lx{position:relative;grid-column:2;height:20px;margin:6px 64px 0 0;font-size:12px;color:#56606A}
S.clco .clco-lx span{position:absolute;transform:translateX(-50%);white-space:nowrap}
S.clco .clco-lx span:first-child{transform:none}
S.clco .clco-nl{display:block;margin:8px 0 0}
S.clco .clco-nlt{position:relative;height:156px;margin:0 8px}
S.clco .clco-below{position:absolute;left:0;top:81px;height:22px;background:repeating-linear-gradient(135deg,#B8C2CC 0 3px,#EEF1F4 3px 7px)}
S.clco .clco-below em{position:absolute;left:6px;top:2px;font-style:normal;font-size:12.5px;font-weight:700;color:#1E2328;white-space:nowrap;background:#F6F8FA;padding:0 4px}
S.clco .clco-run{position:absolute;top:81px;height:22px;background:#1E9C86;border-radius:0 4px 4px 0;transform-origin:0 50%}
S.clco .clco-nlb{position:relative;margin:10px 8px 0;padding:16px 0 0}
S.clco .clco-n10{position:absolute;top:0;height:10px;background:#D6E3EF;border-left:2px solid #2F6FA0;border-right:2px solid #2F6FA0}
S.clco .clco-nlb em{display:block;max-width:75%;padding:0 0 0 10px;border-left:2px solid #2F6FA0;font-style:normal;font-size:13px;line-height:1.35;font-weight:700;color:#1E2328}
S.clco .clco-pin{position:absolute;display:flex;flex-direction:column;align-items:flex-start;padding:0 0 0 8px;border-left:2px solid #1E2328;font-size:12.5px;line-height:1.3;color:#56606A;white-space:nowrap}
S.clco .clco-pin b{font-size:15px;color:#1E2328}
S.clco .clco-pin.clco-p1,S.clco .clco-pin.clco-p3{top:0;height:78px}
S.clco .clco-pin.clco-p1{border-left-color:#2F6FA0}
S.clco .clco-pin.clco-p3{transform:translateX(-100%);border-left:0;border-right:2px solid #1E9C86;padding:0 8px 4px 0;align-items:flex-end;justify-content:flex-end;text-align:right}
S.clco .clco-pin.clco-p2{top:106px;height:50px;justify-content:flex-end;transform:translateX(-100%);border-left:0;border-right:2px solid #C47A2A;padding:0 8px 0 0;align-items:flex-end;text-align:right}
S.clco .clco-nla{margin-top:6px}
S.clco .clco-cases{margin:14px 0 0}
S.clco .clco-cases>div{display:flex;flex-direction:column;gap:2px;padding:10px 12px;background:#fff;border:1px solid #DDE2E7;font-size:14px;color:#56606A}
S.clco .clco-cases b{color:#1E2328;font-size:14.5px}
S.clco .clco-cols{display:grid;grid-template-columns:repeat(9,1fr);gap:6px;align-items:end;height:190px;margin:18px 0 0;padding:0 2px;border-bottom:1px solid #D8DDE2;background:none}
S.clco .clco-colw{position:relative;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%}
S.clco .clco-col{display:block;width:100%;max-width:44px;height:calc((100% - 22px) * var(--f));border-radius:4px 4px 0 0;transform-origin:50% 100%}
S.clco .clco-cv{display:block;margin:0 0 4px;font-size:12px;font-weight:700;color:#1E2328;white-space:nowrap;font-variant-numeric:tabular-nums;min-height:16px}
S.clco .clco-cm{position:absolute;bottom:-22px;font-size:12px;color:#56606A}
S.clco .clco-cx{display:block;margin:26px 0 0;text-align:center;font-size:12.5px;color:#56606A}
S.clco .clco-lanes{display:grid;gap:10px;margin:2px 0 14px}
S.clco .clco-lane{display:grid;grid-template-columns:150px 1fr;background:#fff;border:1px solid #DDE2E7}
S.clco .clco-lw{display:flex;align-items:center;padding:12px 14px;background:#2F4558;color:#fff;font-weight:700;font-size:15px}
S.clco .clco-lb{display:grid;grid-template-columns:1fr 1fr auto;gap:4px 16px;align-items:start;padding:12px 14px;font-size:13.5px;line-height:1.45;color:#56606A}
S.clco .clco-lb b{grid-column:1/-1;font-size:15px;color:#1E2328}
S.clco .clco-lb em{font-style:normal;font-weight:700;color:#1E2328;white-space:nowrap;background:#EEF1F4;padding:2px 8px}
S.clco .clco-gauge{display:block;margin:24px 0 14px}
S.clco .clco-gt{position:relative;height:34px;margin:0 8px;background:#EEF1F4}
S.clco .clco-gt2{height:14px;margin-top:6px;background:none}
S.clco .clco-gz1{position:absolute;left:0;top:0;bottom:0;background:repeating-linear-gradient(135deg,#B8C2CC 0 3px,#EEF1F4 3px 7px);transform-origin:0 50%}
S.clco .clco-sw.clco-hatchg{background:repeating-linear-gradient(135deg,#B8C2CC 0 3px,#EEF1F4 3px 6px)!important}
S.clco .clco-gz1 em{position:absolute;left:8px;right:8px;top:50%;transform:translateY(-50%);font-style:normal;font-size:12.5px;line-height:1.25;font-weight:700;color:#1E2328}
S.clco .clco-gz1 em span{background:#EEF1F4;padding:1px 4px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
S.clco .clco-gz2{position:absolute;top:0;bottom:0;background:#D6E3EF}
S.clco .clco-gm{position:absolute;top:-6px;bottom:-6px;width:2px;margin-left:-1px;background:#1E2328}
S.clco .clco-gm b{position:absolute;top:-18px;left:6px;font-size:12px;color:#1E2328}
S.clco .clco-gl1,S.clco .clco-gl2{position:absolute;top:0;height:14px;border-radius:0 4px 4px 0;transform-origin:0 50%}
S.clco .clco-gl1{background:#A9C4DD}
S.clco .clco-gl2{background:#2F6FA0}
S.clco .clco-gauge .clco-rtaxis{margin-top:6px}
S.clco .clco-flow{display:grid;grid-template-columns:1fr 1fr;gap:14px}
S.clco .clco-fcol{display:flex;flex-direction:column;gap:0}
S.clco .clco-fh{display:flex;flex-direction:column;padding:10px 14px;background:#2F4558;color:#fff;font-weight:700;font-size:15.5px}
S.clco .clco-fh span{font-weight:400;font-size:13px;color:#D8DDE2}
S.clco .clco-fb{position:relative;display:flex;flex-direction:column;gap:2px;margin:18px 0 0;padding:10px 14px;background:#fff;border:1px solid #DDE2E7;border-left:3px solid #B8C2CC;font-size:13.5px;line-height:1.45;color:#56606A}
S.clco .clco-fb::before{content:"";position:absolute;left:22px;top:-19px;width:2px;height:18px;background:#B8C2CC}
S.clco .clco-fb b{font-size:14.5px;color:#1E2328}
S.clco .clco-fb.clco-fbad{border-left-color:#C47A2A}
S.clco .clco-fb.clco-fok{border-left-color:#1E9C86}
S.clco .clco-fnext{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin:16px 0 0;padding:12px 14px;background:#fff;border:1px solid #DDE2E7;font-size:14px;color:#1E2328}
S.clco .clco-fnext b{width:100%;font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#56606A}
S.clco .clco-fnext span{padding:4px 10px;background:#EEF1F4}
S.clco .clco-days{position:relative;display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:8px 0 0}
S.clco .clco-day{position:relative;display:flex;flex-direction:column;gap:3px;padding:24px 0 0;font-size:13.5px;line-height:1.45;color:#56606A}
S.clco .clco-day::before{content:"";position:absolute;left:0;right:-12px;top:7px;height:2px;background:#A9C4DD}
S.clco .clco-day:last-child::before{right:0;background:repeating-linear-gradient(90deg,#A9C4DD 0 6px,transparent 6px 10px)}
S.clco .clco-day i{position:absolute;left:0;top:1px;width:14px;height:14px;border-radius:50%;background:#fff;border:3px solid #2F6FA0;z-index:1}
S.clco .clco-day.clco-dk i{background:#1E2328;border-color:#1E2328;border-radius:0;transform:rotate(45deg);width:12px;height:12px;top:2px}
S.clco .clco-day em{font-style:normal;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#2F4558}
S.clco .clco-day b{font-size:15px;color:#1E2328}
S .clco-cband{display:block;margin:0;padding:0 0 56px;background:#fff}
S .clco-cband>.px-band{padding-top:0;padding-bottom:0}
S .clco-cband .clco.clco-cfee{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:28px;margin:0;padding:28px 30px}
S .clco-cband .clco-big{display:flex;align-items:baseline;gap:10px;margin:4px 0 14px}
S .clco-cband .clco-big b{font-family:Fraunces,Georgia,serif!important;font-size:68px;line-height:1;font-weight:400;color:#1E2328;font-variant-numeric:tabular-nums}
S .clco-cband .clco-big span{font-size:15px;color:#56606A}
S .clco-cband .clco-cfacts{display:grid;gap:8px}
S .clco-cband .clco-cfacts span{display:flex;flex-direction:column;padding:10px 14px;background:#fff;border-left:3px solid #2F6FA0;font-size:14px;color:#56606A}
S .clco-cband .clco-cfacts b{font-size:15.5px;color:#1E2328}
S .clco-cband .clco-h{margin-bottom:14px}
S .clco.clco-vs{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:stretch;padding:0;background:none;border:0;margin:18px 0 22px}
S .clco-vs .clco-vc{background:#fff;border:1px solid #DDE2E7;border-top:3px solid #2F6FA0;padding:14px 16px}
S .clco-vs .clco-vc+.clco-vsor+.clco-vc{border-top-color:#1E9C86}
S .clco-vs .clco-vh{display:flex;align-items:center;gap:10px;margin:0 0 8px}
S .clco-vs .clco-vh svg{width:30px;height:30px;fill:none;stroke:#2F4558;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
S .clco-vs .clco-vh b{font-family:Fraunces,Georgia,serif!important;font-size:21px;font-weight:400;color:#1E2328}
S .clco-vs dl{margin:0;padding:0}
S .clco-vs dt{margin:8px 0 0;padding:6px 0 0;border-top:1px solid #EEF1F4;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#56606A}
S .clco-vs dd{margin:2px 0 0;padding:0;font-size:15px;line-height:1.45;color:#1E2328}
S .clco-vs .clco-vsor{align-self:center;font-family:Fraunces,Georgia,serif!important;font-style:italic;font-size:18px;color:#56606A}
S .clco.clco-sixty{padding:14px 18px}
S .clco-60{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:12px;margin:4px 0 0}
S .clco-60 span.clco-60a,S .clco-60 span.clco-60b{display:flex;flex-direction:column;font-size:13px;color:#56606A;line-height:1.3}
S .clco-60 span.clco-60b{text-align:right}
S .clco-60 b{font-size:15px;color:#1E2328}
S .clco-60t{position:relative;display:block;height:18px;background:#EEF1F4}
S .clco-60t .clco-seg{top:0;height:18px}
S ol.clco-cards{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:16px 0 26px;padding:0;list-style:none;counter-reset:clcom}
S ol.clco-cards>li{position:relative;display:block;margin:0;padding:50px 18px 16px;background:#fff;border:1px solid #DDE2E7;border-top:3px solid #2F6FA0;font-size:15.5px;line-height:1.55;color:#3B444C;counter-increment:clcom;list-style:none}
S ol.clco-cards>li::before{content:counter(clcom,decimal-leading-zero);position:absolute;left:18px;top:12px;width:auto;height:auto;margin:0;padding:0;background:none;border:0;border-radius:0;transform:none;font-family:Fraunces,Georgia,serif!important;font-size:28px;line-height:1;font-weight:400;color:#1E2328}
S ol.clco-cards>li::marker{content:""}
S ol.clco-cards>li>b{display:block;margin:0 0 4px;font-size:16.5px;line-height:1.35;color:#1E2328}
S.clco .clco-cols{position:relative}
S.clco .clco-cref{position:absolute;left:0;right:0;bottom:calc((100% - 22px) * var(--f));height:0;border-top:1.5px dashed #56606A;z-index:2;pointer-events:none}
S.clco .clco-cref em{position:absolute;left:2px;bottom:3px;padding:0 3px;background:#F6F8FA;font-style:normal;font-size:12px;line-height:1.3;font-weight:700;color:#1E2328;white-space:nowrap}
S.clco .clco-leg2{margin:16px 0 0}
S.clco .clco-sw.clco-swref{width:18px;height:0;border-top:1.5px dashed #56606A;background:none!important}
S.clco .clco-sw.clco-swdot{width:10px;height:10px;border-radius:50%}
S.clco .clco-ystrip{display:block;margin:2px 0 0}
S.clco .clco-yrow{display:grid;grid-template-columns:150px minmax(0,1fr) 64px;align-items:center;gap:12px;padding:7px 0;border-top:1px solid #E4E7EA}
S.clco .clco-yrow.clco-yax{padding:0;border-top:0}
S.clco .clco-yax .clco-rtaxis{margin:0 8px 2px;border-bottom:0}
S.clco .clco-yl{display:flex;flex-direction:column;min-width:0;line-height:1.25}
S.clco .clco-yl a{font-size:14.5px;font-weight:700;color:#1E2328;text-decoration:none}
S.clco .clco-yl a:hover{text-decoration:underline}
S.clco .clco-yl span{font-size:12.5px;color:#56606A}
S.clco .clco-ytk{position:relative;height:24px;margin:0 8px;background:repeating-linear-gradient(90deg,#E4E7EA 0 1px,transparent 1px 25%)}
S.clco .clco-yr{position:absolute;top:9px;height:6px;background:#D6E3EF;border-radius:3px;transform-origin:0 50%}
S.clco .clco-yd{position:absolute;top:50%;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;background:#77A2C8;box-shadow:0 0 0 2px #fff}
S.clco .clco-yd.clco-ytop{width:14px;height:14px;margin:-7px 0 0 -7px;background:#2F6FA0;z-index:1}
S.clco .clco-yv{display:flex;flex-direction:column;line-height:1.2}
S.clco .clco-yv b{font-size:15px;font-weight:700;color:#1E2328;font-variant-numeric:tabular-nums}
S.clco .clco-yv span{font-size:12.5px;color:#56606A}
S.clco .clco-end.clco-end-up{margin-bottom:-6px}
S.clco .clco-end.clco-end-dn{margin-bottom:-12px}
S.clco .clco-sw.clco-swband{background:#B8C2CC;opacity:.75;height:10px}
S.clco .clco-hx{position:absolute;top:0;bottom:0;width:1px;margin-left:-.5px;z-index:1;pointer-events:none}
S.clco .clco-hx.clco-on{background:repeating-linear-gradient(#56606A 0 3px,transparent 3px 6px)}
S.clco [data-tipbox]{cursor:default;touch-action:manipulation}
S.clco .clco-yd.clco-on{transform:scale(1.5);z-index:3;background:#24557C}
S.clco .clco-colw.clco-on .clco-col{box-shadow:inset 0 0 0 2px #24557C}
S.clco .clco-mk.clco-on,S.clco .clco-pay.clco-on{box-shadow:0 0 0 2px #fff,0 0 0 4px #56606A}
S .clco-tip{position:absolute;z-index:2147483000;max-width:260px;padding:6px 10px;background:#1E2328;color:#fff;font:600 13px/1.4 "DM Sans",Inter,system-ui,sans-serif;border-radius:0;pointer-events:none;box-shadow:0 4px 14px rgba(30,35,40,.18);transition:opacity .12s}
S .clco-tip[hidden]{display:none!important}
S.clco .clco-yall{display:block;margin:14px 0 0;padding:0;border-top:1px solid #DDE2E7}
S.clco .clco-yall>summary{display:flex;align-items:center;gap:8px;padding:10px 0;cursor:pointer;list-style:none;font-size:14.5px;font-weight:700;color:#1E2328}
S.clco .clco-yall>summary::-webkit-details-marker{display:none}
S.clco .clco-yall>summary::before{content:"";flex:none;width:8px;height:8px;border-right:2px solid #2F4558;border-bottom:2px solid #2F4558;transform:rotate(-45deg);transition:transform .2s}
S.clco .clco-yall[open]>summary::before{transform:rotate(45deg)}
S.clco .clco-yall>summary:focus-visible{outline:2px solid #2F6FA0;outline-offset:2px}
S.clco .clco-ylist{columns:3 220px;column-gap:24px;margin:4px 0 0}
S.clco .clco-yt{break-inside:avoid;margin:0 0 14px}
S.clco .clco-yt>b{display:block;margin:0 0 4px;font-size:14px}
S.clco .clco-yt>b a{color:#1E2328}
S.clco .clco-yt ul{margin:0;padding:0;list-style:none}
S.clco .clco-yt li{display:flex;justify-content:space-between;gap:10px;margin:0;padding:3px 0;border-bottom:1px solid #EEF1F4;font-size:13px;line-height:1.35;color:#56606A;list-style:none}
S.clco .clco-yt li::before,S.clco .clco-yt li::marker{content:none}
S.clco .clco-yt li em{font-style:normal;font-weight:700;color:#1E2328;font-variant-numeric:tabular-nums}
S.clco .clco-gcols{display:none}
S.clco .clco-gx{font-weight:inherit}
S.clco-pre .clco-bar,S.clco-pre .clco-seg,S.clco-pre .clco-run,S.clco-pre .clco-gz1,S.clco-pre .clco-gl1,S.clco-pre .clco-gl2,S.clco-pre .clco-yr{transform:scaleX(0)}
S.clco-pre .clco-col{transform:scaleY(0)}
S.clco-pre .clco-clip{clip-path:inset(0 100% 0 0)}
S.clco-pre .clco-cnt,S.clco-pre .clco-dot,S.clco-pre .clco-end,S.clco-pre .clco-pg,S.clco-pre .clco-day,S.clco-pre .clco-tile,S.clco-pre .clco-yd{opacity:0}
S.clco-go .clco-bar,S.clco-go .clco-seg,S.clco-go .clco-run,S.clco-go .clco-gz1,S.clco-go .clco-gl1,S.clco-go .clco-gl2,S.clco-go .clco-col,S.clco-go .clco-yr{transition:transform .7s cubic-bezier(.22,.8,.3,1);transition-delay:calc(var(--i,0) * 60ms)}
S.clco-go .clco-clip{transition:clip-path .8s cubic-bezier(.4,.1,.3,1)}
S.clco-go .clco-dot,S.clco-go .clco-end{transition:opacity .3s .6s}
S.clco-go .clco-pg,S.clco-go .clco-day,S.clco-go .clco-tile{transition:opacity .5s ease-out;transition-delay:calc(var(--i,0) * 90ms)}
S.clco-go .clco-yd{transition:opacity .4s ease-out;transition-delay:calc(200ms + var(--i,0) * 70ms)}
@media (max-width:760px){
S.clco{padding:18px 16px 16px;margin:24px 0 26px}
S.clco .clco-h{font-size:21px}
S.clco .clco-tiles.clco-t3{grid-template-columns:1fr 1fr}
S.clco .clco-tile>b{font-size:27px}
S.clco .clco-two{grid-template-columns:1fr}
S.clco .clco-grow2{grid-template-columns:minmax(0,1fr);gap:1px;margin:0 0 7px}
S.clco .clco-gl{font-size:12.5px}
S.clco .clco-bar{width:calc((100% - 92px) * var(--f))}
S.clco .clco-fall .clco-bar{margin-left:calc((100% - 92px) * var(--x))}
S.clco .clco-wide .clco-bar{width:calc((100% - 124px) * var(--f))}
S.clco .clco-steps,S.clco-faq .clco-steps{grid-template-columns:1fr 1fr}
S.clco .clco-journey{grid-template-columns:1fr 1fr 1fr;gap:14px 0}
S.clco .clco-pmap{grid-template-columns:1fr 1fr}
S.clco .clco-lane{grid-template-columns:1fr}
S.clco .clco-lw{padding:8px 14px}
S.clco .clco-lb{grid-template-columns:1fr}
S.clco .clco-lb em{justify-self:start}
S.clco .clco-flow{grid-template-columns:1fr}
S.clco .clco-days{grid-template-columns:1fr;gap:0}
S.clco .clco-day{padding:0 0 14px 28px}
S.clco .clco-day::before{left:6px;right:auto;top:14px;bottom:0;width:2px;height:auto}
S.clco .clco-day:last-child::before{display:none}
S.clco .clco-day i{top:2px}
S.clco .clco-line{grid-template-columns:38px 1fr}
S.clco .clco-lp{margin-right:58px;height:200px}
S.clco .clco-ly{height:200px}
S.clco .clco-lx{margin-right:58px}
S.clco .clco-ref{white-space:normal;max-width:120px}
S.clco .clco-lx span:nth-child(2),S.clco .clco-lx span:nth-child(4){display:none}
S.clco .clco-wk{display:none}
S.clco .clco-cols{gap:3px}
S.clco .clco-cv{font-size:10.5px}
S.clco .clco-yrow{grid-template-columns:minmax(0,1fr) auto;gap:4px 10px;padding:8px 0 6px}
S.clco .clco-yl{grid-column:1;grid-row:1;flex-direction:row;align-items:baseline;gap:8px}
S.clco .clco-yv{grid-column:2;grid-row:1;flex-direction:row;align-items:baseline;gap:6px}
S.clco .clco-ytk{grid-column:1/-1;grid-row:2;margin:0 6px}
S.clco .clco-yax>div:not(.clco-rtaxis){display:none}
S.clco .clco-yax .clco-rtaxis{grid-column:1/-1;grid-row:1;margin:0 6px 2px}
S.clco .clco-yl span,S.clco .clco-yv span{font-size:12px}
S.clco .clco-yd{width:8px;height:8px;margin:-4px 0 0 -4px}
S.clco .clco-yd.clco-ytop{width:12px;height:12px;margin:-6px 0 0 -6px}
S .clco-cband .clco.clco-cfee{grid-template-columns:1fr;padding:20px 16px;gap:18px}
S .clco-cband .clco-big b{font-size:56px}
S .clco.clco-vs{grid-template-columns:1fr}
S .clco-vs .clco-vsor{justify-self:center}
S ol.clco-cards{grid-template-columns:1fr}
S.clco-gloss .bj-gl,S.clco-gloss dl.bj-gl{grid-template-columns:1fr}
S .clco-gbar nav.clco-az{grid-template-columns:repeat(9,minmax(0,1fr))}
S .clco-gbar nav.clco-az>a,S .clco-gbar nav.clco-az>span{height:38px}
S.clco-faq details.bj-q>summary h3{font-size:16.5px}
S.clco .clco-pin{font-size:11.5px}
S.clco .clco-pin b{font-size:13.5px}
S.clco .clco-pin.clco-p3 b{font-size:12.5px}
S.clco .clco-journey{gap:14px 12px}
S.clco .clco-journey>li::before{right:-12px}
S .clco.clco-sixty{padding:14px 16px}
S .clco-60{grid-template-columns:1fr 1fr;gap:6px 10px}
S .clco-60 span.clco-60t{grid-column:1/-1;grid-row:2}
S .clco-60 span.clco-60a{grid-column:1;grid-row:1}
S .clco-60 span.clco-60b{grid-column:2;grid-row:1}
S.clco .clco-grp .clco-gcols{display:grid;grid-template-columns:70px repeat(3,minmax(0,1fr));gap:8px;align-items:start;margin:0 0 6px;font-size:12px;line-height:1.25;color:#56606A}
S.clco .clco-grp .clco-gcols span{display:flex;flex-direction:column;gap:4px}
S.clco .clco-grp .clco-gcols .clco-sw{width:100%;height:4px}
S.clco .clco-grp .clco-gset{display:grid;grid-template-columns:70px repeat(3,minmax(0,1fr));gap:8px;align-items:end;padding:8px 0;border-top:1px solid #E4E7EA}
S.clco .clco-grp .clco-gset+.clco-gset{margin-top:0}
S.clco .clco-grp .clco-gh{margin:0;font-size:13px;align-self:center}
S.clco .clco-grp .clco-gx{display:none}
S.clco .clco-grp .clco-grow2{display:block;margin:0}
S.clco .clco-grp .clco-gl{display:none}
S.clco .clco-grp .clco-trk{flex-direction:column-reverse;align-items:flex-start;gap:3px;min-height:0}
S.clco .clco-grp .clco-bar{width:calc(100% * var(--f));height:10px}
S.clco .clco-grp .clco-val{font-size:13.5px}
S.clco[data-clco="sdlt"] .clco-leg{display:none}
}
@media (max-width:380px){S.clco .clco-tiles.clco-t3{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){S.clco,S.clco *,S.clco-faq *,S.clco-gloss *,S .clco-gbar *,S .bj-pl>li,S .clco-tip{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
`;

const CL_CO_JS = `(function(){if(window.__clco)return;window.__clco=1;var d=document;
function ready(f){if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',f);else f();}
function fmt(n,dec){var s=dec?n.toFixed(dec):String(Math.round(n));var p=s.split('.');p[0]=p[0].replace(/\\B(?=(\\d{3})+(?!\\d))/g,',');return p.join('.');}
function count(f){[].forEach.call(f.querySelectorAll('.clco-cnt[data-n]'),function(el){var n=+el.getAttribute('data-n'),dec=+(el.getAttribute('data-d')||0),pre=el.getAttribute('data-p')||'',suf=el.getAttribute('data-s')||'',fin=el.textContent,t0=null;if(!(n>0))return;function step(t){if(t0===null)t0=t;var k=Math.min(1,(t-t0)/750),e=1-Math.pow(1-k,3);el.textContent=k<1?pre+fmt(n*e,dec)+suf:fin;if(k<1)requestAnimationFrame(step);}el.textContent=pre+fmt(0,dec)+suf;requestAnimationFrame(step);});}
function motion(){var figs=[].slice.call(d.querySelectorAll('.clco-anim'));if(!figs.length)return;var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;if(rm||!('IntersectionObserver' in window))return;
var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;io.unobserve(e.target);var f=e.target;requestAnimationFrame(function(){f.classList.remove('clco-pre');f.classList.add('clco-go');count(f);});});},{threshold:0.15});
figs.forEach(function(f){var r=f.getBoundingClientRect();if(r.top<innerHeight&&r.bottom>0)return;f.classList.add('clco-pre');io.observe(f);});}
function tips(){var boxes=[].slice.call(d.querySelectorAll('.clco [data-tipbox]'));if(!boxes.length)return;var tip=d.createElement('div');tip.className='clco-tip';tip.setAttribute('aria-hidden','true');tip.hidden=true;d.body.appendChild(tip);var on=null,pinned=false;
function hide(){tip.hidden=true;if(on)on.classList.remove('clco-on');on=null;pinned=false;}
function show(el){if(on!==el){if(on)on.classList.remove('clco-on');on=el;el.classList.add('clco-on');tip.textContent=el.getAttribute('data-tip');}tip.hidden=false;var r=el.getBoundingClientRect(),tw=tip.offsetWidth,th=tip.offsetHeight,vw=d.documentElement.clientWidth,x=r.left+r.width/2-tw/2;x=Math.max(8,Math.min(vw-tw-8,x));var y=r.top-th-8;if(y<8)y=r.bottom+8;tip.style.left=(x+pageXOffset)+'px';tip.style.top=(y+pageYOffset)+'px';}
function near(box,cx,cy){var best=null,bd=1e9;[].forEach.call(box.querySelectorAll('[data-tip]'),function(m){var r=m.getBoundingClientRect(),dd=Math.abs(r.left+r.width/2-cx)+(r.height<40?Math.abs(r.top+r.height/2-cy):0);if(dd<bd){bd=dd;best=m;}});return bd<=Math.max(28,box.getBoundingClientRect().width/16)?best:null;}
boxes.forEach(function(box){box.addEventListener('pointermove',function(e){if(e.pointerType!=='mouse'||pinned)return;var m=near(box,e.clientX,e.clientY);if(m)show(m);else hide();});box.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&!pinned)hide();});box.addEventListener('click',function(e){var m=near(box,e.clientX,e.clientY);if(!m)return;e.stopPropagation();if(on===m&&pinned){hide();return;}show(m);pinned=true;});});
d.addEventListener('click',function(){if(pinned)hide();});addEventListener('resize',hide);d.addEventListener('keydown',function(e){if(e.key==='Escape')hide();});}
function unhide(el){var x=el,hid=false;for(;x&&x!==d.body;x=x.parentElement){if(x.hidden){hid=true;break;}}if(!hid)return false;[].forEach.call(d.querySelectorAll('.clco-faqbar input,.clco-gbar input'),function(i){if(i.value){i.value='';i.dispatchEvent(new Event('input'));}});var a=d.querySelector('.clco-fchips [data-f="all"]');if(a&&a.getAttribute('aria-current')!=='true')a.click();return true;}
function openHash(){var h=location.hash;if(!h||h.length<2)return;var el;try{el=d.getElementById(decodeURIComponent(h.slice(1)));}catch(e){return;}if(!el)return;var p=el.closest?el.closest('details'):null;if(p&&!p.open){p.open=true;}if(unhide(el)){requestAnimationFrame(function(){el.scrollIntoView({block:'start'});});}}
function faq(){var w=d.querySelector('.clco-faqbar');if(!w)return;var secs=[].slice.call(d.querySelectorAll('.clco-fsec')),chips=[].slice.call(w.querySelectorAll('[data-f]')),tools=w.querySelector('.clco-ftools'),inp=w.querySelector('input'),none=w.querySelector('.clco-none'),btn=w.querySelector('.clco-fall-btn'),gl=d.querySelector('[data-clco="faq-glance"]'),cur='all';if(!inp||!btn)return;if(tools)tools.hidden=false;
function apply(){var q=(inp.value||'').trim().toLowerCase(),shown=0;secs.forEach(function(s){var on=cur==='all'||s.getAttribute('data-s')===cur,n=0;[].forEach.call(s.querySelectorAll('details'),function(dt){var m=!q||dt.textContent.toLowerCase().indexOf(q)>-1;dt.hidden=!(on&&m);if(on&&m){n++;if(q&&q.length>2)dt.open=true;}});s.hidden=!n;shown+=n;});if(gl)gl.hidden=!!q||cur!=='all';none.hidden=shown>0;chips.forEach(function(c){c.setAttribute('aria-current',c.getAttribute('data-f')===cur?'true':'false');});}
chips.forEach(function(c){c.addEventListener('click',function(e){e.preventDefault();cur=c.getAttribute('data-f');apply();if(cur!=='all'){var s=d.querySelector('.clco-fsec[data-s="'+cur+'"] details');if(s&&!q0())s.open=true;}var top=w.getBoundingClientRect().top;if(top<0)w.scrollIntoView({block:'start'});});});
function q0(){return (inp.value||'').trim();}
inp.addEventListener('input',apply);
btn.addEventListener('click',function(){var open=btn.getAttribute('aria-pressed')!=='true';[].forEach.call(d.querySelectorAll('.clco-faq details.bj-q'),function(x){if(!x.hidden)x.open=open;});btn.setAttribute('aria-pressed',open?'true':'false');btn.textContent=open?'Close all answers':'Open all answers';});}
function gloss(){var g=d.querySelector('.clco-gbar');if(!g)return;var inp=g.querySelector('input'),gt=g.querySelector('.clco-gtools'),cnt=g.querySelector('.clco-gcount'),none=g.querySelector('.clco-none'),body=d.querySelector('.clco-gloss');if(!inp||!body)return;if(gt)gt.hidden=false;var total=body.querySelectorAll('.bj-gl>div').length;
inp.addEventListener('input',function(){var q=(inp.value||'').trim().toLowerCase(),n=0;[].forEach.call(body.querySelectorAll('.bj-gl'),function(dl){var k=0;[].forEach.call(dl.children,function(t){var m=!q||t.textContent.toLowerCase().indexOf(q)>-1;t.hidden=!m;if(m)k++;});dl.hidden=!k;var h=dl.previousElementSibling;if(h&&h.tagName==='H2')h.hidden=!k;n+=k;});cnt.textContent=q?(n+' of '+total+' terms'):(total+' terms');none.hidden=n>0;});}
ready(function(){try{motion();}catch(e){}try{tips();}catch(e){}try{faq();}catch(e){}try{gloss();}catch(e){}try{openHash();}catch(e){}window.addEventListener('hashchange',function(){try{openHash();}catch(e){}});});})();`;

const CL_CO_PAGES = {
  "/faq": clCoFaq,
  "/glossary": clCoGlossary,
  "/our-promise": clCoPromise,
  "/commercial": clCoCommercial,
  "/landlords-and-investors": clCoLandlords,
  "/developers-and-land": clCoDevelopers,
  "/guides/auction-seller-fees-compared": clCoSellerFees,
  "/guides/estate-agent-fees-solihull-compared": clCoSolihull,
  "/guides/auction-buyer-fees-compared": clCoBuyerFees,
  // open-market range: the page's own words where it gives one (12 to 20 weeks on the exchange guide, three to four
  // months on the how-to-buy guide); otherwise the /faq wording, three to four months
  "/guides/after-the-hammer-falls": clCoRoutesPage('<h2 id="s1">', [13, 17], "three to four months"),
  "/guides/exchange-and-completion-explained": clCoRoutesPage('<h2 id="s4">', [12, 20], "12 to 20 weeks"),
  "/guides/how-to-buy-a-house-step-by-step": clCoRoutesPage('<h2 id="s9">', [13, 17], "three to four months"),
  // after the three numbered stages, before the worked example
  "/guides/how-a-property-auction-works-solihull": clCoRoutesPage('<h2 id="s3">', [13, 17], "three to four months", '<div class="example">'),
  "/guides/buying-at-auction-with-a-mortgage": clCoRoutesPage('<h2 id="g2">', [13, 17], "three to four months"),
  "/guides/first-time-buyer-guide": clCoFtb,
  "/guides/stamp-duty-in-england": clCoStamp,
  "/guides/guide-price-vs-reserve-price": clCoReserve,
  "/guides/cost-of-holding-an-empty-property": clCoEmpty,
  "/guides/capital-gains-tax-when-you-sell": clCoCgt,
  "/guides/auction-id-checks": clCoIdChecks,
  "/guides/freehold-leasehold-at-auction": clCoLease,
  "/guides/if-an-auction-sale-falls-through": clCoFallsThrough,
  "/guides/first-time-auction-buyer-mistakes": clCoMistakes,
  "/guides/reservation-agreement-explained": clCoReservation
};

// The CSS and script are served once as cacheable files (the block sends CL_ASSETS with max-age=3600). The ?v= value
// changes whenever either file changes, so a cached old copy is never used with new markup.
const CL_CO_CSS_TEXT = CL_CO_CSS.replace(/(^|[,{])S(?=[ .])/gm, "$1html body:not(#clco-a):not(#clco-b) ");
const CL_CO_VER = (function () { let a = 0; const s = CL_CO_CSS_TEXT + CL_CO_JS; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) % 1000000007; return a.toString(36); })();
CL_ASSETS["/_cl/content.css"] = ["text/css; charset=utf-8", CL_CO_CSS_TEXT];
CL_ASSETS["/_cl/content.js"] = ["text/javascript; charset=utf-8", CL_CO_JS];

CL_PARTS.push(function clCoRun(path, html) {
  try {
    if (typeof html !== "string" || html.indexOf("data-clco=") !== -1 || html.indexOf('id="clco-css"') !== -1) return html;
    const p = path.length > 1 ? path.replace(/\/+$/, "") : path;
    const fn = CL_CO_PAGES[p];
    if (!fn) return html;
    const out = fn(html);
    if (typeof out !== "string" || out === html || out.indexOf("clco") === -1) return html;
    const css = '<link rel="stylesheet" id="clco-css" href="/_cl/content.css?v=' + CL_CO_VER + '">';
    const js = '<script id="clco-js" src="/_cl/content.js?v=' + CL_CO_VER + '" defer></script>';
    const h1 = out.indexOf("</head>"), b1 = out.lastIndexOf("</body>");
    if (h1 < 0 || b1 < h1) return html;
    return out.slice(0, h1) + css + out.slice(h1, b1) + js + out.slice(b1);
  } catch (e) { return html; }
});
