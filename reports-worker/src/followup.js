// One follow-up email, a week after an instant valuation, for visitors who ticked the box asking for it.
//
// The main site's Worker has no storage and no timer, so this Worker keeps the short list (KV binding PD) and
// hands each email back to the main site when it is due. The main site builds and sends the email itself.
//
//   POST /house-prices/fu/add    from the main site only (signed): remember one follow-up
//   GET  /house-prices/fu/stop   the unsubscribe link in the emails (signed): a page with one Unsubscribe button
//   POST /house-prices/fu/stop   the press of that button: stop it, and never add that address again
//   run()                        called now and then from ordinary page views: sends what is due
//
// What is kept, and for how long:
//   fu:<due day>:<id>  email address, postcode, type, bedrooms and the estimate. Removed when sent; 14 days at most.
//   fp:<hash>          which fu: entry belongs to an address (so unsubscribe can remove it). 14 days at most.
//   fe:<hash>          "this address has had its one follow-up booked". 30 days, so nobody gets two.
//   fx:<hash>          "this address unsubscribed". Kept, as a hash only, so we never email it a follow-up again.
// Both Workers hold the secret PROPERTYDATA_KEY; a key made from it signs the messages between them and the
// unsubscribe links. Nothing here is written to logs.

const enc = new TextEncoder();
const DAY = 86400;
export const FU_DELAY = 7 * DAY, FU_KEEP = 14 * DAY, FU_ONCE = 30 * DAY, FU_SKEW = 300, FU_TRIES = 3, FU_BATCH = 3;
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const dayOf = (secs) => new Date(secs * 1000).toISOString().slice(0, 10).replace(/-/g, "");

export async function sign(env, text) {
  const k = await crypto.subtle.importKey("raw", enc.encode("fu1:" + env.PROPERTYDATA_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64(await crypto.subtle.sign("HMAC", k, enc.encode(text)));
}
export async function verify(env, text, sig) {
  if (!env.PROPERTYDATA_KEY || typeof sig !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(sig)) return false;
  const want = await sign(env, text);
  let diff = 0; for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}
export const hashOf = async (email) => hex(await crypto.subtle.digest("SHA-256", enc.encode("fu:" + String(email).trim().toLowerCase()))).slice(0, 40);

const EMAIL = /^[^@\s<>",;]+@[^@\s<>",;]+\.[a-z]{2,}$/i, PC = /^[A-Z]{1,2}[0-9][0-9A-Z]? [0-9][A-Z]{2}$/;
// Only these fields are ever kept or passed on, each checked: nothing the visitor typed freely.
export function clean(x) {
  if (!x || typeof x !== "object") return null;
  const e = String(x.e || "").trim(), pc = String(x.pc || ""), t = String(x.t || ""), b = String(x.b || "");
  const num = (v, lo, hi) => Number.isFinite(+v) && +v >= lo && +v <= hi;
  if (e.length > 120 || !EMAIL.test(e) || !PC.test(pc) || !/^[DSTF]$/.test(t) || !/^([1-4]|5\+)$/.test(b)) return null;
  if (!num(x.lo, 1000, 5e7) || !num(x.hi, 1000, 5e7) || +x.hi < +x.lo || !num(x.n, 1, 500) || ![12, 24, 36].includes(+x.m)) return null;
  return { e, pc, t, b, lo: Math.round(+x.lo), hi: Math.round(+x.hi), n: Math.round(+x.n), m: +x.m };
}

const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });

// A signed message between the two Workers: { ts, item: "<json text>", sig } where sig covers ts and the text.
export async function seal(env, item, now) {
  const ts = Math.floor(now / 1000), text = JSON.stringify(item);
  return JSON.stringify({ ts, item: text, sig: await sign(env, ts + "|" + text) });
}
export async function unseal(env, body, now) {
  if (!body || typeof body.item !== "string" || body.item.length > 1500 || !Number.isFinite(+body.ts)) return null;
  if (Math.abs(now / 1000 - +body.ts) > FU_SKEW) return null;
  if (!(await verify(env, +body.ts + "|" + body.item, body.sig))) return null;
  try { return JSON.parse(body.item); } catch (e) { return null; }
}

