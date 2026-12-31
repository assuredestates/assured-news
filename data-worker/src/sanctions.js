// Sanctions check for the office: is a seller, buyer, bidder or company owner on the UK Sanctions List?
// Estate agents must not deal with anyone under an asset freeze, and HMRC expects us to check and keep a record.
// Source: the FCDO's UK Sanctions List, the single UK list since 28 January 2026 (OFSI's Consolidated List closed
// then). Free, no key, Open Government Licence. Office only: answered through a service binding from the staff
// back office (see index.js).
//
// The list's CSV is about 50 MB, far more than a Worker can read and parse, so a GitHub Action
// (tools/sanctions/build.mjs, every 6 hours) turns it into small files in site-data/sanctions/: meta.json, words.json
// (every name word and the entries it appears in) and b/<0..39>.json (the entries, in 40 groups). A check looks its
// words up in words.json and loads only the groups holding entries that share at least two of its words (one for a
// one-word name), then scores those exactly as before.
//
// A match is a reason to look closer, never proof. The result says so and links to the government's own search.
import { fetchWithTimeout } from "./util.js";

export const SANC_SRC = "https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.csv";
export const SANC_SEARCH = "https://search-uk-sanctions-list.service.gov.uk/";

// RFC 4180 CSV, read in pieces as it downloads so the whole file is never held at once (the list is several MB and
// a Worker has 128 MB): quoted fields may hold commas, quotes ("") and new lines, split anywhere between pieces.
export function csvStream(onRow) {
  let row = [], f = "", q = false, qp = false, cr = false, first = true;
  function push(s) {
    s = String(s || "");
    if (first && s) { s = s.replace(/^\uFEFF/, ""); first = false; }
    const n = s.length;
    let i = 0;
    while (i < n) {
      const c = s[i];
      if (cr) { cr = false; if (c === "\n") { i++; continue; } }
      if (qp) { qp = false; if (c === '"') { f += '"'; i++; continue; } q = false; }
      if (q) {
        const j = s.indexOf('"', i);
        if (j < 0) { f += s.slice(i); break; }
        f += s.slice(i, j); i = j + 1; qp = true; continue;
      }
      if (c === '"') { q = true; i++; continue; }
      if (c === ",") { row.push(f); f = ""; i++; continue; }
      if (c === "\n" || c === "\r") { row.push(f); onRow(row); row = []; f = ""; cr = c === "\r"; i++; continue; }
      let j = i + 1;
      while (j < n) { const d = s.charCodeAt(j); if (d === 44 || d === 10 || d === 13 || d === 34) break; j++; }
      f += s.slice(i, j); i = j;
    }
  }
  function end() {
    if (qp) { qp = false; q = false; }
    if (f !== "" || row.length) { row.push(f); onRow(row); row = []; f = ""; }
  }
  return { push, end };
}

export function parseCsv(text) {
  const rows = [];
  const p = csvStream((r) => rows.push(r));
  p.push(text);
  p.end();
  return rows;
}

