// node harness/legal-render.mjs <dir of transformed pages> <shots dir> [tag]
// Renders the transformed /privacy, /cookies and /complaints in Chromium at 1440 and 390 px wide. The document is
// served from the given folder; same-origin assets (/_po2/..., images) come from the live site with GET only, one at
// a time, at least 0.3 s apart, cached in /home/user/pi/work/legal/cache; any other host is aborted; any non-GET to the
// site is aborted. Checks: no sideways scroll, headings and lists (nested list), TOC anchors, the statistics switch
// (localStorage "umami.disabled" and its text; storage blocked; JavaScript off), page errors and console errors.
// Prints JSON results; saves screenshots <shots>/legal-<page>-<width>.png. Also writes the visible text of the
// article of each page to <shots>/../work/legal/text-<page>.txt for the word-for-word comparison (legal-compare.mjs).
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const [dir, shots, tag = ""] = process.argv.slice(2);
const SITE = "https://assuredestates.co.uk";
// round 2: PI_LEGAL_CACHE / PI_LEGAL_TEXT move the GET cache and the text output
const CACHE = process.env.PI_LEGAL_CACHE || "/home/user/pi/work/legal/cache";
const TEXT_OUT = process.env.PI_LEGAL_TEXT || "/home/user/pi/work/legal";
mkdirSync(CACHE, { recursive: true }); mkdirSync(shots, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Same-origin asset cache: GET with curl, one at a time, 0.3 s apart.
let last = 0, queue = Promise.resolve(), live = 0;
function getAsset(url) {
  const key = createHash("sha1").update(url).digest("hex");
  const body = CACHE + "/" + key, meta = body + ".json";
  if (existsSync(meta)) return Promise.resolve({ ...JSON.parse(readFileSync(meta, "utf8")), body: readFileSync(body) });
  const job = queue.then(async () => {
    if (existsSync(meta)) return { ...JSON.parse(readFileSync(meta, "utf8")), body: readFileSync(body) };
    const wait = last + 350 - Date.now(); if (wait > 0) await sleep(wait);
    last = Date.now(); live++;
    let status = 0, ct = "application/octet-stream";
    try {
      const out = execFileSync("curl", ["-s", "-A", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36", "-o", body, "-w", "%{http_code} %{content_type}", url], { encoding: "utf8", timeout: 30000 });
      const sp = out.indexOf(" "); status = +out.slice(0, sp); ct = out.slice(sp + 1) || ct;
    } catch (e) { status = 0; writeFileSync(body, ""); }
    last = Date.now();
    const m = { status, ct }; writeFileSync(meta, JSON.stringify(m));
    return { ...m, body: readFileSync(body) };
  });
  queue = job.catch(() => {});
  return job;
}

async function setup(ctx, docs, log) {
  await ctx.route("**/*", async (route) => {
    const req = route.request(), u = req.url();
    let host = ""; try { host = new URL(u).host; } catch (e) {}
    if (host !== "assuredestates.co.uk") { log.aborted[host] = (log.aborted[host] || 0) + 1; return route.abort("blockedbyclient"); }
    if (req.method() !== "GET") { log.nonGet.push(req.method() + " " + u); return route.abort("blockedbyclient"); }
    const p = new URL(u).pathname;
    if (req.resourceType() === "document" && docs[p]) return route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: docs[p] });
    if (req.resourceType() === "document") { log.aborted["other-document " + p] = 1; return route.abort("blockedbyclient"); }
    const a = await getAsset(u);
    if (!a.status) return route.abort("failed");
    return route.fulfill({ status: a.status, contentType: a.ct, body: a.body });
  });
}

const PAGES = [["/privacy", "_privacy.html"], ["/cookies", "_cookies.html"], ["/complaints", "_complaints.html"]];
const docs = {};
for (const [p, f] of PAGES) docs[p] = readFileSync(dir + "/" + f, "utf8");

const results = {};
const browser = await chromium.launch();
for (const width of [1440, 390]) {
  for (const [p] of PAGES) {
    const log = { aborted: {}, nonGet: [] };
    const ctx = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, deviceScaleFactor: 1, isMobile: width === 390, hasTouch: width === 390, locale: "en-GB",
      userAgent: width === 390 ? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" : "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36" });
    await setup(ctx, docs, log);
    const page = await ctx.newPage();
    const errors = [], consoleErr = [];
    page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
    page.on("console", (m) => { if (m.type() === "error") consoleErr.push(m.text().slice(0, 200)); });
    await page.goto(SITE + p, { waitUntil: "load", timeout: 90000 });
    try { await page.waitForLoadState("networkidle", { timeout: 15000 }); } catch (e) {}
    await sleep(1500);
    const r = await page.evaluate(() => {
      const art = document.querySelector("main article");
      const prose = art && art.querySelector(".prose");
      const de = document.documentElement;
      const wide = [];
      if (de.scrollWidth > de.clientWidth) for (const el of document.querySelectorAll("main *")) { const b = el.getBoundingClientRect(); if (b.right > de.clientWidth + 1 && b.width > 0) wide.push(el.tagName + "." + el.className + " " + Math.round(b.right)); }
      const ids = new Set([...document.querySelectorAll("[id]")].map((e) => e.id));
      const toc = [...document.querySelectorAll(".box.toc a[href^='#']")].map((a) => a.getAttribute("href").slice(1));
      const h2 = prose ? [...prose.querySelectorAll("h2")] : [];
      const nested = prose ? [...prose.querySelectorAll("li > ul")].map((u) => ({ items: u.children.length, parentStarts: u.parentElement.firstChild.textContent.slice(0, 50), indent: Math.round(u.getBoundingClientRect().left - u.parentElement.getBoundingClientRect().left), bullet: getComputedStyle(u.children[0]).listStyleType + "/" + getComputedStyle(u).listStyleType })) : [];
      const cs = (sel) => { const e = prose && prose.querySelector(sel); if (!e) return null; const c = getComputedStyle(e); return { font: c.fontFamily.split(",")[0] + " " + c.fontSize + " " + c.fontWeight, color: c.color, margin: c.marginTop + " " + c.marginBottom }; };
      return {
        title: document.title, h1: art && art.querySelector("h1") && art.querySelector("h1").textContent,
        lede: art && art.querySelector(".lede") && art.querySelector(".lede").textContent,
        updated: art && art.querySelector(".meta") && art.querySelector(".meta").textContent,
        crumbs: document.querySelector(".crumbs") && document.querySelector(".crumbs").textContent,
        sideways: de.scrollWidth - de.clientWidth, wide: wide.slice(0, 8),
        h2: h2.length, h2Ids: h2.map((h) => h.id), tocCount: toc.length, tocMissing: toc.filter((t) => !ids.has(t)),
        lists: prose ? prose.querySelectorAll("ul").length : 0, nested,
        style: { h2: cs("h2"), p: cs("p"), li: cs("li"), a: cs("a"), b: cs("li b") },
        waLink: (() => { const a = prose && prose.querySelector('a[href^="https://wa.me/"]'); if (!a) return null; const c = getComputedStyle(a); return c.color + " " + c.fontWeight; })(),
        text: prose ? art.querySelector("h1").innerText + "\n" + (art.querySelector(".lede") ? art.querySelector(".lede").innerText + "\n" : "") + prose.innerText : "",
      };
    });
    r.pageErrors = errors; r.consoleErrors = consoleErr; r.aborted = log.aborted; r.nonGet = log.nonGet;
    if (p === "/cookies") {
      const sw = async () => page.evaluate(() => { const d = document.getElementById("pi-stats"); if (!d) return null; const s = d.querySelector(".pi-sw-s"), b = d.querySelector(".pi-sw-b"); const bb = b.getBoundingClientRect(); return { status: s.hidden ? "(hidden)" : s.textContent, button: b.hidden ? "(hidden)" : b.textContent, btnVisible: bb.width > 0 && bb.height > 0, btnW: Math.round(bb.width), btnH: Math.round(bb.height), ls: localStorage.getItem("umami.disabled"), btnClass: b.className, btnBg: getComputedStyle(b).backgroundColor, btnBorder: getComputedStyle(b).borderTopColor + " " + getComputedStyle(b).borderTopWidth }; });
      const st = [];
      st.push(["initial", await sw()]);
      await page.locator("#pi-stats .pi-sw-b").scrollIntoViewIfNeeded();
      await page.locator("#pi-stats").screenshot({ path: shots + "/legal-cookies-switch-on-" + width + tag + ".png" });
      await page.click("#pi-stats .pi-sw-b"); st.push(["after 1st click", await sw()]);
      await page.mouse.move(1, 1); await sleep(500);
      await page.locator("#pi-stats").screenshot({ path: shots + "/legal-cookies-switch-off-" + width + tag + ".png" });
      await page.reload({ waitUntil: "load" }); await sleep(800); st.push(["after reload", await sw()]);
      await page.click("#pi-stats .pi-sw-b"); st.push(["after 2nd click", await sw()]);
      r.switch = st;
      // Heading anchor from the privacy notice ("use the button in our cookie notice" links to /cookies#l4).
      r.l4 = await page.evaluate(() => { const h = document.getElementById("l4"); return h ? h.textContent : null; });
    }
    if (p === "/complaints") r.w16 = await page.evaluate(() => { const e = document.querySelector('[data-pi="w16"]'); if (!e) return null; const prev = e.previousElementSibling, h = (() => { let x = e; while (x && x.tagName !== "H2") x = x.previousElementSibling; return x; })(); return { text: e.textContent, after: prev && prev.textContent.slice(0, 60), section: h && h.textContent, link: e.querySelector("a") && e.querySelector("a").href }; });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: shots + "/legal-" + p.slice(1) + "-" + width + tag + ".png", fullPage: true });
    // The article only (a readable close-up of the new content).
    if (width === 1440) await page.locator("main .layout").screenshot({ path: shots + "/legal-" + p.slice(1) + "-article-" + width + tag + ".png" });
    if (p === "/privacy") {
      // The nested list, scrolled to sit under the sticky header (viewport picture).
      await page.evaluate(() => { const e = document.querySelector("main .prose li:has(> ul)"); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - (innerWidth < 600 ? 90 : 110)); });
      await page.mouse.move(1, 300); await sleep(400);
      await page.screenshot({ path: shots + "/legal-privacy-nested-" + width + tag + ".png" });
    }
    writeFileSync(TEXT_OUT + "/text" + tag + "-" + p.slice(1) + "-" + width + ".txt", r.text);
    delete r.text;
    results[p + " @" + width] = r;
    await ctx.close();
  }
}
// Storage blocked and JavaScript off, on /cookies at 390.
{
  const log = { aborted: {}, nonGet: [] };
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { Object.defineProperty(window, "localStorage", { configurable: true, get() { throw new DOMException("blocked", "SecurityError"); } }); });
  await setup(ctx, docs, log);
  const page = await ctx.newPage(); const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  await page.goto(SITE + "/cookies", { waitUntil: "load" }); await sleep(1000);
  const r = await page.evaluate(() => { const d = document.getElementById("pi-stats"); const s = d.querySelector(".pi-sw-s"), b = d.querySelector(".pi-sw-b"); return { status: s.hidden ? "(hidden)" : s.textContent, buttonHidden: b.hidden, buttonShown: b.getBoundingClientRect().height > 0 }; });
  const fromSwitch = errors.filter((e) => /pi-stats|umami\.disabled|pi-sw/.test(e));
  results["/cookies storage blocked"] = { ...r, pageErrorsTotal: errors.length, pageErrorsFromSwitch: fromSwitch };
  await page.locator("#pi-stats").screenshot({ path: shots + "/legal-cookies-switch-blocked-390" + tag + ".png" });
  await ctx.close();
}
{
  const log = { aborted: {}, nonGet: [] };
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
  await setup(ctx, docs, log);
  const page = await ctx.newPage();
  await page.goto(SITE + "/cookies", { waitUntil: "load" }); await sleep(500);
  const r = await page.evaluate(() => { const d = document.getElementById("pi-stats"); return { visibleText: d.innerText, statusShown: d.querySelector(".pi-sw-s").getBoundingClientRect().height > 0, buttonShown: d.querySelector(".pi-sw-b").getBoundingClientRect().height > 0 }; });
  results["/cookies JavaScript off"] = r;
  await page.locator("#pi-stats").screenshot({ path: shots + "/legal-cookies-switch-nojs-390" + tag + ".png" });
  await ctx.close();
}
await browser.close();
results.liveAssetFetches = live;
console.log(JSON.stringify(results, null, 1));
