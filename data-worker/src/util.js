// Small helpers shared by the data Worker.

export const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "x-robots-tag": "noindex" };

export function json(body, status = 200, maxAge = 0) {
  const h = Object.assign({}, JSON_HEADERS, {
    "cache-control": maxAge > 0 ? "public, max-age=" + maxAge : "private, no-store",
  });
  return new Response(JSON.stringify(body), { status, headers: h });
}

// The endpoints that cost money or touch addresses only answer pages on our own site. Browsers send
// Sec-Fetch-Site; a request from another site's page says "cross-site". Scripts that leave the header out are
// still limited by the daily allowance per visitor below.
export function fromOurSite(request) {
  const s = request.headers.get("sec-fetch-site");
  return !s || s === "same-origin" || s === "none";
}

// A rough daily allowance per visitor, counted in Cloudflare's cache (per data centre, so it is approximate).
// Enough to stop one visitor running up lookups; a real visitor never gets near it.
export async function allowance(request, bucket, perDay) {
  const ip = request.headers.get("cf-connecting-ip") || "x";
  const day = new Date().toISOString().slice(0, 10);
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  if (!cache) return true;
  const key = new Request("https://assuredestates.co.uk/__ad/limit/" + bucket + "/" + day + "/" + encodeURIComponent(ip));
  let n = 0;
  try { const hit = await cache.match(key); if (hit) n = parseInt(await hit.text(), 10) || 0; } catch (e) {}
  if (n >= perDay) return false;
  try { await cache.put(key, new Response(String(n + 1), { headers: { "cache-control": "public, max-age=86400" } })); } catch (e) {}
  return true;
}

export async function fetchWithTimeout(url, init = {}, ms = 8000) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try { return await fetch(url, Object.assign({}, init, { signal: ctl.signal })); }
  finally { clearTimeout(t); }
}

// KV with a "fresh for" age. Values are stored as {at, v}. Missing KV binding = nothing stored.
export async function kvGet(env, key) {
  if (!env.AD) return null;
  try { const s = await env.AD.get(key); return s ? JSON.parse(s) : null; } catch (e) { return null; }
}
export async function kvPut(env, key, v, keepDays) {
  if (!env.AD) return;
  try { await env.AD.put(key, JSON.stringify({ at: Date.now(), v }), keepDays ? { expirationTtl: Math.round(keepDays * 86400) } : undefined); } catch (e) {}
}
export function isFresh(rec, days) { return !!rec && Date.now() - rec.at < days * 86400000; }

export function cleanPostcode(s) {
  const t = String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const m = t.match(/^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/);
  return m ? m[1] + " " + m[2] : "";
}
export function cleanDistrict(s) {
  const t = String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  return /^[A-Z]{1,2}\d[A-Z\d]?$/.test(t) ? t : "";
}

export function median(v) {
  const p = v.slice().sort((a, b) => a - b), n = p.length;
  return !n ? 0 : n % 2 ? p[(n - 1) / 2] : (p[n / 2 - 1] + p[n / 2]) / 2;
}
