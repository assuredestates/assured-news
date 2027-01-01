// Makes the Midlands Property Report: a ten-page PDF, five social pictures, the caption and this week's own totals.
// Usage: node tools/weekly-report/report.mjs <week.json> <output folder>
// Words come from the week file; every figure is worked out here from the week file and site-data/reports (sold prices).
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
const { chromium } = createRequire(execSync("npm root -g").toString().trim() + "/")("playwright");
const root = path.resolve(import.meta.dirname, "../..");
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const [weekFile, out] = process.argv.slice(2);
const w = read(weekFile);
fs.mkdirSync(out, { recursive: true });

// The postcodes we follow. Birmingham is the eight with the most sales in the last 12 months.
// Photos: Unsplash licence, checked to be of the place. A town with no such photo has none.
const TOWNS = [
  ["birmingham", "B14 B23 B26 B28 B30 B31 B36 B44", "1719669753130-38c2245c014b"],
  ["coventry", "CV1 CV2 CV3 CV4 CV5 CV6", "1597585444434-9d80cad08290"],
  ["newcastle-under-lyme", "ST5", ""],
  ["solihull", "B90 B91 B92 B93 B94", "1697055783300-c9b593501aa7"],
  ["stafford", "ST16 ST17 ST18", "1682627251313-647981b6c333"],
  ["stoke-on-trent", "ST1 ST2 ST3 ST4 ST6", "1584132214649-86e5d5f185c9"],
  ["walsall", "WS1 WS2 WS3 WS4 WS5", "1653478344992-f6766a5c985f"],
  ["wolverhampton", "WV1 WV2 WV3 WV4 WV6 WV9 WV10 WV11", "1706608936557-58e29826a511"],
];
const MONTHS = "January February March April May June July August September October November December".split(" ");
const nice = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const int = (n) => Math.round(n).toLocaleString("en-GB");
const gbp = (n) => "£" + int(n);
const pct = (n) => (n > 0 ? "+" : n < 0 ? "−" : "") + Math.abs(n) + "%";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
const total = (codes) => {
  const [sale, offer, sales] = [0, 1, 2].map((i) => codes.reduce((n, c) => { if (!w.postcodes[c]) throw new Error("missing postcode " + c); return n + w.postcodes[c][i]; }, 0));
  return { for_sale: sale, under_offer: offer, sales_month: sales, offer_pct: Math.round((100 * offer) / (sale + offer)), months: Math.round((10 * sale) / sales) / 10 };
};
const places = {};
const towns = TOWNS.map(([slug, codes, photo]) => {
  const p = read(`${root}/site-data/reports/town/${slug}.json`);
  for (const d of p.dists) places[d.d] = d.name;
  return { slug, name: p.name, codes: codes.split(" "), photo, p, ...total(codes.split(" ")) };
});
const allCodes = towns.flatMap((t) => t.codes);
const all = total(allCodes);
const upto = (() => { const l = String(towns[0].p.latest); return `${MONTHS[+l.slice(4, 6) - 1]} ${l.slice(0, 4)}`; })();
const pay = (rate) => Math.round((200000 * (rate / 1200)) / (1 - (1 + rate / 1200) ** -300));
const m = w.mortgage, was = (r) => Math.round((r[0] - r[2]) * 100) / 100, gap = pay(m.two[0]) - pay(was(m.two));
const fill = (s) => String(s).replace(/\{gap\}/g, gbp(gap));
const base0 = read(`${root}/site-data/rates/boe.json`).series.IUDBEDR.filter(([d]) => d <= w.date);
const steps = base0.filter(([, v], i) => i === 0 || v !== base0[i - 1][1]);
const bank = base0.at(-1)[1];

const weekly = `${root}/site-data/weekly`;
const prevFile = fs.readdirSync(weekly).filter((f) => { const age = (Date.parse(w.date) - Date.parse(f.slice(0, 10))) / 864e5; return age >= 5 && age <= 9; }).at(-1);
const prev = prevFile ? read(`${weekly}/${prevFile}`) : null;
fs.writeFileSync(`${weekly}/${w.date}.json`, JSON.stringify({ date: w.date, all, towns: Object.fromEntries(towns.map((t) => [t.slug, { for_sale: t.for_sale, under_offer: t.under_offer, sales_month: t.sales_month, offer_pct: t.offer_pct, months: t.months }])) }, null, 1) + "\n");
const since = (k) => { if (!prev) return ""; const d = all[k] - prev.all[k]; return d ? `${d > 0 ? "Up" : "Down"} ${int(Math.abs(d))} in a week` : "Same as last week"; };

