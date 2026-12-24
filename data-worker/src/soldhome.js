// What one home has sold for since 1995, from HM Land Registry Price Paid Data (Open Government Licence).
// Two copies of the data on GitHub, read through dataJson (cached a day):
//   site-data/sold-history/<district>.json  1995 to the end of the year before sold/ starts (tools/sold-prices/history.py)
//   site-data/sold/<district>.json          the last two years and this year, refreshed monthly (tools/sold-prices/build.py)
// Nothing is stored about the visitor; the address they type is only matched against the files.
import { dataJson } from "./sitedata.js";
import { normA } from "./lettings.js";

export const TYPE_WORD = { D: "detached house", S: "semi-detached house", T: "terraced house", F: "flat", O: "other" };
const SKIP = /^(FLAT|APARTMENT|UNIT|THE|ROAD|STREET|LANE|AVENUE|CLOSE|DRIVE|WAY|HOUSE|COURT|PLACE|GROVE|CRESCENT|BIRMINGHAM|LICHFIELD|COVENTRY|STOKE|ON|TRENT|UPON|UNDER|WEST|MIDLANDS|STAFFORDSHIRE|WARWICKSHIRE|WORCESTERSHIRE|SHROPSHIRE|ENGLAND|UK)$/;

export function splitPostcode(pcIn) {
  const p = String(pcIn || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const m = /^([A-Z]{1,2}\d[A-Z\d]?)(\d[A-Z]{2})$/.exec(p);
  return m ? { d: m[1], s: m[2], pc: m[1] + " " + m[2] } : null;
}

// The sales recorded at one postcode, from both files, as { street, paon, saon, ym, price, code }.
export function salesAt(hist, recent, s) {
  const out = [];
  const streets = (hist && hist.p && hist.p[s]) || {};
  for (const [street, list] of Object.entries(streets)) for (const x of list) out.push({ street, paon: x[3], saon: x[4], ym: x[0], price: x[1], code: x[2] });
  for (const r of (recent && recent.s) || []) {
    if (r[2] !== s) continue;
    out.push({ street: r[8], paon: r[6], saon: r[7], ym: Math.floor(r[0] / 100), price: r[1], code: (r[3] || "O") + (r[4] || "U") + (r[5] ? "N" : "") });
  }
  return out;
}

// Does a sale's address match what was typed? Every number typed must be in the sale's flat, house number or name,
// and a typed flat number must be the sale's flat. With no number typed, the house name must appear in what was typed.
export function matches(sale, typed) {
  const t = normA(typed);
  const nums = t.match(/\b\d+[A-Z]?\b/g) || [];
  const home = normA(sale.saon + " " + sale.paon);
  if (nums.length) {
    for (const n of nums) if (!home.includes(" " + n + " ")) return false;
    // "10 High Street" should not match "Flat 3, 10 High Street", but "Flat 3, 10 High Street" matches it.
    if (sale.saon && /\d/.test(sale.saon) && nums.length < (home.match(/\b\d+[A-Z]?\b/g) || []).length) return false;
    const w = t.replace(/\b\d+[A-Z]?\b/g, " ").split(" ").filter((x) => x.length > 2 && !SKIP.test(x));
    if (!w.length) return true;
    const st = normA(sale.street + " " + sale.paon + " " + sale.saon);
    return w.some((x) => st.includes(" " + x + " "));
  }
  const name = normA(sale.paon).trim();
  return name.length > 3 && !/\d/.test(name) && t.includes(" " + name + " ");
}

const title = (s) => String(s || "").toLowerCase().replace(/\b([a-z])/g, (m) => m.toUpperCase());
export function homeLabel(sale) {
  const num = /^\d+[A-Z]?(-\d+[A-Z]?)?$/i.test(sale.paon || "");
  const main = sale.street ? (num ? title(sale.paon) + " " + title(sale.street) : [title(sale.paon), title(sale.street)].filter(Boolean).join(", ")) : title(sale.paon);
  return (sale.saon ? title(sale.saon) + ", " : "") + main;
}

export function pickHome(sales, typed) {
  const hit = sales.filter((x) => matches(x, typed));
  if (!hit.length) return { none: true, why: "nomatch", atPostcode: sales.length };
  const homes = new Map();
  for (const x of hit) { const k = normA(x.saon + " " + x.paon + " " + x.street); if (!homes.has(k)) homes.set(k, []); homes.get(k).push(x); }
  if (homes.size > 1) return { none: true, why: "several", homes: homes.size };
  const list = [...homes.values()][0].sort((a, b) => b.ym - a.ym);
  return {
    home: homeLabel(list[0]),
    sales: list.slice(0, 12).map((x) => ({ ym: x.ym, price: x.price, type: x.code[0], tenure: x.code[1], newBuild: x.code[2] === "N" })),
  };
}

export async function soldForHome(env, pcIn, typed, fetchImpl) {
  const p = splitPostcode(pcIn);
  const a = String(typed || "").slice(0, 120).replace(/\b[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}\b/gi, " ");
  if (!p || !a.trim()) return { none: true, why: "input" };
  const [hist, recent] = await Promise.all([dataJson(env, "sold-history/" + p.d + ".json", fetchImpl), dataJson(env, "sold/" + p.d + ".json", fetchImpl)]);
  if (!hist && !recent) return { none: true, why: "area", pc: p.pc };
  const v = pickHome(salesAt(hist, recent, p.s), a);
  return Object.assign({ pc: p.pc, from: (hist && hist.y && hist.y[0]) || 1995, to: (recent && recent.u) || null }, v);
}
