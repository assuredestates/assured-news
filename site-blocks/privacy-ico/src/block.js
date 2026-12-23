// ---------- Privacy and cookie fixes (ICO check, 22 December 2026) ----------
// Thanby chose "Yes, all 8 changes" on 22 Dec 2026 (23:17 UTC) after the check of /privacy and /cookies against the
// ICO guidance (Claude Doc "Privacy notice check against ICO guidance"). This block is the LAST in the script, so it
// runs after every other block. It: serves the new /privacy and /cookies wording and a data-protection line on
// /complaints (legal), replaces "we never share" small print on forms (forms), loads the chat only when "Ask a
// question" is tapped, with a random ID (chat), stops visit statistics receiving the part of addresses after "?" and
// lets visitors turn statistics off (stats), and serves our fonts from our own site instead of Google, with no
// Google map pictures loading by themselves (google). Thread "Check website policies against ICO guidance".
// Source: site-blocks/privacy-ico in the assured-news repository.
// OFF SWITCH: set PI_ON to false. Parts can be switched off one by one in PI_PARTS.
const PI_ON = true;
const PI_PARTS = { legal: true, forms: true, chat: true, stats: true, google: true };
// Counts what each rule changed when a test harness sets globalThis.__piCounts = {}; does nothing on the live site.
function piCount(rule, n) { try { const c = globalThis.__piCounts; if (c && n) c[rule] = (c[rule] || 0) + n; } catch (e) {} }
// Replaces every copy of `from` with `to`, also inside the JSON page template of bundler pages (quotes as \" and
// slashes as \/ or \u002F there). Returns the new text; counts under `rule`.
function piRep(s, from, to, rule) {
  if (!s || !from) return s;
  let n = 0;
  const forms = [[from, to]];
  const esc = (x) => x.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  const e1 = [esc(from), esc(to)];
  if (e1[0] !== from) forms.push(e1);
  const e2 = [e1[0].replace(/\//g, "\\/"), e1[1].replace(/\//g, "\\/")];
  if (e2[0] !== e1[0]) forms.push(e2);
  const e3 = [e1[0].replace(/\//g, "\\u002F"), e1[1].replace(/\//g, "\\u002F")];
  if (e3[0] !== e1[0]) forms.push(e3);
  for (const [a, b] of forms) {
    if (s.indexOf(a) === -1) continue;
    const parts = s.split(a);
    n += parts.length - 1;
    s = parts.join(b);
  }
  piCount(rule, n);
  return s;
}
__PARTS__
function piHtml(html, path, url) {
  if (!html) return html;
  let s = html;
  if (PI_PARTS.legal) { try { s = piLegal(s, path, url); } catch (e) {} }
  if (PI_PARTS.forms) { try { s = piForms(s, path, url); } catch (e) {} }
  if (PI_PARTS.chat) { try { s = piChat(s, path, url); } catch (e) {} }
  if (PI_PARTS.stats) { try { s = piStats(s, path, url); } catch (e) {} }
  if (PI_PARTS.google) { try { s = piGoogle(s, path, url); } catch (e) {} }
  return s;
}
async function piRoute(request, url, env, ctx) {
  if (PI_PARTS.google) { const r = await piGoogleRoute(request, url, env, ctx); if (r) return r; }
  return null;
}
function piHeaders(h) {
  if (PI_PARTS.google) { try { piGoogleHeaders(h); } catch (e) {} }
  return h;
}
// /_po2/*.js files (browser variant; served immutable for a year): the forms part changes the W7 buyer panel text in
// the account script (piFormsAsset; /register asks for these files with "pi=1", so browsers fetch the changed copy).
// GET 200 only; any other file, or any failure, goes out exactly as it came.
async function piAsset(request, url, res) {
  if (!PI_PARTS.forms || request.method !== "GET" || res.status !== 200 || !res.body || res.headers.get("content-encoding")) return res;
  const p = url.pathname;
  if (p.indexOf("/_po2/") !== 0 || !/\.js$/.test(p) || (res.headers.get("content-type") || "").indexOf("javascript") === -1) return res;
  let text = null, out = null;
  try { text = await res.clone().text(); out = piFormsAsset(text, p); } catch (e) { return res; }
  if (typeof out !== "string" || out === text) return res;
  const hd = new Headers(res.headers); hd.delete("content-length"); hd.delete("etag");
  return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
}
async function piFetch(request, env, ctx, inner) {
  if (!PI_ON) return inner.fetch(request, env, ctx);
  let url = null;
  try { url = new URL(request.url); } catch (e) { return inner.fetch(request, env, ctx); }
  if (request.method === "GET" || request.method === "HEAD") {
    try { const own = await piRoute(request, url, env, ctx); if (own) return own; } catch (e) {}
  }
  // POST /register/submit from a page with the W8 tick box: the monthly list record names the W8 wording (forms part,
  // piFormsEnv; the request itself goes through untouched).
  let ienv = env;
  if (PI_PARTS.forms && request.method === "POST") { try { ienv = piFormsEnv(request, url, env); } catch (e) { ienv = env; } }
  const res = await inner.fetch(request, ienv, ctx);
  try {
    if (!res || (request.method !== "GET" && request.method !== "HEAD")) return res;
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("text/html")) return await piAsset(request, url, res);
    const hd = piHeaders(new Headers(res.headers));
    if (request.method === "HEAD" || (res.status !== 200 && res.status !== 404) || res.headers.get("content-encoding") || !res.body) {
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: hd });
    }
    let text = null;
    try {
      text = await res.text();
      const out = piHtml(text, url.pathname, url);
      if (out !== text) { hd.delete("content-length"); hd.delete("etag"); }
      return new Response(out, { status: res.status, statusText: res.statusText, headers: hd });
    } catch (e) {
      return text !== null ? new Response(text, { status: res.status, statusText: res.statusText, headers: res.headers }) : res;
    }
  } catch (e) { return res; }
}
export default Object.assign({}, PI_INNER, { fetch(request, env, ctx) { return piFetch(request, env, ctx, PI_INNER); } });
// ---------- end of Privacy and cookie fixes ----------
