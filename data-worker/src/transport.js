// Nearest train stations and tram stops, from our monthly copy of NaPTAN (Department for Transport, Open Government
// Licence) in site-data/area/stations.json: [[name, lat, lng, "r" rail | "t" tram]]. Distances are in a straight line.
// Street pages also get the bus stops within a 5-minute walk, from site-data/area/bus/<tile>.json (tiles of 0.1 by 0.1
// degrees, named floor(lat*10)_floor(lng*10), each {"s": [[name, lat, lng]]}).
import { dataJson } from "./sitedata.js";
import { streetPoints, middle, metres, miles } from "./geo.js";
import { centreFor } from "./area.js";

export function nearest(list, at, kind, n, maxMiles) {
  return (list || []).filter((s) => s[3] === kind)
    .map((s) => ({ n: s[0], mi: Math.round(miles(metres(at, { lat: s[1], lng: s[2] })) * 10) / 10 }))
    .filter((s) => s.mi <= maxMiles)
    .sort((a, b) => a.mi - b.mi || (a.n.length - b.n.length) || (a.n < b.n ? -1 : 1))
    // One station can be listed twice (e.g. "X" and "X High Level" platforms): keep the shorter name.
    .filter((s, i, all) => !all.slice(0, i).some((k) => s.n.startsWith(k.n + " ") && Math.abs(s.mi - k.mi) <= 0.3))
    .slice(0, n);
}

export function stationsNear(data, at, wide) {
  // Count every station in range (railN), then list only the nearest few.
  const allRail = nearest(data.s, at, "r", 999, wide ? 4 : 8);
  const rail = allRail.slice(0, wide ? 6 : 3);
  const tram = nearest(data.s, at, "t", 2, wide ? 3 : 1.5);
  if (!rail.length && !tram.length) return null;
  return { rail, tram, railN: allRail.length, built: data.built };
}

export const BUS_M = 400; // about a 5-minute walk

export function busTiles(pts, padM) {
  const keys = new Set();
  for (const p of pts) {
    const dLat = padM / 111320, dLng = padM / (111320 * Math.cos(p.lat * Math.PI / 180));
    for (const la of [p.lat - dLat, p.lat + dLat]) for (const ln of [p.lng - dLng, p.lng + dLng]) keys.add(Math.floor(la * 10) + "_" + Math.floor(ln * 10));
  }
  return [...keys];
}

// Stops within r metres of any of the street's postcodes: how many, and the nearest three (to the nearest 10 m).
export function busNear(stops, pts, r = BUS_M) {
  const all = [];
  for (const s of stops || []) {
    let best = Infinity;
    for (const p of pts) best = Math.min(best, metres(p, { lat: s[1], lng: s[2] }));
    if (best <= r) all.push({ n: s[0], m: Math.max(10, Math.round(best / 10) * 10) });
  }
  all.sort((a, b) => a.m - b.m || (a.n < b.n ? -1 : 1));
  return { n: all.length, near: all.slice(0, 3) };
}

export async function transportForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const data = await dataJson(env, "area/stations.json", fetchImpl);
  const pts = await streetPoints(env, d, slug, postcodes, fetchImpl);
  const at = middle(pts);
  if (!at) return { none: true };
  const v = data && Array.isArray(data.s) ? stationsNear(data, at, false) : null;
  const tiles = await Promise.all(busTiles(pts, BUS_M).map((k) => dataJson(env, "area/bus/" + k + ".json", fetchImpl)));
  const stops = [].concat(...tiles.map((t) => (t && Array.isArray(t.s) ? t.s : [])));
  const bus = stops.length ? busNear(stops, pts) : null;
  if (!v && !(bus && bus.n)) return { none: true };
  return Object.assign({ name, rail: [], tram: [] }, v || {}, bus && bus.n ? { bus } : {});
}

export async function transportForPlace(env, place, fetchImpl) {
  const data = await dataJson(env, "area/stations.json", fetchImpl);
  if (!data || !Array.isArray(data.s)) return { none: true };
  const at = await centreFor(env, place, fetchImpl);
  if (!at) return { none: true };
  const v = stationsNear(data, at, true);
  return v ? Object.assign({ name: place.name }, v) : { none: true };
}
