// Local facts for the report pages: schools and crime for a postcode district, flood risk for the busiest streets of
// a neighbourhood (all from the PropertyData API), and the position of a postcode for Street View (postcodes.io,
// open data).
//
// The same rules as src/market.js: nothing from PropertyData is written to the repository, only small summaries in
// Cloudflare KV (binding PD) for at most 58 days; no key or no KV means the sections are simply left out; the shared
// "gate" key allows one job a minute across this file and market.js, and the same daily and monthly ceilings apply.
//
// KV keys:  l:<D>      value = { t, cr, sc } for one district, metadata = { t, r, g, np, ns } (for the town tables)
//           lall       value = { t, d: { <D>: metadata } }
//           f:<slug>   value = { t, s: [[street, postcode, risk], ...] } for one neighbourhood
const API = "https://api.propertydata.co.uk/";
const GEO = "https://api.postcodes.io/postcodes/";
const DAY = 86400;
export const L_FRESH = 50, L_KEEP = 58, FLOOD_MAX = 8;
const mem = new Map(), busy = new Set();
const MEM_MS = 5 * 60 * 1000;

const PHASE = { Primary: "P", Secondary: "S", Special: "X", Nursery: "N", "All-through": "A", "Middle deemed primary": "P", "Middle deemed secondary": "S", "16 plus": "6", PRU: "U" };
const RISKS = ["Very Low", "Low", "Medium", "High"];
const fullPc = (pc) => /^[A-Z]{1,2}\d{1,2}[A-Z]? \d[A-Z]{2}$/.test(pc);

// ---------- pure: replies -> what is kept ----------
export function summariseLocal({ crime, schools }, nowSec) {
  const o = { t: nowSec };
  if (crime && crime.status === "success" && Number.isFinite(+crime.crimes_per_thousand) && +crime.population >= 500) {
    const top = Object.entries(crime.types || {}).filter(([, n]) => +n > 0).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => [String(k).slice(0, 40), +n]);
    o.cr = { r: Math.round(+crime.crimes_per_thousand), n: +crime.crimes_last_12m || 0, pop: +crime.population, g: String(crime.crime_rating || "").replace(/\s*crime\s*$/i, "").toLowerCase().slice(0, 12), top };
  }
  const near = schools && schools.status === "success" && schools.data && schools.data.state && schools.data.state.nearest;
  if (Array.isArray(near)) {
    o.sc = near.filter((s) => s && s.name && PHASE[s.phase]).slice(0, 40).map((s) => {
      const urn = (/\/(\d{5,7})\/?$/.exec(String(s.url || "")) || [])[1] || "";
      return [String(s.name).slice(0, 70), PHASE[s.phase], String(s.postcode || "").toUpperCase().slice(0, 8), +s.num_pupils || 0, /^Has a sixth form/i.test(s.sixth_form || "") ? 1 : 0, urn];
    });
  }
  return o;
}
export const localMeta = (o) => {
  const m = { t: o.t };
  if (o.cr) { m.r = o.cr.r; m.g = o.cr.g; }
  if (o.sc) { m.np = o.sc.filter((s) => s[1] === "P").length; m.ns = o.sc.filter((s) => s[1] === "S" || s[1] === "A").length; }
  return m;
};
export const usableLocal = (o) => !!o && !o.err && !!(o.cr || (o.sc && o.sc.length));
const age = (o, nowSec) => (nowSec - ((o && o.t) || 0)) / DAY;
export const showLocal = (o, nowSec) => (o && !o.err && age(o, nowSec) < L_KEEP ? o : null);
const due = (o, nowSec) => !o || age(o, nowSec) >= (o.err ? 7 : L_FRESH);

// ---------- storage ----------
const ready = (env) => !!(env && env.PD && env.PROPERTYDATA_KEY);
const cap = (env, name, dflt) => { const n = parseInt(env[name], 10); return Number.isFinite(n) && n >= 0 ? n : dflt; };

async function kvJson(env, key) {
  const hit = mem.get(key);
  if (hit && Date.now() - hit.at < MEM_MS) return hit.v;
  let v = null;
  try { v = await env.PD.get(key, "json"); } catch (e) { console.log("local get fail", key, String(e)); if (hit) return hit.v; }
  mem.set(key, { at: Date.now(), v });
  return v;
}
const remember = (key, v) => mem.set(key, { at: Date.now(), v });

