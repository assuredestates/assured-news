
// ---------- Tidy fix (TF_), 26 Dec 2026: wording on a few pages ----------
// Thread "Find and fix bugs across the site". Replaces "honestly" filler (Thanby's rule: no honest/honestly filler)
// and the consultancy page's structured-data area name, only on the listed pages. Off switch: TF_ON.
const TF_ON = true;
const TF_PATHS = new Set(["/consultancy", "/services", "/sectors", "/farms-and-land", "/virtual-staging", "/which-route"]);
const TF_SWAPS = [
  [" tell you honestly ", " tell you "],
  ["say honestly whether", "tell you whether"],
  ["an honest view of", "a clear view of"],
  ["Honest by design", "Clear by design"],
  ['"areaServed":"Staffordshire and the West Midlands"', '"areaServed":"Staffordshire and the Midlands"'],
];
export default Object.assign({}, TF_PREV, {
  async fetch(request, env, ctx) {
    const res = await TF_PREV.fetch(request, env, ctx);
    if (!TF_ON || request.method !== "GET") return res;
    let p;
    try { p = new URL(request.url).pathname.replace(/\/+$/, "") || "/"; } catch (e) { return res; }
    if (!TF_PATHS.has(p) || res.status !== 200) return res;
    if (!(res.headers.get("content-type") || "").includes("text/html")) return res;
    let h = await res.text();
    for (const [a, b] of TF_SWAPS) h = h.split(a).join(b);
    const hd = new Headers(res.headers);
    hd.delete("content-length");
    return new Response(h, { status: res.status, statusText: res.statusText, headers: hd });
  },
});
// ---------- end of Tidy fix ----------
