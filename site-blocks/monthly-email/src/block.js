// ---------- Monthly email (December 2026) ----------
// The monthly house price email (thread "Send monthly market email to enquirers"). The list, the emails and the
// monthly run live in the house price pages' Worker (assured-reports, binding REPORTS, files mlist.js and
// monthly.js); this block is the main site's part:
//   1. an unticked box "Email me a monthly update on house prices in my area" on the enquiry form that sits on
//      almost every page, the /sell form, the probate form and step 2 of /instant-valuation. A small script adds
//      marketing=monthly-<form> to that form's /register/submit post when the box is ticked, so the Website
//      registrations sheet shows it like the other forms' boxes.
//   2. after /register/submit has gone through, anyone who ticked a marketing box (this one, or the existing
//      "occasional news, market updates" boxes on /register and /contact) is added to the list (signed message).
//   3. POST /register/monthly: the sign-up box on the house price pages. Security check (Turnstile), then the
//      house price pages' Worker sends a confirm email.
//   4. POST /__ml/send: one email from the house price pages' Worker, sent through the same Google Apps Script as
//      the other website emails (from admin@, replies to enquiries@). Signed; anything else is refused.
//   5. /privacy: the consent line names the monthly house price update.
// Messages between the two Workers are signed with a key made from PROPERTYDATA_KEY, which both hold.
// OFF SWITCH: ME_ON = false. Nothing else needs undoing.
const ME_ON = true;
const ME_WORDS = "Email me a monthly update on house prices in my area (optional). One email a month, unsubscribe any time.";
const ME_PRIV_OLD = "<li>To send you new listings, auction catalogues and news: <b>consent</b>";
const ME_PRIV_NEW = "<li>To send you new listings, auction catalogues, news and a monthly house price update for your area: <b>consent</b>";
const meEsc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const meTick = (src, extra) => '<label class="me-tick" style="display:flex!important;flex-direction:row!important;gap:10px!important;align-items:flex-start!important;font-weight:400!important;font-size:14.5px!important;line-height:1.45!important;color:#1E2328!important;margin:4px 0 6px!important;cursor:pointer;text-align:left' + (extra || "") + '"><input type="checkbox" data-me value="monthly-' + src + '" style="width:18px!important;height:18px!important;min-height:0!important;margin:2px 0 0!important;padding:0!important;flex:none!important;accent-color:#2F4558;box-shadow:none!important"><span>' + meEsc(ME_WORDS) + "</span></label>";
// The same text as it sits inside the JSON copy that bundler pages rebuild themselves from.
const meJson = (html) => JSON.stringify(html).slice(1, -1).replace(/<\//g, "<\\u002F");
// Bundler pages rebuild the page from that copy and set each inline style through the style object, which drops
// any declaration marked !important (seen live 21 Dec 2026: the box lost its layout on /sell and the probate page).
// Their copy of the box carries plain declarations instead, which still win over the form's own rules.
const meTickB = (src, extra) => meTick(src, extra).replace(/!important/g, "");
// Remembers the last tick box state on submit, and adds it to that form's post to /register/submit.
const ME_SHIM = '<script id="me-shim">(function(){if(window.__meOn)return;window.__meOn=1;var last=null;function rec(f){var b=f&&f.querySelector&&f.querySelector("input[data-me]");last=b?{on:b.checked,v:b.value,t:Date.now()}:null;}document.addEventListener("submit",function(e){rec(e.target);},true);document.addEventListener("click",function(e){var t=e.target&&e.target.closest&&e.target.closest("button,input[type=submit]");if(t)rec(t.form||t.closest("form"));},true);var F=window.fetch;if(!F)return;window.fetch=function(u,o){try{if(last&&last.on&&Date.now()-last.t<180000&&o&&o.body){var s=String(u);if(s.indexOf("/register/submit")===0&&typeof FormData!=="undefined"&&o.body instanceof FormData){if(!o.body.has("marketing"))o.body.append("marketing",last.v);last=null;}else if(s.indexOf("/instant-valuation/email")===0&&typeof o.body==="string"&&last.v==="monthly-instant"){var j=JSON.parse(o.body);if(j&&typeof j==="object"&&!("me" in j)){j.me=last.v;o.body=JSON.stringify(j);}last=null;}}}catch(x){}return F.apply(this,arguments);};})();</script>';

const ME_B64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
async function meSign(env, text) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode("fu1:" + env.PROPERTYDATA_KEY), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return ME_B64(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(text)));
}
async function meSeal(env, item) { const ts = Math.floor(Date.now() / 1000), text = JSON.stringify(item); return JSON.stringify({ ts, item: text, sig: await meSign(env, "ml|" + ts + "|" + text) }); }
async function meUnseal(env, body, max) {
  if (!body || typeof body.item !== "string" || body.item.length > max || !Number.isFinite(+body.ts) || typeof body.sig !== "string") return null;
  if (Math.abs(Date.now() / 1000 - +body.ts) > 300) return null;
  const want = await meSign(env, "ml|" + +body.ts + "|" + body.item);
  if (want.length !== body.sig.length) return null;
  let d = 0; for (let i = 0; i < want.length; i++) d |= want.charCodeAt(i) ^ body.sig.charCodeAt(i);
  if (d) return null;
  try { return JSON.parse(body.item); } catch (e) { return null; }
}
const meJsonOut = (o, s) => new Response(JSON.stringify(o), { status: s || 200, headers: { "content-type": "application/json", "cache-control": "no-store", "x-robots-tag": "noindex" } });
const ME_EMAIL = /^[^@\s<>",;]+@[^@\s<>",;]+\.[a-z]{2,}$/i;
async function meReports(env, path, body) {
  if (!env || !env.REPORTS || !env.PROPERTYDATA_KEY) return null;
  const r = await Promise.race([env.REPORTS.fetch("https://assuredestates.co.uk" + path, { method: "POST", headers: { "content-type": "application/json" }, body }), new Promise((done) => setTimeout(() => done(null), 4000))]);
  return r ? r.json().catch(() => null) : null;
}

