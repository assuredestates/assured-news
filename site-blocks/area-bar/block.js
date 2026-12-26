// ---------- Area bar (26 Dec 2026) ----------
// Adds one script tag to every HTML page of the main site: /house-prices/area-bar.js, served by the report pages'
// Worker (assured-reports, reports-worker/src/track.js AREA_BAR_JS). That script shows the "Your area" bar
// (postcode district middle price + "What is my home worth?" -> /track-my-home) once a visitor has typed a postcode
// anywhere on the site. All the logic lives in the report Worker, so it can change without touching this one.
// Wiring: the block before this one ends with `export default ...`; change that to `const AB_INNER = ...` and paste
// this block after it (it holds the only export default). Off switch: AB_ON = false.
const AB_ON = true;
const AB_TAG = '<script src="/house-prices/area-bar.js" defer></script>';
async function abFetch(request, env, ctx, inner) {
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!AB_ON || request.method !== "GET" || !res || res.status !== 200) return res;
    if (!(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
    const path = new URL(request.url).pathname;
    if (/^\/(properties\/admin|auctions\/(admin|office|staff)|account)/.test(path)) return res;
    return new HTMLRewriter().on("body", { element(e) { e.append(AB_TAG, { html: true }); } }).transform(res);
  } catch (e) { return res; }
}
export default Object.assign({}, AB_INNER, { fetch(request, env, ctx) { return abFetch(request, env, ctx, AB_INNER); } });
// ---------- end of Area bar ----------
