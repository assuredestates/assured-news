// ---- Our fees shown including VAT: the rules (22 December 2026) ----
// Thanby chose "Prices including VAT" at 13:47 UTC on 22 Dec 2026: the advertising rules (CAP Code 3.18, ASA advice
// "Property fees and VAT") say fees quoted to home sellers and buyers must include VAT. So every estate agency fee of
// ours is shown with VAT already in and no "+ VAT" after it: 1.2% for homes, 2.4% (minimum £6,000) for commercial,
// £360 withdrawal fee, £60 ID check, and worked examples as the total. Thread "Remove VAT from all prices on the site".
// Left alone on purpose: every auction figure (the auction fees thread rewrites those in its own block, which runs
// before this one), calculator maths, solicitors' estimates, general VAT guidance, and other firms' auction fees.
// Each rule is [pattern, replacement]. Replacements only swap words or figures (never add quotes or tags), so they are
// safe inside script strings and the JSON page template of bundler pages too. Running the rules twice changes nothing.
const VI_P = "(?:&pound;|£)";
function viGbp(sign, n) { return sign + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ","); }
function viNum(s) { return Number(String(s).replace(/,/g, "")); }
const VI_RULES = [
  // FAQ "Is VAT included in the 1%?" (/faq, page and its structured data).
  [/Is VAT included in the 1%\?/g, "Is VAT included in the 1.2%?"],
  [/No\. VAT at 20% is added, so 1% \+ VAT comes to 1\.2% of the sale price in total\. Our (<a href=\\?"\/fees\\?">)?fee calculator(<(?:\\u002F|\/)a>)? shows both figures for any price\./g,
    "Yes. VAT at 20% is already included, so 1.2% of the sale price is the whole fee: £2,400 on a £200,000 sale, paid only when your home sells. Our $1fee calculator$2 shows the figure for any price."],
  // /fees: the big estate agency figure and the line under it.
  [/(font-size:48px;line-height:1\\?">)1%(<(?:\\u002F|\/)div><div><p style=\\?"font-weight:700;font-size:15px\\?">Open market, with our estate agency<(?:\\u002F|\/)p><p style=\\?"[^"\\<>]*\\?">of the sale price), plus VAT,/g,
    "$11.2%$2, including VAT,"],
  // /fees: the commercial property card (built by a script on the page).
  [new RegExp("(class=\\\\?\"ae-com-big\\\\?\">)2%(<(?:\\\\u002F|\\/)div><p class=\\\\?\"ae-com-t\\\\?\">of the sale price), plus VAT,( paid by the seller on completion\\.<br><strong>Minimum )(" + VI_P + ")5,000 \\+ VAT\\.", "g"),
    "$12.4%$2, including VAT,$3$46,000."],
  // /terms-of-business: "Fee: 1% of the sale price, plus VAT, paid on completion."
  [/(<b>Fee:<(?:\\u002F|\/)b> )1%( of the sale price), plus VAT,/g, "$11.2%$2, including VAT,"],
  // /sell: the "Sell on the open market" button, "1% + VAT, no minimum" in two sizes.
  [/(>)1% (<span style=\\?"[^"\\<>]*\\?">)\+ VAT, no minimum</g, "$11.2% $2no minimum<"],
  // Worked examples with their total already given: "£2,160 + VAT, £2,592 in total", "£1,500 + VAT (£1,800 in total)",
  // "£300 + VAT (£360)", "£50 + VAT (£60)": keep the total.
  [new RegExp("(" + VI_P + ")[\\d,]+ \\+ VAT[,:] " + VI_P + "([\\d,]+) in total", "g"), "$1$2"],
  [new RegExp("(" + VI_P + ")[\\d,]+ \\+ VAT \\(" + VI_P + "([\\d,]+)(?: in total)?\\)", "g"), "$1$2"],
  // Estate agency worked examples without a total: work it out (fee + 20%).
  [new RegExp("(sale that would be |estate agency fee would be |for the seller, so )(" + VI_P + ")([\\d,]+) \\+ VAT", "g"),
    (m, a, sign, n) => a + viGbp(sign, viNum(n) * 1.2)],
  // Withdrawal fee and buyer ID check.
  [new RegExp("(" + VI_P + ")300 \\+ VAT", "g"), "$1360"],
  [new RegExp("(" + VI_P + ")50 \\+ VAT(?! a month)", "g"), "$160"],
  // Commercial: 2% with a £5,000 minimum, both plus VAT, becomes 2.4% with a £6,000 minimum.
  [new RegExp("(?<![\\d.])2% \\+ VAT((?:(?!%)[^<]|<\\/?b>){0,70}?)([Mm]inimum(?: of)?) (" + VI_P + ")5,000 \\+ VAT", "g"),
    (m, mid, word, sign) => "2.4%" + mid + word + " " + sign + "6,000"],
  [/(?<![\d.])2% \+ VAT\b/g, "2.4%"],
  [new RegExp("(Commercial sales have a )(" + VI_P + ")5,000 \\+ VAT minimum", "g"), "$1$26,000 minimum"],
  // Other estate agents' fee ranges in our comparison tables, so both sides include VAT.
  [/(?<![\d.])1% to 1\.5% \+ VAT/g, "1.2% to 1.8% including VAT"],
  [/(?<![\d.])1%–1\.5% \+ VAT/g, "1.2%–1.8% including VAT"],
  [/(?<![\d.])2%–3% \+ VAT/g, "2.4%–3.6% including VAT"],
  [/(?<![\d.])2% to 3% \+ VAT/g, "2.4% to 3.6% including VAT"],
  // Our estate agency 1%. Not touched: the auction "1%" (a conditional auction, "from 1%", "or 1%" after an
  // auction rate, anything with the £1,500 auction minimum); the auction fees thread changes those.
  [new RegExp("(?<![\\d.])(?<![Ff]rom )(?<!% \\+ VAT(?: \\([^)<]{0,60}\\))?,? or )1% (?:\\+|plus) VAT(?! \\(conditional| for a conditional| at a conditional| conditional\\b| \\(minimum " + VI_P + "1,500| with a " + VI_P + "1,500| of the sale price, minimum " + VI_P + "1,500|, minimum " + VI_P + "1,500)", "g"),
    "1.2%"],
];
function viText(s) {
  if (!s || s.indexOf("VAT") === -1) return s;
  for (const [re, to] of VI_RULES) s = s.replace(re, to);
  return s;
}
