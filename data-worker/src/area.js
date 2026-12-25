// Area facts for our area and street pages:
//   crime    Police recorded crime within a mile of the centre of a place (data.police.uk, Open Government Licence).
//            The centre comes from postcodes.io (ONS / OS Open Names, Open Government Licence). Totals kept 60 days.
//   schools  Open schools in the place's postcode districts, from our monthly copy of the Department for Education's
//            Get Information about Schools register (site-data/area/schools, built by tools/area-data/build.py).
//   flood    Homes in areas at risk of flooding from rivers and the sea for a street's postcodes, from our monthly copy
//            of the Environment Agency's "postcodes in areas at risk" file (site-data/area/flood), plus any flood
//            alerts or warnings in force nearby right now (Environment Agency real-time flood-monitoring API).
//   air      Yearly fine-particle pollution (PM2.5) for the place's council (DEFRA modelling via OHID Fingertips).
//   nhs      The nearest GP practices and NHS dental practices (NHS Organisation Data Service, monthly copy).
//   census   A town's Census 2021 profile (ONS built-up areas) and how people in its council travel to work.
import { fetchWithTimeout, kvGet, kvPut, isFresh } from "./util.js";
import { dataJson } from "./sitedata.js";
import { metres, miles } from "./geo.js";

export const POLICE = "https://data.police.uk/api";
export const PIO = "https://api.postcodes.io";
export const EA = "https://environment.data.gov.uk/flood-monitoring";
const UA = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json" };

export const CRIME_NAMES = {
  "anti-social-behaviour": "Anti-social behaviour", "bicycle-theft": "Bicycle theft", "burglary": "Burglary",
  "criminal-damage-arson": "Criminal damage and arson", "drugs": "Drugs", "other-theft": "Other theft",
  "possession-of-weapons": "Possession of weapons", "public-order": "Public order", "robbery": "Robbery",
  "shoplifting": "Shoplifting", "theft-from-the-person": "Theft from the person", "vehicle-crime": "Vehicle crime",
  "violent-crime": "Violence and sexual offences", "other-crime": "Other crime",
};
const SETTLEMENT = /^(City|Town|Suburban Area|Village|Hamlet|Other Settlement)$/;

async function getJson(url, fetchImpl, ms = 8000) {
  try {
    const r = await (fetchImpl || fetchWithTimeout)(url, { headers: UA }, ms);
    if (!r.ok) return { status: r.status, j: null };
    return { status: r.status, j: await r.json() };
  } catch (e) { return { status: 0, j: null }; }
}

export function monthsBack(ym, n) {
  const [y, m] = ym.split("-").map(Number);
  const t = y * 12 + (m - 1) - n;
  return Math.floor(t / 12) + "-" + String((t % 12) + 1).padStart(2, "0");
}

// The middle of a place: a postcode district's centre, or the named settlement (West Midlands region).
// Two towns whose postcodes.io point is a mile off the real centre (Royal Leamington Spa, Royal Sutton Coldfield).
const FIXED_CENTRES = {
  "t:sutton-coldfield": { lat: 52.5636, lng: -1.8224 },  // The Parade
  "t:leamington-spa": { lat: 52.2890, lng: -1.5356 },    // The Parade, by the town hall
};
// Cache key for answers worked out around a place's centre; the two pinned towns get fresh keys so old answers
// from the wrong centre are not served again.
export function centreKey(place) { return place.key + (FIXED_CENTRES[place.key] ? "@c2" : ""); }
export async function centreFor(env, place, fetchImpl) {
  if (FIXED_CENTRES[place.key]) return FIXED_CENTRES[place.key];
  const key = "ctr:" + place.key;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 180)) return rec.v;
  let c = null;
  if (place.key.startsWith("d:")) {
    const { j } = await getJson(PIO + "/outcodes/" + place.parts[0].d, fetchImpl);
    if (j && j.result) c = { lat: j.result.latitude, lng: j.result.longitude };
  } else {
    const names = [place.name, String(place.name).split(/ and |, /)[0]];
    for (const nm of names) {
      const { j } = await getJson(PIO + "/places?limit=20&q=" + encodeURIComponent(nm), fetchImpl);
      const hit = ((j && j.result) || []).find((p) => SETTLEMENT.test(p.local_type || "") && /West Midlands/i.test(p.region || "")
        && String(p.name_1 || "").toLowerCase() === String(nm).toLowerCase());
      if (hit) { c = { lat: hit.latitude, lng: hit.longitude }; break; }
    }
    if (!c && place.parts.length) {
      const { j } = await getJson(PIO + "/outcodes/" + place.parts[0].d, fetchImpl);
      if (j && j.result) c = { lat: j.result.latitude, lng: j.result.longitude };
    }
  }
  if (c && isFinite(c.lat) && isFinite(c.lng)) { await kvPut(env, key, c, 365); return c; }
  return null;
}

