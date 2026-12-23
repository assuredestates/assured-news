// node test/chat-browser.mjs : Playwright proof for the chat and stats parts on transformed pages.
// Each page (browser "po2" variant and curl variant) is served under https://assuredestates.co.uk with the transformed
// HTML as the document (harness/chat-env.mjs: same-origin assets from a local cache filled by spaced GETs, third
// parties stubbed or aborted and logged). Per page:
//  (a) load, scroll to the end, move the mouse, press a key, 10 s idle: no request to unpkg / elevenlabs / openfpcdn,
//      one stand-in orb with aria-label "Ask a question", z-index 2147483600, 32 px from the right and bottom;
//  (b) tap the stand-in: widget script requested once (one <script src> in the DOM), localStorage
//      elevenlabs_convai_user_id is a fresh UUID set before the script was requested, default-expanded="true", the
//      widget opens the way a tap on the real orb does (terms first; Accept is pressed locally, then the chat panel
//      shows), no FingerprintJS / openfpcdn request; on /privacy (po2) a test message is also "sent" so the widget
//      starts a session: it must use the stored ID (no FingerprintJS); every ElevenLabs request is aborted locally;
//  (d) no console errors or page errors, no "[bundle]" error box;
//  (e) the Umami tag carries data-exclude-search="true" (served HTML, and the live DOM where the tag stays).
// Step (a) also runs on the UNCHANGED page first, to show what the live loader does and to tell errors that are
// already on the live page (listed, not counted) from new ones.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { loadBlock } from "../harness/load.mjs";
import { launch, newBench, sleep, SITE, fileOf, WIDGET_URL, liveGetCount } from "../harness/chat-env.mjs";
const PAGES = process.env.PI_PAGES ? process.env.PI_PAGES.split(",") : ["/privacy", "/", "/sell", "/auctions/lots", "/news", "/house-prices/stafford"];
// round 2: PI_PO2_DIR / PI_CURL_DIR / PI_SHOTS move the saved pages and the screenshots
const VARIANTS = { po2: process.env.PI_PO2_DIR || "/home/user/pi/work/chat-stats/po2", curl: process.env.PI_CURL_DIR || "/home/user/pi/crawl" };
if (process.env.PI_VARIANTS) for (const k of Object.keys(VARIANTS)) if (!process.env.PI_VARIANTS.split(",").includes(k)) delete VARIANTS[k];
const SHOTS = process.env.PI_SHOTS || "/home/user/pi/shots";
mkdirSync(SHOTS, { recursive: true });
const B = await loadBlock();
const browser = await launch();
let pass = 0, fail = 0; const fails = [], rows = [];
const ok = (c, msg) => { if (c) pass++; else { fail++; fails.push(msg); } return c; };
const isTrack = (h) => /(^|\.)(unpkg\.com|elevenlabs\.io|openfpcdn\.io|fpjs\.io|fpcdn\.io)$/.test(h);
const isFp = (h) => /(^|\.)(openfpcdn\.io|fpjs\.io|fpcdn\.io)$/.test(h);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const INIT = `(() => { window.__piT = {}; const si = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === "elevenlabs_convai_user_id") (window.__piT.uid = window.__piT.uid || []).push([performance.now(), String(v)]); return si.call(this, k, v); }; })();`;
const STATE = (W) => {
  const ph = [...document.querySelectorAll(".ae-chat-ph")], el = [...document.querySelectorAll("elevenlabs-convai")];
  const r = ph[0] && ph[0].getBoundingClientRect(), de = document.documentElement;
  const sr = el[0] && el[0].shadowRoot, btns = sr ? [...sr.querySelectorAll("button")].map((b) => (b.getAttribute("aria-label") || b.textContent || "").trim().slice(0, 30)) : [];
  const um = document.querySelector('script[src="https://cloud.umami.is/script.js"]');
  const res = performance.getEntriesByName(W)[0];
  return {
    ph: ph.length, convai: el.length, aria: ph[0] && ph[0].getAttribute("aria-label"), tag: ph[0] && ph[0].tagName,
    phRect: r ? { right: Math.round(de.clientWidth - r.right), bottom: Math.round(de.clientHeight - r.bottom), w: Math.round(r.width), h: Math.round(r.height) } : null,
    phVisible: ph[0] ? getComputedStyle(ph[0]).visibility : null, hostZ: el[0] ? getComputedStyle(el[0]).zIndex : null,
    widgetScripts: [...document.querySelectorAll("script[src]")].filter((s) => s.src === W).length,
    widgetReqStart: res ? res.startTime : null, uidLog: (window.__piT && window.__piT.uid) || [],
    uid: localStorage.getItem("elevenlabs_convai_user_id"), defExp: el.map((e) => e.getAttribute("default-expanded")),
    defined: !!customElements.get("elevenlabs-convai"), btns, textarea: !!(sr && sr.querySelector("textarea")),
    umamiAttr: um ? um.getAttribute("data-exclude-search") : "(no tag in DOM)", bundlerErr: !!document.getElementById("__bundler_err"),
    terms: !!(sr && /automated assistant/.test(sr.textContent || "")),
  };
};
async function scrollAll(page) {
  for (let i = 0; i < 80; i++) {
    const done = await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 4).catch(() => true);
    if (done) break;
    await page.mouse.wheel(0, 900); await sleep(110);
  }
}
const shadowClick = (page, re) => page.evaluate((src) => { const sr = document.querySelector("elevenlabs-convai").shadowRoot; const b = [...sr.querySelectorAll("button")].find((x) => new RegExp(src, "i").test((x.getAttribute("aria-label") || "") + " " + x.textContent)); if (b) b.click(); return !!b; }, re);
async function waitFor(page, fn, ms) { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn).catch(() => false)) return true; await sleep(150); } return false; }

