// "The market right now" figures for the postcode reports, from the PropertyData API.
//
// Rules this file keeps:
//   * PropertyData replies are never written to this repository. Only a small summary per postcode district is kept,
//     in Cloudflare KV (binding PD), for at most 58 days (their terms allow 60).
//   * The key is the Worker secret PROPERTYDATA_KEY. Without the key or the KV binding every function here does
//     nothing and the pages simply leave the section out.
//   * Credits and speed are capped: five lookups per district, one district a minute at most (the plan allows
//     12 calls per 30 seconds and the instant valuation shares that), and daily and monthly ceilings.
const API = "https://api.propertydata.co.uk/";
const DAY = 86400;
export const FRESH_DAYS = 30, KEEP_DAYS = 58, COST = 5;
const mem = { snap: null, at: 0, busy: new Set() };

const median = (a) => {
  if (!a.length) return null;
  const s = a.slice().sort((x, y) => x - y), m = s.length >> 1;
  return s.length % 2 ? s[m] : Math.round((s[m - 1] + s[m]) / 2);
};
const numOf = (v) => { const n = parseFloat(String(v == null ? "" : v).replace(/[^0-9.\-]/g, "")); return Number.isFinite(n) ? n : null; };

// ---------- pure: the replies -> one small summary (kept under 1 KB so it fits KV key metadata) ----------

// Homes for sale now. The reply can be several hundred listings, so it is scanned as text instead of being parsed
// into objects, which costs far less CPU. If the layout ever changes the scan finds too little and we parse instead.
export function listings(text) {
  const out = [];
  const re = /"price":(\d+)[^{}]*?"bedrooms":(null|\d+),"type":"([a-z_]*)","days_on_market":(null|\d+),"sstc":(\d)/g;
  let m;
  while ((m = re.exec(text))) out.push({ p: +m[1], b: m[2] === "null" ? null : +m[2], dom: m[4] === "null" ? null : +m[4], sstc: m[5] === "1" });
  const want = +(/"points_analysed":(\d+)/.exec(text) || [])[1] || 0;
  if (out.length >= want * 0.9) return out;
  try {
    const raw = (JSON.parse(text).data || {}).raw_data || [];
    return raw.map((r) => ({ p: +r.price, b: r.bedrooms == null ? null : +r.bedrooms, dom: r.days_on_market == null ? null : +r.days_on_market, sstc: !!+r.sstc }));
  } catch (e) { return out; }
}

// Homes to rent now: [{ w: rent a week, b: bedrooms }], scanned as text for the same reason.
export function lettings(text) {
  const out = [];
  const re = /"price":(\d+)[^{}]*?"bedrooms":(null|\d+)/g;
  let m;
  while ((m = re.exec(text))) out.push({ w: +m[1], b: m[2] === "null" ? null : +m[2] });
  return out;
}
const perMonth = (w) => Math.round((w * 52) / 12 / 5) * 5;          // a week's rent -> a calendar month, to the nearest 5 pounds

// The rent fields of a summary. rv marks that rents were looked up, even when there were too few to show.
export function rentFields(rentsText) {
  const o = { rv: 1 };
  if (!/"status":"success"/.test(rentsText || "")) return o;
  const ls = lettings(rentsText).filter((l) => l.w >= 40 && l.w <= 2500);      // leaves out rooms, garages and mistyped rents
  if (ls.length < 10) return o;
  o.rt = perMonth(median(ls.map((l) => l.w))); o.rn = ls.length;
  o.rb = [1, 2, 3, 4].map((b) => { const g = ls.filter((l) => (b === 4 ? l.b >= 4 : l.b === b)); return g.length >= 5 ? [b, perMonth(median(g.map((l) => l.w))), g.length] : null; }).filter(Boolean);
  return o;
}

