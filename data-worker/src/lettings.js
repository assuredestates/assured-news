// Landlord tools for the lettings pages (24 December 2026):
//   Local Housing Allowance: the most that housing benefit / Universal Credit counts towards rent in each broad
//     rental market area (BRMA) of our five counties. Monthly Universal Credit rates for April 2026 to March 2027
//     (Valuation Office Agency / DWP, published 30 January 2026, Open Government Licence). They are the same rates as
//     April 2024: the government kept them frozen. Update LHA and LHA_YEAR when new rates are published (each January).
//   How quickly homes let: PropertyData /demand-rent for each lettings town (1 credit, kept 55 days in KV; daily cap
//     LT_DAY, default 2). Only the figures are kept, nothing goes in the public repository.
//   HMO licence check for a visitor's own address: PropertyData /national-hmo-register for the postcode (1 credit,
//     kept 55 days in KV; daily cap LT_HMO_DAY, default 2). The visitor learns only whether their own address is on
//     the register (with its end date and the most people allowed) and how many licensed HMOs are nearby. Licence
//     holders' names and other addresses never leave this Worker.
import { kvGet, kvPut, isFresh, cleanPostcode, fetchWithTimeout } from "./util.js";
import { spendDay, PD_BASE, licenceDate, HMO_NEAR_MI } from "./pdstreet.js";
import { postcodePoints } from "./geo.js";
import AREAS from "./lha.gen.js";

export const LHA_YEAR = "April 2026 to March 2027";
export const LHA_FROZEN_SINCE = "April 2024";
// [shared room, 1 bed, 2 bed, 3 bed, 4 bed] a month, pounds. The same figures are in lha.gen.js (made from the
// GOV.UK file by tools/lha/build.py); a test checks the two agree.
export const LHA = {
  "Birmingham": [341.58, 695, 750, 825, 1100],
  "Black Country": [320, 495, 625, 750, 925],
  "Coventry": [432.35, 575, 675, 775, 1000],
  "Eastern Staffordshire": [321.33, 495, 600, 725, 985.8],
  "Mid Staffs": [352.4, 500, 625, 740, 995],
  "Rugby and East": [425, 595, 725, 850, 1200],
  "Shropshire": [369.35, 475, 595, 725, 975],
  "Solihull": [412.5, 700, 825, 1000, 1375],
  "Staffordshire North": [301.33, 425, 480, 595, 800],
  "Warwickshire South": [412.5, 700, 850, 1045, 1350],
  "Worcester North": [329.83, 515, 650, 750, 995],
  "Worcester South": [382.58, 569, 700, 825, 1150],
};
// Which rate areas each county's towns fall in, for the pick-your-area list.
export const LHA_GROUPS = [
  ["Staffordshire", ["Staffordshire North", "Mid Staffs", "Eastern Staffordshire"]],
  ["West Midlands", ["Birmingham", "Black Country", "Solihull", "Coventry"]],
  ["Warwickshire", ["Warwickshire South", "Rugby and East"]],
  ["Worcestershire", ["Worcester North", "Worcester South"]],
  ["Shropshire", ["Shropshire"]],
];

