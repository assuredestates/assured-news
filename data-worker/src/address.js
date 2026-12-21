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
