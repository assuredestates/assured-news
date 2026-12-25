// Energy Performance Certificates from the government register ("Get energy performance of buildings data",
// MHCLG). The bearer token is the Worker secret EPC_TOKEN (from the owner's account page on that service, signed in
// with GOV.UK One Login); it is never written in code.
//
// Licence (the service's "Licensing restrictions" page): everything except the address fields is Open Government
// Licence. The address fields are Ordnance Survey / Royal Mail data that may only be used for purposes about the
// energy performance of buildings, which includes "promotion and better understanding of the current energy
// efficiency of buildings ... in the building sale or rental markets". So:
//   - a visitor's own home: we look it up when they ask, show it to them, and keep nothing (no store, short cache);
//   - street pages: we only keep and show counts of ratings, never an address or a house number.
import { fetchWithTimeout, kvGet, kvPut, isFresh, cleanPostcode, cleanDistrict } from "./util.js";

export const EPC_API = "https://api.get-energy-performance-data.communities.gov.uk";
export const BANDS = ["A", "B", "C", "D", "E", "F", "G"];

async function epcGet(env, path, fetchImpl) {
  if (!env.EPC_TOKEN) return { status: 0, data: null };
  const r = await (fetchImpl || fetchWithTimeout)(EPC_API + path, {
    headers: { authorization: "Bearer " + env.EPC_TOKEN, accept: "application/json" },
  }, 9000);
  if (r.status === 404) return { status: 404, data: null };
  if (!r.ok) return { status: r.status, data: null };
  return { status: 200, data: await r.json() };
}

// The search answer wraps the list in "data"; be lenient about the exact shape.
export function records(j) {
  if (!j) return [];
  const d = j.data !== undefined ? j.data : j;
  if (Array.isArray(d)) return d;
  if (d && typeof d === "object") { for (const k of Object.keys(d)) if (Array.isArray(d[k])) return d[k]; }
  return [];
}

export async function search(env, params, fetchImpl) {
  const qs = new URLSearchParams(Object.assign({ page_size: "5000" }, params)).toString();
  const r = await epcGet(env, "/api/domestic/search?" + qs, fetchImpl);
  return { status: r.status, list: records(r.data) };
}

const band = (r) => String(r.currentEnergyEfficiencyBand || r.currentEnergyRating || r.current_energy_rating || "").toUpperCase().trim();
const regDate = (r) => String(r.registrationDate || r.lodgementDate || r.lodgement_date || "").slice(0, 10);
const lines = (r) => [r.addressLine1, r.addressLine2, r.addressLine3, r.addressLine4].filter(Boolean).join(", ");
export const norm = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

// The newest certificate for each home (by UPRN, else by the address lines).
export function newestPerHome(list) {
  const m = new Map();
  for (const r of list) {
    if (!BANDS.includes(band(r))) continue;
    const k = r.uprn ? "u" + r.uprn : "a" + norm(lines(r)) + "|" + norm(r.postcode);
    const o = m.get(k);
    if (!o || regDate(r) > regDate(o)) m.set(k, r);
  }
  return [...m.values()];
}

// Does a certificate's address match what the visitor typed ("12 Birks Street", "Flat 2, 5 High St")?
// Every number they typed must be in the certificate's first lines, and so must the first word of the street.
export function matchesTyped(r, typed) {
  const t = norm(typed);
  if (!t) return false;
  const a = " " + norm([r.addressLine1, r.addressLine2, r.addressLine3].filter(Boolean).join(" ")) + " ";
  const nums = t.match(/\b\d+[A-Z]?\b/g) || [];
  for (const n of nums) if (!a.includes(" " + n + " ")) return false;
  const words = t.replace(/\b\d+[A-Z]?\b/g, " ").split(" ").filter((w) => w.length > 2 && !/^(FLAT|APARTMENT|UNIT|THE|ROAD|STREET|LANE|AVENUE|CLOSE|DRIVE)$/.test(w));
  if (!nums.length && !words.length) return false;
  if (words.length && !a.includes(" " + words[0])) return false;
  return true;
}

function addYears(iso, n) { const d = new Date(iso + "T12:00:00Z"); d.setUTCFullYear(d.getUTCFullYear() + n); return d.toISOString().slice(0, 10); }

// A certificate's "description" can be plain text, {value: text}, {description: ...} or a list of those (one per part
// of the building): the first readable text, at most 120 characters.
export function descOf(v, depth = 0) {
  if (v == null || depth > 4) return "";
  if (typeof v === "string") { const t = v.replace(/\s+/g, " ").trim(); return t.length > 2 && t.length <= 160 && /[a-z]/i.test(t) ? t.slice(0, 120) : ""; }
  if (Array.isArray(v)) { for (const x of v) { const d = descOf(x, depth + 1); if (d) return d; } return ""; }
  if (typeof v === "object") return descOf(v.description ?? v.value ?? v.text ?? v.Description ?? "", depth + 1);
  return "";
}

