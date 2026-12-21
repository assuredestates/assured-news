// Pictures of each part on the REAL live pages, with the data script added the way the main Worker's Data hook will
// add it, and every /ae-data answer replaced by made-up example figures. Nothing is sent from the site's forms:
// /register/submit and the valuation endpoints are answered here, and visitor counting (Umami) is blocked.
//   node harness/preview.mjs <out folder> [only-name]
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let pw; try { pw = require("playwright"); } catch (e) { pw = require("/opt/node22/lib/node_modules/playwright"); }
const { chromium } = pw;
import { mkdirSync, readFileSync } from "node:fs";
const out = process.argv[2] || "/tmp/ad-preview";
const only = process.argv[3] || "";
mkdirSync(out, { recursive: true });
const SITE_JS = 'window.__aeDataOn=["rates","address","epc","street","broadband"];\n' + readFileSync(new URL("../src/site.browser.js", import.meta.url), "utf8");
const EX = {
  rates: { bank: { rate: 4, since: "2026-11-05", prev: 3.75, asOf: "2026-12-18", next: "2027-02-04" }, fix2: { rate: 4.33, month: "2026-11" }, fix5: { rate: 4.41, month: "2026-11" } },
  street: { name: "Birks Street", n: 24, counts: { A: 0, B: 1, C: 5, D: 11, E: 5, F: 2, G: 0 }, first: "2011", last: "2026" },
  town: { name: "Stoke-on-Trent", homes: 2417, postcodes: 170, districts: 17, gig: 71, ultra: 74, sf: 97, med: 1000, top: 1800 },
  district: { name: "ST4", homes: 162, postcodes: 10, districts: 1, gig: 64, ultra: 68, sf: 98, med: 1000, top: 1000 },
  home: { band: "D", date: "2019-03-12", until: "2029-03-12", expired: false, potential: "B", area: 84, cert: "0000-0000-0000-0000-0000" },
  hits: { hits: [
    { id: "paf_1", s: "1 Sample Street, Stoke-on-Trent, ST4" }, { id: "paf_2", s: "3 Sample Street, Stoke-on-Trent, ST4" },
    { id: "paf_3", s: "5 Sample Street, Stoke-on-Trent, ST4" }, { id: "paf_4", s: "Flat 1, 7 Sample Street, Stoke-on-Trent, ST4" } ] },
  got: { line1: "1 Sample Street", line2: "", line3: "", town: "STOKE-ON-TRENT", postcode: "ST4 9ZZ", uprn: "1" },
  estimate: { ok: true, src: "pd", est: { lo: 118000, hi: 142000, mid: 130000, n: 9, months: 12, conf: "Good match", beds: 0, comps: [] } },
};
async function wire(page) {
  await page.addInitScript(() => {
    // Stand-in for Cloudflare's security check so the valuation steps can be walked through.
    window.turnstile = { render: (el, o) => { setTimeout(() => o.callback && o.callback("tok"), 30); return 1; }, reset() {}, remove() {}, getResponse() { return "tok"; } };
    window.__aeLbTsJs = 1;
  });
  await page.route("**/*", async (route) => {
    const req = route.request(), u = new URL(req.url());
    if (/umami|google-analytics|googletagmanager|challenges\.cloudflare\.com/.test(u.host)) return route.abort();
    if (u.host.endsWith("assuredestates.co.uk")) {
      const p = u.pathname;
      const j = (o, s = 200) => route.fulfill({ status: s, contentType: "application/json", body: JSON.stringify(o) });
      if (p === "/register/submit" || p.startsWith("/instant-valuation/email")) return j({ ok: true });
      if (p.startsWith("/instant-valuation/estimate")) return j(EX.estimate);
      if (p === "/ae-data/site.js") return route.fulfill({ status: 200, contentType: "application/javascript", body: SITE_JS });
      if (p === "/ae-data/rates.json") return j(EX.rates);
      if (p === "/ae-data/epc/street") return j(EX.street);
      if (p === "/ae-data/epc/home") return j(EX.home);
      if (p === "/ae-data/address/find") return j(EX.hits);
      if (p === "/ae-data/address/get") return j(EX.got);
      if (p === "/ae-data/broadband") return j(/house-prices/.test(u.searchParams.get("p")) ? EX.district : EX.town);
      if (req.resourceType() === "document") {
        const r = await route.fetch();
        let body = await r.text();
        body = body.replace(/<\/body>/i, '<script src="/ae-data/site.js" defer></script></body>');
        return route.fulfill({ response: r, body, headers: Object.assign({}, r.headers(), { "content-length": String(Buffer.byteLength(body)) }) });
      }
    }
    return route.continue();
  });
}
const base = "https://assuredestates.co.uk";
async function shotOf(page, sel, file, pad = 24) {
  const el = await page.$(sel);
  if (!el) { console.log("MISSING", sel, file); return false; }
  await el.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  const b = await el.boundingBox();
  const vw = page.viewportSize().width;
  const y = Math.max(0, b.y - pad - 90);
  await page.evaluate(() => { document.querySelectorAll("header, .nv, .hx, [class*=sticky]").forEach((h) => { if (getComputedStyle(h).position === "fixed" || getComputedStyle(h).position === "sticky") h.style.visibility = "hidden"; }); document.querySelectorAll("a").forEach((x) => { if (/^skip to/i.test(x.textContent.trim())) x.style.display = "none"; }); });
  await page.screenshot({ path: out + "/" + file, clip: { x: 0, y: b.y - pad + (await page.evaluate(() => window.scrollY)), width: vw, height: Math.min(b.height + pad * 2, 2400) }, fullPage: true, type: "jpeg", quality: 82 });
  console.log("saved", file);
  return true;
}
const jobs = {
  async calc(browser, w) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } }); await wire(page);
    await page.goto(base + "/calculators", { waitUntil: "networkidle" }); await page.waitForTimeout(800);
    const v = await page.$eval("#mg-r", (e) => e.value);
    console.log("rate box now", v);
    await shotOf(page, "#mortgage", "rates-calculator-" + w + ".jpg");
    await page.close();
  },
  async news(browser, w) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } }); await wire(page);
    await page.goto(base + "/news/2026-12-20", { waitUntil: "networkidle" }); await page.waitForTimeout(800);
    await shotOf(page, "#ae-news-rate", "rates-news-" + w + ".jpg", 160);
    await page.close();
  },
  async street(browser, w) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } }); await wire(page);
    await page.goto(base + "/house-prices/st4/birks-street", { waitUntil: "networkidle" }); await page.waitForTimeout(800);
    await shotOf(page, "section.ae-d", "epc-street-" + w + ".jpg");
    await page.close();
  },
  async town(browser, w) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } }); await wire(page);
    await page.goto(base + "/estate-agents-stoke-on-trent", { waitUntil: "networkidle" }); await page.waitForTimeout(800);
    await shotOf(page, ".ae-d", "broadband-town-" + w + ".jpg");
    await page.close();
  },
  async report(browser, w) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } }); await wire(page);
    await page.goto(base + "/house-prices/st4", { waitUntil: "networkidle" }); await page.waitForTimeout(800);
    await page.evaluate(() => { const d = document.querySelector("details.ae-d"); if (d) d.open = true; });
    await shotOf(page, ".ae-d", "broadband-report-" + w + ".jpg");
    await page.close();
  },
  async address(browser, w) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } }); await wire(page);
    await page.goto(base + "/estate-agents-stoke-on-trent", { waitUntil: "networkidle" }); await page.waitForTimeout(800);
    const inp = page.locator('#gf-form input[name="address"]').first();
    await inp.scrollIntoViewIfNeeded();
    await page.locator('#gf-form input[name="postcode"]').first().fill("ST4");
    await inp.click(); await inp.type("1 Sam", { delay: 40 }); await page.waitForTimeout(700);
    await shotOf(page, "#gf-form", "address-finder-" + w + ".jpg", 20);
    await page.locator(".ae-ac li[data-i='0']").first().click(); await page.waitForTimeout(500);
    console.log("filled:", await inp.inputValue(), "|", await page.locator('#gf-form input[name="postcode"]').first().inputValue());
    await shotOf(page, "#gf-form", "address-finder-picked-" + w + ".jpg", 20);
    await page.close();
  },
  async valuation(browser, w) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } }); await wire(page);
    await page.goto(base + "/instant-valuation", { waitUntil: "networkidle" }); await page.waitForTimeout(800);
    await page.fill("#iv-pc", "ST4 9ZZ");
    await page.click('#iv-type button[data-v="T"]'); await page.click('#iv-beds button[data-v="2"]');
    await page.click("#iv-1 button[type=submit]"); await page.waitForTimeout(600);
    await page.fill("#iv-name", "Sam Example"); await page.fill("#iv-phone", "07700900000"); await page.fill("#iv-email", "sam@example.com");
    await page.click("#iv-addr"); await page.type("#iv-addr", "1 Sam", { delay: 40 }); await page.waitForTimeout(700);
    await shotOf(page, "#iv-2", "address-finder-valuation-" + w + ".jpg", 20);
    await page.locator(".ae-ac li[data-i='0']").first().click(); await page.waitForTimeout(500);
    await page.selectOption("#iv-when", { index: 1 });
    await page.click("#iv-send"); await page.waitForTimeout(2500);
    await shotOf(page, "#iv-3", "epc-home-" + w + ".jpg", 20);
    await page.close();
  },
};
const browser = await chromium.launch();
for (const [name, fn] of Object.entries(jobs)) {
  if (only && only !== name) continue;
  for (const w of name === "valuation" || name === "address" ? [390, 1440] : [1440, 390]) {
    try { await fn(browser, w); } catch (e) { console.log("FAIL", name, w, String(e).slice(0, 300)); }
  }
}
await browser.close();
