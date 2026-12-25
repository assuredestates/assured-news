// Sanctions check for the office: is a seller, buyer, bidder or company owner on the UK Sanctions List?
// Estate agents must not deal with anyone under an asset freeze, and HMRC expects us to check and keep a record.
// Source: the FCDO's UK Sanctions List, the single UK list since 28 January 2026 (OFSI's Consolidated List closed
// then). Free, no key, Open Government Licence. We read the CSV, keep a compact copy in KV for 6 hours and match
// names in memory. Office only: answered through a service binding from the staff back office (see index.js).
//
// A match is a reason to look closer, never proof. The result says so and links to the government's own search.
import { fetchWithTimeout, kvGet, kvPut } from "./util.js";

export const SANC_SRC = "https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.csv";
export const SANC_SEARCH = "https://search-uk-sanctions-list.service.gov.uk/";
const KEY = "sanc:idx:v1";
const FRESH_MS = 6 * 3600 * 1000;
let MEMO = null;

// RFC 4180 CSV: quoted fields may hold commas, quotes ("") and new lines.
export function parseCsv(text) {
  const rows = [];
  let row = [], f = "", q = false;
  const s = String(text || "").replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; }
      else f += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(f); f = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && s[i + 1] === "\n") i++;
      row.push(f); rows.push(row); row = []; f = "";
    } else f += c;
  }
  if (f !== "" || row.length) { row.push(f); rows.push(row); }
  return rows;
}