const b64 = async (u, type) => `data:${type};base64,` + Buffer.from(await (await fetch(u)).arrayBuffer()).toString("base64");
const [dm, fr] = await Promise.all(["dm-sans-v17-latin.woff2", "fraunces-v40-latin.woff2"].map((f) => b64("https://assuredestates.co.uk/fonts/ae/" + f, "font/woff2")));
const pic = (id, wd, ht) => b64(`https://images.unsplash.com/photo-${id}?fm=jpg&fit=crop&w=${wd}&h=${ht}&q=72`, "image/jpeg");
const cover = await pic(w.cover, 1300, 1840);
await Promise.all(towns.map(async (t) => { t.img = t.photo ? await pic(t.photo, 760, 340) : ""; }));
const svg = (c) => `<img class="logo" src="data:image/svg+xml;base64,${fs.readFileSync(import.meta.dirname + `/logo-${c}.svg`).toString("base64")}">`;
const fonts = `@font-face{font-family:DM;src:url(${dm});font-weight:300 700}@font-face{font-family:Fr;src:url(${fr});font-weight:300 600}
*{box-sizing:border-box;margin:0;padding:0}body{font-family:DM;color:#23262B;-webkit-print-color-adjust:exact}h1,h2,h3,.big{font-family:Fr;font-weight:500;letter-spacing:-.02em;line-height:1.06}.logo{display:block}`;
const bars = (rows, cls = "", max) => { const top = max || Math.max(...rows.map((r) => r.v));
  return `<div class="ch ${cls}">${rows.map((r) => `<div class="r${r.hi ? " hi" : ""}"><span>${esc(r.l)}</span><u><em style="width:${(100 * r.v) / top}%"></em></u><b>${esc(r.t)}</b>${r.x != null ? `<i>${esc(r.x)}</i>` : ""}</div>`).join("")}</div>`; };
const by = (f) => [...towns].sort((a, b) => f(b) - f(a) || a.name.localeCompare(b.name));

// charts
const league = by((t) => t.under_offer / (t.for_sale + t.under_offer)).map((t, i) => ({ l: t.name, v: t.offer_pct, t: t.offer_pct + "%", hi: i === 0 }));
const speed = by((t) => -t.months).map((t, i) => ({ l: t.name, v: t.months, t: t.months.toFixed(1), hi: i === 0 }));
const price = by((t) => t.p.med).map((t) => ({ l: t.name, v: t.p.med, t: gbp(t.p.med), x: pct(t.p.chg) + " in a year", hi: t.p.chg > 0 }));
const share = (c) => Math.round((100 * w.postcodes[c][1]) / (w.postcodes[c][0] + w.postcodes[c][1]));
const raw = (c) => w.postcodes[c][1] / (w.postcodes[c][0] + w.postcodes[c][1]);
const codes = [...allCodes].sort((a, b) => raw(b) - raw(a)).map((c, i) => ({ l: `${c} ${places[c]}`, v: share(c), t: share(c) + "%", hi: i < 10 }));
const TYPES = [["D", "Detached"], ["S", "Semi"], ["T", "Terraced"], ["F", "Flat"]];
const ty = (t, k) => t.p.types.find((x) => x.t === k);
const thin = towns.flatMap((t) => TYPES.map(([k, n]) => [t, n, ty(t, k)])).filter(([, , x]) => x.n < 60);
const matrix = `<table><tr><th></th>${TYPES.map(([, n]) => `<th>${n}</th>`).join("")}</tr>${by((t) => t.p.med).map((t) => `<tr><td>${t.name}</td>${TYPES.map(([k]) => { const x = ty(t, k); return `<td class="${x.chg > 0 ? "up" : x.chg < 0 ? "dn" : ""}"><b>${gbp(x.med)}${x.n < 60 ? "*" : ""}</b><span>${pct(x.chg)}</span></td>`; }).join("")}</tr>`).join("")}</table>`;
const count = (k, f) => towns.filter((t) => f(ty(t, k).chg)).length;
const spark = (t) => { const q = t.p.quarters.filter((x) => !x.part), lo = Math.min(...q.map((x) => x.med)), hi = Math.max(...q.map((x) => x.med));
  const pt = q.map((x, i) => [4 + (i * 192) / (q.length - 1), 40 - (32 * (x.med - lo)) / (hi - lo || 1)]);
  const lab = (x) => `Q${x.q} ${x.y}`;
  return `<div class="sp"><svg viewBox="0 0 200 48" preserveAspectRatio="none"><polyline points="${pt.map((p) => p.join()).join(" ")}" fill="none" stroke="#23262B" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg><small><span>${lab(q[0])}: ${gbp(q[0].med)}</span><span>${lab(q.at(-1))}: ${gbp(q.at(-1).med)}</span></small></div>`; };
