// Planning applications near a street or a postcode, from our data supplier's copy of councils' planning registers:
// the 10 nearest applications within a quarter of a mile in the last two years (1 credit a lookup). The supplier's
// terms let us show results to visitors and keep them at most 60 days, so a lookup is kept 55 days in KV and nothing
// goes in the public repository. Credits are shared with everything else, so lookups stop at a daily cap (PLAN_DAY,
// default 2), and street pages only ask when a visitor presses the button. KV keys start "papp:" (planning.js owns
// "plan:" for conservation areas and listed buildings).
import { kvGet, kvPut, isFresh, cleanPostcode } from "./util.js";
import { forStreet, spendDay, pdGet } from "./pdstreet.js";

export const PLAN_RESULTS = 10, PLAN_MI = 0.25, PLAN_DAYS = 730;
const KEEP = 55;

function clip(s, n) {
  s = String(s || "").replace(/\s+/g, " ").trim();
  return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s;
}
function day(s) { return /^\d{4}-\d{2}-\d{2}/.test(String(s || "")) ? String(s).slice(0, 10) : null; }
// "100 Trent Valley Road Lichfield Staffordshire WS13 6EU" -> "100 Trent Valley Road Lichfield"
function shortAddr(a) {
  return clip(String(a || "").replace(/\b[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}\b/g, "")
    .replace(/\b(Staffordshire|West Midlands|Warwickshire|Worcestershire|Shropshire|England|United Kingdom)\b/gi, "")
    .replace(/[\s,]+$/, "").replace(/\s{2,}/g, " "), 80);
}
const CATS = { "home improvement": "Home improvement", "small residential": "New homes, small scheme", "medium residential": "New homes, medium scheme",
  "large residential": "New homes, large scheme", "mixed": "Commercial or mixed use", "tree": "Tree work" };

// Outcome: a approved, r refused, w withdrawn, p waiting for a decision, o another outcome.
export function outcome(a) {
  const dec = (a && a.decision) || {}, txt = String(dec.text || "") + " " + String(a.status || "");
  if (/withdraw/i.test(txt)) return "w";
  if (dec.rating === "positive") return "a";
  if (dec.rating === "negative") return "r";
  if (!day(a.dates && a.dates.decided_at)) return "p";
  return "o";
}

export function parsePlanApps(j) {
  const list = j && j.status === "success" && j.data && Array.isArray(j.data.planning_applications) ? j.data.planning_applications : null;
  if (!list) return null;
  const items = list.slice(0, PLAN_RESULTS).map((a) => {
    const url = /^https:\/\/[^\s"'<>]+$/.test(String(a.url || "")) ? String(a.url) : null;
    const mi = Number(a.distance);
    return {
      ref: clip(a.reference, 30), prop: clip(a.proposal, 220), cat: CATS[String(a.category || "").toLowerCase()] || "",
      kind: clip(a.type, 50), o: outcome(a), dec: clip(a.decision && a.decision.text, 40), auth: clip(a.authority, 40),
      recv: day(a.dates && a.dates.received_at), decided: day(a.dates && a.dates.decided_at),
      mi: isFinite(mi) ? Math.round(mi * 100) / 100 : null, addr: shortAddr(a.address), url,
    };
  });
  const c = { a: 0, r: 0, w: 0, p: 0, o: 0 };
  items.forEach((x) => { c[x.o]++; });
  const homes = items.filter((x) => x.cat === "Home improvement").length;
  return Object.assign({ n: items.length, homes, mi: PLAN_MI }, c, { items });
}

const ask = (pc) => "planning-applications?postcode=" + encodeURIComponent(pc) + "&max_radius=" + PLAN_MI + "&max_age=" + PLAN_DAYS + "&results=" + PLAN_RESULTS;

export async function planForStreet(env, d, slug, name, postcodes, fetchImpl) {
  const v = await forStreet(env, "papp", "PLAN_DAY", "papp:" + d + ":" + slug, postcodes, ask, parsePlanApps, fetchImpl);
  return Object.assign({ name }, v);
}

export async function planForPostcode(env, pcRaw, fetchImpl) {
  const pc = cleanPostcode(pcRaw);
  if (!pc) return { none: true, why: "pc" };
  const key = "papp:pc:" + pc;
  const rec = await kvGet(env, key);
  if (isFresh(rec, KEEP)) return rec.v;
  if (!env.PROPERTYDATA_KEY) return { none: true };
  if (!(await spendDay(env, "papp", "PLAN_DAY", 2))) return { pending: true, pc };
  const j = await pdGet(env, ask(pc), fetchImpl);
  if (j && j.status === "error" && /X07/.test(String(j.code || ""))) { const out = { none: true, why: "unknown", pc }; await kvPut(env, key, out, KEEP); return out; }
  if (!j || j.status !== "success") return { pending: true, pc };
  const v = parsePlanApps(j);
  const out = v ? Object.assign({ pc, at: new Date().toISOString().slice(0, 10) }, v) : { none: true, pc };
  await kvPut(env, key, out, KEEP);
  return out;
}
