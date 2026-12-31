// The monthly house price email: one email a month to people who ticked the box asking for it.
//
// This file only BUILDS the email, from the same report figures as /house-prices/* (HM Land Registry sold prices)
// and the person's own subscription record. Nothing the person typed freely goes into it except their first name,
// which is escaped. Sending, the list and the unsubscribe link live elsewhere (see the plan in the README).
//
//   monthlyMail({ town, district, sub, news, month, base }) -> { subject, preheader, text, html }
//     town      site-data/reports/town/<slug>.json
//     district  site-data/reports/district/<D>.json, or null when we only know the town
//     sub       { first, since, stop, change }: first name (may be empty), the day they ticked the box
//               ("21 December 2026"), and the signed unsubscribe and change-area links
//     news      up to three { title, href } of pages that are new on the site this month
//     month     "December 2026", the name of this month's update
//     base      "https://assuredestates.co.uk"

const TYPE = { D: "Detached", S: "Semi-detached", T: "Terraced", F: "Flats" };
const TYPE1 = { D: "detached", S: "semi-detached", T: "terraced", F: "flat" };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const gbp = (n) => "\u00a3" + Math.round(n).toLocaleString("en-GB");
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const ymd = (n) => { const s = String(n); return { y: +s.slice(0, 4), m: +s.slice(4, 6), d: +s.slice(6, 8) }; };
const monthYear = (n) => { const t = ymd(n); return MONTHS[t.m - 1] + " " + t.y; };
const shortMonth = (n) => { const t = ymd(n); return MONTHS[t.m - 1].slice(0, 3) + " " + t.y; };
// "up 3.1%", "down 1.7%", "no change"
const change = (c) => (c > 0 ? "up " + c.toFixed(1) + "%" : c < 0 ? "down " + Math.abs(c).toFixed(1) + "%" : "no change");
const Change = (c) => { const s = change(c); return s[0].toUpperCase() + s.slice(1); };
const FEW = 100; // under this many sales in a year, a percentage can swing a long way

// Adds the email's tracking tags to a link on our own site, so the visit counter shows what the email brought back.
function tag(href, base, campaign) {
  if (!href.startsWith(base) && !href.startsWith("/")) return href;
  const u = href.startsWith("/") ? base + href : href;
  const [path, hash] = u.split("#");
  return path + (path.includes("?") ? "&" : "?") + "utm_source=monthly-email&utm_medium=email&utm_campaign=" + campaign + (hash ? "#" + hash : "");
}

