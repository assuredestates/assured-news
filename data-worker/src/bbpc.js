// Broadband for every postcode we cover, from Ofcom's Connected Nations 2026 "Fixed broadband coverage" download
// (coverage at July 2026, published 1 December 2026; Open Government Licence). For each postcode Ofcom gives the
// share of premises that can get each speed. We keep five numbers per postcode, rounded to whole per cent:
//   [gigabit (1,000 Mbps), ultrafast (300 Mbps or more), 100 Mbps or more, superfast (30 Mbps or more),
//    unable to get decent broadband (10 Mbps)]
//
// Ofcom only serves its files to ordinary browsers (cloud servers get 403), so the figures for our 212 postcode
// districts were taken from the download in a browser and stored once in KV as "bbpc:all" (gzip, then base64) of
//   { v: "2026-07", pub: "2026-12-01", d: { B1: { "1AY": [100, 100, 100, 100, 0], ... }, ... } }.
// The first lookup of each district saves it as its own small key ("bbpc:B1"), which every later lookup reads.
// Refresh once a year when Ofcom publishes (December): see tools/broadband/README.md.
import { cleanPostcode } from "./util.js";
import { districtPostcodes } from "./sitedata.js";

export const FIELDS = ["gig", "u300", "u100", "sf", "nod"];
const MEMO = new Map();
let ALL = null;

// The whole download as text, kept for the life of the Worker instance.
export async function decodeAll(b64) {
  const bin = atob(String(b64 || "").replace(/\s+/g, ""));
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("gzip"))).text();
}
async function loadAll(env) {
  if (ALL) return ALL;
  const b64 = await env.AD.get("bbpc:all");
  if (!b64) return null;
  try { ALL = await decodeAll(b64); } catch (e) { return null; }
  return ALL;
}
// Cut one district out of the text without reading the rest (each district is an object of arrays, so its
// own "}" is the first one after it starts).
export function districtFrom(txt, d) {
  const head = /"v":"([^"]+)","pub":"([^"]+)"/.exec(txt.slice(0, 200));
  const k = '"' + d + '":{';
  let i = txt.indexOf(k);
  while (i > 0 && txt[i - 1] !== "{" && txt[i - 1] !== ",") i = txt.indexOf(k, i + 1);
  if (i < 0) return null;
  const a = i + k.length - 1, b = txt.indexOf("}", a);
  if (b < 0) return null;
  try { return { v: head ? head[1] : "", pub: head ? head[2] : "", p: JSON.parse(txt.slice(a, b + 1)) }; } catch (e) { return null; }
}

// One district's postcodes: { v, pub, p: { unit: [5 numbers] } }, or null when we have nothing. The first lookup
// of a district saves it as its own small key, so the big download is only read once per district.
export async function bbDistrict(env, d) {
  if (!env.AD || !d) return null;
  if (MEMO.has(d)) return MEMO.get(d);
  let v = null;
  try { const s = await env.AD.get("bbpc:" + d); v = s ? JSON.parse(s) : null; } catch (e) { v = null; }
  if (!v) {
    const txt = await loadAll(env);
    if (!txt) return null;
    v = districtFrom(txt, d);
    if (v) { try { await env.AD.put("bbpc:" + d, JSON.stringify(v)); } catch (e) {} }
  }
  if (v) MEMO.set(d, v);
  return v;
}

export function asObj(r) {
  const o = {};
  FIELDS.forEach((f, i) => { o[f] = Math.round(+r[i] || 0); });
  return o;
}

// The average across some postcodes (each postcode counts once), plus how many are gigabit throughout.
export function summarise(rows) {
  const xs = rows.filter(Array.isArray);
  if (!xs.length) return null;
  const s = [0, 0, 0, 0, 0];
  for (const r of xs) for (let i = 0; i < 5; i++) s[i] += +r[i] || 0;
  const o = { n: xs.length };
  FIELDS.forEach((f, i) => { o[f] = Math.round(s[i] / xs.length); });
  o.allGig = xs.filter((r) => r[0] >= 99.5).length;
  o.noGig = xs.filter((r) => r[0] < 0.5).length;
  return o;
}

// A street page: each of its postcodes (most sales first, up to 12) and the street as a whole.
export async function bbForStreet(env, d, name, postcodes) {
  const dist = await bbDistrict(env, d);
  if (!dist) return { none: true };
  const pcs = [];
  for (const pc of postcodes || []) {
    const c = cleanPostcode(pc);
    if (!c || !c.startsWith(d + " ")) continue;
    const r = dist.p[c.slice(d.length + 1)];
    if (r) pcs.push(Object.assign({ pc: c }, asObj(r)));
  }
  if (!pcs.length) return { none: true };
  const all = summarise(pcs.map((p) => FIELDS.map((f) => p[f])));
  const area = summarise(Object.values(dist.p));
  return { name, d, when: dist.v, all, area, pcs: pcs.slice(0, 12), more: Math.max(0, pcs.length - 12) };
}

// One postcode, with its district's average to compare.
export async function bbForPostcode(env, pcRaw) {
  const pc = cleanPostcode(pcRaw);
  if (!pc) return { none: true, why: "pc" };
  const d = pc.split(" ")[0];
  const dist = await bbDistrict(env, d);
  if (!dist) return { none: true, why: "area", pc };
  const r = dist.p[pc.split(" ")[1]];
  if (!r) return { none: true, why: "unknown", pc };
  return { pc, d, when: dist.v, v: asObj(r), area: summarise(Object.values(dist.p)) };
}

// A district or a place made of districts (or some sectors of them): the postcodes where homes have sold.
export async function bbForPlace(env, place) {
  const rows = [];
  for (const part of place.parts || []) {
    const dist = await bbDistrict(env, part.d);
    if (!dist) continue;
    const pcs = await districtPostcodes(env, part.d, part.sectors);
    for (const pc of pcs) { const r = dist.p[pc.split(" ")[1]]; if (r) rows.push(r); }
  }
  const s = summarise(rows);
  return s ? Object.assign({ name: place.name }, s) : { none: true };
}
