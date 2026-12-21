// Bank of England base rate (Bank Rate) and typical fixed mortgage rates, straight from the Bank of England's own
// statistics database. No key is needed. Series used:
//   IUDBEDR  Official Bank Rate (daily)
//   IUMBV34  2-year fixed rate mortgage, 75% loan to value (monthly, "quoted rates")
//   IUMBV42  5-year fixed rate mortgage, 75% loan to value (monthly, "quoted rates")
// The figures are kept in KV and refreshed at most every 6 hours; if the Bank's site cannot be reached, the last
// good figures are used for up to 45 days, after which nothing is shown rather than an old rate.
import { fetchWithTimeout, kvGet, kvPut, isFresh } from "./util.js";

export const BOE_SERIES = ["IUDBEDR", "IUMBV34", "IUMBV42"];

// Monetary Policy Committee announcement dates (Bank of England, published December 2025 for 2027).
export const MPC_DATES = [
  "2026-02-05", "2026-03-19", "2026-04-30", "2026-06-18", "2026-07-30", "2026-09-17", "2026-11-05", "2026-12-17",
  "2027-02-04", "2027-03-18", "2027-04-29", "2027-06-17", "2027-07-29", "2027-09-16", "2027-11-04", "2027-12-16",
];

const MON = { JAN: 0, FEB: 1, MAR: 2, APR: 3, MAY: 4, JUN: 5, JUL: 6, AUG: 7, SEP: 8, OCT: 9, NOV: 10, DEC: 11 };

export function boeUrl(now = new Date()) {
  const from = "01/Jan/" + (now.getUTCFullYear() - 3);
  return "https://www.bankofengland.co.uk/boeapps/database/_iadb-fromshowcolumns.asp?csv.x=yes&Datefrom=" + from +
    "&Dateto=now&SeriesCodes=" + BOE_SERIES.join(",") + "&CSVF=TN&UsingCodes=Y&VPD=Y&VFD=N";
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
  return { bank: { rate: last[1], since, prev, asOf: last[0], next }, fix2: latest("IUMBV34"), fix5: latest("IUMBV42") };
}

export async function getRates(env, ctx, fetchImpl = fetch) {
  const rec = await kvGet(env, "rates");
  if (isFresh(rec, 0.25)) return rec.v;
  const refresh = async () => {
    try {
      const r = await fetchWithTimeout(boeUrl(), {
        headers: { "user-agent": "Mozilla/5.0 (compatible; AssuredEstatesSite/1.0; +https://assuredestates.co.uk)", accept: "text/csv,text/plain,*/*" },
      }, 10000);
      if (!r.ok) return null;
      const s = summarise(parseBoeCsv(await r.text()));
      if (!s) return null;
      await kvPut(env, "rates", s, 60);
      return s;
    } catch (e) { return null; }
  };
  // Serve the stored figures straight away and refresh behind the scenes, unless nothing usable is stored.
  if (rec && isFresh(rec, 45)) {
    if (ctx && ctx.waitUntil) ctx.waitUntil(refresh()); else await refresh();
    return rec.v;
  }
  return await refresh();
}