const card = (t) => { const d = [...t.codes].sort((a, b) => raw(b) - raw(a));
  return `<div class="tc">${t.img ? `<img src="${t.img}">` : `<div class="no"><span class="big">${t.codes[0]}</span></div>`}<h3>${t.name}</h3><div class="tn"><div><b class="big">${gbp(t.p.med)}</b><span>typical price, ${pct(t.p.chg)}</span></div><div><b class="big">${t.offer_pct}%</b><span>have a buyer</span></div><div><b class="big">${t.months.toFixed(1)}</b><span>months to sell the lot</span></div></div>${spark(t)}
<p>${t.codes.length > 1 ? `Busiest: <b>${d[0]} ${esc(places[d[0]])}</b>, ${share(d[0])}%. Quietest: ${d.at(-1)} ${esc(places[d.at(-1)])}, ${share(d.at(-1))}%.` : `${int(t.for_sale)} homes for sale and ${int(t.under_offer)} under offer in ${t.codes[0]}.`}</p></div>`; };
const bankChart = (() => { const t0 = Date.parse(steps[0][0]), t1 = Date.parse(w.date), X = (d) => 34 + (640 * (Date.parse(d) - t0)) / (t1 - t0), Y = (v) => 176 - 28 * (v - 0);
  let d = ""; steps.forEach(([day, v], i) => { d += i ? `H${X(day).toFixed(1)}V${Y(v)}` : `M${X(day)} ${Y(v)}`; }); d += `H674`;
  const top = Math.max(...steps.map((s) => s[1])), ti = steps.findIndex((s) => s[1] === top);
  const years = [...new Set(base0.map(([x]) => x.slice(0, 4)))];
  return `<svg class="bk" viewBox="0 0 700 205">${[0, 2, 4].map((v) => `<line x1="34" x2="674" y1="${Y(v)}" y2="${Y(v)}" stroke="#DDD8D0"/><text x="0" y="${Y(v) + 4}">${v}%</text>`).join("")}<path d="${d}" fill="none" stroke="#23262B" stroke-width="3"/><circle cx="674" cy="${Y(bank)}" r="6" fill="#F47B20"/><text x="672" y="${Y(bank) - 14}" text-anchor="end" class="b">${bank}% now</text><text x="${X(steps[ti][0]) + 6}" y="${Y(top) - 9}" class="b">${top}% peak</text>${years.map((y, i) => `<text x="${i ? X(y + "-01-01") : 34}" y="198">${y}</text>`).join("")}</svg>`; })();

