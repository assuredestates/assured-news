// Makes the one-page PDF and the social pictures for a weekly market report.
// Usage: node tools/weekly-report/pack.mjs <week.json> <output folder>   (run weekly.py first; needs Playwright)
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { execSync } from "node:child_process";
const { chromium } = createRequire(execSync("npm root -g").toString().trim() + "/")("playwright");
const root = path.resolve(import.meta.dirname, "../..");
const [weekFile, out] = process.argv.slice(2);
const w = JSON.parse(fs.readFileSync(weekFile, "utf8"));
const MONTHS = "January February March April May June July August September October November December".split(" ");
const nice = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const slug = "midlands-property-market-report-" + nice(w.date).toLowerCase().replaceAll(" ", "-");
const art = JSON.parse(fs.readFileSync(`${root}/articles/${slug}.json`, "utf8"));
const sec = (id) => art.sections.find((s) => s.id === id);
const bars = (id) => sec(id).blocks.find((b) => b.bars).bars;
const stats = (id) => sec(id).blocks.find((b) => b.stats);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const rich = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
const share = (c) => Math.round((100 * w.postcodes[c][1]) / (w.postcodes[c][0] + w.postcodes[c][1]));
const SITE = "https://assuredestates.co.uk/fonts/ae/";
const font = async (f) => "data:font/woff2;base64," + Buffer.from(await (await fetch(SITE + f)).arrayBuffer()).toString("base64");
const [dm, fr] = [await font("dm-sans-v17-latin.woff2"), await font("fraunces-v40-latin.woff2")];
const photo = art.image ? "data:image/jpeg;base64," + Buffer.from(await (await fetch(art.image.url.replace("auto=format", "fm=jpg"))).arrayBuffer()).toString("base64") : "";
const svg = (c) => `<img class="logo" src="data:image/svg+xml;base64,${fs.readFileSync(import.meta.dirname + `/logo-${c}.svg`).toString("base64")}">`;
const base = `@font-face{font-family:DM;src:url(${dm});font-weight:300 700}@font-face{font-family:Fr;src:url(${fr});font-weight:300 600}
*{box-sizing:border-box;margin:0;padding:0}body{font-family:DM;color:#23262B;-webkit-print-color-adjust:exact}h1,h2,.big{font-family:Fr;font-weight:500;letter-spacing:-.02em;line-height:1.05}
.logo{display:block}`;
const chart = (c, cls = "") => { const top = c.max || Math.max(...c.rows.map((r) => r.value));
  return `<div class="ch ${cls}">${c.rows.map((r) => `<div class="r${r.hi ? " hi" : ""}"><span>${esc(r.label)}</span><u><em style="width:${(100 * r.value) / top}%"></em></u><b>${esc(r.text)}</b></div>`).join("")}</div>`; };
const srcHomes = `Source: PropertyData, ${nice(w.date)}`;
const srcRate = `Average two-year fix, 25-year repayment loan. Source: Rightmove, ${nice(w.mortgage.date)}`;
const m = stats("mortgages").stats, num = (t) => Number(t.replace(/[^\d]/g, "")), gap = "£" + (num(m[0].value) - num(m[1].value));
const mBars = { rows: [{ label: "Now", value: num(m[0].value), text: m[0].value, hi: true }, { label: "A year ago", value: num(m[1].value), text: m[1].value }] };
const cBars = { rows: [{ label: `${w.contrast.a[0]} ${w.contrast.a[1]}`, value: share(w.contrast.a[0]), text: share(w.contrast.a[0]) + "%", hi: true }, { label: `${w.contrast.b[0]} ${w.contrast.b[1]}`, value: share(w.contrast.b[0]), text: share(w.contrast.b[0]) + "%" }] };

