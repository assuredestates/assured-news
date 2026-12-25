// Planning designations on and around a street, from the government's Planning Data service
// (planning.data.gov.uk, Open Government Licence; conservation areas and listed buildings come from councils and
// Historic England). Kept 30 days per street.
import { fetchWithTimeout, kvGet, kvPut, isFresh } from "./util.js";
import { streetPoints, boxWkt, wktRings, wktPoint, inside, metres } from "./geo.js";

export const PDG = "https://www.planning.data.gov.uk/entity.json";
export const PLAN_SETS = ["conservation-area", "article-4-direction-area", "listed-building", "tree-preservation-zone"];
const UA = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "application/json" };
const NEAR_LB = 100; // metres from one of the street's postcodes

export function planningUrl(pts) {
  return PDG + "?" + PLAN_SETS.map((d) => "dataset=" + d).join("&") + "&geometry=" + encodeURIComponent(boxWkt(pts, 120)) +
    "&geometry_relation=intersects&limit=300";
}

const SMALL = new Set(["of", "and", "the", "at", "in", "on", "to"]);
export const titleCase = (s) => String(s || "").toLowerCase().split(/\s+/).filter(Boolean)
  .map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");

export function summarise(entities, pts) {
  const ca = [], a4 = { n: 0, names: [] }, lb = { n: 0, g: {}, names: [] };
  let tpz = 0;
  for (const e of entities || []) {
    const ds = e.dataset;
    if (e["end-date"]) continue; // no longer in force
    if (ds === "listed-building") {
      const p = wktPoint(e.point || e.geometry);
      if (!p || !pts.some((q) => metres(p, q) <= NEAR_LB)) continue;
      lb.n++;
      const g = String(e["listed-building-grade"] || "").toUpperCase().replace(/\s+/g, "") || "?";
      lb.g[g] = (lb.g[g] || 0) + 1;
      // Names that are a house number and street are left out: the count says enough.
      const nm = String(e.name || "").trim();
      if (nm && !/\d/.test(nm) && lb.names.length < 4) lb.names.push([titleCase(nm), g]);
      continue;
    }
    const rings = wktRings(e.geometry);
    if (!rings.length) continue;
    const isIn = pts.some((q) => inside(rings, q));
    if (ds === "conservation-area") {
      if (!ca.some((c) => c.n === e.name)) ca.push({ n: String(e.name || "").trim(), in: isIn });
    } else if (ds === "article-4-direction-area" && isIn) {
      const nm = String(e.name || "").trim();
      a4.n++;
      if (nm && !a4.names.includes(nm) && a4.names.length < 2) a4.names.push(nm);
    } else if (ds === "tree-preservation-zone" && isIn) tpz++;
  }
  ca.sort((a, b) => (b.in ? 1 : 0) - (a.in ? 1 : 0));
  return { ca: ca.slice(0, 3), a4, tpz, lb };
}

export async function planningForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const key = "plan:" + d + ":" + slug;
  const rec = await kvGet(env, key);
  if (isFresh(rec, 30)) return rec.v;
  const pts = await streetPoints(env, d, slug, postcodes, fetchImpl);
  if (!pts.length) return { none: true };
  let j = null;
  try {
    const r = await (fetchImpl || fetchWithTimeout)(planningUrl(pts), { headers: UA }, 12000);
    if (r.ok) j = await r.json();
  } catch (e) {}
  if (!j || !Array.isArray(j.entities)) return rec ? rec.v : { pending: true };
  const v = Object.assign({ name, pcs: pts.length, at: new Date().toISOString().slice(0, 10) }, summarise(j.entities, pts));
  await kvPut(env, key, v, 45);
  return v;
}

// One postcode (the back office's material information "Fill blanks from public data"): conservation area and
// Article 4 at the postcode's point, and listed buildings within 100 m. The postcode point is the middle of the
// postcode, not the house, so the answer is a starting point for the seller to confirm. Kept 30 days per postcode.
export async function planningForPostcode(env, pc, pointImpl, fetchImpl) {
  const p = String(pc || "").toUpperCase().replace(/\s+/g, " ").trim();
  if (!/^[A-Z]{1,2}\d[A-Z\d]? \d[A-Z]{2}$/.test(p)) return { none: true, why: "pc" };
  const key = "plan:pc:" + p.replace(" ", "");
  const rec = await kvGet(env, key);
  if (isFresh(rec, 30)) return rec.v;
  const pt = await pointImpl(env, p, fetchImpl);
  if (!pt) return { none: true, why: "pc" };
  const pts = [{ lat: pt.lat, lng: pt.lng }];
  let j = null;
  try {
    const r = await (fetchImpl || fetchWithTimeout)(planningUrl(pts), { headers: UA }, 12000);
    if (r.ok) j = await r.json();
  } catch (e) {}
  if (!j || !Array.isArray(j.entities)) return rec ? rec.v : { none: true, why: "error" };
  const sum = summarise(j.entities, pts);
  const v = { pc: p, inCa: (sum.ca.find((c) => c.in) || {}).n || "", a4: sum.a4.n > 0, a4names: sum.a4.names, tpz: sum.tpz > 0, lb: sum.lb.n, lbNames: sum.lb.names, at: new Date().toISOString().slice(0, 10) };
  await kvPut(env, key, v, 45);
  return v;
}