const SRC = { homes: `Homes for sale and under offer: online property listings, ${nice(w.date)}. Birmingham covers its eight busiest postcodes.`, sold: `Sold prices: HM Land Registry, 12 months to the end of ${upto}, compared with the 12 months before.`, rate: `Average mortgage rates: Rightmove, ${nice(m.date)}. Payments: £200,000 repayment loan over 25 years.` };
const pages = [], h = w.headings;
const page = (k, title, body, src = "", cls = "") => pages.push(`<section class="${cls}"><header><span>${k}</span><span>The Midlands Property Report</span></header><h2>${esc(fill(title))}</h2>${body}<footer><span>${src}</span><b>${pages.length + 1}</b></footer></section>`);
pages.push(`<section class="cv"><img src="${cover}"><div class="sh"></div><div class="ci"><div class="ct">${svg("white")}<span>${nice(w.date)}</span></div><div class="cb"><i></i><p>The Midlands Property Report</p><h1>${esc(w.headline)}</h1><p class="s">${esc(w.summary)}</p></div></div></section>`);
const tile = (a, b, c = "", cls = "") => `<div class="${cls}"><b class="big">${a}</b><span>${b}</span>${c ? `<small>${c}</small>` : ""}</div>`;
page("At a glance", h.glance, `<div class="tiles">${tile(all.offer_pct + "%", "of homes on the market have a buyer", "", "or")}${tile(int(all.for_sale), "homes for sale", since("for_sale"))}${tile(int(all.under_offer), "homes under offer", since("under_offer"))}${tile(all.months.toFixed(1), "months to sell every home now for sale, at today's pace")}${tile(gbp(gap), `more a month for a £200,000 mortgage than a year ago`, "", "dk")}${tile(bank + "%", "Bank of England base rate")}</div><ul class="tk">${w.takeaways.map((x) => `<li>${rich(fill(x))}</li>`).join("")}</ul>`, `${SRC.homes} ${SRC.rate} Base rate: Bank of England.`);
page("Demand", h.towns, `<p class="u">Homes under offer, % of those on the market</p>${bars(league, "lg")}<h3 class="h">${esc(h.speed)}</h3><p class="u">Months it would take to sell every home now for sale, at today's pace. Shorter is faster</p>${bars(speed, "lg")}`, SRC.homes);
page("House prices", h.prices, `<p class="u">Typical sold price. Orange means up on the year</p>${bars(price, "pr")}<div class="call"><b class="big">${esc(w.price_call[0])}</b><p>${rich(w.price_call[1])}</p></div>`, SRC.sold);
page("House prices", h.types, `<p class="u">Typical sold price and change in a year, by type of home</p>${matrix}<div class="two"><div class="or"><b class="big">${count("D", (c) => c > 0)} of ${towns.length}</b><span>towns where detached homes went up</span></div><div class="dk"><b class="big">${count("F", (c) => c < 0)} of ${towns.length}</b><span>towns where flats went down</span></div></div>`, SRC.sold + (thin.length ? " * Fewer than 60 sales, so treat the change with care." : ""));
page("Town by town", h.cards, `<div class="cards">${towns.slice(0, 4).map(card).join("")}</div>`, `Line: typical price each quarter. ${SRC.sold} ${SRC.homes}`);
page("Town by town", h.cards2, `<div class="cards">${towns.slice(4).map(card).join("")}</div>`, `Line: typical price each quarter. ${SRC.sold} ${SRC.homes}`);
page("Postcode league", h.postcodes, `<p class="u">Homes under offer, % of those on the market. The top ten are in orange</p><div class="cols">${bars(codes.slice(0, 21), "sm", codes[0].v)}${bars(codes.slice(21), "sm", codes[0].v)}</div>`, SRC.homes);
const rate = (t, r) => `<tr><td>${t}</td><td>${r[0].toFixed(2)}%</td><td><b>${gbp(pay(r[0]))}</b></td><td>${gbp(pay(was(r)))}</td><td class="mo">+${gbp(pay(r[0]) - pay(was(r)))}</td></tr>`;
page("Money", h.mortgages, `<p class="u">Monthly payment on a £200,000 mortgage</p><table class="mt"><tr><th></th><th>Rate</th><th>Now</th><th>A year ago</th><th>Extra a month</th></tr>${rate("Two-year fix, average", m.two)}${rate("Five-year fix, average", m.five)}${rate("Two-year fix, 10% deposit", m.two_90)}${rate("Two-year fix, 40% deposit", m.two_60)}</table><h3 class="h">${esc(h.bank)}</h3><p class="u">Bank of England base rate</p>${bankChart}`, `${SRC.rate} Base rate: Bank of England. This is general information, not financial advice.`);
page("For sellers", h.selling, `<ol>${w.selling.map((x) => `<li><p>${rich(x)}</p></li>`).join("")}</ol><div class="cta"><h2>What is yours worth?</h2><p>Get a first figure online in minutes, or book a free visit.</p><p class="c"><b>assuredestates.co.uk</b><br>Call or WhatsApp <b>0121 815 0208</b><br>8am to 6pm, Monday to Saturday</p>${svg("white")}</div>`, `${w.sources.map((s) => `${esc(s.name)}, ${nice(s.date)}.`).join(" ")} ${SRC.homes} ${SRC.sold} Contains HM Land Registry data © Crown copyright, Open Government Licence v3.0. General information, not financial advice. Words and design © ${w.date.slice(0, 4)} Assured Estates Group Limited, trading as Assured Estates. Please don't republish without our written permission.`);

