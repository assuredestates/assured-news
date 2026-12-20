// ---- Growth v1.1: a copy of the instant valuation by email ----
// After the estimate is shown, the page asks for a copy to be emailed to the address the visitor has just given.
// Rules: the email is only ever built here from the postcode, type and bedrooms (no text from the visitor goes into
// it), it needs the ticket that the estimate address hands out after the security check (good for 20 minutes, for
// that one property), one email per ticket and three a day per address. It is sent through the same Google Apps
// Script as the other website emails (RG_SCRIPT, action "mail"), so replies go to enquiries@.
const GE_TTL = 20 * 60;
const geB64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function geSign(text) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode("ge1:" + RG_TS_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return geB64(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text)));
}
async function geTicket(pc, type, beds, now) { const exp = Math.floor(now / 1000) + GE_TTL; return exp + "." + (await geSign([pc, type, beds, exp].join("|"))); }
async function geCheck(tk, pc, type, beds, now) {
  const m = /^(\d{9,11})\.([A-Za-z0-9_-]{43})$/.exec(String(tk || ""));
  if (!m || +m[1] < now / 1000 || +m[1] > now / 1000 + GE_TTL + 60) return false;
  const want = await geSign([pc, type, beds, m[1]].join("|"));
  let diff = want.length ^ m[2].length; for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ m[2].charCodeAt(i % m[2].length);
  return diff === 0;
}
// Best-effort counters in Cloudflare's cache: true when `key` has been seen `max` times within `secs`.
async function geSeen(key, max, secs) {
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  if (!cache) return false;
  const rq = new Request("https://assuredestates.co.uk/__gr/ge/" + encodeURIComponent(key));
  let n = 0; try { const hit = await cache.match(rq); if (hit) n = parseInt(await hit.text(), 10) || 0; } catch (e) {}
  if (n >= max) return true;
  try { await cache.put(rq, new Response(String(n + 1), { headers: { "cache-control": "public, max-age=" + secs } })); } catch (e) {}
  return false;
}
const GE_T = { D: "detached", S: "semi-detached", T: "terraced", F: "flat" };
const geGbp = (n) => "\u00a3" + Math.round(n).toLocaleString("en-GB");
const geEsc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const geWhen = (m) => (m === 12 ? "the last 12 months" : m === 24 ? "the last two years" : "the last three years");
// The email itself: { subject, text, html }. o is what gvEstimate returns (with o.est set).
function geMail(o, type, beds) {
  const e = o.est, T = GE_T[type], D = o.pc.split(" ")[0], site = "https://assuredestates.co.uk";
  const home = (beds ? beds + " bedroom " : "") + T + " home at " + o.pc;
  const basis = "This is the middle price of " + e.n + " " + T + " homes" + (e.beds ? " with " + beds + (beds === "1" ? " bedroom" : " bedrooms") : "") + " sold within a quarter of a mile in " + geWhen(e.months) + ", with the range most of them sold within. It cannot see inside your home, so size, condition and the exact street can move it either way.";
  const comps = (e.comps || []).map((c) => { const d = new Date(c.date + "T12:00:00Z"); return [c.addr, d.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }) + (c.beds ? ", " + c.beds + " bed" : ""), geGbp(c.price)]; });
  const facts = [];
  if (o.asking) facts.push(o.asking.n + " " + T + " homes with " + o.asking.beds + (o.asking.beds === 1 ? " bedroom" : " bedrooms") + " are for sale within a quarter of a mile, asking " + geGbp(o.asking.lo) + (o.asking.hi > o.asking.lo ? " to " + geGbp(o.asking.hi) : "") + ". Asking prices are what sellers hope for, not what buyers paid.");
  if (o.market && o.market.forSale) facts.push("In " + o.market.area + " there are " + o.market.forSale + " homes for sale" + (o.market.sstc ? ", " + o.market.sstc + " of them already sold subject to contract" : "") + (o.market.perMonth ? ", and about " + o.market.perMonth + " sell each month" : "") + ".");
  const report = GR_REPORTS ? site + "/house-prices/" + D.toLowerCase() : site + "/price-guide";
  const foot = "You are getting this email because you asked for an instant valuation on assuredestates.co.uk. We have not added you to a mailing list. Reply to this email or call 0121 815 0208, Monday to Saturday, 8am to 6pm.";
  const legal = "Assured Estates is a trading name of Assured Estates Group Limited, company number 17612381. Registered office: Osbourne Suite, 2.08 Imperial and Whitehall, 23 Colmore Row, Birmingham, B3 2BS." + (o.src === "pd" ? " Sold prices from HM Land Registry and market figures supplied by PropertyData." : "") + " Contains HM Land Registry data \u00a9 Crown copyright and database right 2026, licensed under the Open Government Licence v3.0. An online estimate is a guide, not a formal valuation.";
  const subject = "Your instant valuation for " + o.pc;
  const text = ["Your instant valuation", "", "For a " + home + ".", "", "Estimate: " + geGbp(e.lo) + " to " + geGbp(e.hi), "Typical for similar homes nearby: about " + geGbp(e.mid), "", basis, ""]
    .concat(comps.length ? ["Recent " + T + " sales within a quarter of a mile:"].concat(comps.map((c) => "- " + c[0] + " (" + c[1] + "): " + c[2]), [""]) : [])
    .concat(facts.length ? facts.concat([""]) : [])
    .concat(["Turn this into a figure you can rely on: book a free valuation visit at " + site + "/sell#form", "Sold prices street by street in " + D + ": " + report, "", foot, "", legal]).join("\n");
  const p = (t, st) => '<p style="margin:0 0 14px;font-size:16px;line-height:1.55;color:#22262B' + (st || "") + '">' + t + "</p>";
  const html = '<div style="max-width:600px;margin:0 auto;padding:24px 20px;font-family:Arial,Helvetica,sans-serif;color:#22262B">'
    + '<p style="margin:0 0 18px;font-size:14px;letter-spacing:.12em;font-weight:bold;color:#22262B">ASSURED ESTATES</p>'
    + '<h1 style="margin:0 0 8px;font-size:24px;line-height:1.25;color:#12213F">Your instant valuation</h1>' + p("For a " + geEsc(home) + ".")
    + '<div style="margin:0 0 16px;padding:18px 20px;border:1px solid #D8DDE2;background:#F5F6F7"><p style="margin:0;font-size:30px;line-height:1.2;font-weight:bold;color:#12213F">' + geGbp(e.lo) + " to " + geGbp(e.hi) + '</p><p style="margin:6px 0 0;font-size:16px;color:#22262B">Typical for similar homes nearby: about ' + geGbp(e.mid) + "</p></div>"
    + p(geEsc(basis))
    + (comps.length ? '<h2 style="margin:22px 0 8px;font-size:18px;color:#12213F">Recent ' + T + ' sales within a quarter of a mile</h2><table role="presentation" style="width:100%;border-collapse:collapse;margin:0 0 16px">' + comps.map((c) => '<tr><td style="padding:9px 0;border-top:1px solid #E4E7EA;font-size:15px;line-height:1.4">' + geEsc(c[0]) + '<br><span style="font-size:13px;color:#5B5E66">' + geEsc(c[1]) + '</span></td><td style="padding:9px 0;border-top:1px solid #E4E7EA;font-size:15px;font-weight:bold;text-align:right;white-space:nowrap">' + c[2] + "</td></tr>").join("") + "</table>" : "")
    + facts.map((f) => p(geEsc(f))).join("")
    + '<p style="margin:22px 0 18px"><a href="' + site + '/sell#form" style="display:inline-block;padding:13px 22px;background:#12213F;color:#ffffff;font-size:16px;font-weight:bold;text-decoration:none">Book a free valuation visit</a></p>'
    + p('We look round, compare your home with the sales near it and send a written valuation within one working day of the visit. No obligation. See <a href="' + report + '" style="color:#1E3A6E">sold prices street by street in ' + D + "</a>.")
    + p(geEsc(foot), ";font-size:13px;color:#5B5E66") + p(geEsc(legal), ";font-size:12px;color:#5B5E66") + "</div>";
  return { subject, text, html };
}
async function geRoute(request) {
  const reply = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
  try {
    if (typeof RG_TS_SECRET !== "string" || typeof RG_SCRIPT !== "string" || typeof RG_KEY !== "string") return reply({ error: "off" }, 503);
    if (!/application\/json/i.test(request.headers.get("content-type") || "") || +(request.headers.get("content-length") || 0) > 2000) return reply({ error: "bad" }, 400);
    const d = await request.json(), now = Date.now();
    const email = String(d.email || "").trim(), type = String(d.type || ""), beds = String(d.beds || "");
    const v = String(d.postcode || "").toUpperCase().replace(/[^A-Z0-9]/g, ""), m = ENG_PC_RE.exec(v);
    if (!m || !GV_TYPES[type] || !/^([1-4]|5\+)$/.test(beds) || email.length > 120 || !/^[^@\s<>",;]+@[^@\s<>",;]+\.[a-z]{2,}$/i.test(email)) return reply({ error: "bad" }, 400);
    const pc = m[1] + " " + m[2];
    if (!(await geCheck(d.tk, pc, type, beds, now))) return reply({ error: "ticket" }, 403);
    if (await geSeen("t:" + String(d.tk).slice(-43), 1, GE_TTL + 120)) return reply({ error: "sent" }, 409);
    if (await geSeen("e:" + email.toLowerCase() + ":" + new Date(now).toISOString().slice(0, 10), 3, 86400)) return reply({ error: "limit" }, 429);
    const o = await gvEstimate(pc, type, beds, new Date(now));
    if (!o || !o.ok || !o.est) return reply({ error: "none" }, 404);
    const mail = geMail(o, type, beds);
    const r = await fetch(RG_SCRIPT, { method: "POST", redirect: "follow", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: RG_KEY, action: "mail", to: email, subject: mail.subject, text: mail.text, html: mail.html }) });
    const j = await r.json().catch(() => null);
    return j && j.ok ? reply({ ok: true }) : reply({ error: "send" }, 502);
  } catch (e) { return reply({ error: "server" }, 500); }
}
