// ---------- Valuation reply: an instant thank-you email to everyone who asks for a valuation (25 Dec 2026) ----------
// Thanby, 25 Dec 2026: "an automatic email and WhatsApp message to everyone who asks for a valuation, sent within minutes".
// Wraps /register/submit. The original handler runs first and does everything it did before (spam check, sheet row,
// email to enquiries@). Only when it answers ok for a seller form is one email sent to the address the visitor typed,
// through the same Apps Script "mail" action as the other website emails (replies go to enquiries@).
// Not sent for: lettings enquiries, the first step of /instant-valuation (they see their estimate and can have it
// emailed), more than one a day to the same address. VR_ON = false switches it off.
const VR_ON = true;
const VR_SITE = "https://assuredestates.co.uk";
const VR_WA = "441218150208";
const vrEsc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const vrClean = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
// Which reply, if any: "val" (valuation visit), "auc" (auction appraisal) or "" (no email).
function vrKind(f) {
  const notes = String(f.notes || ""), all = (notes + " " + (f.address || "") + " " + (f.route || "")).toLowerCase();
  if (/\blettings?\b|landlord|\bto let\b|\brent(al|ing)?\b|tenan/.test(all)) return "";
  if (/^instant online valuation:/i.test(notes)) return "";
  return /auction/.test(String(f.route || "").toLowerCase()) || /auction appraisal|probate auction/.test(all) ? "auc" : "val";
}
// The email: { subject, text, html }. Only the first name, address, postcode and call time come from the visitor;
// each is cleaned, cut short and escaped.
function vrMail(f, kind) {
  const first = vrClean(f.name, 40).split(" ")[0].replace(/^./, (c) => c.toUpperCase());
  const pc = vrClean(f.postcode, 9).toUpperCase(), addr = vrClean(f.address, 80);
  const place = addr ? addr + (pc && addr.toUpperCase().indexOf(pc) < 0 ? ", " + pc : "") : (pc ? "your property at " + pc : "your property");
  const flat = pc.replace(/\s/g, ""), district = /^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(flat) ? flat.slice(0, -3) : "";
  const when = vrClean(f.call_time, 40);
  const what = kind === "auc" ? "a free auction appraisal" : "a free valuation";
  const wa = "https://wa.me/" + VR_WA + "?text=" + encodeURIComponent("Hi, I've just asked for " + what + " of " + place + " on your website.");
  const subject = kind === "auc" ? "We've got your auction appraisal request" : "We've got your valuation request";
  const steps = kind === "auc"
    ? ["We call you to talk through the property and agree a time to see it.", "We look round and compare it with recent auction and open market sales nearby.", "You get a written appraisal with a suggested guide price and reserve. No obligation."]
    : ["We call you to agree a time for your free visit, Monday to Saturday, 8am to 6pm.", "We look round and compare your home with recent sales nearby.", "You get a written valuation within 72 hours of the visit. No obligation."];
  const lead = "Thanks for asking us for " + what + " of " + place + ". We have your request and will call you" + (when ? " (you said the best time is " + when.toLowerCase() + ")" : "") + " to arrange a visit.";
  const links = [["/book-a-valuation", "Choose a visit time online"], [district ? "/house-prices/" + district.toLowerCase() : "/price-guide", "Sold prices" + (district ? " in " + district : " near you")], [kind === "auc" ? "/auctions" : "/how-we-market", kind === "auc" ? "How our auctions work" : "How we market your home"], ["/fees", "Our fees"]];
  const foot = "You are getting this email because you asked for " + what + " on assuredestates.co.uk. This is a one-off email" + (f.marketing === "yes" ? "." : " and we have not added you to a mailing list.") + " If you did not ask for this, reply and let us know.";
  const legal = "Assured Estates is a trading name of Assured Estates Group Limited, company number 17612381. Registered office: Osbourne Suite, 2.08 Imperial and Whitehall, 23 Colmore Row, Birmingham, B3 2BS.";
  const text = [(first ? "Hi " + first + "," : "Hello,"), "", lead, "", "What happens next"].concat(steps.map((s, i) => (i + 1) + ". " + s), ["",
    "Prefer to pick a time yourself? " + VR_SITE + "/book-a-valuation", "Questions? Call 0121 815 0208 or WhatsApp us: " + wa, "", "While you wait:"],
    links.slice(1).map((l) => "- " + l[1] + ": " + VR_SITE + l[0]), ["", "Assured Estates", "Estate agency and property auction house for Staffordshire and the Midlands", "", foot, "", legal]).join("\n");
  const p = (t, st) => '<p style="margin:0 0 14px;font-size:16px;line-height:1.55;color:#23262B' + (st || "") + '">' + t + "</p>";
  const btn = (href, label, bg, fg) => '<a href="' + vrEsc(href) + '" style="display:inline-block;margin:0 8px 10px 0;padding:13px 20px;background:' + bg + ";color:" + fg + ';font-size:16px;font-weight:bold;text-decoration:none;border-radius:2px">' + label + "</a>";
  const html = '<div style="max-width:600px;margin:0 auto;padding:24px 20px;font-family:Arial,Helvetica,sans-serif;color:#23262B;background:#ffffff">'
    + '<p style="margin:0 0 22px;font-size:14px;letter-spacing:.14em;font-weight:bold;color:#23262B;line-height:1.2">ASSURED<br>ESTATES</p>'
    + '<h1 style="margin:0 0 14px;font-size:26px;line-height:1.25;color:#23262B;font-family:Georgia,serif;font-weight:normal">' + (first ? "Thanks, " + vrEsc(first) + "." : "Thank you.") + " We've got your request.</h1>"
    + p(vrEsc(lead))
    + '<div style="margin:6px 0 18px;padding:18px 20px;background:#FBF7F2;border-left:4px solid #F47B20"><p style="margin:0 0 10px;font-size:13px;letter-spacing:.12em;font-weight:bold;color:#B4500B">WHAT HAPPENS NEXT</p>'
    + steps.map((s, i) => '<p style="margin:0 0 8px;font-size:16px;line-height:1.5;color:#23262B"><b style="color:#B4500B">' + (i + 1) + ".</b> " + vrEsc(s) + "</p>").join("") + "</div>"
    + '<p style="margin:0 0 12px">' + btn(VR_SITE + "/book-a-valuation", "Choose a visit time online", "#F47B20", "#23262B") + btn(wa, "WhatsApp us", "#25D366", "#ffffff") + "</p>"
    + p('Or call <a href="tel:+441218150208" style="color:#B4500B;font-weight:bold">0121 815 0208</a>, Monday to Saturday, 8am to 6pm.')
    + '<p style="margin:22px 0 8px;font-size:13px;letter-spacing:.12em;font-weight:bold;color:#23262B">WHILE YOU WAIT</p>'
    + links.slice(1).map((l) => '<p style="margin:0 0 8px;font-size:16px"><a href="' + VR_SITE + l[0] + '" style="color:#B4500B">' + vrEsc(l[1]) + "</a></p>").join("")
    + '<p style="margin:24px 0 16px;padding-top:16px;border-top:1px solid #E6E1DA;font-size:15px;line-height:1.5;color:#23262B"><b>Assured Estates</b><br>Estate agency and property auction house for Staffordshire and the Midlands</p>'
    + p(vrEsc(foot), ";font-size:13px;color:#5B5E66") + p(vrEsc(legal), ";font-size:12px;color:#5B5E66") + "</div>";
  return { subject, text, html };
}
// Best-effort: one reply per address per day (Cloudflare cache; geSeen-style).
async function vrOnce(email) {
  const cache = typeof caches !== "undefined" && caches.default ? caches.default : null;
  if (!cache) return false;
  const day = new Date().toISOString().slice(0, 10);
  const rq = new Request(VR_SITE + "/__vr/sent/" + encodeURIComponent(email.toLowerCase() + ":" + day));
  try { if (await cache.match(rq)) return true; await cache.put(rq, new Response("1", { headers: { "cache-control": "public, max-age=90000" } })); } catch (e) {}
  return false;
}
async function vrSend(fd) {
  try {
    if (typeof RG_SCRIPT !== "string" || typeof RG_KEY !== "string") return;
    const f = {}; ["name", "email", "address", "postcode", "route", "notes", "call_time", "marketing"].forEach((k) => { f[k] = String(fd.get(k) || ""); });
    const email = f.email.trim();
    if (email.length > 120 || !/^[^@\s<>",;]+@[^@\s<>",;]+\.[a-z]{2,}$/i.test(email)) return;
    const kind = vrKind(f); if (!kind) return;
    if (await vrOnce(email)) return;
    const m = vrMail(f, kind);
    const r = await fetch(RG_SCRIPT, { method: "POST", redirect: "follow", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: RG_KEY, action: "mail", to: email, subject: m.subject, text: m.text, html: m.html }) });
    if (!r.ok) console.log("vr mail " + r.status);
  } catch (e) { console.log("vr " + String(e)); }
}
// When it goes live, the line-start `export default ` of the block before this one becomes `const VR_INNER = `.
// Object.assign keeps the inner handler's other parts (such as scheduled) working.
export default Object.assign({}, VR_INNER, {
  async fetch(request, env, ctx) {
    if (VR_ON && request.method === "POST" && new URL(request.url).pathname === "/register/submit") {
      let fd = null; try { fd = await request.clone().formData(); } catch (e) {}
      const res = await VR_INNER.fetch(request, env, ctx);
      if (fd && String(fd.get("form") || "") === "seller" && res.status === 200) {
        try { const j = await res.clone().json(); if (j && j.ok) { const job = vrSend(fd); if (ctx && ctx.waitUntil) ctx.waitUntil(job); else await job; } } catch (e) {}
      }
      return res;
    }
    return VR_INNER.fetch(request, env, ctx);
  },
});