export function monthlyMail({ town, district, sub, news, month, base, home }) {
  const campaign = "prices-" + month.toLowerCase().replace(/\s+/g, "-");
  const L = (href) => esc(tag(href, base, campaign));
  const place = town.name, D = district ? district.d : null;
  const upTo = monthYear(town.latest); // sales registered up to the end of this month
  const hello = sub.first ? "Hello " + sub.first + "," : "Hello,";
  const subject = home ? "Your home's value: " + month : place + " house prices: " + month;
  const lead = district
    ? "Homes in " + D + " sold for a middle price of " + gbp(district.med) + " in the last year, " + change(district.chg) + "."
    : "Homes in " + place + " sold for a middle price of " + gbp(town.med) + " in the last year, " + change(town.chg) + ".";
  const intro = "Here is your monthly house price update for " + (district ? D + " and " + place : place) + ", from the latest HM Land Registry figures. They cover homes sold up to the end of " + upTo + ".";

  // Prices by type of home, for the town
  const types = (town.types || []).filter((t) => TYPE[t.t] && t.n > 0);
  const top = Math.max(1, ...types.map((t) => t.med));
  // Recent sales in the person's postcode area (or the town), newest first, four at most, one per street
  const seen = new Set();
  const recent = ((district || town).recent || []).filter((r) => (seen.has(r.street) ? false : seen.add(r.street))).slice(0, 4);
  // Nearby postcode areas
  const near = district ? (district.near || []).slice(0, 4) : (town.dists || []).filter((x) => x.core).slice(0, 4).map((x) => ({ d: x.d, name: x.name, med: x.med }));
  const report = base + "/house-prices/" + (D ? D.toLowerCase() : town.slug);
  const townReport = base + "/house-prices/" + town.slug;
  const vsTown = district && district.med !== town.med ? "That is " + gbp(Math.abs(district.med - town.med)) + (district.med > town.med ? " more" : " less") + " than the middle price for " + place + " as a whole." : "";
  const fewNote = types.some((t) => t.n < FEW) ? "Types with fewer than " + FEW + " sales can swing a long way from one year to the next." : "";
  const foot = home ? "You are getting this because you asked us to track your home's value on our website (first asked on " + sub.since + "). We send one email a month."
    : "You are getting this because you ticked the box for monthly house price updates on our website on " + sub.since + ". We send one email a month.";
  // Track my home (track.js homeForMail): their home's figure opens the email.
  const homeLine = home ? (home.typical ? "Homes like yours (" + home.typeWord + "s in " + home.d + ") sold for " + gbp(home.lo) + " to " + gbp(home.hi) + " in the last 12 months."
    : "Your home, " + home.label + ", is likely worth " + gbp(home.lo) + " to " + gbp(home.hi) + " this month" + (home.gain != null && home.paidYm ? ", about " + gbp(Math.abs(home.gain)) + (home.gain >= 0 ? " more" : " less") + " than the " + gbp(home.paid) + " paid in " + Math.floor(home.paidYm / 100) : "") + ".") : "";
  const legal = "Assured Estates is a trading name of Assured Estates Group Limited, company number 17612381. Registered office: Osbourne Suite, 2.08 Imperial and Whitehall, 23 Colmore Row, Birmingham, B3 2BS.";
  const data = "Middle price means half of homes sold for more and half for less (the median), over the 12 months to the end of " + upTo + ", compared with the 12 months before. Contains HM Land Registry data \u00a9 Crown copyright and database right " + ymd(town.latest).y + ", licensed under the Open Government Licence v3.0.";

  // ---- plain text version ----
  const text = [
    subject, "", hello, "",
  ].concat(home ? [homeLine, "See your home's page: " + tag(home.url, base, campaign), "A guide from HM Land Registry figures, not a valuation. For an exact price, book a free valuation: " + tag(base + "/book-a-valuation", base, campaign), ""] : []).concat([intro, "",
    place + ": middle price " + gbp(town.med) + ", " + change(town.chg) + " on the year before, " + town.n.toLocaleString("en-GB") + " homes sold.",
  ]).concat(district ? [D + " (" + district.name + "): middle price " + gbp(district.med) + ", " + change(district.chg) + ", " + district.n.toLocaleString("en-GB") + " homes sold. " + vsTown] : [])
    .concat(["", "By type of home in " + place + ":"], types.map((t) => "- " + TYPE[t.t] + ": " + gbp(t.med) + ", " + change(t.chg) + " (" + t.n.toLocaleString("en-GB") + " sales)"))
    .concat(recent.length ? ["", "Recent sales in " + (D || place) + ":"].concat(recent.map((r) => "- " + r.street + ", " + r.d + ", " + TYPE1[r.t] + ", " + shortMonth(r.date) + ": " + gbp(r.price))) : [])
    .concat(["", "Every street in " + (D || place) + ": " + tag(report, base, campaign), "",
      "What is your home worth? Get an instant online valuation: " + tag(base + "/instant-valuation", base, campaign),
      "Or book a free valuation visit and we send a written valuation within 72 hours of our visit: " + tag(base + "/book-a-valuation", base, campaign), ""])
    .concat(news && news.length ? ["New on our website:"].concat(news.map((n) => "- " + n.title + ": " + tag(n.href, base, campaign)), [""]) : [])
    .concat(["Our first property auction is around mid 2027, and we are taking entries now: " + tag(base + "/auctions", base, campaign), "",
      "Call 0121 815 0208 or WhatsApp us on https://wa.me/441218150208, Monday to Saturday, 8am to 6pm.", "",
      foot, "Unsubscribe: " + sub.stop, "Change my area: " + sub.change, "", legal, "", data]).join("\n");

  // ---- HTML version (tables and inline styles, so it looks the same in Gmail, Outlook and Apple Mail) ----
  const INK = "#1E2328", STEEL = "#2F4558", PAPER = "#F1F3F5", LINE = "#D8DDE2", MUTED = "#56606A", UP = "#1F6B3A", DOWN = "#9A3412";
  const font = "font-family:Inter,Arial,Helvetica,sans-serif;";
  const p = (t, st) => '<p style="margin:0 0 14px;' + font + 'font-size:16px;line-height:1.55;color:' + INK + ';' + (st || "") + '">' + t + "</p>";
  const h2 = (t) => '<h2 style="margin:30px 0 12px;' + font + 'font-size:19px;line-height:1.3;color:' + INK + '">' + t + "</h2>";
  const a = (href, t, st) => '<a href="' + L(href) + '" style="color:' + STEEL + ';text-decoration:underline;' + (st || "") + '">' + esc(t) + "</a>";
  const arrow = (c) => '<span style="color:' + (c > 0 ? UP : c < 0 ? DOWN : MUTED) + ';font-weight:700">' + (c > 0 ? "&#9650; " : c < 0 ? "&#9660; " : "") + esc(Change(c)) + "</span>";
  // The big figure in a tile: an arrow and the percentage, the word goes in the note underneath
  const move = (c) => '<span style="color:' + (c > 0 ? UP : c < 0 ? DOWN : MUTED) + '">' + (c > 0 ? "&#9650;&nbsp;" : c < 0 ? "&#9660;&nbsp;" : "") + Math.abs(c).toFixed(1) + "%</span>";
  const tile = (label, value, note) => '<td valign="top" width="50%" style="padding:16px 16px 14px;background:' + PAPER + ';border:1px solid ' + LINE + ';' + font + '">'
    + '<div style="font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:' + MUTED + '">' + label + '</div>'
    + '<div style="font-size:24px;line-height:1.2;font-weight:700;color:' + INK + ';margin:6px 0 2px">' + value + '</div>'
    + '<div style="font-size:13px;line-height:1.4;color:' + MUTED + '">' + note + "</div></td>";
  const gap = '<td style="width:8px;font-size:0;line-height:0">&nbsp;</td>';
  const tiles = (cells) => '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:separate;margin:0 0 10px"><tr>' + cells.join(gap) + "</tr></table>";
  const btn = (href, t, bg, fg, border) => '<a href="' + (href.startsWith("http") ? L(href) : esc(href)) + '" style="display:inline-block;margin:0 8px 10px 0;padding:13px 20px;background:' + bg + ';color:' + fg + ';border:2px solid ' + (border || bg) + ';' + font + 'font-size:16px;font-weight:700;text-decoration:none">' + t + "</a>";
  const wa = '<a href="https://wa.me/441218150208" style="display:inline-block;margin:0 8px 10px 0;padding:13px 20px;background:#25D366;color:#0B3D1F;border:2px solid #25D366;' + font + 'font-size:16px;font-weight:700;text-decoration:none">WhatsApp us</a>';
  const photo = town.photo ? '<tr><td style="padding:0"><img src="' + esc(town.photo.url) + '" width="600" alt="' + esc(town.photo.alt) + '" style="display:block;width:100%;max-width:600px;height:auto;border:0"></td></tr>' : "";

  const typeRows = types.map((t) => {
    const w = Math.max(8, Math.round((t.med / top) * 100));
    return '<tr><td style="padding:10px 12px 10px 0;border-top:1px solid ' + LINE + ';' + font + 'font-size:15px;color:' + INK + ';white-space:nowrap;width:110px">' + TYPE[t.t] + "</td>"
      + '<td style="padding:10px 0;border-top:1px solid ' + LINE + '"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="width:' + w + '%;background:' + STEEL + ';height:12px;font-size:0;line-height:0">&nbsp;</td><td style="font-size:0;line-height:0">&nbsp;</td></tr></table>'
      + '<div style="' + font + 'font-size:12.5px;color:' + MUTED + ';margin-top:4px">' + t.n.toLocaleString("en-GB") + " sales</div></td>"
      + '<td style="padding:10px 0 10px 12px;border-top:1px solid ' + LINE + ';' + font + 'font-size:15px;text-align:right;white-space:nowrap"><b>' + gbp(t.med) + '</b><br><span style="font-size:13px">' + arrow(t.chg) + "</span></td></tr>";
  }).join("");
  const recentRows = recent.map((r) => '<tr><td style="padding:10px 0;border-top:1px solid ' + LINE + ';' + font + 'font-size:15px;line-height:1.4;color:' + INK + '">' + esc(r.street) + ", " + esc(r.d)
    + '<br><span style="font-size:13px;color:' + MUTED + '">' + esc(TYPE1[r.t][0].toUpperCase() + TYPE1[r.t].slice(1)) + ", sold " + shortMonth(r.date) + '</span></td><td style="padding:10px 0;border-top:1px solid ' + LINE + ';' + font + 'font-size:15px;font-weight:700;text-align:right;white-space:nowrap;color:' + INK + '">' + gbp(r.price) + "</td></tr>").join("");
  const nearList = near.map((n) => '<tr><td style="padding:8px 0;border-top:1px solid ' + LINE + ';' + font + 'font-size:15px">' + a(base + "/house-prices/" + n.d.toLowerCase(), n.d + " " + n.name) + '</td><td style="padding:8px 0;border-top:1px solid ' + LINE + ';' + font + 'font-size:15px;text-align:right;white-space:nowrap;color:' + INK + '">' + gbp(n.med) + "</td></tr>").join("");

  const html = '<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>' + esc(subject) + "</title></head>"
    + '<body style="margin:0;padding:0;background:' + PAPER + '">'
    + '<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:' + PAPER + '">' + esc(lead) + "</div>"
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + PAPER + '"><tr><td align="center" style="padding:24px 12px">'
    + '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid ' + LINE + '">'
    // header: the name on two lines, as in the website header
    + '<tr><td style="padding:22px 24px 18px;border-bottom:1px solid ' + LINE + '"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>'
    + '<td style="' + font + 'color:' + INK + ';line-height:1"><a href="' + L(base + "/") + '" style="color:' + INK + ';text-decoration:none"><span style="display:block;font-size:19px;font-weight:700;letter-spacing:.2em">ASSURED</span><span style="display:block;font-size:13px;font-weight:400;letter-spacing:.42em;color:' + STEEL + ';margin-top:4px">ESTATES</span></a></td>'
    + '<td align="right" style="' + font + 'font-size:13px;color:' + MUTED + '">House prices<br><b style="color:' + INK + '">' + esc(month) + "</b></td></tr></table></td></tr>"
    + photo
    + '<tr><td style="padding:26px 24px 8px">'
    + '<h1 style="margin:0 0 14px;' + font + 'font-size:27px;line-height:1.2;color:' + INK + '">' + esc(place) + " house prices: " + esc(month) + "</h1>"
    + p(esc(hello))
    + (home ? '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 18px;background:#FFF1E4;border:1px solid #F5C9A3"><tr><td style="padding:18px 18px 10px;' + font + '">'
      + '<div style="font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:' + MUTED + '">' + (home.typical ? "Homes like yours" : "Your home this month") + '</div>'
      + '<div style="font-size:15px;color:' + INK + ';margin:4px 0 2px">' + esc(home.label) + '</div>'
      + '<div style="font-size:28px;line-height:1.2;font-weight:700;color:' + INK + ';margin:4px 0 6px">' + gbp(home.lo) + " to " + gbp(home.hi) + '</div>'
      + p(esc(homeLine), "font-size:15px;margin:0 0 12px")
      + btn(home.url, "See your home's page", "#F47B20", "#ffffff") + btn(base + "/book-a-valuation", "Get an exact price", "#ffffff", INK, INK)
      + '<div style="font-size:12.5px;color:' + MUTED + ';margin:2px 0 8px">A guide from HM Land Registry figures, not a valuation.</div></td></tr></table>' : "")
    + p(esc(intro))
    + tiles([tile("Middle price", gbp(town.med), esc(place) + ", last 12 months"), tile("On a year ago", move(town.chg), (town.chg > 0 ? "Up from " : town.chg < 0 ? "Down from " : "Also ") + gbp(town.prev) + ", " + town.n.toLocaleString("en-GB") + " homes sold")])
    + (district ? h2("Your postcode area: " + esc(D) + ", " + esc(district.name))
      + tiles([tile("Middle price", gbp(district.med), esc(D) + ", last 12 months"), tile("On a year ago", move(district.chg), (district.chg > 0 ? "Up from " : district.chg < 0 ? "Down from " : "Also ") + gbp(district.prev) + ", " + district.n.toLocaleString("en-GB") + " homes sold")])
      + p(esc(vsTown) + " " + a(report, "See what every street in " + D + " sold for") + ".", "font-size:15px") : "")
    + h2("By type of home in " + esc(place))
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 8px">' + typeRows + "</table>"
    + (fewNote ? p(esc(fewNote), "font-size:13px;color:" + MUTED) : "")
    + (recent.length ? h2("Recent sales in " + esc(D || place)) + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 8px">' + recentRows + "</table>" : "")
    + (near.length ? h2("Nearby postcode areas") + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin:0 0 8px">' + nearList + "</table>" + p(a(townReport, "The full " + place + " house price report"), "font-size:15px;margin-top:10px") : "")
    // what is my home worth
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:30px 0 6px;background:' + INK + '"><tr><td style="padding:24px 22px 16px">'
    + '<h2 style="margin:0 0 8px;' + font + 'font-size:21px;line-height:1.3;color:#ffffff">What is your home worth now?</h2>'
    + '<p style="margin:0 0 16px;' + font + 'font-size:15px;line-height:1.55;color:#D7DDE3">See an instant figure from the homes sold within a quarter of a mile of yours, or book a free visit and we send a written valuation within 72 hours of our visit. No obligation.</p>'
    + btn(base + "/instant-valuation", "Instant valuation", "#ffffff", INK) + btn(base + "/book-a-valuation", "Book a free visit", INK, "#ffffff", "#ffffff")
    + "</td></tr></table>"
    + (news && news.length ? h2("New on our website") + news.map((n) => p("&#8594; " + a(n.href, n.title), "margin:0 0 10px;font-size:15px")).join("") : "")
    + p("Our first property auction is around mid 2027, and we are taking entries now. " + a(base + "/auctions", "How our auctions work") + ".", "font-size:15px;margin-top:14px")
    + '<div style="margin:24px 0 8px;padding:18px 0 4px;border-top:1px solid ' + LINE + '">'
    + p("Questions about your home or the market? Monday to Saturday, 8am to 6pm.", "font-size:15px;margin:0 0 12px")
    + btn("tel:+441218150208", "Call 0121 815 0208", "#ffffff", INK, INK) + wa + "</div>"
    + "</td></tr>"
    // footer
    + '<tr><td style="padding:18px 24px 24px;background:' + PAPER + ';border-top:1px solid ' + LINE + '">'
    + p(esc(foot) + " " + a(sub.stop, "Unsubscribe", "color:" + MUTED) + " &middot; " + a(sub.change, "Change my area", "color:" + MUTED), "font-size:13px;color:" + MUTED)
    + p(esc(legal), "font-size:12px;color:" + MUTED) + p(esc(data), "font-size:12px;color:" + MUTED + ";margin:0")
    + "</td></tr></table></td></tr></table></body></html>";
  return { subject, preheader: lead, text, html };
}

// Which report a postcode belongs to: its district file if we publish one (it names its town), else null.
export function districtOf(postcode) {
  const m = /^([A-Z]{1,2}[0-9][0-9A-Z]?)\s*[0-9][A-Z]{2}$/.exec(String(postcode || "").toUpperCase().trim());
  return m ? m[1] : null;
}
