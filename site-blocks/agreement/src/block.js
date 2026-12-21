// ---------- Agreement wording (21 December 2026) ----------
// The owner changed the seller agreement on 21 December 2026: a 12-week sole agency agreement with a two-week
// notice period, a withdrawal fee during the 12 weeks, "we use" the property portals (not "included in the fee"),
// and viewings accompanied by us or shown by the seller. This block swaps the old sentences for the new ones on the
// pages that carry them. It wraps the finished Worker (How we market and everything inside it), so it sees each
// page last, after the other blocks have added their links. Nothing inside the older blocks is edited.
// Each swap is an exact sentence. If a sentence is not on the page (someone reworded it), nothing happens there.
// The full list with "before" and "after" for each page is in site-blocks/agreement/src/rules.mjs in the
// assured-news repository; the tests check every sentence is found the expected number of times.
// OFF SWITCH: set AG_ON to false. Nothing else needs undoing.
const AG_ON = true;
const AG_RULES = __RULES__;
const agBytes = (s) => new TextEncoder().encode(s);
let AG_PAGES = null;
// path -> [[before bytes, after bytes], ...], built once per Worker instance.
function agPages() {
  if (AG_PAGES) return AG_PAGES;
  const m = {};
  for (const r of AG_RULES) {
    const pair = [agBytes(r[1]), agBytes(r[2])];
    for (const p of r[0]) (m[p] = m[p] || []).push(pair);
  }
  AG_PAGES = m;
  return m;
}
// First place pat starts in b at or after from, or -1.
function agFind(b, pat, from) {
  const n = pat.length, c = pat[0], end = b.length - n;
  let i = b.indexOf(c, from);
  while (i !== -1 && i <= end) {
    let k = 1;
    while (k !== n && b[i + k] === pat[k]) k++;
    if (k === n) return i;
    i = b.indexOf(c, i + 1);
  }
  return -1;
}
// The page with every swap made, or null when none of its sentences is on it.
function agPage(b, pairs) {
  const edits = [];
  for (const [from, to] of pairs) {
    let i = agFind(b, from, 0);
    while (i !== -1) { edits.push([i, from.length, to]); i = agFind(b, from, i + from.length); }
  }
  if (!edits.length) return null;
  edits.sort((x, y) => x[0] - y[0]);
  for (let k = 1; k < edits.length; k++) if (edits[k][0] < edits[k - 1][0] + edits[k - 1][1]) return null;
  let size = b.length;
  for (const e of edits) size += e[2].length - e[1];
  const out = new Uint8Array(size);
  let at = 0, to = 0;
  for (const e of edits) {
    out.set(b.subarray(at, e[0]), to); to += e[0] - at;
    out.set(e[2], to); to += e[2].length; at = e[0] + e[1];
  }
  out.set(b.subarray(at), to);
  return out;
}
async function agFetch(request, env, ctx, inner) {
  if (!AG_ON || request.method !== "GET") return inner.fetch(request, env, ctx);
  let p = "/";
  try { p = new URL(request.url).pathname; if (p.length > 1) p = p.replace(/\/+$/, ""); } catch (e) { return inner.fetch(request, env, ctx); }
  const pairs = agPages()[p];
  if (!pairs) return inner.fetch(request, env, ctx);
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
    let buf = null;
    try {
      buf = new Uint8Array(await res.arrayBuffer());
      const out = agPage(buf, pairs);
      if (!out) return new Response(buf, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return buf ? new Response(buf, { status: res.status, statusText: res.statusText, headers: res.headers }) : inner.fetch(request, env, ctx); }
  } catch (e) { return res; }
}
export default Object.assign({}, AG_INNER, { fetch(request, env, ctx) { return agFetch(request, env, ctx, AG_INNER); } });
// ---------- end of Agreement wording ----------