// Lettings town pages (/lettings/letting-agents-<slug>): name, rate area, PropertyData town name, a central district.
// Rate areas checked against the official boundaries (the town centre's point), 24 December 2026.
export const TOWNS = {
  "stoke-on-trent": ["Stoke-on-Trent", "Staffordshire North", "Stoke-on-Trent", "ST4"],
  "newcastle-under-lyme": ["Newcastle-under-Lyme", "Staffordshire North", "Newcastle-under-Lyme", "ST5"],
  "stafford": ["Stafford", "Mid Staffs", "Stafford", "ST16"],
  "cannock": ["Cannock", "Mid Staffs", "Cannock", "WS11"],
  "lichfield": ["Lichfield", "Mid Staffs", "Lichfield", "WS13"],
  "tamworth": ["Tamworth", "Mid Staffs", "Tamworth", "B79"],
  "burton-upon-trent": ["Burton upon Trent", "Eastern Staffordshire", "Burton upon Trent", "DE14"],
  "birmingham": ["Birmingham", "Birmingham", "Birmingham", "B5"],
  "wolverhampton": ["Wolverhampton", "Black Country", "Wolverhampton", "WV1"],
  "walsall": ["Walsall", "Black Country", "Walsall", "WS1"],
  "dudley": ["Dudley", "Black Country", "Dudley", "DY1"],
  "west-bromwich": ["West Bromwich", "Black Country", "West Bromwich", "B70"],
  "solihull": ["Solihull", "Solihull", "Solihull", "B91"],
  "coventry": ["Coventry", "Coventry", "Coventry", "CV1"],
  "leamington-spa": ["Leamington Spa", "Warwickshire South", "Leamington Spa", "CV32"],
  "rugby": ["Rugby", "Rugby and East", "Rugby", "CV21"],
  "nuneaton": ["Nuneaton", "Coventry", "Nuneaton", "CV11"],
  "worcester": ["Worcester", "Worcester South", "Worcester", "WR1"],
  "shrewsbury": ["Shrewsbury", "Shropshire", "Shrewsbury", "SY1"],
  "telford": ["Telford", "Shropshire", "Telford", "TF3"],
  // Added 24 December 2026 with the 22 new town pages. The fifth field marks towns that show the free figures only
  // (housing benefit rates): how quickly homes let and room rents cost data credits, so they are looked up for these
  // towns only when "ltpaid" is in AD_ON. Whitchurch's centre is in Shropshire, a mile or two from South Cheshire.
  "leek": ["Leek", "Staffordshire North", "Leek", "ST13", 1],
  "stone": ["Stone", "Mid Staffs", "Stone", "ST15", 1],
  "rugeley": ["Rugeley", "Mid Staffs", "Rugeley", "WS15", 1],
  "uttoxeter": ["Uttoxeter", "Eastern Staffordshire", "Uttoxeter", "ST14", 1],
  "sutton-coldfield": ["Sutton Coldfield", "Birmingham", "Sutton Coldfield", "B72", 1],
  "stourbridge": ["Stourbridge", "Black Country", "Stourbridge", "DY8", 1],
  "halesowen": ["Halesowen", "Black Country", "Halesowen", "B63", 1],
  "warwick": ["Warwick", "Warwickshire South", "Warwick", "CV34", 1],
  "stratford-upon-avon": ["Stratford-upon-Avon", "Warwickshire South", "Stratford-upon-Avon", "CV37", 1],
  "kenilworth": ["Kenilworth", "Warwickshire South", "Kenilworth", "CV8", 1],
  "bedworth": ["Bedworth", "Coventry", "Bedworth", "CV12", 1],
  "kidderminster": ["Kidderminster", "Worcester North", "Kidderminster", "DY10", 1],
  "redditch": ["Redditch", "Worcester North", "Redditch", "B97", 1],
  "bromsgrove": ["Bromsgrove", "Worcester North", "Bromsgrove", "B61", 1],
  "malvern": ["Malvern", "Worcester South", "Malvern", "WR14", 1],
  "evesham": ["Evesham", "Worcester South", "Evesham", "WR11", 1],
  "droitwich-spa": ["Droitwich Spa", "Worcester South", "Droitwich", "WR9", 1],
  "oswestry": ["Oswestry", "Shropshire", "Oswestry", "SY11", 1],
  "bridgnorth": ["Bridgnorth", "Shropshire", "Bridgnorth", "WV16", 1],
  "ludlow": ["Ludlow", "Shropshire", "Ludlow", "SY8", 1],
  "market-drayton": ["Market Drayton", "Shropshire", "Market Drayton", "TF9", 1],
  "whitchurch": ["Whitchurch", "Shropshire", "Whitchurch", "SY13", 1],
};
// Towns marked free-only stay free until "ltpaid" is switched on.
const paidOk = (env, t) => !t[4] || String(env.AD_ON || "").split(",").map((x) => x.trim()).includes("ltpaid");

export function lhaAll() {
  return { year: LHA_YEAR, since: LHA_FROZEN_SINCE, groups: LHA_GROUPS.map(([county, areas]) => ({ county, areas: areas.map((a) => ({ name: a, r: LHA[a] })) })) };
}

const KEEP = 55;
const num = (x) => { const n = parseFloat(String(x == null ? "" : x).replace(/[^0-9.]/g, "")); return isFinite(n) ? n : null; };