const css = base + `body{width:1080px;height:1350px;position:relative;background:#FBF7F2;overflow:hidden}
.in{position:absolute;inset:0;padding:84px 84px 76px;display:flex;flex-direction:column}
.k{font-size:27px;font-weight:600;padding-top:20px;border-top:10px solid #F47B20;align-self:flex-start;margin-bottom:34px}
h1{font-size:92px}.s{font-size:37px;line-height:1.35;margin-top:26px;color:#4A4F57}.f{margin-top:auto;display:flex;justify-content:space-between;align-items:flex-end;gap:40px;font-size:23px;line-height:1.35;color:#5C6067}.f .logo{width:158px;flex:none}
.ch{margin-top:54px}.ch .r{display:grid;grid-template-columns:350px 1fr 90px;align-items:center;gap:20px;font-size:32px;margin-bottom:32px;white-space:nowrap}.ch u{display:block;height:54px;text-decoration:none}.ch em{display:block;height:100%;background:#A9ABAE;border-radius:0 4px 4px 0}.ch .hi em{background:#F47B20}.ch b{text-align:right}.ch .hi span{font-weight:700}
.ch.tall .r{grid-template-columns:1fr auto;gap:12px 20px;font-size:38px;margin-bottom:46px}.ch.tall u{grid-column:1/-1;grid-row:2;height:84px}.ch.tall b{font-size:52px}
.ch.huge{margin-top:80px}.ch.huge u{height:150px}.ch.huge b{font-size:84px}.big{font-size:330px;margin:4px 0 0 -10px}.cover{color:#fff}.cover>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.cover .sh{position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,22,26,.35),rgba(20,22,26,.1) 30%,rgba(20,22,26,.93) 78%)}.cover h1{font-size:140px}.cover .s,.cover .f{color:#fff}.cover .f{margin-top:52px}.cover .k{margin-top:auto}
.dark{background:#23262B;color:#fff}.dark .s,.dark .f{color:#D9DADC}.dark em{background:#7E838A!important}.dark .hi em{background:#F47B20!important}`;
const foot = (t, c = "graphite") => `<div class="f"><span>${esc(t)}</span>${svg(c)}</div>`;
const slides = [
  `<body class="cover">${photo ? `<img src="${photo}">` : ""}<div class="sh"></div><div class="in"><div class="k">Midlands market, ${nice(w.date)}</div><h1>${esc(w.headline)}</h1><p class="s">${esc(w.summary)}</p>${foot(srcHomes, "white")}</div>`,
  `<body><div class="in"><div class="k">Homes under offer, % of those on the market</div><h1>${esc(w.headings.towns)}</h1>${chart(bars("week")[0])}${foot(srcHomes + ". Birmingham: eight busiest postcodes")}</div>`,
  `<body class="dark"><div class="in"><div class="k">Mortgages</div><div class="big">${gap}</div><p class="s">That is how much more a £200,000 mortgage costs <b>each month</b> than a year ago.</p>${chart(mBars, "tall")}${foot(srcRate, "white")}</div>`,
  `<body><div class="in"><div class="k">Homes under offer, % of those on the market</div><h1>${esc(w.contrast.title)}</h1><p class="s">${esc(w.contrast.text)}</p>${chart(cBars, "tall huge")}${foot(srcHomes)}</div>`,
  `<body class="dark"><div class="in"><div class="k">Your street</div><h1 style="font-size:190px;margin-top:40px">What is yours worth?</h1><p class="s">Get a first figure online in minutes, or book a free visit.</p><p class="s" style="color:#fff;font-size:52px;margin-top:80px"><b>assuredestates.co.uk</b><br>Call or WhatsApp <b>0121 815 0208</b></p>${foot("Estate agency and property auction house for Staffordshire and the Midlands", "white")}</div>`,
];

