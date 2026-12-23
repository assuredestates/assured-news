// Figures for people building new homes (/developers on the main site), from PropertyData:
//   what new homes sold for per square foot, by town and type: /sold-prices-per-sqf with class=new_build, last 36 months;
//   the cost to build per square foot: /build-cost for a new build at a medium and a premium finish.
// 22 towns, about 108 credits every 45 days (some 70 a month), however many people visit: every figure is kept in one
// KV record and each is replaced after 45 days. PropertyData's terms allow keeping a reply for 60 days, so nothing
// older than 58 is ever shown. Only summaries are kept (no addresses) and nothing goes in the public repository.
// Town names are not used: PropertyData reads "Stafford" as the middle of Staffordshire.
import { fetchWithTimeout, kvGet, kvPut, median } from "./util.js";

const PD = "https://api.propertydata.co.uk/";
export const NH_TYPES = { D: "detached_house", S: "semi-detached_house", T: "terraced_house", F: "flat" };
// Each type is looked up from an ordinary postcode in the part of the town where most new homes of that type have sold
// (Land Registry files in site-data/sold). PropertyData looks outwards from a full postcode; from a district alone it
// often finds too few new homes, and /build-cost refuses one. The types match site-blocks/developers/prices.json.
export const NH_TOWNS = {
  birmingham: { D: "B31 5BN", S: "B28 8AT", T: "B28 8AT", F: "B1 2RT" },
  bromsgrove: { D: "B61 0NP", S: "B61 0NP" },
  "burton-upon-trent": { D: "DE13 9SJ", S: "DE13 9SJ", T: "DE13 9SJ" },
  cannock: { D: "WS12 4WJ", S: "WS11 9AR" },
  coventry: { D: "CV6 4QP", S: "CV6 4QP", T: "CV6 4QP", F: "CV6 4QP" },
  dudley: { D: "DY2 8RJ" },
  kidderminster: { D: "DY10 3RT", S: "DY10 3RT" },
  lichfield: { D: "WS13 8LJ", S: "WS14 9UG", T: "WS13 8LJ", F: "WS13 6JE" },
  "newcastle-under-lyme": { D: "ST5 5FE", S: "ST5 8RQ", T: "ST5 9FB" },
  nuneaton: { D: "CV11 7AB", S: "CV10 9BU", T: "CV11 7AB" },
  redditch: { D: "B97 6UL", S: "B97 6UL" },
  rugby: { D: "CV23 1AU", S: "CV23 1AU", T: "CV23 1AU" },
  shrewsbury: { D: "SY2 5TH", S: "SY3 5JA", T: "SY2 6AL" },
  solihull: { D: "B90 8AY", S: "B90 4GZ", T: "B90 4GZ", F: "B90 4GZ" },
  stafford: { D: "ST16 1PD", S: "ST16 1PD", T: "ST16 1PD", F: "ST16 2RP" },
  "stoke-on-trent": { D: "ST4 8TJ", S: "ST6 2PG", T: "ST3 6DQ" },
  "sutton-coldfield": { D: "B75 7SG", S: "B75 7SG" },
  tamworth: { D: "B77 4DY", S: "B79 0DY", T: "B78 3BN" },
  telford: { D: "TF2 9FH", S: "TF4 2FB", T: "TF4 2FB" },
  walsall: { D: "WS3 1JH", S: "WS3 1JH", T: "WS3 1JH" },
  wolverhampton: { D: "WV6 7UY", S: "WV10 8LB", T: "WV10 8LB" },
  worcester: { D: "WR2 5DR", S: "WR2 5DR", T: "WR2 5DR", F: "WR1 2AJ" },
};
const KEY = "nh:2", GATE = "nh:gate", FRESH = 45, KEEP = 58, DAY = 86400000;
const MIN_SALES = 10, MAX_MILES = 8;      // too few sales, or sales too spread out, to stand for a town
const PER_FILL = 9, GAP = 70000;          // lookups at a time (12 calls per 30 seconds are allowed), and a pause longer than KV's read delay
const RETRY = { X14: 120000, "": 120000 };  // after a busy answer or no answer; anything else is tried again the next day

export const NH_LOOKUPS = Object.entries(NH_TOWNS).flatMap(([slug, pcs]) => [
  ...Object.entries(pcs).map(([t, pc]) => ({ id: slug + ":" + t, url: PD + "sold-prices-per-sqf?postcode=" + encodeURIComponent(pc) + "&class=new_build&type=" + NH_TYPES[t] + "&max_age=36&points=60", parse: (j) => parseNew(j, NH_TYPES[t]) })),
  ...["medium", "premium"].map((f) => ({ id: slug + ":" + f, url: PD + "build-cost?postcode=" + encodeURIComponent(Object.values(pcs)[0]) + "&internal_area=1000&finish_quality=" + f + "&project_type=new_build", parse: parseBuild })),
]);

