// Emails the main site sends: the instant valuation, its one-week follow-up, and the monthly house price emails that the
// report pages' Worker hands over (meUnseal opens those). They never pass through fetch() below, so they are recoloured
// here: same colours as the pages, links in dark orange, the main button orange like the site's.
function c12Mail(html) {
  return c12(html.replace(/(<a\b[^>]*? style="color:)#(?:2F4558|1E3A6E)/gi, "$1#B4500B").replace(/background:#2F4558;height:12px/gi, "background:#F47B20;height:12px"))
    .replace(/<a\b[^>]*>/g, t => /border:2px solid #ffffff/i.test(t)
      ? t.replace(/background:#ffffff;color:#23262B;border:2px solid #ffffff/i, "background:#F47B20;color:#17191D;border:2px solid #F47B20")
      : t.replace(/background:#23262B;color:#ffffff(;border:2px solid #)?(?:23262B)?/i, (m, b) => "background:#F47B20;color:#17191D" + (b ? b + "F47B20" : "")));
}
const c12Mailed = m => { try { if (C12_ON && m && typeof m.html === "string") m.html = c12Mail(m.html); } catch (e) { console.log(String(e)); } return m; };
if (typeof geMail === "function") { const old = geMail; geMail = (...a) => c12Mailed(old(...a)); }
if (typeof gfuMail === "function") { const old = gfuMail; gfuMail = (...a) => c12Mailed(old(...a)); }
if (typeof meUnseal === "function") { const old = meUnseal; meUnseal = async (...a) => c12Mailed(await old(...a)); }
