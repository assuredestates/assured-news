// ---------- Valuation in 72 hours (21 December 2026) ----------
// On 21 December 2026 the owner changed the written valuation promise from "within one working day" to
// "within 72 hours" (thread "Change valuation promise to 72 hours"). This block wraps the finished Worker, so it
// sees each page last, and swaps the old wording for the new in the page as served (bytes, never decoded).
// Only valuation and appraisal wording changes. Reply times ("We answer within one working day", "We will call
// you within one working day"), viewing feedback and complaint times stay as they are.
// The rules are in site-blocks/valuation72/src/rules.json in the assured-news repository. A rule whose old
// wording is not on a page does nothing there. Nothing inside the older blocks is edited.
// OFF SWITCH: set VP_ON to false. Nothing else needs undoing.
const VP_ON = true;
const VP_RULES = [["valuation within one working day","valuation within 72 hours"],["valuation in one working day","valuation within 72 hours"],["guide price within one working day","guide price within 72 hours"],["appraisal within one working day","appraisal within 72 hours"],["for auction and for the open market within one working day","for auction and for the open market within 72 hours"],["a figure for both routes within one working day","a figure for both routes within 72 hours"],["written figure within one working day","written figure within 72 hours"],["which we send within one working day","which we send within 72 hours"],["comes from one of us within one working day","comes from one of us within 72 hours"],["is free and arrives within one working day","is free and arrives within 72 hours"],["<em>Within one working day</em><b>Written valuation</b>","<em>Within 72 hours</em><b>Written valuation</b>"],["We send it within one working day of your request","We send it within 72 hours of your request"],["You get our figures in writing within one working day","You get our figures in writing within 72 hours"],["<b>1 working day</b><span>to a written valuation","<b>72 hours</b><span>to a written valuation"],["<b>1 working day</b><span>to a free written valuation","<b>72 hours</b><span>to a free written valuation"],["<b>1 working day</b><span>How soon you get your free appraisal","<b>72 hours</b><span>How soon you get your free appraisal"],["<b>1 working day</b><span>How soon we come back to you with a free written appraisal","<b>72 hours</b><span>How soon we come back to you with a free written appraisal"],["worth, in writing, within one working day","worth, in writing, within 72 hours"],["come back to you within one working day with a written appraisal","come back to you within 72 hours with a written appraisal"],["Within one working day we come back with a written appraisal","Within 72 hours we come back with a written appraisal"],["follows within one working day of the visit","follows within 72 hours of the visit"],["the costs and the timetable, within one working day","the costs and the timetable, within 72 hours"],["a timetable to auction within one working day","a timetable to auction within 72 hours"],[">1 day</div><div style=\"font-size:14px;color:#56606A;margin-top:4px\">One working day to a written valuation",">72 hours</div><div style=\"font-size:14px;color:#56606A;margin-top:4px\">72 hours to a written valuation"],[">1 day<\\u002Fdiv><div style=\\\"font-size:14px;color:#56606A;margin-top:4px\\\">One working day to a written valuation",">72 hours<\\u002Fdiv><div style=\\\"font-size:14px;color:#56606A;margin-top:4px\\\">72 hours to a written valuation"],["Within one working day of your enquiry you get a written valuation","Within 72 hours of your enquiry you get a written valuation"],["come back to you within one working day with a guide price","come back to you within 72 hours with a guide price"],["Within one working day of our visit you get our valuation in writing","Within 72 hours of our visit you get our valuation in writing"],["Give us the address and within one working day you","Give us the address and within 72 hours you"],["We value your home within one working day","We value your home within 72 hours"],["We will work your valuation out by hand and call you within one working day","We will work your valuation out by hand and call you within 72 hours"],["a recommended route and a timetable within one working day","a recommended route and a timetable within 72 hours"],["for the open market, in writing within one working day","for the open market, in writing within 72 hours"],["with the sold prices we've used, within one working day","with the sold prices we've used, within 72 hours"],["with the sold prices we&#39;ve used, within one working day","with the sold prices we&#39;ve used, within 72 hours"],["with the sold prices we’ve used, within one working day","with the sold prices we’ve used, within 72 hours"],["with the sold prices we&rsquo;ve used, within one working day","with the sold prices we&rsquo;ve used, within 72 hours"],["valuation for both routes within one working day","valuation for both routes within 72 hours"],["A written guide price and reserve within one working day","A written guide price and reserve within 72 hours"],["One working day to a written valuation","72 hours to a written valuation"],["A realistic price in writing within one working day","A realistic price in writing within 72 hours"]];
const VP_ANCHOR = new TextEncoder().encode("orking day");
let VP_PREP = null;
// Each rule as [before bytes, after bytes, where the anchor sits in before], built once per Worker instance.
function vpPrep() {
  if (VP_PREP) return VP_PREP;
  const enc = new TextEncoder();
  VP_PREP = VP_RULES.map((r) => {
    const b = enc.encode(r[0]);
    return [b, enc.encode(r[1]), vpFind(b, VP_ANCHOR, 0)];
  }).filter((r) => r[2] >= 0);
  return VP_PREP;
}
// First place pat starts in b at or after from, or -1.
function vpFind(b, pat, from) {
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
function vpAt(b, pat, i) {
  if (i < 0 || i + pat.length > b.length) return false;
  for (let k = 0; k < pat.length; k++) if (b[i + k] !== pat[k]) return false;
  return true;
}
// The page with every swap made, or null when there is nothing to swap.
function vpPage(b) {
  const rules = vpPrep(), edits = [];
  let a = vpFind(b, VP_ANCHOR, 0);
  while (a !== -1) {
    for (const r of rules) {
      const s = a - r[2];
      if (vpAt(b, r[0], s)) edits.push([s, r[0].length, r[1]]);
    }
    a = vpFind(b, VP_ANCHOR, a + VP_ANCHOR.length);
  }
  if (!edits.length) return null;
  // Earliest first, longest first at the same place; anything overlapping an earlier swap is skipped.
  edits.sort((x, y) => x[0] - y[0] || y[1] - x[1]);
  const keep = [];
  let end = -1;
  for (const e of edits) if (e[0] >= end) { keep.push(e); end = e[0] + e[1]; }
  let size = b.length;
  for (const e of keep) size += e[2].length - e[1];
  const out = new Uint8Array(size);
  let at = 0, to = 0;
  for (const e of keep) {
    out.set(b.subarray(at, e[0]), to); to += e[0] - at;
    out.set(e[2], to); to += e[2].length; at = e[0] + e[1];
  }
  out.set(b.subarray(at), to);
  return out;
}
async function vpFetch(request, env, ctx, inner) {
  if (!VP_ON || request.method !== "GET") return inner.fetch(request, env, ctx);
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!res || (res.status !== 200 && res.status !== 404) || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
    let buf = null;
    try {
      buf = new Uint8Array(await res.arrayBuffer());
      const out = vpPage(buf);
      if (!out) return new Response(buf, { status: res.status, statusText: res.statusText, headers: res.headers });
      const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) { return buf ? new Response(buf, { status: res.status, statusText: res.statusText, headers: res.headers }) : res; }
  } catch (e) { return res; }
}
export default Object.assign({}, VP_INNER, { fetch(request, env, ctx) { return vpFetch(request, env, ctx, VP_INNER); } });
// ---------- end of Valuation in 72 hours ----------
