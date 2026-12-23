// Freehold or leasehold: the tenure of every home sold on one of our street pages, from the Land Registry sales we
// already keep for the page (site-data/reports/street/<district>.json, roughly the last three years). Free, no lookup.
// Sales: [YYYYMM, price, type D/S/T/F, tenure F/L, new 0/1].
import { dataJson } from "./sitedata.js";

export function tenureSummary(sales) {
  const rows = (sales || []).filter((r) => Array.isArray(r) && (r[3] === "F" || r[3] === "L"));
  if (rows.length < 3) return null;
  const isHouse = (t) => t === "D" || t === "S" || t === "T";
  const v = { n: rows.length, l: 0, flats: 0, flatsL: 0, houses: 0, housesL: 0, newL: 0 };
  let first = 999999, last = 0;
  for (const r of rows) {
    const L = r[3] === "L";
    if (L) v.l++;
    if (r[2] === "F") { v.flats++; if (L) v.flatsL++; }
    else if (isHouse(r[2])) { v.houses++; if (L) { v.housesL++; if (r[4]) v.newL++; } }
    const ym = +r[0];
    if (ym > 190000) { first = Math.min(first, ym); last = Math.max(last, ym); }
  }
  if (last) { v.from = Math.floor(first / 100); v.to = Math.floor(last / 100); }
  return v;
}

export async function tenureForStreet(env, d, slug, fetchImpl) {
  const rep = await dataJson(env, "reports/street/" + d + ".json", fetchImpl);
  const st = rep && rep.streets && rep.streets[slug];
  if (!st || !st.s) return { none: true };
  const v = tenureSummary(st.sales);
  return v ? Object.assign({ name: st.s }, v) : { none: true };
}