// Takes the shared gate and checks the ceilings. Returns the counters to charge against, or null when not allowed.
async function allowed(env, cost, tag, nowSec) {
  const iso = new Date(nowSec * 1000).toISOString(), kDay = "use:" + iso.slice(0, 10), kMon = "use:" + iso.slice(0, 7);
  const [gate, usedDay, usedMon] = await Promise.all([env.PD.get("gate"), env.PD.get(kDay), env.PD.get(kMon)]);
  const nDay = parseInt(usedDay, 10) || 0, nMon = parseInt(usedMon, 10) || 0;
  if (gate) return null;
  if (nDay + cost > cap(env, "PD_DAILY_CREDITS", 240) || nMon + cost > cap(env, "PD_MONTHLY_CREDITS", 1250)) { console.log("pd ceiling reached", nDay, nMon); return null; }
  await env.PD.put("gate", tag, { expirationTtl: 60 });
  return { kDay, kMon, nDay, nMon };
}
async function charge(env, c, res) {
  // Credits are charged for a success and for "not enough data" (404); nothing else is charged.
  const spent = res.filter((r) => r && (r.ok || r.status === 404)).length;
  if (spent) { await env.PD.put(c.kDay, String(c.nDay + spent), { expirationTtl: 3 * DAY }); await env.PD.put(c.kMon, String(c.nMon + spent), { expirationTtl: 70 * DAY }); }
}
function call(env, endpoint, postcode, signal) {
  const u = new URL((env.PD_API || API) + endpoint); u.searchParams.set("postcode", postcode);
  return fetch(u, { headers: { "X-API-Key": env.PROPERTYDATA_KEY, accept: "application/json" }, signal });
}
const json = async (r) => { try { return r && r.ok ? await r.json() : null; } catch (e) { return null; } };

// Schools and crime for one district (2 credits).
export async function refreshLocal(env, D, nowSec = Math.floor(Date.now() / 1000)) {
  if (!ready(env) || !/^[A-Z]{1,2}\d{1,2}[A-Z]?$/.test(D) || busy.has("l:" + D)) return null;
  busy.add("l:" + D);
  try {
    const c = await allowed(env, 2, "l:" + D, nowSec);
    if (!c) return null;
    const signal = AbortSignal.timeout(8000);
    const got = await Promise.allSettled([call(env, "crime", D, signal), call(env, "schools", D, signal)]);
    const res = got.map((g) => (g.status === "fulfilled" ? g.value : null));
    await charge(env, c, res);
    const [crime, schools] = await Promise.all(res.map(json));
    let o = summariseLocal({ crime, schools }, nowSec);
    if (!usableLocal(o)) {
      if (!res.some((r) => r && r.status === 404)) return null;            // a passing failure: try again later
      o = { t: nowSec, err: 1 };
    }
    const meta = o.err ? { t: nowSec, err: 1 } : localMeta(o);
    await env.PD.put("l:" + D, JSON.stringify(o), { metadata: meta, expirationTtl: L_KEEP * DAY });
    remember("l:" + D, o);
    const all = { t: nowSec, d: {} };
    try {
      const l = await env.PD.list({ prefix: "l:" });
      for (const k of l.keys) if (k.metadata && k.metadata.t && !k.metadata.err) all.d[k.name.slice(2)] = k.metadata;
    } catch (e) { Object.assign(all.d, ((mem.get("lall") || {}).v || {}).d || {}); }
    if (!o.err) all.d[D] = meta;
    await env.PD.put("lall", JSON.stringify(all), { expirationTtl: L_KEEP * DAY });
    remember("lall", all);
    return o;
  } catch (e) { console.log("local refresh fail", D, String(e)); return null; } finally { busy.delete("l:" + D); }
}

