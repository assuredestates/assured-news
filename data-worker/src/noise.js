// Road and rail noise along a street, from Defra's strategic noise maps (2022, "Round 4"): modelled yearly averages on
// a 10 metre grid, 4 metres above the ground, Open Government Licence. Each of the street's postcodes is looked up on
// the Lden maps (day, evening and night, with evening and night weighted up). Values below 40 dB are not mapped and
// come back as 0. Kept a year per street (the maps are redone every five years).
import { fetchWithTimeout, kvGet, kvPut, isFresh, median } from "./util.js";
import { streetPoints } from "./geo.js";

export const NOISE_WMS = {
  road: ["https://environment.data.gov.uk/spatialdata/road-noise-all-metrics-england-round-4/wms", "Road_Noise_Lden_England_Round_4_All"],
  rail: ["https://environment.data.gov.uk/spatialdata/noise-data/wms", "Rail_Noise_Lden_England_Round_4_All"],
};
export const NOISE_PTS = 6; // postcodes looked up per street
const UA = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json" };

export function noiseUrl(kind, p) {
  const [base, layer] = NOISE_WMS[kind];
  const d = 0.0001, f = (x) => x.toFixed(5);
  const bbox = [f(p.lng - d), f(p.lat - d), f(p.lng + d), f(p.lat + d)].join(",");
  return base + "?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetFeatureInfo&LAYERS=" + layer + "&QUERY_LAYERS=" + layer +
    "&CRS=CRS:84&BBOX=" + bbox + "&WIDTH=3&HEIGHT=3&I=1&J=1&INFO_FORMAT=application/json&STYLES=";
}

// One point's level in dB: 0 when it is below what the maps show, null when the lookup failed.
export async function noiseAt(kind, p, fetchImpl) {
  try {
    const r = await (fetchImpl || fetchWithTimeout)(noiseUrl(kind, p), { headers: UA }, 8000);
    if (!r.ok) return null;
    const j = await r.json();
    const f = j && Array.isArray(j.features) && j.features[0];
    const v = f && f.properties ? Number(f.properties.GRAY_INDEX) : NaN;
    if (!isFinite(v)) return null;
    return v > 0 ? Math.round(v) : 0;
  } catch (e) { return null; }
}

export function summariseNoise(vals) {
  const got = vals.filter((v) => v !== null);
  if (!got.length) return null;
  return { med: Math.round(median(got)), max: Math.max(...got), n: got.length };
}

export async function noiseForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const key = "noise:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 365)) return rec.v;
  const pts = (await streetPoints(env, d, slug, postcodes, fetchImpl)).slice(0, NOISE_PTS);
  if (!pts.length) return { none: true };
  const [road, rail] = await Promise.all(["road", "rail"].map((k) => Promise.all(pts.map((p) => noiseAt(k, p, fetchImpl)))));
  const v = { name, pcs: pts.length, road: summariseNoise(road), rail: summariseNoise(rail), at: new Date().toISOString().slice(0, 10) };
  if (!v.road || !v.rail) return rec ? rec.v : { pending: true };
  await kvPut(env, key, v, 400);
  return v;
}
