// PI_ONLY=google node build.mjs && node test/google-unit.mjs
// Unit tests for the google part: Link header filtering, /fonts/ae/* and /_po2/*.css routes, HTML rules on small
// fixtures (plain HTML and the escaped JSON page copy of bundler pages), idempotency, the whole Worker path.
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { loadBlock } from "../harness/load.mjs";

const FONTS = new URL("../../../site-assets/fonts/", import.meta.url);
const DIST = new URL("../dist/only-google.js", import.meta.url);
const GOOGLE_CSS = process.env.PI_G_GOOGLE_CSS || "/home/user/pi/work/google/gfonts/css2-chrome.css"; // Google's reply to Chrome, saved 22 Dec 2026
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) pass++; else { fail++; console.log("FAIL", name, extra === undefined ? "" : extra); } };
const sha = (b) => createHash("sha256").update(Buffer.from(b)).digest("hex");

// stand-in inner Worker: HTML pages, /_po2/ files and a 404
const PO2CSS = "header a{min-height:32px}@font-face{font-family:Montserrat;font-style:normal;font-weight:400 800;font-display:swap;src:url(https://fonts.gstatic.com/s/montserrat/v31/JTUSjIg1_i6t8kCHKm459WdhyyTh89ZNpQ.woff2);unicode-range:U+0100-02BA}@font-face{font-family:Montserrat;src:url(https://fonts.gstatic.com/s/montserrat/v31/JTUSjIg1_i6t8kCHKm459WlhyyTh89Y.woff2)}.x{color:red}";
const LIVE_LINK = '<https://fonts.googleapis.com>; rel="preconnect", </_po2/gf-css.23c5e07f032d~gl-css.344ea952e1be.css>; rel=preload; as=style, </_po2/rs-css.ddb0afb2fa4f.css>; rel=preload; as=style, </_po2/po2-css.0d6d9638545e.css>; rel=preload; as=style, </_po2/bhh1z7x.38751d886a6c~ae-h4-css.e59c4b08ffa5~ae-foot-css.8454d5e2e845~byotml1.432a3e32387d~ae-hdr.562c6249cf03~ae-mobile.2d62191d454a.css>; rel=preload; as=style, </_po2/ae-wa-green.3f2f93ad0c9f.css>; rel=preload; as=style';
const innerSeen = [];
let PAGE = "";
const inner = async (req) => {
  const u = new URL(req.url); innerSeen.push(u.pathname + u.search);
  if (u.pathname.startsWith("/_po2/") && u.pathname.endsWith(".css")) return new Response(PO2CSS, { headers: { "content-type": "text/css; charset=utf-8", "cache-control": "public, max-age=31536000, immutable", "content-length": String(PO2CSS.length), etag: '"abc"' } });
  if (u.pathname.startsWith("/_po2/")) return new Response("console.log(1)", { headers: { "content-type": "text/javascript" } });
  if (u.pathname === "/page") return new Response(PAGE, { headers: { "content-type": "text/html; charset=utf-8", link: LIVE_LINK, "content-length": String(PAGE.length), etag: '"p"' } });
  return new Response("not found", { status: 404, headers: { "content-type": "text/html; charset=utf-8" } });
};
const B = await loadBlock(inner, DIST);
const req = (p, m = "GET") => new Request("https://assuredestates.co.uk" + p, { method: m });
const ctx = { waitUntil() {}, passThroughOnException() {} };

