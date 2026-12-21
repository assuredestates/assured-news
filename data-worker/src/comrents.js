// Typical commercial asking rents (per sq ft a year) near the centre of the main towns we cover, from PropertyData
// (/rents-commercial, 1 credit per town and type). A fixed list of 8 towns x 3 types = 24 credits each 30 days,
// filled a few at a time so we stay under PropertyData's 12 calls per 30 seconds. Kept in KV for 55 days at most
// (their terms allow 60); nothing goes in the public repository.
import { fetchWithTimeout, kvGet, kvPut, isFresh } from "./util.js";

export const PD_CR = "https://api.propertydata.co.uk/rents-commercial";
export const CR_TOWNS = [
  ["Birmingham", "B2"], ["Coventry", "CV1"], ["Wolverhampton", "WV1"], ["Stoke-on-Trent", "ST1"],
  ["Walsall", "WS1"], ["Solihull", "B91"], ["Stafford", "ST16"], ["Worcester", "WR1"],
];
export const CR_TYPES = ["offices", "retail", "industrial"];
const MIN_ADS = 5;   // fewer adverts than this and the average means little: leave the cell empty
const PER_CALL = 4;  // new lookups per page request

export function parseRent(j) {
  if (!j || j.status !== "success" || !j.data) return { n: 0 };
  const n = parseInt(j.data.points_analysed, 10) || 0;
  const psf = parseFloat(j.data.avg_quoting_rent_per_sqft);
  return n >= MIN_ADS && isFinite(psf) && psf > 0 ? { n, psf: Math.round(psf * 100) / 100 } : { n };
}

async function spendCr(env) {
  const key = "crent:day:" + new Date().toISOString().slice(0, 10);
  const rec = await kvGet(env, key);
  const n = rec && typeof rec.v === "number" ? rec.v : 0;
  if (n >= 30) return false;
  await kvPut(env, key, n + 1, 3);
  return true;
}

export async function commercialRents(env, fetchImpl) {
  if (!env.PROPERTYDATA_KEY) return { none: true };
  let budget = PER_CALL, pending = 0, at = "";
  const rows = [];
  for (const [town, pc] of CR_TOWNS) {
    const row = { town };
    for (const type of CR_TYPES) {
      const key = "crent:" + pc + ":" + type;
      let rec = await kvGet(env, key);
      if (!isFresh(rec, 30) && budget > 0 && (await spendCr(env))) {
        budget--;
        try {
          const r = await (fetchImpl || fetchWithTimeout)(PD_CR + "?postcode=" + encodeURIComponent(pc) + "&type=" + type,
            { headers: { "X-API-Key": env.PROPERTYDATA_KEY, accept: "application/json" } }, 9000);
          const j = await r.json();
          // A real answer (even "too few adverts") is kept; a failure leaves the old figure in place.
          if (j && (j.status === "success" || j.code === "X08")) { const v = parseRent(j); await kvPut(env, key, v, 55); rec = { at: Date.now(), v }; }
        } catch (e) {}
      }
      if (!rec) { pending++; continue; }
      if (rec.v.psf) row[type] = rec.v.psf;
      const d = new Date(rec.at).toISOString().slice(0, 7);
      if (d > at) at = d;
    }
    rows.push(row);
  }
  const shown = rows.filter((r) => CR_TYPES.some((t) => r[t]));
  return { rows: shown, pending, month: at };
}
