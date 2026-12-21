// Broadband speeds from Ofcom's Connected Nations broadband API (predicted maximum download speed for every home
// at a postcode). The subscription key is the Worker secret OFCOM_KEY; it is never written in code.
//
// For a postcode district (or a few sectors of one) we ask about the ten postcodes with the most home sales in our
// sold-price data, so the sample is where people actually live and move. We keep only the totals: how many homes,
// how many can get gigabit (1,000 Mbps), ultrafast (300 Mbps) and superfast (30 Mbps) broadband, and the middle
// top speed. Totals are kept 90 days. A town page adds up its districts.
import { fetchWithTimeout, kvGet, kvPut, isFresh, median } from "./util.js";
import { districtPostcodes } from "./sitedata.js";

export const OFCOM_API = "https://api-proxy.ofcom.org.uk/broadband/coverage/";
export const SAMPLE = 10;

export function bestDown(p) {
  const v = [p.MaxPredictedDown, p.MaxUfbbPredictedDown, p.MaxSfbbPredictedDown, p.MaxBbPredictedDown]
    .map((x) => parseFloat(x)).filter((x) => isFinite(x) && x >= 0);
  return v.length ? Math.max(...v) : -1;
}

export async function postcodeSpeeds(env, pc, fetchImpl) {
  if (!env.OFCOM_KEY) return null;
  const r = await (fetchImpl || fetchWithTimeout)(OFCOM_API + pc.replace(/\s+/g, ""), {
    headers: { "ocp-apim-subscription-key": env.OFCOM_KEY, accept: "application/json" },
  }, 8000);
  if (r.status === 404) return [];
  if (!r.ok) return null;
  const j = await r.json();
  const list = (j && (j.Availability || j.availability)) || [];
  return list.map(bestDown).filter((x) => x >= 0);
}

export function totals(speeds) {
  const t = { n: speeds.length, gig: 0, ultra: 0, sf: 0, med: Math.round(median(speeds)), top: speeds.length ? Math.max(...speeds) : 0 };
  for (const s of speeds) { if (s >= 1000) t.gig++; if (s >= 300) t.ultra++; if (s >= 30) t.sf++; }
  return t;
}

// One district (or some of its sectors). Returns stored totals, or works them out (10 Ofcom calls + 1 data file).
export async function partTotals(env, part, allowWork, fetchImpl) {
  const key = "bb:" + part.d + (part.sectors ? ":" + part.sectors : "");
  const rec = await kvGet(env, key);
  if (isFresh(rec, 90)) return { t: rec.v, worked: false };
  if (!allowWork || !env.OFCOM_KEY) return { t: rec ? rec.v : null, worked: false };
  const pcs = (await districtPostcodes(env, part.d, part.sectors, fetchImpl)).slice(0, SAMPLE);
  if (!pcs.length) return { t: rec ? rec.v : null, worked: true };
  let speeds = [], answered = 0;
  for (const pc of pcs) {
    const s = await postcodeSpeeds(env, pc, fetchImpl);
    if (s) { answered++; speeds = speeds.concat(s); }
  }
  if (answered < Math.ceil(pcs.length / 2) || !speeds.length) return { t: rec ? rec.v : null, worked: true };
  const t = Object.assign(totals(speeds), { pcs: answered });
  await kvPut(env, key, t, 120);
  return { t, worked: true };
}

// A whole place. At most `budget` districts are worked out per visit (Cloudflare limits how many outside calls one
// visit may make); the rest fill in on later visits. A place is shown once 70% of its districts are in.
export async function placeTotals(env, place, budget, fetchImpl) {
  let work = budget, have = 0, sum = { n: 0, gig: 0, ultra: 0, sf: 0, top: 0, pcs: 0 }, meds = [];
  for (const part of place.parts) {
    const r = await partTotals(env, part, work > 0, fetchImpl);
    if (r.worked) work--;
    if (!r.t || !r.t.n) continue;
    have++;
    sum.n += r.t.n; sum.gig += r.t.gig; sum.ultra += r.t.ultra; sum.sf += r.t.sf; sum.pcs += r.t.pcs || 0;
    sum.top = Math.max(sum.top, r.t.top);
    meds.push([r.t.med, r.t.n]);
  }
  const ready = place.parts.length ? have / place.parts.length : 0;
  if (ready < 0.7 || sum.n < 20) return { pending: true, have, of: place.parts.length };
  // Middle top speed across districts, weighted by homes.
  meds.sort((a, b) => a[0] - b[0]);
  let acc = 0, med = 0;
  for (const [m, n] of meds) { acc += n; if (acc >= sum.n / 2) { med = m; break; } }
  return {
    name: place.name, homes: sum.n, postcodes: sum.pcs, districts: have,
    gig: Math.round(sum.gig / sum.n * 100), ultra: Math.round(sum.ultra / sum.n * 100), sf: Math.round(sum.sf / sum.n * 100),
    med, top: sum.top,
  };
}
