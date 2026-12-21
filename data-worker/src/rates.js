// Bank of England base rate (Bank Rate) and typical fixed mortgage rates, straight from the Bank of England's own
// statistics database. No key is needed. Series used:
//   IUDBEDR  Official Bank Rate (daily)
//   IUMBV34  2-year fixed rate mortgage, 75% loan to value (monthly, "quoted rates")
//   IUMBV37  3-year fixed rate mortgage, 75% loan to value
//   IUMBV42  5-year fixed rate mortgage, 75% loan to value
//   IUM2WTL  2-year fixed rate mortgage, 95% loan to value (a 5% deposit)
//   IUMTLMV  revert-to rate (standard variable rate): what most lenders charge once a fixed rate ends
// Lender-by-lender "best buy" rates need a paid feed; these are the Bank's averages across lenders.
// The figures are kept in KV and refreshed at most every 6 hours, from the Bank directly or from the copy GitHub
// Actions keeps in the repo (site-data/rates/boe.json), whichever is newer; if neither can be reached, the last
// good figures are used for up to 45 days, after which nothing is shown rather than an old rate.
import { fetchWithTimeout, kvGet, kvPut, isFresh } from "./util.js";

export const BOE_SERIES = ["IUDBEDR", "IUMBV34", "IUMBV37", "IUMBV42", "IUM2WTL", "IUMTLMV"];

// Monetary Policy Committee announcement dates (Bank of England, published December 2025 for 2027).
export const MPC_DATES = [
  "2026-02-05", "2026-03-19", "2026-04-30", "2026-06-18", "2026-07-30", "2026-09-17", "2026-11-05", "2026-12-17",
  "2027-02-04", "2027-03-18", "2027-04-29", "2027-06-17", "2027-07-29", "2027-09-16", "2027-11-04", "2027-12-16",
];

const MON = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };

const MON3 = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Dateto is today's date rather than "now": with "now" the address never changes, and the Worker was being
// served an old copy (figures up to 3 December on 21 December 2026) while browsers got the current one.
export function boeUrl(now = new Date()) {
  const from = "01/Jan/" + (now.getUTCFullYear() - 3);
  const to = String(now.getUTCDate()).padStart(2, "0") + "/" + MON3[now.getUTCMonth()] + "/" + now.getUTCFullYear();
  return "https://www.bankofengland.co.uk/boeapps/database/_iadb-fromshowcolumns.asp?csv.x=yes&Datefrom=" + from +
    "&Dateto=" + to + "&SeriesCodes=" + BOE_SERIES.join(",") + "&CSVF=TN&UsingCodes=Y&VPD=Y&VFD=N";
}

function isoDate(s) {
  const m = String(s).trim().match(/^(\d{1,2})[ \-\/]([A-Za-z]{3})[A-Za-z]*[ \-\/](\d{4})$/);
  if (!m || !(m[2].toUpperCase() in MON)) return "";
  const d = new Date(Date.UTC(+m[3], MON[m[2].toUpperCase()], +m[1]));
  return d.toISOString().slice(0, 10);
}

