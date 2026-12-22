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
// ---- No VAT on our fees: the rules (22 December 2026) ----
// Thanby, 22 Dec 2026 10:32 UK: the company is not VAT-registered, "dont put VAT on then". Every price of ours is
// shown without "+ VAT" and without a "(£X including VAT)" total; calculators stop adding 20% to our fees.
// Left alone on purpose: other agents' and auction houses' fees, solicitors' estimates (they do charge VAT), VAT on a
// commercial property's price, and general guidance about VAT. Those phrases are masked before the rules run.
// Each rule is [pattern, replacement]. They only remove words or numbers (never add quotes), so they are safe inside
// the JSON page template of bundler pages too.
const NV_KEEP = [
  /estate agent's fee of 1% \+ VAT/g,                       // worked examples about "an estate agent" in general
  /auction with a fee of 1\.5% \+ VAT/g,
  /a buyer's fee of 1\.5% \+ VAT/g,
  /\b\d+(?:\.\d+)?% to \d+(?:\.\d+)?% \+ VAT/g,             // ranges: other agents ("1% to 1.5% + VAT")
  /\d+(?:\.\d+)?%[–-]\d+(?:\.\d+)?% \+ VAT/g,               // "0%–2.5% + VAT"
  /(?:&pound;|£)[\d,]+[–-](?:&pound;|£)[\d,]+ \+ VAT/g,      // "£1,000–£1,500 + VAT"
];
const NV_RULES = [
  // The note Thanby approved on 22 Dec 2026 (10:57 UK), on /fees after the opening paragraph. Typographic apostrophes,
  // so the words are safe inside any script string too. The lookahead stops it being added twice.
  [/no marketing fee on either route\.(?! We’re a new business)/g, "no marketing fee on either route. We’re a new business and not yet VAT-registered, so no VAT is added to our fees. We expect to register in future, and we’ll update our prices when we do. Fees agreed in your contract won’t change."],
  // Solihull fees guide, worked example on a £350,000 sale: our 1% with no VAT.
  [/Assured Estates: £4,200 including VAT, paid on completion\./g, "Assured Estates: £3,500, paid on completion, with no VAT added."],
  // Sentences that need new wording, not just "+ VAT" taken out.
  [/No\. VAT at 20% is added, so 1% \+ VAT comes to 1\.2% of the sale price in total\. Our (<a href="\/fees">)?fee calculator(<\/a>)? shows both figures for any price\./g,
    "No VAT is added. We’re a new business and not yet VAT-registered, so 1% is the whole fee: £2,000 on a £200,000 sale, paid only when your home sells. We expect to register in future, and we’ll update our prices when we do. Fees agreed in your contract won’t change. Our $1fee calculator$2 shows the figure for any price."],
  [/with our 1\.5% fee \(£3,492 including VAT\) leaves you around £25,000 better off/g, "with our 1.5% fee (£2,910) leaves you around £26,000 better off"],
  // A price with its VAT-inclusive total: "£300 + VAT (£360)", "£2,325 + VAT (£2,790 in total)".
  [/((?:&pound;|£)[\d,]+) \+ VAT \((?:&pound;|£)[\d,]+(?: in total)?\)/g, "$1"],
  [/((?:&pound;|£)[\d,]+) \+ VAT[,:] (?:&pound;|£)[\d,]+ in total(?=[,.;])/g, "$1"],
  // Minimums: "minimum £2,000 + VAT", "min £2,000 + VAT", "with a £2,000 + VAT minimum".
  [/((?:[Mm]inimum|min|[Mm]inimum of) (?:&pound;|£)[\d,]+) \+ VAT/g, "$1"],
  [/((?:&pound;|£)[\d,]+) \+ VAT minimum/g, "$1 minimum"],
  // Any other amount of ours: "£50 + VAT", "£300 + VAT", "that would be £2,200 + VAT".
  [/((?:&pound;|£)[\d,]+) \+ VAT\b/g, "$1"],
  // Percentages of ours: 1% (estate agency), 1.5% (auction), 2% (commercial).
  [/(\b(?:1|1\.5|2)%) \+ VAT\b/g, "$1"],
  [/(\b(?:1|1\.5)%) plus VAT\b/g, "$1"],
  [/(\b1\.5% of the (?:sale|purchase) price),? (?:\+|plus) VAT\b/g, "$1"],
  [/(of the (?:sale|purchase) price), plus VAT(?=[,.])/g, "$1"],
  // The big figures on /fees and /sell: "1%<span ...>+ VAT</span>" and "1.5% <span>+ VAT, min £2,000 + VAT</span>".
  [/<span style=(\\?)"([^"<>\\]*)\1">\+ VAT(?:, no minimum)?<(\\u002F|\/)span>/g, ""],
  [/(<span style=(\\?)"[^"<>\\]*\2">)\+ VAT, (no minimum|min (?:&pound;|£)[\d,]+)/g, "$1$3"],
  // Labels in tables and calculators.
  [/Our fee incl\. VAT/g, "Our fee"],
  [/Buyer's fee incl\. VAT/g, "Buyer's fee"],
  [/Our buyer fee incl\. VAT/g, "Our buyer fee"],
  // The fee boxes on /fees and /sell: drop the "VAT at 20%" line (the total line then equals the fee).
  [/<div style=(\\?)"display:flex;justify-content:space-between\1"><span style=\1"color:#56606A\1">VAT at 20%<(\\u002F|\/)span><b style=\1"[^"\\<>]*\1">[^<]*<\2b><\2div>(?:\n|\\n)?\s*/g, ""],
  [/% \+ VAT(?=", minus\(fee[MA]\))/g, "%"],
  [/(id="gc-fu" value="[\d.]+"><span class="gc-u">%) \+ VAT/g, "$1"],
  [/(gcNum\("fu", "Buyer's fee", [^,]+, "%) \+ VAT/g, "$1"],
  // Calculator sums: stop adding 20% to our fees.
  [/\{ag:0\.01,au:0\.015,min:2000,vat:0\.2\}/g, "{ag:0.01,au:0.015,min:2000,vat:0}"],
  [/\b(vat|bVat) = (fee|bFee) \* 0\.2\b/g, "$1 = 0"],
  [/(auctionMin: 2000, vat: )0\.2\b/g, "$10"],
  [/ \(the £2,000 \+ VAT minimum\)/g, " (the £2,000 minimum)"],
  [/\["VAT on the fee", minus\(vat\), 0, K2\], /g, ""],
  [/\["VAT on our fee", "-" \+ gbp\(vat\)\], ?/g, ""],
  [/Math\.max\(p \* rate \/ 100, C\.auctionMin\) \* 1\.2/g, "Math.max(p * rate / 100, C.auctionMin)"],
  [/feeM = pm \* fa \/ 100 \* 1\.2,/g, "feeM = pm * fa / 100,"],
  [/var FEE = 0\.01, VAT = 0\.2,/g, "var FEE = 0.01, VAT = 0,"],
];
// The /fees table "Price | Auction fee | With VAT | Open-market fee | With VAT": drop both "With VAT" columns.
function nvCols(s) {
  let at = 0, out = "";
  for (;;) {
    const h = s.indexOf(">With VAT<", at);
    if (h === -1) break;
    const a = s.lastIndexOf("<sc-raw-table", h), e0 = s.indexOf("sc-raw-table>", h);
    if (a === -1 || e0 === -1 || a < at) break;
    const e = e0 + 13;
    const t = s.slice(a, e).replace(/(<sc-raw-tr\b[^>]*>)([\s\S]*?)(<(?:\\u002F|\/)sc-raw-tr>)/g, (m, o, body, c) => {
      const cells = body.match(/<sc-raw-t([hd])\b[^>]*>[\s\S]*?<(?:\\u002F|\/)sc-raw-t\1>/g);
      if (!cells || cells.length !== 5) return m;
      return o + [cells[0], cells[1], cells[3]].join("") + c;
    });
    out += s.slice(at, a) + t; at = e;
  }
  return at ? out + s.slice(at) : s;
}
function nvText(s) {
  if (!s || s.indexOf("VAT") === -1) return s;
  const kept = [];
  for (const re of NV_KEEP) s = s.replace(re, (m) => { kept.push(m); return "\u0000NVK" + (kept.length - 1) + "\u0000"; });
  s = nvCols(s);
  for (const [re, to] of NV_RULES) s = s.replace(re, to);
  if (kept.length) s = s.replace(/\u0000NVK(\d+)\u0000/g, (m, i) => kept[+i]);
  return s;
}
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