for (const [vn, dir] of Object.entries(VARIANTS)) {
  for (const path of PAGES) {
    const id = vn + " " + path;
    const orig = readFileSync(dir + "/" + fileOf(path), "utf8");
    const html = B.piHtml(orig, path, new URL(SITE + path));
    const isBundler = html.indexOf('<script type="__bundler/template">') >= 0;
    const row = { page: path, variant: vn, bundler: isBundler };
    let baseErrs = [];
    { // the unchanged page, for comparison (what the live loader does) and for errors that are already there

      const b0 = await newBench(browser, { width: 1440, height: 900 });
      b0.docs[path] = orig;
      await b0.page.goto(SITE + path, { waitUntil: "load" });
      await scrollAll(b0.page); await b0.page.mouse.move(700, 400); await b0.page.keyboard.press("Shift"); await sleep(10000);
      row.baselineTracking = [...new Set(b0.log.third.filter((x) => isTrack(x.host)).map((x) => x.host))];
      row.baselineWidgetJs = b0.log.widgetJs;
      baseErrs = b0.log.console.filter((m) => m.type === "error");
      await b0.ctx.close();
    }
    const b = await newBench(browser, { width: 1440, height: 900 });
    await b.ctx.addInitScript(INIT);
    b.docs[path] = html;
    await b.page.goto(SITE + path, { waitUntil: "load" });
    await scrollAll(b.page);
    await b.page.mouse.move(700, 400); await b.page.keyboard.press("Shift");
    await sleep(10000);
    // (a)
    const tA = b.log.third.filter((x) => isTrack(x.host));
    ok(tA.length === 0, id + ": (a) tracking requests before tap: " + tA.map((x) => x.url).join(", "));
    const s1 = await b.page.evaluate(STATE, WIDGET_URL);
    ok(s1.ph === 1 && s1.convai === 1, id + ": (a) stand-in/element count " + s1.ph + "/" + s1.convai);
    ok(s1.aria === "Ask a question" && s1.tag === "BUTTON", id + ": (a) stand-in is a button with aria-label");
    ok(s1.hostZ === "2147483600", id + ": (a) z-index " + s1.hostZ);
    ok(s1.phRect && s1.phRect.right === 32 && s1.phRect.bottom === 32 && s1.phRect.w === 48 && s1.phRect.h === 48, id + ": (a) stand-in place " + JSON.stringify(s1.phRect));
    ok(!s1.defined && s1.widgetScripts === 0 && s1.uid === null, id + ": (a) widget defined/script/ID before tap");
    row.a = { tracking: tA.length, standIn: s1.ph, place: s1.phRect, sameOriginGets: b.log.sameOrigin };
    // (e)
    const tagServed = (html.match(/<script\b[^<>]*cloud\.umami\.is\/script\.js[^<>]*>/g) || []);
    ok(tagServed.length === 1 && / data-exclude-search="true"/.test(tagServed[0]), id + ": (e) served Umami tag " + tagServed.join(" "));
    if (!isBundler) ok(s1.umamiAttr === "true", id + ": (e) DOM Umami tag attr " + s1.umamiAttr);
    row.e = { served: tagServed[0], dom: s1.umamiAttr };
    // (b)
    await b.page.click(".ae-chat-ph");
    const opened = await waitFor(b.page, () => { const e = document.querySelector("elevenlabs-convai"), sr = e && e.shadowRoot; return !!(sr && /automated assistant/.test(sr.textContent || "")); }, 12000);
    const s2 = await b.page.evaluate(STATE, WIDGET_URL);
    ok(opened && s2.terms, id + ": (b) terms shown after tap " + JSON.stringify(s2.btns));
    ok(b.log.widgetJs === 1 && s2.widgetScripts === 1, id + ": (b) widget script requests " + b.log.widgetJs + ", script elements " + s2.widgetScripts);
    ok(UUID.test(s2.uid || ""), id + ": (b) user id " + s2.uid);
    ok(s2.uidLog.length === 1 && s2.widgetReqStart !== null && s2.uidLog[0][0] <= s2.widgetReqStart, id + ": (b) id set before the script request " + JSON.stringify(s2.uidLog) + " " + s2.widgetReqStart);
    ok(s2.defExp.length === 1 && s2.defExp[0] === "true", id + ": (b) default-expanded " + JSON.stringify(s2.defExp));
    ok(s2.ph === 0, id + ": (b) stand-in still there after the widget drew itself");
    await shadowClick(b.page, "^\\s*accept\\s*$");
    const expanded = await waitFor(b.page, () => { const sr = document.querySelector("elevenlabs-convai").shadowRoot; return !!(sr && sr.querySelector("textarea")); }, 5000);
    const s3 = await b.page.evaluate(STATE, WIDGET_URL);
    ok(expanded && s3.textarea, id + ": (b) chat panel open after Accept " + JSON.stringify(s3.btns));
    let sent = null;
    if (vn === "po2" && path === "/privacy") {
      await b.page.evaluate(() => { const ta = document.querySelector("elevenlabs-convai").shadowRoot.querySelector("textarea"); ta.focus(); });
      await b.page.keyboard.type("test"); await b.page.keyboard.press("Enter");
      await sleep(4000);
      const s4 = await b.page.evaluate(STATE, WIDGET_URL);
      sent = { uidAfter: s4.uid, same: s4.uid === s2.uid, uidWrites: s4.uidLog.length, elevenRequests: b.log.third.filter((x) => /elevenlabs\.io$/.test(x.host)).map((x) => x.type + " " + x.url.replace(/\?.*/, "?...")) };
      ok(sent.same && sent.uidWrites === 1, id + ": (b) chat start kept our ID " + JSON.stringify(sent));
    }
    const fp = b.log.third.filter((x) => isFp(x.host));
    ok(fp.length === 0, id + ": (b) FingerprintJS requests " + fp.map((x) => x.url).join(", "));
    ok(b.log.widgetJs === 1, id + ": (b) widget script requested again");
    // (d)
    // The Cloudflare Web Analytics beacon is added by Cloudflare's edge (it is in the saved pages, not in the Worker's
    // HTML; the lead switches it off); the bench answers it with an empty script, which then fails its integrity hash.
    const artefact = (m) => /static\.cloudflareinsights\.com/.test(m.text + " " + m.url);
    const known = (m) => baseErrs.some((x) => x.text === m.text && x.url === m.url);
    const errs = b.log.console.filter((m) => m.type === "error" && !artefact(m) && !known(m));
    row.benchArtefacts = b.log.console.filter((m) => m.type === "error" && artefact(m)).length;
    row.errorsAlsoOnUnchangedPage = b.log.console.filter((m) => m.type === "error" && !artefact(m) && known(m)).map((m) => m.text.slice(0, 80) + " " + m.url.replace(/^https:\/\/assuredestates\.co\.uk/, ""));
    ok(errs.length === 0 && b.log.pageErrors.length === 0 && !s3.bundlerErr, id + ": (d) console errors " + JSON.stringify(errs.slice(0, 5)) + " page errors " + JSON.stringify(b.log.pageErrors.slice(0, 3)) + " bundlerErr " + s3.bundlerErr);
    ok(b.log.posts.length === 0, id + ": POST to the site " + b.log.posts.join(", "));
    row.b = { widgetJs: b.log.widgetJs, widgetCfg: b.log.widgetCfg, uid: s2.uid, defaultExpanded: s2.defExp, terms: s2.terms, panel: s3.textarea, fingerprint: fp.length, sent };
    row.d = { consoleErrors: errs.length, warnings: b.log.console.filter((m) => m.type === "warning").map((m) => m.text.slice(0, 90)).filter((t) => !/GL Driver|GPU stall/.test(t)).slice(0, 4), pageErrors: b.log.pageErrors.length, bundlerErr: s3.bundlerErr };
    row.thirdHosts = [...new Set(b.log.third.map((x) => x.host))];
    if (vn === "po2") await b.page.screenshot({ path: `${SHOTS}/chat-open-${path === "/" ? "home" : path.slice(1).replace(/\//g, "-")}-1440.png` });
    await b.ctx.close();
    rows.push(row);
    console.log(id, "done", JSON.stringify({ a: row.a.tracking, b: [row.b.widgetJs, row.b.terms, row.b.panel], d: row.d.consoleErrors, baseline: row.baselineTracking }));
  }
}
await browser.close();
writeFileSync(process.env.PI_CHAT_OUT || "/home/user/pi/work/chat-stats/browser-results.json", JSON.stringify({ pass, fail, fails, rows, liveGets: liveGetCount() }, null, 1));
console.log("checks passed", pass, "failed", fail, "| live GETs this run", liveGetCount());
for (const m of fails) console.log("FAIL", m);
process.exit(fail ? 1 : 0);