// CSV from the Bank's database -> { IUDBEDR: [[iso date, value], ...oldest first], ... }
export function parseBoeCsv(text) {
  const lines = String(text || "").replace(/\r/g, "").split("\n").map((l) => l.trim()).filter(Boolean);
  const hi = lines.findIndex((l) => /^"?DATE"?\s*,/i.test(l));
  if (hi < 0) return null;
  const cols = lines[hi].split(",").map((c) => c.replace(/"/g, "").trim().toUpperCase());
  const out = {};
  for (const c of cols.slice(1)) out[c] = [];
  for (const l of lines.slice(hi + 1)) {
    const cells = l.split(",").map((c) => c.replace(/"/g, "").trim());
    const d = isoDate(cells[0]);
    if (!d) continue;
    for (let i = 1; i < cols.length; i++) {
      const v = parseFloat(cells[i]);
      if (cells[i] !== "" && isFinite(v)) out[cols[i]].push([d, v]);
    }
  }
  for (const c of Object.keys(out)) out[c].sort((a, b) => (a[0] < b[0] ? -1 : 1));
  return out;
}

// The figures the site shows.
export function summarise(series, today = new Date().toISOString().slice(0, 10)) {
  if (!series) return null;
  const br = series.IUDBEDR || [];
  if (!br.length) return null;
  const last = br[br.length - 1];
  // "since": the first day of the current run of the same rate.
  let since = last[0];
  for (let i = br.length - 1; i >= 0 && br[i][1] === last[1]; i--) since = br[i][0];
  const prev = (() => { for (let i = br.length - 1; i >= 0; i--) if (br[i][1] !== last[1]) return br[i][1]; return null; })();
  const latest = (code) => { const s = series[code] || []; const x = s[s.length - 1]; return x ? { rate: x[1], month: x[0].slice(0, 7) } : null; };
  const next = MPC_DATES.find((d) => d > today) || "";
  return {
    bank: { rate: last[1], since, prev, asOf: last[0], next },
    fix2: latest("IUMBV34"), fix3: latest("IUMBV37"), fix5: latest("IUMBV42"), fix2s: latest("IUM2WTL"), svr: latest("IUMTLMV"),
  };
}

const UA = { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "text/csv,text/plain,*/*" };

// The Bank's own database, asked directly. On 21 Dec 2026 it answered the Worker with an old copy or not at all.
async function liveRates() {
  try {
    const r = await fetchWithTimeout(boeUrl(), { headers: UA }, 10000);
    if (!r.ok) return null;
    return summarise(parseBoeCsv(await r.text()));
  } catch (e) { return null; }
}

// The copy GitHub Actions keeps in the repo (tools/rates/boe.py, a few times each weekday), fetched fresh each time.
export function copyUrl(env) {
  return (env.DATA_URL || "https://raw.githubusercontent.com/assuredestates/assured-news/main/site-data").replace(/\/+$/, "") + "/rates/boe.json";
}
async function copyRates(env) {
  try {
    const r = await fetchWithTimeout(copyUrl(env), { headers: { accept: "application/json" }, cf: { cacheTtl: 300 } }, 9000);
    if (!r.ok) return null;
    const j = await r.json();
    return j && j.series ? summarise(j.series) : null;
  } catch (e) { return null; }
}

// Newer Bank Rate figures win; on the same day, newer monthly mortgage figures win.
export function newest(a, b) {
  if (!a) return b || null;
  if (!b) return a;
  if (a.bank.asOf !== b.bank.asOf) return a.bank.asOf > b.bank.asOf ? a : b;
  const m = (x) => (x.fix5 && x.fix5.month) || "";
  return m(b) > m(a) ? b : a;
}

export async function getRates(env, ctx) {
  const rec = await kvGet(env, "rates");
  // Records stored before the 3-year, 95% and variable rates were added are refreshed straight away.
  if (isFresh(rec, 0.25) && rec.v && "svr" in rec.v) return rec.v;
  const refresh = async () => {
    const [live, copy] = await Promise.all([liveRates(), copyRates(env)]);
    let s = newest(live, copy);
    if (!s) return null;
    // Never swap newer figures for an older copy.
    if (rec && rec.v && rec.v.bank && "svr" in rec.v && newest(rec.v, s) === rec.v && rec.v.bank.asOf > s.bank.asOf) return rec.v;
    await kvPut(env, "rates", s, 60);
    return s;
  };
  // Serve the stored figures straight away and refresh behind the scenes, unless nothing usable is stored.
  if (rec && isFresh(rec, 45) && rec.v && !("svr" in rec.v)) return (await refresh()) || rec.v;
  if (rec && isFresh(rec, 45)) {
    if (ctx && ctx.waitUntil) ctx.waitUntil(refresh()); else await refresh();
    return rec.v;
  }
  return await refresh();
}
