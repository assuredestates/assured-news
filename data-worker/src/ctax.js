// Council tax bands from PropertyData (/council-tax, 1 credit per full postcode; the bands come from the Valuation
// Office Agency, the yearly charges from each council). PropertyData's terms let us keep a reply at most 60 days, so
// replies live in KV for 55 days and never go in the public repository. Street pages keep only counts per band.
// Credits are shared with the report pages, so new lookups stop at CTAX_DAY a day (default 4 until the credits renew on 20 January 2027).
import { fetchWithTimeout, kvGet, kvPut, isFresh, cleanPostcode } from "./util.js";
import { dataJson } from "./sitedata.js";

export const PD = "https://api.propertydata.co.uk/council-tax";
export const BANDS = ["A", "B", "C", "D", "E", "F", "G", "H"];
const KEEP = 55;

export function money(s) {
  const n = parseFloat(String(s == null ? "" : s).replace(/[£,\s]/g, ""));
  return isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null;
}

// PropertyData reply -> { council, year, charges: { A: 1455.41, ... }, homes: [[address, band]] }
export function parseCtax(j) {
  if (!j || j.status !== "success") return null;
  const charges = {};
  for (const b of BANDS) { const v = money(j.council_tax && j.council_tax["band_" + b.toLowerCase()]); if (v) charges[b] = v; }
  const homes = (j.properties || []).map((p) => [String(p.address || "").toUpperCase(), String(p.band || "").toUpperCase()])
    .filter((h) => h[0] && BANDS.includes(h[1]));
  return { council: String(j.council || ""), year: String(j.year || ""), charges, homes };
}

// One more lookup today? Counted in KV (close enough: KV is not instant across data centres).
export async function spend(env) {
  const cap = Math.max(0, parseInt(env.CTAX_DAY == null ? "4" : env.CTAX_DAY, 10) || 0);
  const key = "ctax:day:" + new Date().toISOString().slice(0, 10);
  const rec = await kvGet(env, key);
  const n = rec && typeof rec.v === "number" ? rec.v : 0;
  if (n >= cap) return false;
  await kvPut(env, key, n + 1, 3);
  return true;
}

// One postcode, kept 55 days. null = not known (no key, over today's cap, or PropertyData had nothing / failed).
export async function postcodeCtax(env, pc, fetchImpl) {
  pc = cleanPostcode(pc);
  if (!pc || !env.PROPERTYDATA_KEY) return null;
  const key = "ctax:pc:" + pc.replace(" ", "");
  const rec = await kvGet(env, key);
  if (isFresh(rec, KEEP)) return rec.v;
  if (!(await spend(env))) return null;
  let v = null;
  try {
    const r = await (fetchImpl || fetchWithTimeout)(PD + "?postcode=" + encodeURIComponent(pc), { headers: { "X-API-Key": env.PROPERTYDATA_KEY, accept: "application/json" } }, 9000);
    v = parseCtax(await r.json());
  } catch (e) {}
  if (v && v.homes.length) await kvPut(env, key, v, KEEP);
  return v && v.homes.length ? v : null;
}

export function countBands(homes) {
  const c = {};
  for (const h of homes) c[h[1]] = (c[h[1]] || 0) + 1;
  return c;
}

// Street pages: the two postcodes with the most sales. Only the counts per band and the council's charges leave here.
export async function ctaxForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const key = "ctax:st:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, KEEP)) return rec.v;
  if (!env.PROPERTYDATA_KEY) return { none: true };
  const homes = [];
  let first = null, asked = 0;
  for (const pc of postcodes.slice(0, 2)) {
    const v = await postcodeCtax(env, pc, fetchImpl);
    asked++;
    if (!v) continue;
    first = first || v;
    // Keep only this street's homes: a postcode can take in the corner of the next street.
    const want = String(name || "").toUpperCase();
    for (const h of v.homes) if (!want || h[0].includes(want)) homes.push(h);
  }
  if (!first) return { pending: true };
  if (!homes.length) { const out = { none: true }; await kvPut(env, key, out, 7); return out; }
  const bands = countBands(homes);
  const charges = {};
  for (const b of Object.keys(bands)) if (first.charges[b]) charges[b] = first.charges[b];
  const out = { name, council: first.council, year: first.year, n: homes.length, bands, charges, pcs: asked };
  await kvPut(env, key, out, KEEP);
  return out;
}

