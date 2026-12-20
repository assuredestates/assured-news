import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
export const { chromium, devices } = require("playwright");
export const ORIGIN = "https://assuredestates.co.uk";
const TS_STUB = `window.turnstile={render:function(el,o){el.setAttribute("data-ts","1");setTimeout(function(){o.callback&&o.callback("TEST-TOKEN")},60);return 1},reset:function(){},getResponse:function(){return "TEST-TOKEN"}};(function(){var m=/onload=([A-Za-z0-9_]+)/.exec((document.currentScript&&document.currentScript.src)||"");if(m&&window[m[1]])window[m[1]]()})();`;
// Opens a browser whose page requests for the site run through the local test Worker; everything else (pictures,
// fonts, styles) comes from the live site. Form posts are caught and recorded, never sent.
export async function open({ width = 1440, height = 900, phone = false, env = {}, scale = 0 } = {}) {
  const worker = (await import("../dist/test-worker.mjs?" + Date.now())).default;
  const browser = await chromium.launch();
  const context = await browser.newContext(phone ? { ...devices["iPhone 14"], ...(scale ? { deviceScaleFactor: scale } : {}) } : { viewport: { width, height }, deviceScaleFactor: scale || 1 });
  const posts = [], errors = [];
  await context.route("https://challenges.cloudflare.com/**", (r) => r.fulfill({ status: 200, contentType: "application/javascript", body: TS_STUB }));
  await context.route(ORIGIN + "/**", async (route) => {
    const req = route.request(), u = new URL(req.url());
    if (req.method() === "POST" && u.pathname === "/instant-valuation/email") {
      // the emailed copy of the estimate goes through the block itself (its email service is a stand-in in tests)
      const res = await worker.fetch(new Request(req.url(), { method: "POST", headers: { "content-type": "application/json" }, body: req.postData() || "" }), env);
      return route.fulfill({ status: res.status, contentType: "application/json", body: await res.text() });
    }
    if (req.method() === "POST") {
      posts.push({ path: u.pathname, body: req.postData() || "" });
      return route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) });
    }
    const api = /^\/(instant-valuation\/|calculators\/)/.test(u.pathname) || u.pathname === "/sitemap.xml";
    if (req.resourceType() !== "document" && !api) return route.continue();
    try {
      const hh = req.headers(); const res = await worker.fetch(new Request(req.url(), { headers: hh["x-ts"] ? { "x-ts": hh["x-ts"] } : { accept: "text/html" } }), env);
      const headers = {}; res.headers.forEach((v, k) => { if (!/^(content-encoding|content-length|transfer-encoding|content-security-policy)$/.test(k)) headers[k] = v; });
      return route.fulfill({ status: res.status, headers, body: Buffer.from(await res.arrayBuffer()) });
    } catch (e) { errors.push("worker: " + e.message); return route.fulfill({ status: 500, body: String(e) }); }
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push("page: " + e.message));
  return { browser, context, page, posts, errors, worker };
}
export async function settle(page) {
  await page.waitForLoadState("load").catch(() => {});
  await page.waitForTimeout(1200);
}
// Basic health of the page as shown: one h1, no sideways scroll.
export async function health(page) {
  return page.evaluate(() => ({ h1: document.querySelectorAll("h1").length, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth, forms: document.querySelectorAll("#gf-form").length }));
}
