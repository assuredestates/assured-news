// Experience 50 swap (Thanby 26 Dec 2026 00:58 UTC: "say 50 years plus experience").
// Run on the LIVE Worker text in the Cloudflare dash tab: const r = ae50(liveText); r.out is the built text.
// Prints only counts. Every match must sit next to "experience" / "between us", otherwise r.ok is false and
// nothing should be deployed (look at the counts first).
function ae50(src) {
  const LT = "(?:<|\\\\u003c|\\\\x3c|&lt;)";               // < in HTML, JSON-escaped or entity form
  const rules = [
    // "over 30 years" / "Over 30 years" (all sentence forms: "between us we have over 30 years of experience",
    // "three landlords with over 30 years of experience between us", lettings "<b>Over 30 years</b> of experience")
    [/\b([Oo])ver 30 years\b/g, "$1ver 50 years"],
    // stat tiles: <b>30+</b><span>years ...   (about page, homepage facts row)
    [new RegExp("(" + LT + "b>)30\\+(" + LT + "\\\\?/b>\\s*" + LT + "span>\\s*years)", "g"), "$150+$2"],
  ];
  const counts = [], bad = [];
  let out = src;
  for (const [re, rep] of rules) {
    let n = 0, b = 0;
    out = out.replace(re, (m, ...a) => {
      const i = a[a.length - 2], ctx = a[a.length - 1].slice(i, i + m.length + 220);
      n++; if (!/experience|between us|between them/i.test(ctx)) b++;
      return m.replace(re, rep);
    });
    re.lastIndex = 0; counts.push(n); bad.push(b);
  }
  const left = (out.match(/\b[Oo]ver 30 years\b/g) || []).length;
  return { out, counts, bad, left, ok: bad.every((x) => x === 0) && left === 0, delta: out.length - src.length };
}
if (typeof module !== "undefined") module.exports = { ae50 };
