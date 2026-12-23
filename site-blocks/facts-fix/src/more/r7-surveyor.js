// ---- Facts fix, round 7: the team's chartered surveyor, one line in the footer of every page (23 December 2026) ----
// Owner: "Yes one of us is" (a chartered member). ONE person, so singular. Words only: the firm is not regulated by
// RICS, so never add the RICS logo, "Regulated by RICS" or call the company chartered surveyors. No name.
// Runs once (the look-ahead). UNDO: delete this file. Nothing else refers to it.
FF_RULES.push([/(<p class="aef-tag">[^<]*<\/p>)(?!<p class="aef-tag aef-cs">)/g, '$1<p class="aef-tag aef-cs">Our team includes a chartered surveyor&nbsp;(MRICS).</p>']);
