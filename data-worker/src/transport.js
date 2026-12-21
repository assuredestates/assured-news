// Nearest train stations and tram stops, from our monthly copy of NaPTAN (Department for Transport, Open Government
// Licence) in site-data/area/stations.json: [[name, lat, lng, "r" rail | "t" tram]]. Distances are in a straight line.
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
  const rail = nearest(data.s, at, "r", wide ? 6 : 3, wide ? 4 : 8);
  const tram = nearest(data.s, at, "t", 2, wide ? 3 : 1.5);
  if (!rail.length && !tram.length) return null;
  return { rail, tram, built: data.built };
}

export async function transportForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const data = await dataJson(env, "area/stations.json", fetchImpl);
  if (!data || !Array.isArray(data.s)) return { none: true };
  const pts = await streetPoints(env, d, slug, postcodes, fetchImpl);
  const at = middle(pts);
  if (!at) return { none: true };
  const v = stationsNear(data, at, false);
  return v ? Object.assign({ name }, v) : { none: true };
}

export async function transportForPlace(env, place, fetchImpl) {
  const data = await dataJson(env, "area/stations.json", fetchImpl);
  if (!data || !Array.isArray(data.s)) return { none: true };
  const at = await centreFor(env, place, fetchImpl);
  if (!at) return { none: true };
  const v = stationsNear(data, at, true);
  return v ? Object.assign({ name: place.name }, v) : { none: true };
}
