// Address finder for the website's forms, from Ideal Postcodes (Royal Mail address data). The API key is the
// Worker secret IDEAL_KEY and never reaches the browser: the page asks us, we ask Ideal Postcodes.
// Suggestions while typing are free; turning a picked suggestion into the full address costs one lookup, so that
// step has a small daily allowance per visitor.
import { fetchWithTimeout } from "./util.js";

export const IDEAL_API = "https://api.ideal-postcodes.co.uk/v1";

function idealGet(env, path, fetchImpl) {
  return (fetchImpl || fetchWithTimeout)(IDEAL_API + path, {
    headers: { authorization: "Bearer " + env.IDEAL_KEY, accept: "application/json" },
  }, 6000);
}

// q: what the visitor has typed; pc: a postcode already in the form (narrows the list to that postcode).
export async function suggest(env, q, pc, fetchImpl) {
  if (!env.IDEAL_KEY) return { hits: [] };
  const query = String(q || "").replace(/\s+/g, " ").trim().slice(0, 80);
  const pcode = String(pc || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (query.length < 2 && pcode.length < 5) return { hits: [] };
  const p = new URLSearchParams({ query: query || pcode, limit: "8", context: "GBR" });
  if (pcode.length >= 5 && /^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(pcode)) p.set("postcode", pcode);
  try {
    const r = await idealGet(env, "/autocomplete/addresses?" + p.toString(), fetchImpl);
    if (!r.ok) return { hits: [], status: r.status };
    const j = await r.json();
    const hits = ((j && j.result && j.result.hits) || []).slice(0, 8).map((h) => ({ id: String(h.id || ""), s: String(h.suggestion || "") })).filter((h) => h.id && h.s);
    return { hits };
  } catch (e) { return { hits: [] }; }
}

// Every address at one full postcode (up to 100), for the "pick your address" lists on the valuation forms.
// Ideal Postcodes answers a full-postcode query with every address there; suggestions are free, and we only use
// the suggestion text (no paid lookup). Sorted by house number, then name.
export function sortKey(s) {
  const first = String(s || "").split(",")[0];
  const m = /(\d+)/.exec(first);
  return [m ? parseInt(m[1], 10) : 1e9, first.toLowerCase(), String(s || "").toLowerCase()];
}
export async function listPostcode(env, pc, fetchImpl) {
  if (!env.IDEAL_KEY) return { hits: [] };
  const pcode = String(pc || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (!/^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(pcode)) return { hits: [], bad: true };
  const p = new URLSearchParams({ query: pcode, postcode: pcode, limit: "100", context: "GBR" });
  try {
    const r = await idealGet(env, "/autocomplete/addresses?" + p.toString(), fetchImpl);
    if (!r.ok) return { hits: [], status: r.status };
    const j = await r.json();
    const seen = new Set();
    const hits = ((j && j.result && j.result.hits) || []).map((h) => ({ id: String(h.id || ""), s: String(h.suggestion || "") }))
      .filter((h) => h.id && h.s && !seen.has(h.s) && seen.add(h.s)).slice(0, 100);
    hits.sort((a, b) => { const x = sortKey(a.s), y = sortKey(b.s); return x[0] - y[0] || (x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : 0) || (x[2] < y[2] ? -1 : x[2] > y[2] ? 1 : 0); });
    return { hits };
  } catch (e) { return { hits: [] }; }
}

export async function resolve(env, id, fetchImpl) {
  if (!env.IDEAL_KEY) return null;
  const sid = String(id || "");
  if (!/^[A-Za-z0-9_\-]{3,60}$/.test(sid)) return null;
  try {
    const r = await idealGet(env, "/autocomplete/addresses/" + encodeURIComponent(sid) + "/gbr?tags=website", fetchImpl);
    if (!r.ok) return null;
    const j = await r.json();
    const a = j && j.result;
    if (!a || !a.postcode) return null;
    return {
      line1: a.line_1 || "", line2: a.line_2 || "", line3: a.line_3 || "",
      town: a.post_town || "", postcode: a.postcode || "", uprn: a.uprn ? String(a.uprn) : "",
    };
  } catch (e) { return null; }
}