// /demand-rent reply -> the figures we show, or null.
export function parseDemand(j) {
  if (!j || j.status !== "success") return null;
  const v = {
    forRent: num(j.total_for_rent), letAgreed: num(j.total_let_agreed), letPct: num(j.let_agreed_percentage),
    perMonth: num(j.transactions_per_month), months: num(j.months_of_inventory), days: num(j.days_on_market),
    rating: String(j.rental_demand_rating || "").trim().slice(0, 40),
  };
  if (!(v.forRent >= 10) || v.days == null) return null;
  return v;
}

async function pdGet(env, path, fetchImpl) {
  try {
    const r = await (fetchImpl || fetchWithTimeout)(PD_BASE + path, { headers: { "X-API-Key": env.PROPERTYDATA_KEY, accept: "application/json" } }, 9000);
    return await r.json();
  } catch (e) { return null; }
}

// One lettings town: its rate area and, when we have it, how quickly homes let there.
export async function ltTown(env, slug, fetchImpl, wantAll) {
  const out = await ltTownBase(env, slug, fetchImpl);
  if (!out) return out;
  const on = String(env.AD_ON || "").split(",").map((x) => x.trim());
  if ((!on.includes("rooms") && !wantAll) || !paidOk(env, TOWNS[slug])) return out;
  const r = await roomsFor(env, TOWNS[slug][3], fetchImpl);
  if (r && !r.none) out.rooms = r;
  return out;
}
async function ltTownBase(env, slug, fetchImpl) {
  const t = TOWNS[slug];
  if (!t) return null;
  const out = { name: t[0], area: t[1], lha: LHA[t[1]], year: LHA_YEAR, since: LHA_FROZEN_SINCE };
  const key = "lt:dem:" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, KEEP)) { if (rec.v && !rec.v.none) out.demand = rec.v; return out; }
  if (!env.PROPERTYDATA_KEY || !paidOk(env, t)) return out;
  for (const ask of ["town=" + encodeURIComponent(t[2]), "postcode=" + encodeURIComponent(t[3])]) {
    if (!(await spendDay(env, "lt", "LT_DAY", 2))) { if (rec && rec.v && !rec.v.none) out.demand = rec.v; return out; }
    const j = await pdGet(env, "demand-rent?" + ask, fetchImpl);
    if (!j) break;
    const v = parseDemand(j);
    if (v) {
      v.at = new Date().toISOString().slice(0, 10);
      v.by = ask.startsWith("town") ? "town" : t[3];
      await kvPut(env, key, v, KEEP);
      out.demand = v;
      return out;
    }
    if (j.status === "error" && /X14|X04/.test(String(j.code || ""))) break; // rate limit or out of credits: try another day
  }
  if (rec && rec.v && !rec.v.none) out.demand = rec.v;
  else await kvPut(env, key, { none: true }, 7);
  return out;
}

// Address words for matching: upper case, letters and numbers only.
export const normA = (s) => " " + String(s || "").toUpperCase().replace(/&/g, " AND ").replace(/[^A-Z0-9]+/g, " ").trim() + " ";
const SKIP = /^(FLAT|APARTMENT|UNIT|THE|ROAD|STREET|LANE|AVENUE|CLOSE|DRIVE|WAY|HOUSE|COURT|PLACE|GROVE|CRESCENT)$/;
// Does a register address match what the visitor typed? Every number they typed must be in it, as a whole word,
// and so must the first real word of the street. Without a house number we never call it a match.
export function sameHome(regAddress, typed) {
  const t = normA(typed).trim();
  const nums = t.match(/\b\d+[A-Z]?\b/g) || [];
  if (!nums.length) return false;
  const a = normA(regAddress);
  for (const n of nums) if (!a.includes(" " + n + " ")) return false;
  const w = t.replace(/\b\d+[A-Z]?\b/g, " ").split(" ").filter((x) => x.length > 2 && !SKIP.test(x));
  return !w.length || a.includes(" " + w[0] + " ");
}

// Keep only what matching and counting need: the address words, end date, people allowed, distance.
export function slimHmo(j) {
  const list = j && j.status === "success" && j.data && Array.isArray(j.data.hmos) ? j.data.hmos : null;
  if (!list) return null;
  return list.slice(0, 50).map((h) => {
    const t = licenceDate(h && h.licence_expiry);
    const d = Number(h && h.distance_miles);
    return [normA(h && h.address).trim(), t ? t.toISOString().slice(0, 10) : "", parseInt(h && h.occupancy, 10) || 0, isFinite(d) ? Math.round(d * 100) / 100 : 99];
  });
}

