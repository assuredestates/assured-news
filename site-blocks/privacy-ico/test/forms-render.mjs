// PI_ONLY=forms node test/forms-render.mjs <transformed dir> <saved dir> <shots dir> <cache dir>
// Renders the forms the forms part changes, in Chromium at 390 and 1440 px wide, and screenshots them to
// <shots dir>/forms-<name>-<width>.png. The document is the transformed saved page; same-origin files come from the
// live site (GET only, one at a time, 0.35 s apart, kept in <cache dir>); /_po2/*.js goes through piFormsAsset, as
// block.js would do once wired; every other host is aborted; any non-GET request is answered here and never sent.
// Each page is also rendered untransformed, so console errors can be compared: the part must add none.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [out, saved, shots, cache] = process.argv.slice(2);
mkdirSync(shots, { recursive: true }); mkdirSync(cache, { recursive: true });
const code = readFileSync(new URL("../dist/only-forms.js", import.meta.url), "utf8");
const F = new Function("PI_INNER", code.replace(/^export default /m, "const __X = ") + "\nreturn { piFormsAsset };")({ fetch() {} });
const ORIGIN = "https://assuredestates.co.uk";
let last = 0, chain = Promise.resolve();
// One live GET at a time, at least 0.35 s apart; results kept on disk.
function liveGet(route, url) {
  const key = createHash("sha1").update(url).digest("hex"), f = cache + "/" + key;
  if (existsSync(f + ".json")) {
    const m = JSON.parse(readFileSync(f + ".json", "utf8"));
    return Promise.resolve({ status: m.status, headers: m.headers, body: readFileSync(f) });
  }
  const job = chain.then(async () => {
    const wait = last + 350 - Date.now(); if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    last = Date.now();
    const r = await route.fetch({ method: "GET", maxRedirects: 0, timeout: 20000 });
    const body = await r.body(), headers = r.headers();
    delete headers["content-encoding"]; delete headers["content-length"];
    writeFileSync(f, body); writeFileSync(f + ".json", JSON.stringify({ url, status: r.status(), headers }));
    return { status: r.status(), headers, body };
  });
  chain = job.catch(() => {});
  return job;
}
const PAGES = [
  // name, path, file, what to screenshot, setup
  ["register-buyer", "/register", "_register.html", "#f-buyer"],
  ["register-tabs", "/register", "_register.html", ".rg-tabs"],
  ["register-seller", "/register", "_register.html", "#f-seller .rg-consent", async (p) => { await p.click('.rg-tab[data-t="seller"]'); }],
  ["contact", "/contact", "_contact.html", ".aec-priv"],
  ["sell", "/sell", "_sell.html", "form:has-text('No obligation')"],
  ["probate", "/probate-property-auction", "_probate-property-auction.html", "form:has-text('Executors and solicitors')"],
  ["instant-valuation", "/instant-valuation", "_instant-valuation.html", "#iv-2", async (p) => { await p.evaluate(() => { const f = document.getElementById("iv-2"); f.hidden = false; const o = document.getElementById("iv-1"); if (o) o.hidden = true; }); }],
  ["auctions", "/auctions", "_auctions.html", "#gf"],
  ["home", "/", "__.html", "#gf"],
  ["buy", "/buy", "_buy.html", "#gf"],
];
const IGNORE = /Failed to load resource|net::ERR_FAILED|ERR_BLOCKED|status of 4\d\d|status of 5\d\d/;
const browser = await chromium.launch();
const report = [];
for (const [name, path, file, sel, setup] of PAGES) {
  for (const variant of ["new", "old"]) {
    const html = readFileSync((variant === "new" ? out : saved) + "/" + file, "utf8");
    for (const width of variant === "new" ? [390, 1440] : [1440]) {
      const ctx = await browser.newContext({ viewport: { width, height: width < 600 ? 844 : 900 }, deviceScaleFactor: 1, serviceWorkers: "block" });
      await ctx.route("**/*", async (route) => {
        const req = route.request(), u = req.url();
        if (!u.startsWith(ORIGIN + "/")) return route.abort();
        // Photos are not needed for the form screenshots: kept off to send fewer requests to the live site.
        if (req.resourceType() === "image" || req.resourceType() === "media") return route.abort();
        if (req.method() !== "GET") return route.fulfill({ status: 204, body: "" });
        const p = new URL(u).pathname;
        if (req.resourceType() === "document" && p === path) return route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: html });
        try {
          const r = await liveGet(route, u);
          let body = r.body;
          if (variant === "new" && /^\/_po2\/[^/]+\.js$/.test(p)) body = Buffer.from(F.piFormsAsset(body.toString("utf8"), p), "utf8");
          return route.fulfill({ status: r.status, headers: r.headers, body });
        } catch (e) { return route.abort(); }
      });
      const page = await ctx.newPage();
      const errors = [];
      page.on("console", (m) => { if (m.type() === "error" && !IGNORE.test(m.text())) errors.push("console: " + m.text().slice(0, 200)); });
      page.on("pageerror", (e) => errors.push("pageerror: " + String(e.message).slice(0, 200)));
      try {
        await page.goto(ORIGIN + path, { waitUntil: "load", timeout: 120000 });
        await page.waitForTimeout(2500);
        if (setup) await setup(page);
        await page.waitForTimeout(300);
        const el = page.locator(sel).first();
        await el.scrollIntoViewIfNeeded();
        const text = (await el.innerText()).replace(/\s+/g, " ").trim();
        if (variant === "new") await el.screenshot({ path: shots + "/forms-" + name + "-" + width + ".png" });
        const box = await el.boundingBox();
        report.push({ name, variant, width, errors, box: box && [Math.round(box.width), Math.round(box.height)], text: text.slice(-330) });
      } catch (e) { report.push({ name, variant, width, errors: errors.concat("run: " + e.message.slice(0, 200)) }); }
      await ctx.close();
    }
  }
}
await browser.close();
let bad = 0;
for (const r of report) {
  const old = report.find((x) => x.name === r.name && x.variant === "old");
  const extra = r.variant === "new" ? r.errors.filter((e) => !(old && old.errors.includes(e))) : [];
  if (extra.length) bad++;
  console.log(r.variant, r.width, r.name, r.box ? r.box.join("x") : "-", "errors", r.errors.length, extra.length ? "NEW ERRORS " + JSON.stringify(extra) : "", "\n   ", r.text || "");
}
console.log("renders", report.length, "with new console errors", bad);
process.exit(bad ? 1 : 0);