export async function add(env, req, now = Date.now()) {
  if (!env.PD || !env.PROPERTYDATA_KEY) return json({ error: "off" }, 503);
  if (req.method !== "POST" || +(req.headers.get("content-length") || 0) > 3000) return json({ error: "bad" }, 400);
  const item = clean(await unseal(env, await req.json().catch(() => null), now));
  if (!item) return json({ error: "bad" }, 403);
  const h = await hashOf(item.e);
  if (await env.PD.get("fx:" + h)) return json({ ok: true, booked: false, why: "stopped" });
  if (await env.PD.get("fe:" + h)) return json({ ok: true, booked: false, why: "have" });
  const due = Math.floor(now / 1000) + FU_DELAY, id = hex(crypto.getRandomValues(new Uint8Array(8)));
  const key = "fu:" + dayOf(due) + ":" + id;
  await env.PD.put(key, JSON.stringify({ ...item, h, due, tries: 0 }), { expirationTtl: FU_KEEP });
  await env.PD.put("fp:" + h, key, { expirationTtl: FU_KEEP });
  await env.PD.put("fe:" + h, "1", { expirationTtl: FU_ONCE });
  return json({ ok: true, booked: true });
}

export const stopUrl = async (env, base, h) => base + "/house-prices/fu/stop?h=" + h + "&s=" + (await sign(env, "stop|" + h));

// Is this a genuine unsubscribe link? Changes nothing. Opening the link (GET) only shows a page with one button:
// many company mail systems open every link in an email to scan it, and that must not unsubscribe anyone.
export async function stopCheck(env, url) {
  const h = String(url.searchParams.get("h") || "");
  return !!env.PD && /^[0-9a-f]{40}$/.test(h) && (await verify(env, "stop|" + h, url.searchParams.get("s")));
}
// What opening the link (GET) shows. Changes nothing. false = not genuine; "ask" = show the Unsubscribe button;
// true = this address has already stopped the follow-up, so the page says so and does not ask a second time.
// If the store cannot be read just now, a genuine link still gets the button.
export async function stopState(env, url) {
  if (!(await stopCheck(env, url))) return false;
  return (await env.PD.get("fx:" + url.searchParams.get("h")).catch(() => null)) ? true : "ask";
}
// The unsubscribe itself: index.js calls it for the press of the button (a POST), which is also what a mail
// program's own one-click unsubscribe sends. True when the link is genuine.
export async function stop(env, url) {
  const h = String(url.searchParams.get("h") || "");
  if (!(await stopCheck(env, url))) return false;
  await env.PD.put("fx:" + h, "1");
  const key = await env.PD.get("fp:" + h);
  if (key && /^fu:\d{8}:[0-9a-f]{16}$/.test(key)) await env.PD.delete(key);
  await env.PD.delete("fp:" + h);
  return true;
}

// Sends what is due: at most FU_BATCH emails a run. `send(body)` posts the sealed message to the main site and
// resolves true when the email went. An entry that fails is tried again on a later run, FU_TRIES times in all.
export async function run(env, base, send, now = Date.now()) {
  const out = { sent: 0, failed: 0 };
  if (!env.PD || !env.PROPERTYDATA_KEY) return out;
  const secs = Math.floor(now / 1000), today = dayOf(secs);
  const keys = ((await env.PD.list({ prefix: "fu:", limit: 50 })).keys || []).map((k) => k.name).filter((k) => k.slice(3, 11) <= today).sort();
  for (const key of keys) {
    if (out.sent + out.failed >= FU_BATCH) break;
    const v = await env.PD.get(key, "json").catch(() => null);
    if (!v || !clean(v) || !v.h) { await env.PD.delete(key); continue; }
    if (v.due > secs) continue;
    if (await env.PD.get("fx:" + v.h)) { await env.PD.delete(key); await env.PD.delete("fp:" + v.h); continue; }
    // Claim it first, so two runs at the same moment do not both send it.
    if (await env.PD.get("fc:" + key)) continue;
    await env.PD.put("fc:" + key, "1", { expirationTtl: 600 });
    let ok = false;
    try { ok = await send(await seal(env, { ...clean(v), stop: await stopUrl(env, base, v.h) }, now)); } catch (e) { ok = false; }
    if (ok || (v.tries || 0) + 1 >= FU_TRIES) { await env.PD.delete(key); await env.PD.delete("fp:" + v.h); }
    else await env.PD.put(key, JSON.stringify({ ...v, tries: (v.tries || 0) + 1 }), { expirationTtl: FU_KEEP });
    ok ? out.sent++ : out.failed++;
  }
  return out;
}
