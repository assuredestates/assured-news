// Area check for any postcode in our area: flood risk (rivers and sea, and surface water), the nearest state primary
// and secondary schools with their latest Ofsted result, and street crime within about a mile. All free sources:
//   postcodes.io (ONS Postcode Directory), our monthly copies of the Environment Agency flood figures and the
//   Department for Education / Ofsted school lists (site-data/area/...), the Environment Agency surface water map,
//   and data.police.uk. Nothing about the visitor is kept; answers are kept per postcode.
import { fetchWithTimeout, kvGet, kvPut, isFresh } from "./util.js";
import { dataJson } from "./sitedata.js";
import { surfaceAt } from "./surface.js";
import { POLICE, countCrimes, monthsBack, withResults } from "./area.js";
import { splitPostcode } from "./soldhome.js";

const PIO = "https://api.postcodes.io";
const UA = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json" };
export const SCHOOL_M = 4828; // 3 miles
export const SCHOOLS_EACH = 3;

async function getJson(url, fetchImpl, ms = 8000) {
  try {
    const r = await (fetchImpl || fetchWithTimeout)(url, { headers: UA }, ms);
    return { status: r.status, j: r.ok ? await r.json() : null };
  } catch (e) { return { status: 0, j: null }; }
}

// A postcode's map point (lat/lng and British National Grid), kept a year.
export async function pcPoint(env, pc, fetchImpl) {
  const key = "ac:pt:" + pc.replace(" ", "");
  const rec = await kvGet(env, key);
  if (isFresh(rec, 180) && rec.v) return rec.v;
  const { j } = await getJson(PIO + "/postcodes/" + encodeURIComponent(pc), fetchImpl);
  const r = j && j.result;
  if (!r || !isFinite(r.latitude) || !isFinite(r.eastings)) return null;
  const v = { lat: r.latitude, lng: r.longitude, e: r.eastings, n: r.northings, la: r.admin_district || "" };
  await kvPut(env, key, v, 365);
  return v;
}

// Postcode districts within about 4 miles (for schools just over a district line), kept a year.
export async function nearDistricts(env, d, fetchImpl) {
  const key = "ac:oc:" + d;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 180) && rec.v) return rec.v;
  const { j } = await getJson(PIO + "/outcodes/" + encodeURIComponent(d) + "/nearest?radius=6000&limit=8", fetchImpl);
  const list = j && Array.isArray(j.result) ? j.result.map((x) => x.outcode).filter(Boolean) : [];
  const v = [d, ...list.filter((x) => x !== d)].slice(0, 7);
  if (list.length) await kvPut(env, key, v, 365);
  return v;
}

export function nearestSchools(lists, pt) {
  const seen = new Set(), all = [];
  for (const f of lists) for (const s of (f && f.schools) || []) {
    if (seen.has(s.u) || !isFinite(s.e) || !isFinite(s.no) || s.t === "Independent" || s.t === "Special") continue;
    seen.add(s.u);
    const m = Math.hypot(s.e - pt.e, s.no - pt.n);
    if (m <= SCHOOL_M) all.push({ u: s.u, n: s.n, p: s.p, t: s.t, a: s.a, pu: s.pu, o: s.o, m: Math.round(m) });
  }
  all.sort((a, b) => a.m - b.m);
  return {
    primary: all.filter((s) => s.p === "P" || s.p === "A").slice(0, SCHOOLS_EACH),
    secondary: all.filter((s) => s.p === "S" || s.p === "A").slice(0, SCHOOLS_EACH),
  };
}

async function crimeAt(env, pc, pt, fetchImpl) {
  let latest = await kvGet(env, "cr:latest");
  if (!isFresh(latest, 1)) {
    const { j } = await getJson(POLICE + "/crimes-street-dates", fetchImpl);
    const m = j && j[0] && j[0].date;
    if (m && /^\d{4}-\d{2}$/.test(m)) { await kvPut(env, "cr:latest", m, 40); latest = { v: m }; }
  }
  const month = latest && latest.v;
  if (!month) return null;
  const key = "ac:cr:" + pc.replace(" ", "") + ":" + month;
  const rec = await kvGet(env, key);
  if (rec) return rec.v;
  const q = "lat=" + pt.lat.toFixed(5) + "&lng=" + pt.lng.toFixed(5);
  const now = await getJson(POLICE + "/crimes-street/all-crime?" + q + "&date=" + month, fetchImpl, 12000);
  if (!Array.isArray(now.j)) return null;
  const prevM = monthsBack(month, 12);
  const prev = await getJson(POLICE + "/crimes-street/all-crime?" + q + "&date=" + prevM, fetchImpl, 12000);
  const t = countCrimes(now.j);
  const v = { month, n: t.n, cats: t.cats.slice(0, 5), prevMonth: prevM, prev: Array.isArray(prev.j) ? prev.j.length : null };
  await kvPut(env, key, v, 70);
  return v;
}

async function surfaceKept(env, pc, pt, fetchImpl) {
  const key = "ac:sw:" + pc.replace(" ", "");
  const rec = await kvGet(env, key);
  if (isFresh(rec, 365)) return rec.v;
  const b = await surfaceAt(pt, fetchImpl);
  if (b) await kvPut(env, key, b, 400);
  return b;
}

export async function areaCheck(env, pcIn, fetchImpl) {
  const p = splitPostcode(pcIn);
  if (!p) return { none: true, why: "input" };
  const pt = await pcPoint(env, p.pc, fetchImpl);
  if (!pt) return { none: true, why: "postcode" };
  const [flood, ds] = await Promise.all([dataJson(env, "area/flood/" + p.d + ".json", fetchImpl), nearDistricts(env, p.d, fetchImpl)]);
  const files = await Promise.all(ds.map((d) => dataJson(env, "area/schools/" + d + ".json", fetchImpl)));
  if (!flood && !files.some(Boolean)) return { none: true, why: "outside", pc: p.pc };
  const [crime, sw] = await Promise.all([crimeAt(env, p.pc, pt, fetchImpl), surfaceKept(env, p.pc, pt, fetchImpl)]);
  const rs = flood && flood.pcs ? flood.pcs[p.pc] || [0, 0, 0, 0] : null;
  const schools = nearestSchools(files, pt);
  const ry = await withResults(env, schools.primary.concat(schools.secondary), fetchImpl);
  return Object.assign({ pc: p.pc, council: pt.la, rivers: rs, surface: sw, schools, crime, floodBuilt: flood && flood.built }, ry ? { ry } : {});
}
