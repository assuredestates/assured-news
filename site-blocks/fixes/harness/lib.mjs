// Opens a browser whose page requests for the site run through the local test Worker (the live site with this block
// wrapped around it). Everything else comes from the live site. Nothing is ever sent: posts are caught and answered
// locally. Behind a proxy run with NODE_USE_ENV_PROXY=1.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
export const { chromium } = require("playwright");
export const ORIGIN = "https://assuredestates.co.uk";
const UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1";
const BLOCKED = /^https:\/\/(cloud\.umami\.is|static\.cloudflareinsights\.com|unpkg\.com|challenges\.cloudflare\.com)/;
// A stand-in for the security check, so a form can be followed to the point where it would send (ts: true).
const TS_STUB = `window.turnstile={render:function(el,o){el.setAttribute("data-ts","1");setTimeout(function(){o.callback&&o.callback("TEST-TOKEN")},60);return 1},reset:function(){},getResponse:function(){return "TEST-TOKEN"}};(function(){var m=/onload=([A-Za-z0-9_]+)/.exec((document.currentScript&&document.currentScript.src)||"");if(m&&window[m[1]])window[m[1]]()})();`;
// FX_LIVE=1 tests the live site as it is (after a deploy): pages are not passed through the local block. Posts are
// still caught and never sent.
export const LIVE = process.env.FX_LIVE === "1";
const PACE = Number(process.env.FX_PACE || 0);
const liveWorker = { default: { fetch: (req) => fetch(req.url, { headers: req.headers, redirect: "manual" }) } };
let workerP = null;
export function worker() { return (workerP = workerP || (LIVE ? Promise.resolve(liveWorker) : import("../dist/test-worker.mjs?" + Date.now()).then((m) => m))); }
export function launch() { return chromium.launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}); }
// raw: true loads the live page untouched (for before and after comparisons).
export async function open(browser, path, width = 1440, opts = {}) {
  const w = (await worker()).default;
  const ctx = await browser.newContext(width > 600 ? { viewport: { width, height: 900 }, deviceScaleFactor: opts.scale || 1 }
    : { viewport: { width, height: width <= 320 ? 568 : 844 }, isMobile: true, hasTouch: true, userAgent: UA, deviceScaleFactor: opts.scale || 1 });
  await ctx.addInitScript(() => { try { localStorage.setItem("umami.disabled", "1"); } catch (e) {} });
  const page = await ctx.newPage();
  page.posts = []; page.errs = []; page.docs = [];
  page.on("pageerror", (e) => page.errs.push(String(e.message).slice(0, 200)));
  page.on("console", (m) => { if (m.type() === "error" && !/ERR_BLOCKED|ERR_FAILED|Failed to load resource/.test(m.text())) page.errs.push("console: " + m.text().slice(0, 200)); });
  if (LIVE) page.on("response", (res) => { const q = res.request(); if (q.resourceType() === "document" && q.frame() === page.mainFrame()) page.docs.push({ url: res.url().replace(ORIGIN, ""), status: res.status(), to: (res.headers().location || "").replace(ORIGIN, "") }); });
  await page.route("**/*", async (route) => {
    const req = route.request(), u = req.url();
    if (opts.ts && u.startsWith("https://challenges.cloudflare.com/")) return route.fulfill({ status: 200, contentType: "application/javascript", body: TS_STUB });
    if (BLOCKED.test(u)) return route.abort("blockedbyclient");
    if (req.method() !== "GET" && req.method() !== "HEAD") {
      page.posts.push({ url: u.replace(ORIGIN, ""), body: (req.postData() || "").slice(0, 2000) });
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(opts.postReply || { ok: true }) });
    }
    if (LIVE || opts.raw || req.resourceType() !== "document" || !u.startsWith(ORIGIN)) return route.continue();
    try {
      const res = await w.fetch(new Request(u, { headers: { accept: "text/html" } }), {}, { waitUntil() {} });
      page.docs.push({ url: u.replace(ORIGIN, ""), status: res.status, to: res.headers.get("location") || "" });
      const headers = {}; res.headers.forEach((v, k) => { if (!/^(content-encoding|content-length|transfer-encoding|content-security-policy)$/.test(k)) headers[k] = v; });
      return route.fulfill({ status: res.status, headers, body: Buffer.from(await res.arrayBuffer()) });
    } catch (e) { page.errs.push("worker: " + e.message); return route.fulfill({ status: 500, body: String(e) }); }
  });
  // FX_PACE=<ms> waits before each page load. Use it for live runs: the site is on a small CPU allowance.
  if (path != null) { if (PACE) await new Promise((r) => setTimeout(r, PACE)); await page.goto(ORIGIN + path, { waitUntil: "load", timeout: 60000 }); await page.waitForTimeout(opts.wait || 900); }
  return page;
}
export const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
