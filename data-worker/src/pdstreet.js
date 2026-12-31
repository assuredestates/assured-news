// Two PropertyData lookups for street pages, each 1 credit:
//   price per square foot: /sold-prices-per-sqf for the street's main postcode (the 20 nearest sales in the last
//     18 months, with floor areas from their energy certificates);
//   shared houses: /national-hmo-register for the same postcode (the 10 nearest homes on councils' HMO licence registers).
// PropertyData's terms let us keep a reply at most 60 days and not republish it as a dataset, so only a small summary
// (no addresses, no names) is kept in KV for 55 days, and nothing goes in the public repository. Credits are shared
// with the report pages and council tax, so each kind stops at a daily cap (SQF_DAY, HMO_DAY; default 2 each since 24 Dec 2026, to make the 2,000 monthly credits last).
import { fetchWithTimeout, kvGet, kvPut, isFresh, cleanPostcode, median } from "./util.js";

export const PD_BASE = "https://api.propertydata.co.uk/";
export const HMO_RESULTS = 10, HMO_NEAR_MI = 0.25;
const KEEP = 55;

// One more lookup of this kind today? Counted in KV (close enough: KV is not instant across data centres).
export async function spendDay(env, kind, capVar, def = 10) {
  const raw = env[capVar];
  const cap = Math.max(0, parseInt(raw == null || raw === "" ? String(def) : raw, 10) || 0);
  const key = kind + ":day:" + new Date().toISOString().slice(0, 10);
  const rec = await kvGet(env, key);
  const n = rec && typeof rec.v === "number" ? rec.v : 0;
  if (n >= cap) return false;
  await kvPut(env, key, n + 1, 3);
  return true;
}

const avg = (xs) => xs.reduce((a, x) => a + x, 0) / xs.length;