export function countCrimes(list) {
  const by = {};
  for (const c of list || []) { const k = c.category || "other-crime"; by[k] = (by[k] || 0) + 1; }
  const cats = Object.entries(by).sort((a, b) => b[1] - a[1]).map(([k, n]) => [CRIME_NAMES[k] || k.replace(/-/g, " "), n]);
  return { n: (list || []).length, cats };
}

export async function crimeFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  let latest = await kvGet(env, "cr:latest");
  if (!isFresh(latest, 1)) {
    const { j } = await getJson(POLICE + "/crimes-street-dates", fetchImpl);
    const m = j && j[0] && j[0].date;
    if (m && /^\d{4}-\d{2}$/.test(m)) { await kvPut(env, "cr:latest", m, 40); latest = { v: m }; }
  }
  const month = latest && latest.v;
  if (!month) return { none: true };
  const key = "cr:" + centreKey(place) + ":" + month;
  const rec = await kvGet(env, key);
  if (rec) return rec.v;
  const c = await centreFor(env, place, fetchImpl);
  if (!c) return { none: true };
  const q = "lat=" + c.lat.toFixed(5) + "&lng=" + c.lng.toFixed(5);
  const now = await getJson(POLICE + "/crimes-street/all-crime?" + q + "&date=" + month, fetchImpl, 12000);
  if (!Array.isArray(now.j)) return { none: true, why: now.status === 503 ? "busy" : "source" };
  const prevM = monthsBack(month, 12);
  const prev = await getJson(POLICE + "/crimes-street/all-crime?" + q + "&date=" + prevM, fetchImpl, 12000);
  const t = countCrimes(now.j);
  const v = { name: place.name, month, n: t.n, cats: t.cats.slice(0, 6), prevMonth: prevM, prev: Array.isArray(prev.j) ? prev.j.length : null };
  await kvPut(env, key, v, 70);
  return v;
}

// ---------- Schools ----------
// GCSE (key stage 4) and SATs (key stage 2) results by URN, from our copy of the DfE performance tables
// (site-data/area/results.json): adds "x" to each school that has one, and returns the school years they are for.
export async function withResults(env, list, fetchImpl) {
  const res = await dataJson(env, "area/results.json", fetchImpl);
  if (!res || !res.r) return null;
  let n = 0;
  for (const s of list) { const x = res.r[String(s.u)]; if (x) { s.x = x; n++; } }
  return n ? { ks4: res.ks4 ? res.ks4.y : "", ks2: res.ks2 ? res.ks2.y : "" } : null;
}
export function inSectors(pc, sectors) {
  if (!sectors) return true;
  const m = String(pc || "").match(/\s(\d)[A-Z]{2}$/);
  return !!m && sectors.includes(m[1]);
}

