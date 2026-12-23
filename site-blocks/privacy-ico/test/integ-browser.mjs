// node build.mjs && node test/integ-browser.mjs [name,name...]
// Browser check of the WHOLE block through the simulated main Worker (harness/integ-env.mjs). For the 12 key pages and
// a 404 page, at 1440x900 (mouse) and 390x844 (touch), two runs of the same saved live document:
//   live: the saved page as the live site serves it today (document and same-origin files from the inner stand-in,
//         i.e. saved page + live files; Google Fonts answered with Google's own saved reply and byte-identical font
//         files, Google's static map with a stand-in picture, the chat widget bundle 0.30.0 and its config stubbed);
//   new:  the same request through worker.fetch of the block (document, /fonts/ae/*, /_po2/* through the block; other
//         same-origin files from the inner stand-in). Third parties: the chat widget and its config stubbed (only so the
//         tap can be tested), the Umami tracker built from its source with /api/send answered here, everything else
//         ABORTED. Every third-party request is logged with its phase (load, idle, scroll, idle2, tap).
// Checks (new run): no request to fonts.googleapis.com, fonts.gstatic.com, maps.googleapis.com, unpkg.com,
// *.elevenlabs.io, openfpcdn.io before the tap; the chat stand-in shows (hit-testable) and the tap opens the chat
// (terms, then the panel) with a random ID; the Umami tag has data-exclude-search="true" and the page view sent has no
// "?"; on /cookies the switch turns statistics off, survives a reload and turns them on again; no console errors the
// live run does not have; no sideways scroll; part markers on the page. Screenshots: /home/user/pi/shots/integ-<name>-
// <width>-{live,new}[-full].png; pixel and visible-text differences are written to /home/user/pi/work/integration/.
// Never sends anything but GET to the live site (one at a time, cached); non-GET same-origin requests are answered here.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { loadWorker, makeInner, PAGES, NOT_FOUND, ORIGIN, CTX, log, stats, CRAWL } from "../harness/integ-env.mjs";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright");

