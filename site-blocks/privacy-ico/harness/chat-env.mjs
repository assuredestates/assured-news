// Playwright test bench for the chat and stats parts (privacy-ico block). Serves a page's HTML as the document from
// https://assuredestates.co.uk/<path> without touching the live document; same-origin assets come from a local cache
// that is filled from the live site with plain GETs, one at a time, at least 0.35 s apart (never a POST); third-party
// hosts are stubbed or aborted, and every third-party request is logged.
//   unpkg widget URL           -> the real widget bundle 0.30.0 (site-scan/vendor-el copy), counted
//   *.elevenlabs.io widget API -> the agent's real widget config (saved read-only from the ElevenLabs MCP tool)
//   other elevenlabs / fpjs / openfpcdn -> aborted and logged
//   cloud.umami.is/script.js   -> optional local tracker build (from the umami GitHub source) or an empty script
//   cloud.umami.is/api/send    -> answered locally with {} and logged (never leaves the machine)
//   everything else            -> aborted and logged
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

export const SITE = "https://assuredestates.co.uk";
export const PI = "/home/user/pi";
export const WORK = PI + "/work/chat-stats";
export const WIDGET_URL = "https://unpkg.com/@elevenlabs/convai-widget-embed@0.30.0/dist/index.js";
const VENDOR = PI + "/site-scan/vendor-el/package/dist/index.js";
const CONFIG = WORK + "/stub/widget.json";
const CACHE = process.env.PI_CHAT_CACHE || WORK + "/cache"; // round 2: PI_CHAT_CACHE moves the GET cache
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
mkdirSync(CACHE, { recursive: true });

