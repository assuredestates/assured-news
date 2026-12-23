// node test/legal-unit.mjs  (after PI_ONLY=legal node build.mjs, or a full build: set PI_ONLY the same way for both)
// Unit tests for the legal part (src/legal.js) on saved live pages: both HTML variants (plain clients and browsers),
// idempotency, fail-safe, trailing slash, ICO number, placeholders, links, anchors, meta descriptions, the switch
// script, timing, and the whole Worker path (piFetch) with a stand-in inner Worker.
import { readFileSync, existsSync } from "node:fs";
import { loadBlock } from "../harness/load.mjs";
const CRAWL = process.env.PI_CRAWL || "/home/user/pi/crawl";   // saved with a browser user agent (po2 variant)
const LIVE = process.env.PI_LIVE || "/home/user/pi/live";       // plain variant, everything inline
const SPEC = process.env.PI_SPEC || "/home/user/pi/spec";
let pass = 0, fail = 0;
const ok = (c, name, extra) => { if (c) pass++; else { fail++; console.log("FAIL", name, extra === undefined ? "" : String(extra).slice(0, 300)); } };
const counts = () => { const c = globalThis.__piCounts; globalThis.__piCounts = {}; return c || {}; };
globalThis.__piCounts = {};
const B = await loadBlock(async (req) => {
  const u = new URL(req.url);
  const f = u.pathname === "/privacy/" ? null : CRAWL + "/" + u.pathname.replace(/\//g, "_") + ".html";
  if (u.pathname === "/privacy/") return new Response(null, { status: 301, headers: { location: "/privacy" } });
  if (f && existsSync(f)) return new Response(readFileSync(f, "utf8"), { headers: { "content-type": "text/html; charset=utf-8", "content-length": "1", etag: '"x"' } });
  return new Response("not found", { status: 404, headers: { "content-type": "text/plain" } });
});
const run = (s, path) => B.piHtml(s, path, new URL("https://assuredestates.co.uk" + path));
const read = (d, f) => readFileSync(d + "/" + f, "utf8");
const legal = readFileSync(new URL("../src/legal.js", import.meta.url), "utf8");
const UPDATED = /const PI_UPDATED = "([^"]*)"/.exec(legal)[1];
const RET = /const PI_UMAMI_RETENTION = "([^"]*)"/.exec(legal)[1];
const between = (s, a, b) => { const i = s.indexOf(a); if (i === -1) return ""; const j = s.indexOf(b, i + a.length); return j === -1 ? "" : s.slice(i, j); };
const proseOf = (s) => between(s, '<div class="prose"', "</article>");

