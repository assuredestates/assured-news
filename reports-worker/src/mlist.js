// The monthly house price email: the list, sign-up, confirm, unsubscribe, change of area, and the monthly run.
//
// Only people who asked are on the list:
//   - they ticked the (unticked) marketing box on one of the main site's forms. The main site tells us, signed:
//       POST /house-prices/ml/add      -> on the list straight away
//   - or they used the sign-up box on a house price page. The main site checks the security test, then:
//       POST /house-prices/ml/signup   -> a confirm email first; on the list only once they press Confirm
//
//   GET  /house-prices/ml/confirm?h&s   page with a Confirm button (POST confirms; a link scanner opening the link does not)
//   GET  /house-prices/ml/stop?h&s      unsubscribe: page with an Unsubscribe button (POST unsubscribes; a link scanner
//                                       opening the link does not)
//   GET  /house-prices/ml/area?h&s      change my area (POST saves)
//   GET  /house-prices/ml/go?m&s        the office's preview link: page with a Send button (POST approves the month)
//   GET  /house-prices/ml/hold?m&s      the office's Hold link (POST holds the month)
//
// Kept in the KV store PD (nothing here is written to logs):
//   ml:<h>            a subscriber: email, first name, postcode district, town, where and when they asked, the
//                     wording they saw. Kept until they unsubscribe.
//   mp:<h>            a sign-up waiting for its Confirm press. 3 days at most.
//   mx:<h>            "this address unsubscribed": a hash only, kept so we never add it again.
//   mm:<latest>       the run for one month of figures (latest = last sale date in the figures, e.g. 20261130).
//   ms:<latest>:<h>   "this person has had this month's email". 45 days.
// <h> is a hash of the lower-case email address. Links are signed with the same key as the follow-up emails.

import { sign, verify } from "./followup.js";
import { monthlyMail } from "./monthly.js";

const enc = new TextEncoder();
const DAY = 86400;
export const ML_PENDING = 3 * DAY, ML_SENT_KEEP = 45 * DAY, ML_BATCH = 10, ML_SKEW = 300;
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
export const hashOf = async (email) => hex(await crypto.subtle.digest("SHA-256", enc.encode("ml:" + String(email).trim().toLowerCase()))).slice(0, 40);

// What each tick box or sign-up box said, word for word. A subscriber's record names the one they saw.
export const WORDING = {
  "news-v1": "Also email me occasional news, market updates and auction dates (optional)",
  "news-v2": "Also email me occasional news and market updates (optional)",
  "news-v3": "Also email me our monthly house price update for my area and occasional news (optional). Unsubscribe any time.",
  "account-v1": "Also send me occasional news and auction updates by email. You can stop these at any time.",
  "monthly-v1": "Email me a monthly update on house prices in my area (optional). One email a month, unsubscribe any time.",
  "signup-v1": "Get <town> house prices by email each month. One short email a month with the latest sold prices for <town> and your postcode, straight from HM Land Registry. Unsubscribe any time.",
};
const SOURCES = ["enquiry", "sell", "instant", "probate", "register", "contact", "account", "signup"];
const EMAIL = /^[^@\s<>",;]+@[^@\s<>",;]+\.[a-z]{2,}$/i;
const DIST = /^[A-Z]{1,2}[0-9][0-9A-Z]?$/, SLUG = /^[a-z0-9-]{2,40}$/;

// The postcode district in what was typed in a postcode box, or "" when it cannot be told.
// A district typed on its own counts: the sign-up box on a postcode report is filled in with it ("B14 "), and it
// used to be thrown away, so the monthly email had no B14 part. The half before the gap is the district, so the gap
// is read before it is taken out: "CV2 2" is CV2 (joined up it reads as CV22, which is Rugby's, not Coventry's).
// "B14", "B14 7", "B14 7A" and "B14 7AA" all give B14; a whole postcode typed with no gap gives its first half.
export function districtIn(text) {
  const parts = String(text || "").toUpperCase().split(/[^A-Z0-9]+/).filter(Boolean);
  if (parts.length && parts.length <= 2 && DIST.test(parts[0]) && (parts.length === 1 || /^[0-9][A-Z]{0,2}$/.test(parts[1]))) return parts[0];
  const dm = /^([A-Z]{1,2}[0-9][0-9A-Z]?)([0-9][A-Z]{2})$/.exec(parts.join(""));
  return dm ? dm[1] : "";
}

