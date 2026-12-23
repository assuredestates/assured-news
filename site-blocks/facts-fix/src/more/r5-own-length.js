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

  // ================= Group B: together with towns.js (chart-lift) =================
  // /property-auction-solihull: "From instruction to exchange is typically five weeks ..." becomes the owner's timetable.
  // 1 + 1 places. towns.js line 741 reads this sentence: without it the "five weeks" timeline is not drawn (the cost
  // drawing further down the page is not affected).
  page("/property-auction-solihull", [
    [/From instruction to exchange is typically five weeks for a traditional auction, with completion 28 days later\./g,
      "A traditional auction sale usually takes eight to ten weeks from instruction to money in the bank: four to six weeks of marketing, then completion about 28 days after the auction."],
  ]);
  // /probate-property-auction, answer 15: the comparison card's title and its last line. 1 + 1 places each. Each pattern
  // is plain text with no groups (fast on a 1 MB page), one for the HTML copy and one for the JSON copy, and ends with the
  // card's own closing tag, which it puts back as it found it, so it cannot match a drawing. towns.js
  // lines 657 to 662 check the old last line (no timeline is drawn without it) and lines 667, 670, 676 and 679 draw the old
  // title and the old "1 in 3" note.
  page("/probate-property-auction", [
    [/Typical estate agent route<\/div>/g, "Typical open-market sale</div>"],
    [/Typical estate agent route<\\u002Fdiv>/g, "Typical open-market sale<\\u002Fdiv>"],
    [/About 1 in 3 sales fall through, and you start again<\/li>/g,
      "About 1 in 4 agreed sales fall through, and you start again (Quickmovenow figures for 2025: 26% of agreed sales fell through before completion)</li>"],
    [/About 1 in 3 sales fall through, and you start again<\\u002Fli>/g,
      "About 1 in 4 agreed sales fall through, and you start again (Quickmovenow figures for 2025: 26% of agreed sales fell through before completion)<\\u002Fli>"],
  ]);
  // /probate-property-auction, answer 1 (added after the check): the "Auction with us" week list gave three weeks of
  // marketing (weeks 2 to 5) under a step that says "Four to six weeks of marketing." It becomes weeks 2 to 6, the auction
  // in week 6 and completion in week 10: four weeks of marketing and ten weeks in all, inside the owner's answer.
  // 1 + 1 places each. Each pattern ends with the list item's own closing tag, so it cannot match the drawing's labels
  // (those end with a quote or run on as "... on the day. Week 9: ..."). towns.js lines 657 and 658 check the three old
  // lines (no timeline is drawn without them) and lines 667 and 671 to 675 draw the old weeks.
  page("/probate-property-auction", [
    [/Weeks 2 to 5: marketing and two viewings<\/li>/g, "Weeks 2 to 6: marketing and two viewings</li>"],
    [/Weeks 2 to 5: marketing and two viewings<\\u002Fli>/g, "Weeks 2 to 6: marketing and two viewings<\\u002Fli>"],
    [/Week 5: auction, exchange on the day<\/li>/g, "Week 6: auction, exchange on the day</li>"],
    [/Week 5: auction, exchange on the day<\\u002Fli>/g, "Week 6: auction, exchange on the day<\\u002Fli>"],
    [/Week 9: completion, funds to the estate<\/li>/g, "Week 10: completion, funds to the estate</li>"],
    [/Week 9: completion, funds to the estate<\\u002Fli>/g, "Week 10: completion, funds to the estate<\\u002Fli>"],
  ]);
})();
