// Figures for people building new homes (/developers on the main site), from PropertyData:
//   what new homes sold for per square foot, by town and type: /sold-prices-per-sqf with class=new_build, last 36 months;
//   the cost to build per square foot: /build-cost for a new build at a medium and a premium finish.
// 22 towns, about 108 credits every 45 days (some 70 a month), however many people visit: every figure is kept in one
// KV record and each is replaced after 45 days. PropertyData's terms allow keeping a reply for 60 days, so nothing
// older than 58 is ever shown. Only summaries are kept (no addresses) and nothing goes in the public repository.
// Towns are looked up by postcode district: PropertyData reads the town name "Stafford" as the middle of Staffordshire.
import { fetchWithTimeout, kvGet, kvPut, median } from "./util.js";

const PD = "https://api.propertydata.co.uk/";
export const NH_TYPES = { D: "detached_house", S: "semi-detached_house", T: "terraced_house", F: "flat" };
// The types are the ones with enough sales in site-blocks/developers/prices.json.
export const NH_TOWNS = {
  birmingham: ["B1", "DSTF"], bromsgrove: ["B61", "DS"], "burton-upon-trent": ["DE14", "DST"], cannock: ["WS11", "DS"],
  coventry: ["CV1", "DSTF"], dudley: ["DY1", "D"], kidderminster: ["DY10", "DS"], lichfield: ["WS13", "DSTF"],
  "newcastle-under-lyme": ["ST5", "DST"], nuneaton: ["CV11", "DST"], redditch: ["B97", "DS"], rugby: ["CV21", "DST"],
  shrewsbury: ["SY1", "DST"], solihull: ["B91", "DSTF"], stafford: ["ST16", "DSTF"], "stoke-on-trent": ["ST4", "DST"],
  "sutton-coldfield": ["B75", "DS"], tamworth: ["B79", "DST"], telford: ["TF3", "DST"], walsall: ["WS1", "DST"],
  wolverhampton: ["WV1", "DST"], worcester: ["WR1", "DSTF"],
};
const KEY = "nh:all", FRESH = 45, KEEP = 58, DAY = 86400000;
const MIN_SALES = 10, MAX_MILES = 8;      // too few sales, or sales too spread out, to stand for a town
const PER_FILL = 4, GAP = 12000;          // new lookups at a time, and the pause between them (12 calls per 30 seconds)

export const NH_LOOKUPS = Object.entries(NH_TOWNS).flatMap(([slug, [pc, types]]) => [
  ...types.split("").map((t) => ({ id: slug + ":" + t, url: PD + "sold-prices-per-sqf?postcode=" + pc + "&class=new_build&type=" + NH_TYPES[t] + "&max_age=36&points=60", parse: (j) => parseNew(j, NH_TYPES[t]) })),
  ...["medium", "premium"].map((f) => ({ id: slug + ":" + f, url: PD + "build-cost?postcode=" + pc + "&internal_area=1000&finish_quality=" + f + "&project_type=new_build", parse: parseBuild })),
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

export async function newHomes(env, fetchImpl, now = Date.now()) {
  if (!env.PROPERTYDATA_KEY) return { none: true };
  const rec = ((await kvGet(env, KEY)) || {}).v || { last: 0, d: {} };
  const age = (id) => (rec.d[id] ? (now - rec.d[id].at) / DAY : Infinity);
  const due = NH_LOOKUPS.filter((l) => age(l.id) >= FRESH);
  if (due.length && now - rec.last >= GAP) {
    rec.last = now;
    await kvPut(env, KEY, rec, KEEP);       // marks the turn first, so two visitors at once do not both look up
    const got = await Promise.all(due.slice(0, PER_FILL).map(async (l) => {
      try {
        const r = await (fetchImpl || fetchWithTimeout)(l.url, { headers: { "X-API-Key": env.PROPERTYDATA_KEY, accept: "application/json" } }, 9000);
        const j = await r.json();
        // A real answer, even "not enough data", is kept. A failure leaves the old figure in place.
        return j && (j.status === "success" || j.code === "X08") ? [l.id, l.parse(j)] : null;
      } catch (e) { return null; }
    }));
    for (const g of got) if (g) rec.d[g[0]] = { at: now, v: g[1] };
    for (const id of Object.keys(rec.d)) if (age(id) >= KEEP) delete rec.d[id];
    await kvPut(env, KEY, rec, KEEP);
  }
  const towns = {};
  for (const l of NH_LOOKUPS) {
    const [slug, k] = l.id.split(":"), v = age(l.id) < KEEP ? rec.d[l.id].v : null;
    if (v && (v.p || v.c)) (towns[slug] = towns[slug] || {})[k] = v.c || v;
  }
  return { towns, pending: NH_LOOKUPS.filter((l) => age(l.id) >= FRESH).length };
}
