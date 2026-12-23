// ---- Facts fix, round 8: "Regulated by RICS" in the footer. PREPARED 23 December 2026, NOT LIVE. ----
// src/pending/ is NOT read by build.mjs. Thanby asked for the logo; it may go live only when ALL of these are done:
//   1. the firm's RICS number and registered name are matched on RICS's own public register (Find a Surveyor), and
//      the check (date, name, number) is noted here;
//   2. the logo is RICS's own file, downloaded by the member from their myRICS account. Never redraw, recolour or
//      crop it, and never take a copy from another firm's site (RICS rules for firms, February 2022, 3.1(d));
//   3. its size, clear space and dark-background rules are read from the brand guide that comes with the file.
// TO SWITCH ON: fill in the three constants, move this file to src/more/, delete src/more/r7-surveyor.js, build, test.
// Until all three constants are filled in the rule is not added, so moving the file alone changes nothing.
const FF_RICS_NUMBER = "";                 // checked on the register on: (date)
const FF_RICS_NAME = "";                   // exactly as registered, e.g. the limited company's name
const FF_RICS_LOGO = "";                   // address of RICS's own file, served from our site
if (FF_RICS_NUMBER && FF_RICS_NAME && FF_RICS_LOGO) {
  FF_RULES.push([/(<p class="aef-tag">[^<]*<\/p>)(?!<div class="aef-rics">)/g,
    '$1<div class="aef-rics" style="margin:20px 0 24px"><span style="display:inline-block;background:#fff;padding:14px 16px;border-radius:6px"><img src="' + FF_RICS_LOGO + '" alt="Regulated by RICS" style="display:block;height:52px;width:auto"></span>'
    + '<p style="margin:10px 0 0;font-size:13px;line-height:1.5;color:rgba(255,255,255,.78)">' + FF_RICS_NAME + ' is regulated by RICS. Firm number ' + FF_RICS_NUMBER + '.</p></div>']);
}
