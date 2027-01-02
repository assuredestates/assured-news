// Loads the live pages with this block applied on the way through (nothing is published), presses things and takes pictures.
// node preview.mjs <out folder> [width ...]
import fs from "node:fs"; import { createRequire } from "node:module";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const out = process.argv[2], widths = process.argv.slice(3).map(Number); if (!widths.length) widths.push(1440, 390);
const src = fs.readFileSync(new URL("./block.js", import.meta.url), "utf8").replace("export default Object.assign({}, SQ_PREV, {", "const SQ_OUT = Object.assign({}, {}, {");
const { sqPage: put } = new Function(src + "\nreturn { sqPage };")();
// The live page already carries an older copy of this calculator: take that out first, so the copy here is the one tested.
const strip = (h) => h.replace(/<style id="sq-css">[\s\S]*?<\/style>/, "").replace(/<span id="gc"[^>]*><\/span><section class="sq"[\s\S]*?<\/section><script>\(function SQ_CLIENT[\s\S]*?<\/script>/, '<section class="gc" id="gc" data-k="sdlt"></section>').replace(/<section class="sq"[\s\S]*?<\/section><script>\(function SQ_CLIENT[\s\S]*?<\/script>/, "");
const sqPage = (h, path) => put(strip(h), path);
const LIVE = process.env.LIVE === "1", S = "https://assuredestates.co.uk";
const pages = ["/calculators/stamp-duty-calculator", "/guides/stamp-duty-in-england", "/guides/first-time-buyer-guide", "/guides/leasehold-flats-extra-checks", "/guides/choosing-the-right-survey", "/guides/conveyancing-for-buyers", "/guides/how-to-buy-a-house-step-by-step", "/guides/buying-a-rural-home-in-staffordshire", "/guides/buying-a-home-in-stoke-on-trent", "/guides/commercial-property-costs-tax-and-checks", "/lettings/guides/stamp-duty-buy-to-let-second-property", "/guides/buying-commercial-property-use-classes-and-leases", "/lettings/guides/buy-to-let-limited-company-or-own-name", "/calculators", "/buy"];
const b = await chromium.launch({ proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined });
let bad = 0; const no = (...a) => { bad++; console.log("FAIL", ...a); };
async function one(w, path, c) {
  const p = await c.newPage(), errs = []; p.on("pageerror", (e) => errs.push(e.message));
  if (!LIVE) await p.route((u) => u.origin === S && u.pathname === path, async (r) => { const q = await r.fetch(); const h = await q.text(), n = sqPage(h, path); if (n === h) no(path, "block changed nothing"); await r.fulfill({ response: q, body: n }); });
  await p.goto(S + path, { waitUntil: "domcontentloaded", timeout: 40000 }); await p.waitForTimeout(3000);
  const r = await p.evaluate(() => ({ sq: document.querySelectorAll(".sq").length, over: document.documentElement.scrollWidth - innerWidth, out: (document.querySelector("#sq-out") || {}).textContent, h1: document.querySelectorAll("h1").length, link: !!document.querySelector('.sq-link,[href*="stamp-duty-calculator"]'), dup: [...document.querySelectorAll("[id]")].map((e) => e.id).filter((x, i, a) => a.indexOf(x) !== i).filter((x) => /^(sq|sdlt|gc)/.test(x)), tall: [...document.querySelectorAll(".sq button,.sq a.sq-go")].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 43).length, wide: [...document.querySelectorAll(".sq *")].filter((e) => e.offsetParent && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX === "visible" && e.clientWidth).map((e) => e.className || e.tagName).slice(0, 5) }));
  console.log(w, path, JSON.stringify(r)); if (errs.length || r.over > 0 || r.dup.length || r.tall || r.h1 !== 1) no(w, path, errs.join("|"));
  const name = path.split("/").pop() + "-" + w;
  await p.addStyleTag({ content: "#gt-bar,[id*=cookie],[class*=cookie],.ck-bar,elevenlabs-convai,header,#ae-h4,.ae-h4{visibility:hidden!important}" }); await p.getByRole("button", { name: "No thanks" }).click({ timeout: 1500 }).catch(() => {});
  if (r.sq) await p.locator(".sq").screenshot({ path: out + "/" + name + ".png" }); else { const l = p.locator('.sq-link,#stamp-duty').first(); if (await l.isVisible()) await l.screenshot({ path: out + "/" + name + ".png" }); }
  if (path === pages[0]) {
    const tap = (k, v) => p.locator(`.sq button[data-sq="${k}"][data-v="${v}"]`).click(), val = () => p.locator("#sq-out").textContent(), is = async (n, want) => { const g = await val(); if (g !== want) no(w, n, g, want); else console.log("ok", n, g); };
    await is("starts", "\u00a32,500"); await p.fill("#sq-price", "600000"); await tap("who", "co"); await is("company", "\u00a350,000"); await tap("biz", "0"); await is("company, 17%", "\u00a3102,000"); await tap("nr", "1"); await is("and non-UK", "\u00a3114,000"); await tap("nr", "0");
    await tap("who", "add"); await tap("rep", "later"); await p.selectOption("#sq-dd", "31"); await p.selectOption("#sq-dm", "2"); await p.selectOption("#sq-dy", "2027"); if (await p.inputValue("#sq-dd") !== "28") no("31 February not corrected"); await p.selectOption("#sq-dd", "2"); const say = await p.locator(".sq-r").innerText(); if (!/claim back \u00a330,000/.test(say) || !/16 February 2027/.test(say)) no("claim back / due date", say);
    await p.locator(".sq").screenshot({ path: out + "/add-" + w + ".png" });
    await tap("use", "com"); await p.fill("#sq-price", "400000"); await is("shop", "\u00a39,500"); await tap("vat", "1"); await is("shop with VAT", "\u00a313,500"); await tap("vat", "0");
    await p.locator(".sq-fine summary").click(); await tap("lease", "1"); await p.fill("#sq-rent", "30000"); await is("shop, new lease", "\u00a310,494"); await p.locator(".sq").screenshot({ path: out + "/com-" + w + ".png" });
    await tap("at", "wal"); await is("shop in Wales", "\u00a37,750"); await tap("use", "home"); await tap("who", "home"); await p.fill("#sq-price", "300000"); await is("home in Wales", "\u00a34,500"); await tap("at", "sco"); await is("home in Scotland", "\u00a34,600");
    await p.evaluate(() => { const r = document.querySelector("#sq-r"); r.value = 500000; r.dispatchEvent(new Event("input", { bubbles: true })); }); await tap("at", "eng"); await tap("lease", "0"); await is("slider to 500k", "\u00a315,000");
    const tw = await p.evaluate(() => [...document.querySelectorAll(".sq-tw")].map((e) => e.scrollWidth - e.clientWidth)); console.log("tables overflow", tw.join()); await p.locator("article").first().screenshot({ path: out + "/article-" + w + ".png" });
    const p2 = await c.newPage(); if (!LIVE) await p2.route((u) => u.origin === S && u.pathname === path, async (r) => { const q = await r.fetch(); await r.fulfill({ response: q, body: sqPage(await q.text(), path) }); });
    await p2.goto(S + path + "?at=eng&use=com&price=400000&lease=1&rent=30000&years=10", { waitUntil: "domcontentloaded" }); await p2.waitForTimeout(2500); const g = await p2.locator("#sq-out").textContent(); if (g !== "\u00a310,494") no("shared link", g); else console.log("ok shared link", g); await p2.close();
  }
  await p.close();
}
for (const w of widths) { const c = await b.newContext({ viewport: { width: w, height: 900 }, ignoreHTTPSErrors: true, reducedMotion: "reduce", serviceWorkers: "block" }); const q = pages.filter((x) => !process.env.ONLY || x.includes(process.env.ONLY)); await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const x = q.shift(); try { await one(w, x, c); } catch (e) { no(w, x, e.message.slice(0, 300)); } } })); await c.close(); }
await b.close(); console.log(bad ? bad + " problems" : "all clean"); process.exit(bad ? 1 : 0);