// Look through a full certificate (its keys vary by schema) for the potential rating, the floor area, and the walls
// and main heating descriptions (for the back office's material information).
export function extras(cert) {
  const out = {};
  const walk = (o, depth) => {
    if (!o || typeof o !== "object" || depth > 6) return;
    for (const [k, v] of Object.entries(o)) {
      const kl = k.toLowerCase().replace(/[^a-z]/g, "");
      if (!out.potential && /potentialenergy(efficiency)?(band|rating)$|^energyratingpotential$|^potentialenergyrating$/.test(kl) && typeof v === "string" && BANDS.includes(v.toUpperCase().trim())) out.potential = v.toUpperCase().trim();
      else if (!out.area && /^totalfloorarea$/.test(kl) && isFinite(parseFloat(v)) && parseFloat(v) > 10) out.area = Math.round(parseFloat(v));
      else if (!out.ptype && /^propertytype$/.test(kl) && typeof v === "string" && v.length < 40) out.ptype = v;
      else if (!out.form && /^builtform$/.test(kl) && typeof v === "string" && v.length < 40) out.form = v;
      else if (!out.age && /^constructionageband$|^constructionage$/.test(kl) && (typeof v === "string" || typeof v === "number") && String(v).length < 60) out.age = String(v);
      else if (!out.walls && /^walls?(description)?$/.test(kl)) { const d = descOf(v); if (d) out.walls = d; }
      else if (!out.heating && /^main(heating|heat)(description)?$/.test(kl)) { const d = descOf(v); if (d) out.heating = d; }
      else if (!out.fuel && /^mainfuel(type)?$/.test(kl)) { const d = descOf(v); if (d && !/^\d+$/.test(d)) out.fuel = d; }
      if (v && typeof v === "object") walk(v, depth + 1);
    }
  };
  walk(cert, 0);
  return out;
}

// A visitor's own home: postcode + what they typed (or the UPRN from the address finder).
export async function home(env, q, fetchImpl) {
  const pc = cleanPostcode(q.pc);
  const uprn = /^\d{1,12}$/.test(String(q.u || "")) ? String(q.u) : "";
  if (!pc && !uprn) return { none: true, why: "input" };
  let found = [];
  if (uprn) {
    const r = await search(env, { uprn: uprn.padStart(12, "0") }, fetchImpl);
    found = newestPerHome(r.list);
  }
  if (!found.length && pc && q.a) {
    const r = await search(env, { postcode: pc }, fetchImpl);
    found = newestPerHome(r.list.filter((x) => matchesTyped(x, q.a)));
  }
  if (found.length !== 1) return { none: true, why: found.length ? "several" : "notfound" };
  const c = found[0];
  const date = regDate(c);
  const until = date ? addYears(date, 10) : "";
  const today = new Date().toISOString().slice(0, 10);
  const out = { band: band(c), date, until, expired: !!until && until <= today, cert: c.certificateNumber || "" };
  if (c.certificateNumber) {
    try {
      const full = await epcGet(env, "/api/certificate?certificate_number=" + encodeURIComponent(c.certificateNumber), fetchImpl);
      if (full.status === 200) Object.assign(out, extras(full.data));
    } catch (e) {}
  }
  return out;
}

// Street pages: counts of the newest rating for each home on the street. Only counts are kept.
// streetName: "Birks Street"; postcodes: the street's full postcodes (from our sold-price data).
export async function streetCounts(env, d, slug, streetName, postcodes, fetchImpl) {
  const key = "epc:s:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 45)) return rec.v;
  if (!env.EPC_TOKEN) return null;
  const want = norm(streetName);
  let all = [], ok = false;
  for (const pc of postcodes.slice(0, 8)) {
    const r = await search(env, { postcode: pc }, fetchImpl);
    if (r.status === 200 || r.status === 404) ok = true;
    all = all.concat(r.list.filter((x) => (" " + norm(lines(x)) + " ").includes(" " + want + " ")));
  }
  if (!ok) return rec ? rec.v : null;
  const homes = newestPerHome(all);
  const counts = {}; for (const b of BANDS) counts[b] = 0;
  let first = "", last = "";
  for (const h of homes) {
    counts[band(h)]++;
    const y = regDate(h).slice(0, 4);
    if (y && (!first || y < first)) first = y;
    if (y && y > last) last = y;
  }
  const v = { n: homes.length, counts, first, last };
  await kvPut(env, key, v, 90);
  return v;
}

