// Small map helpers: postcode points from postcodes.io (ONS Postcode Directory, Open Government Licence), distances,
// and point-in-polygon for the WKT shapes planning.data.gov.uk returns.
import { fetchWithTimeout, kvGet, kvPut, isFresh } from "./util.js";

export const PIO = "https://api.postcodes.io";
const UA = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json", "content-type": "application/json" };

// Postcodes -> [{ pc, lat, lng }] (up to 40, in the order given; unknown postcodes are left out).
export async function postcodePoints(postcodes, fetchImpl) {
  const list = [...new Set(postcodes)].slice(0, 40);
  if (!list.length) return [];
  try {
    const r = await (fetchImpl || fetchWithTimeout)(PIO + "/postcodes", { method: "POST", headers: UA, body: JSON.stringify({ postcodes: list }) }, 8000);
    if (!r.ok) return [];
    const j = await r.json();
    return ((j && j.result) || []).map((x) => x && x.result ? { pc: x.result.postcode, lat: x.result.latitude, lng: x.result.longitude } : null)
      .filter((p) => p && isFinite(p.lat) && isFinite(p.lng));
  } catch (e) { return []; }
}

// A street's points, kept a year (postcodes hardly move).
export async function streetPoints(env, d, slug, postcodes, fetchImpl) {
  const key = "pts:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 180) && rec.v && rec.v.length) return rec.v;
  const pts = await postcodePoints(postcodes, fetchImpl);
  if (pts.length) await kvPut(env, key, pts, 365);
  return pts;
}

export function middle(pts) {
  if (!pts.length) return null;
  return { lat: pts.reduce((a, p) => a + p.lat, 0) / pts.length, lng: pts.reduce((a, p) => a + p.lng, 0) / pts.length };
}

// Metres between two { lat, lng } points.
export function metres(a, b) {
  const R = 6371000, r = Math.PI / 180;
  const dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
}
export function miles(m) { return m / 1609.344; }

// A box around the points, padded by `pad` metres, as WKT (longitude first).
export function boxWkt(pts, pad) {
  let s = 90, n = -90, w = 180, e = -180;
  for (const p of pts) { s = Math.min(s, p.lat); n = Math.max(n, p.lat); w = Math.min(w, p.lng); e = Math.max(e, p.lng); }
  const dLat = pad / 111320, dLng = pad / (111320 * Math.cos(((s + n) / 2) * Math.PI / 180));
  s -= dLat; n += dLat; w -= dLng; e += dLng;
  const f = (x) => x.toFixed(6);
  return "POLYGON((" + [[w, s], [e, s], [e, n], [w, n], [w, s]].map((c) => f(c[0]) + " " + f(c[1])).join(",") + "))";
}

// Every ring of a POLYGON / MULTIPOLYGON as [[lng, lat], ...]. Holes are rings too: the even-odd test below
// handles them, as long as the shapes themselves do not overlap.
export function wktRings(wkt) {
  const rings = [];
  const re = /\(([^()]+)\)/g;
  let m;
  while ((m = re.exec(String(wkt || "")))) {
    const ring = m[1].split(",").map((pair) => pair.trim().split(/\s+/).map(Number)).filter((c) => c.length >= 2 && isFinite(c[0]) && isFinite(c[1]));
    if (ring.length >= 3) rings.push(ring);
  }
  return rings;
}
export function wktPoint(wkt) {
  const m = /POINT\s*\(\s*([-\d.]+)\s+([-\d.]+)\s*\)/i.exec(String(wkt || ""));
  return m ? { lng: +m[1], lat: +m[2] } : null;
}
export function inside(rings, p) {
  let odd = false;
  for (const ring of rings) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j];
      if ((yi > p.lat) !== (yj > p.lat) && p.lng < ((xj - xi) * (p.lat - yi)) / (yj - yi) + xi) odd = !odd;
    }
  }
  return odd;
}
