// Surface water flooding along a street: the Environment Agency's Risk of Flooding from Surface Water map (NaFRA2,
// updated November 2026, Open Government Licence), looked up at the middle of each of the street's postcodes. The map
// has three nested extents (High: 3.3% a year or more, Medium: 1% to 3.3%, Low: 0.1% to 1%); a point outside all three
// is Very low. Kept a year per street, like the noise maps, and looked up one point at a time with a cool-down.
import { fetchWithTimeout, kvGet, kvPut, isFresh } from "./util.js";
import { streetPoints } from "./geo.js";

export const SW_WMS = "https://environment.data.gov.uk/spatialdata/nafra2-risk-of-flooding-from-surface-water/wms";
export const SW_PTS = 4;
export const SW_COOL = "sw:cool", SW_COOL_MIN = 20;
export const SW_BANDS = ["vl", "l", "m", "h"];
const BAND = { low: "l", medium: "m", high: "h" };
const UA = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json" };

export function surfaceUrl(p) {
  const d = 0.0001, f = (x) => x.toFixed(5);
  const bbox = [f(p.lng - d), f(p.lat - d), f(p.lng + d), f(p.lat + d)].join(",");
  return SW_WMS + "?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetFeatureInfo&LAYERS=rofsw&QUERY_LAYERS=rofsw&STYLES=" +
    "&CRS=CRS:84&BBOX=" + bbox + "&WIDTH=3&HEIGHT=3&I=1&J=1&INFO_FORMAT=application/json&FEATURE_COUNT=5&propertyName=risk_band";
}

// One point's band ("h", "m", "l" or "vl"), or null when the lookup failed.
export async function surfaceAt(p, fetchImpl) {
  try {
    const r = await (fetchImpl || fetchWithTimeout)(surfaceUrl(p), { headers: UA }, 8000);
    if (!r.ok) return null;
    const j = await r.json();
    if (!j || !Array.isArray(j.features)) return null;
    let best = 0;
    for (const f of j.features) {
      const b = BAND[String((f.properties && f.properties.risk_band) || "").toLowerCase()];
      if (b) best = Math.max(best, SW_BANDS.indexOf(b));
    }
    return SW_BANDS[best];
  } catch (e) { return null; }
}

export async function surfaceForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const key = "sw:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, rec && rec.v && rec.v.part ? 60 : 365)) return rec.v;
  const pts = (await streetPoints(env, d, slug, postcodes, fetchImpl)).slice(0, SW_PTS);
  if (!pts.length) return { none: true };
  if (isFresh(await kvGet(env, SW_COOL), SW_COOL_MIN / 1440)) return rec ? rec.v : { pending: true };
  const got = [];
  for (const p of pts) {
    const b = await surfaceAt(p, fetchImpl);
    if (b === null) { await kvPut(env, SW_COOL, 1, SW_COOL_MIN / 1440); break; }
    got.push({ pc: p.pc, b });
  }
  if (got.length < Math.ceil(pts.length / 2)) return rec ? rec.v : { pending: true };
  const v = { name, pcs: got, at: new Date().toISOString().slice(0, 10) };
  if (got.length < pts.length) v.part = true;
  await kvPut(env, key, v, got.length === pts.length ? 400 : 60);
  return v;
}
