// node test/chat-ui.mjs : look and behaviour of the chat stand-in, against the real widget (bundle 0.30.0 with the
// agent's real widget config stubbed). Writes screenshots to /home/user/pi/shots/chat-*.png.
//  1. Look: /privacy and /sell (bundler page, has .ae-mobile-bar) at 1440x900, 768x1024 (touch) and 390x844 (touch):
//     the real orb (unchanged page, live loader) and the stand-in (transformed page) must sit in the same place and
//     have the same size; full-page shots of both and a side-by-side zoom (chat-compare-<width>.png).
//     The lift rule: with the inline "bottom:0!important" fix removed, both must sit 70 px higher on <=900px.
//  2. Hover bubble on desktop; keyboard focus + Enter opens the chat; once-per-tab tip on touch (sessionStorage hxAsk);
//     "tiny" variant on <=600px; hidden while the phone menu is open.
//  3. Fallback: widget script fails -> message at once; widget config fails -> message after 10 s, no second script;
//     slow script (13 s) -> message at 10 s, then the real orb replaces stand-in and message, without opening.
//  4. Storage full or blocked: the chat still starts with our random ID (user-id attribute), no FingerprintJS.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { loadBlock } from "../harness/load.mjs";
import { launch, newBench, sleep, SITE, fileOf, WIDGET_URL } from "../harness/chat-env.mjs";
// round 2: PI_SHOTS / PI_PO2_DIR move the screenshots and the saved pages
const SHOTS = process.env.PI_SHOTS || "/home/user/pi/shots", DIR = process.env.PI_PO2_DIR || "/home/user/pi/work/chat-stats/po2";
mkdirSync(SHOTS, { recursive: true });
const B = await loadBlock();
const browser = await launch();
let pass = 0, fail = 0; const fails = [], out = { look: [], ui: {} };
const ok = (c, msg) => { if (c) pass++; else { fail++; fails.push(msg); } return c; };
const SIZES = [[1440, 900, false], [768, 1024, true], [390, 844, true]];
const NOTIP = "try{sessionStorage.setItem('hxAsk','1')}catch(e){}";
async function waitFor(page, fn, ms, arg) { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn, arg).catch(() => false)) return true; await sleep(120); } return false; }
const realOrb = () => { const e = document.querySelector("elevenlabs-convai"), sr = e && e.shadowRoot; const b = sr && [...sr.querySelectorAll("button")].find((x) => x.classList.contains("rounded-full") && x.classList.contains("w-12")); if (!b) return null; const r = b.getBoundingClientRect(), de = document.documentElement; return { right: Math.round(de.clientWidth - r.right), bottom: Math.round(de.clientHeight - r.bottom), w: Math.round(r.width), h: Math.round(r.height), x: r.x, y: r.y }; };
const phOrb = () => { const b = document.querySelector(".ae-chat-ph"); if (!b) return null; const r = b.getBoundingClientRect(), de = document.documentElement; return { right: Math.round(de.clientWidth - r.right), bottom: Math.round(de.clientHeight - r.bottom), w: Math.round(r.width), h: Math.round(r.height), x: r.x, y: r.y, vis: getComputedStyle(b).visibility }; };
const noIpf = (h) => h.split("@media (max-width:900px){html body:has(.ae-mobile-bar) elevenlabs-convai{bottom:0!important}}").join("");

async function shoot(html, path, w, h, touch, mode, file) {
  const b = await newBench(browser, { width: w, height: h, mobile: touch, scale: 2 });
  await b.ctx.addInitScript(NOTIP);
  b.docs[path] = html;
  await b.page.goto(SITE + path, { waitUntil: "load" });
  let rect = null, variant = null;
  if (mode === "real") {
    await b.page.keyboard.press("Shift");
    await waitFor(b.page, realOrb, 15000);
    await sleep(1200);
    rect = await b.page.evaluate(realOrb);
  } else {
    await sleep(1500);
    rect = await b.page.evaluate(phOrb);
  }
  variant = await b.page.evaluate(() => document.querySelector("elevenlabs-convai").getAttribute("variant"));
  if (file) await b.page.screenshot({ path: file });
  let crop = null;
  if (rect) crop = (await b.page.screenshot({ clip: { x: rect.x - 24, y: rect.y - 24, width: 96, height: 96 } })).toString("base64");
  await b.ctx.close();
  return { rect, crop, variant, widgetJs: b.log.widgetJs };
}