// The answer for one address, from the slim list. today: Date.
export function hmoAnswer(slim, typed, today) {
  const now = (today || new Date()).toISOString().slice(0, 10);
  const yearAgo = new Date((today || new Date()).getTime() - 365 * 86400000).toISOString().slice(0, 10);
  const live = slim.filter((h) => !h[1] || h[1] >= yearAgo);
  const near = live.filter((h) => h[3] <= HMO_NEAR_MI).length;
  const out = { near, more: slim.length >= 10 && near === live.length && near > 0 };
  const hits = slim.filter((h) => h[3] <= 0.2 && sameHome(h[0], typed));
  if (!normA(typed).match(/\b\d+[A-Z]?\b/)) { out.listed = null; return out; }
  if (!hits.length) {
    // A street of shared houses can have more than the 10 we ask for within a few doors: then we can't say "not listed".
    const close = slim.filter((h) => h[3] <= 0.05).length;
    out.listed = slim.length >= 10 && close >= 10 ? null : false;
    if (out.listed === null) out.many = true;
    return out;
  }
  const h = hits.sort((x, y) => (y[1] || "").localeCompare(x[1] || ""))[0];
  out.listed = true;
  if (h[1]) { out.until = h[1]; out.ended = h[1] < now; }
  if (h[2] > 0 && h[2] < 100) out.occ = h[2];
  return out;
}

export async function hmoForHome(env, pcIn, typed, fetchImpl) {
  const pc = cleanPostcode(pcIn);
  if (!pc) return { none: true, why: "input" };
  const key = "lt:hmo:" + pc.replace(" ", "");
  const rec = await kvGet(env, key);
  let slim = isFresh(rec, KEEP) ? rec.v : null;
  if (!slim) {
    if (!env.PROPERTYDATA_KEY) return { none: true, why: "off" };
    if (!(await spendDay(env, "lthmo", "LT_HMO_DAY", 2))) return { none: true, why: "later" };
    const j = await pdGet(env, "national-hmo-register?postcode=" + encodeURIComponent(pc) + "&results=10", fetchImpl);
    if (j && j.status === "error" && /X07/.test(String(j.code || ""))) return { none: true, why: "postcode" };
    slim = slimHmo(j);
    if (!slim) return { none: true, why: "later" };
    await kvPut(env, key, slim, KEEP);
  }
  return Object.assign({ pc }, hmoAnswer(slim, typed));
}

// ---------- Which rate area a postcode is in (official outlines, lha.gen.js) ----------
let decoded = null;
function shapes() {
  if (decoded) return decoded;
  decoded = Object.entries(AREAS).map(([name, a]) => ({
    name, r: a.r,
    polys: a.s.map((poly) => poly.map((flat) => {
      const pts = new Float64Array(flat.length);
      let x = 0, y = 0;
      for (let i = 0; i < flat.length; i += 2) { x += flat[i]; y += flat[i + 1]; pts[i] = x / 1e4; pts[i + 1] = y / 1e4; }
      return pts;
    })),
  }));
  return decoded;
}
function inRing(pts, x, y) {
  let inside = false;
  for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) {
    const xi = pts[i], yi = pts[i + 1], xj = pts[j], yj = pts[j + 1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function inArea(a, x, y) { return a.polys.some((rings) => inRing(rings[0], x, y) && !rings.slice(1).some((h) => inRing(h, x, y))); }
// Shortest distance in metres from a point to an area's outline (rough, fine at this scale).
function edgeMetres(a, x, y) {
  const kx = 111320 * Math.cos((y * Math.PI) / 180), ky = 110540;
  let best = Infinity;
  for (const rings of a.polys) for (const pts of rings) for (let i = 2; i < pts.length; i += 2) {
    const ax = (pts[i - 2] - x) * kx, ay = (pts[i - 1] - y) * ky, bx = (pts[i] - x) * kx, by = (pts[i + 1] - y) * ky;
    const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
    const t = L ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / L)) : 0;
    const d = Math.hypot(ax + t * dx, ay + t * dy);
    if (d < best) best = d;
  }
  return best;
}
export const EDGE_M = 150;
// A map point -> { area, r, edge: [other areas within 150 m] } or null outside the areas we carry.
export function areaAt(lat, lng) {
  const all = shapes();
  const hit = all.find((a) => inArea(a, lng, lat));
  if (!hit) return null;
  const out = { area: hit.name, r: hit.r };
  if (edgeMetres(hit, lng, lat) < EDGE_M) {
    const others = all.filter((a) => a !== hit && edgeMetres(a, lng, lat) < EDGE_M).map((a) => a.name);
    if (others.length) out.edge = others;
  }
  return out;
}
export async function lhaForPostcode(env, pcIn, fetchImpl) {
  const pc = cleanPostcode(pcIn);
  if (!pc) return { none: true, why: "input" };
  const key = "lt:lha:" + pc.replace(" ", "");
  const rec = await kvGet(env, key);
  let pt = isFresh(rec, 180) ? rec.v : null;
  if (!pt) {
    const pts = await postcodePoints([pc], fetchImpl);
    if (!pts.length) return { none: true, why: "postcode" };
    pt = { lat: pts[0].lat, lng: pts[0].lng };
    await kvPut(env, key, pt, 365);
  }
  const a = areaAt(pt.lat, pt.lng);
  return a ? Object.assign({ pc, year: LHA_YEAR, since: LHA_FROZEN_SINCE }, a) : { none: true, why: "outside", pc };
}