// round 2: PI_SHOTS / PI_INTEG_OUT move the screenshots and the text output; the saved pages come from PI_CRAWL (integ-env)
const SHOTS = process.env.PI_SHOTS || "/home/user/pi/shots", OUT = process.env.PI_INTEG_OUT || "/home/user/pi/work/integration";
mkdirSync(SHOTS, { recursive: true }); mkdirSync(OUT + "/text", { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const GCSS = readFileSync("/home/user/pi/work/google/gfonts/css2-chrome.css");
// the Restyle block's Google link (Fraunces + DM Sans): Google's own reply to Chrome, saved 23 Dec 2026
const RSCSS = readFileSync("/home/user/pi/work/main-r2/gfonts/css2-rs-chrome.css");
const VENDOR = readFileSync("/home/user/pi/site-scan/vendor-el/package/dist/index.js");
const CONFIG = readFileSync("/home/user/pi/work/chat-stats/stub/widget.json");
const UMAMI = readFileSync("/home/user/pi/work/chat-stats/umami/tracker.js");
const WIDGET_URL = "https://unpkg.com/@elevenlabs/convai-widget-embed@0.30.0/dist/index.js";
const FONTS = new URL("../../../site-assets/fonts/", import.meta.url);
const gsrc = readFileSync(new URL("../src/google.js", import.meta.url), "utf8");
const byId = {}; for (const m of gsrc.matchAll(/"([a-z0-9-]+\.woff2)": \{ g: "([^"]+)"/g)) byId[m[2].split("/").pop()] = m[1];
const MAP_STANDIN = '<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="800" viewBox="0 0 640 400"><rect width="640" height="400" fill="#e6eae4"/><path d="M0 120 640 160M0 300 640 250M180 0 220 400M430 0 400 400" stroke="#fff" stroke-width="14"/><text x="320" y="210" font-family="sans-serif" font-size="18" text-anchor="middle" fill="#56606a">Google static map (stand-in)</text></svg>';
const BANNED = /(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com|maps\.googleapis\.com|unpkg\.com|elevenlabs\.io|openfpcdn\.io|fpjs\.io|fpcdn\.io)$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const QUERY = "?utm_source=integ-check&email=someone%40example.com";

const only = process.argv[2] ? process.argv[2].split(",") : null;
const targets = PAGES.concat([["404", NOT_FOUND]]).filter(([n]) => !only || only.includes(n));
const B = await loadWorker(CRAWL);
const inner = makeInner(CRAWL);
const browser = await chromium.launch();
let pass = 0, fail = 0; const fails = []; const results = [];
const ok = (c, m) => { if (c) pass++; else { fail++; fails.push(m); } return c; };

async function scrollAll(page) {
  await page.evaluate(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)); for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { window.scrollTo(0, y); await s(90); } window.scrollTo(0, 0); await s(300); });
}
const STATE = () => {
  const ph = [...document.querySelectorAll(".ae-chat-ph")], el = [...document.querySelectorAll("elevenlabs-convai")];
  let phHit = null, phBox = null;
  if (ph[0]) {
    const r = ph[0].getBoundingClientRect(); phBox = { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) };
    const t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); phHit = !!(t && (t === ph[0] || ph[0].contains(t)));
  }
  const um = document.querySelector('script[src="https://cloud.umami.is/script.js"]');
  const de = document.documentElement, sr = el[0] && el[0].shadowRoot;
  return {
    ph: ph.length, convai: el.length, aria: ph[0] && ph[0].getAttribute("aria-label"), phBox, phHit,
    defined: !!customElements.get("elevenlabs-convai"), uid: localStorage.getItem("elevenlabs_convai_user_id"),
    terms: !!(sr && /automated assistant/.test(sr.textContent || "")), panel: !!(sr && sr.querySelector("textarea")),
    umamiDom: um ? um.getAttribute("data-exclude-search") : "(no tag in DOM)",
    sideways: Math.max(de.scrollWidth, document.body ? document.body.scrollWidth : 0) - de.clientWidth,
    bundlerErr: !!document.getElementById("__bundler_err"),
    faces: (() => { const a = []; document.fonts.forEach((f) => { if (f.status === "loaded") a.push(f.family.replace(/["']/g, "") + " " + f.weight + " " + f.unicodeRange.slice(0, 12)); }); return [...new Set(a)].sort(); })(),
    piPrivacyH2: document.querySelectorAll('.prose[data-pi="1"] h2').length, w16: !!document.querySelector('[data-pi="w16"]'),
    mapPh: document.querySelectorAll(".pi-map-ph").length, mapNote: [...document.querySelectorAll(".pi-gm-note, .rs-map-small")].map((x) => x.textContent.trim()).slice(0, 2),
    staticMapImg: document.querySelectorAll('img[src*="maps.googleapis.com"]').length,
    buyerPanel: (() => { const f = document.querySelector("#f-buyer"); return f ? f.textContent.replace(/\s+/g, " ").trim().slice(0, 220) : null; })(),
    switch: (() => { const w = document.querySelector("#pi-stats"); if (!w) return null; const st = w.querySelector('[role="status"]'), b = w.querySelector("button"); return { status: st && st.textContent.trim(), button: b && b.textContent.trim(), buttonShown: !!(b && b.offsetParent) }; })(),
    umamiDisabled: localStorage.getItem("umami.disabled"),
  };
};

for (const [name, p] of targets) {
  for (const width of [1440, 390]) {
    const pair = {};
    for (const run of ["live", "new"]) {
      const mobile = width < 600;
      const ctx = await browser.newContext({
        viewport: { width, height: mobile ? 844 : 900 }, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce", locale: "en-GB", timezoneId: "Europe/London",
        userAgent: mobile ? "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36" : "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
      });
      const rec = { name, path: p, width, run, third: [], ours: [], nonGet: [], console: [], pageErrors: [], umamiSend: [], widgetJs: 0, widgetCfg: 0, doc: null };
      let phase = "load";
      await ctx.routeWebSocket(/.*/, (ws) => { rec.third.push({ phase, host: (() => { try { return new URL(ws.url()).host; } catch (e) { return "?"; } })(), type: "websocket", url: ws.url().slice(0, 120) }); ws.close(); });
      await ctx.route("**/*", async (route) => {
        const r = route.request(), u = r.url();
        let U; try { U = new URL(u); } catch (e) { return route.abort(); }
        if (U.protocol === "data:" || U.protocol === "blob:") return route.continue();
        if (U.host === "assuredestates.co.uk" || U.host === "www.assuredestates.co.uk") {
          if (r.method() !== "GET" && r.method() !== "HEAD") { rec.nonGet.push(r.method() + " " + U.pathname); return route.fulfill({ status: 204, body: "" }); }
          if (r.resourceType() === "media") return route.fulfill({ status: 204, body: "" });
          const request = new Request(u.replace("://www.", "://"), { method: r.method(), headers: { accept: r.headers()["accept"] || "*/*", "user-agent": r.headers()["user-agent"] || "" } });
          let res;
          try { res = run === "new" ? await B.worker.fetch(request, {}, CTX) : await inner(request); } catch (e) { return route.abort("failed"); }
          if (run === "new" && (U.pathname.startsWith("/fonts/ae/") || U.pathname.startsWith("/_po2/"))) rec.ours.push(U.pathname.slice(0, 40) + U.search + " " + res.status);
          const hd = {}; res.headers.forEach((v, k) => { if (!/^(content-length|content-encoding|transfer-encoding)$/.test(k)) hd[k] = v; });
          const body = Buffer.from(await res.arrayBuffer());
          if (r.resourceType() === "document" && rec.doc === null) rec.doc = body.toString("utf8");
          return route.fulfill({ status: res.status, headers: hd, body });
        }
        const h = U.host;
        rec.third.push({ phase, host: h, type: r.resourceType(), url: u.slice(0, 160) });
        if (u === WIDGET_URL) { rec.widgetJs++; return route.fulfill({ status: 200, contentType: "application/javascript; charset=utf-8", headers: { "access-control-allow-origin": "*" }, body: VENDOR }); }
        if (/(^|\.)elevenlabs\.io$/.test(h) && /\/v1\/convai\/agents\/[^/]+\/widget/.test(U.pathname)) { rec.widgetCfg++; return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: CONFIG }); }
        if (h === "cloud.umami.is" && U.pathname === "/script.js") return route.fulfill({ status: 200, contentType: "application/javascript", body: UMAMI });
        if (h === "cloud.umami.is" && U.pathname === "/api/send") { let x = null; try { x = JSON.parse(r.postData() || "null"); } catch (e) {} rec.umamiSend.push(x); return route.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: "{}" }); }
        if (run === "live" && h === "fonts.googleapis.com") return route.fulfill({ status: 200, headers: { "content-type": "text/css; charset=utf-8", "access-control-allow-origin": "*" }, body: /Fraunces|DM\+Sans/.test(U.search) ? RSCSS : GCSS });
        if (run === "live" && h === "fonts.gstatic.com") { const f = byId[U.pathname.split("/").pop().replace(".woff2", "")]; if (f) return route.fulfill({ status: 200, headers: { "content-type": "font/woff2", "access-control-allow-origin": "*" }, body: readFileSync(new URL(f, FONTS)) }); }
        if (run === "live" && h === "maps.googleapis.com" && U.pathname.indexOf("/staticmap") !== -1) return route.fulfill({ status: 200, headers: { "content-type": "image/svg+xml" }, body: MAP_STANDIN });
        if (r.resourceType() === "image" && /perlin-noise\.png$/.test(U.pathname)) return route.fulfill({ status: 200, contentType: "image/png", body: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNoaGj4DwAFhAKAjM1mJgAAAABJRU5ErkJggg==", "base64") });
        return route.abort("blockedbyclient");
      });
      const page = await ctx.newPage();
      page.on("console", (m) => { if (m.type() === "error") rec.console.push({ phase, text: m.text().slice(0, 240), url: ((m.location() || {}).url || "").slice(0, 160) }); });
      page.on("pageerror", (e) => rec.pageErrors.push(phase + " " + String(e).slice(0, 240)));
      try {
        const resp = await page.goto(ORIGIN + p + QUERY, { waitUntil: "load", timeout: 180000 });
        rec.status = resp ? resp.status() : null;
        phase = "idle"; await sleep(2000);
        phase = "scroll"; await scrollAll(page);
        phase = "idle2";
        // a touch or mouse move on plain text (the h1), the kind of first interaction that loaded the chat before; a touch at
        // a page edge can be snapped onto a nearby link by Chrome's touch adjustment (see the integration report)
        const hb = await page.evaluate(() => { const h = document.querySelector("h1"); if (!h) return null; const r = h.getBoundingClientRect(); return r.width && r.top >= 0 && r.bottom <= innerHeight ? { x: r.x + Math.min(20, r.width / 2), y: r.y + r.height / 2 } : null; });
        if (!mobile) await page.mouse.move(hb ? hb.x : width / 2, hb ? hb.y : 400); else if (hb) await page.touchscreen.tap(hb.x, hb.y).catch(() => {});
        await page.keyboard.press("Shift");
        await sleep(run === "new" ? 6000 : 4500);
        await page.evaluate(() => document.fonts.ready);
        await page.addStyleTag({ content: "*{caret-color:transparent!important}" });
        await sleep(300);
        rec.before = await page.evaluate(STATE);
        rec.text = await page.evaluate(() => (document.body ? document.body.innerText : ""));
        await page.screenshot({ path: `${SHOTS}/integ-${name}-${width}-${run}.png` });
        await page.screenshot({ path: `${SHOTS}/integ-${name}-${width}-${run}-full.png`, fullPage: true });
        rec.bannedBeforeTap = rec.third.filter((x) => BANNED.test(x.host)).map((x) => x.phase + " " + x.type + " " + x.url.slice(0, 90));
        if (run === "new") {
          // cookie switch
          if (p === "/cookies") {
            const sw = { initial: rec.before.switch, ls0: rec.before.umamiDisabled };
            await page.locator("#pi-stats button").click();
            await sleep(300);
            const s1 = await page.evaluate(STATE); sw.afterClick = s1.switch; sw.ls1 = s1.umamiDisabled;
            await page.screenshot({ path: `${SHOTS}/integ-cookies-switch-off-${width}.png` });
            const n0 = rec.umamiSend.length;
            await page.reload({ waitUntil: "load" }); await sleep(1500);
            const s2 = await page.evaluate(STATE); sw.afterReload = s2.switch; sw.ls2 = s2.umamiDisabled; sw.sendsAfterReload = rec.umamiSend.length - n0;
            await page.locator("#pi-stats button").click(); await sleep(300);
            const s3 = await page.evaluate(STATE); sw.afterSecondClick = s3.switch; sw.ls3 = s3.umamiDisabled;
            rec.switchTest = sw;
            ok(/ on for /.test(sw.initial && sw.initial.status) && sw.ls0 === null && / off for /.test(sw.afterClick.status) && sw.ls1 === "1" && / off for /.test(sw.afterReload.status) && sw.ls2 === "1" && sw.sendsAfterReload === 0 && / on for /.test(sw.afterSecondClick.status) && sw.ls3 === null,
              name + " " + width + ": cookie switch " + JSON.stringify(sw));
          }
          // tap the chat stand-in
          phase = "tap";
          const loc = page.locator(".ae-chat-ph");
          if (await loc.count()) {
            if (mobile) await loc.first().tap(); else await loc.first().click();
            const t0 = Date.now(); let st = null;
            while (Date.now() - t0 < 12000) { st = await page.evaluate(STATE); if (st.terms || st.panel) break; await sleep(200); }
            rec.tapOpenMs = Date.now() - t0;
            await page.screenshot({ path: `${SHOTS}/integ-${name}-${width}-tap.png` });
            await page.evaluate(() => { const sr = document.querySelector("elevenlabs-convai").shadowRoot; const b = sr && [...sr.querySelectorAll("button")].find((x) => /^\s*accept\s*$/i.test(x.textContent)); if (b) b.click(); });
            let st2 = null; const t1 = Date.now();
            while (Date.now() - t1 < 5000) { st2 = await page.evaluate(STATE); if (st2.panel) break; await sleep(200); }
            rec.afterTap = { terms: st && st.terms, panel: st2 && st2.panel, uid: st2 && st2.uid, standIn: st2 && st2.ph, widgetJs: rec.widgetJs, widgetCfg: rec.widgetCfg, fp: rec.third.filter((x) => /openfpcdn|fpjs|fpcdn/.test(x.host)).length, hosts: [...new Set(rec.third.filter((x) => x.phase === "tap").map((x) => x.host))] };
          }
        }
      } catch (e) { rec.error = String(e).slice(0, 300); }
      await ctx.close();
      pair[run] = rec;
    }
    // compare and check
    const L = pair.live, N = pair.new, id = name + " " + width;
    const art = (m) => /ERR_BLOCKED_BY_CLIENT|ERR_FAILED/.test(m.text) || (m.url && !/^https:\/\/(www\.)?assuredestates\.co\.uk/.test(m.url) && m.url !== "");
    const key = (m) => m.text.replace(/\d+/g, "#") + " " + m.url.replace(/\?.*/, "");
    const liveErr = new Set(L.console.filter((m) => !art(m)).map(key));
    const newErr = N.console.filter((m) => m.phase !== "tap" && !art(m) && !liveErr.has(key(m)));
    const tapErr = N.console.filter((m) => m.phase === "tap" && !art(m) && !liveErr.has(key(m)));
    ok(!N.error, id + ": run error " + N.error);
    ok(N.bannedBeforeTap.length === 0, id + ": banned hosts before tap: " + N.bannedBeforeTap.join(" | "));
    const b = N.before || {};
    ok(b.ph === 1 && b.phHit && b.aria === "Ask a question" && !b.defined && b.uid === null, id + ": stand-in " + JSON.stringify({ ph: b.ph, hit: b.phHit, box: b.phBox, defined: b.defined, uid: b.uid }));
    const served = (N.doc || "").match(/<script\b[^<>]*cloud\.umami\.is\/script\.js[^<>]*>/g) || [];
    ok(served.length >= 1 && served.every((t) => / data-exclude-search="true"/.test(t)), id + ": served Umami tag " + served.join(" "));
    const isBundler = (N.doc || "").indexOf('<script type="__bundler/template">') !== -1;
    if (!isBundler) ok(b.umamiDom === "true", id + ": DOM Umami attribute " + b.umamiDom);
    const pv = N.umamiSend.filter((x) => x && x.type === "event" && x.payload && !x.payload.name);
    ok(N.umamiSend.every((x) => !x || !x.payload || (String(x.payload.url || "").indexOf("?") === -1)), id + ": Umami sent a query " + JSON.stringify(N.umamiSend.map((x) => x && x.payload && x.payload.url)));
    ok(newErr.length === 0 && N.pageErrors.length === 0 && !b.bundlerErr, id + ": new console/page errors " + JSON.stringify(newErr.slice(0, 4)) + " " + JSON.stringify(N.pageErrors.slice(0, 3)));
    ok(b.sideways <= 0, id + ": sideways scroll " + b.sideways + " px (live run: " + (L.before && L.before.sideways) + ")");
    ok(N.nonGet.length === 0, id + ": non-GET same-origin requests " + N.nonGet.join(", "));
    if (N.afterTap) ok(N.afterTap.terms && N.afterTap.panel && UUID.test(N.afterTap.uid || "") && N.afterTap.widgetJs === 1 && N.afterTap.fp === 0 && N.afterTap.standIn === 0 && tapErr.length === 0, id + ": tap " + JSON.stringify(N.afterTap) + " errors " + JSON.stringify(tapErr.slice(0, 3)));
    else ok(false, id + ": no tap result");
    if (p === "/privacy") ok(b.piPrivacyH2 === 16, id + ": privacy headings " + b.piPrivacyH2);
    if (p === "/complaints") ok(b.w16, id + ": W16 missing");
    if (p.startsWith("/sold/")) ok(b.mapPh >= 1 && b.staticMapImg === 0 && b.mapNote.some((t) => t === "Loads Google Maps, which may set cookies."), id + ": sold map " + JSON.stringify({ ph: b.mapPh, img: b.staticMapImg, note: b.mapNote }));
    if (p === "/register") ok(b.buyerPanel && b.buyerPanel.indexOf("Our team will contact you about properties that fit") !== -1 && b.buyerPanel.indexOf("contact you first") === -1, id + ": W7 buyer panel " + b.buyerPanel);
    ok(JSON.stringify(N.before && N.before.faces) === JSON.stringify(L.before && L.before.faces), id + ": loaded font faces differ " + JSON.stringify([L.before && L.before.faces, N.before && N.before.faces]));
    writeFileSync(`${OUT}/text/${name}-${width}-live.txt`, L.text || ""); writeFileSync(`${OUT}/text/${name}-${width}-new.txt`, N.text || "");
    const summ = (r) => ({ status: r.status, error: r.error, third: r.third.reduce((a, x) => { const k = x.phase + " " + x.host; a[k] = (a[k] || 0) + 1; return a; }, {}), ours: r.ours, banned: r.bannedBeforeTap, consoleErrors: r.console.length, consoleNonBench: r.console.filter((m) => !art(m)).map((m) => m.phase + " " + m.text.slice(0, 100) + " " + m.url.replace(/^https:\/\/assuredestates\.co\.uk/, "")), pageErrors: r.pageErrors, before: r.before && { ...r.before, buyerPanel: r.before.buyerPanel && r.before.buyerPanel.slice(0, 120) }, umamiUrls: r.umamiSend.map((x) => x && x.payload && (x.payload.name ? "event " + x.payload.name + " " : "view ") + x.payload.url), widgetJs: r.widgetJs, afterTap: r.afterTap, tapOpenMs: r.tapOpenMs, switchTest: r.switchTest });
    results.push({ name, path: p, width, live: summ(L), new: summ(N), newConsoleErrors: newErr.map((m) => m.text.slice(0, 120)) });
    console.log(id, "| banned before tap:", N.bannedBeforeTap.length, "(live run:", L.bannedBeforeTap.length + ")", "| stand-in", b.ph, b.phHit, "| tap", N.afterTap && N.afterTap.terms && N.afterTap.panel, "| umami", b.umamiDom, "| sideways", b.sideways, "| new errors", newErr.length, "| live GETs so far", stats.live);
  }
}
await browser.close();
writeFileSync(OUT + "/browser-results.json", JSON.stringify(results, null, 1));
console.log("pass", pass, "fail", fail, "| live GETs", stats.live, "cached", stats.cached);
for (const f of fails) console.log("FAIL", f);
process.exitCode = fail ? 1 : 0;
