// Public electric car charging near the middle of a town, neighbourhood or postcode district, from Open Charge Map
// (https://openchargemap.org, data shared by its contributors and charge point operators, CC BY 4.0 unless a source
// says otherwise; each data provider is credited with its licence). Needs the secret OCM_KEY (a free key from openchargemap.org). Answers are kept 14 days per place.
// Only working, public sites are counted: planned, removed and out-of-use sites and private ones are left out.
import { fetchWithTimeout, kvGet, kvPut, isFresh } from "./util.js";
import { centreFor, centreKey } from "./area.js";
import { metres, miles } from "./geo.js";

export const OCM = "https://api.openchargemap.io/v3/poi";
export const EV_RADIUS = 2; // miles
const UA = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json" };
// Open Charge Map usage types: 2 private (restricted), 6 private (staff, visitors or customers).
const PRIVATE_USE = new Set([2, 6]);
// Status types: 30 temporarily unavailable, 100 not operational, 150 planned, 200/210 removed.
const NOT_WORKING = new Set([30, 100, 150, 200, 210]);
export const RAPID_KW = 50;
// Sites whose own name or notes say they are not open to everyone, though listed as public.
const RESTRICTED = /\brestricted access\b|\b(customers|staff|residents|members|guests|patients) only\b|\bprivate\b/i;

export function ocmUrl(c, key) {
  return OCM + "?output=json&countrycode=GB&latitude=" + c.lat.toFixed(5) + "&longitude=" + c.lng.toFixed(5) +
    "&distance=" + EV_RADIUS + "&distanceunit=Miles&maxresults=100&compact=true&verbose=false&key=" + encodeURIComponent(key);
}

function tidy(s) { return String(s || "").replace(/\s+/g, " ").trim().slice(0, 80); }

// Open Charge Map's list -> what the page shows. Distances are worked out here, from the place's centre.
export function evSummary(list, c, name) {
  const sites = [];
  for (const p of Array.isArray(list) ? list : []) {
    const a = p && p.AddressInfo;
    if (!a || !isFinite(a.Latitude) || !isFinite(a.Longitude)) continue;
    if (PRIVATE_USE.has(p.UsageTypeID) || NOT_WORKING.has(p.StatusTypeID)) continue;
    if (RESTRICTED.test(String(a.Title || "") + " " + String(a.AccessComments || ""))) continue;
    const conns = (p.Connections || []).filter((k) => k && !NOT_WORKING.has(k.StatusTypeID));
    const kw = conns.reduce((m, k) => Math.max(m, +k.PowerKW || 0), 0);
    const pts = p.NumberOfPoints > 0 ? p.NumberOfPoints : Math.max(1, conns.reduce((t, k) => t + (k.Quantity > 0 ? k.Quantity : 1), 0));
    const mi = miles(metres(c, { lat: a.Latitude, lng: a.Longitude }));
    if (mi > EV_RADIUS + 0.05) continue;
    sites.push({ n: tidy(a.Title) || tidy(a.AddressLine1) || "Charging point", t: tidy(a.Town), mi: Math.round(mi * 10) / 10, kw: Math.round(kw), pts, dp: +p.DataProviderID || 0 });
  }
  if (!sites.length) return { name, none: true, r: EV_RADIUS };
  sites.sort((x, y) => x.mi - y.mi);
  // Who the counted sites came from, most first: each data provider must be credited with its licence.
  const dp = {};
  for (const s of sites) if (s.dp) dp[s.dp] = (dp[s.dp] || 0) + 1;
  return {
    name, r: EV_RADIUS, sites: sites.length,
    points: sites.reduce((t, s) => t + s.pts, 0),
    rapid: sites.filter((s) => s.kw >= RAPID_KW).length,
    near: sites.slice(0, 6).map(({ dp: _, ...x }) => x),
    prov: Object.keys(dp).map(Number).sort((a, b) => dp[b] - dp[a] || a - b),
  };
}

// Open Charge Map's list of data providers (name, licence, website), kept 30 days.
export async function ocmProviders(env, fetchImpl) {
  const rec = await kvGet(env, "ev:prov");
  if (isFresh(rec, 30)) return rec.v;
  try {
    const r = await (fetchImpl || fetchWithTimeout)("https://api.openchargemap.io/v3/referencedata?key=" + encodeURIComponent(env.OCM_KEY), { headers: UA }, 10000);
    if (!r.ok) return rec ? rec.v : null;
    const j = await r.json();
    const v = {};
    for (const d of (j && j.DataProviders) || []) {
      if (!d || !d.ID) continue;
      v[d.ID] = { n: tidy(d.Title), l: String(d.License || "").replace(/\s+/g, " ").trim().slice(0, 160), u: /^https?:\/\//.test(d.WebsiteURL || "") ? String(d.WebsiteURL).replace(/^http:\/\//i, "https://").slice(0, 200) : "" };
    }
    await kvPut(env, "ev:prov", v, 60);
    return v;
  } catch (e) { return rec ? rec.v : null; }
}

export async function evFor(env, place, fetchImpl) {
  if (place.county || !env.OCM_KEY) return { none: true };
  const key = "ev:" + centreKey(place);
  const rec = await kvGet(env, key);
  if (isFresh(rec, 14)) return rec.v;
  const c = await centreFor(env, place, fetchImpl);
  if (!c) return { none: true };
  try {
    const r = await (fetchImpl || fetchWithTimeout)(ocmUrl(c, env.OCM_KEY), { headers: UA }, 10000);
    if (!r.ok) return rec ? rec.v : { none: true };
    const v = evSummary(await r.json(), c, place.name);
    if (!v.none) {
      const ref = await ocmProviders(env, fetchImpl);
      v.src = ref ? v.prov.map((id) => ref[id]).filter((x) => x && x.n) : [];
    }
    delete v.prov;
    await kvPut(env, key, v, 30);
    return v;
  } catch (e) { return rec ? rec.v : { none: true }; }
}