// /sold-prices-per-sqf reply -> { avg, lo, hi (the middle 70%), n, mi (radius), from, to (YYYY-MM), area (typical
// floor area, sq ft), house, flat ({ avg, n } when there are at least 3) } or null.
export function parseSqf(j) {
  const d = j && j.status === "success" ? j.data : null;
  if (!d) return null;
  const n = parseInt(d.points_analysed, 10), a = Math.round(Number(d.average));
  if (!(n >= 8) || !(a > 0)) return null;
  const r = Array.isArray(d["70pc_range"]) ? d["70pc_range"].map(Number) : [];
  const rows = (Array.isArray(d.raw_data) ? d.raw_data : []).filter((x) => x && Number(x.price_per_sqf) > 0);
  const grp = (test) => {
    const xs = rows.filter((x) => test(String(x.type || ""))).map((x) => Number(x.price_per_sqf));
    return xs.length >= 3 ? { avg: Math.round(avg(xs)), n: xs.length } : null;
  };
  const areas = rows.map((x) => Number(x.sqf)).filter((x) => x > 0);
  const ym = (s) => /^\d{4}-\d{2}/.test(String(s || "")) ? String(s).slice(0, 7) : null;
  const mi = Number(d.radius);
  return {
    avg: a, lo: r[0] > 0 ? Math.round(r[0]) : null, hi: r[1] > 0 ? Math.round(r[1]) : null, n,
    mi: isFinite(mi) && mi > 0 ? Math.round(mi * 100) / 100 : null, from: ym(d.date_earliest), to: ym(d.date_latest),
    area: areas.length >= 5 ? Math.round(median(areas) / 10) * 10 : null,
    house: grp((t) => /house|bungalow/.test(t)), flat: grp((t) => /flat|maisonette/.test(t)),
  };
}

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
// "30th June 2027" -> a Date (UTC), or null.
export function licenceDate(s) {
  const m = /(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)\s+(\d{4})/i.exec(String(s || ""));
  if (!m) return null;
  const mo = MONTHS.indexOf(m[2].toLowerCase());
  return mo < 0 ? null : new Date(Date.UTC(+m[3], mo, +m[1]));
}
// Lower-case words only, for matching a street name inside an address.
export function words(s) { return " " + String(s || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim() + " "; }

// /national-hmo-register reply -> { on (on the street), near (within a quarter mile), got, more (every result was
// within a quarter mile, so there are probably more), next (miles to the nearest when none is near), occ [lo, hi] }.
// Registers are often months behind with renewals, so a licence counts until a year after its end date; older ones
// are left out. Counts only: no addresses, no licence holders.
export function parseHmo(j, street, today) {
  const list = j && j.status === "success" && j.data && Array.isArray(j.data.hmos) ? j.data.hmos : null;
  if (!list) return null;
  const cut = (today || new Date()).getTime() - 365 * 86400000;
  const live = list.filter((h) => { const t = licenceDate(h && h.licence_expiry); return h && (!t || t.getTime() >= cut); });
  const want = words(street);
  const dist = (h) => { const x = Number(h.distance_miles); return isFinite(x) ? x : 99; };
  const near = live.filter((h) => dist(h) <= HMO_NEAR_MI);
  const occ = near.map((h) => parseInt(h.occupancy, 10)).filter((x) => x > 0 && x < 100).sort((a, b) => a - b);
  const v = {
    on: want.trim() ? live.filter((h) => words(h.address).includes(want)).length : 0,
    near: near.length, got: live.length,
    more: list.length >= HMO_RESULTS && near.length === live.length && live.length > 0,
  };
  if (!near.length && live.length) v.next = Math.round(Math.min(...live.map(dist)) * 10) / 10;
  if (occ.length) v.occ = [occ[Math.floor(occ.length * 0.15)], occ[Math.ceil(occ.length * 0.85) - 1]];
  return v;
}

export async function pdGet(env, path, fetchImpl) {
  try {
    const r = await (fetchImpl || fetchWithTimeout)(PD_BASE + path, { headers: { "X-API-Key": env.PROPERTYDATA_KEY, accept: "application/json" } }, 9000);
    return await r.json();
  } catch (e) { return null; }
}

// The street's postcodes in order (most sales first); PropertyData doesn't know every postcode (X07), so try two.
export async function forStreet(env, kind, capVar, key, postcodes, ask, parse, fetchImpl) {
  const rec = await kvGet(env, key);
  if (isFresh(rec, KEEP)) return rec.v;
  if (!env.PROPERTYDATA_KEY) return { none: true };
  const pcs = (postcodes || []).map(cleanPostcode).filter(Boolean).slice(0, 2);
  if (!pcs.length) return { none: true };
  for (const pc of pcs) {
    if (!(await spendDay(env, kind, capVar, 2))) return { pending: true };
    const j = await pdGet(env, ask(pc), fetchImpl);
    if (j && j.status === "error" && /X07/.test(String(j.code || ""))) continue; // postcode not known: try the next
    if (!j || j.status !== "success") return { pending: true }; // rate limit or a hiccup: try again another day
    const v = parse(j);
    const out = v ? Object.assign({ pc, at: new Date().toISOString().slice(0, 10) }, v) : { none: true };
    await kvPut(env, key, out, KEEP);
    return out;
  }
  const out = { none: true };
  await kvPut(env, key, out, KEEP);
  return out;
}

export async function sqfForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const v = await forStreet(env, "sqf", "SQF_DAY", "sqf:" + d + ":" + slug, postcodes,
    (pc) => "sold-prices-per-sqf?postcode=" + encodeURIComponent(pc) + "&points=20", parseSqf, fetchImpl);
  return v.none || v.pending ? v : Object.assign({ name }, v);
}

export async function hmoForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const v = await forStreet(env, "hmo", "HMO_DAY", "hmo:" + d + ":" + slug, postcodes,
    (pc) => "national-hmo-register?postcode=" + encodeURIComponent(pc) + "&results=" + HMO_RESULTS, (j) => parseHmo(j, name), fetchImpl);
  return v.none || v.pending ? v : Object.assign({ name }, v);
}
