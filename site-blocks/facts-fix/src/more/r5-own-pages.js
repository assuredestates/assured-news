// ---- Facts fix, round 5: the owner's answers 3, 6, 10 and 14 on main-site pages (builder "own-pages", 23 December 2026) ----
// On 23 Dec 2026 the owner answered the open website questions. This file applies four of the answers:
//   3.  People hear back within one working day, everywhere (never "the same day").
//   6.  The instant valuation says at the start that it asks for contact details.
//   10. Drone photos and video tours on estate agency sales are priced per property; /fees says the price comes first.
//   14. /accessibility: the line about films without captions goes, and the page's date is brought up to date.
// Conventions as in rules.js, r3-core.js and r4-wording.js: page rules only; every pattern is plain text (a fast text
// search); no replacement adds a quote, a backslash or a tag; running the rules twice changes nothing.
// Pasted after every r4-*.js file, so these rules see the page after those rules (and the rules in rules.js) have run:
// the /our-promise heading is matched as rules.js leaves it ("Hear back the same day").
// UNDO: delete this file. Nothing else refers to it.
;(() => {
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const lit = (from, to) => [new RegExp(esc(from), "g"), to.replace(/\$/g, "$$$$")]; // plain text to plain text
  // The address and the same address with a slash on the end: "/our-promise/" and "/accessibility/" answer 200 with a
  // copy of the page (no redirect). "/fees/" and "/instant-valuation/" redirect, so their extra entry is never used.
  const page = (p, list) => { ffAddPage(p, list); ffAddPage(p + "/", list); };

  // Answer 3: promise 8 on /our-promise. The heading is matched without its tags on purpose: the "At a glance" map
  // that Chart lift draws on this page copies each promise heading into a link, and if that map is ever built before
  // Facts fix runs, the copy changes with the heading. (Today the map reads the heading after this rule.)
  // The third rule is the sentence that follows: "the next morning we are open" was a faster promise than one working
  // day, and would have read oddly after it. It now only says when the working day starts. Take that one rule out to
  // keep the old sentence.
  page("/our-promise", [
    lit("Hear back the same day", "Hear back within one working day"),
    // "/our-promise/" (slash on the end) still has the older heading: the rule in rules.js is for "/our-promise" only.
    lit("<b>A reply the same day</b>", "<b>Hear back within one working day</b>"),
    lit("Monday to Saturday, and you hear back the same day.", "Monday to Saturday, and you hear back within one working day."),
    lit("Get in touch in the evening or on a Sunday and you hear back the next morning we are open.",
      "Get in touch in the evening or on a Sunday and the working day starts when we next open."),
  ]);

  // Answer 6: the opening paragraph of the instant valuation says what is asked for before the figure is shown.
  // After the rule the text "near you. Then book" is no longer on the page, so it cannot match again.
  page("/instant-valuation", [
    lit("worked out from real sold prices near you. Then book a free valuation visit",
      "worked out from real sold prices near you. We ask for your name, phone number and email before we show the figure. Then book a free valuation visit"),
  ]);

  // Answer 10: /fees lists the optional extras in one place only, the answer to "What optional extras can I pay for?"
  // (a line of text inside the page's own fee-questions script; it is not in the JSON copy of the page and not in
  // JSON-LD). One sentence is added after the sellers' list. Chart lift reads none of this text.
  page("/fees", [
    lit("for an empty property at £60 a month. Buyers can set their own automatic maximum bid",
      "for an empty property at £60 a month. For estate agency sales, drone photos and video tours are priced per property, and we give you the price before anything is booked. Buyers can set their own automatic maximum bid"),
  ]);
  // Answer 10, second place. Found on 23 Dec 2026: that script's list does NOT reach the visitor. The page draws itself
  // again from its JSON copy after the script has run, and the five questions of the page's own list come back (seen in
  // seven loads out of seven, phone and computer). So the same fact also goes into the answer a visitor can open, "Are
  // there other charges for the legal pack, marketing or withdrawing?", straight after its sentence about the open
  // market. Two copies, the plain HTML and the JSON copy (quotes \"); each is matched from the end of its opening <p>
  // tag, so the third copy of the sentence, inside the script above, is left alone and never says it twice.
  // To keep answer 10 to the script's list only, take this block out.
  const OPEN = "On the open market, marketing and photography are included and there is no fee if your home doesn't sell.";
  const DRONE = " Drone photos and video tours are optional extras, priced per property, and we give you the price before anything is booked.";
  page("/fees", [
    lit('max-width:560px">' + OPEN + " If you take it off the market", 'max-width:560px">' + OPEN + DRONE + " If you take it off the market"),
    lit('max-width:560px\\">' + OPEN + " If you take it off the market", 'max-width:560px\\">' + OPEN + DRONE + " If you take it off the market"),
  ]);

  // Answer 14: /accessibility. The list item goes with the line break before it, so the list keeps one item a line.
  // The date changes where a visitor reads it and in the page's own structured data (dateModified), which gave the
  // same date; the news links in the header that hold "13 December" are not touched.
  page("/accessibility", [
    lit("\n<li>Some of the short films on the site do not have captions yet. Nothing on a page depends on them.</li>", ""),
    lit("<span>Updated 13 December 2026</span>", "<span>Updated 23 December 2026</span>"),
    lit('"dateModified":"2026-12-13"', '"dateModified":"2026-12-23"'),
  ]);
  // Answer 3's house rule (no "we reply"), found by the checker: "/accessibility/" (slash on the end) still says "We
  // will reply" twice, because the round 3 rules that took it out (r3-core.js, core#18) are for "/accessibility" only.
  // Same new wording as r3-core.js. On "/accessibility" these two match nothing: the round 3 rules have already run.
  // If Facts fix later looks up page rules without the slash on the end, these two rules do nothing and can go.
  page("/accessibility", [
    lit("If you find something that does not work for you, please tell us which page it was on and what you were trying to do. We will reply, and we will put it right as quickly as we can.",
      "If you find something that does not work for you, call 0121 815 0208 or message us on WhatsApp and tell us which page it was on and what you were trying to do. We will put it right as quickly as we can."),
    lit("Message us on WhatsApp and we will reply.", "Call 0121 815 0208 or message us on WhatsApp, 8am to 6pm, Monday to Saturday."),
  ]);
})();