// Only these fields are kept, each checked. The first name is the only free text, and only letters survive.
export function clean(x) {
  if (!x || typeof x !== "object") return null;
  const e = String(x.e || "").trim();
  if (e.length > 120 || !EMAIL.test(e)) return null;
  const first = String(x.first || "").trim().split(/\s+/)[0].replace(/[^A-Za-z\u00C0-\u024F'-]/g, "").slice(0, 30);
  const d = districtIn(x.pc) || (DIST.test(String(x.d || "")) ? String(x.d) : "");
  const t = SLUG.test(String(x.t || "")) ? String(x.t) : "";
  const src = SOURCES.includes(x.src) ? x.src : null, w = WORDING[x.w] ? x.w : null;
  if (!src || !w) return null;
  return { e, first: first ? first[0].toUpperCase() + first.slice(1).toLowerCase() : "", d, t, src, w };
}

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });

// A signed message between the Workers: { ts, item: "<json text>", sig }. Big enough for a whole email.
export async function seal(env, item, now) {
  const ts = Math.floor(now / 1000), text = JSON.stringify(item);
  return JSON.stringify({ ts, item: text, sig: await sign(env, "ml|" + ts + "|" + text) });
}
export async function unseal(env, body, now, max = 2000) {
  if (!body || typeof body.item !== "string" || body.item.length > max || !Number.isFinite(+body.ts)) return null;
  if (Math.abs(now / 1000 - +body.ts) > ML_SKEW) return null;
  if (!(await verify(env, "ml|" + +body.ts + "|" + body.item, body.sig))) return null;
  try { return JSON.parse(body.item); } catch (e) { return null; }
}

export const link = async (env, base, what, h) => base + "/house-prices/ml/" + what + "?h=" + h + "&s=" + (await sign(env, "ml" + what + "|" + h));
const linkOk = async (env, what, url) => { const h = String(url.searchParams.get("h") || ""); return /^[0-9a-f]{40}$/.test(h) && (await verify(env, "ml" + what + "|" + h, url.searchParams.get("s"))) ? h : null; };

// Ticked box on a main site form: on the list now (unless that address unsubscribed before).
// `towns` (index.json's list) lets a buyer's "areas I'm looking in" pick their town when there is no postcode.
export async function add(env, req, now = Date.now(), towns = []) {
  if (!env.PD || !env.PROPERTYDATA_KEY) return json({ error: "off" }, 503);
  if (req.method !== "POST" || +(req.headers.get("content-length") || 0) > 3000) return json({ error: "bad" }, 400);
  const raw = await unseal(env, await req.json().catch(() => null), now);
  const x = clean(raw);
  if (!x || x.src === "signup") return json({ error: "bad" }, 403);
  if (!x.d && !x.t && raw.areas) x.t = townIn(String(raw.areas).slice(0, 200), towns);
  const h = await hashOf(x.e);
  if (await env.PD.get("mx:" + h)) return json({ ok: true, added: false, why: "stopped" });
  await keep(env, h, x, now);
  return json({ ok: true, added: true });
}
// The first of our towns named in a free-text list of areas ("Stoke, Lichfield" -> stoke-on-trent).
export function townIn(text, towns) {
  const T = " " + text.toLowerCase().replace(/[^a-z]+/g, " ") + " ";
  let best = null, at = Infinity;
  for (const t of towns) {
    const names = [t.name.toLowerCase().replace(/[^a-z]+/g, " ")];
    if (/-on-|-under-|-upon-/.test(t.slug)) names.push(t.name.toLowerCase().split(/[^a-z]+/)[0]);
    for (const n of names) { const i = T.indexOf(" " + n + " "); if (i >= 0 && i < at) { at = i; best = t.slug; } }
  }
  return best || "";
}
async function keep(env, h, x, now) {
  const old = await env.PD.get("ml:" + h, "json").catch(() => null);
  const at = new Date(now).toISOString();
  // A newer form keeps the newest area and name, and adds to the record of when and where they asked.
  const asked = ((old && old.asked) || []).concat([{ at, src: x.src, w: x.w }]).slice(-10);
  const rec = { e: x.e, first: x.first || (old && old.first) || "", d: x.d || (old && old.d) || "", t: x.t || (old && old.t) || "", since: (old && old.since) || at, asked };
  await env.PD.put("ml:" + h, JSON.stringify(rec));
  return rec;
}

