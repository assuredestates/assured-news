// ---------- Leftovers under the footer on Sell and Fees (bug check, added 2026-12-07) ----------
// The Sell and Fees pages carried pieces of an old phone layout underneath the real footer: fee rows, a "Friday update" card, worked examples, fee questions and a second footer that read "Sitemap footer in accordion groups."
// Everything in them is already in the page proper, so they are cut out here, once in the page and once in its JSON template.
// How it finds them: that copy of the page has exactly two footers, the page container closes straight after the first one, and the second one holds the words "Sitemap footer in accordion groups." Everything from the container's end to the end of the second footer goes.
// To put the leftovers back, remove the line "html = dropLeftovers(html);" in fetch().
const LEFTOVER_MARK = "Sitemap footer in accordion groups.";
function dropLeftovers(html) {
  if (html.indexOf(LEFTOVER_MARK) < 0) return html;
  for (const close of ["</", TPL_CLOSE]) {
    const footEnd = close + "footer>", divEnd = close + "div>";
    const a = html.indexOf(footEnd);
    if (a < 0) continue;
    const afterA = a + footEnd.length;
    const b = html.indexOf(footEnd, afterA);
    if (b < 0 || html.indexOf(footEnd, b + footEnd.length) >= 0) continue;
    const d = html.indexOf(divEnd, afterA);
    if (d < 0 || d - afterA > 4 || d > b || b - d > 12000) continue;
    const cutFrom = d + divEnd.length, cutTo = b + footEnd.length;
    if (html.slice(cutFrom, cutTo).indexOf(LEFTOVER_MARK) < 0) continue;
    html = html.slice(0, cutFrom) + html.slice(cutTo);
  }
  return html;
}
// ---------- end of leftovers ----------
