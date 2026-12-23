// Green belt, National Landscapes (the new name for Areas of Outstanding Natural Beauty) and National Parks, from the
// government's Planning Data platform (planning.data.gov.uk, Open Government Licence). Green belt is published there
// for every council in our area (from MHCLG's green belt statistics). A point is either inside one of these areas or
// not, and the lookups ask only for names, never the shapes, which are huge.
//
// Streets: each of up to six of the street's postcodes is looked up, plus the National Landscapes and Parks within
// 3 miles. Towns: 16 spots 1 and 2 miles out from the middle, in eight directions, show how much of the land around
// is green belt; rings of 2, 5, 10 and 20 miles find the nearest National Landscapes and Parks. Kept a year.
import { fetchWithTimeout, kvGet, kvPut, isFresh } from "./util.js";
import { streetPoints, middle } from "./geo.js";
import { centreFor, centreKey } from "./area.js";
import { PDG } from "./planning.js";

export const CS_STREET_PTS = 6, CS_STREET_MI = 3;
export const CS_RINGS = [2, 5, 10, 20];
export const CS_SPOTS = [1, 2]; // miles out from a town's middle, eight directions each
const SETS = ["green-belt", "area-of-outstanding-natural-beauty", "national-park"];
const FIELDS = "&field=name&field=dataset&field=end-date&limit=20";
const UA = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json" };

const f5 = (x) => x.toFixed(5);
// A point `mi` miles from c on a compass bearing (degrees).
export function offset(c, mi, deg) {
  const m = mi * 1609.344, a = deg * Math.PI / 180;
  return { lat: c.lat + m * Math.cos(a) / 111320, lng: c.lng + m * Math.sin(a) / (111320 * Math.cos(c.lat * Math.PI / 180)) };
}
// A 16-sided ring of radius `mi` miles, as WKT (longitude first), closed.
export function circleWkt(c, mi) {
  const pts = [];
  for (let i = 0; i <= 16; i++) { const p = offset(c, mi, (i % 16) * 22.5); pts.push(f5(p.lng) + " " + f5(p.lat)); }
  return "POLYGON((" + pts.join(",") + "))";
}
export function pointUrl(p) {
  return PDG + "?" + SETS.map((d) => "dataset=" + d).join("&") + "&latitude=" + f5(p.lat) + "&longitude=" + f5(p.lng) + FIELDS;
}
export function ringUrl(c, mi) {
  return PDG + "?dataset=area-of-outstanding-natural-beauty&dataset=national-park&geometry_relation=intersects&geometry=" +
    encodeURIComponent(circleWkt(c, mi)) + FIELDS;
}

// "Cannock Chase" -> "Cannock Chase National Landscape"; "Peak District" -> "Peak District National Park".
export function landName(e) {
  const n = String(e.name || "").replace(/\s+/g, " ").trim()
    .replace(/\s*\b(AONB|Area of Outstanding Natural Beauty|National Landscape|National Park)\s*$/i, "").trim();
  if (!n) return "";
  return n + (e.dataset === "national-park" ? " National Park" : " National Landscape");
}

// The entities at a point or in a ring that are still in force; null when the lookup failed.
export async function entities(url, fetchImpl) {
  try {
    const r = await (fetchImpl || fetchWithTimeout)(url, { headers: UA }, 9000);
    if (!r.ok) return null;
    const j = await r.json();
    if (!j || !Array.isArray(j.entities)) return null;
    return j.entities.filter((e) => e && !e["end-date"] && SETS.includes(e.dataset));
  } catch (e) { return null; }
}

// Run lookups a few at a time (the platform is quick, but there is no need to send 20 at once).
async function inTurns(urls, fetchImpl, width = 4) {
  const out = new Array(urls.length);
  for (let i = 0; i < urls.length; i += width) {
    const part = await Promise.all(urls.slice(i, i + width).map((u) => entities(u, fetchImpl)));
    part.forEach((v, k) => { out[i + k] = v; });
    if (part.some((v) => v === null)) return null;
  }
  return out;
}

// Point lookups -> how many were in green belt (and whose), and which National Landscapes / Parks they were inside.
export function summarisePoints(results) {
  let gb = 0;
  const by = new Set(), inside = new Map();
  for (const es of results) {
    const g = es.filter((e) => e.dataset === "green-belt");
    if (g.length) { gb++; g.forEach((e) => e.name && by.add(String(e.name).trim())); }
    for (const e of es) {
      if (e.dataset === "green-belt") continue;
      const n = landName(e);
      if (n) inside.set(n, (inside.get(n) || 0) + 1);
    }
  }
  return { gb, by: [...by].sort(), inside: [...inside.entries()].map(([n, c]) => ({ n, c })) };
}

export async function countrysideForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const key = "cs:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 365)) return rec.v;
  const pts = (await streetPoints(env, d, slug, postcodes, fetchImpl)).slice(0, CS_STREET_PTS);
  if (!pts.length) return { none: true };
  const res = await inTurns(pts.map(pointUrl).concat([ringUrl(middle(pts), CS_STREET_MI)]), fetchImpl);
  if (!res) return rec ? rec.v : { pending: true };
  const ring = res.pop();
  const s = summarisePoints(res);
  const inNames = new Set(s.inside.map((x) => x.n));
  const near = [...new Set(ring.map(landName).filter((n) => n && !inNames.has(n)))].sort();
  const v = { name, pcs: pts.length, gb: s.gb, by: s.by, inside: s.inside, near, mi: CS_STREET_MI, at: new Date().toISOString().slice(0, 10) };
  await kvPut(env, key, v, 400);
  return v;
}

export async function countrysideFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const key = "cs:" + centreKey(place);
  const rec = await kvGet(env, key);
  if (isFresh(rec, 365)) return rec.v;
  const c = await centreFor(env, place, fetchImpl);
  if (!c) return { none: true };
  const spots = [];
  for (const mi of CS_SPOTS) for (let k = 0; k < 8; k++) spots.push(offset(c, mi, k * 45));
  const res = await inTurns(spots.map(pointUrl).concat(CS_RINGS.map((mi) => ringUrl(c, mi))), fetchImpl);
  if (!res) return rec ? rec.v : { pending: true };
  const rings = res.splice(spots.length);
  const s = summarisePoints(res);
  // Each landscape or park at the smallest ring that reaches it.
  const seen = new Map();
  rings.forEach((es, i) => es.forEach((e) => { const n = landName(e); if (n && !seen.has(n)) seen.set(n, CS_RINGS[i]); }));
  const land = [...seen.entries()].map(([n, mi]) => ({ n, mi })).sort((a, b) => a.mi - b.mi || a.n.localeCompare(b.n)).slice(0, 4);
  const per = CS_SPOTS.map((_, i) => res.slice(i * 8, i * 8 + 8).filter((es) => es.some((e) => e.dataset === "green-belt")).length);
  const v = { name: place.name, gb: s.gb, of: spots.length, per, by: s.by, land, at: new Date().toISOString().slice(0, 10) };
  await kvPut(env, key, v, 400);
  return v;
}