const pdfCss = base + `@page{size:A4;margin:0}body{width:210mm;height:297mm;padding:10mm 15mm 8mm;overflow:hidden;background:#fff;font-size:10.5pt;line-height:1.4;display:flex;flex-direction:column}
.top{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:.5mm solid #23262B;padding-bottom:4mm;font-size:9.5pt}.top .logo{width:27mm}
.hero{display:grid;grid-template-columns:1fr 72mm;gap:8mm;margin:4mm 0;align-items:center}.hero h1{font-size:35pt}.hero p{font-size:12.5pt;margin-top:4mm;color:#4A4F57}.hero img{width:72mm;height:37mm;object-fit:cover;display:block}
h2{font-size:14pt;border-top:1.2mm solid #F47B20;padding-top:2.5mm;line-height:1.12}.u{font-size:8.5pt;color:#5C6067;margin:1mm 0 3mm}.g{display:grid;grid-template-columns:1fr 1fr;gap:3.5mm 9mm}
.ch .r{display:grid;grid-template-columns:43mm 1fr 10mm;gap:2mm;align-items:center;font-size:9.5pt;margin-bottom:1.7mm}.ch u{display:block;height:3.6mm}.ch em{display:block;height:100%;background:#A9ABAE;border-radius:0 .6mm .6mm 0}.ch .hi em{background:#F47B20}.ch b{text-align:right}.ch.wide .r{grid-template-columns:25mm 1fr 30mm}
.two{display:grid;grid-template-columns:1fr 1fr;gap:3mm}.two div{background:#F7F3ED;padding:3mm 4mm}.two .hi{background:#23262B;color:#fff}.two .big{display:block;font-size:22pt}.two span{font-size:9pt}
ul{padding-left:4.5mm}li{margin-bottom:1.5mm}.cta{margin-top:auto;background:#23262B;color:#fff;padding:4mm 6mm;display:flex;justify-content:space-between;align-items:center;font-size:11pt}.cta .big{font-size:17pt}.src{font-size:7.5pt;color:#5C6067;margin-top:3mm;line-height:1.35}`;
const duo = (id) => `<div class="two">${stats(id).stats.map((x) => `<div class="${x.hi ? "hi" : ""}"><b class="big">${esc(x.value)}</b><span>${esc(x.label)}</span></div>`).join("")}</div><p class="u" style="margin-top:2mm">${esc(stats(id).note_text)}</p>`;
const [hot, cold] = bars("postcodes");
const pdf = `<body><div class="top"><span>Midlands property market report<br><b>${nice(w.date)}</b></span>${svg("graphite")}</div>
<div class="hero"${photo ? "" : ' style="grid-template-columns:1fr"'}><div><h1>${esc(w.headline)}</h1><p>${esc(w.summary)}</p></div>${photo ? `<img src="${photo}">` : ""}</div>
<div class="g"><div><h2>${esc(w.headings.towns)}</h2><p class="u">Homes under offer, % of those on the market</p>${chart(bars("week")[0])}</div>
<div><h2>${esc(w.headings.postcodes)}</h2><p class="u">Homes under offer, %, busiest and quietest postcodes</p>${chart({ max: hot.max, rows: [...hot.rows, ...cold.rows] })}</div>
<div><h2>${esc(w.headings.speed)}</h2><div style="height:2mm"></div>${duo("speed")}</div><div><h2>${esc(sec("mortgages").heading)}</h2><div style="height:2mm"></div>${duo("mortgages")}</div>
<div><h2>${esc(w.headings.focus)}</h2><p class="u">Typical sold price and change in a year</p>${chart({ rows: bars("focus")[0].rows.map((x) => ({ ...x, text: `${x.text}, ${x.note.split(" ")[0]}` })) }, "wide")}<p class="u">${esc(w.focus_note || "")}</p></div>
<div><h2>${esc(w.headings.selling)}</h2><div style="height:2mm"></div><ul>${w.selling.map((x) => `<li>${rich(x)}</li>`).join("")}</ul></div></div>
<div class="cta"><span class="big">What is yours worth?</span><span><b>assuredestates.co.uk</b><br>Call or WhatsApp 0121 815 0208</span></div>
<p class="src">Sources: PropertyData (${nice(w.date)}); Rightmove (mortgage rates ${nice(w.mortgage.date)}); HM Land Registry Price Paid Data, Crown copyright, Open Government Licence v3.0. Birmingham covers its eight busiest postcodes. General information, not financial advice. Assured Estates Group Limited, trading as Assured Estates.</p>`;

fs.mkdirSync(out, { recursive: true });
const b = await chromium.launch();
await Promise.all([...slides.map(async (h, i) => {
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.setContent(`<!DOCTYPE html><meta charset="utf-8"><style>${css}</style>${h}`); await p.evaluate(() => document.fonts.ready);
  const over = await p.evaluate(() => document.querySelector(".in").scrollHeight - 1350); if (over > 0) console.log(`Slide ${i + 1} is ${over}px too tall`);
  await p.screenshot({ path: `${out}/post-${i + 1}.jpg`, quality: 92 });
}), (async () => {
  const p = await b.newPage(); await p.setContent(`<!DOCTYPE html><meta charset="utf-8"><style>${pdfCss}</style>${pdf}`); await p.evaluate(() => document.fonts.ready);
  const tall = await p.evaluate(() => Math.round(document.querySelector(".src").getBoundingClientRect().bottom - (297 - 5) * 96 / 25.4)); if (tall > 0) console.log(`PDF is ${tall}px too tall for one page`);
  await p.pdf({ path: `${out}/${slug}.pdf`, preferCSSPageSize: true, printBackground: true });
})()]);
await b.close();
fs.writeFileSync(`${out}/caption.txt`, `${w.caption}\n\n${w.hashtags}\n`);