// Sign-up box: the main site has checked the security test. We send a confirm email and wait for the press.
// `send(to, mail)` sends one email through the main site; it resolves true when it went.
export async function signup(env, req, base, send, now = Date.now()) {
  if (!env.PD || !env.PROPERTYDATA_KEY) return json({ error: "off" }, 503);
  if (req.method !== "POST" || +(req.headers.get("content-length") || 0) > 3000) return json({ error: "bad" }, 400);
  const x = clean(await unseal(env, await req.json().catch(() => null), now));
  if (!x || x.src !== "signup") return json({ error: "bad" }, 403);
  const h = await hashOf(x.e);
  // Track my home (track.js) saves the home as tp:<h> just before this. Its owner confirms by email even when the
  // address is already on the list, so nobody can attach a home to somebody else's monthly email.
  const tracking = await env.PD.get("tp:" + h, "json").catch(() => null);
  if (!tracking && (await env.PD.get("ml:" + h))) return json({ ok: true, state: "already" });
  // One confirm email per address a day. An address that unsubscribed before can ask again: only its own Confirm
  // press, from its own inbox, puts it back on the list.
  const waiting = await env.PD.get("mp:" + h, "json").catch(() => null);
  if (waiting && now - Date.parse(waiting.at) < DAY * 1000 && !(tracking && !waiting.tk)) return json({ ok: true, state: "sent" });
  await env.PD.put("mp:" + h, JSON.stringify({ ...x, ...(tracking ? { tk: 1, first: x.first || tracking.first || "" } : {}), at: new Date(now).toISOString() }), { expirationTtl: ML_PENDING });
  const url = await link(env, base, "confirm", h);
  const ok = await send(x.e, tracking ? trackConfirmMail(tracking, url) : confirmMail(x, url, base)).catch(() => false);
  return ok ? json({ ok: true, state: "sent" }) : json({ error: "send" }, 502);
}

export function trackConfirmMail(home, url) {
  const what = (home.home ? home.home + ", " : "") + home.pc;
  const subject = "Please confirm: track your home's value";
  const legal = "Assured Estates is a trading name of Assured Estates Group Limited, company number 17612381. Registered office: Osbourne Suite, 2.08 Imperial and Whitehall, 23 Colmore Row, Birmingham, B3 2BS.";
  const text = [subject, "", "Someone, we hope you, asked us to email the value of " + what + " once a month from assuredestates.co.uk, with local house prices.", "", "Confirm here: " + url, "", "If it was not you, ignore this email and you will not hear from us again.", "", legal].join("\n");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const f = "font-family:Inter,Arial,Helvetica,sans-serif;";
  const html = '<div style="max-width:560px;margin:0 auto;padding:24px 20px;' + f + 'color:#23262B">'
    + '<p style="margin:0 0 18px;font-size:17px;font-weight:700;letter-spacing:.2em">ASSURED<br><span style="font-size:12px;font-weight:400;letter-spacing:.42em;color:#F47B20">ESTATES</span></p>'
    + '<h1 style="margin:0 0 12px;font-size:23px;line-height:1.25">Confirm and we will track your home</h1>'
    + '<p style="margin:0 0 16px;font-size:16px;line-height:1.55">Someone, we hope you, asked us to email the value of <b>' + esc(what) + '</b> once a month from assuredestates.co.uk, with local house prices.</p>'
    + '<p style="margin:0 0 18px"><a href="' + esc(url) + '" style="display:inline-block;padding:13px 22px;background:#F47B20;color:#ffffff;font-size:16px;font-weight:700;text-decoration:none;border-radius:999px">Confirm and start tracking</a></p>'
    + '<p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#56606A">If it was not you, ignore this email and you will not hear from us again.</p>'
    + '<p style="margin:0;font-size:12px;line-height:1.5;color:#56606A">' + legal + '</p></div>';
  return { subject, text, html };
}