// 1. Look
for (const path of ["/privacy", "/sell"]) {
  const orig = readFileSync(DIR + "/" + fileOf(path), "utf8"), tr = B.piHtml(orig, path, new URL(SITE + path));
  const tag = path === "/" ? "home" : path.slice(1);
  for (const [w, h, touch] of SIZES) {
    const real = await shoot(orig, path, w, h, touch, "real", `${SHOTS}/chat-real-${tag}-${w}.png`);
    const ph = await shoot(tr, path, w, h, touch, "ph", `${SHOTS}/chat-placeholder-${tag}-${w}.png`);
    const same = real.rect && ph.rect && ["right", "bottom", "w", "h"].every((k) => real.rect[k] === ph.rect[k]);
    ok(same, `look ${path} ${w}: real ${JSON.stringify(real.rect)} vs stand-in ${JSON.stringify(ph.rect)}`);
    ok(ph.widgetJs === 0, `look ${path} ${w}: stand-in page loaded the widget`);
    ok(real.variant === ph.variant && (w <= 600 ? ph.variant === "tiny" : ph.variant === null), `look ${path} ${w}: variant real ${real.variant} stand-in ${ph.variant}`);
    const row = { page: path, width: w, real: real.rect, standIn: ph.rect, variant: ph.variant };
    if (w <= 900 && path === "/sell") { // the lift rule, with the inline bottom:0!important fix taken out of both pages
      const r2 = await shoot(noIpf(orig), path, w, h, touch, "real", null), p2 = await shoot(noIpf(tr), path, w, h, touch, "ph", null);
      ok(r2.rect && p2.rect && r2.rect.bottom === p2.rect.bottom && r2.rect.right === p2.rect.right && p2.rect.bottom === 102, `lift ${path} ${w}: real ${JSON.stringify(r2.rect)} stand-in ${JSON.stringify(p2.rect)}`);
      row.liftTest = { real: r2.rect, standIn: p2.rect };
    }
    out.look.push(row);
    if (path === "/privacy") {
      const p = await browser.newPage({ viewport: { width: 560, height: 300 } });
      await p.setContent(`<body style="margin:0;font:600 15px Inter,system-ui,sans-serif;background:#f4f5f6;color:#1E2328"><div style="display:flex;gap:28px;padding:22px"><figure style="margin:0"><img src="data:image/png;base64,${real.crop}" width="240" height="240" style="image-rendering:auto;border:1px solid #DADDE1;background:#fff"><figcaption>Real widget orb (${w}px)</figcaption></figure><figure style="margin:0"><img src="data:image/png;base64,${ph.crop}" width="240" height="240" style="border:1px solid #DADDE1;background:#fff"><figcaption>Stand-in before tap (${w}px)</figcaption></figure></div></body>`);
      await p.screenshot({ path: `${SHOTS}/chat-compare-${w}.png` });
      await p.close();
    }
    console.log("look", path, w, same ? "same place" : "DIFFERENT", JSON.stringify(real.rect), JSON.stringify(ph.rect));
  }
}

