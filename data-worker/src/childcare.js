// Nurseries and pre-schools near a town or area, with their latest Ofsted result.
// site-data/area/childcare.json is built by tools/area-data/build.py childcare from Ofsted's "Childcare providers and
// inspections" management information (twice a year, Open Government Licence). Only group settings are kept:
// full day care ("N", nurseries) and sessional day care ("P", pre-schools) on non-domestic premises. Childminders
// work from their own homes, so they are not listed by name or place.
// Rows: [name, lat, lng, postcode, kind, grade, URN]; grade is "r:<letters>:<yyyy-mm>" for a report card (one letter per
// area in data.rc: X exceptional, S strong, E expected, N needs attention, U urgent improvement, - not applicable),
// "o:<1-4>:<yyyy-mm>" for an older single overall grade, or "" if not inspected yet.
import { dataJson } from "./sitedata.js";
import { centreFor } from "./area.js";
import { metres, miles } from "./geo.js";

export const CC_R = 1.5, CC_MAX = 4, CC_LIST = 10;
const OVERALL = { 1: "Outstanding", 2: "Good", 3: "Requires improvement", 4: "Inadequate" };
const RC = { X: "Exceptional", S: "Strong", E: "Expected", N: "Needs attention", U: "Urgent improvement" };
const RC_ORDER = ["X", "S", "E", "N", "U"];

export function childcareGrade(g) {
  const p = String(g || "").split(":");
  if (p[0] === "o" && OVERALL[p[1]]) return { t: "o", d: p[2] || "", o: OVERALL[p[1]] };
  if (p[0] === "r" && p[1]) {
    const c = {};
    for (const ch of p[1]) if (RC[ch]) c[ch] = (c[ch] || 0) + 1;
    const parts = RC_ORDER.filter((k) => c[k]).map((k) => c[k] + " " + RC[k]);
    if (parts.length) return { t: "r", d: p[2] || "", c: parts };
  }
  return null;
}

export function childcareNear(rows, at, n = CC_LIST, maxMi = CC_MAX, r = CC_R) {
  const dLat = maxMi / 69, dLng = maxMi / (69 * Math.cos(at.lat * Math.PI / 180));
  const all = [];
  for (const x of rows || []) {
    if (Math.abs(x[1] - at.lat) > dLat || Math.abs(x[2] - at.lng) > dLng) continue;
    const mi = Math.round(miles(metres(at, { lat: x[1], lng: x[2] })) * 10) / 10;
    if (mi <= maxMi) all.push({ n: x[0], k: x[4] === "P" ? "P" : "N", mi, g: childcareGrade(x[5]), u: String(x[6] || "") });
  }
  all.sort((a, b) => a.mi - b.mi || (a.n < b.n ? -1 : 1));
  const within = all.filter((x) => x.mi <= r);
  return { n: within.length, nN: within.filter((x) => x.k === "N").length, nP: within.filter((x) => x.k === "P").length, near: all.slice(0, n) };
}

export async function childcareFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const [c, data] = await Promise.all([centreFor(env, place, fetchImpl), dataJson(env, "area/childcare.json", fetchImpl)]);
  if (!c || !data || !Array.isArray(data.n)) return { none: true };
  const v = childcareNear(data.n, c);
  if (!v.near.length) return { none: true };
  return { name: place.name, r: CC_R, asAt: data.asAt || "", ...v };
}