// ---------- Link header ----------
{
  const h = B.piHeaders(new Headers({ link: LIVE_LINK }));
  const v = h.get("link");
  ok(v.indexOf("fonts.googleapis") === -1, "link: Google preconnect dropped", v);
  ok((v.match(/<\/_po2\//g) || []).length === 5, "link: the five /_po2/ preloads kept", v);
  ok(v.indexOf("ae-mobile.2d62191d454a.css?pig=1>; rel=preload; as=style") !== -1, "link: header-font stylesheet preload gets pig=1", v);
  ok(v.indexOf("rs-css.ddb0afb2fa4f.css?pig=1>; rel=preload") !== -1 && (v.match(/\.css\?pig=1>/g) || []).length === 5, "link: every /_po2/ stylesheet preload gets pig=1 (round 2)", v);
  ok(B.piHeaders(new Headers({ link: v })).get("link") === v, "link: idempotent");
  const h2 = B.piHeaders(new Headers({ link: "<https://fonts.gstatic.com>; rel=preconnect; crossorigin, <https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap>; rel=preload; as=style" }));
  ok(h2.get("link") === null, "link: header with only Google entries removed", h2.get("link"));
  const odd = '<https://example.com/a,b>; rel=preload; as=image; title="x, <y>", <//fonts.gstatic.com>; rel=dns-prefetch, <https://fonts.googleapis.com.example.net/x>; rel=preconnect, </x.css>; rel=preload; as=style';
  const v3 = B.piHeaders(new Headers({ link: odd })).get("link");
  ok(v3 === '<https://example.com/a,b>; rel=preload; as=image; title="x, <y>", <https://fonts.googleapis.com.example.net/x>; rel=preconnect, </x.css>; rel=preload; as=style', "link: commas inside <> and quotes, protocol-relative Google entry, look-alike host kept", v3);
  const h4 = new Headers({ "content-type": "text/html" });
  ok(B.piHeaders(h4).get("link") === null && B.piHeaders(h4).get("content-type") === "text/html", "link: no Link header, nothing changes");
  const h5 = B.piHeaders(new Headers({ link: "</x/rs-css.ddb0afb2fa4f.css>; rel=preload; as=style, </_po2/a.js>; rel=preload; as=script" }));
  ok(h5.get("link") === "</x/rs-css.ddb0afb2fa4f.css>; rel=preload; as=style, </_po2/a.js>; rel=preload; as=script", "link: unrelated header untouched (no Google, no /_po2/ stylesheet)", h5.get("link"));
  const h6 = B.piHeaders(new Headers({ link: "</_po2/rs-css.d3e69873b516.css>; rel=preload; as=style" }));
  ok(h6.get("link") === "</_po2/rs-css.d3e69873b516.css?pig=1>; rel=preload; as=style", "link: /_po2/ stylesheet alone gets pig=1", h6.get("link"));
}

// ---------- /fonts/ae/site.css ----------
{
  const r = await B.piRoute(req("/fonts/ae/site.css?v=1"), new URL("https://assuredestates.co.uk/fonts/ae/site.css?v=1"), {}, ctx);
  const css = await r.text();
  ok(r.status === 200 && /^text\/css/.test(r.headers.get("content-type")), "site.css: 200 text/css");
  ok(r.headers.get("cache-control") === "public, max-age=31536000, immutable", "site.css?v=1: immutable", r.headers.get("cache-control"));
  ok(!/googleapis|gstatic/.test(css), "site.css: no Google address");
  // compare with Google's own reply to Chrome: same faces (family, style, weight, display, range) for latin + latin-ext
  const faces = (s) => [...s.matchAll(/\/\* ([a-z-]+) \*\/\s*@font-face \{([^}]*)\}/g)].map((m) => ({ sub: m[1], b: m[2] }))
    .filter((f) => f.sub === "latin" || f.sub === "latin-ext")
    .map((f) => f.sub + "|" + f.b.replace(/src: url\([^)]*\)/, "src:URL").replace(/\s+/g, " ").trim());
  const g = faces(readFileSync(GOOGLE_CSS, "utf8")), o = faces(css);
  ok(g.length === 12 && JSON.stringify(g) === JSON.stringify(o), "site.css: same 12 faces as Google's latin/latin-ext faces, same order", JSON.stringify([g.length, o.length]));
  // the file each face uses is the same file Google's face uses
  const gUrls = [...readFileSync(GOOGLE_CSS, "utf8").matchAll(/\/\* (latin(?:-ext)?) \*\/\s*@font-face \{[^}]*?url\(([^)]+)\)/g)].map((m) => m[2]);
  const oUrls = [...css.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
  let same = gUrls.length === oUrls.length;
  for (let i = 0; same && i < gUrls.length; i++) {
    const want = sha(readFileSync(new URL(oUrls[i].replace("/fonts/ae/", ""), FONTS)));
    const gf = readFileSync("/home/user/pi/work/google/fontdl/" + { "UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa25L7W0Q5n-wU": "inter-latin-ext", UcC73FwrK3iLTeHuS_nVMrMxCp50SjIa1ZL7W0Q5nw: "inter-latin", t5tmIRoYMoaYG0WEOh7HwMeR3TDPr7GEch8jrg: "gilda-display-latin-ext", t5tmIRoYMoaYG0WEOh7HwMeR3T7Pr7GEch8: "gilda-display-latin" }[gUrls[i].split("/").pop().replace(".woff2", "")] + ".woff2");
    same = sha(gf) === want;
  }
  ok(same, "site.css: every face points at a byte-identical copy of Google's file");
  const r2 = await B.piRoute(req("/fonts/ae/site.css"), new URL("https://assuredestates.co.uk/fonts/ae/site.css"), {}, ctx);
  ok(r2.headers.get("cache-control") === "public, max-age=3600", "site.css without ?v: one hour");
  const r3 = await B.piRoute(req("/fonts/ae/site.css?v=1", "HEAD"), new URL("https://assuredestates.co.uk/fonts/ae/site.css?v=1"), {}, ctx);
  ok(r3.status === 200 && (await r3.text()) === "", "site.css HEAD: no body");
}

// ---------- /fonts/ae/rs.css (round 2: the Restyle block's DM Sans + Fraunces) ----------
{
  const RS_CSS = process.env.PI_G_RS_CSS || "/home/user/pi/work/main-r2/gfonts/css2-rs-chrome.css"; // Google's reply to Chrome, saved 23 Dec 2026
  const r = await B.piRoute(req("/fonts/ae/rs.css?v=1"), new URL("https://assuredestates.co.uk/fonts/ae/rs.css?v=1"), {}, ctx);
  const css = await r.text();
  ok(r.status === 200 && /^text\/css/.test(r.headers.get("content-type")) && r.headers.get("cache-control") === "public, max-age=31536000, immutable", "rs.css?v=1: 200 text/css immutable");
  ok(!/googleapis|gstatic/.test(css), "rs.css: no Google address");
  const faces = (t) => [...t.matchAll(/\/\* ([a-z-]+) \*\/\s*@font-face \{([^}]*)\}/g)].map((m) => ({ sub: m[1], b: m[2] }))
    .filter((f) => f.sub === "latin" || f.sub === "latin-ext")
    .map((f) => f.sub + "|" + f.b.replace(/src: url\([^)]*\)/, "src:URL").replace(/\s+/g, " ").trim());
  const gt = readFileSync(RS_CSS, "utf8");
  const g = faces(gt), o = faces(css);
  ok(g.length === 4 && JSON.stringify(g) === JSON.stringify(o), "rs.css: same 4 faces as Google's latin/latin-ext faces (DM Sans 300 700, Fraunces 300 600), same order", JSON.stringify([g, o]));
  const gUrls = [...gt.matchAll(/\/\* (latin(?:-ext)?) \*\/\s*@font-face \{[^}]*?url\(([^)]+)\)/g)].map((m) => m[2]);
  const oUrls = [...css.matchAll(/url\(([^)]+)\)/g)].map((m) => m[1]);
  let same = gUrls.length === 4 && gUrls.length === oUrls.length;
  for (let i = 0; same && i < gUrls.length; i++) {
    const dl = "/home/user/pi/work/main-r2/gfonts/" + gUrls[i].replace("https://fonts.gstatic.com/s/", "").replace(/\//g, "_");
    same = sha(readFileSync(dl)) === sha(readFileSync(new URL(oUrls[i].replace("/fonts/ae/", ""), FONTS)));
  }
  ok(same, "rs.css: every face points at a byte-identical copy of the file Google's face uses");
  const r2 = await B.piRoute(req("/fonts/ae/rs.css"), new URL("https://assuredestates.co.uk/fonts/ae/rs.css"), {}, ctx);
  ok(r2.headers.get("cache-control") === "public, max-age=3600", "rs.css without ?v: one hour");
  const r3 = await B.piRoute(req("/fonts/ae/site.css?v=1"), new URL("https://assuredestates.co.uk/fonts/ae/site.css?v=1"), {}, ctx);
  ok((await r3.text()).indexOf("DM Sans") === -1, "site.css stays Gilda Display + Inter (other Workers' pages use it)");
}