// 2. After a form has gone through: add the person if they ticked a marketing box.
async function meSubmit(request, env, ctx, inner) {
  let fd = null;
  try { fd = await request.clone().formData(); } catch (e) { fd = null; }
  const res = await inner.fetch(request, env, ctx);
  try {
    const v = fd ? String(fd.get("marketing") || "") : "";
    if (!v || !res.ok) return res;
    const j = await res.clone().json().catch(() => null);
    const email = String(fd.get("email") || "").trim();
    if (!j || !j.ok || !ME_EMAIL.test(email) || email.length > 120) return res;
    const form = String(fd.get("form") || ""), ref = (() => { try { return new URL(request.headers.get("referer") || "").pathname; } catch (e) { return ""; } })();
    let src, w;
    const m = /^monthly-(enquiry|sell|instant|probate)$/.exec(v);
    if (m) { src = m[1]; w = "monthly-v1"; }
    else if (ref.startsWith("/contact")) { src = "contact"; w = "news-v2"; }
    else { src = "register"; w = form === "auction" ? "news-v2" : "news-v1"; }
    const item = { e: email, first: String(fd.get("name") || "").slice(0, 60), pc: String(fd.get("postcode") || "").slice(0, 10), areas: String(fd.get("areas") || "").slice(0, 200), src, w };
    const job = meSeal(env, item).then((body) => meReports(env, "/house-prices/ml/add", body)).catch(() => null);
    if (ctx && ctx.waitUntil) ctx.waitUntil(job); else await job;
  } catch (e) {}
  return res;
}

// 2b. Step 2 of the instant valuation posts JSON to /instant-valuation/email; the script above adds "me" to it when
// the monthly box was ticked. The original request goes through untouched (its handler reads only its own fields).
async function meIv(request, env, ctx, inner) {
  let body = null;
  try { body = JSON.parse(await request.clone().text()); } catch (e) { body = null; }
  const res = await inner.fetch(request, env, ctx);
  try {
    if (!body || body.me !== "monthly-instant" || !res.ok) return res;
    const j = await res.clone().json().catch(() => null);
    const email = String(body.email || "").trim();
    if (!j || !j.ok || !ME_EMAIL.test(email) || email.length > 120) return res;
    const item = { e: email, first: "", pc: String(body.postcode || "").slice(0, 10), areas: "", src: "instant", w: "monthly-v1" };
    const job = meSeal(env, item).then((b) => meReports(env, "/house-prices/ml/add", b)).catch(() => null);
    if (ctx && ctx.waitUntil) ctx.waitUntil(job); else await job;
  } catch (e) {}
  return res;
}

// 3. The sign-up box on the house price pages.
async function meSignup(request, env) {
  try {
    if (+(request.headers.get("content-length") || 0) > 20000) return meJsonOut({ error: "bad" }, 400);
    const fd = await request.formData();
    if (String(fd.get("website") || "")) return meJsonOut({ ok: true, state: "sent" });   // the hidden box only robots fill in
    const email = String(fd.get("email") || "").trim(), pc = String(fd.get("postcode") || "").trim().slice(0, 10), t = String(fd.get("t") || "");
    if (!ME_EMAIL.test(email) || email.length > 120 || !/^[a-z0-9-]{2,40}$/.test(t)) return meJsonOut({ error: "Please check the email address." }, 400);
    const v = new FormData();
    v.append("secret", RG_TS_SECRET); v.append("response", String(fd.get("cf-turnstile-response") || ""));
    const ip = request.headers.get("cf-connecting-ip"); if (ip) v.append("remoteip", ip);
    const ts = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: v }).then((r) => r.json()).catch(() => null);
    if (!ts || !ts.success) return meJsonOut({ error: "check" }, 403);
    const j = await meReports(env, "/house-prices/ml/signup", await meSeal(env, { e: email, pc, t, src: "signup", w: "signup-v1" }));
    return j && j.ok ? meJsonOut({ ok: true, state: j.state }) : meJsonOut({ error: "send" }, 502);
  } catch (e) { return meJsonOut({ error: "server" }, 500); }
}