const quant = (xs, f) => { const s = xs.slice().sort((a, b) => a - b), i = (s.length - 1) * f, lo = Math.floor(i); return s[lo] + (s[Math.ceil(i)] - s[lo]) * (i - lo); };
const miles = (a, b) => Math.hypot((a[0] - b[0]) * 69, (a[1] - b[1]) * 69 * Math.cos((a[0] * Math.PI) / 180));

// -> { p (middle price per sq ft), lo, hi (the middle half), s (typical size, sq ft), n, to (YYYY-MM of the latest sale) },
// or { n } when there are too few. Every sale is checked again to be a new home of the right type.
export function parseNew(j, type) {
  const raw = j && j.status === "success" && j.data && Array.isArray(j.data.raw_data) ? j.data.raw_data : [];
  const rows = raw.filter((r) => r && r.class === "new_build" && r.type === type && Number(r.price_per_sqf) > 0 && Number(r.sqf) >= 300);
  if (rows.length < MIN_SALES) return { n: rows.length };
  const mid = [median(rows.map((r) => Number(r.lat))), median(rows.map((r) => Number(r.lng)))];
  if (!(quant(rows.map((r) => miles([Number(r.lat), Number(r.lng)], mid)), 0.9) <= MAX_MILES)) return { n: rows.length, far: 1 };
  const p = rows.map((r) => Number(r.price_per_sqf));
  return { p: Math.round(median(p)), lo: Math.round(quant(p, 0.25)), hi: Math.round(quant(p, 0.75)), s: Math.round(median(rows.map((r) => Number(r.sqf)))), n: rows.length, to: rows.map((r) => String(r.date)).sort().pop().slice(0, 7) };
}
export function parseBuild(j) {
  const c = j && j.status === "success" && j.data ? Number(j.data.cost_per_sqf) : 0;
  return c > 50 && c < 1000 ? { c: Math.round(c) } : { n: 0 };
}

let mem = null;                            // the newest record this copy of the Worker has written; KV can lag by a minute
export const forget = () => { mem = null; };
async function record(env) {
  const v = ((await kvGet(env, KEY)) || {}).v;
  return mem && (!v || mem.last > v.last) ? mem : v || { last: 0, d: {}, f: {} };
}

export async function newHomes(env, fetchImpl, now = Date.now()) {
  if (!env.PROPERTYDATA_KEY) return { none: true };
  let rec = await record(env);
  const age = (id) => (rec.d[id] ? (now - rec.d[id].at) / DAY : Infinity);
  const failed = (id) => { const f = rec.f[id]; return !!f && now - f.at < (RETRY[f.c] || DAY); };
  const due = NH_LOOKUPS.filter((l) => age(l.id) >= FRESH && !failed(l.id));
  const gate = due.length && now - rec.last >= GAP ? ((await kvGet(env, GATE)) || {}).v || 0 : now;
  if (now - gate >= GAP) {
    await kvPut(env, GATE, now, 1);         // marks the turn first, so two visitors at once do not both look up
    rec = { last: now, d: { ...rec.d }, f: { ...rec.f } };
    await Promise.all(due.slice(0, PER_FILL).map(async (l) => {
      let j = null;
      try {
        const r = await (fetchImpl || fetchWithTimeout)(l.url, { headers: { "X-API-Key": env.PROPERTYDATA_KEY, accept: "application/json" } }, 9000);
        j = await r.json();
      } catch (e) { /* counted as no answer */ }
      // A real answer, even "not enough data" (X08), is kept. A failure leaves the old figure in place.
      if (j && (j.status === "success" || j.code === "X08")) { rec.d[l.id] = { at: now, v: l.parse(j) }; delete rec.f[l.id]; }
      else rec.f[l.id] = { at: now, c: String((j && j.code) || "") };
    }));
    for (const id of Object.keys(rec.d)) if (age(id) >= KEEP) delete rec.d[id];
    mem = rec;
    await kvPut(env, KEY, rec, KEEP);
  }
  const towns = {};
  for (const l of NH_LOOKUPS) {
    const [slug, k] = l.id.split(":"), v = age(l.id) < KEEP ? rec.d[l.id].v : null;
    if (v && (v.p || v.c)) (towns[slug] = towns[slug] || {})[k] = v.c || v;
  }
  return { towns, pending: NH_LOOKUPS.filter((l) => age(l.id) >= FRESH).length };
}