const PNG1 = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");
const GREY1 = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNoaGj4DwAFhAKAjM1mJgAAAABJRU5ErkJggg==", "base64");
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const GFONTS = new URL("../../../site-assets/fonts/", import.meta.url), GFILES = {};
for (const m of readFileSync(new URL("../src/google.js", import.meta.url), "utf8").matchAll(/"([a-z0-9-]+\.woff2)": \{ g: "([^"]+)"/g)) GFILES[m[2].split("/").pop()] = m[1];
// One live GET at a time, spaced out (CONTEXT.md rule 2).
let chain = Promise.resolve(), last = 0, liveGets = 0;
function liveGet(url) {
  const job = chain.then(async () => {
    const wait = last + 350 - Date.now(); if (wait > 0) await sleep(wait);
    try {
      const r = await fetch(url, { method: "GET", headers: { "user-agent": UA, accept: "*/*" }, redirect: "manual" });
      const body = Buffer.from(await r.arrayBuffer());
      liveGets++;
      return { status: r.status, ct: r.headers.get("content-type") || "application/octet-stream", loc: r.headers.get("location") || "", body };
    } finally { last = Date.now(); }
  });
  chain = job.catch(() => {});
  return job;
}
export function liveGetCount() { return liveGets; }
async function cached(url) {
  const k = createHash("sha1").update(url).digest("hex");
  const meta = CACHE + "/" + k + ".json", data = CACHE + "/" + k + ".bin";
  if (existsSync(meta) && existsSync(data)) return { ...JSON.parse(readFileSync(meta, "utf8")), body: readFileSync(data) };
  const r = await liveGet(url);
  writeFileSync(data, r.body); writeFileSync(meta, JSON.stringify({ url, status: r.status, ct: r.ct, loc: r.loc }));
  return r;
}

export async function launch() { return chromium.launch(); }

// opts: docs: { "<path>": html }, umami: "build" | "empty", width, height, mobile (touch), scale
export async function newBench(browser, opts = {}) {
  const width = opts.width || 1440, height = opts.height || 900;
  const ctx = await browser.newContext({
    viewport: { width, height }, userAgent: opts.mobile ? UA.replace("Macintosh; Intel Mac OS X 10_15_7", "Linux; Android 14; Pixel 8") + " Mobile" : UA,
    isMobile: !!opts.mobile, hasTouch: !!opts.mobile, deviceScaleFactor: opts.scale || 1, locale: "en-GB", timezoneId: "Europe/London",
  });
  const log = { third: [], widgetJs: 0, widgetCfg: 0, umamiJs: 0, umamiSend: [], aborted: [], sameOrigin: 0, posts: [], console: [], pageErrors: [] };
  const docs = opts.docs || {};
  await ctx.route("**/*", async (route) => {
    const req = route.request(), url = req.url(), method = req.method();
    let u; try { u = new URL(url); } catch (e) { return route.abort(); }
    if (u.protocol === "data:" || u.protocol === "blob:") return route.continue();
    if (u.host === "assuredestates.co.uk") {
      if (method !== "GET" && method !== "HEAD") { log.posts.push(method + " " + url); return route.fulfill({ status: 204, body: "" }); }
      if (req.resourceType() === "document" && docs[u.pathname + u.search] != null) {
        return route.fulfill({ status: 200, contentType: "text/html; charset=utf-8", body: docs[u.pathname + u.search] });
      }
      if (req.resourceType() === "document") { log.aborted.push("doc " + url); return route.abort(); }
      log.sameOrigin++;
      try {
        const r = await cached(url);
        if (r.status >= 300 && r.status < 400) return route.fulfill({ status: r.status, headers: { location: r.loc } });
        return route.fulfill({ status: r.status, contentType: r.ct, body: r.body });
      } catch (e) { log.aborted.push("same-origin fetch failed " + url); return route.abort(); }
    }
    log.third.push({ t: Date.now(), host: u.host, url: url.slice(0, 200), type: req.resourceType(), method });
    if (url === WIDGET_URL) { log.widgetJs++; return route.fulfill({ status: 200, contentType: "application/javascript; charset=utf-8", headers: { "access-control-allow-origin": "*" }, body: readFileSync(VENDOR) }); }
    if (/(^|\.)elevenlabs\.io$/.test(u.host) && /\/v1\/convai\/agents\/[^/]+\/widget/.test(u.pathname)) {
      log.widgetCfg++;
      return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: readFileSync(CONFIG) });
    }
    if (u.host === "cloud.umami.is" && u.pathname === "/script.js") {
      log.umamiJs++;
      const body = opts.umami === "build" && existsSync(WORK + "/umami/tracker.js") ? readFileSync(WORK + "/umami/tracker.js") : "/* umami stand-in */";
      return route.fulfill({ status: 200, contentType: "application/javascript", body });
    }
    if (u.host === "cloud.umami.is" && u.pathname === "/api/send") {
      let p = null; try { p = JSON.parse(req.postData() || "null"); } catch (e) {}
      log.umamiSend.push(p);
      return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: "{}" });
    }
    if (/(^|\.)(openfpcdn\.io|fpjs\.io|fpcdn\.io|elevenlabs\.io|unpkg\.com)$/.test(u.host)) { log.aborted.push(url.slice(0, 160)); return route.abort("blockedbyclient"); }
    // Anything else third-party gets an empty answer of the right kind (logged above), so the console only shows
    // real script problems: stylesheets, scripts, a 1x1 picture, or an empty 204.
    const rt = req.resourceType(), H = { "access-control-allow-origin": "*" };
    if (rt === "stylesheet") return route.fulfill({ status: 200, contentType: "text/css", headers: H, body: "" });
    if (rt === "script") return route.fulfill({ status: 200, contentType: "application/javascript", headers: H, body: "" });
    // The widget's orb shader reads a noise picture from storage.googleapis.com; it is answered with one mid-grey
    // pixel, the same as the widget's own stand-in while that picture loads (a transparent pixel would blank the orb).
    if (rt === "image" && /perlin-noise\.png$/.test(u.pathname)) return route.fulfill({ status: 200, contentType: "image/png", headers: H, body: GREY1 });
    if (rt === "image") return route.fulfill({ status: 200, contentType: "image/png", headers: H, body: PNG1 });
    // round 2: the Restyle block's stylesheet (/_po2/rs-css..., served here from the live site, not through the block)
    // names Google font files; they are answered with the same files from the repo (site-assets/fonts), as Google would
    if (rt === "font" && u.host === "fonts.gstatic.com" && GFILES[u.pathname.split("/").pop().replace(".woff2", "")]) return route.fulfill({ status: 200, contentType: "font/woff2", headers: H, body: readFileSync(new URL(GFILES[u.pathname.split("/").pop().replace(".woff2", "")], GFONTS)) });
    if (rt === "font") return route.abort("blockedbyclient");
    return route.fulfill({ status: 204, headers: H, body: "" });
  });
  // WebSockets (a started chat would open one to ElevenLabs): logged and closed, never connected.
  await ctx.routeWebSocket(/.*/, (ws) => { log.third.push({ t: Date.now(), host: (() => { try { return new URL(ws.url()).host; } catch (e) { return "?"; } })(), url: ws.url().slice(0, 200), type: "websocket", method: "WS" }); ws.close(); });
  const page = await ctx.newPage();
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") log.console.push({ type: m.type(), text: m.text().slice(0, 300), url: ((m.location() || {}).url || "").slice(0, 200) }); });
  page.on("pageerror", (e) => log.pageErrors.push(String(e).slice(0, 300)));
  return { ctx, page, log, docs };
}

export const isTracking = (h) => /(^|\.)(unpkg\.com|elevenlabs\.io|openfpcdn\.io|fpjs\.io|fpcdn\.io)$/.test(h);
export const fileOf = (p) => (p === "/" ? "__.html" : p.replace(/\?/g, "~").replace(/\//g, "_") + ".html");
export { sleep };