// 4. One email from the house price pages' Worker.
async function meRelay(request, env) {
  try {
    if (!env || !env.PROPERTYDATA_KEY || typeof RG_SCRIPT !== "string" || typeof RG_KEY !== "string") return meJsonOut({ error: "off" }, 503);
    if (+(request.headers.get("content-length") || 0) > 200000) return meJsonOut({ error: "bad" }, 400);
    const x = await meUnseal(env, await request.json().catch(() => null), 180000);
    if (!x || !ME_EMAIL.test(String(x.to || "")) || typeof x.subject !== "string" || x.subject.length > 200 || typeof x.text !== "string" || typeof x.html !== "string") return meJsonOut({ error: "bad" }, 403);
    const r = await fetch(RG_SCRIPT, { method: "POST", redirect: "follow", headers: { "content-type": "application/json" }, body: JSON.stringify({ key: RG_KEY, action: "mail", to: x.to, subject: x.subject, text: x.text, html: x.html }) });
    const j = await r.json().catch(() => null);
    return j && j.ok ? meJsonOut({ ok: true }) : meJsonOut({ error: "send" }, 502);
  } catch (e) { return meJsonOut({ error: "server" }, 500); }
}

// 1 and 5: the page changes. Each one only when its exact marker is there; otherwise the page is left alone.
function meHtml(html, path) {
  let out = html, n = 0;
  const swap = (a, b) => { if (out.includes(a)) { out = out.split(a).join(b); n++; } };
  // the enquiry form on (almost) every page, and its copy inside bundler pages
  const gfA = '<div class="gf-ts"></div>', gfB = meJson(gfA);
  swap(gfA, meTick("enquiry") + gfA);
  swap(gfB, meJson(meTickB("enquiry")) + gfB);
  // /sell and the probate auction page (bundler pages: the form is in both copies)
  if (path === "/sell" || path === "/probate-property-auction") {
    const src = path === "/sell" ? "sell" : "probate";
    out = out.replace(/<button style="width:100%;margin-top:1[46]px;background:#2F4558;[^"<>]*">Request my free valuation<\/button>/g, (b) => { n++; return meTickB(src, ";margin-top:14px") + b; });
    out = out.replace(/<button style=\\"width:100%;margin-top:1[46]px;background:#2F4558;[^"<>\\]*\\">Request my free valuation<\\u002Fbutton>/g, (b) => { n++; return meJson(meTickB(src, ";margin-top:14px")) + b; });
  }
  // step 2 of the instant valuation, under the one-week follow-up box
  if (path === "/instant-valuation") swap('<input class="lb-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="lb-ts" id="iv-ts"></div>', meTick("instant", ";font-size:15px!important;margin:0 0 16px!important") + '<input class="lb-hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><div class="lb-ts" id="iv-ts"></div>');
  if (path === "/privacy") swap(ME_PRIV_OLD, ME_PRIV_NEW);
  // the small script, once, wherever a box went in (and on /glossary, whose head the house price pages borrow)
  if ((out.includes("data-me value=") || path === "/glossary") && !out.includes('id="me-shim"') && out.includes("</head>")) out = out.replace("</head>", () => ME_SHIM + "</head>");
  return n || out !== html ? out : null;
}

async function meFetch(request, env, ctx, inner) {
  if (!ME_ON) return inner.fetch(request, env, ctx);
  const url = new URL(request.url), path = url.pathname.replace(/\/+$/, "") || "/";
  if (request.method === "POST") {
    if (path === "/register/monthly") return meSignup(request, env);
    if (path === "/__ml/send") return meRelay(request, env);
    if (path === "/register/submit") return meSubmit(request, env, ctx, inner);
    if (path === "/instant-valuation/email") return meIv(request, env, ctx, inner);
    return inner.fetch(request, env, ctx);
  }
  if (request.method !== "GET") return inner.fetch(request, env, ctx);
  const res = await inner.fetch(request, env, ctx);
  if (!res || res.status !== 200 || !(res.headers.get("content-type") || "").includes("text/html") || res.headers.get("content-encoding")) return res;
  let html = null;
  try {
    html = await res.text();
    const out = meHtml(html, path);
    if (!out) return new Response(html, { status: res.status, statusText: res.statusText, headers: res.headers });
    const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
    return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
  } catch (e) { return html !== null ? new Response(html, { status: res.status, statusText: res.statusText, headers: res.headers }) : inner.fetch(request, env, ctx); }
}
export default Object.assign({}, ME_INNER, { fetch(request, env, ctx) { return meFetch(request, env, ctx, ME_INNER); } });
// ---------- end of Monthly email ----------
