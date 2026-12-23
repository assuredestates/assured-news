// node build.mjs && node test/integ-worker.mjs
// The whole block as the main Worker would run it: worker.fetch(request) with a stand-in inner Worker that serves the
// saved live pages (harness/integ-env.mjs; other same-origin GETs go to the live site, cached, one at a time). Checks:
//  - the 12 key pages, browser variant (/home/user/pi/crawl) and plain variant (/home/user/pi/live, where saved): 200,
//    body = piHtml(saved page), content-length/etag dropped, Link header without Google, the parts' markers present;
//  - HEAD of a page, a 404 page, POST passed through untouched, a non-HTML asset (llms.txt) byte-identical,
//    /_po2/*.css (Google font addresses rewritten), the /register account script /_po2/*.js with and without pi=1
//    (W7 panel text changed by piFormsAsset, content-length dropped, immutable kept), another /_po2/*.js untouched,
//    /fonts/ae/site.css (with and without ?v=1), an embedded font, a font the Worker fetches, HEAD of a font, an
//    unknown font name;
//  - time per request through worker.fetch.
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { loadWorker, PAGES, NOT_FOUND, ORIGIN, CTX, log, fileOf, stats, CRAWL } from "../harness/integ-env.mjs";
// Round 2: PI_CRAWL (browser-variant saves, default /home/user/pi/crawl; main set now /home/user/pi/crawl3) and PI_LIVE
// (plain saves). A crawl can hold plain pages too (crawl3: 45 of 200, the po2 files are built on demand), so the
// /_po2/ checks use the first saved page that names the account script.
const LIVE = process.env.PI_LIVE || "/home/user/pi/live";
const PO2PAGE = ["_register.html", "_privacy.html", "_cookies.html", "_complaints.html"].map((f) => CRAWL + "/" + f).find((f) => existsSync(f) && /\/_po2\/b1sizjjw/.test(readFileSync(f, "utf8")));

let pass = 0, fail = 0; const fails = []; const rows = [];
const ok = (c, m) => { if (c) pass++; else { fail++; fails.push(m); } return c; };
const H = (res) => { const o = {}; res.headers.forEach((v, k) => (o[k] = v)); return o; };
const req = (p, init = {}) => new Request(ORIGIN + p, { headers: { "user-agent": "Mozilla/5.0 Chrome/131.0", accept: "text/html,*/*" }, ...init });
const FONTS = new URL("../../../site-assets/fonts/", import.meta.url);
const sha = (b) => createHash("sha256").update(b).digest("hex");