export async function schoolsFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const all = [];
  for (const part of place.parts.slice(0, 8)) {
    const f = await dataJson(env, "area/schools/" + part.d + ".json", fetchImpl);
    for (const s of (f && f.schools) || []) if (inSectors(s.pc, part.sectors)) all.push(s);
  }
  if (!all.length) return { none: true };
  const counts = { P: 0, S: 0, A: 0, "16": 0, N: 0, Independent: 0, Special: 0 };
  for (const s of all) {
    if (s.t === "Independent") counts.Independent++;
    else if (s.t === "Special") counts.Special++;
    else if (s.p in counts) counts[s.p]++;
  }
  const rank = (s) => (s.t === "Independent" ? 5 : s.t === "Special" ? 6 : { S: 0, A: 1, P: 2, "16": 3, N: 4 }[s.p] ?? 7);
  const list = all.sort((a, b) => rank(a) - rank(b) || (b.pu || 0) - (a.pu || 0) || (a.n < b.n ? -1 : 1))
    .slice(0, 60).map((s) => ({ u: s.u, n: s.n, p: s.p, t: s.t, a: s.a, pu: s.pu, g: s.g, rel: s.rel, o: s.o }));
  const ry = await withResults(env, list, fetchImpl);
  return Object.assign({ name: place.name, n: all.length, counts, schools: list }, ry ? { ry } : {});
}

// ---------- Air quality ----------
// Yearly fine-particle pollution (PM2.5) for the council the place's centre is in, from our monthly copy of DEFRA's
// modelled figures as published per council by OHID Fingertips (site-data/area/air.json). The council comes from
// postcodes.io (nearest postcode to the centre); kept a year.
export const WHO_PM25 = 5; // World Health Organization guideline, yearly average, micrograms per cubic metre (2021)

export async function councilFor(env, place, fetchImpl) {
  const key = "aq:la:" + place.key;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 365)) return rec.v;
  const c = await centreFor(env, place, fetchImpl);
  if (!c) return null;
  const { j } = await getJson(PIO + "/postcodes?limit=1&radius=2000&lon=" + c.lng + "&lat=" + c.lat, fetchImpl);
  const hit = j && j.result && j.result[0];
  const la = hit && hit.codes && hit.codes.admin_district ? { code: hit.codes.admin_district, name: hit.admin_district || "" } : null;
  if (la) await kvPut(env, key, la, 365);
  return la;
}

export async function airFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const [la, air] = await Promise.all([councilFor(env, place, fetchImpl), dataJson(env, "area/air.json", fetchImpl)]);
  if (!la || !air || !air.la || !air.england) return { none: true };
  let v = air.la[la.code];
  if (!v && la.name) v = Object.values(air.la).find((x) => x.n === la.name);
  if (!v || !isFinite(v.v)) return { none: true };
  return { name: place.name, council: v.n, v: v.v, year: v.y, england: air.england.v, who: WHO_PM25 };
}

// ---------- Broadband and mobile signal (Ofcom Connected Nations, council areas) ----------
// From site-data/area/connect.json (tools/topics/connect.py): % of homes that can get each broadband speed and
// % of premises with 4G / 5G signal, for the council the place is in, with England beside it.
export async function connectFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const [la, c] = await Promise.all([councilFor(env, place, fetchImpl), dataJson(env, "area/connect.json", fetchImpl)]);
  if (!la || !c || !c.la || !c.england) return { none: true };
  let v = c.la[la.code];
  if (!v && la.name) v = Object.values(c.la).find((x) => x.n === la.name);
  if (!v) return { none: true };
  return { name: place.name, council: v.n, v, england: c.england, date: c.date || "" };
}

// ---------- GP practices and NHS dental practices (site-data/area/nhs.json, tools/area-data/build.py) ----------
// [name, lat, lng, postcode] per practice. Counts are within NHS_R miles of the place's centre; the list shows the
// nearest few within NHS_MAX miles. Distances are in a straight line.
export const NHS_R = 2, NHS_MAX = 5;

export function practicesNear(list, at, n = 5) {
  const all = (list || []).map((x) => ({ n: x[0], pc: x[3], mi: Math.round(miles(metres(at, { lat: x[1], lng: x[2] })) * 10) / 10 }))
    .filter((x) => x.mi <= NHS_MAX)
    .sort((a, b) => a.mi - b.mi || (a.n < b.n ? -1 : 1));
  return { n: all.filter((x) => x.mi <= NHS_R).length, near: all.slice(0, n) };
}

