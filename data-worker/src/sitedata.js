// Our own sold-price data in the public GitHub repository (rebuilt on the 3rd of each month from HM Land Registry):
// which postcode districts make up a town or neighbourhood, a street's name and its postcodes. Kept in Cloudflare's
// cache for a day.
import { fetchWithTimeout, cleanDistrict } from "./util.js";

const MEM = new Map();

// Bump to make every copy of the data files kept at the edge (up to a day) be fetched again, e.g. after new fields.
export const DATA_CACHE_V = "4"; // 2: Ofsted results added to the schools files (21 Dec 2026); 3: A&E added to places.json (23 Dec 2026); 4: schools.json total, tidier GP names (23 Dec 2026)

export async function dataJson(env, path, fetchImpl) {
  // AREA_URL (optional) points the monthly area files somewhere else, e.g. a branch before it is merged.
  const root = path.startsWith("area/") && env.AREA_URL ? env.AREA_URL : env.DATA_URL;
  const base = (root || "https://raw.githubusercontent.com/assuredestates/assured-news/main/site-data").replace(/\/+$/, "");
  const url = base + "/" + path;
  const m = MEM.get(url);
  if (m && Date.now() - m.at < 3600000) return m.j;
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  const ck = new Request("https://assuredestates.co.uk/__ad/data/" + DATA_CACHE_V + "/" + path);
  if (cache) { try { const hit = await cache.match(ck); if (hit) { const j = await hit.json(); MEM.set(url, { at: Date.now(), j }); return j; } } catch (e) {} }
  let j = null;
  try {
    const r = await (fetchImpl || fetchWithTimeout)(url, {}, 9000);
    if (!r.ok) return null;
    j = await r.json();
  } catch (e) { return null; }
  if (MEM.size > 40) MEM.clear();
  MEM.set(url, { at: Date.now(), j });
  if (cache) { try { await cache.put(ck, new Response(JSON.stringify(j), { headers: { "content-type": "application/json", "cache-control": "public, max-age=86400" } })); } catch (e) {} }
  return j;
}

// Page address -> the place it is about: { key, name, parts: [{ d, sectors }] }
//   /house-prices/<district>              one postcode district
//   /estate-agents-<place>                a neighbourhood (whole districts, or some sectors of one)
//   /estate-agents-<town or county>       a town: all its postcode districts
export async function placeForPath(env, path, fetchImpl) {
  const p = String(path || "").toLowerCase().replace(/\/+$/, "");
  let m = p.match(/^\/house-prices\/([a-z0-9]+)$/);
  if (m) {
    const d = cleanDistrict(m[1]);
    if (!d) return null;
    const idx = await dataJson(env, "reports/index.json", fetchImpl);
    if (!idx || !(idx.districts || []).some((x) => x.d === d)) return null;
    return { key: "d:" + d, name: d, parts: [{ d, sectors: "" }] };
  }
  m = p.match(/^\/estate-agents-([a-z0-9-]+)$/);
  if (!m) return null;
  const slug = m[1];
  const idx = await dataJson(env, "reports/index.json", fetchImpl);
  if (!idx) return null;
  const place = (idx.places || []).find((x) => x.slug === slug);
  if (place) {
    const full = await dataJson(env, "reports/place/" + slug + ".json", fetchImpl);
    const sectors = (full && full.sectors) || {};
    return { key: "p:" + slug, name: place.name, parts: (place.districts || []).map((d) => ({ d, sectors: sectors[d] || "" })) };
  }
  const town = (idx.towns || []).find((x) => x.slug === slug);
  if (town) {
    const t = await dataJson(env, "reports/town/" + slug + ".json", fetchImpl);
    const ds = ((t && t.dists) || []).map((x) => x.d).filter(Boolean);
    if (!ds.length) return null;
    return { key: "t:" + slug, name: town.name, county: !!town.county, parts: ds.map((d) => ({ d, sectors: "" })) };
  }
  return null;
}

// The postcodes in a district (optionally only some sectors), most sales first. Sold rows: [date, price, inward,
// type, tenure, new, number, flat, street, ...].
export async function districtPostcodes(env, d, sectors, fetchImpl) {
  const sold = await dataJson(env, "sold/" + d + ".json", fetchImpl);
  if (!sold || !Array.isArray(sold.s)) return [];
  const n = new Map();
  for (const r of sold.s) {
    const inward = String(r[2] || "").toUpperCase();
    if (!/^\d[A-Z]{2}$/.test(inward)) continue;
    if (sectors && !sectors.includes(inward[0])) continue;
    n.set(inward, (n.get(inward) || 0) + 1);
  }
  return [...n.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).map((x) => d + " " + x[0]);
}

// A street page: its name and full postcodes.
export async function streetInfo(env, d, slug, fetchImpl) {
  const rep = await dataJson(env, "reports/street/" + d + ".json", fetchImpl);
  const st = rep && rep.streets && rep.streets[slug];
  if (!st || !st.s) return null;
  const want = st.s.toUpperCase();
  const sold = await dataJson(env, "sold/" + d + ".json", fetchImpl);
  const n = new Map();
  if (sold && Array.isArray(sold.s)) {
    for (const r of sold.s) {
      if (String(r[8] || "").toUpperCase() !== want) continue;
      const inward = String(r[2] || "").toUpperCase();
      if (/^\d[A-Z]{2}$/.test(inward)) n.set(inward, (n.get(inward) || 0) + 1);
    }
  }
  const pcs = [...n.entries()].sort((a, b) => b[1] - a[1]).map((x) => d + " " + x[0]);
  if (!pcs.length && st.pc) pcs.push(st.pc);
  return { name: st.s, postcodes: pcs };
}
