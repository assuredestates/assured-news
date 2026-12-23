// ---- Facts fix, round 5: the owner's answers 1 and 15 on main-Worker pages (stream "own-length", 23 December 2026) ----
// Answer 1 (how long an auction sale takes): "Usually eight to ten weeks from instruction to money in the bank: four to
// six weeks of marketing, then completion about 28 days after the auction." The "about five weeks" headings on the probate
// and Solihull auction pages change to match, and marketing is "four to six weeks" everywhere (never "about four weeks").
// Answer 15 (/probate-property-auction): "Typical estate agent route" becomes "Typical open-market sale", and "About 1 in 3
// sales fall through" becomes "About 1 in 4 agreed sales fall through", with the source named.
// Pasted after every r3-*.js and r4-*.js file, so these rules see the page after those rules ran. Every replacement keeps
// the tags and quotes it matched (they are captured, or the matched text has none), so the rules are safe in the JSON copy
// of the two bundler pages (quotes \" and "</" as "<\u002F"). Running them twice changes nothing.
//
// TWO GROUPS. Group A is safe to go live on its own. Group B changes text that the chart thread's file
// site-blocks/chart-lift/parts/towns.js reads and checks before it draws the probate timeline and the Solihull timeline
// (CL_TW_PROBATE_LIST, clTwProbate, clTwSolihull): group B goes live TOGETHER with the matching change to towns.js, or the
// drawings disappear (Solihull timeline, probate timeline) or disagree with the words beside them (probate labels).
// The leading ";" keeps this file safe whatever the file pasted before it ends with.
;(() => {
  // As in r4-wording.js, each page rule is also registered for the trailing-slash form of the address. Today these four
  // pages redirect from the slash form (308), so the extra entry is not used; it costs nothing.
  const page = (p, list) => { ffAddPage(p, list); ffAddPage(p + "/", list); };

  // ================= Group A: safe on its own =================
  // /property-auction-staffordshire: the answer under "How does selling a house at auction work?" said "about four weeks"
  // against the page's own tile "4 to 6 weeks of marketing before the auction". 1 place.
  page("/property-auction-staffordshire", [
    [/the lot is marketed for about four weeks, and buyers bid online/g, "the lot is marketed for four to six weeks, and buyers bid online"],
  ]);
  // /guides/how-a-property-auction-works-solihull: the worked example said "about four weeks" of marketing and "roughly two
  // months from first call to money in the bank" (the same page's step says "four to six weeks"). 1 place.
  page("/guides/how-a-property-auction-works-solihull", [
    [/sold at auction about four weeks later and completed 28 days after bidding ended: roughly two months from first call to money in the bank\./g,
      "sold at auction four to six weeks later and completed 28 days after bidding ended: eight to ten weeks from instruction to money in the bank."],
  ]);
  // /probate-property-auction: the heading (HTML copy and JSON copy) and the JSON copy's og:title promised "about five
  // weeks". 3 places. Step 3 is "Four to six weeks of marketing." again (r3-core.js core#19 set "About four weeks of
  // marketing." before the owner's answer; this rule runs after it and puts the answer's wording back). 2 places.
  page("/probate-property-auction", [
    [/sell an inherited home in about five weeks/g, "sell an inherited home in about eight to ten weeks"],
    [/About four weeks of marketing\./g, "Four to six weeks of marketing."],
  ]);
  // /property-auction-solihull: the meta description and og:description (2 + 2 places) and the line under the heading
  // (1 + 1 places) promised "about five weeks".
  page("/property-auction-solihull", [
    [/Sell or buy at auction in Solihull in about five weeks, or sell/g, "Sell or buy at auction in Solihull in about eight to ten weeks, or sell"],
    [/Sell or buy in about five weeks, with the fee on the page,/g, "Sell or buy in about eight to ten weeks, with the fee on the page,"],
  ]);

  // /traditional-or-conditional-auction (added after the check): "so the whole sale usually takes about 8 weeks" is counted
  // from the auction (the page's own answer under "Which is quicker?" says "about 8 weeks from the auction"), but read
  // beside "eight to ten weeks from instruction" it looked like a quicker promise. The words now say where the count
  // starts. 1 place; not in the page's structured data.
  page("/traditional-or-conditional-auction", [
    [/so the whole sale usually takes about 8 weeks\./g, "so a conditional sale usually takes about 8 weeks from the auction."],
  ]);
})();
