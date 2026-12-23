// ---- Facts fix, round 5: the owner's answers 4, 5 and 9 on main-site pages (stream "own-auction", 23 December 2026) ----
// On 23 Dec 2026 the owner answered the 15 open website questions. This file applies three of them:
//   4. "A working day is Monday to Friday, not counting bank holidays": said once on /auction-terms, beside the first
//      deadline that depends on a working day (the rest of the deposit by 12 noon on the next working day).
//   5. An auction seller gets a report on their lot by email every Monday and no Friday update (the Friday update is
//      the estate agency service and stays on the estate agency pages). The 19 /property-auction-<place> pages and
//      /property-auction-solihull promised a Friday update; they now say Monday, as /how-we-market-auction does.
//   9. A reserve can be up to 10% above a single guide price and no higher than the top of a guide range.
//      /terms-of-business said the guide "must not be below the reserve"; it now says what /auction-terms says.
//      /guides/guide-price-vs-reserve-price gave the 10% from the other side in one list item; it now matches too.
// Page rules only (ffAddPage), plain text to plain text: no tag, quote or backslash is added or removed, so the rules
// are safe in the JSON copy of /property-auction-solihull (one sentence, two copies, both change). None of the
// sentences is in a <title>, a meta tag or JSON-LD. Running the rules twice changes nothing: each old sentence is gone
// after the first run, and the /auction-terms rule needs "</li>" straight after "working day.".
// Pasted after every r4-*.js file. UNDO: delete this file. Nothing else refers to it.
;(() => {
  // The place pages also answer 200 on the address with a slash on the end (a copy with the same sentence), and Facts
  // fix looks page rules up by the exact path, so each list goes to both addresses (as r4-wording.js does).
  const page = (p, list) => { ffAddPage(p, list); ffAddPage(p + "/", list); };

  // Answer 5: the 19 place pages (step "We prepare the lot"). One match a page.
  const PLACES = ["birmingham", "burton-upon-trent", "cannock", "coventry", "dudley", "leamington-spa", "lichfield",
    "newcastle-under-lyme", "nuneaton", "rugby", "stafford", "staffordshire", "stoke-on-trent", "sutton-coldfield",
    "tamworth", "walsall", "warwickshire", "west-bromwich", "wolverhampton"];
  const monday = [[/One named person looks after your sale, with an update every Friday\./g,
    "One named person looks after your sale, with a report on your lot every Monday."]];
  PLACES.forEach((t) => page("/property-auction-" + t, monday));
  // Answer 5: /property-auction-solihull, the list "What every Solihull seller gets" (HTML copy and JSON copy: 2 matches).
  // "Sale Assurance Manager" is a job title used nowhere else on the site; the rest of the site says "one named person".
  page("/property-auction-solihull", [[/One named Sale Assurance Manager and a Friday update until completion/g,
    "One named person and a report on your lot every Monday"]]);

  // Answer 4: /auction-terms, "If you win". One match (the sentence ends its list item).
  ffAddPage("/auction-terms", [[/(by 12 noon on the next working day\.)(<\/li>)/g,
    "$1 A working day is Monday to Friday, not counting bank holidays.$2"]]);

  // Answer 9: /terms-of-business, "Reserve price". One match. Same limits and same words as /auction-terms.
  ffAddPage("/terms-of-business", [[/The guide price is set with you and must not be below the reserve\./g,
    "The guide price is set with you. The reserve must not be more than 10% above a single-figure guide price, or above the top of a guide range."]]);

  // Answer 9 (added after the check): /guides/guide-price-vs-reserve-price, section "The reserve price". One match (a
  // list item; not in JSON-LD or a meta tag). The page's answer box already gives the limit the owner chose (r3-guides.js);
  // this line gave it from the other side ("10% below the reserve"), which is a different figure (a £180,000 guide would
  // allow a £200,000 reserve, not £198,000) and left out the range. The address with a slash redirects, so one address.
  ffAddPage("/guides/guide-price-vs-reserve-price", [[/Under industry rules, a single-figure guide must be no more than 10% below the reserve\./g,
    "Under industry rules, the reserve can be no more than 10% above a single-figure guide, and no higher than the top of a guide range."]]);
})();