export function confirmMail(x, url, base) {
  const subject = "Please confirm your monthly house price email";
  const text = ["Please confirm your monthly house price email", "", "Someone, we hope you, asked for our monthly house price update to be sent to this address from assuredestates.co.uk.", "", "Confirm here: " + url, "",
    "If it was not you, ignore this email and you will not hear from us again.", "", "Assured Estates is a trading name of Assured Estates Group Limited, company number 17612381. Registered office: Osbourne Suite, 2.08 Imperial and Whitehall, 23 Colmore Row, Birmingham, B3 2BS."].join("\n");
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const f = "font-family:Inter,Arial,Helvetica,sans-serif;";
  const html = '<div style="max-width:560px;margin:0 auto;padding:24px 20px;' + f + 'color:#1E2328">'
    + '<p style="margin:0 0 18px;font-size:17px;font-weight:700;letter-spacing:.2em">ASSURED<br><span style="font-size:12px;font-weight:400;letter-spacing:.42em;color:#2F4558">ESTATES</span></p>'
    + '<h1 style="margin:0 0 12px;font-size:23px;line-height:1.25">Please confirm your monthly house price email</h1>'
    + '<p style="margin:0 0 16px;font-size:16px;line-height:1.55">Someone, we hope you, asked for our monthly house price update to be sent to this address from assuredestates.co.uk.</p>'
    + '<p style="margin:0 0 18px"><a href="' + esc(url) + '" style="display:inline-block;padding:13px 22px;background:#1E2328;color:#ffffff;font-size:16px;font-weight:700;text-decoration:none">Confirm my email</a></p>'
    + '<p style="margin:0 0 16px;font-size:15px;line-height:1.55;color:#56606A">If it was not you, ignore this email and you will not hear from us again.</p>'
    + '<p style="margin:0;font-size:12px;line-height:1.5;color:#56606A">Assured Estates is a trading name of Assured Estates Group Limited, company number 17612381. Registered office: Osbourne Suite, 2.08 Imperial and Whitehall, 23 Colmore Row, Birmingham, B3 2BS.</p></div>';
  return { subject, text, html };
}

// The Confirm button. GET only shows the button: true once the press (POST) has put them on the list.
export async function confirm(env, req, url, now = Date.now()) {
  if (!env.PD) return { state: "bad" };
  const h = await linkOk(env, "confirm", url);
  if (!h) return { state: "bad" };
  const p = await env.PD.get("mp:" + h, "json").catch(() => null);
  if (!p || !p.tk) { if (await env.PD.get("ml:" + h)) return { state: "done" }; }
  if (!p) return { state: "expired" };
  if (req.method !== "POST") return { state: "ask" };
  await env.PD.delete("mx:" + h);   // pressing Confirm from their own inbox is a fresh request
  const rec = await keep(env, h, clean(p), now);
  let tracker = null;
  if (p.tk) {
    const home = await env.PD.get("tp:" + h, "json").catch(() => null);
    if (home) { tracker = { ...home, since: new Date(now).toISOString() }; await env.PD.put("tk:" + h, JSON.stringify(tracker)); await env.PD.delete("tp:" + h); }
  }
  await env.PD.delete("mp:" + h);
  return { state: "done", tracker, h, e: rec.e, first: rec.first };
}

// What opening an unsubscribe link (GET) shows. Changes nothing. false = the link is not genuine; "ask" = show the
// Unsubscribe button; true = this address is already off the list (it pressed the button before and has not asked
// again since), so the page says so and does not ask a second time. If the store cannot be read just now, a genuine
// link still gets the button.
export async function stopState(env, url) {
  if (!env.PD) return false;
  const h = await linkOk(env, "stop", url);
  if (!h) return false;
  const off = async () => !!(await env.PD.get("mx:" + h)) && !(await env.PD.get("ml:" + h)) && !(await env.PD.get("mp:" + h));
  return (await off().catch(() => false)) ? true : "ask";
}
// The unsubscribe itself: index.js calls it for the press of the button (a POST), which is also what a mail
// program's own one-click unsubscribe sends. True when the link is genuine.
export async function stop(env, url) {
  if (!env.PD) return false;
  const h = await linkOk(env, "stop", url);
  if (!h) return false;
  await env.PD.put("mx:" + h, "1");
  await env.PD.delete("ml:" + h);
  await env.PD.delete("mp:" + h);
  await env.PD.delete("tk:" + h);
  await env.PD.delete("tp:" + h);
  return true;
}

