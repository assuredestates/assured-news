// Drive times by car with clear roads, from our copy worked out every three months from OpenStreetMap roads with
// OSRM (site-data/area/drive/<DISTRICT>.json, tools/drive/build.py): minutes to Birmingham city centre, Birmingham
// Airport and the nearest motorway junction, for each postcode sector. ODbL, (c) OpenStreetMap contributors.
import { dataJson } from "./sitedata.js";

function pack(v, name) {
  if (!Array.isArray(v) || v.length < 4) return null;
  return { name, city: v[0], air: v[1], mway: v[2], j: v[3] };
}

// The sector most of the street's postcodes are in ("WS13 6EU" -> "6").
export function mainSector(d, postcodes) {
  const n = {};
  for (const pc of postcodes || []) {
    const m = String(pc).toUpperCase().replace(/\s+/g, " ").match(/^([A-Z]{1,2}\d[A-Z\d]?) (\d)[A-Z]{2}$/);
    if (m && m[1] === d) n[m[2]] = (n[m[2]] || 0) + 1;
  }
  let best = "", top = 0;
  for (const [k, c] of Object.entries(n)) if (c > top) { best = k; top = c; }
  return best;
}

export async function driveForStreet(env, d, name, postcodes, fetchImpl) {
  const f = await dataJson(env, "area/drive/" + d + ".json", fetchImpl);
  if (!f) return { none: true };
  const s = mainSector(d, postcodes);
  const v = pack((s && f.s && f.s[s]) || f.d, name);
  return v ? Object.assign(v, { built: f.built }) : { none: true };
}

// An area or town page: its first postcode district (the sectors it covers, if it only covers some), using the
// sector with the median drive to Birmingham so one far corner doesn't speak for the whole place.
export async function driveForPlace(env, place, fetchImpl) {
  if (!place || place.county || !place.parts || !place.parts.length) return { none: true };
  const part = place.parts[0];
  const f = await dataJson(env, "area/drive/" + part.d + ".json", fetchImpl);
  if (!f) return { none: true };
  let v = f.d;
  if (part.sectors && f.s) {
    const list = part.sectors.map((k) => f.s[k]).filter(Boolean).sort((a, b) => a[0] - b[0]);
    if (list.length) v = list[Math.floor((list.length - 1) / 2)];
  }
  const out = pack(v, place.name);
  return out ? Object.assign(out, { built: f.built }) : { none: true };
}