// ---------- Room rents in shared houses (PropertyData /rents-hmo), by postcode district ----------
// Only averages, ranges and counts are kept and shown: never the adverts or their addresses.
const ROOM_KINDS = [["double-ensuite", "de"], ["double-shared-bath", "ds"], ["single-ensuite", "se"], ["single-shared-bath", "ss"]];
export function parseRooms(j) {
  const d = j && j.status === "success" && j.data;
  if (!d) return null;
  const out = { rooms: {} };
  for (const [k, s] of ROOM_KINDS) {
    const r = d[k];
    const n = r && typeof r.points_analysed === "number" ? r.points_analysed : 0;
    if (n >= 5 && isFinite(r.average)) {
      const rng = Array.isArray(r["70pc_range"]) ? r["70pc_range"] : [];
      out.rooms[s] = [Math.round(r.average), Math.round(rng[0] || r.average), Math.round(rng[1] || r.average), n];
    }
  }
  const a = d.attributes || {};
  if (isFinite(a.bills_inc)) out.bills = Math.round(a.bills_inc);
  return Object.keys(out.rooms).length ? out : null;
}
export const districtOf = (s) => {
  const t = String(s || "").toUpperCase().replace(/\s+/g, " ").trim();
  const m = t.match(/^([A-Z]{1,2}\d[A-Z\d]?)(\s*\d[A-Z]{2})?$/);
  return m ? m[1] : "";
};
// Our five counties' postcode areas (a district outside them gets no lookup).
const OUR_AREAS = /^(B|CV|DY|ST|WS|WV|WR|TF|SY|DE1[3-5]|CW3)\d/;
export async function roomsFor(env, district, fetchImpl) {
  const d = districtOf(district);
  if (!d || !OUR_AREAS.test(d)) return { none: true, why: "outside" };
  const key = "lt:rooms:" + d;
  const rec = await kvGet(env, key);
  if (isFresh(rec, KEEP)) return rec.v;
  if (!env.PROPERTYDATA_KEY) return { none: true, why: "off" };
  if (!(await spendDay(env, "ltrooms", "LT_ROOMS_DAY", 2))) return rec && rec.v && !rec.v.none ? rec.v : { none: true, why: "later" };
  const j = await pdGet(env, "rents-hmo?postcode=" + encodeURIComponent(d), fetchImpl);
  const v = parseRooms(j);
  if (v) { v.d = d; v.at = new Date().toISOString().slice(0, 10); await kvPut(env, key, v, KEEP); return v; }
  if (j && j.status === "error" && /X14|X04/.test(String(j.code || ""))) return rec && rec.v && !rec.v.none ? rec.v : { none: true, why: "later" };
  const none = { none: true, why: "few", d };
  await kvPut(env, key, none, 14);
  return none;
}