// 2. Behaviour
const privacy = B.piHtml(readFileSync(DIR + "/_privacy.html", "utf8"), "/privacy", new URL(SITE + "/privacy"));
{ // hover bubble (desktop)
  const b = await newBench(browser, { width: 1440, height: 900 });
  b.docs["/privacy"] = privacy;
  await b.page.goto(SITE + "/privacy", { waitUntil: "load" });
  await sleep(1000);
  await b.page.hover(".ae-chat-ph"); await sleep(400);
  const t = await b.page.evaluate(() => { const e = document.querySelector(".ae-chat-tip"), o = document.querySelector(".ae-chat-ph"); if (!e) return null; const r = e.getBoundingClientRect(), q = o.getBoundingClientRect(); return { on: e.classList.contains("on"), text: e.textContent, opacity: getComputedStyle(e).opacity, gapToOrb: Math.round(q.left - r.right), midY: Math.round(r.top + r.height / 2 - (q.top + q.height / 2)), one: document.querySelectorAll(".ae-chat-tip").length, oldHidden: [...document.querySelectorAll(".hx-askb")].every((x) => getComputedStyle(x).display === "none") }; });
  await b.page.screenshot({ path: `${SHOTS}/chat-hover-1440.png`, clip: { x: 1100, y: 740, width: 340, height: 160 } });
  ok(t && t.on && t.text === "Ask a question" && t.opacity === "1" && t.one === 1 && Math.abs(t.midY) <= 1, "hover bubble " + JSON.stringify(t));
  await b.page.mouse.move(400, 400); await sleep(400);
  const off = await b.page.evaluate(() => !document.querySelector(".ae-chat-tip.on"));
  ok(off, "hover bubble hides on mouse out");
  out.ui.hover = { ...t, hidesOnMouseOut: off };
  // keyboard: focus + Enter
  await b.page.evaluate(() => document.querySelector(".ae-chat-ph").focus());
  await b.page.keyboard.press("Enter");
  const terms = await waitFor(b.page, () => { const e = document.querySelector("elevenlabs-convai"), sr = e && e.shadowRoot; return !!(sr && /automated assistant/.test(sr.textContent || "")); }, 12000);
  ok(terms && b.log.widgetJs === 1, "keyboard Enter opens the chat (terms shown), widget script " + b.log.widgetJs);
  const focus = await b.page.evaluate(() => { const a = document.activeElement; return a ? a.tagName + (a.shadowRoot && a.shadowRoot.activeElement ? ">" + a.shadowRoot.activeElement.tagName + ":" + (a.shadowRoot.activeElement.textContent || "").trim().slice(0, 20) : "") : null; });
  out.ui.keyboard = { opened: terms, widgetJs: b.log.widgetJs, focusAfter: focus };
  await sleep(700); await b.page.screenshot({ path: `${SHOTS}/chat-terms-1440.png` });
  // the real orb gets our bubble after the chat has loaded (Cancel the terms, hover the orb)
  await b.page.evaluate(() => { const sr = document.querySelector("elevenlabs-convai").shadowRoot; const c = [...sr.querySelectorAll("button")].find((x) => /cancel/i.test(x.textContent)); if (c) c.click(); });
  await sleep(600);
  const ro = await b.page.evaluate(realOrb);
  if (ro) { await b.page.mouse.move(ro.x + 24, ro.y + 24); await sleep(400); }
  const t2 = await b.page.evaluate(() => ({ on: !!document.querySelector(".ae-chat-tip.on"), tips: document.querySelectorAll(".ae-chat-tip").length, oldShown: [...document.querySelectorAll(".hx-askb")].filter((x) => getComputedStyle(x).display !== "none").length }));
  ok(ro && t2.on && t2.tips === 1 && t2.oldShown === 0, "bubble on the real orb after load " + JSON.stringify({ ro, ...t2 }));
  out.ui.realOrbBubble = t2;
  const errs = b.log.console.filter((m) => m.type === "error" && !/cloudflareinsights/.test(m.text + m.url));
  ok(errs.length === 0 && b.log.pageErrors.length === 0, "hover/keyboard console errors " + JSON.stringify(errs.slice(0, 3)) + JSON.stringify(b.log.pageErrors.slice(0, 3)));
  await b.ctx.close();
}
{ // touch tip once per tab, tiny variant, phone menu
  const b = await newBench(browser, { width: 390, height: 844, mobile: true });
  b.docs["/privacy"] = privacy;
  await b.page.goto(SITE + "/privacy", { waitUntil: "load" });
  const shown = await waitFor(b.page, () => !!document.querySelector(".ae-chat-tip.on"), 5000);
  const at = await b.page.evaluate(() => ({ hxAsk: sessionStorage.getItem("hxAsk"), variant: document.querySelector("elevenlabs-convai").getAttribute("variant") }));
  await b.page.screenshot({ path: `${SHOTS}/chat-tip-390.png` });
  const hid = await waitFor(b.page, () => !document.querySelector(".ae-chat-tip.on"), 7000);
  ok(shown && at.hxAsk === "1" && hid, "touch tip shown once then hidden " + JSON.stringify({ shown, hid, ...at }));
  ok(at.variant === "tiny", "tiny variant at 390: " + at.variant);
  await b.page.reload({ waitUntil: "load" });
  await sleep(4500);
  const again = await b.page.evaluate(() => !!document.querySelector(".ae-chat-tip.on"));
  ok(!again, "touch tip not shown again in the same tab");
  await b.page.evaluate(() => { document.querySelector("header details.ae-mm").open = true; });
  await sleep(300);
  const menu = await b.page.evaluate(() => getComputedStyle(document.querySelector(".ae-chat-ph")).visibility);
  await b.page.screenshot({ path: `${SHOTS}/chat-menu-open-390.png` });
  await b.page.evaluate(() => { document.querySelector("header details.ae-mm").open = false; });
  await sleep(300);
  const menu2 = await b.page.evaluate(() => getComputedStyle(document.querySelector(".ae-chat-ph")).visibility);
  ok(menu === "hidden" && menu2 === "visible", "phone menu hides the stand-in: open " + menu + ", closed " + menu2);
  ok(b.log.widgetJs === 0, "touch page: no widget loaded without a tap");
  out.ui.touch = { tipShown: shown, hxAsk: at.hxAsk, tipHidden: hid, tipAgainSameTab: again, variant: at.variant, menuOpen: menu, menuClosed: menu2 };
  // tap on a touch screen
  await b.page.tap(".ae-chat-ph");
  const terms = await waitFor(b.page, () => { const e = document.querySelector("elevenlabs-convai"), sr = e && e.shadowRoot; return !!(sr && /automated assistant/.test(sr.textContent || "")); }, 12000);
  ok(terms && b.log.widgetJs === 1, "touch tap opens the chat");
  await sleep(700); await b.page.screenshot({ path: `${SHOTS}/chat-terms-390.png` });
  await b.ctx.close();
}
// 3. Fallback
for (const [name, opts] of [["script fails", { failScript: true }], ["config fails", { failConfig: true }]]) {
  const b = await newBench(browser, { width: 390, height: 844, mobile: true });
  await b.ctx.addInitScript(NOTIP);
  if (opts.failScript) await b.page.route(WIDGET_URL, (r) => r.abort("connectionfailed"));
  if (opts.failConfig) await b.page.route(/elevenlabs\.io\/v1\/convai\/agents\/.*\/widget/, (r) => r.fulfill({ status: 500, body: "{}" }));
  b.docs["/privacy"] = privacy;
  await b.page.goto(SITE + "/privacy", { waitUntil: "load" });
  await sleep(800);
  const t0 = Date.now();
  await b.page.tap(".ae-chat-ph");
  const busy = await b.page.evaluate(() => { const p = document.querySelector(".ae-chat-ph"); return p ? p.classList.contains("ae-busy") + "/" + p.getAttribute("aria-busy") : "gone"; });
  const shown = await waitFor(b.page, () => !!document.querySelector(".ae-chat-fail"), 13000);
  const secs = Math.round((Date.now() - t0) / 100) / 10;
  const f = await b.page.evaluate(() => { const e = document.querySelector(".ae-chat-fail"); if (!e) return null; const p = document.querySelector(".ae-chat-ph"); const r = e.getBoundingClientRect(), q = p && p.getBoundingClientRect(); return { text: e.textContent.replace("×", "").trim(), role: e.getAttribute("role"), links: [...e.querySelectorAll("a")].map((a) => a.textContent + " " + a.getAttribute("href")), aboveOrb: q ? Math.round(q.top - r.bottom) : null, inView: r.left >= 0 && r.right <= innerWidth, phBusy: p ? p.classList.contains("ae-busy") : null }; });
  await b.page.screenshot({ path: `${SHOTS}/chat-fallback-${opts.failScript ? "script" : "config"}-390.png` });
  ok(shown && f && f.text === "Chat couldn't load. Call or WhatsApp us on 0121 815 0208." && f.links.includes("Call tel:+441218150208") && f.links.includes("WhatsApp https://wa.me/441218150208") && f.inView && f.phBusy === false, name + ": fallback " + JSON.stringify({ secs, ...f }));
  ok(opts.failScript ? secs < 3 : secs >= 9.5 && secs < 12.5, name + ": fallback timing " + secs + " s");
  await b.page.tap(".ae-chat-ph"); await sleep(1500);
  const scripts = await b.page.evaluate((W) => [...document.querySelectorAll("script[src]")].filter((s) => s.src === W).length, WIDGET_URL);
  if (opts.failConfig) ok(scripts === 1 && b.log.widgetJs === 1, name + ": second tap does not load the script again (" + scripts + ", " + b.log.widgetJs + ")");
  else ok(scripts === 0, name + ": failed script element removed, retry allowed (" + scripts + " left)");
  await b.page.evaluate(() => { const x = document.querySelector(".ae-chat-x"); if (x) x.click(); });
  const closed = await b.page.evaluate(() => !document.querySelector(".ae-chat-fail"));
  ok(closed, name + ": Close button removes the message");
  out.ui["fallback " + name] = { busyAfterTap: busy, shownAfterSeconds: secs, ...f, secondTapScripts: scripts, closed };
  await b.ctx.close();
}
{ // slow script: message at 10 s, then the widget arrives at ~13 s: message and stand-in go, the real orb shows, not opened
  const b = await newBench(browser, { width: 1440, height: 900 });
  await b.ctx.addInitScript(NOTIP);
  const body = readFileSync("/home/user/pi/site-scan/vendor-el/package/dist/index.js");
  await b.page.route(WIDGET_URL, async (r) => { await sleep(13000); await r.fulfill({ status: 200, contentType: "application/javascript", headers: { "access-control-allow-origin": "*" }, body }); });
  b.docs["/privacy"] = privacy;
  await b.page.goto(SITE + "/privacy", { waitUntil: "load" });
  await sleep(800);
  await b.page.click(".ae-chat-ph");
  const msg = await waitFor(b.page, () => !!document.querySelector(".ae-chat-fail"), 11500);
  const late = await waitFor(b.page, () => { const e = document.querySelector("elevenlabs-convai"), sr = e && e.shadowRoot; return !!(sr && sr.querySelector("button")); }, 8000);
  await sleep(800);
  const st = await b.page.evaluate(() => { const sr = document.querySelector("elevenlabs-convai").shadowRoot; return { fail: !!document.querySelector(".ae-chat-fail"), ph: document.querySelectorAll(".ae-chat-ph").length, terms: /automated assistant/.test(sr.textContent || ""), scripts: [...document.querySelectorAll("script[src]")].filter((x) => x.src.includes("convai-widget-embed")).length }; });
  ok(msg && late && !st.fail && st.ph === 0 && !st.terms && st.scripts === 1, "slow script: message, then real orb without opening " + JSON.stringify({ msg, late, ...st }));
  out.ui["slow script"] = { messageShown: msg, widgetDrewLater: late, ...st };
  await b.ctx.close();
}
// 4. Storage full or blocked (added in review, 23 Dec 2026): the widget must still get our random ID (as user-id) and
//    never run FingerprintJS (which builds an OfflineAudioContext and writes its own visitorId); normal storage keeps
//    the ID in localStorage only, with no user-id attribute (the widget's resume key stays as before).
for (const mode of ["normal", "quota", "blocked"]) {
  const b = await newBench(browser, { width: 1440, height: 900 });
  await b.ctx.addInitScript(NOTIP);
  await b.ctx.addInitScript((m) => {
    window.__rv = { audio: 0, writes: [] };
    const O = window.OfflineAudioContext; if (O) window.OfflineAudioContext = function () { window.__rv.audio++; return new O(...arguments); };
    const si = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (k === "elevenlabs_convai_user_id") { window.__rv.writes.push(String(v)); if (m === "quota") throw new DOMException("full", "QuotaExceededError"); } return si.call(this, k, v); };
    if (m === "blocked") Object.defineProperty(window, "localStorage", { configurable: true, get() { throw new DOMException("denied", "SecurityError"); } });
  }, mode);
  b.docs["/privacy"] = privacy;
  await b.page.goto(SITE + "/privacy", { waitUntil: "load" });
  await sleep(800);
  await b.page.click(".ae-chat-ph");
  await waitFor(b.page, () => { const sr = document.querySelector("elevenlabs-convai").shadowRoot; return !!(sr && /automated assistant/.test(sr.textContent || "")); }, 12000);
  await b.page.evaluate(() => { const sr = document.querySelector("elevenlabs-convai").shadowRoot; const a = [...sr.querySelectorAll("button")].find((x) => /^\s*accept\s*$/i.test(x.textContent)); if (a) a.click(); });
  const panel = await waitFor(b.page, () => { const sr = document.querySelector("elevenlabs-convai").shadowRoot; return !!(sr && sr.querySelector("textarea")); }, 5000);
  if (panel) { await b.page.evaluate(() => document.querySelector("elevenlabs-convai").shadowRoot.querySelector("textarea").focus()); await b.page.keyboard.type("test"); await b.page.keyboard.press("Enter"); }
  await sleep(4000);
  const r = await b.page.evaluate(() => ({ ...window.__rv, attr: document.querySelector("elevenlabs-convai").getAttribute("user-id") }));
  const ws = b.log.third.filter((x) => x.type === "websocket").length;
  const U = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  const good = mode === "normal" ? r.attr === null && r.writes.length === 1 && U.test(r.writes[0])
    : U.test(r.attr || "") && r.writes.length <= 1 && (mode === "blocked" || r.writes[0] === r.attr);
  ok(panel && good && r.audio === 0 && ws === 1 && b.log.pageErrors.length === 0, "storage " + mode + ": " + JSON.stringify({ panel, ...r, ws, pageErrors: b.log.pageErrors }));
  out.ui["storage " + mode] = { panel, ...r, conversationSocket: ws, pageErrors: b.log.pageErrors.length };
  await b.ctx.close();
}
await browser.close();
writeFileSync(process.env.PI_CHAT_OUT || "/home/user/pi/work/chat-stats/ui-results.json", JSON.stringify({ pass, fail, fails, ...out }, null, 1));
console.log("checks passed", pass, "failed", fail);
for (const m of fails) console.log("FAIL", m);
process.exit(fail ? 1 : 0);
