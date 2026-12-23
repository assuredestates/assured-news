// Food hygiene ratings for a town, neighbourhood or postcode district: how the cafes, restaurants, takeaways and pubs
// there were rated by their council (Food Standards Agency, Open Government Licence). Built monthly into
// site-data/area/food.json as counts per postcode district by rating 0-5; no business names are kept.
import { dataJson } from "./sitedata.js";

export async function foodFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const data = await dataJson(env, "area/food.json", fetchImpl);
  if (!data || !data.d) return { none: true };
  const r = [0, 0, 0, 0, 0, 0], ds = [];
  for (const p of place.parts || []) {
    const x = data.d[p.d];
    if (!Array.isArray(x) || ds.includes(p.d)) continue;
    ds.push(p.d);
    for (let i = 0; i < 6; i++) r[i] += x[i] || 0;
  }
  const n = r.reduce((a, b) => a + b, 0);
  if (n < 10) return { none: true };
  return { name: place.name, ds, n, r, built: data.built || "" };
}