// "Müller-Smith, Dr." -> "MULLER SMITH DR"
export function norm(s) {
  return String(s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toUpperCase()
    .replace(/['’`]/g, "").replace(/[^A-Z0-9]+/g, " ").trim();
}
const TITLES = new Set(["MR", "MRS", "MS", "MISS", "DR", "PROF", "SIR", "LORD", "LADY", "HAJI", "SHEIKH", "MX"]);
const tokens = (s) => norm(s).split(" ").filter((t) => t && !TITLES.has(t));

const TYPE = { individual: "I", entity: "E", ship: "S" };

// CSV rows -> compact index: one entry per Unique ID with every name it is listed under.
// Entry: [id, type I|E|S, primary name, [normalised names], dob list, nationality, regime, date designated]
export function buildIndex(rows) {
  let h = -1;
  for (let i = 0; i < Math.min(rows.length, 10); i++) {
    const r = rows[i].map((x) => x.trim());
    if (r.includes("Unique ID") && r.includes("Name 6")) { h = i; break; }
  }
  if (h < 0) return null;
  const head = rows[h].map((x) => x.trim());
  const col = (n) => head.indexOf(n);
  const C = {
    id: col("Unique ID"), type: col("Individual, Entity, Ship"), nt: col("Name type"), regime: col("Regime Name"),
    dob: col("D.O.B"), nat: col("Nationality(/ies)"), des: col("Date Designated"), upd: col("Last Updated"),
    n: [1, 2, 3, 4, 5, 6].map((k) => col("Name " + k)),
  };
  if (C.id < 0 || C.n[5] < 0) return null;
  // The list's own date is the newest "Last Updated" (dd/mm/yyyy), or a "Last Updated" line above the header.
  const iso = (d) => { const m = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(String(d || "").trim()); return m ? `${m[3]}-${m[2]}-${m[1]}` : ""; };
  let topDate = "", newest = "";
  for (let i = 0; i < h; i++) {
    const m = /(\d{2})\/(\d{2})\/(\d{4})/.exec(rows[i].join(" "));
    if (m) topDate = `${m[3]}-${m[2]}-${m[1]}`;
  }
  const by = new Map();
  for (let i = h + 1; i < rows.length; i++) {
    const r = rows[i];
    const id = (r[C.id] || "").trim();
    if (!id) continue;
    let e = by.get(id);
    if (!e) {
      e = { id, t: TYPE[String(r[C.type] || "").trim().toLowerCase()] || "E", p: "", names: new Set(), dob: new Set(), nat: "", reg: "", des: "" };
      by.set(id, e);
    }
    const parts = C.n.map((k) => (k >= 0 ? String(r[k] || "").trim() : ""));
    // Name 1..5 are given names, Name 6 the surname or the whole name of an entity or ship.
    const full = parts.filter(Boolean).join(" ");
    const nt = String(r[C.nt] || "").toLowerCase();
    if (full) {
      const n = norm(full);
      if (n) e.names.add(n);
      if (nt.trim() === "primary name" || !e.p) e.p = full;
    }
    for (const d of String(C.dob >= 0 ? r[C.dob] || "" : "").split(/[;|]/)) { const x = d.trim(); if (/\d{4}/.test(x)) e.dob.add(x); }
    if (!e.nat && C.nat >= 0) e.nat = String(r[C.nat] || "").trim().slice(0, 80);
    if (!e.reg && C.regime >= 0) e.reg = String(r[C.regime] || "").trim().slice(0, 120);
    if (!e.des && C.des >= 0) e.des = iso(r[C.des]);
    const u = C.upd >= 0 ? iso(r[C.upd]) : "";
    if (u > newest) newest = u;
  }
  const listDate = topDate || newest;
  const e = [...by.values()].filter((x) => x.names.size).map((x) => [x.id, x.t, x.p, [...x.names], [...x.dob].slice(0, 4), x.nat, x.reg, x.des]);
  return { listDate, n: e.length, e };
}

// Damerau-free edit distance, small strings only.
function lev(a, b) {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 2) return 3;
  const v = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = v[0]; v[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = v[j];
      v[j] = Math.min(v[j] + 1, v[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = t;
    }
  }
  return v[b.length];
}
// Two name words count as the same if equal, or one letter apart when both are 5+ letters (Mohammed / Mohammad).
const same = (a, b) => a === b || (a.length >= 5 && b.length >= 5 && lev(a, b) <= 1);

// 0..100: how well the typed name fits a listed name. Every typed word must be found for a strong score.
export function score(qTokens, name) {
  const nt = name.split(" ").filter((t) => !TITLES.has(t));
  if (!qTokens.length || !nt.length) return 0;
  if (qTokens.join(" ") === nt.join(" ")) return 100;
  const used = new Set();
  let hit = 0;
  for (const q of qTokens) {
    const j = nt.findIndex((t, k) => !used.has(k) && same(q, t));
    if (j >= 0) { used.add(j); hit++; }
  }
  // One shared word ("Smith") is never a match on its own, unless both names are a single word (an entity's name).
  if (hit < 2 && !(qTokens.length === 1 && nt.length === 1 && hit === 1)) return 0;
  const cover = hit / qTokens.length, back = hit / nt.length;
  if (cover === 1 && back === 1) return 95;           // same words, different order or one-letter spellings
  if (cover === 1) return Math.round(70 + 20 * back);  // every typed word is in a longer listed name
  return Math.round(60 * cover * back);
}

const yearOf = (d) => { const m = /(\d{4})/.exec(String(d || "")); return m ? m[1] : ""; };

/** Search the index. kind "person" skips listed entities and ships; "company" skips individuals. */
export function searchIndex(idx, name, opts = {}) {
  const qt = tokens(name);
  if (!idx || !qt.length) return [];
  const want = opts.kind === "person" ? "I" : opts.kind === "company" ? "ES" : "IES";
  const y = yearOf(opts.dob);
  const out = [];
  for (const e of idx.e) {
    if (!want.includes(e[1])) continue;
    let best = 0;
    for (const n of e[3]) { const s = score(qt, n); if (s > best) best = s; if (best === 100) break; }
    if (best < 70) continue;
    let dobNote = "";
    if (y && e[4].length) {
      if (e[4].some((d) => yearOf(d) === y)) { dobNote = "same"; best = Math.min(100, best + 5); }
      else { dobNote = "differs"; best -= 25; }
    }
    if (best < 60) continue;
    out.push({ id: e[0], type: e[1] === "I" ? "individual" : e[1] === "S" ? "ship" : "entity", name: e[2] || e[3][0], score: best,
      dob: e[4], dobNote, nat: e[5], regime: e[6], designated: e[7] });
  }
  return out.sort((a, b) => b.score - a.score).slice(0, 8);
}

async function loadIndex(env, fetchImpl) {
  if (MEMO && Date.now() - MEMO.at < FRESH_MS) return MEMO;
  const rec = await kvGet(env, KEY);
  if (rec && rec.v && Date.now() - rec.at < FRESH_MS) { MEMO = { at: rec.at, v: rec.v }; return MEMO; }
  try {
    const r = await (fetchImpl || fetchWithTimeout)(SANC_SRC, { headers: { accept: "text/csv,*/*" } }, 25000);
    if (r.ok) {
      const idx = buildIndex(parseCsv(await r.text()));
      if (idx && idx.n > 500) {
        idx.fetched = new Date().toISOString();
        await kvPut(env, KEY, idx, 30);
        MEMO = { at: Date.now(), v: idx };
        return MEMO;
      }
    }
  } catch (e) {}
  // The list could not be read just now: use the last good copy, and say how old it is.
  if (rec && rec.v) { MEMO = { at: rec.at, v: rec.v, stale: true }; return MEMO; }
  return null;
}

/**
 * Check one or more names. names: [{name, dob?, kind?: "person"|"company", role?}] (role is echoed back, e.g. "PSC").
 * -> {list:{date, fetched, n, stale}, checkedAt, results:[{name, role, clear, hits:[...]}], source, search}
 */
export async function sanctionsCheck(env, names, fetchImpl) {
  const list = (names || []).filter((x) => x && tokens(x.name).length).slice(0, 40);
  if (!list.length) return { none: true, why: "input" };
  const m = await loadIndex(env, fetchImpl);
  if (!m) return { none: true, why: "list", search: SANC_SEARCH };
  const idx = m.v;
  return {
    list: { date: idx.listDate || "", fetched: idx.fetched || "", n: idx.n, stale: !!m.stale },
    checkedAt: new Date().toISOString(),
    results: list.map((x) => {
      const hits = searchIndex(idx, x.name, x);
      return { name: String(x.name).slice(0, 120), role: x.role || "", dob: x.dob || "", clear: !hits.length, hits };
    }),
    source: "UK Sanctions List (FCDO)",
    search: SANC_SEARCH,
  };
}

/** Companies House names ("SMITH, John Paul") -> "John Paul SMITH". */
export function chName(s) {
  const t = String(s || "").trim();
  const m = /^([^,]+),\s*(.+)$/.exec(t);
  return m ? `${m[2]} ${m[1]}` : t;
}
