// node harness/live.mjs   Checks the LIVE site after a deploy, at computer and iPhone sizes. Nothing is sent:
// every POST to the site is caught and answered here, and the form is never submitted.
import fs from "node:fs";
import { chromium, devices, ORIGIN } from "./lib.mjs";
const PAGES = ["/", "/estate-agents-stoke-on-trent", "/property-auction-stoke-on-trent", "/buy", "/auctions", "/fees", "/about", "/sell", "/contact",
  "/calculators", "/calculators/stamp-duty-calculator", "/calculators/cost-of-selling-a-house", "/calculators/auction-or-estate-agent",
  "/calculators/auction-buying-costs", "/calculators/rental-yield-calculator", "/instant-valuation", "/price-guide", "/guides/", "/glossary",
  "/market-reports", "/house-prices/stoke-on-trent", "/house-prices/st4", "/landlords-and-investors", "/estate-agency", "/news"];
const WANT = { "stamp-duty-calculator": ["#gc-out", "£2,500"], "cost-of-selling-a-house": ["#gc-out", "£245,800"], "auction-or-estate-agent": ["#gc-om", "£197,600"], "auction-buying-costs": ["#gc-out", "£17,700"] };
fs.mkdirSync("shots/live", { recursive: true });
const browser = await chromium.launch();
let bad = 0;
const posts = [];
for (const mode of ["computer", "iphone"]) {
  const context = await browser.newContext(mode === "iphone" ? { ...devices["iPhone 14"], deviceScaleFactor: 1 } : { viewport: { width: 1440, height: 900 } });
  await context.route(/\.(mp4|webm|mov)(\?|$)/, (r) => r.abort());
  await context.route(ORIGIN + "/**", (route) => {
    const req = route.request();
    if (req.method() !== "POST") return route.continue();
    posts.push(new URL(req.url()).pathname);
    return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) });
  });
  for (const path of PAGES) {
    const page = await context.newPage(), errs = [];
    page.on("pageerror", (e) => errs.push(e.message));
    const res = await page.goto(ORIGIN + path, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForLoadState("load", { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const r = await page.evaluate(() => {
      const n = (s) => document.querySelectorAll(s).length, de = document.documentElement;
      const f = document.getElementById("gf-form"), fr = f ? f.getBoundingClientRect() : null;
      const ids = {}; document.querySelectorAll("[id]").forEach((e) => (ids[e.id] = (ids[e.id] || 0) + 1));
      return { h1: n("h1"), side: de.scrollWidth - de.clientWidth, form: n("#gf-form"), formW: fr ? Math.round(fr.width) : 0, calc: n("#gc"), band: n(".gl-band"), qa: n("#gr-qa"), rel: n("#gr-rel"),
        dup: Object.keys(ids).filter((k) => ids[k] > 1 && /^g[fclqvr]/.test(k)), header: n("header"), footer: n("footer") };
    });
    const notes = [];
    if (res.status() !== 200) notes.push("status " + res.status());
    if (r.h1 !== 1) notes.push("h1 x" + r.h1);
    if (r.side > 1) notes.push("sideways " + r.side);
    if (errs.length) notes.push("errors: " + errs.join(" | ").slice(0, 200));
    if (r.dup.length) notes.push("duplicate ids " + r.dup.join(","));
    if (!r.header || !r.footer) notes.push("header/footer missing");
    const slug = path.split("/").pop();
    if (WANT[slug]) { const got = ((await page.locator(WANT[slug][0]).textContent()) || "").trim(); if (got !== WANT[slug][1]) notes.push("calculator shows " + got + ", wanted " + WANT[slug][1]); }
    if (path === "/estate-agents-stoke-on-trent") {
      const before = page.url();
      await page.locator('a[href="/sell#form"]:visible').first().click(); await page.waitForTimeout(1200);
      const inView = await page.evaluate(() => { const b = document.getElementById("gf-form").getBoundingClientRect(); return b.top < innerHeight && b.bottom > 0; });
      if (page.url().split("#")[0] !== before.split("#")[0] || !inView) notes.push("valuation link did not stay on the page (" + page.url() + ", in view " + inView + ")");
      await page.fill("#gf-form input[name=name]", "Test Only").catch(() => notes.push("name box not fillable"));
      await page.screenshot({ path: `shots/live/town-${mode}.jpg`, quality: 70, type: "jpeg" });
    }
    if (path === "/calculators/stamp-duty-calculator" || path === "/") await page.screenshot({ path: `shots/live/${slug || "home"}-${mode}.jpg`, quality: 70, type: "jpeg" });
    if (notes.length) bad++;
    console.log(mode.padEnd(8), path.padEnd(44), `form=${r.form}(${r.formW}px) calc=${r.calc} band=${r.band} qa=${r.qa} rel=${r.rel}`, notes.length ? "PROBLEM: " + notes.join("; ") : "ok");
    await page.close();
  }
  await context.close();
}
await browser.close();
console.log(bad ? bad + " page loads with problems" : "all clean", "| posts caught:", posts.length ? posts.join(",") : "none");