// Flood risk at the main postcode of up to eight streets (1 credit each).
export async function refreshFlood(env, slug, streets, nowSec = Math.floor(Date.now() / 1000)) {
  const list = (streets || []).filter((s) => s && s.s && fullPc(s.pc || "")).slice(0, FLOOD_MAX);
  if (!ready(env) || !/^[a-z0-9-]{2,40}$/.test(slug) || !list.length || busy.has("f:" + slug)) return null;
  busy.add("f:" + slug);
  try {
    const c = await allowed(env, list.length, "f:" + slug, nowSec);
    if (!c) return null;
    const signal = AbortSignal.timeout(8000);
    const got = await Promise.allSettled(list.map((s) => call(env, "flood-risk", s.pc, signal)));
    const res = got.map((g) => (g.status === "fulfilled" ? g.value : null));
    await charge(env, c, res);
    const body = await Promise.all(res.map(json));
    const rows = [];
    body.forEach((b, i) => { const risk = b && b.status === "success" && RISKS.find((x) => x.toLowerCase() === String(b.flood_risk || "").toLowerCase()); if (risk) rows.push([list[i].s, list[i].pc, risk]); });
    if (rows.length < Math.min(3, list.length)) return null;              // too little to say anything: try again later
    const o = { t: nowSec, s: rows };
    await env.PD.put("f:" + slug, JSON.stringify(o), { expirationTtl: L_KEEP * DAY });
    remember("f:" + slug, o);
    return o;
  } catch (e) { console.log("flood refresh fail", slug, String(e)); return null; } finally { busy.delete("f:" + slug); }
}

// What a page needs. districts = the districts whose facts it shows in full (one for a postcode or neighbourhood
// page), table = true for a town page (the by-postcode table), place = { slug, streets } for a neighbourhood.
export async function localFor(env, { districts = [], table = false, place = null } = {}, nowSec = Math.floor(Date.now() / 1000)) {
  const out = { loc: {}, all: {}, flood: null, job: null };
  if (!env || !env.PD) return out;
  const can = ready(env);
  if (table) {
    const all = await kvJson(env, "lall");
    const d = (all && all.d) || {};
    for (const D of districts) { if (d[D] && age(d[D], nowSec) < L_KEEP) out.all[D] = d[D]; }
    if (can) { const D = districts.find((x) => due(d[x], nowSec)); if (D) out.job = () => refreshLocal(env, D, nowSec); }
    return out;
  }
  for (const D of districts) {
    const o = await kvJson(env, "l:" + D);
    const s = showLocal(o, nowSec); if (s) out.loc[D] = s;
    if (can && !out.job && due(o, nowSec)) out.job = () => refreshLocal(env, D, nowSec);
  }
  if (place && place.slug) {
    const f = await kvJson(env, "f:" + place.slug);
    if (f && age(f, nowSec) < L_KEEP) out.flood = f;
    if (can && !out.job && (!f || age(f, nowSec) >= L_FRESH)) out.job = () => refreshFlood(env, place.slug, place.streets, nowSec);
  }
  return out;
}

// Where a postcode is, for Street View. Open data from postcodes.io. Nothing is written to KV (anyone can call the
// page's lookup address, and KV writes are rationed): the reply is kept by Cloudflare's own cache and in memory.
// Returns "lat,lng" or null.
export const tidyPc = (pc) => { pc = String(pc || "").toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^(.+)(\d[A-Z]{2})$/, "$1 $2"); return fullPc(pc) ? pc : ""; };
export async function whereIs(env, pc) {
  pc = tidyPc(pc);
  if (!pc) return null;
  const key = "g:" + pc, hit = mem.get(key);
  if (hit && Date.now() - hit.at < 6 * 3600 * 1000) return hit.v;
  if (mem.size > 4000) mem.clear();
  try {
    const r = await fetch((env && env.GEO_API ? env.GEO_API : GEO) + encodeURIComponent(pc.replace(" ", "")), { headers: { accept: "application/json" }, signal: AbortSignal.timeout(5000), cf: { cacheTtl: 30 * DAY, cacheEverything: true } });
    if (!r.ok) { if (r.status === 404) mem.set(key, { at: Date.now(), v: null }); return null; }
    const j = await r.json();
    const lat = j && j.result && +j.result.latitude, lng = j && j.result && +j.result.longitude;
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < 49 || lat > 61 || lng < -9 || lng > 3) return null;
    const v = lat.toFixed(6) + "," + lng.toFixed(6);
    mem.set(key, { at: Date.now(), v });
    return v;
  } catch (e) { console.log("geo fail", String(e)); return null; }
}

export const _test = { mem, busy, due };