const css = fonts + `@page{size:A4;margin:0}section{width:210mm;height:297mm;padding:13mm 17mm 11mm;position:relative;overflow:hidden;break-after:page;display:flex;flex-direction:column;background:#fff;font-size:11pt;line-height:1.42}section:last-child{break-after:auto}
header{display:flex;justify-content:space-between;font-size:8.5pt;color:#5C6067;border-top:1.4mm solid #F47B20;padding-top:3mm;margin-bottom:9mm}header span:first-child{font-weight:700;color:#23262B}h2{font-size:33pt;margin-bottom:4mm;max-width:165mm}h3.h{font-size:21pt;margin:9mm 0 2mm}.u{color:#5C6067;font-size:10pt;margin-bottom:5mm}
footer{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:12mm;font-size:7.4pt;line-height:1.35;color:#5C6067;padding-top:4mm}footer b{font-size:10pt;color:#23262B}
.cv{padding:0}.cv>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,22,26,.62) 0,rgba(20,22,26,.12) 28%,rgba(20,22,26,.25) 48%,rgba(20,22,26,.93) 88%)}.ci{position:absolute;inset:0;padding:16mm 17mm;color:#fff;display:flex;flex-direction:column;justify-content:space-between}.ct{display:flex;justify-content:space-between;align-items:flex-start;font-size:11pt}.ct .logo{width:42mm}.cb i{display:block;width:24mm;height:2mm;background:#F47B20;margin-bottom:5mm}.cb p{font-size:13pt;font-weight:600}.cb h1{font-size:60pt;margin:5mm 0 6mm;line-height:1}.cb .s{font-size:15pt;font-weight:400;max-width:150mm;line-height:1.4}
.tiles{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4mm;margin-top:4mm}.tiles div,.two div{background:#F7F3ED;padding:6mm;min-height:47mm;display:flex;flex-direction:column}.tiles .big,.two .big{font-size:34pt;margin-bottom:3mm}.tiles small{margin-top:auto;font-size:9pt;color:#5C6067}.or{background:#F47B20!important}.dk{background:#23262B!important;color:#fff}
.tk{list-style:none;margin-top:12mm}.tk li{font-size:15pt;line-height:1.4;padding:6mm 0;border-top:.3mm solid #D9D4CC}
.ch .r{display:grid;align-items:center;gap:4mm}.ch u{display:block;text-decoration:none}.ch em{display:block;height:100%;background:#A9ABAE;border-radius:0 .8mm .8mm 0}.ch .hi em{background:#F47B20}.ch b{text-align:right}.lg .r{grid-template-columns:50mm 1fr 14mm;margin-bottom:4mm;font-size:12pt}.lg u{height:7mm}.lg .hi span{font-weight:700}
.pr .r{grid-template-columns:50mm 1fr 24mm 31mm;margin-bottom:5.4mm;font-size:12pt}.pr u{height:10mm}.pr b{font-size:13pt}.pr i{font-style:normal;font-size:10pt;color:#5C6067;text-align:right;white-space:nowrap}
.call{background:#23262B;color:#fff;padding:8mm 9mm;display:grid;grid-template-columns:auto 1fr;gap:9mm;align-items:center;margin-top:7mm}.call .big{font-size:46pt}.call p{font-size:14pt;line-height:1.4}
table{width:100%;border-collapse:collapse}th{text-align:right;font-size:9.5pt;color:#5C6067;font-weight:600;padding:2mm 3mm}td{padding:3.6mm 3mm;text-align:right;border-top:.3mm solid #D9D4CC;font-size:12pt}td:first-child{text-align:left;font-weight:600;padding-left:0}td b{display:block;font-weight:600}td span{font-size:9.5pt;color:#5C6067}td.up{background:#FFF1E4}td.up span{color:#A3450A;font-weight:700}.mt td b{display:inline}.mt .mo{color:#A3450A;font-weight:700}
.two{display:grid;grid-template-columns:1fr 1fr;gap:4mm;margin-top:8mm}.two div{min-height:36mm}
.cards{display:grid;grid-template-columns:1fr 1fr;gap:6mm 8mm}.tc img,.tc .no{width:100%;height:37mm;object-fit:cover;display:flex}.no{background:#23262B;color:#F47B20;align-items:center;justify-content:center;font-size:48pt}.tc h3{font-size:19pt;margin:4mm 0 3mm}.tn{display:grid;grid-template-columns:1.35fr 1fr 1fr;gap:3mm;font-size:8.4pt;line-height:1.25;color:#5C6067}.tn b{display:block;font-size:17pt;color:#23262B;margin-bottom:1mm}.sp{margin:3mm 0 2mm}.sp svg{width:100%;height:14mm;display:block}.sp small{display:flex;justify-content:space-between;font-size:7.6pt;color:#5C6067}.tc p{font-size:9.2pt;line-height:1.35}
.cols{display:grid;grid-template-columns:1fr 1fr;gap:9mm}.sm .r{grid-template-columns:42mm 1fr 9mm;gap:2mm;font-size:9pt;margin-bottom:0;height:9.6mm;line-height:1.15}.sm u{height:4.6mm}
.bk{width:100%;margin-top:2mm}.bk text{font:11px DM;fill:#5C6067}.bk .b{font-weight:700;font-size:13px;fill:#23262B}
ol{list-style:none;counter-reset:a}ol li{counter-increment:a;display:grid;grid-template-columns:19mm 1fr;align-items:start;border-top:.3mm solid #D9D4CC;padding:4.6mm 0;font-size:12.5pt}ol li:before{content:counter(a);font:500 30pt/1 Fr;color:#F47B20}
.cta{background:#23262B;color:#fff;padding:9mm 10mm;margin-top:7mm;position:relative}.cta h2{font-size:30pt;margin-bottom:3mm}.cta .c{margin-top:5mm;font-size:13pt;line-height:1.5}.cta .logo{position:absolute;right:10mm;bottom:10mm;width:38mm}`;