// Streets whose own bands we don't have (today's lookups are used up, or the register lists none under the street's
// name) still show the council's average yearly charge for every band, from the free government figures in
// site-data/topics/ctax.json (the council tax topic page uses the same file). The council comes from postcodes.io
// for one of the street's postcodes, kept a year.
export async function councilCtax(env, d, slug, postcodes, fetchImpl) {
  const key = "ctax:la:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  let council = isFresh(rec, 365) ? rec.v : "";
  if (!council) {
    for (const raw of postcodes.slice(0, 2)) {
      const pc = cleanPostcode(raw);
      if (!pc) continue;
      try {
        const r = await (fetchImpl || fetchWithTimeout)("https://api.postcodes.io/postcodes/" + encodeURIComponent(pc), {}, 8000);
        const j = await r.json();
        council = String((j && j.result && j.result.admin_district) || "");
      } catch (e) {}
      if (council) break;
    }
    if (council) await kvPut(env, key, council, 365);
  }
  if (!council) return null;
  const t = await dataJson(env, "topics/ctax.json", fetchImpl);
  const la = t && t.la && t.la[council];
  if (!la || !Array.isArray(la.b) || la.b.length !== BANDS.length) return null;
  const charges = {};
  BANDS.forEach((b, i) => { const v = money(la.b[i]); if (v) charges[b] = v; });
  return { council, year: String(t.year || ""), charges };
}

// "12 High Street" / "Flat 2, 10 High Street" -> "12 HIGH STREET" / "FLAT 2 10 HIGH STREET"
const norm = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const SHORT = { RD: "ROAD", ST: "STREET", AVE: "AVENUE", AV: "AVENUE", DR: "DRIVE", LN: "LANE", CL: "CLOSE", CRES: "CRESCENT", GDNS: "GARDENS", PL: "PLACE", TER: "TERRACE", GR: "GROVE", CT: "COURT", SQ: "SQUARE" };

// The first line of a typed address, as the register writes it: "5, Boothen Rd" -> "5 BOOTHEN ROAD".
export function firstLine(typed) {
  const parts = String(typed || "").split(",").map(norm).filter(Boolean);
  let t = parts[0] || "";
  if (parts[1] && (/^\d+[A-Z]?$/.test(t) || /^(FLAT|APARTMENT|UNIT)\s+\S+$/.test(t))) t += " " + parts[1];
  const w = t.split(" ");
  if (w.length > 2 && SHORT[w[w.length - 1]]) w[w.length - 1] = SHORT[w[w.length - 1]];
  return w.join(" ");
}

// A visitor's own home (instant valuation). Their address is used for the match only, never stored.
export async function ctaxForHome(env, pcIn, typed, fetchImpl) {
  const pc = cleanPostcode(pcIn);
  if (!pc) return { none: true, why: "input" };
  const v = await postcodeCtax(env, pc, fetchImpl);
  if (!v) return { none: true, why: "unknown" };
  const t = firstLine(typed);
  // Whole words only, so "12 HIGH STREET" never matches "112 HIGH STREET" or "12A HIGH STREET".
  const hits = t.length >= 4 ? v.homes.filter((h) => { const a = norm(h[0]); return a === t || a.startsWith(t + " "); }) : [];
  const bands = countBands(v.homes);
  const out = { council: v.council, year: v.year, charges: v.charges, bands, n: v.homes.length };
  if (hits.length && new Set(hits.map((h) => h[1])).size === 1) out.band = hits[0][1];
  return out;
}
