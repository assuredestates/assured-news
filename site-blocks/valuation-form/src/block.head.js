// ---------- Valuation form (26 December 2026) ----------
// The owner (26 Dec 2026 17:37 UTC, thread "Improve the online valuation form"): "the online valuation form needs to be better,
// it's too simple and doesn't have a dropdown for address". So:
//  * /valuation: the short video call form becomes a four-step form: postcode -> "Find address" -> a list of every address at that
//    postcode (from the data service, /ae-data/address/list) or type it; type, bedrooms, bathrooms, living rooms, condition, extras,
//    tenure, who lives there; what it is for, when, on the market now, VIDEO CALL (first, recommended) or home visit, best day and
//    time, video app; name, phone, email, best way to reach you, message. It sends to /register/submit as form=seller like every
//    other valuation form (enquiries@ + the Sellers tab), with everything in the notes ("VIDEO CALL valuation request..." or
//    "HOME VISIT valuation request..."). The "Book a home visit" card button opens the same form with home visit chosen.
//  * Every other page with a postcode box and an address box (the short forms, /instant-valuation step two): a "Choose your
//    address" list appears once a full postcode is in. Typing still works.
// This is the OUTERMOST block (it wraps Simple navigation), so it sees the finished page. Each part checks its own anchors.
// OFF SWITCHES: VF_ON = false (everything), VF_PICK_ON = false (only the lists on the other forms).
const VF_ON = true;
const VF_PICK_ON = true;
const VF_INNER = VF_PREV;