const file = `midlands-property-report-${nice(w.date).toLowerCase().replaceAll(" ", "-")}.pdf`;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 794, height: 1123 } });
await p.setContent(`<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>The Midlands Property Report, ${nice(w.date)}</title><style>${css}</style></head><body>${pages.join("")}</body></html>`);
await p.evaluate(() => document.fonts.ready);
for (const line of await p.evaluate(() => [...document.querySelectorAll("section:not(.cv)")].flatMap((s, i) => { const f = s.querySelector("footer").getBoundingClientRect(), r = s.getBoundingClientRect(), last = s.querySelector("footer").previousElementSibling.getBoundingClientRect(); const o = []; if (f.bottom > r.bottom - 30) o.push(`Page ${i + 2} is ${Math.round(f.bottom - r.bottom + 41)}px too tall`); if (s.scrollWidth > s.clientWidth) o.push(`Page ${i + 2} is too wide`); return o; }))) console.log(line);
await p.pdf({ path: `${out}/${file}`, preferCSSPageSize: true, printBackground: true, tagged: true });

// social pictures, 1080 x 1350
const sc = fonts + `body{width:1080px;height:1350px;position:relative;background:#FBF7F2;overflow:hidden}.in{position:absolute;inset:0;padding:84px 84px 76px;display:flex;flex-direction:column}.k{font-size:27px;font-weight:600;padding-top:20px;border-top:10px solid #F47B20;align-self:flex-start;margin-bottom:34px}h1{font-size:92px}.s{font-size:37px;line-height:1.35;margin-top:26px;color:#4A4F57}.f{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:40px;font-size:23px;line-height:1.35;color:#5C6067}.f .logo{width:158px;flex:none}
.ch{margin-top:54px}.ch .r{display:grid;grid-template-columns:350px 1fr 90px;align-items:center;gap:20px;font-size:32px;margin-bottom:32px;white-space:nowrap}.ch u{display:block;height:54px;text-decoration:none}.ch em{display:block;height:100%;background:#A9ABAE;border-radius:0 6px 6px 0}.ch .hi em{background:#F47B20}.ch b{text-align:right}.ch.tall .r{grid-template-columns:1fr auto;gap:12px 20px;font-size:38px;margin-bottom:46px}.ch.tall u{grid-column:1/-1;grid-row:2;height:84px}.ch.tall b{font-size:52px}
.big{font-size:330px;margin:4px 0 0 -10px}.cover{color:#fff}.cover>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.cover .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,22,26,.2) 0,rgba(20,22,26,.25) 40%,rgba(20,22,26,.92) 82%)}.cover .in{justify-content:flex-end}.cover h1{font-size:112px}.cover .s,.cover .f{color:#fff}.cover .f{margin-top:50px}
.dark{background:#23262B;color:#fff}.dark .s,.dark .f{color:#D9DADC}.dark em{background:#7E838A}.pair{display:grid;grid-template-columns:1fr 1fr;gap:28px;margin-top:60px}.pair div{padding:44px 40px;background:#23262B;color:#fff;font-size:34px;line-height:1.3;min-height:430px}.pair .o{background:#F47B20;color:#23262B}.pair .big{display:block;font-size:104px;margin:0 0 28px;white-space:nowrap}`;
const foot = (t, c = "graphite") => `<div class="f"><span>${esc(t)}</span>${svg(c)}</div>`;
const slides = [
  `<body class="cover"><img src="${cover}"><div class="sh"></div><div class="in"><div class="k">The Midlands Property Report</div><h1>${esc(w.headline)}</h1><p class="s">${esc(w.summary)}</p>${foot(nice(w.date) + ". Source: online property listings", "white")}</div>`,
  `<body><div class="in"><div class="k">Homes under offer, % of those on the market</div><h1>${esc(h.towns)}</h1>${bars(league)}${foot(`Source: online property listings, ${nice(w.date)}. Birmingham: eight busiest postcodes`)}</div>`,
  `<body class="dark"><div class="in"><div class="k">Mortgages</div><div class="big">${gbp(gap)}</div><p class="s">That is how much more a £200,000 mortgage costs <b>each month</b> than a year ago.</p>${bars([{ l: "Now", v: pay(m.two[0]), t: gbp(pay(m.two[0])), hi: true }, { l: "A year ago", v: pay(was(m.two)), t: gbp(pay(was(m.two))) }], "tall")}${foot(`Average two-year fix, 25-year repayment loan. Source: Rightmove, ${nice(m.date)}`, "white")}</div>`,
  `<body><div class="in"><div class="k">Sold prices in eight Midlands towns</div><h1>${esc(h.types)}</h1><div class="pair"><div class="o"><b class="big">${count("D", (c) => c > 0)} of ${towns.length}</b>towns where detached homes went up in a year</div><div><b class="big">${count("F", (c) => c < 0)} of ${towns.length}</b>towns where flats went down in a year</div></div>${foot(`Source: HM Land Registry, 12 months to the end of ${upto}`)}</div>`,
  `<body class="dark"><div class="in"><div class="k">The Midlands Property Report</div><h1 style="font-size:150px;margin-top:30px">Get the full report</h1><p class="s">Prices, demand and mortgage costs for eight towns and ${allCodes.length} postcodes. Free to download.</p><p class="s" style="color:#fff;font-size:46px;margin-top:50px"><b>assuredestates.co.uk</b><br>Press "Free market report"</p>${foot("Estate agency and property auction house for Staffordshire and the Midlands", "white")}</div>`,
];
await Promise.all(slides.map(async (s, i) => {
  const q = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await q.setContent(`<!DOCTYPE html><meta charset="utf-8"><style>${sc}</style>${s}`); await q.evaluate(() => document.fonts.ready);
  const over = await q.evaluate(() => document.querySelector(".in").scrollHeight - 1350); if (over > 0) console.log(`Picture ${i + 1} is ${over}px too tall`);
  await q.screenshot({ path: `${out}/post-${i + 1}.jpg`, type: "jpeg", quality: 92 });
}));
await b.close();
fs.writeFileSync(`${out}/caption.txt`, `${fill(w.caption)}\n\n${w.hashtags}\n`);
console.log(file, Math.round(fs.statSync(`${out}/${file}`).size / 1024) + " KB", `| ${all.offer_pct}% under offer, ${all.months} months, ${gbp(gap)} more a month`);