// ---------- Instant rent estimate for a landlord's own property (PropertyData /valuation-rent) ----------
// Inputs come from the rental valuation form; floor area and age come from the home's energy certificate when we find it.
const RV_TYPE = { T: "terraced_house", S: "semi-detached_house", D: "detached_house", B: "detached_house", F: "flat" };
const RV_COND = { R: "high", G: "average", D: "below_average", N: "unmodernised" };
// Typical floor areas (sq ft) when there is no certificate: ONS/EHS medians by type and bedrooms, rounded.
const RV_TYPICAL = { F: [400, 500, 700, 850, 950, 1050], T: [500, 600, 750, 900, 1100, 1300], S: [550, 650, 800, 950, 1200, 1450], D: [600, 750, 950, 1150, 1450, 1800], B: [550, 650, 800, 1000, 1200, 1400] };
export function ageBand(s) {
  const y = String(s || "").match(/(1[5-9]\d\d|20\d\d)/g);
  if (!y) return /before 1900|pre[- ]?19/i.test(String(s || "")) ? "pre_1914" : "";
  const last = Math.max(...y.map(Number));
  const first = Math.min(...y.map(Number));
  if (last < 1914 || (first < 1914 && last <= 1929)) return "pre_1914";
  return (first + last) / 2 >= 2000 ? "2000_onwards" : "1914_2000";
}
export function rvParams(q, epc) {
  const t = String(q.type || "").toUpperCase();
  const pt = RV_TYPE[t];
  if (!pt) return null;
  const beds = Math.max(0, Math.min(5, parseInt(q.beds, 10) || 0));
  const fin = RV_COND[String(q.cond || "G").toUpperCase()] || "average";
  const flat = pt === "flat";
  let area = epc && epc.area ? Math.round(epc.area * 10.764) : 0, areaFrom = "epc";
  if (!area) { area = RV_TYPICAL[t][beds]; areaFrom = "typical"; }
  area = Math.max(300, Math.min(5000, area));
  const age = (epc && ageBand(epc.age)) || "1914_2000";
  return {
    p: { property_type: pt, bedrooms: beds, bathrooms: beds >= 4 ? 2 : 1, internal_area: area, construction_date: age, finish_quality: fin, outdoor_space: flat ? "none" : "garden", off_street_parking: flat || t === "T" ? 0 : 1 },
    areaFrom, ageFrom: epc && ageBand(epc.age) ? "epc" : "assumed",
  };
}
export async function rentEstimate(env, q, epcLookup, fetchImpl) {
  const pc = cleanPostcode(q.pc);
  if (!pc || !RV_TYPE[String(q.type || "").toUpperCase()]) return { none: true, why: "input" };
  if (!OUR_AREAS.test(pc.replace(/\s/g, ""))) return { none: true, why: "outside" };
  let epc = null;
  if (q.a) { try { const e = await epcLookup(); if (e && !e.none) epc = e; } catch (e) {} }
  const r = rvParams(q, epc);
  const key = "lt:rv:" + [pc, r.p.property_type, r.p.bedrooms, r.p.internal_area, r.p.construction_date, r.p.finish_quality].join("|").replace(/\s/g, "");
  const rec = await kvGet(env, key);
  const out = (est) => ({ pc, week: est, month: Math.round((est * 52) / 12), used: r.p, areaFrom: r.areaFrom, ageFrom: r.ageFrom, band: epc && epc.band ? epc.band : "" });
  if (isFresh(rec, KEEP) && rec.v && rec.v.est) return out(rec.v.est);
  if (!env.PROPERTYDATA_KEY) return { none: true, why: "off" };
  if (!(await spendDay(env, "ltrv", "LT_RV_DAY", 2))) return { none: true, why: "later" };
  const qs = Object.entries(Object.assign({ postcode: pc }, r.p)).map(([k, v]) => k + "=" + encodeURIComponent(v)).join("&");
  const j = await pdGet(env, "valuation-rent?" + qs, fetchImpl);
  const est = j && j.status === "success" && j.result && isFinite(j.result.estimate) ? Math.round(j.result.estimate) : 0;
  if (!est) return { none: true, why: "later" };
  await kvPut(env, key, { est }, KEEP);
  return out(est);
}
