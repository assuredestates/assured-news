// ---- Facts fix, round 5: the owner's answers 2 and 7 (builder "own-sitewide", 23 December 2026) ----
// On 23 Dec 2026 the owner answered the open website questions. Answer 2: the 72 hours for a written valuation run
// from our visit ("A written valuation within 72 hours of our visit"). Answer 7: the WhatsApp line in the header's
// Contact menu reads "Send photos and questions" (was "Photos, questions, quick replies").
// Pasted after rules.js and every r3-*/r4-* file, so FF_RULES and ffAddPage are in scope; everything else stays
// inside. No replacement adds a quote, a backslash or a tag that the pattern did not match, so every rule is safe in
// the JSON copy of bundler pages, in JSON-LD and in the shared /_po2 scripts. Every pattern refuses text that already
// carries the new words (or no longer matches after the change), so running the rules twice changes nothing.
// Speed: every pattern STARTS with its plain words (no leading group, class or wildcard), so ffNeedle() can skip it
// with a text search and the regex engine scans for a literal.
// Only wording that promises a written VALUATION changes. Auction appraisal and commercial appraisal lines
// ("A guide price within 72 hours", "a written appraisal") and the by-hand estimate on /instant-valuation stay, and
// so do /property-auction-solihull and the appraisal card on /auctions (see the note further down).
// Sentences that name the visit themselves get "of the visit"; all others get "of our visit".
;(() => {
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const add = (paths, list) => paths.forEach((p) => ffAddPage(p, list));
  const NOT = "(?! of (?:our|the) visit)"; // already says from when
  // lit("some words ending within 72 hours", " of our visit"): those words, unless the visit already follows.
  const lit = (text, tail) => [new RegExp(esc(text) + NOT, "g"), text + tail];
  const OUR = " of our visit", THE = " of the visit";

  // ---------- on every page (4 rules, each skipped by a plain text search when its words are absent) ----------
  FF_RULES.push(
    // Answer 7: header Contact menu, WhatsApp entry: the data-t attribute (the menu's preview panel reads it) and the
    // visible <em> line. Two places a page, four on bundler pages. The phrase exists nowhere else on the site; the
    // look-ahead keeps the rule to those two places (end of an attribute value, or end of an element).
    [/Photos, questions, quick replies(?=\\?"|<)/g, "Send photos and questions"],
    // Answer 2: the short seller form (side card, band) and the same sentence in the header's "Estate agency" menu.
    [/A written valuation within 72 hours, from sold prices near you\./g, "A written valuation within 72 hours of our visit, from sold prices near you."],
    // Answer 2: the floating "What's your home worth?" card (page-lift part "layout", 56 pages).
    [/A free written valuation within 72 hours\.(<\/p><a class=\\?"plly-go)/g, "A free written valuation within 72 hours of our visit.$1"],
    // Answer 2: the postcode price tool's "Get a figure for your home" link (a shared /_po2 script on the home page
    // and the town pages; inline on /price-guide).
    [/Free written valuation within 72 hours(<\/span><\/a>)/g, "Free written valuation within 72 hours of our visit$1"],
  );

  // ---------- page rules ----------
  // Generic forms, used only on the pages listed below, where every match is a valuation promise with no "from when".
  const G1 = lit("ritten valuation within 72 hours", OUR); // "written" / "Written"
  const G2 = lit("ree valuation within 72 hours", OUR);     // "free" / "Free"

  const TOWNS = ["birmingham", "burton-upon-trent", "cannock", "coventry", "dudley", "leamington-spa", "lichfield",
    "newcastle-under-lyme", "nuneaton", "rugby", "solihull", "stafford", "staffordshire", "stoke-on-trent", "sutton-coldfield",
    "tamworth", "walsall", "warwickshire", "west-bromwich", "wolverhampton"];
  const SOLD = ["century-way-halesowen", "commercial-building-cradley-heath", "cradley-park-road-netherton",
    "downing-street-halesowen", "drayton-road-longton", "foley-street-fenton", "market-street-longton-1-bed",
    "market-street-longton-3-bed", "mount-pleasant-redditch-hotel", "pitcairn-road-smethwick", "regent-drive-tividale",
    "restaurant-stoke-on-trent", "shenstone-valley-road-halesowen", "takeaway-unit-basford"];

  // Estate agency town pages: the opening line, the search description (meta and og), the page's structured-data
  // description, the "72 hours" tile, and (Stoke-on-Trent, Staffordshire) the "How do I sell" answer, which names the
  // visit in the same sentence (visible answer and FAQ structured data).
  add(TOWNS.map((t) => "/estate-agents-" + t), [
    lit("with recent sales nearby and send you a written figure within 72 hours", THE),
    G1, G2,
    [/<b>72 hours<\/b><span>to a free written valuation, from sold prices near you/g, "<b>72 hours</b><span>to a free written valuation after our visit, from sold prices near you"],
  ]);

  // Auction place pages: the "72 hours" tile promises a written valuation; the step under it already says "We visit
  // your property". (The step's own sentence is an auction appraisal line and stays.)
  add(TOWNS.filter((t) => t !== "solihull").map((t) => "/property-auction-" + t), [
    [/<b>72 hours<\/b><span>to a written valuation for auction and the open market/g, "<b>72 hours</b><span>from our visit to a written valuation for auction and the open market"],
  ]);
  // /property-auction-solihull: NOT changed (held back after the check, 23 Dec). The page promises "a written valuation
  // within 72 hours" in four lines (one says "of your enquiry"), never mentions a visit, and its own appraisal form
  // says "we will come back to you within 72 hours with a guide price". The auction appraisal page says a visit is
  // optional. Whether an auction appraisal's 72 hours run from a visit is an open question for the owner, together
  // with the same promise on /auctions ("A written valuation for auction and for the open market within 72 hours").
  // If the owner says they run from our visit, add:
  //   ffAddPage("/property-auction-solihull", [
  //     [/72 hours to a written valuation, anywhere in the borough/g, "72 hours from our visit to a written valuation, anywhere in the borough"],
  //     [/Within 72 hours of your enquiry you get a written valuation,/g, "Within 72 hours of our visit you get a written valuation,"],
  //     G1,
  //   ]);
  //   ffAddPage("/auctions", [lit("A written valuation for auction and for the open market within 72 hours", OUR)]);

  // Sold pages: the closing line.
  add(SOLD.map((s) => "/sold/" + s), [lit("We will tell you what your property is worth, in writing, within 72 hours", OUR)]);

  // /sell (bundler page: both copies). The opening line; the search description (meta and og); and the "How do I
  // sell" answer, which names the visit in the same sentence (visible, FAQ structured data and the JSON copy).
  ffAddPage("/sell", [
    [new RegExp("Give us the address and within 72 hours you(" + FF_Q + ")ll have a written valuation for both routes,", "g"), "Give us the address and, within 72 hours of our visit, you$1ll have a written valuation for both routes,"],
    lit("We visit, compare your home with recent sales nearby and send you a written valuation within 72 hours", THE),
    G2,
  ]);

  // Sentences that name the visit themselves: "of the visit".
  ffAddPage("/faq", [lit("We visit, then send you a written valuation within 72 hours", THE)]);
  ffAddPage("/guides/selling-a-house-in-stoke-on-trent", [lit("We visit and give you a written valuation within 72 hours", THE)]);
  ffAddPage("/instant-valuation", [lit("we visit, then send a written valuation within 72 hours", THE)]);
  ffAddPage("/estate-agency", [
    lit("We visit, value your home and give you a written valuation within 72 hours", THE),
    [/Free written valuation within 72 hours across Staffordshire and the Midlands\./g, "Free written valuation within 72 hours of our visit, across Staffordshire and the Midlands."],
    G1,
  ]);

  // One line each.
  add(["/", "/buy", "/register", "/sold"], [G1]);
  ffAddPage("/", [G2]);
  ffAddPage("/about", [lit("A written figure for both routes within 72 hours", OUR)]);
  ffAddPage("/guides/stoke-on-trent-house-prices", [[new RegExp("with the sold prices we(" + FF_Q + ")ve used, within 72 hours" + NOT, "g"), "with the sold prices we$1ve used, within 72 hours of our visit"]]);
  ffAddPage("/llms.txt", [lit("A free written valuation is given within 72 hours", OUR)]);
})();