// Change my area: GET shows the choice, POST saves it. `towns` is index.json's towns list.
export async function area(env, req, url, towns) {
  if (!env.PD) return { state: "bad" };
  const h = await linkOk(env, "area", url);
  if (!h) return { state: "bad" };
  const rec = await env.PD.get("ml:" + h, "json").catch(() => null);
  if (!rec) return { state: "gone" };
  if (req.method === "POST") {
    const f = await req.formData().catch(() => null);
    const t = String((f && f.get("t")) || ""), pc = String((f && f.get("pc")) || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    const dm = /^([A-Z]{1,2}[0-9][0-9A-Z]?)([0-9][A-Z]{2})?$/.exec(pc);
    if (t && !towns.some((x) => x.slug === t)) return { state: "ask", rec, bad: true };
    rec.t = t || rec.t; rec.d = pc ? (dm ? dm[1] : rec.d) : "";
    await env.PD.put("ml:" + h, JSON.stringify(rec));
    return { state: "saved", rec };
  }
  return { state: "ask", rec };
}

// ---- The monthly run ----
// Called now and then from ordinary page views (this Worker has no timer). One month's run goes:
//   1. new figures are out (index.json "latest" changed) and someone is on the list: a preview goes to the office
//      with a Send button and a Hold button. Nothing goes to customers yet.
//   2. the office presses Send (or, if ML_AUTO is "1", a day passes with no Hold): the month is approved.
//   3. from 10am UK time on the next Tuesday after the preview (or straight away if approval comes later), the
//      emails go out, ML_BATCH a run, one per person per month.
const ukParts = (ms) => Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", weekday: "short", hour: "numeric", hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric" }).formatToParts(new Date(ms)).map((p) => [p.type, p.value]));
// The first Tuesday 10:00 UK at or after `ms`.
export function nextTuesday10(ms) {
  for (let t = ms - (ms % 3600000); t < ms + 9 * DAY * 1000; t += 3600000) {
    const u = ukParts(t);
    if (u.weekday === "Tue" && +u.hour === 10 && t + 3599999 >= ms) return Math.max(t, ms);
  }
  return ms;
}
// Sending starts at the first Tuesday 10am UK time that is at least 20 hours after the preview went to the office.
export const sendFrom = (preview) => nextTuesday10(preview + 20 * 3600 * 1000);
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const monthName = (ms) => { const u = ukParts(ms); return MONTHS[+u.month - 1] + " " + u.year; };

