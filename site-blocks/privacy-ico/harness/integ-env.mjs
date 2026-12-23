// Integration bench for the WHOLE block (dist/privacy-ico-block.js): a simulated main Worker.
// The block is loaded with harness/load.mjs; its inner Worker (PI_INNER) is a stand-in that
//  - serves saved live pages as the document (default: /home/user/pi/crawl, the browser variant) with the live page's
//    own response headers (content-type, cache-control and the Link header with the Google preconnect), saved on 22 Dec;
//  - serves the saved live 404 page for any path in NOT_FOUND;
//  - passes every other same-origin GET/HEAD to the live site through test/google-lib.mjs (curl, GET only, one at a
//    time, at least 0.35 s apart, cached on disk in /home/user/pi/work/integration/cache, so a file is fetched once);
//  - answers any other method locally with 405 and logs it (nothing but GET ever leaves the machine).
// The block's own server-side font fetch (for the four fonts that are not embedded) is answered from site-assets/fonts.
// Round 2 (23 Dec 2026): PI_CRAWL = the saved pages (default /home/user/pi/crawl; the main test set is now
// /home/user/pi/crawl3), PI_G_CACHE = the GET cache, PI_INTEG_LINK=derive = build each page's Link header from the
// page itself as the live site does today (the Google preconnect, then one preload per /_po2/ stylesheet in page
// order) instead of the headers saved on 22 Dec, whose /_po2/ names are older than crawl3's pages.
process.env.PI_G_CACHE = process.env.PI_G_CACHE || "/home/user/pi/work/integration/cache";
export const CRAWL = process.env.PI_CRAWL || "/home/user/pi/crawl";
import { readFileSync, existsSync } from "node:fs";
import { loadBlock } from "./load.mjs";
const { liveGet, passHeaders, stats } = await import("../test/google-lib.mjs");

export const ORIGIN = "https://assuredestates.co.uk";
export const PAGES = [
  ["home", "/"], ["privacy", "/privacy"], ["cookies", "/cookies"], ["complaints", "/complaints"], ["sell", "/sell"], ["fees", "/fees"],
  ["instant-valuation", "/instant-valuation"], ["register", "/register"], ["contact", "/contact"],
  ["sold", "/sold/pitcairn-road-smethwick"], ["guide", "/guides/selling-a-house-in-stoke-on-trent"], ["auctions", "/auctions"],
];
export const NOT_FOUND = "/pi-integration-check-no-such-page";
const NOT_FOUND_HTML = "/home/user/pi/work/integration/404-live.html"; // live 404 page (browser variant), saved 23 Dec 00:40 UTC
export const fileOf = (p) => (p === "/" ? "__.html" : p.replace(/\?/g, "~").replace(/\//g, "_") + ".html");
// Response headers of the live /privacy page (22 Dec 23:40 UTC): used for saved pages whose own headers were not saved.
const DEF_HEADERS = {
  "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=0, must-revalidate", "access-control-allow-origin": "*",
  "referrer-policy": "strict-origin-when-cross-origin", "x-content-type-options": "nosniff", vary: "accept-encoding",
  link: '<https://fonts.googleapis.com>; rel="preconnect", </_po2/gf-css.23c5e07f032d~gl-css.344ea952e1be.css>; rel=preload; as=style, </_po2/rs-css.ddb0afb2fa4f.css>; rel=preload; as=style, </_po2/po2-css.0d6d9638545e.css>; rel=preload; as=style, </_po2/bhh1z7x.38751d886a6c~ae-h4-css.e59c4b08ffa5~ae-foot-css.8454d5e2e845~byotml1.432a3e32387d~ae-hdr.562c6249cf03~ae-mobile.2d62191d454a.css>; rel=preload; as=style, </_po2/ae-wa-green.3f2f93ad0c9f.css>; rel=preload; as=style',
};
const FONTS = new URL("../../../site-assets/fonts/", import.meta.url);
export const log = { nonGet: [], innerDocs: [], innerLive: [], fontFetches: [] };

export function makeInner(dir = CRAWL) {
  return async function innerFetch(request) {
    const u = new URL(request.url), m = request.method;
    if (m !== "GET" && m !== "HEAD") { log.nonGet.push(m + " " + u.pathname); return new Response("stand-in: not sent", { status: 405, headers: { "content-type": "text/plain" } }); }
    if (u.pathname === NOT_FOUND) {
      log.innerDocs.push("404 " + u.pathname);
      return new Response(m === "HEAD" ? null : readFileSync(NOT_FOUND_HTML), { status: 404, headers: { ...DEF_HEADERS, "cache-control": "public, max-age=60" } });
    }
    const f = dir + "/" + fileOf(u.pathname);
    if (PAGES.some(([, p]) => p === u.pathname) && existsSync(f)) {
      log.innerDocs.push(u.pathname);
      let h = { ...DEF_HEADERS };
      // the page's own saved headers, when the google part's bench saved them
      const doc = readFileSync(f);
      if (process.env.PI_INTEG_LINK === "derive") {
        const css = [...doc.toString("utf8").matchAll(/<link rel="stylesheet" href="(\/_po2\/[^"]+\.css)"/g)].map((x) => "<" + x[1] + ">; rel=preload; as=style");
        h.link = ['<https://fonts.googleapis.com>; rel="preconnect"'].concat(css).join(", ");
      } else {
        try { const g = await savedMeta(ORIGIN + u.pathname); if (g && g.headers && /text\/html/.test(g.headers["content-type"] || "")) h = { ...h, ...pick(g.headers) }; } catch (e) {}
      }
      return new Response(m === "HEAD" ? null : doc, { status: 200, headers: h });
    }
    const g = await liveGet(u.toString().replace("://www.", "://"));
    log.innerLive.push(u.pathname + u.search);
    if (!g.status) return new Response("upstream failed", { status: 502 });
    const h = new Headers();
    for (const [k, v] of Object.entries(passHeaders(g.headers))) { try { h.set(k, v); } catch (e) {} }
    return new Response(m === "HEAD" || g.status === 304 || g.status === 204 ? null : g.body, { status: g.status, headers: h });
  };
}
function pick(h) { const o = {}; for (const k of ["content-type", "cache-control", "link", "vary", "referrer-policy", "x-content-type-options", "access-control-allow-origin"]) if (h[k]) o[k] = h[k]; return o; }
async function savedMeta(url) {
  const { createHash } = await import("node:crypto");
  const k = createHash("sha1").update(url).digest("hex");
  const p = process.env.PI_G_CACHE + "/" + k + ".json";
  return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null;
}
// The block's own server-side fetch (fonts not embedded): answered from the repo copies, logged; never leaves.
const src = readFileSync(new URL("../src/google.js", import.meta.url), "utf8");
const byId = {}; for (const m of src.matchAll(/"([a-z0-9-]+\.woff2)": \{ g: "([^"]+)"/g)) byId[m[2].split("/").pop()] = m[1];
globalThis.fetch = async (u) => {
  const s = String(u && u.url ? u.url : u); log.fontFetches.push(s);
  let name = null;
  if (s.startsWith("https://fonts.gstatic.com/s/")) name = byId[s.split("/").pop().replace(".woff2", "")];
  if (s.startsWith("https://raw.githubusercontent.com/assuredestates/assured-news/")) name = s.split("/").pop();
  return name ? new Response(readFileSync(new URL(name, FONTS))) : new Response("no", { status: 404 });
};
export async function loadWorker(dir = CRAWL) { return loadBlock(makeInner(dir)); }
export const CTX = { waitUntil() {}, passThroughOnException() {} };
export { liveGet, passHeaders, stats };