// "Müller-Smith, Dr." -> "MULLER SMITH DR"
export function norm(s) {
  return String(s || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toUpperCase()
    .replace(/['’`]/g, "").replace(/[^A-Z0-9]+/g, " ").trim();
}
const TITLES = new Set(["MR", "MRS", "MS", "MISS", "DR", "PROF", "SIR", "LORD", "LADY", "HAJI", "SHEIKH", "MX"]);
export const tokens = (s) => norm(s).split(" ").filter((t) => t && !TITLES.has(t));

const TYPE = { individual: "I", entity: "E", ship: "S" };
// The list has called its type column "Designation Type" and "Individual, Entity, Ship" at different times.
const TYPE_COLS = ["Designation Type", "Individual, Entity, Ship", "Type of entity"];

// CSV rows, one at a time -> compact index: one entry per Unique ID with every name it is listed under.
// Entry: [id, type I|E|S, primary name, [normalised names], dob list, nationality, regime, date designated]
export function indexBuilder() {
  let seen = 0, C = null, topDate = "", newest = "";
  const by = new Map();
  const iso = (d) => { const m = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(String(d || "").trim()); return m ? `${m[3]}-${m[2]}-${m[1]}` : ""; };
  function row(r) {
    seen++;
    if (!C) {
      if (seen > 10) return;
      const head = r.map((x) => x.trim());
      if (head.includes("Unique ID") && head.includes("Name 6")) {
        const col = (n) => head.indexOf(n);
        C = {
          id: col("Unique ID"), type: TYPE_COLS.map(col).find((k) => k >= 0) ?? -1, nt: col("Name type"), regime: col("Regime Name"),
          dob: col("D.O.B"), nat: col("Nationality(/ies)"), des: col("Date Designated"), upd: col("Last Updated"),
          n: [1, 2, 3, 4, 5, 6].map((k) => col("Name " + k)),
        };
      } else {
        // The list's own date can sit on a line above the header ("Report Date: 20/12/2026").
        const m = /(\d{2})\/(\d{2})\/(\d{4})/.exec(r.join(" "));
        if (m) topDate = `${m[3]}-${m[2]}-${m[1]}`;
      }
      return;
    }
    const id = (r[C.id] || "").trim();
    if (!id) return;
    let e = by.get(id);
    if (!e) {
      e = { id, t: TYPE[String(C.type >= 0 ? r[C.type] || "" : "").trim().toLowerCase()] || "E", p: "", names: new Set(), dob: new Set(), nat: "", reg: "", des: "" };
      by.set(id, e);
    }
    const parts = C.n.map((k) => (k >= 0 ? String(r[k] || "").trim() : ""));
    // Name 1..5 are given names, Name 6 the surname or the whole name of an entity or ship.
    const full = parts.filter(Boolean).join(" ");
    const nt = String(C.nt >= 0 ? r[C.nt] || "" : "").toLowerCase();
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
  function done() {
    if (!C || C.id < 0 || C.n[5] < 0) return null;
    const e = [...by.values()].filter((x) => x.names.size).map((x) => [x.id, x.t, x.p, [...x.names], [...x.dob].slice(0, 4), x.nat, x.reg, x.des]);
    return { listDate: topDate || newest, n: e.length, e };
  }
  return { row, done };
}

export function buildIndex(rows) {
  const b = indexBuilder();
  for (const r of rows || []) b.row(r);
  return b.done();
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

// Read the list as it downloads, straight into the index (used by the GitHub Action, not by the Worker).
export async function readList(r) {
  const b = indexBuilder();
  const p = csvStream(b.row);
  if (r.body && typeof r.body.getReader === "function") {
    const rd = r.body.getReader();
    const dec = new TextDecoder("utf-8");
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      p.push(dec.decode(value, { stream: true }));
    }
    p.push(dec.decode());
  } else p.push(await r.text());
  p.end();
  return b.done();
}

export const GROUPS = 40;

// Index -> the files the Worker reads. Entries are numbered in Unique ID order; entry i is in group i % GROUPS.
export function buildFiles(idx, groups = GROUPS) {
  const e = [...idx.e].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  const k = Object.create(null);
  const b = Array.from({ length: groups }, () => ({}));
  e.forEach((x, i) => {
    b[i % groups][i] = x;
    const words = new Set();
    for (const n of x[3]) for (const t of n.split(" ")) if (t && !TITLES.has(t)) words.add(t);
    for (const t of words) (k[t] || (k[t] = [])).push(i);
  });
  const sorted = Object.fromEntries(Object.keys(k).sort().map((t) => [t, k[t]]));
  return { words: { k: sorted }, groups: b.map((x) => ({ e: x })) };
}

// Words of 5+ letters, grouped by first letter, for the one-letter-out spellings (Mohammed / Mohammad).
const PREP = new WeakMap();
function prep(words) {
  let p = PREP.get(words);
  if (p) return p;
  p = new Map();
  for (const t of Object.keys(words.k)) if (t.length >= 5) { const g = t[0]; if (!p.has(g)) p.set(g, []); p.get(g).push(t); }
  PREP.set(words, p);
  return p;
}

/** Entry numbers a name could match: those sharing at least two of its words (one for a one-word name). */
export function candidates(words, name) {
  const qt = tokens(name);
  const need = Math.min(2, qt.length);
  const p = prep(words);
  const hit = new Map();
  qt.forEach((q, qi) => {
    const keys = words.k[q] ? [q] : [];
    if (q.length >= 5) for (const t of p.get(q[0]) || []) if (t !== q && Math.abs(t.length - q.length) <= 1 && same(q, t)) keys.push(t);
    for (const t of keys) for (const i of words.k[t]) { let s = hit.get(i); if (!s) hit.set(i, (s = new Set())); s.add(qi); }
  });
  const out = [];
  for (const [i, s] of hit) if (s.size >= need) out.push(i);
  return out;
}

const MEM = new Map();
async function sancJson(env, path, ttlS, fetchImpl) {
  const base = (env.DATA_URL || "https://raw.githubusercontent.com/assuredestates/assured-news/main/site-data").replace(/\/+$/, "");
  const url = base + "/sanctions/" + path;
  const m = MEM.get(url);
  if (m && Date.now() - m.at < ttlS * 1000) return m.j;
  let j = null;
  try {
    // One request per file (kept at Cloudflare's edge), so a check stays well inside a Worker's 50 requests.
    const r = await (fetchImpl || fetchWithTimeout)(url, { cf: { cacheTtl: ttlS, cacheEverything: true } }, 9000);
    if (!r.ok) return null;
    j = await r.json();
  } catch (e) { return null; }
  if (MEM.size > 100) MEM.clear();
  MEM.set(url, { at: Date.now(), j });
  return j;
}

/** The entries a set of names could match. -> {v: {listDate, fetched, n, e}} or {err} */
export async function loadEntries(env, names, fetchImpl) {
  // meta.json changes only when the list does; its "h" names this version of the other files, so they are kept a day.
  const meta = await sancJson(env, "meta.json", 600, fetchImpl);
  if (!meta || !meta.n || !meta.h) return { err: "no data" };
  const words = await sancJson(env, "words.json?h=" + meta.h, 86400, fetchImpl);
  if (!words || !words.k) return { err: "no words" };
  const G = meta.groups || GROUPS;
  const want = new Set();
  for (const x of names) for (const i of candidates(words, x.name)) want.add(i);
  const need = [...new Set([...want].map((i) => i % G))].sort((a, b) => a - b);
  const e = [];
  for (const g of need) {
    const f = await sancJson(env, "b/" + g + ".json?h=" + meta.h, 86400, fetchImpl);
    if (!f || !f.e) return { err: "group " + g };
    for (const [i, x] of Object.entries(f.e)) if (want.has(+i)) e.push(x);
  }
  return { v: { listDate: meta.listDate || "", fetched: meta.built || "", n: meta.n, e } };
}

/**
 * Check one or more names. names: [{name, dob?, kind?: "person"|"company", role?}] (role is echoed back, e.g. "PSC").
 * -> {list:{date, fetched, n, stale}, checkedAt, results:[{name, role, clear, hits:[...]}], source, search}
 */
export async function sanctionsCheck(env, names, fetchImpl) {
  const list = (names || []).filter((x) => x && tokens(x.name).length).slice(0, 40);
  if (!list.length) return { none: true, why: "input" };
  const m = await loadEntries(env, list, fetchImpl);
  // why stays "list" for the back office; err says what went wrong.
  if (!m.v) return { none: true, why: "list", err: m.err || "", search: SANC_SEARCH };
  const idx = m.v;
  // The FCDO updates the list most weeks: a list date over 3 weeks old suggests our copy stopped refreshing.
  const ld = Date.parse(idx.listDate || "");
  const stale = !!ld && Date.now() - ld > 21 * 86400000;
  return {
    list: { date: idx.listDate || "", fetched: idx.fetched || "", n: idx.n, stale },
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
