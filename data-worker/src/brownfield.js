// New homes planned nearby: the brownfield land registers that every council in England keeps of previously developed
// land it judges suitable for housing, with the number of homes it expects there (planning.data.gov.uk, Open
// Government Licence). Towns get the sites within 3 km of the middle; streets get those within 1 km. Kept 30 days.
import { fetchWithTimeout, kvGet, kvPut, isFresh } from "./util.js";
import { streetPoints, middle, boxWkt, wktPoint, metres, miles } from "./geo.js";
import { centreFor, centreKey } from "./area.js";
import { PDG, titleCase } from "./planning.js";

export const BF_TOWN_M = 3000, BF_STREET_M = 1000, BF_LIMIT = 500;
const UA = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json" };

export function brownfieldUrl(at, radiusM) {
  return PDG + "?dataset=brownfield-land&geometry=" + encodeURIComponent(boxWkt([at], radiusM)) + "&geometry_relation=intersects&limit=" + BF_LIMIT;
}

const int = (x) => { const n = parseInt(String(x == null ? "" : x).replace(/[^0-9]/g, ""), 10); return isFinite(n) ? n : null; };

// Register entries -> { n sites, lo-hi homes in all, ok = sites with planning permission, top = the biggest five }.
export function brownfieldSummary(entities, at, radiusM) {
  const sites = [];
  for (const e of entities || []) {
    if (e["end-date"]) continue; // taken off the register
    const p = wktPoint(e.point || e.geometry);
    if (!p) continue;
    const m = metres(at, p);
    if (m > radiusM) continue;
    let lo = int(e["minimum-net-dwellings"]), hi = int(e["maximum-net-dwellings"]);
    if (lo == null) lo = hi;
    if (hi == null || hi < lo) hi = lo;
    if (!hi) continue; // no homes expected here
    const raw = String(e["site-address"] || e.name || "").replace(/\s+/g, " ").trim();
    const name = (raw === raw.toUpperCase() ? titleCase(raw) : raw).slice(0, 90);
    sites.push({ n: name, lo, hi, ok: String(e["planning-permission-status"] || "") === "permissioned", mi: Math.round(miles(m) * 10) / 10 });
  }
  if (!sites.length) return null;
  const top = sites.slice().sort((a, b) => b.hi - a.hi || a.mi - b.mi).slice(0, 5);
  return {
    n: sites.length, lo: sites.reduce((a, s) => a + s.lo, 0), hi: sites.reduce((a, s) => a + s.hi, 0),
    ok: sites.filter((s) => s.ok).length, more: (entities || []).length >= BF_LIMIT, top,
  };
}

async function lookup(env, key, at, radiusM, fetchImpl) {
  const rec = await kvGet(env, key);
  if (isFresh(rec, 30)) return rec.v;
  let j = null;
  try {
    const r = await (fetchImpl || fetchWithTimeout)(brownfieldUrl(at, radiusM), { headers: UA }, 12000);
    if (r.ok) j = await r.json();
  } catch (e) {}
  if (!j || !Array.isArray(j.entities)) return rec ? rec.v : { pending: true };
  const s = brownfieldSummary(j.entities, at, radiusM);
  const v = s ? Object.assign({ r: Math.round(miles(radiusM) * 10) / 10, at: new Date().toISOString().slice(0, 10) }, s) : { none: true };
  await kvPut(env, key, v, 45);
  return v;
}

export async function brownfieldFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const c = await centreFor(env, place, fetchImpl);
  if (!c) return { none: true };
  const v = await lookup(env, "bf:" + centreKey(place), c, BF_TOWN_M, fetchImpl);
  return v.none || v.pending ? v : Object.assign({ name: place.name }, v);
}

// Street pages show counts only, no site names (a register entry can name a single house).
export async function brownfieldForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const at = middle(await streetPoints(env, d, slug, postcodes, fetchImpl));
  if (!at) return { none: true };
  const v = await lookup(env, "bf:st:" + d + ":" + slug, at, BF_STREET_M, fetchImpl);
  if (v.none || v.pending) return v;
  return { name, r: v.r, n: v.n, lo: v.lo, hi: v.hi, ok: v.ok, near: v.top.length ? v.top.reduce((a, s) => Math.min(a, s.mi), 99) : null };
}
