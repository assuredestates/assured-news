// Everyday places near a town or a street: supermarkets, parks, pharmacies and pubs from OpenStreetMap
// (site-data/area/places.json, rebuilt monthly by tools/area-data/build.py places; (c) OpenStreetMap contributors,
// Open Database Licence), plus the nearest GP practice on street pages (site-data/area/nhs.json, NHS ODS).
import { kvGet, kvPut, isFresh } from "./util.js";
import { dataJson } from "./sitedata.js";
import { centreFor } from "./area.js";
import { streetPoints, middle, metres, miles } from "./geo.js";

export const PLACE_KINDS = ["s", "p", "ph", "pub"]; // supermarkets, parks, pharmacies, pubs
export const PL_R = 1, PL_MAX = 3; // count within 1 mile of a town's centre; list nothing over 3 miles away
export const AE_MAX = 25; // hospitals with A&E ("ae", OpenStreetMap emergency=yes): the nearest within 25 miles

const mi1 = (m) => Math.round(miles(m) * 10) / 10;

// The nearest n entries of [name, lat, lng, ...] within maxMi, and how many lie within r miles.
export function nearestPlaces(list, at, n = 3, maxMi = PL_MAX, r = PL_R) {
  const dLat = maxMi / 69, dLng = maxMi / (69 * Math.cos(at.lat * Math.PI / 180));
  const all = [];
  for (const x of list || []) {
    if (Math.abs(x[1] - at.lat) > dLat || Math.abs(x[2] - at.lng) > dLng) continue;
    const mi = mi1(metres(at, { lat: x[1], lng: x[2] }));
    if (mi <= maxMi) all.push({ n: x[0], mi });
  }
  all.sort((a, b) => a.mi - b.mi || (a.n < b.n ? -1 : 1));
  return { n: all.filter((x) => x.mi <= r).length, near: all.slice(0, n) };
}

export async function placesFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const [c, data] = await Promise.all([centreFor(env, place, fetchImpl), dataJson(env, "area/places.json", fetchImpl)]);
  if (!c || !data) return { none: true };
  const v = { name: place.name, r: PL_R, built: data.built || "" };
  let any = false;
  for (const k of PLACE_KINDS) { v[k] = nearestPlaces(data[k], c); if (v[k].near.length) any = true; }
  if (Array.isArray(data.ae)) { const ae = nearestPlaces(data.ae, c, 2, AE_MAX, 0); if (ae.near.length) v.ae = ae.near; }
  return any ? v : { none: true };
}

// A street page: the single nearest of each, from the middle of the street's postcodes. Kept 30 days.
export async function placesForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const key = "places2:" + d + ":" + slug; // 2: nearest A&E added (23 Dec 2026)
  const rec = await kvGet(env, key);
  if (isFresh(rec, 30)) return rec.v;
  const pts = await streetPoints(env, d, slug, postcodes, fetchImpl);
  const at = middle(pts);
  if (!at) return { none: true };
  const [data, nhs] = await Promise.all([dataJson(env, "area/places.json", fetchImpl), dataJson(env, "area/nhs.json", fetchImpl)]);
  if (!data) return { pending: true };
  const near = {};
  for (const k of PLACE_KINDS) {
    const x = nearestPlaces(data[k], at, 1, 5, 0.5);
    if (x.near.length) near[k] = { n: x.near[0].n, mi: x.near[0].mi, c: x.n };
  }
  if (Array.isArray(data.ae)) {
    const ae = nearestPlaces(data.ae, at, 1, AE_MAX, 0);
    if (ae.near.length) near.ae = { n: ae.near[0].n, mi: ae.near[0].mi };
  }
  if (nhs && Array.isArray(nhs.g)) {
    const g = nearestPlaces(nhs.g, at, 1, 5, 1);
    if (g.near.length) near.gp = { n: g.near[0].n, mi: g.near[0].mi };
  }
  if (!Object.keys(near).length) return { none: true };
  const v = { name, near, at: new Date().toISOString().slice(0, 10) };
  await kvPut(env, key, v, 45);
  return v;
}
