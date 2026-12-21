// ---------- Data hook (21 December 2026) ----------
// Adds one script tag to the end of every HTML page: /ae-data/site.js, served by the separate Worker "assured-data"
// (code in data-worker/ of the assured-news repository). That script adds the Bank of England base rate beside the
// mortgage calculator, the address finder on forms, energy ratings (instant valuation and street pages) and Ofcom
// broadband figures (town, neighbourhood and postcode pages). Which of those the public sees is switched in that
// Worker (its AD_ON variable), so after this hook is in place, none of them needs another change to this Worker.
// It wraps the finished Worker, so every page gets the tag whichever block made it. Pages are streamed, not read
// into memory. Anything that is not a GET of an HTML page passes straight through.
// OFF SWITCH: set DH_ON to false. Undo: delete this block and put the export default line back.
const DH_ON = true;
const DH_TAG = '<script src="/ae-data/site.js" defer></script>';
async function dhFetch(request, env, ctx, inner) {
  const res = await inner.fetch(request, env, ctx);
  if (!DH_ON || request.method !== "GET") return res;
  try {
    const ct = res.headers.get("content-type") || "";
    if (!res || res.status !== 200 || !ct.includes("text/html") || res.headers.get("content-encoding")) return res;
    let done = false;
    return new HTMLRewriter().on("body", { element(e) { if (!done) { done = true; e.append(DH_TAG, { html: true }); } } }).transform(res);
  } catch (e) { return res; }
}
export default Object.assign({}, DH_INNER, { fetch(request, env, ctx) { return dhFetch(request, env, ctx, DH_INNER); } });
// ---------- end of Data hook ----------
