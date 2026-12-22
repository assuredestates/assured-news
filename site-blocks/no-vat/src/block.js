// ---------- No VAT on our fees (22 December 2026) ----------
// On 22 December 2026 the owner decided our fees carry no VAT ("dont put VAT on then": the company is not
// VAT-registered). Same fees, nothing added: 1% estate agency, 1.5% auction (minimum £2,000), 2% commercial
// (minimum £5,000), £300 withdrawal fee, £50 buyer ID check. Thread "Remove VAT from all prices on the site".
// This block sits just BEFORE Polish v2, so Polish v2 builds its shared /_po2/ script files (the calculators) from
// pages that already have no VAT, and the files get new names. A second, one-line wrapper at the very end of the
// script runs the same swap over pages that later blocks build. The swap is the same both times and running it
// twice changes nothing.
// What it changes: HTML pages (status 200 or 404) and /llms.txt, /llms-full.txt, as text. Rules and the words it
// leaves alone (other agents' fees, solicitors' estimates, VAT on a commercial property's price, general VAT
// guidance) are in site-blocks/no-vat/src/rules.js in the assured-news repository.
// OFF SWITCH: set NV_ON to false. Nothing else needs undoing.
const NV_ON = false;
__RULES__
const NV_TEXT_PATHS = ["/llms.txt", "/llms-full.txt"];
async function nvFetch(request, env, ctx, inner) {
  if (!NV_ON || request.method !== "GET") return inner.fetch(request, env, ctx);
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || (res.status !== 200 && res.status !== 404) || res.headers.get("content-encoding")) return res;
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("text/html")) {
      if (!ct.includes("text/plain")) return res;
      let p = ""; try { p = new URL(request.url).pathname; } catch (e) { return res; }
      if (NV_TEXT_PATHS.indexOf(p) === -1) return res;
    }
    let text = null;
    try {
      text = await res.text();
      const out = nvText(text);
      if (out === text) return new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return text !== null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : res; }
  } catch (e) { return res; }
}
const PO2_INNER = Object.assign({}, NV_INNER, { fetch(request, env, ctx) { return nvFetch(request, env, ctx, NV_INNER); } });
// ---------- end of No VAT on our fees ----------
