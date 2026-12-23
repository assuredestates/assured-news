// Helpers for the google part's browser checks (test/google-pw.mjs, test/google-live3p.mjs).
// liveGet(url): GET from the live site with curl (browser user agent, so the "po2" browser variant), ONE AT A TIME and
// at least 0.35 s apart, cached on disk so a page is never fetched twice. Never sends anything but GET.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export const ORIGIN = "https://assuredestates.co.uk";
export const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
export const CACHE = process.env.PI_G_CACHE || "/home/user/pi/work/google/cache";
fs.mkdirSync(CACHE, { recursive: true });

let chain = Promise.resolve();
let last = 0;
export const stats = { live: 0, cached: 0 };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function curl(url, hdr, body) {
  return new Promise((resolve) => {
    execFile("curl", ["-s", "-m", "60", "-A", UA, "-H", "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "-H", "Accept-Language: en-GB,en;q=0.9", "-D", hdr, "-o", body, "-w", "%{http_code}", url], { maxBuffer: 1 << 20 },
    (err, out) => resolve(err ? 0 : parseInt(out, 10) || 0));
  });
}

function parseHeaders(raw) {
  // last header block (skips "HTTP/1.1 200 Connection Established" and 103 Early Hints blocks)
  const blocks = raw.split(/\r?\n\r?\n/).filter((b) => /^HTTP\//.test(b.trim()));
  const b = blocks[blocks.length - 1] || "";
  const h = {};
  for (const line of b.split(/\r?\n/).slice(1)) {
    const i = line.indexOf(":");
    if (i > 0) { const k = line.slice(0, i).trim().toLowerCase(); const v = line.slice(i + 1).trim(); h[k] = h[k] ? h[k] + ", " + v : v; }
  }
  return h;
}

export function liveGet(url) {
  if (!url.startsWith(ORIGIN + "/")) throw new Error("liveGet only fetches " + ORIGIN + ": " + url);
  const key = createHash("sha1").update(url).digest("hex");
  const meta = path.join(CACHE, key + ".json"), body = path.join(CACHE, key + ".body"), hdr = path.join(CACHE, key + ".hdr");
  if (fs.existsSync(meta)) { stats.cached++; const m = JSON.parse(fs.readFileSync(meta, "utf8")); return Promise.resolve({ ...m, body: fs.readFileSync(body) }); }
  const p = chain.then(async () => {
    if (fs.existsSync(meta)) { stats.cached++; const m = JSON.parse(fs.readFileSync(meta, "utf8")); return { ...m, body: fs.readFileSync(body) }; }
    const wait = 350 - (Date.now() - last); if (wait > 0) await sleep(wait);
    const status = await curl(url, hdr, body); last = Date.now(); stats.live++;
    const headers = fs.existsSync(hdr) ? parseHeaders(fs.readFileSync(hdr, "utf8")) : {};
    if (!fs.existsSync(body)) fs.writeFileSync(body, "");
    const m = { url, status, headers };
    if (status) fs.writeFileSync(meta, JSON.stringify(m));
    return { ...m, body: fs.readFileSync(body) };
  });
  chain = p.catch(() => {});
  return p;
}

// Response headers Playwright may pass through for a same-origin asset.
export function passHeaders(h) {
  const out = {};
  for (const [k, v] of Object.entries(h || {})) {
    if (/^(content-encoding|content-length|transfer-encoding|connection|alt-svc|nel|report-to|server-timing|cf-ray|date|server)$/.test(k)) continue;
    out[k] = v;
  }
  return out;
}

export function hostOf(u) { try { return new URL(u).hostname; } catch (e) { return ""; } }