// deps: { index, town(slug), district(D), news(slug), send(to, mail), office }
export async function run(env, base, deps, now = Date.now()) {
  const out = { step: "none", sent: 0, failed: 0 };
  if (!env.PD || !env.PROPERTYDATA_KEY || !deps.index || !deps.index.latest) return out;
  const latest = String(deps.index.latest), key = "mm:" + latest;
  const from = env.ML_FROM || deps.from;
  if (from && latest < String(from)) return { ...out, step: "not-yet" };   // first month to send
  let st = await env.PD.get(key, "json").catch(() => null);
  if (!st) {
    const first = ((await env.PD.list({ prefix: "ml:", limit: 1 })).keys || [])[0];
    if (!first) return out;                       // nobody on the list: nothing to do this month
    const sample = await env.PD.get(first.name, "json").catch(() => null);
    st = { latest, month: monthName(now), preview: now, approved: null, held: null, cursor: null, done: false, sent: 0, failed: 0 };
    const mail = await build(env, base, deps, sample, st.month, "preview");
    const total = await count(env);
    const intro = "PREVIEW for the office, not sent to anyone else. This month's house price email is ready for " + total + (total === 1 ? " person" : " people") + ". Below is the copy one of them would get.";
    const go = await link(env, base, "go", latest).then((u) => u.replace("?h=", "?m="));
    const hold = await link(env, base, "hold", latest).then((u) => u.replace("?h=", "?m="));
    const note = (env.ML_AUTO === "1" ? "It goes out by itself from 10am UK time next Tuesday unless you press Hold: " + hold : "Nothing goes until you press Send: " + go + "  (Hold: " + hold + ")");
    const ok = mail && (await deps.send(deps.office, { subject: "[Preview] " + mail.subject, text: intro + "\n" + note + "\n\n" + mail.text,
      html: '<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto 16px;padding:14px 16px;background:#FFF4D6;border:1px solid #E2C46B;color:#1E2328;font-size:15px;line-height:1.5"><b>' + intro + "</b><br>" + (env.ML_AUTO === "1" ? 'It goes out by itself from 10am UK time next Tuesday unless you press Hold. <a href="' + hold + '">Hold this month</a>' : '<a href="' + go + '" style="display:inline-block;margin:8px 8px 0 0;padding:10px 16px;background:#1E2328;color:#fff;text-decoration:none;font-weight:bold">Send to everyone</a><a href="' + hold + '">Hold this month</a>') + "</div>" + mail.html }).catch(() => false));
    if (!ok) return { ...out, step: "preview-failed" };
    await env.PD.put(key, JSON.stringify(st));
    return { ...out, step: "preview" };
  }
  if (st.done || st.held) return { ...out, step: st.done ? "done" : "held" };
  if (!st.approved && env.ML_AUTO === "1" && now - st.preview > DAY * 1000) st.approved = st.preview + DAY * 1000;
  if (!st.approved) return { ...out, step: "waiting" };
  if (now < sendFrom(st.preview)) return { ...out, step: "approved" };
  // Sending: ML_BATCH at most this run.
  const page = await env.PD.list({ prefix: "ml:", cursor: st.cursor || undefined, limit: 50 });
  for (const k of page.keys || []) {
    if (out.sent + out.failed >= ML_BATCH) break;
    const h = k.name.slice(3), mark = "ms:" + latest + ":" + h;
    if (await env.PD.get(mark)) continue;
    const rec = await env.PD.get(k.name, "json").catch(() => null);
    if (!rec || (await env.PD.get("mx:" + h))) continue;
    await env.PD.put(mark, "1", { expirationTtl: ML_SENT_KEEP });   // claim first: nobody gets two
    const mail = await build(env, base, deps, rec, st.month, h).catch(() => null);
    const ok = !!mail && (await deps.send(rec.e, mail).catch(() => false));
    ok ? out.sent++ : out.failed++;
  }
  st.sent += out.sent; st.failed += out.failed;
  if (out.sent + out.failed < ML_BATCH) { if (page.list_complete) st.done = true; else st.cursor = page.cursor; }
  await env.PD.put(key, JSON.stringify(st));
  return { ...out, step: st.done ? "done" : "sending" };
}

async function count(env) {
  let n = 0, cursor;
  do { const r = await env.PD.list({ prefix: "ml:", cursor, limit: 1000 }); n += (r.keys || []).length; cursor = r.list_complete ? null : r.cursor; } while (cursor);
  return n;
}

// One person's email. Their district's town if we have it, else the town they chose, else the biggest nearby report.
async function build(env, base, deps, rec, month, h) {
  if (!rec) return null;
  let district = rec.d ? await deps.district(rec.d).catch(() => null) : null;
  const slug = (district && district.town) || rec.t || "stoke-on-trent";
  const town = await deps.town(slug).catch(() => null);
  if (!town) return null;
  if (district && district.town !== town.slug) district = null;
  const hh = h === "preview" ? "0".repeat(40) : h;
  const since = new Date(rec.since || Date.now()).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });
  let home = null;
  if (deps.home) home = await deps.home(h === "preview" ? null : h, rec).catch(() => null);
  return monthlyMail({ town, district, base, month, home, news: (await deps.news(slug).catch(() => [])) || [],
    sub: { first: rec.first || "", since, stop: await link(env, base, "stop", hh), change: await link(env, base, "area", hh) } });
}

// The office's Send and Hold buttons. GET shows the button, POST does it.
export async function office(env, req, url, what, now = Date.now()) {
  const m = String(url.searchParams.get("m") || "");
  if (!env.PD || !/^\d{8}$/.test(m) || !(await verify(env, "ml" + what + "|" + m, url.searchParams.get("s")))) return { state: "bad" };
  const st = await env.PD.get("mm:" + m, "json").catch(() => null);
  if (!st) return { state: "bad" };
  const total = await count(env);
  if (req.method !== "POST") return { state: "ask", st, total };
  if (what === "go") { st.approved = now; st.held = null; } else st.held = now;
  await env.PD.put("mm:" + m, JSON.stringify(st));
  return { state: what === "go" ? "approved" : "held", st, total, from: sendFrom(st.preview) };
}