export { cleanDistrict };

// ---------- Commercial buildings (non-domestic EPCs) ----------
// A visitor's own building on /commercial: postcode + (optionally) the unit or building name they typed. Like home(),
// it is looked up when they ask, shown to them and not kept. Non-domestic bands run A+ to G, from the asset rating
// (lower is better): A+ below 0, A 0-25, B 26-50, C 51-75, D 76-100, E 101-125, F 126-150, G above 150.
export const ND_BANDS = ["A+", "A", "B", "C", "D", "E", "F", "G"];
export function ndBandOf(n) {
  if (!isFinite(n)) return "";
  return n < 0 ? "A+" : n <= 25 ? "A" : n <= 50 ? "B" : n <= 75 ? "C" : n <= 100 ? "D" : n <= 125 ? "E" : n <= 150 ? "F" : "G";
}
export function ndBand(r) {
  for (const k of ["currentEnergyEfficiencyBand", "currentEnergyBand", "assetRatingBand", "energyRatingBand", "currentEnergyRating", "asset_rating_band", "current_energy_band"]) {
    const v = String(r[k] == null ? "" : r[k]).toUpperCase().replace(/\s+/g, "");
    if (ND_BANDS.includes(v)) return v;
  }
  for (const k of ["assetRating", "asset_rating", "currentEnergyEfficiencyRating", "currentAssetRating"]) {
    const n = parseFloat(r[k]);
    if (isFinite(n)) return ndBandOf(n);
  }
  return "";
}
function ndRating(r) {
  for (const k of ["assetRating", "asset_rating", "currentEnergyEfficiencyRating", "currentAssetRating"]) {
    const n = parseFloat(r[k]);
    if (isFinite(n)) return Math.round(n);
  }
  return null;
}
export function ndNewest(list) {
  const m = new Map();
  for (const r of list) {
    if (!ndBand(r)) continue;
    const k = r.uprn ? "u" + r.uprn : "a" + norm(lines(r)) + "|" + norm(r.postcode);
    const o = m.get(k);
    if (!o || regDate(r) > regDate(o)) m.set(k, r);
  }
  return [...m.values()];
}
// From a full non-domestic certificate: floor area and what the building is used for.
export function ndExtras(cert) {
  const out = {};
  const walk = (o, depth) => {
    if (!o || typeof o !== "object" || depth > 6) return;
    for (const [k, v] of Object.entries(o)) {
      const kl = k.toLowerCase().replace(/[^a-z]/g, "");
      if (!out.area && /^(totalfloorarea|floorarea|technicalinformationfloorarea)$/.test(kl) && isFinite(parseFloat(v)) && parseFloat(v) > 5) out.area = Math.round(parseFloat(v));
      else if (!out.use && /^(propertytype|buildingtype|mainbenchmark|buildinguse)$/.test(kl)) { const d = descOf(v); if (d && !/^\d+$/.test(d)) out.use = d; }
      if (v && typeof v === "object") walk(v, depth + 1);
    }
  };
  walk(cert, 0);
  return out;
}
const firstLine = (r) => [r.addressLine1, r.addressLine2].filter(Boolean).join(", ").slice(0, 90);

export async function commercial(env, q, fetchImpl) {
  const pc = cleanPostcode(q.pc);
  if (!pc) return { none: true, why: "input" };
  const qs = new URLSearchParams({ postcode: pc, page_size: "5000" }).toString();
  const r = await epcGet(env, "/api/non-domestic/search?" + qs, fetchImpl);
  if (r.status && r.status !== 200 && r.status !== 404) return { none: true, why: "error" };
  let found = ndNewest(records(r.data));
  if (!found.length) return { none: true, why: "notfound", pc };
  const typed = String(q.a || "").trim();
  if (typed) {
    const hit = found.filter((x) => matchesTyped(x, typed));
    if (hit.length) found = hit;
    else return { none: true, why: "nomatch", pc, n: found.length };
  }
  const today = new Date().toISOString().slice(0, 10);
  const items = found.sort((a, b) => (firstLine(a) < firstLine(b) ? -1 : 1)).slice(0, 12).map((c) => {
    const date = regDate(c), until = date ? addYears(date, 10) : "";
    return { line: firstLine(c), band: ndBand(c), rating: ndRating(c), date, until, expired: !!until && until <= today, cert: c.certificateNumber || "" };
  });
  if (items.length === 1 && items[0].cert) {
    try {
      const full = await epcGet(env, "/api/certificate?certificate_number=" + encodeURIComponent(items[0].cert), fetchImpl);
      if (full.status === 200) Object.assign(items[0], ndExtras(full.data));
    } catch (e) {}
  }
  return { pc, n: found.length, items };
}
