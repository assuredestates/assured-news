// ---------- Our fees shown including VAT (22 December 2026) ----------
// Thanby chose "Prices including VAT" on 22 Dec 2026 (13:47 UTC): the advertising rules say fees quoted to home
// sellers and buyers must include VAT. This last pass shows every estate agency fee of ours with VAT already in:
// 1.2% for homes, 2.4% (minimum £6,000) for commercial, £360 withdrawal fee, £60 ID check, worked examples as totals.
// It is the LAST block in the script, so it runs after every other block (the auction fees block included) and only
// changes what they leave. Auction figures and calculator maths are the auction fees block's job.
// What it changes: HTML pages (status 200 or 404) and /llms.txt, /llms-full.txt, as text. Rules: site-blocks/
// vat-included/src/rules.js in the assured-news repository. Thread "Remove VAT from all prices on the site".
// OFF SWITCH: set VI_ON to false. Nothing else needs undoing.
const VI_ON = true;
__RULES__
const VI_TEXT_PATHS = ["/llms.txt", "/llms-full.txt"];
async function viFetch(request, env, ctx, inner) {
  if (!VI_ON || request.method !== "GET") return inner.fetch(request, env, ctx);
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || (res.status !== 200 && res.status !== 404) || res.headers.get("content-encoding")) return res;
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("text/html")) {
      if (!ct.includes("text/plain")) return res;
      let p = ""; try { p = new URL(request.url).pathname; } catch (e) { return res; }
      if (VI_TEXT_PATHS.indexOf(p) === -1) return res;
    }
    let text = null;
    try {
      text = await res.text();
      const out = viText(text);
      if (out === text) return new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return text !== null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : res; }
  } catch (e) { return res; }
}
export default Object.assign({}, VI_INNER, { fetch(request, env, ctx) { return viFetch(request, env, ctx, VI_INNER); } });
// ---------- end of Our fees shown including VAT ----------