export function summarise({ pricesText, demand, sqfHead, yields, rentsText }, nowSec) {
  const s = { t: nowSec };
  if (rentsText != null) Object.assign(s, rentFields(rentsText));
  const ls = listings(pricesText || "").filter((l) => l.p >= 20000);      // leaves out garages, parking spaces and part shares
  if (ls.length >= 10) {
    s.ask = median(ls.map((l) => l.p)); s.an = ls.length;
    const open = ls.filter((l) => !l.sstc && l.dom != null);
    if (open.length >= 10) s.dom = median(open.map((l) => l.dom));
    s.beds = [1, 2, 3, 4].map((b) => { const g = ls.filter((l) => (b === 4 ? l.b >= 4 : l.b === b)); return g.length >= 5 ? [b, median(g.map((l) => l.p)), g.length] : null; }).filter(Boolean);
  }
  if (demand && demand.status === "success") {
    const fs = numOf(demand.total_for_sale), so = numOf(demand.total_sstc);
    if (fs != null) s.fs = fs;
    if (so != null) s.so = so;
    const sp = numOf(demand.sstc_percentage); if (sp != null) s.sp = sp;
    const spm = numOf(demand.average_sales_per_month); if (spm != null) s.spm = spm;
    const moi = numOf(demand.months_of_inventory); if (moi != null) s.moi = moi;
    const dr = /^(Seller|Balanced|Buyer)/.exec(demand.demand_rating || "");
    if (dr) s.dr = { Seller: "S", Balanced: "E", Buyer: "B" }[dr[1]];        // seller's market, even (balanced), buyer's market
  }
  if (sqfHead && /"status":"success"/.test(sqfHead)) {
    const avg = /"average":(\d+)/.exec(sqfHead), rng = /"70pc_range":\[(\d+),(\d+)\]/.exec(sqfHead), n = /"points_analysed":(\d+)/.exec(sqfHead), age = /"max_age":(\d+)/.exec(sqfHead);
    if (avg && n && +n[1] >= 10) { s.sqf = +avg[1]; s.sqn = +n[1]; if (rng) { s.sql = +rng[1]; s.sqh = +rng[2]; } if (age) s.sqm = +age[1]; }
  }
  const ll = yields && yields.status === "success" && yields.data && yields.data.long_let;
  if (ll) { const y = numOf(ll.gross_yield), n = numOf(ll.points_analysed); if (y != null && y > 0 && y < 25 && (n == null || n >= 10)) { s.y = y; if (n != null) s.yn = n; } }
  return s;
}

// Is there anything worth showing in a summary?
export const usable = (s) => !!s && !s.err && (s.fs != null || s.ask != null || s.sqf != null);
const ageDays = (s, nowSec) => (nowSec - (s.t || 0)) / DAY;
export const show = (s, nowSec) => (usable(s) && ageDays(s, nowSec) < KEEP_DAYS ? s : null);        // never shown past 58 days
// A failed district is retried after a week. A good summary from before rents were added is topped up (one lookup).
const needsRents = (s) => usable(s) && s.rv == null;
const due = (s, nowSec) => !s || ageDays(s, nowSec) >= (s.err ? 7 : FRESH_DAYS) || needsRents(s);

// ---------- storage ----------
export const ready = (env) => !!(env && env.PD && env.PROPERTYDATA_KEY);

export async function snapshot(env) {
  if (!env || !env.PD) return null;
  if (mem.snap && Date.now() - mem.at < 120000) return mem.snap;
  try {
    const v = await env.PD.get("all", "json");
    mem.snap = v && v.d ? v : { d: {} }; mem.at = Date.now();
  } catch (e) { console.log("pd snapshot fail", String(e)); if (!mem.snap) return null; }
  return mem.snap;
}

async function head(res, max = 6000) {
  if (!res.body) return (await res.text()).slice(0, max);
  const r = res.body.getReader(), dec = new TextDecoder();
  let s = "";
  while (s.length < max) { const { done, value } = await r.read(); if (done) break; s += dec.decode(value, { stream: true }); }
  try { await r.cancel(); } catch (e) {}
  return s;
}

async function call(env, endpoint, D, signal) {
  const u = new URL((env.PD_API || API) + endpoint); u.searchParams.set("postcode", D);      // PD_API is only for local test runs
  return fetch(u, { headers: { "X-API-Key": env.PROPERTYDATA_KEY, accept: "application/json" }, signal });
}

const cap = (env, name, dflt) => { const n = parseInt(env[name], 10); return Number.isFinite(n) && n >= 0 ? n : dflt; };