export async function nhsFor(env, place, fetchImpl) {
  if (place.county) return { none: true };
  const [c, data] = await Promise.all([centreFor(env, place, fetchImpl), dataJson(env, "area/nhs.json", fetchImpl)]);
  if (!c || !data || !Array.isArray(data.g) || !Array.isArray(data.d)) return { none: true };
  const gp = practicesNear(data.g, c), dent = practicesNear(data.d, c);
  if (!gp.near.length && !dent.near.length) return { none: true };
  return { name: place.name, r: NHS_R, gp, dent, built: data.built || "" };
}

// ---------- Census 2021 (site-data/area/census.json, tools/topics/census.py) ----------
// Towns only: the ONS figures are for the town's built-up area. Travel to work is for the council the town is in.
export async function censusFor(env, place, fetchImpl) {
  if (!place.key || !place.key.startsWith("t:") || place.county) return { none: true };
  const slug = place.key.slice(2);
  const cen = await dataJson(env, "area/census.json", fetchImpl);
  const t = cen && cen.towns && cen.towns[slug];
  if (!t || !cen.eng) return { none: true };
  let work = null;
  if (cen.work) {
    const la = await councilFor(env, place, fetchImpl);
    if (la) work = cen.work[la.code] || Object.values(cen.work).find((x) => x.n === la.name) || null;
  }
  return { name: place.name, t, eng: cen.eng, work, workEng: (cen.work && cen.work.E92000001) || null };
}

// ---------- Flood ----------
export function floodSum(pcsMap, pcs) {
  const sum = [0, 0, 0, 0];
  let atRisk = 0;
  for (const pc of pcs) {
    const v = pcsMap[pc];
    if (!v) continue;
    if (v.some((x) => x > 0)) atRisk++;
    for (let i = 0; i < 4; i++) sum[i] += v[i] || 0;
  }
  return { sum, atRisk };
}

// Short time limits: street pages wait for this, and leaving out "in force now" is safer than a slow page.
export async function liveWarnings(env, pc, fetchImpl) {
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  const ck = new Request("https://assuredestates.co.uk/__ad/flood-live/" + encodeURIComponent(pc));
  if (cache) { try { const hit = await cache.match(ck); if (hit) return await hit.json(); } catch (e) {} }
  const { j: p } = await getJson(PIO + "/postcodes/" + encodeURIComponent(pc), fetchImpl, 1500);
  if (!p || !p.result) return null;
  const { j } = await getJson(EA + "/id/floods?lat=" + p.result.latitude + "&long=" + p.result.longitude + "&dist=5", fetchImpl, 1500);
  if (!j || !Array.isArray(j.items)) return null;
  const w = j.items.filter((x) => +x.severityLevel >= 1 && +x.severityLevel <= 3)
    .map((x) => ({ s: x.severity || "", l: +x.severityLevel, a: x.description || x.eaAreaName || "" }))
    .sort((a, b) => a.l - b.l).slice(0, 5);
  const out = { w, at: new Date().toISOString() };
  if (cache) { try { await cache.put(ck, new Response(JSON.stringify(out), { headers: { "cache-control": "public, max-age=1800" } })); } catch (e) {} }
  return out;
}

export async function floodForStreet(env, d, name, postcodes, fetchImpl) {
  const f = await dataJson(env, "area/flood/" + d + ".json", fetchImpl);
  if (!f || !f.pcs) return { none: true };
  const { sum, atRisk } = floodSum(f.pcs, postcodes);
  const live = postcodes.length ? await liveWarnings(env, postcodes[0], fetchImpl) : null;
  return { name, pcs: postcodes.length, atRisk, h: sum[0], m: sum[1], l: sum[2], vl: sum[3], built: f.built, live };
}