for (const [dir, variant] of [[CRAWL, "browser"], [LIVE, "plain"]]) {
  // /privacy
  const p0 = read(dir, "_privacy.html");
  counts();
  const p1 = run(p0, "/privacy");
  const c = counts();
  ok(c["legal:privacy"] === 1 && !Object.keys(c).some((k) => k.startsWith("legal:miss")), variant + " privacy counted once", JSON.stringify(c));
  ok(run(p1, "/privacy") === p1, variant + " privacy idempotent");
  const pr = proseOf(p1);
  ok(pr.startsWith('<div class="prose" data-pi="1">'), variant + " privacy prose marked");
  ok(!/\{\{[A-Z_]+\}\}/.test(p1), variant + " privacy no placeholders left");
  ok(pr.indexOf("We are registered with the Information Commission (the ICO). We don't have") !== -1, variant + " privacy ICO sentence without number");
  ok(pr.indexOf("Umami keeps the record of each visit for " + RET + " and then deletes it.") !== -1, variant + " privacy Umami retention");
  ok(p1.indexOf("<span>Updated " + UPDATED + "</span>") !== -1 && p1.indexOf("Updated 6 December 2026") === -1, variant + " privacy Updated date");
  ok(p1.indexOf("Last updated 6 December 2026") === -1 && p1.indexOf('id="gfu-p"') === -1, variant + " privacy old text gone");
  ok(between(p1, "<h1>", "</h1>") === "<h1>Privacy notice" && p1.indexOf('<p class="lede">What personal information we collect, why we need it, who we share it with, how long we keep it and your rights.</p>') !== -1, variant + " privacy h1 and lede");
  ok(p1.indexOf('<div class="crumbs"><a href="/">Home</a><span>/</span><a href="/legal">Company information</a><span>/</span>Privacy notice</div>') !== -1, variant + " privacy crumbs kept");
  const h2 = [...pr.matchAll(/<h2 id="(l\d+)">([^<]*)<\/h2>/g)];
  const specH2 = readFileSync(SPEC + "/privacy.md", "utf8").split("\n").filter((l) => l.startsWith("## ")).map((l) => l.slice(3));
  ok(h2.length === specH2.length && h2.every((m, i) => m[2] === specH2[i].replace(/&/g, "&amp;")), variant + " privacy headings = spec", h2.map((m) => m[2]).join("|"));
  const toc = between(p1, '<div class="box toc"><h3>On this page</h3>', "</div>");
  const tl = [...toc.matchAll(/<a href="#(l\d+)">([^<]*)<\/a>/g)];
  ok(tl.length === h2.length && tl.every((m, i) => m[1] === h2[i][1] && m[2] === h2[i][2]), variant + " privacy TOC matches headings");
  const ids = [...between(p1, "<main", "</main>").matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  ok(new Set(ids).size === ids.length, variant + " privacy ids unique", ids.filter((x, i) => ids.indexOf(x) !== i).join(","));
  for (const m of pr.matchAll(/href="#([^"]+)"/g)) ok(ids.indexOf(m[1]) !== -1, variant + " privacy in-page link #" + m[1]);
  ok(/<li>the companies that provide our systems:\n<ul>\n<li><b>Cloudflare:<\/b>[^]*?<li><b>unpkg and Unsplash:<\/b>[^<]*<\/li>\n<\/ul>\n<\/li>/.test(pr), variant + " privacy nested list");
  ok((pr.match(/<a href="mailto:enquiries@assuredestates.co.uk">/g) || []).length === 4, variant + " privacy mailto links");
  ok((pr.match(/call or <a href="https:\/\/wa.me\/441218150208">WhatsApp<\/a> us on <a href="tel:\+441218150208">0121 815 0208<\/a>/g) || []).length === 4, variant + " privacy call or WhatsApp links");
  ok(pr.indexOf('<a href="https://ico.org.uk/make-a-complaint" rel="noopener">ico.org.uk/make-a-complaint</a>') !== -1, variant + " privacy ICO link");
  ok(pr.indexOf('<a href="/cookies#l4">cookie notice</a>') !== -1 && pr.indexOf('<a href="/account">account page</a>') !== -1, variant + " privacy /cookies and /account links");
  ok(p1.slice(0, p1.indexOf("</head>")) === p0.slice(0, p0.indexOf("</head>")), variant + " privacy head unchanged (description still fits)");
  ok(p1.slice(p1.indexOf("</main>")) === p0.slice(p0.indexOf("</main>")), variant + " privacy after </main> unchanged");
  ok(p1.slice(0, p1.indexOf("<main")) === p0.slice(0, p0.indexOf("<main")), variant + " privacy before <main> unchanged");
  // /cookies
  const sw0 = (x) => x.slice(x.indexOf('<div class="pi-sw" id="pi-stats">'), x.indexOf("</script></div>", x.indexOf('<div class="pi-sw" id="pi-stats">')) + 15);
  const k0 = read(dir, "_cookies.html");
  counts();
  const k1 = run(k0, "/cookies");
  const kc = counts();
  ok(kc["legal:cookies"] === 1, variant + " cookies counted once", JSON.stringify(kc));
  ok(run(k1, "/cookies") === k1, variant + " cookies idempotent");
  ok(!/\{\{[A-Z_]+\}\}/.test(k1), variant + " cookies no placeholders left");
  ok(k1.indexOf('<p class="lede">We don\'t use advertising or tracking cookies, and we don\'t build profiles of visitors.') !== -1, variant + " cookies lede");
  ok(k1.indexOf("It keeps the record of each visit for " + RET + " and then deletes it.") !== -1 && k1.indexOf("our totals") === -1, variant + " cookies retention (spec v2: no totals)");
  ok(sw0(k1).indexOf("<noscript><p>This switch needs JavaScript. Visit statistics need JavaScript too, so they don't run while it's off.</p></noscript>") !== -1, variant + " cookies noscript sentence (D3)");
  ok(sw0(k1).indexOf("This switch can't work because your browser is blocking storage for this website. To turn off visit statistics, block cloud.umami.is in your browser.") !== -1, variant + " cookies blocked-storage sentence (D3)");
  const head = k1.slice(0, k1.indexOf("</head>"));
  ok(head.indexOf("just login, security and payment cookies") === -1 && k1.indexOf("just login, security and payment cookies") === -1, variant + " cookies old description gone everywhere");
  ok((k1.match(/the few cookies and browser storage we use and why, and cookie-free visit statistics you can turn off\./g) || []).length === 3, variant + " cookies new description x3 (meta, og, JSON-LD)");
  for (const m of k1.matchAll(/<script type="application\/ld\+json">([^<]*)<\/script>/g)) { let good = true; try { JSON.parse(m[1]); } catch (e) { good = false; } ok(good, variant + " cookies JSON-LD parses"); }
  const sw = between(k1, '<div class="pi-sw" id="pi-stats">', "</div>");
  ok(sw.indexOf('<button type="button" class="hx-btn pi-sw-b" hidden></button>') !== -1 && sw.indexOf("<noscript><p>This switch needs JavaScript.") !== -1, variant + " cookies switch markup");
  const js = /<script>([^]*?)<\/script>/.exec(sw);
  let compiles = true; try { new Function(js[1]); } catch (e) { compiles = false; }
  ok(compiles, variant + " cookies switch script compiles");
  ok(k1.indexOf('<a href="/privacy">privacy notice</a>') !== -1, variant + " cookies privacy link");
  ok(between(k1, '<div class="box toc"><h3>On this page</h3>', "</div>").split("<a ").length - 1 === 7, variant + " cookies TOC 7 links");
  // /complaints
  const q0 = read(dir, "_complaints.html");
  counts();
  const q1 = run(q0, "/complaints");
  ok(counts()["legal:complaints"] === 1, variant + " complaints counted");
  ok(run(q1, "/complaints") === q1, variant + " complaints idempotent");
  const w16 = /<\/p>\n<p data-pi="w16">([^]*?)<\/p>/.exec(q1);
  ok(w16 && q1.indexOf("free of charge. You can do this once our own procedure has finished") < q1.indexOf('data-pi="w16"'), variant + " complaints W16 after the redress paragraph");
  const W16 = readFileSync(SPEC + "/wording.md", "utf8").split("\n").find((l) => l.startsWith("| W16 ")).split(" | ")[3].trim();
  ok(w16 && w16[1].replace(/<[^>]+>/g, "") === W16, variant + " complaints W16 text = wording.md", w16 && w16[1]);
  ok(q1.indexOf("<span>Updated " + UPDATED + "</span>") !== -1 && q1.indexOf("<p>Last updated " + UPDATED + ".</p>") !== -1, variant + " complaints dates");
  // /legal and every other page: unchanged
  counts();
  const l0 = read(dir, "_legal.html");
  ok(run(l0, "/legal") === l0, variant + " /legal unchanged (descriptions still fit)");
  ok(!Object.keys(counts()).length, variant + " /legal no counts");
}
// Trailing slash (the site redirects /privacy/ to /privacy, but the rule copes if it is ever served).
{
  const p0 = read(CRAWL, "_privacy.html");
  ok(run(p0, "/privacy/") === run(p0, "/privacy"), "trailing slash same result");
}
// Fail-safe: no layout, wrong h1, a 404 page at /privacy, an empty string.
{
  counts();
  const nf = read(CRAWL, "_privacy.html").replace('<div class="layout"><article>', '<div class="layout"><section>');
  ok(run(nf, "/privacy") === nf, "no article: unchanged");
  ok(counts()["legal:miss:/privacy"] === 1, "no article: miss counted");
  const wrong = read(CRAWL, "_complaints.html");
  ok(run(wrong, "/privacy") === wrong, "wrong h1: unchanged");
  ok(counts()["legal:miss:/privacy"] === 1, "wrong h1: miss counted");
  const glossary = read(CRAWL, "_glossary.html");
  ok(run(glossary, "/cookies") === glossary, "other page under /cookies: unchanged");
  ok(counts()["legal:miss:/cookies"] === 1, "other page: miss counted");
  ok(run("", "/privacy") === "" && run(null, "/privacy") === null, "empty input");
  // W16 still goes in if the redress paragraph is reworded: before "Last updated", and the date is still updated.
  const reworded = read(CRAWL, "_complaints.html").replace("Our final response will tell you which", "Our letter will say which");
  const rw = run(reworded, "/complaints");
  ok(/<p data-pi="w16">Complaints about how we handle[^]*?<\/p>\n<p>Last updated [^<]*\.<\/p>/.test(rw) && counts()["legal:complaints"] === 1, "complaints fallback placement before Last updated");
  const noLast = read(CRAWL, "_complaints.html").replace("Our final response will tell you which", "Our letter will say which").replace(/<p>Last updated [^<]*<\/p>\n/, "");
  const nl = run(noLast, "/complaints");
  ok(nl.indexOf('data-pi="w16"') !== -1 && nl.indexOf('data-pi="w16"') < nl.indexOf("</article>") && counts()["legal:complaints"] === 1, "complaints fallback at the end of the article text");
  const noProse = read(CRAWL, "_complaints.html").replace('<div class="prose">', '<div class="prose2">');
  ok(run(noProse, "/complaints") === noProse && counts()["legal:miss:/complaints"] === 1, "complaints without prose: unchanged, miss counted");
  // (review) Anything the article gets after the prose is kept, and a div inside the old prose does not end it early.
  const extra = '<div class="pi-rv-after"><p>Kept after the prose</p></div>\n';
  const withAfter = read(CRAWL, "_privacy.html").replace("</div>\n</article>", "</div>\n" + extra + "</article>");
  ok(withAfter !== read(CRAWL, "_privacy.html"), "review: test input has content after the prose");
  const wa = run(withAfter, "/privacy");
  ok(wa.indexOf('<div class="prose" data-pi="1">') !== -1 && wa.indexOf("</div>\n" + extra + "</article>") !== -1 && counts()["legal:privacy"] === 1, "review: privacy keeps content after the prose");
  ok(wa.indexOf("We'll reply within one month") === -1 && (wa.match(/<div class="prose"/g) || []).length === 1, "review: privacy old prose fully replaced when content follows it");
  const cAfter = run(read(CRAWL, "_complaints.html").replace("</div>\n</article>", "</div>\n" + extra + "</article>"), "/complaints");
  ok(cAfter.indexOf('data-pi="w16"') !== -1 && cAfter.indexOf('data-pi="w16"') < cAfter.indexOf(extra) && cAfter.indexOf(extra) !== -1 && counts()["legal:complaints"] === 1, "review: complaints W16 inside the prose, content after it kept");
  const nested = read(CRAWL, "_cookies.html").replace('<h2 id="l1">', '<div class="note"><p>x</p></div>\n<h2 id="l1">');
  const kn = run(nested, "/cookies");
  ok(kn.indexOf('<div class="note">') === -1 && kn.indexOf('<div class="prose" data-pi="1">') !== -1 && (kn.split("<article>")[1].split("</article>")[0].match(/<div[\s>]/g) || []).length === (kn.split("<article>")[1].split("</article>")[0].match(/<\/div>/g) || []).length && counts()["legal:cookies"] === 1, "review: nested div in old prose replaced, article divs balanced");
  const unclosed = read(CRAWL, "_privacy.html").replace("</div>\n</article>", "\n</article>");
  ok(run(unclosed, "/privacy") === unclosed && counts()["legal:miss:/privacy"] === 1, "review: prose not closed before </article>: unchanged, miss counted");
}
// ICO number: printed only when the inner page prints one; any of the old forms.
{
  const p0 = read(CRAWL, "_privacy.html");
  for (const form of ["We are registered with the Information Commissioner's Office, number ZA123456.", "We are registered with the Information Commissioner&#39;s Office, registration number ZA123456."]) {
    const withNo = p0.replace("We are registered with the Information Commissioner's Office.", form);
    ok(withNo !== p0, "ICO test input changed");
    const out = run(withNo, "/privacy");
    ok(out.indexOf("We are registered with the Information Commission (the ICO), registration number ZA123456. We don't have") !== -1, "ICO number carried over: " + form.slice(-30));
  }
  // /legal data protection line, if the inner Worker ever prints it with the old name.
  counts();
  const l0 = read(CRAWL, "_legal.html").replace("<li><b>Identity checks:</b>", "<li><b>Data protection:</b> registered with the Information Commissioner's Office, number ZA123456</li>\n<li><b>Identity checks:</b>");
  const l1 = run(l0, "/legal");
  ok(l1.indexOf("<li><b>Data protection:</b> registered with the Information Commission (the ICO), number ZA123456</li>") !== -1 && counts()["legal:legal-page"] === 1, "/legal ICO name updated when present");
  ok(run(l1, "/legal") === l1, "/legal idempotent");
}
// Other pages untouched (sample of the crawl; harness/apply.mjs covers all 200).
for (const f of ["__.html", "_sell.html", "_fees.html", "_terms.html", "_glossary.html", "_contact.html"]) {
  const s = read(CRAWL, f), path = f === "__.html" ? "/" : f.replace(/\.html$/, "").replace(/_/g, "/");
  ok(run(s, path) === s, "untouched " + path);
}
// Speed: 200 runs over the three pages.
{
  const pages = [["/privacy", read(LIVE, "_privacy.html")], ["/cookies", read(LIVE, "_cookies.html")], ["/complaints", read(LIVE, "_complaints.html")], ["/", read(LIVE, "__.html")]];
  const t0 = process.hrtime.bigint();
  for (let i = 0; i < 50; i++) for (const [p, s] of pages) run(s, p);
  const ms = Number(process.hrtime.bigint() - t0) / 1e6 / 200;
  ok(ms < 5, "average ms per page < 5", ms.toFixed(3));
  console.log("average ms per page", ms.toFixed(3));
}
// Whole Worker path: the block's fetch with a stand-in inner Worker that serves the saved pages.
{
  const env = {}, ctx = { waitUntil() {}, passThroughOnException() {} };
  const r = await B.worker.fetch(new Request("https://assuredestates.co.uk/privacy"), env, ctx);
  const t = await r.text();
  ok(r.status === 200 && t.indexOf('<div class="prose" data-pi="1">') !== -1, "worker: /privacy transformed");
  ok(!r.headers.get("content-length") && !r.headers.get("etag"), "worker: length and etag dropped");
  const r2 = await B.worker.fetch(new Request("https://assuredestates.co.uk/privacy/"), env, ctx);
  ok(r2.status === 301, "worker: /privacy/ redirect passes through");
  const r3 = await B.worker.fetch(new Request("https://assuredestates.co.uk/cookies", { method: "HEAD" }), env, ctx);
  ok(r3.status === 200, "worker: HEAD passes through");
  const r4 = await B.worker.fetch(new Request("https://assuredestates.co.uk/llms.txt"), env, ctx);
  ok(r4.status === 404 && (await r4.text()) === "not found", "worker: non-HTML untouched");
}
console.log("legal unit tests:", pass, "passed,", fail, "failed");
process.exitCode = fail ? 1 : 0;