// Fetches one district, stores its summary and rebuilds the combined snapshot. Returns the summary, or null when it
// was not allowed to run (no key, another refresh under way, a ceiling reached) or the lookups failed.
export async function refresh(env, D, nowSec = Math.floor(Date.now() / 1000)) {
  if (!ready(env) || !/^[A-Z]{1,2}\d{1,2}[A-Z]?$/.test(D) || mem.busy.has(D)) return null;
  mem.busy.add(D);
  try {
    const iso = new Date(nowSec * 1000).toISOString(), kDay = "use:" + iso.slice(0, 10), kMon = "use:" + iso.slice(0, 7);
    const [gate, usedDay, usedMon] = await Promise.all([env.PD.get("gate"), env.PD.get(kDay), env.PD.get(kMon)]);
    const nDay = parseInt(usedDay, 10) || 0, nMon = parseInt(usedMon, 10) || 0;
    if (gate) return null;
    // A summary that is still fresh but has no rents yet only needs the one rents lookup.
    const old = ((await snapshot(env)) || { d: {} }).d[D];
    const topUp = needsRents(old) && ageDays(old, nowSec) < FRESH_DAYS;
    const cost = topUp ? 1 : COST;
    if (nDay + cost > cap(env, "PD_DAILY_CREDITS", 240) || nMon + cost > cap(env, "PD_MONTHLY_CREDITS", 1250)) { console.log("pd ceiling reached", nDay, nMon); return null; }
    await env.PD.put("gate", D, { expirationTtl: 60 });                    // one district a minute at most, everywhere

    const signal = AbortSignal.timeout(8000);
    const got = await Promise.allSettled(topUp ? [call(env, "rents", D, signal)]
      : [call(env, "prices", D, signal), call(env, "demand", D, signal), call(env, "sold-prices-per-sqf", D, signal), call(env, "yields", D, signal), call(env, "rents", D, signal)]);
    const res = got.map((g) => (g.status === "fulfilled" ? g.value : null));
    // Credits are charged for a success and for "not enough data" (404); nothing else is charged.
    const spent = res.filter((r) => r && (r.ok || r.status === 404)).length;
    if (spent) { await env.PD.put(kDay, String(nDay + spent), { expirationTtl: 3 * DAY }); await env.PD.put(kMon, String(nMon + spent), { expirationTtl: 70 * DAY }); }
    if (res.some((r) => r && (r.status === 429 || r.status === 403))) console.log("pd limited", res.map((r) => (r ? r.status : 0)).join(","));

    const text = async (r) => { try { return r && r.ok ? await r.text() : ""; } catch (e) { return ""; } };
    const json = async (r) => { try { return r && r.ok ? await r.json() : null; } catch (e) { return null; } };
    let s;
    if (topUp) {
      if (!res[0] || !(res[0].ok || res[0].status === 404)) return null;   // a passing failure: try again later
      s = { ...old, ...rentFields(await text(res[0])) };                   // keeps the date of the other figures
    } else {
      const [pricesText, demand, sqfHead, yields, rentsText] = await Promise.all([text(res[0]), json(res[1]), res[2] && res[2].ok ? head(res[2]).catch(() => "") : "", json(res[3]), text(res[4])]);
      s = summarise({ pricesText, demand, sqfHead, yields, rentsText: res[4] && (res[4].ok || res[4].status === 404) ? rentsText : null }, nowSec);
    }
    if (!usable(s)) {
      if (!res.some((r) => r && r.status === 404)) return null;            // a passing failure: try again later, keep nothing
      s = { t: nowSec, err: 1 };                                            // PropertyData has too little for this district
    }
    await env.PD.put("a:" + D, "1", { metadata: s, expirationTtl: KEEP_DAYS * DAY });

    const all = { t: nowSec, d: {} };
    try {
      const l = await env.PD.list({ prefix: "a:" });
      for (const k of l.keys) if (k.metadata && k.metadata.t) all.d[k.name.slice(2)] = k.metadata;
    } catch (e) { Object.assign(all.d, (mem.snap && mem.snap.d) || {}); }
    all.d[D] = s;
    await env.PD.put("all", JSON.stringify(all), { expirationTtl: KEEP_DAYS * DAY });
    mem.snap = all; mem.at = Date.now();
    return s;
  } catch (e) {
    console.log("pd refresh fail", D, String(e));
    return null;
  } finally { mem.busy.delete(D); }
}

// What a page needs: the figures to show for the districts it names, and which district (if any) is due a refresh.
export async function forPage(env, districts, nowSec = Math.floor(Date.now() / 1000)) {
  const snap = await snapshot(env);
  const d = (snap && snap.d) || {};
  const live = {};
  for (const D of districts) { const s = show(d[D], nowSec); if (s) live[D] = s; }
  const todo = ready(env) ? districts.filter((D) => due(d[D], nowSec)) : [];
  return { live, todo, missing: todo.filter((D) => !d[D]) };
}

export const _test = { mem, median, due };