// ---------- /fonts/ae/*.woff2 ----------
const ALL = ["gilda-display-v20-latin-ext.woff2", "gilda-display-v20-latin.woff2", "inter-v21-latin-ext.woff2", "inter-v21-latin.woff2", "montserrat-v31-latin-ext.woff2", "montserrat-v31-latin.woff2",
  "dm-sans-v17-latin-ext.woff2", "dm-sans-v17-latin.woff2", "fraunces-v40-latin-ext.woff2", "fraunces-v40-latin.woff2"];
{
  const realFetch = globalThis.fetch;
  const fetched = [];
  // stand-in for fonts.gstatic.com / raw.githubusercontent.com: serves the repository copies by Google file id
  const byId = {};
  const src = readFileSync(new URL("../src/google.js", import.meta.url), "utf8");
  for (const m of src.matchAll(/"([a-z0-9-]+\.woff2)": \{ g: "([^"]+)"/g)) byId[m[2].split("/").pop()] = m[1];
  globalThis.fetch = async (u) => {
    fetched.push(String(u));
    const s = String(u);
    let name = null;
    if (s.startsWith("https://fonts.gstatic.com/s/")) name = byId[s.split("/").pop().replace(".woff2", "")];
    if (s.startsWith("https://raw.githubusercontent.com/assuredestates/assured-news/")) name = s.split("/").pop();
    if (!name) return new Response("no", { status: 404 });
    return new Response(readFileSync(new URL(name, FONTS)), { status: 200 });
  };
  for (const f of ALL) {
    const r = await B.piRoute(req("/fonts/ae/" + f), new URL("https://assuredestates.co.uk/fonts/ae/" + f), {}, ctx);
    const b = Buffer.from(await r.arrayBuffer());
    ok(r.status === 200 && r.headers.get("content-type") === "font/woff2", "font " + f + ": 200 font/woff2", r.status);
    ok(r.headers.get("cache-control") === "public, max-age=31536000, immutable", "font " + f + ": immutable");
    ok(sha(b) === sha(readFileSync(new URL(f, FONTS))), "font " + f + ": same bytes as site-assets/fonts");
  }
  const embedded = (src.match(/b64: "[A-Za-z0-9+/=]+"/g) || []).length;
  ok(fetched.length === ALL.length - embedded && fetched.every((u) => u.startsWith("https://fonts.gstatic.com/s/") || u.startsWith("https://raw.githubusercontent.com/assuredestates/assured-news/")), "fonts: only the not-embedded files are fetched, from our repository (PI_FONT_SHA) or, while that is empty, Google's address", fetched.join(" "));
  // second request comes from memory
  const before = fetched.length;
  await B.piRoute(req("/fonts/ae/inter-v21-latin-ext.woff2"), new URL("https://assuredestates.co.uk/fonts/ae/inter-v21-latin-ext.woff2"), {}, ctx);
  ok(fetched.length === before, "fonts: kept in memory after the first fetch");
  // with PI_FONT_SHA filled: the repository copy at that commit is used first; a wrong file is refused
  const dir = mkdtempSync(tmpdir() + "/pig-");
  const t = readFileSync(DIST, "utf8").replace(/const PI_FONT_SHA = "[0-9a-f]*";/, 'const PI_FONT_SHA = "0123456789abcdef0123456789abcdef01234567";');
  writeFileSync(dir + "/b.js", t);
  const B2 = await loadBlock(inner, dir + "/b.js");
  fetched.length = 0;
  const r = await B2.piRoute(req("/fonts/ae/montserrat-v31-latin.woff2"), new URL("https://assuredestates.co.uk/fonts/ae/montserrat-v31-latin.woff2"), {}, ctx);
  ok(r.status === 200 && fetched[0] === "https://raw.githubusercontent.com/assuredestates/assured-news/0123456789abcdef0123456789abcdef01234567/site-assets/fonts/montserrat-v31-latin.woff2" && fetched.length === 1, "fonts: PI_FONT_SHA set -> repository copy at that commit", fetched.join(" "));
  const B3 = await loadBlock(inner, dir + "/b.js");
  globalThis.fetch = async (u) => { fetched.push(String(u)); return new Response("not a font", { status: 200 }); };
  fetched.length = 0;
  const r4 = await B3.piRoute(req("/fonts/ae/montserrat-v31-latin-ext.woff2"), new URL("https://assuredestates.co.uk/fonts/ae/montserrat-v31-latin-ext.woff2"), {}, ctx);
  ok(r4.status === 503 && fetched.length === 2, "fonts: wrong bytes from both sources -> 503 (not cached)", r4.status + " " + fetched.join(" "));
  globalThis.fetch = realFetch;
  const r5 = await B.piRoute(req("/fonts/ae/nope.woff2"), new URL("https://assuredestates.co.uk/fonts/ae/nope.woff2"), {}, ctx);
  ok(r5.status === 404, "fonts: unknown file -> 404");
  const r6 = await B.piRoute(req("/fonts/ae/inter-v21-latin.woff2", "HEAD"), new URL("https://assuredestates.co.uk/fonts/ae/inter-v21-latin.woff2"), {}, ctx);
  ok(r6.status === 200 && r6.headers.get("content-length") === "48260" && (await r6.text()) === "", "fonts: HEAD has length, no body");
  const r7 = await B.piRoute(req("/fonts/ae/__proto__"), new URL("https://assuredestates.co.uk/fonts/ae/__proto__"), {}, ctx);
  ok(r7.status === 404, "fonts: __proto__ -> 404");
}

// ---------- /_po2/*.css ----------
{
  innerSeen.length = 0;
  const u = "/_po2/bhh1z7x.38751d886a6c~ae-hdr.562c6249cf03.css?pig=1";
  const r = await B.worker.fetch(req(u), {}, ctx);
  const t = await r.text();
  ok(innerSeen[0] === "/_po2/bhh1z7x.38751d886a6c~ae-hdr.562c6249cf03.css", "po2: inner asked without pig", innerSeen[0]);
  ok(t.indexOf("gstatic") === -1 && t.indexOf("url(/fonts/ae/montserrat-v31-latin-ext.woff2)") !== -1 && t.indexOf("url(/fonts/ae/montserrat-v31-latin.woff2)") !== -1, "po2: Montserrat addresses now ours", t.slice(0, 300));
  ok(r.headers.get("content-length") === null && r.headers.get("etag") === null && r.headers.get("cache-control") === "public, max-age=31536000, immutable", "po2: length/etag dropped, cache kept");
  const r2 = await B.worker.fetch(req("/_po2/bhh1z7x.38751d886a6c.css"), {}, ctx);
  ok((await r2.text()).indexOf("gstatic") === -1, "po2: also rewritten when asked without pig (old pages)");
  const r3 = await B.worker.fetch(req("/_po2/b16mst4e.da81d5a4f777.js?amf=6ei0u"), {}, ctx);
  ok((await r3.text()) === "console.log(1)", "po2: scripts untouched");
  const r4 = await B.worker.fetch(req("/_po2/x.css", "HEAD"), {}, ctx);
  ok(r4.status === 200, "po2: HEAD passes");
}

// ---------- HTML rules ----------
const GF = "https://fonts.googleapis.com/css2?family=Gilda+Display&family=Inter:wght@300;400;500;600;700&display=swap";
const MS1 = "https://fonts.gstatic.com/s/montserrat/v31/JTUSjIg1_i6t8kCHKm459WdhyyTh89ZNpQ.woff2";
const RSF = "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..600&family=DM+Sans:opsz,wght@9..40,300..700&display=swap";
const SM = "https://maps.googleapis.com/maps/api/staticmap?center=Drayton%20Road&amp;zoom=17&amp;size=640x400&amp;key=K";
const head = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="dns-prefetch" href="//fonts.gstatic.com"><link rel="stylesheet" href="/_po2/bhh1z7x.38751d886a6c~ae-hdr.562c6249cf03.css"><link rel="stylesheet" href="/_po2/rs-css.ddb0afb2fa4f.css"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="preload" as="style" href="${GF}" onload="this.onload=null;this.rel='stylesheet'"><noscript><link href="${GF}" rel="stylesheet"></noscript><style>header a{min-height:32px}@font-face{font-family:Montserrat;src:url(${MS1})}@import url("${GF}");</style><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Roboto&display=swap">` +
  `<link rel="preload" as="style" href="${RSF}" onload="this.onload=null;this.rel='stylesheet'"><noscript><link href="${RSF}" rel="stylesheet"></noscript>` +
  `<style id="rs-css">@font-face { font-family: 'Inter'; src: url(https://fonts.gstatic.com/s/dmsans/v17/rP2Hp2ywxg089UriCZOIHTWEBlw.woff2) format('woff2'); } @font-face { font-family: 'Gilda Display'; src: url(https://fonts.gstatic.com/s/fraunces/v40/6NU78FyLNQOQZAnv9bYEvDiIdE9Ea92uemAk_WBq8U_9v0c2Wa0KxC9TeP2Xz5c.woff2) format('woff2'); }</style>`;
const esc = (s) => JSON.stringify(s).slice(1, -1).replace(/<\//g, "<\\u002F");
const sold = `<div class="rs-map rs-mapx" data-map="https://www.google.com/maps/embed/v1/place?key=K&amp;q=Drayton" data-sv="https://www.google.com/maps/embed/v1/streetview?key=K"><img class="rs-map-img" src="${SM}" alt="Map of the area around Drayton Road" loading="lazy" width="640" height="400"><span class="rs-map-ring" aria-hidden="true"></span><div class="rs-map-btns"><button type="button" class="rs-chip" data-rs-map="map">Open map</button><button type="button" class="rs-chip" data-rs-map="sv">Street View</button></div></div><p class="rs-map-small">Shows the street, not the exact house.</p>`;
const band = `<div class="rs-map" data-map="https://www.google.com/maps/embed/v1/place?key=K&amp;q=Stafford"><div class="rs-map-btns"><button type="button" class="hx-btn" data-rs-map="map"><span>Show map</span></button></div><p class="rs-map-small">The map comes from Google and loads only when you ask for it.</p></div>`;
const band2 = `<div class="rs-map" data-map="https://www.google.com/maps/embed/v1/place?key=K&amp;q=Lichfield"><div class="rs-map-btns"><button type="button" class="hx-btn" data-rs-map="map"><span>Show map</span></button></div></div>`;
PAGE = `<!DOCTYPE html><html class="rs"><head>${head}</head><body>${sold}${band}${band2}<script type="__bundler/template">"${esc("<!DOCTYPE html><html><head>" + head + "</head><body>" + sold + "</body></html>")}"</script></body></html>`;
{
  globalThis.__piCounts = {};
  const out = B.piHtml(PAGE, "/sold/x", new URL("https://assuredestates.co.uk/sold/x"));
  const c = globalThis.__piCounts; globalThis.__piCounts = null;
  const tpl = JSON.parse(out.match(/<script type="__bundler\/template">([\s\S]*?)<\/script>/)[1]);
  const outer = out.split('<script type="__bundler/template">')[0];
  for (const [name, s] of [["page", outer], ["JSON copy", tpl]]) {
    ok(!/fonts\.gstatic\.com|maps\.googleapis\.com/.test(s), name + ": no gstatic / static maps left");
    ok((s.match(/fonts\.googleapis\.com/g) || []).length === 1 && s.indexOf("family=Roboto") !== -1, name + ": only the unknown Roboto link is left (counted, not ours to serve)");
    ok(s.indexOf('<link rel="preload" as="style" href="/fonts/ae/site.css?v=1" onload="this.onload=null;this.rel=\'stylesheet\'">') !== -1, name + ": preload + onload swap points at our CSS");
    ok(s.indexOf('<noscript><link href="/fonts/ae/site.css?v=1" rel="stylesheet"></noscript>') !== -1, name + ": noscript points at our CSS");
    ok(s.indexOf("preconnect") === -1 && s.indexOf("dns-prefetch") === -1, name + ": preconnect / dns-prefetch removed");
    ok(s.indexOf("src:url(/fonts/ae/montserrat-v31-latin-ext.woff2)") !== -1, name + ": Montserrat @font-face ours");
    ok(s.indexOf('@import url("/fonts/ae/site.css?v=1")') !== -1, name + ": @import ours");
    ok(s.indexOf('href="/_po2/bhh1z7x.38751d886a6c~ae-hdr.562c6249cf03.css?pig=1"') !== -1 && s.indexOf('href="/_po2/rs-css.ddb0afb2fa4f.css?pig=1"') !== -1, name + ": every /_po2/ stylesheet gets pig=1 (round 2)");
    ok(s.indexOf('<link rel="preload" as="style" href="/fonts/ae/rs.css?v=1" onload="this.onload=null;this.rel=\'stylesheet\'">') !== -1 && s.indexOf('<noscript><link href="/fonts/ae/rs.css?v=1" rel="stylesheet"></noscript>') !== -1, name + ": Restyle link (Fraunces + DM Sans) points at rs.css");
    ok(s.indexOf("font-family: 'Inter'; src: url(/fonts/ae/dm-sans-v17-latin.woff2)") !== -1 && s.indexOf("font-family: 'Gilda Display'; src: url(/fonts/ae/fraunces-v40-latin.woff2)") !== -1, name + ": Restyle @font-face files ours");
    ok(s.indexOf('<span class="rs-map-img pi-map-ph" aria-hidden="true"></span>') !== -1 && s.indexOf("<img") === -1, name + ": static map picture -> placeholder");
    ok(s.indexOf('<button type="button" class="rs-chip" data-rs-map="sv">Street View</button><span class="pi-gm-note"><span>Loads Google Maps, which may set cookies.</span></span></div>') !== -1, name + ": W21 note under the sold-page buttons");
    ok(s.indexOf('data-map="https://www.google.com/maps/embed/v1/place?key=K&amp;q=Drayton" data-sv=') !== -1, name + ": map/Street View addresses kept for the buttons");
  }
  ok(outer.indexOf('<p class="rs-map-small">Loads Google Maps, which may set cookies.</p></div>') !== -1 && outer.indexOf("The map comes from Google") === -1, "town band: note replaces the old sentence");
  ok(outer.indexOf('Lichfield"><div class="rs-map-btns"><button type="button" class="hx-btn" data-rs-map="map"><span>Show map</span></button></div><p class="rs-map-small">Loads Google Maps, which may set cookies.</p></div>') !== -1, "town band without a note: note added under the button");
  ok((outer.match(/id="pi-g-css"/g) || []).length === 1 && outer.indexOf('<style id="pi-g-css">') < outer.indexOf("</head>"), "placeholder/note style added once, in <head>");
  ok(c["google.unknown.link"] === 2 && !c["google.unknown.gstatic"], "counts: the Roboto link counted as unknown in both copies", JSON.stringify(c));
  ok(c["google.left"] === 2, "counts: google.left = the 2 Roboto links", c["google.left"]);
  ok(B.piHtml(out, "/sold/x", new URL("https://assuredestates.co.uk/sold/x")) === out, "HTML: idempotent");
  // whole Worker: headers + body
  const r = await B.worker.fetch(req("/page"), {}, ctx);
  const body = await r.text();
  ok(body === out, "worker: page body = piHtml output");
  ok(r.headers.get("link").indexOf("fonts.googleapis") === -1 && r.headers.get("content-length") === null && r.headers.get("etag") === null, "worker: Link filtered, length/etag dropped");
  const r404 = await B.worker.fetch(req("/missing"), {}, ctx);
  ok(r404.status === 404, "worker: 404 passes");
}
console.log("google unit tests:", pass, "passed,", fail, "failed");
process.exit(fail ? 1 : 0);