for (const [variant, dir] of [["browser", CRAWL], ["plain", LIVE]]) {
  const B = await loadWorker(dir);
  for (const [name, p] of PAGES) {
    if (!existsSync(dir + "/" + fileOf(p))) continue;
    const id = variant + " " + p;
    const saved = readFileSync(dir + "/" + fileOf(p), "utf8");
    const t0 = process.hrtime.bigint();
    const res = await B.worker.fetch(req(p), {}, CTX);
    const body = await res.text();
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    const h = H(res);
    ok(res.status === 200 && /text\/html/.test(h["content-type"] || ""), id + ": status/type " + res.status + " " + h["content-type"]);
    ok(body === B.piHtml(saved, p, new URL(ORIGIN + p)), id + ": body differs from piHtml(saved page)");
    ok(body !== saved && !h["content-length"] && !h.etag, id + ": changed page keeps content-length/etag");
    ok(!/fonts\.g/.test(h.link || ""), id + ": Link header still names Google: " + h.link);
    const marks = {
      chat: body.indexOf("/*pi-chat*/") !== -1 && body.indexOf('class="ae-chat-ph"') !== -1 || body.indexOf("ae-chat-ph") !== -1,
      umami: /<script\b[^<>]*cloud\.umami\.is\/script\.js[^<>]*data-exclude-search="true"/.test(body),
      fonts: /\/fonts\/ae\/(?:site|rs)\.css\?v=1/.test(body) && !/fonts\.(googleapis|gstatic)\.com/.test(body),
      po2pig: (body.match(/\/_po2\/[^"]+\.css(?:\?[^"]*)?"/g) || []).every((x) => /[?&]pig=1"$/.test(x)) && (h.link || "").split(",").filter((x) => /_po2\/[^>]+\.css/.test(x)).every((x) => /\.css\?pig=1>/.test(x)),
      legal: p === "/privacy" || p === "/cookies" ? body.indexOf('data-pi="1"') !== -1 : p === "/complaints" ? body.indexOf('data-pi="w16"') !== -1 : true,
      forms: !/never share/i.test(body),
      map: p.startsWith("/sold/") ? body.indexOf("pi-map-ph") !== -1 && !/maps\.googleapis\.com/.test(body) && body.indexOf("Loads Google Maps, which may set cookies.") !== -1 : true,
      po2pi: p === "/register" && /<script\b[^>]*src="\/_po2\//.test(saved) ? (body.match(/\/_po2\/[^"]+\.js\?[^"]*pi=1"/g) || []).length : null,
    };
    for (const [k, v] of Object.entries(marks)) if (k !== "po2pi") ok(v, id + ": marker " + k);
    if (marks.po2pi !== null) ok(marks.po2pi >= 1, id + ": /register po2 scripts with pi=1: " + marks.po2pi);
    rows.push({ id, status: res.status, bytesIn: Buffer.byteLength(saved), bytesOut: Buffer.byteLength(body), ms: +ms.toFixed(1), cache: h["cache-control"], link: (h.link || "").slice(0, 60), marks });
  }
  if (variant === "plain") continue;
  // HEAD of a page: passes through, headers filtered, no body
  {
    const res = await B.worker.fetch(req("/privacy", { method: "HEAD" }), {}, CTX);
    const h = H(res), b = await res.text();
    ok(res.status === 200 && b === "" && !/fonts\.g/.test(h.link || "") && /_po2/.test(h.link || ""), "HEAD /privacy: " + res.status + " body " + b.length + " link " + h.link);
    rows.push({ id: "HEAD /privacy", status: res.status, body: b.length, link: (h.link || "").slice(0, 80), contentLength: h["content-length"] || null });
  }
  // 404 page
  {
    const saved = readFileSync("/home/user/pi/work/integration/404-live.html", "utf8");
    const res = await B.worker.fetch(req(NOT_FOUND), {}, CTX);
    const body = await res.text();
    ok(res.status === 404, "404: status " + res.status);
    ok(body === B.piHtml(saved, NOT_FOUND, new URL(ORIGIN + NOT_FOUND)) && body !== saved, "404: body not transformed as piHtml");
    ok(body.indexOf("/*pi-chat*/") !== -1 && /data-exclude-search="true"/.test(body) && !/fonts\.(googleapis|gstatic)\.com/.test(body) && body.indexOf("Page not found") !== -1, "404: markers");
    rows.push({ id: "GET " + NOT_FOUND, status: res.status, bytesIn: saved.length, bytesOut: body.length, chat: body.indexOf("/*pi-chat*/") !== -1, umami: /data-exclude-search="true"/.test(body), googleLeft: /fonts\.(googleapis|gstatic)\.com/.test(body) });
  }
  // POST: passed to the inner Worker untouched (the stand-in answers 405 locally; never sent)
  {
    const n0 = log.nonGet.length;
    const res = await B.worker.fetch(req("/register/submit", { method: "POST", body: "x=1", headers: { "content-type": "application/x-www-form-urlencoded" } }), {}, CTX);
    ok(res.status === 405 && log.nonGet.length === n0 + 1, "POST passes through to the inner Worker: " + res.status);
    rows.push({ id: "POST /register/submit (stand-in inner, never sent)", status: res.status, reachedInner: log.nonGet.length === n0 + 1 });
  }
  // non-HTML asset: /llms.txt byte-identical
  {
    const res = await B.worker.fetch(req("/llms.txt"), {}, CTX);
    const b = Buffer.from(await res.arrayBuffer());
    const direct = await (await (await import("../harness/integ-env.mjs")).makeInner()(req("/llms.txt"))).arrayBuffer();
    ok(res.status === 200 && Buffer.compare(b, Buffer.from(direct)) === 0, "/llms.txt changed or failed: " + res.status);
    rows.push({ id: "GET /llms.txt", status: res.status, type: res.headers.get("content-type"), bytes: b.length, identical: Buffer.compare(b, Buffer.from(direct)) === 0 });
  }
  // a same-origin picture (non-HTML)
  {
    const html = readFileSync(CRAWL + "/__.html", "utf8");
    const m = html.match(/(?:src|href)="(\/[^"]+\.(?:png|jpe?g|webp|svg|ico))"/);
    if (m) {
      const res = await B.worker.fetch(req(m[1]), {}, CTX);
      const b = Buffer.from(await res.arrayBuffer());
      const direct = Buffer.from(await (await (await import("../harness/integ-env.mjs")).makeInner()(req(m[1]))).arrayBuffer());
      ok(Buffer.compare(b, direct) === 0, "picture changed " + m[1]);
      rows.push({ id: "GET " + m[1], status: res.status, type: res.headers.get("content-type"), bytes: b.length, identical: Buffer.compare(b, direct) === 0 });
    }
  }
  // /_po2/ files
  {
    const reg = readFileSync(PO2PAGE, "utf8");
    rows.push({ id: "page used for the /_po2/ checks", file: PO2PAGE });
    const js = [...reg.matchAll(/<script\b[^>]*\bsrc="(\/_po2\/[^"]+\.js(?:\?[^"]*)?)"/g)].map((x) => x[1].replace(/&amp;/g, "&"));
    const acct = js.find((x) => x.indexOf("b1sizjjw") !== -1) || js[0];
    for (const q of [acct, acct + (acct.indexOf("?") === -1 ? "?" : "&") + "pi=1"]) {
      const res = await B.worker.fetch(req(q), {}, CTX);
      const t = await res.text(), h = H(res);
      const changed = t.indexOf("Our team will contact you about properties that fit") !== -1 && t.indexOf("contact you first") === -1;
      ok(res.status === 200 && changed && !h["content-length"] && /immutable/.test(h["cache-control"] || "") && /javascript/.test(h["content-type"] || ""), "po2 js " + q + ": " + res.status + " changed " + changed + " cl " + h["content-length"]);
      let parses = false; try { new Function(t); parses = true; } catch (e) {}
      ok(parses, "po2 js " + q + " does not parse after the change");
      rows.push({ id: "GET " + q, status: res.status, w7PanelNew: changed, contentLength: h["content-length"] || null, cache: h["cache-control"], parses });
    }
    const other = js.find((x) => x.indexOf("b1sizjjw") === -1);
    if (other) {
      const res = await B.worker.fetch(req(other), {}, CTX);
      const b = Buffer.from(await res.arrayBuffer());
      const direct = Buffer.from(await (await (await import("../harness/integ-env.mjs")).makeInner()(req(other))).arrayBuffer());
      ok(Buffer.compare(b, direct) === 0, "other po2 js changed " + other);
      rows.push({ id: "GET " + other, status: res.status, identical: Buffer.compare(b, direct) === 0 });
    }
    const res0 = await B.worker.fetch(req(acct, { method: "HEAD" }), {}, CTX);
    ok(res0.status === 200 && (await res0.text()) === "", "HEAD po2 js");
    const css = [...reg.matchAll(/href="(\/_po2\/[^"]*bhh1z7x[^"]*\.css[^"]*)"/g)].map((x) => x[1].replace(/&amp;/g, "&"))[0];
    if (css) {
      for (const q of [css, css + "?pig=1"]) {
        const res = await B.worker.fetch(req(q), {}, CTX);
        const t = await res.text();
        ok(res.status === 200 && t.indexOf("fonts.gstatic.com") === -1 && t.indexOf("/fonts/ae/montserrat-v31-") !== -1, "po2 header css " + q);
        rows.push({ id: "GET " + q.slice(0, 60) + "...", status: res.status, googleLeft: t.indexOf("fonts.gstatic.com") !== -1, ours: t.indexOf("/fonts/ae/montserrat") !== -1, cache: res.headers.get("cache-control") });
      }
    }
    // round 2: the Restyle stylesheet (its @font-face rules name DM Sans and Fraunces files on fonts.gstatic.com)
    const rcss = [...reg.matchAll(/href="(\/_po2\/rs-css[^"]*\.css[^"]*)"/g)].map((x) => x[1].replace(/&amp;/g, "&"))[0];
    if (rcss) {
      for (const q of [rcss + "?pig=1", rcss]) {
        const res = await B.worker.fetch(req(q), {}, CTX);
        const t = await res.text();
        const had = (await (await (await import("../harness/integ-env.mjs")).makeInner()(req(rcss))).text()).indexOf("fonts.gstatic.com/s/dmsans/") !== -1;
        ok(res.status === 200 && t.indexOf("fonts.gstatic.com") === -1 && (!had || (t.indexOf("url(/fonts/ae/dm-sans-v17-latin.woff2)") !== -1 && t.indexOf("url(/fonts/ae/fraunces-v40-latin.woff2)") !== -1)) && /immutable/.test(res.headers.get("cache-control") || ""), "po2 Restyle css " + q);
        rows.push({ id: "GET " + q, status: res.status, googleLeft: t.indexOf("fonts.gstatic.com") !== -1, ours: (t.match(/\/fonts\/ae\/(?:dm-sans|fraunces)-/g) || []).length, cache: res.headers.get("cache-control"), contentLength: res.headers.get("content-length") });
      }
    }
  }
  // fonts
  {
    let res = await B.worker.fetch(req("/fonts/ae/site.css?v=1"), {}, CTX);
    let t = await res.text();
    ok(res.status === 200 && /text\/css/.test(res.headers.get("content-type")) && (t.match(/@font-face/g) || []).length === 12 && t.indexOf("fonts.g") === -1 && /immutable/.test(res.headers.get("cache-control")), "site.css?v=1");
    rows.push({ id: "GET /fonts/ae/site.css?v=1", status: res.status, type: res.headers.get("content-type"), faces: (t.match(/@font-face/g) || []).length, cache: res.headers.get("cache-control"), bytes: t.length });
    res = await B.worker.fetch(req("/fonts/ae/site.css"), {}, CTX); await res.text();
    ok(res.status === 200 && /max-age=3600/.test(res.headers.get("cache-control")), "site.css without v");
    rows.push({ id: "GET /fonts/ae/site.css", status: res.status, cache: res.headers.get("cache-control") });
    res = await B.worker.fetch(req("/fonts/ae/rs.css?v=1"), {}, CTX);
    t = await res.text();
    ok(res.status === 200 && /text\/css/.test(res.headers.get("content-type")) && (t.match(/@font-face/g) || []).length === 4 && t.indexOf("fonts.g") === -1 && /immutable/.test(res.headers.get("cache-control")) && /font-family: 'DM Sans'/.test(t) && /font-family: 'Fraunces'/.test(t), "rs.css?v=1");
    rows.push({ id: "GET /fonts/ae/rs.css?v=1", status: res.status, type: res.headers.get("content-type"), faces: (t.match(/@font-face/g) || []).length, cache: res.headers.get("cache-control"), bytes: t.length });
    for (const f of ["inter-v21-latin.woff2", "gilda-display-v20-latin.woff2", "inter-v21-latin-ext.woff2", "montserrat-v31-latin.woff2", "dm-sans-v17-latin.woff2", "fraunces-v40-latin.woff2", "dm-sans-v17-latin-ext.woff2", "fraunces-v40-latin-ext.woff2"]) {
      const n0 = log.fontFetches.length;
      res = await B.worker.fetch(req("/fonts/ae/" + f), {}, CTX);
      const b = Buffer.from(await res.arrayBuffer());
      const same = sha(b) === sha(readFileSync(new URL(f, FONTS)));
      ok(res.status === 200 && res.headers.get("content-type") === "font/woff2" && same && /immutable/.test(res.headers.get("cache-control")), "font " + f);
      rows.push({ id: "GET /fonts/ae/" + f, status: res.status, bytes: b.length, sameBytesAsRepo: same, serverFetch: log.fontFetches.slice(n0).map((u) => u.replace(/^(https:\/\/[^/]+).*/, "$1")) });
    }
    res = await B.worker.fetch(req("/fonts/ae/inter-v21-latin.woff2", { method: "HEAD" }), {}, CTX);
    ok(res.status === 200 && (await res.text()) === "" && res.headers.get("content-length") === "48260", "HEAD font");
    rows.push({ id: "HEAD /fonts/ae/inter-v21-latin.woff2", status: res.status, contentLength: res.headers.get("content-length") });
    res = await B.worker.fetch(req("/fonts/ae/nope.woff2"), {}, CTX); await res.text();
    ok(res.status === 404, "unknown font 404");
    rows.push({ id: "GET /fonts/ae/nope.woff2", status: res.status });
  }
  // switches: PI_PARTS.forms off -> po2 js untouched; PI_ON is a const (checked in the source)
  {
    B.PI_PARTS.forms = false;
    const res = await B.worker.fetch(req(readFileSync(PO2PAGE, "utf8").match(/\/_po2\/b1sizjjw[^"]+\.js[^"]*/)[0].replace(/&amp;/g, "&")), {}, CTX);
    const t = await res.text();
    ok(t.indexOf("Our team will contact you about properties that fit") === -1, "forms off: po2 js still changed");
    B.PI_PARTS.forms = true;
    for (const k of Object.keys(B.PI_PARTS)) B.PI_PARTS[k] = false;
    const s = readFileSync(CRAWL + "/_privacy.html", "utf8");
    ok(B.piHtml(s, "/privacy", new URL(ORIGIN + "/privacy")) === s, "all parts off: page changed");
    for (const k of Object.keys(B.PI_PARTS)) B.PI_PARTS[k] = true;
    rows.push({ id: "switches", formsOffLeavesPo2: t.indexOf("Our team will contact you") === -1, allPartsOffLeavesPage: true });
  }
}
console.log(JSON.stringify(rows, null, 1));
console.log("inner: live GETs made now", stats.live, "| from cache", stats.cached, "| non-GET reaching the inner stand-in", log.nonGet.length, "(never sent)");
console.log("pass", pass, "fail", fail);
for (const f of fails) console.log("FAIL", f);
process.exitCode = fail ? 1 : 0;
