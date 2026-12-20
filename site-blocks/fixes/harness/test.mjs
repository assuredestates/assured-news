// Behaviour tests for Fixes v1, in a real browser, on live pages passed through the block locally.
// Nothing is sent: form posts are caught. Run: NODE_USE_ENV_PROXY=1 node harness/test.mjs [group ...]
// After a deploy, FX_LIVE=1 runs the same checks against the live site itself.
import fs from "node:fs";
import { launch, open, sideways, ORIGIN } from "./lib.mjs";
const only = process.argv.slice(2), want = (g) => !only.length || only.includes(g);
const shots = process.env.SHOTS || "";
if (shots) fs.mkdirSync(shots, { recursive: true });
let pass = 0; const fails = [];
function ok(cond, name, extra) { if (cond) pass++; else { fails.push(name + (extra !== undefined ? " :: " + JSON.stringify(extra) : "")); console.log("  FAIL", name, extra !== undefined ? JSON.stringify(extra) : ""); } }
const shot = async (p, name, o = {}) => { if (shots) await p.waitForTimeout(350); if (shots) await p.screenshot({ path: shots + "/" + name + ".png", ...o }); };
const b = await launch();
const BUNDLED = ["/sell", "/fees", "/probate-property-auction", "/property-auction-solihull", "/lot-14-32-lode-lane-solihull"];
const menuState = (p) => p.evaluate(() => { const pn = document.getElementById("hx-panel"), r = pn.getBoundingClientRect(); return { hidden: pn.hidden, left: Math.round(r.left), width: Math.round(r.width), vw: document.documentElement.clientWidth, open: document.documentElement.classList.contains("hx-open"), lock: getComputedStyle(document.body).overflow, box: getComputedStyle(pn).boxSizing }; });

if (want("menu")) {
  console.log("menu");
  for (const path of BUNDLED.concat(["/about", "/"])) for (const w of [390, 320]) {
    const p = await open(b, path, w, { wait: 2500 });
    await p.click(".hx-menu"); await p.waitForTimeout(350);
    const s = await menuState(p);
    ok(!s.hidden && s.left === 0 && s.width === s.vw && s.open && s.lock === "hidden" && s.box === "border-box", "menu opens full width " + path + " @" + w, s);
    if (path === "/sell" && shots) await shot(p, "menu-sell-" + w);
    await p.click(".hx-menu"); await p.waitForTimeout(250);
    const c = await menuState(p);
    ok(c.hidden && !c.open && c.lock !== "hidden", "menu closes " + path + " @" + w, c);
    await p.click(".hx-menu"); await p.waitForTimeout(200); await p.keyboard.press("Escape"); await p.waitForTimeout(200);
    const e = await menuState(p);
    ok(e.hidden && !e.open, "menu closes on Escape " + path + " @" + w, e);
    ok(!p.errs.length, "no page errors " + path + " @" + w, p.errs);
    ok((await sideways(p)) <= 0, "no sideways scroll " + path + " @" + w);
    await p.context().close();
  }
  // The header itself must not move on the pages that already had the page-wide rule, nor at computer size.
  for (const [path, w] of [["/about", 1440], ["/about", 390], ["/sell", 1440], ["/fees", 1440]]) {
    const rects = async (raw) => { const p = await open(b, path, w, { raw, wait: 2500 }); const r = await p.evaluate(() => [...document.querySelectorAll("#hx-hdr, #hx-hdr *")].filter((e) => e.offsetParent !== null).map((e) => { const q = e.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height)].join(","); }).join("|")); await p.context().close(); return r; };
    const a = await rects(true), z = await rects(false);
    ok(a === z, "header layout unchanged " + path + " @" + w, a === z ? undefined : { before: a.slice(0, 300), after: z.slice(0, 300) });
  }
}

if (want("postcode")) {
  console.log("postcode");
  for (const w of [1440, 390]) {
    const p = await open(b, "/", w);
    await p.fill('form.hx-bar[action="/price-guide"] input[name=pc]', "b31 2aa");
    await Promise.all([p.waitForURL(/\/price-guide/), p.press('form.hx-bar[action="/price-guide"] input[name=pc]', "Enter")]);
    await p.waitForTimeout(3500);
    const r = await p.evaluate(() => ({ url: location.pathname + location.search, v: document.querySelector("#pg-pc").value, res: !document.querySelector(".eg-res").hidden, msg: document.querySelector(".eg-msg").textContent, rows: document.querySelectorAll(".eg-list li").length }));
    ok(r.url === "/price-guide" && r.v === "B31 2AA" && (r.res || /outside|No sales/.test(r.msg)), "homepage postcode reaches the price guide @" + w, r);
    if (w === 390) await shot(p, "postcode-390");
    ok(!p.errs.length, "no page errors (postcode) @" + w, p.errs);
    await p.context().close();
  }
  const p = await open(b, "/price-guide?pc=ST4+4DT", 390, { wait: 3500 });
  const r = await p.evaluate(() => ({ url: location.pathname + location.search, v: document.querySelector("#pg-pc").value, res: !document.querySelector(".eg-res").hidden, rows: document.querySelectorAll(".eg-list li").length }));
  ok(r.url === "/price-guide" && r.v === "ST4 4DT" && r.res, "price guide reads ?pc= and tidies the address", r);
  await p.context().close();
  const q = await open(b, "/price-guide", 390, { wait: 1500 });
  ok(await q.evaluate(() => document.querySelector("#pg-pc").value === "" && document.querySelector(".eg-res").hidden), "price guide alone stays empty");
  await q.context().close();
}

if (want("guides")) {
  console.log("guides");
  for (const w of [1440, 390]) {
    const p = await open(b, "/guides/", w);
    const r = await p.evaluate(() => { const f = document.querySelector(".feeband"), c = (s) => getComputedStyle(f.querySelector(s)).color; return { h2: c(".wrap>div:first-child>h2"), p: c(".wrap>div:first-child>p"), a: c("a.l"), card: c(".f .v"), bg: getComputedStyle(f).backgroundColor }; });
    ok(r.h2 === "rgb(255, 255, 255)" && r.p === "rgb(255, 255, 255)" && r.a === "rgb(255, 255, 255)" && r.card !== "rgb(255, 255, 255)", "guides fee band text is white on the band, dark on the cards @" + w, r);
    await p.locator(".feeband").scrollIntoViewIfNeeded(); await shot(p, "guides-band-" + w);
    await p.context().close();
  }
}

if (want("links")) {
  console.log("links");
  const expect = [["/guides/buying-a-home-in-stoke-on-trent", ".ae-area-link a"], ["/calculators", 'main p > a[href="/fees"]'], ["/areas", 'main p > a[href^="tel:"]'], ["/register", "#f-buyer p > a[href$=\"login\"]"]];
  for (const [path, sel] of expect) {
    const p = await open(b, path, 1440);
    const r = await p.evaluate((sel) => [...document.querySelectorAll(sel)].map((a) => a.textContent.trim().slice(0, 30) + ":" + getComputedStyle(a).textDecorationLine), sel);
    ok(r.length && r.every((x) => /underline/.test(x)), "in-text links underlined " + path, r);
    await p.context().close();
  }
}

if (want("slash")) {
  console.log("slash");
  const w = (await (await import("./lib.mjs")).worker()).default;
  const get = async (path) => { const r = await w.fetch(new Request(ORIGIN + path, { headers: { accept: "text/html" } }), {}, {}); return { s: r.status, to: (r.headers.get("location") || "").replace(ORIGIN, "") }; };
  for (const path of ["/instant-valuation/", "/which-route/"]) { const r = await get(path); ok(r.s === 301 && r.to === path.slice(0, -1), "slash address redirects " + path, r); }
  let r = await get("/which-route/?utm_source=x"); ok(r.s === 301 && r.to === "/which-route?utm_source=x", "slash redirect keeps the tracking code", r);
  r = await get("/guides/"); ok(r.s === 200, "guides hub still answers with its slash", r);
  r = await get("/no-such-page-xyz/"); ok(r.s === 301 && r.to === "/no-such-page-xyz", "unknown slash address goes to the no-slash address", r);
  r = await get("/no-such-page-xyz"); ok(r.s === 404, "unknown address is still not found", r);
  const p = await open(b, "/instant-valuation/", 390);
  ok(await p.evaluate(() => location.pathname === "/instant-valuation" && !!document.getElementById("iv")), "browser lands on the instant valuation page");
  await p.context().close();
}

if (want("calc")) {
  console.log("calc");
  const setv = (p, id, v) => p.evaluate(({ id, v }) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, { id, v });
  const state = (p, sel) => p.evaluate((sel) => { const r = document.querySelector(sel); const vis = (e) => !!e && e.offsetParent !== null; return { blank: r.classList.contains("fx-blank"), hint: vis(r.querySelector(".fx-hint")) ? r.querySelector(".fx-hint").textContent : "", figs: [...r.querySelectorAll(".cx-big b, .cx-vs b, .gc-big b, .gc-vs b")].filter(vis).map((e) => e.textContent).join(" "), next: vis(r.querySelector(".cx-next, .gc-next")) }; }, sel);
  for (const w of [1440, 390]) {
    const p = await open(b, "/calculators", w);
    for (const [sec, ids, word] of [["selling-costs", ["sc-p"], "price"], ["stamp-duty", ["sd-p"], "price"], ["auction-or-agency", ["av-pm"], "both prices"], ["auction-or-agency", ["av-pa"], "both prices"], ["auction-buying-costs", ["ab-p"], "price"], ["rental-yield", ["ry-p"], "rent"], ["rental-yield", ["ry-r"], "rent"]]) {
      const sel = "#" + sec + " .cx-r", before = await state(p, sel), keep = await p.evaluate((id) => document.getElementById(id).value, ids[0]);
      ok(!before.blank && !before.hint && /\d/.test(before.figs), "figures shown to start with " + sec + " @" + w, before);
      for (const v of ["", "0", "abc"]) { await setv(p, ids[0], v); await p.waitForTimeout(60); const s = await state(p, sel); ok(s.blank && s.hint.includes(word) && !s.figs && s.next, "empty box shows the hint " + sec + "/" + ids[0] + " " + JSON.stringify(v) + " @" + w, s); }
      if (sec === "rental-yield" && w === 390) { await p.locator("#rental-yield").scrollIntoViewIfNeeded(); await shot(p, "calc-yield-blank-390"); }
      await setv(p, ids[0], keep); await p.waitForTimeout(60); const a = await state(p, sel);
      ok(!a.blank && !a.hint && a.figs === before.figs, "figures come back " + sec + "/" + ids[0] + " @" + w, { a, before });
    }
    // 250k
    await p.fill("#sc-p", "250k"); await p.locator("#sc-m").focus(); await p.waitForTimeout(100);
    ok((await p.inputValue("#sc-p")) === "250,000" && /246,|245,|247,/.test((await state(p, "#selling-costs .cx-r")).figs), "250k is written out in full", [await p.inputValue("#sc-p"), (await state(p, "#selling-costs .cx-r")).figs]);
    await p.fill("#sd-p", "1.2m"); await p.locator("#sc-m").focus(); await p.waitForTimeout(100);
    ok((await p.inputValue("#sd-p")) === "1,200,000", "1.2m is written out in full", await p.inputValue("#sd-p"));
    // mortgage calculator handles an empty box itself and is left alone
    await setv(p, "mg-p", ""); await p.waitForTimeout(60);
    ok(await p.evaluate(() => !document.querySelector("#mortgage .fx-blank") && /Enter a price/.test(document.getElementById("mg-msg").textContent)), "mortgage calculator left alone @" + w);
    ok(!p.errs.length, "no page errors /calculators @" + w, p.errs);
    await p.context().close();
  }
  for (const [path, k, id] of [["/", "sell", "gc-p"], ["/calculators/rental-yield-calculator", "yield", "gc-r"], ["/calculators/auction-or-estate-agent", "route", "gc-pa"], ["/calculators/stamp-duty-calculator", "sdlt", "gc-p"], ["/calculators/auction-buying-costs", "abuy", "gc-p"], ["/estate-agents-stoke-on-trent", null, "gc-p"]]) {
    const p = await open(b, path, 390);
    const kk = await p.evaluate(() => document.getElementById("gc") && document.getElementById("gc").getAttribute("data-k"));
    if (k) ok(kk === k, "calculator kind " + path, kk);
    const before = await state(p, "#gc .gc-r"), keep = await p.inputValue("#" + id);
    await setv(p, id, ""); await p.waitForTimeout(60); const s = await state(p, "#gc .gc-r");
    ok(!before.blank && s.blank && s.hint && !s.figs && s.next, "page calculator shows the hint when empty " + path, s);
    if (path === "/") { await p.locator("#gc").scrollIntoViewIfNeeded(); await shot(p, "calc-home-blank-390"); }
    await setv(p, id, keep); await p.waitForTimeout(60); const a = await state(p, "#gc .gc-r");
    ok(!a.blank && a.figs === before.figs, "page calculator figures come back " + path, a);
    await p.context().close();
  }
  for (const path of ["/sell", "/fees"]) for (const w of [1440, 390]) {
    const p = await open(b, path, w, { wait: 3000 });
    const sel = 'input[aria-label="Expected sale price in pounds"],input[aria-label="Price in pounds"]';
    const st = () => p.evaluate((sel) => { const i = document.querySelector(sel), s = i.closest("section"), last = s.lastElementChild; return { blank: s.classList.contains("fx-blank2"), over: getComputedStyle(last, ":after").content, text: last.innerText.replace(/\s+/g, " ").slice(0, 120) }; }, sel);
    const s0 = await st(); ok(!s0.blank && s0.over === "none", "fee calculator normal to start " + path + " @" + w, s0);
    await p.click("section button:has-text('Auction')"); await p.fill(sel, ""); await p.waitForTimeout(300);
    const s1 = await st(); ok(s1.blank && /Enter a price/.test(s1.over), "fee calculator covered when empty " + path + " @" + w, s1);
    await p.locator(sel).scrollIntoViewIfNeeded(); if (w === 390) await shot(p, "calc" + path.replace("/", "-") + "-blank-390");
    await p.fill(sel, "100,000"); await p.waitForTimeout(300);
    const s2 = await st(); ok(!s2.blank && s2.over === "none" && /97,600|2,400/.test(s2.text), "fee calculator back with a price " + path + " @" + w, s2);
    await p.fill(sel, ""); await p.waitForTimeout(200); await p.click("section button:has-text('£150,000')"); await p.waitForTimeout(300);
    const s3 = await st(); ok(!s3.blank, "quick-fill button clears the cover " + path + " @" + w, s3);
    ok(!p.errs.length, "no page errors " + path + " @" + w, p.errs);
    await p.context().close();
  }
}

if (want("forms")) {
  console.log("forms");
  // /register seller form and /instruct (buyers create an account instead, so that tab has no phone box)
  for (const [path, form, pre, fill] of [
    ["/register#seller", "#f-seller", "s", { "s-name": "Test Person", "s-email": "test@example.com", "s-addr": "1 Test Street", "s-pc": "ST4 4DT" }],
    ["/instruct", "#bj-instruct", "bi", { "bi-name": "Test Person", "bi-email": "test@example.com", "bi-address": "1 Test Street", "bi-postcode": "ST4 4DT" }]]) {
    const p = await open(b, path, 390, { ts: true });
    for (const [id, v] of Object.entries(fill)) await p.fill("#" + id, v);
    const phone = "#" + pre + "-phone", submit = form + " button[type=submit]";
    for (const bad of ["123", "07700 900", "1234567890123456"]) {
      await p.fill(phone, bad); await p.click(submit); await p.waitForTimeout(250);
      const s = await p.evaluate((phone) => { const t = document.querySelector(phone), w = t.closest(".rg-f,.bj-ff"), m = w.querySelector(".rg-err,em"); return { bad: w.classList.contains("bad"), msg: m.offsetParent !== null ? m.textContent : "", focus: document.activeElement === t, url: location.pathname + location.search }; }, phone);
      ok(s.bad && /full phone number/.test(s.msg) && s.focus && !p.posts.length && !/\?/.test(s.url), "short phone number is refused " + form + " " + JSON.stringify(bad), { s, posts: p.posts.length });
    }
    if (form === "#f-seller") await shot(p, "register-phone-390");
    await p.fill(phone, "0121 815 0208"); await p.click(submit); await p.waitForTimeout(900);
    ok(p.posts.length === 1 && /register\/submit/.test(p.posts[0].url) && /0121 815 0208/.test(p.posts[0].body), "full phone number goes through " + form, p.posts.map((x) => x.url));
    ok(!p.errs.length, "no page errors " + path, p.errs);
    await p.context().close();
  }
  // empty phone still shows the form's own check for every box
  const q = await open(b, "/instruct", 390);
  await q.click("#bj-instruct button[type=submit]"); await q.waitForTimeout(200);
  ok(await q.evaluate(() => document.querySelectorAll("#bj-instruct .bj-ff.bad").length >= 4) && !q.posts.length, "empty form still marks every missing box");
  await q.context().close();
  // instant valuation postcode
  const p = await open(b, "/instant-valuation", 390, { ts: true });
  await p.fill("#iv-pc", "st44dt"); await p.click("#iv-type button"); await p.click("#iv-beds button"); await p.click("#iv-1 .iv-go"); await p.waitForTimeout(3500);
  const r = await p.evaluate(() => ({ step2: !document.getElementById("iv-2").hidden, teaser: document.getElementById("iv-teaser").textContent, box: document.getElementById("iv-pc").value, m: document.getElementById("iv-m1").textContent }));
  ok(r.step2 && /ST4 4DT/.test(r.teaser) && !/ST44DT/.test(r.teaser) && r.box === "ST4 4DT", "instant valuation shows the postcode with its space", r);
  await p.context().close();
}

if (want("home")) {
  console.log("home");
  const p = await open(b, "/", 1440);
  const r = await p.evaluate(() => [...document.querySelectorAll("a.hx-circle")].map((a) => a.getAttribute("href") + "|" + a.textContent.trim()));
  ok(r.length === 1 && r[0].startsWith("/which-route|Not sure which route?"), "homepage route link opens the one-minute check", r);
  await p.context().close();
}

const SOLD = ["market-street-longton-3-bed", "drayton-road-longton", "downing-street-halesowen"];
if (want("sold")) {
  console.log("sold");
  const home = await open(b, "/", 1440, { raw: true });
  const slugs = await home.evaluate(async () => { const t = await (await fetch("/sold")).text(); return [...new Set([...t.matchAll(/href="\/sold\/([a-z0-9-]+)"/g)].map((m) => m[1]))]; });
  await home.context().close();
  ok(slugs.length >= 12, "sold pages found", slugs.length);
  for (const path of ["/sold"].concat(slugs.map((s) => "/sold/" + s))) for (const w of path === "/sold" || SOLD.includes(path.slice(6)) ? [1440, 390, 320] : [390]) {
    const p = await open(b, path, w, { ts: true });
    const r = await p.evaluate(() => { const f = document.getElementById("gf-form"), band = document.querySelector(".gf-band"), main = document.querySelector("main"); const ids = {}; document.querySelectorAll("[id]").forEach((e) => { ids[e.id] = (ids[e.id] || 0) + 1; }); return { forms: document.querySelectorAll("#gf-form").length, v: f && f.getAttribute("data-v"), after: !!band && band.previousElementSibling === main, css: document.querySelectorAll("#gf-css").length, h1: document.querySelectorAll("h1").length, dup: Object.keys(ids).filter((k) => ids[k] > 1), bandW: band ? Math.round(band.getBoundingClientRect().width) : 0, vw: document.documentElement.clientWidth }; });
    ok(r.forms === 1 && r.v === "seller" && r.after && r.css === 1 && r.h1 === 1 && !r.dup.length && r.bandW === r.vw, "enquiry form on the page " + path + " @" + w, r);
    ok((await sideways(p)) <= 0, "no sideways scroll " + path + " @" + w);
    ok(!p.errs.length, "no page errors " + path + " @" + w, p.errs);
    if (path === "/sold/drayton-road-longton" && w !== 320) { await p.locator(".gf-band").scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await shot(p, "sold-form-" + w); }
    if (path === "/sold/drayton-road-longton" && w === 390) {
      // the page's own "Book a free valuation" button now scrolls to the form on the page
      await p.click("a.cs-btn"); await p.waitForTimeout(1200);
      ok(await p.evaluate(() => location.pathname === "/sold/drayton-road-longton" && document.getElementById("gf").getBoundingClientRect().top < innerHeight), "valuation button scrolls to the form");
      await p.click("#gf-form button"); await p.waitForTimeout(200);
      ok(await p.evaluate(() => document.querySelectorAll("#gf-form .gf-bad").length >= 4) && !p.posts.length, "empty form is not sent");
      const f = { name: "Test Person", phone: "0121 815 0208", postcode: "ST3 1BA", email: "test@example.com", address: "1 Test Street" };
      for (const [n, v] of Object.entries(f)) await p.fill('#gf-form [name="' + n + '"]', v);
      await p.click("#gf-form button"); await p.waitForTimeout(1500);
      ok(p.posts.length === 1 && /register\/submit/.test(p.posts[0].url) && /Sent from the form on \/sold\/drayton-road-longton/.test(p.posts[0].body) && /TEST-TOKEN/.test(p.posts[0].body), "filled form posts once with the page it came from", p.posts.map((x) => x.body.replace(/\s+/g, " ").slice(0, 400)));
      ok(await p.evaluate(() => !!document.querySelector(".gf-done")), "thank-you message shown");
    }
    await p.context().close();
  }
}

if (want("viewer")) {
  console.log("viewer");
  const lb = (p) => p.evaluate(() => { const d = document.querySelector("dialog.fx-lb"); if (!d) return { open: false }; const i = d.querySelector("img"), r = i.getBoundingClientRect(), st = d.querySelector(".fx-lb-stage").getBoundingClientRect(); return { open: d.open, src: i.getAttribute("src"), n: d.querySelector(".fx-lb-n").textContent, cap: d.querySelector(".fx-lb-cap").textContent, z: d.classList.contains("fx-z"), can: d.classList.contains("fx-can"), lock: document.documentElement.classList.contains("fx-lock"), fits: r.width > 50 && r.left >= st.left - 1 && r.right <= st.right + 1 && r.top >= st.top - 1 && r.bottom <= st.bottom + 1, w: Math.round(r.width), nat: i.naturalWidth, dw: Math.round(d.getBoundingClientRect().width), vw: innerWidth, path: location.pathname }; });
  const loaded = (p) => p.waitForFunction(() => { const i = document.querySelector("dialog.fx-lb img"); return i && i.complete && i.naturalWidth > 0 && !i.classList.contains("fx-ld"); }, null, { timeout: 30000 }).catch(() => {});
  for (const slug of ["downing-street-halesowen", "drayton-road-longton"]) for (const w of [1440, 390, 320]) {
    const path = "/sold/" + slug, p = await open(b, path, w);
    const info = await p.evaluate(() => ({ thumbs: [...document.querySelectorAll("main.cs .cs-gal a")].map((a) => a.getAttribute("href")), plan: (document.querySelector("main.cs .cs-plan figure img") || { getAttribute() { return ""; } }).getAttribute("src"), len: history.length }));
    const n = info.thumbs.length + (info.plan ? 1 : 0);
    ok(info.thumbs.length >= 5, "gallery found " + path, info.thumbs.length);
    // open from the second thumbnail
    await p.locator("main.cs .cs-gal a").nth(1).scrollIntoViewIfNeeded(); await p.locator("main.cs .cs-gal a").nth(1).click(); await loaded(p);
    let s = await lb(p);
    ok(s.open && s.src === info.thumbs[1] && s.n === "2 of " + n && s.fits && s.lock && s.dw === s.vw && s.path === path, "thumbnail opens the viewer on the page " + path + " @" + w, s);
    if (slug === "downing-street-halesowen") await shot(p, "viewer-photo-" + w);
    if (w > 600) { await p.keyboard.press("ArrowRight"); await loaded(p); s = await lb(p); ok(s.src === info.thumbs[2] && s.n === "3 of " + n, "right arrow key moves on", s); await p.keyboard.press("ArrowLeft"); await p.keyboard.press("ArrowLeft"); await loaded(p); s = await lb(p); ok(s.src === info.thumbs[0] && s.n === "1 of " + n, "left arrow key moves back", s); }
    else {
      const box = await p.locator(".fx-lb-stage").boundingBox(), y = box.y + box.height / 2;
      const swipe = async (x1, x2) => { const c = await p.context().newCDPSession(p); await c.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: x1, y }] }); await c.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: (x1 + x2) / 2, y }] }); await c.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }).catch(() => {}); await c.detach(); };
      await p.evaluate(() => { const st = document.querySelector(".fx-lb-stage"); const t = (type, x) => st.dispatchEvent(new TouchEvent(type, { bubbles: true, touches: type === "touchend" ? [] : [new Touch({ identifier: 1, target: st, clientX: x, clientY: 300 })], changedTouches: [new Touch({ identifier: 1, target: st, clientX: x, clientY: 300 })] })); t("touchstart", 300); t("touchend", 80); });
      await loaded(p); s = await lb(p); ok(s.src === info.thumbs[2] && s.n === "3 of " + n, "swipe left moves on @" + w, s);
      await p.evaluate(() => { const st = document.querySelector(".fx-lb-stage"); const t = (type, x) => st.dispatchEvent(new TouchEvent(type, { bubbles: true, touches: type === "touchend" ? [] : [new Touch({ identifier: 1, target: st, clientX: x, clientY: 300 })], changedTouches: [new Touch({ identifier: 1, target: st, clientX: x, clientY: 300 })] })); t("touchstart", 80); t("touchend", 300); t("touchstart", 80); t("touchend", 300); });
      await loaded(p); s = await lb(p); ok(s.src === info.thumbs[0] && s.n === "1 of " + n, "swipe right moves back @" + w, s);
    }
    await p.click(".fx-lb-prev"); await loaded(p); s = await lb(p);
    ok(s.n === n + " of " + n || s.n === "Floorplan, " + n + " of " + n, "previous from the first wraps to the last", s);
    if (info.plan) ok(s.src === info.plan && /Floorplan/.test(s.cap), "the last one is the floorplan", s);
    await p.click(".fx-lb-next"); await loaded(p); s = await lb(p); ok(s.n === "1 of " + n, "next from the last wraps to the first", s);
    // zoom on a phone
    if (w <= 600) {
      ok(s.can, "photo can be zoomed on a phone", s);
      await p.locator("dialog.fx-lb img").click({ position: { x: 40, y: 40 } }); await p.waitForTimeout(200); s = await lb(p);
      const sc = await p.evaluate(() => { const st = document.querySelector(".fx-lb-stage"); return { sw: st.scrollWidth, cw: st.clientWidth, arrows: getComputedStyle(document.querySelector(".fx-lb-next")).display }; });
      ok(s.z && s.w > s.vw * 1.5 && sc.sw > sc.cw && sc.arrows === "none", "tap zooms in and the picture can be moved around", { s, sc });
      await p.locator("dialog.fx-lb img").click({ position: { x: 40, y: 40 } }); await p.waitForTimeout(200); s = await lb(p);
      ok(!s.z && s.fits, "second tap zooms back out", s);
    }
    await p.keyboard.press("Escape"); await p.waitForTimeout(400); s = await lb(p);
    ok(!s.open && !s.lock && s.path === path, "Escape closes the viewer and stays on the page", s);
    // hero opens photo 1
    await p.evaluate(() => scrollTo(0, 0)); await p.locator("main.cs .cs-hero img").click(); await loaded(p); s = await lb(p);
    ok(s.open && s.n === "1 of " + n, "main photo opens the viewer at photo 1", s);
    await p.click(".fx-lb-x"); await p.waitForTimeout(400); s = await lb(p); ok(!s.open && s.path === path, "close button closes", s);
    // Back button closes it and stays on the page
    await p.locator("main.cs .cs-gal a").first().click(); await loaded(p); await p.goBack().catch(() => {}); await p.waitForTimeout(500); s = await lb(p);
    ok(!s.open && s.path === path, "Back closes the viewer and stays on the page", s);
    if (info.plan) {
      await p.locator("main.cs .cs-plan figure img").scrollIntoViewIfNeeded(); await p.locator("main.cs .cs-plan figure img").click(); await loaded(p); s = await lb(p);
      ok(s.open && s.src === info.plan && /^Floorplan, /.test(s.n), "floorplan opens in the viewer", s);
      if (w <= 600) { await p.locator("dialog.fx-lb img").click(); await p.waitForTimeout(250); await shot(p, "viewer-plan-zoom-" + w); s = await lb(p); ok(s.z && s.w >= 1000, "floorplan zooms to a readable size on a phone", s); }
      else await shot(p, "viewer-plan-" + w);
      await p.keyboard.press("Escape"); await p.waitForTimeout(300);
      await p.locator("main.cs .cs-plan figure img").focus(); await p.keyboard.press("Enter"); await loaded(p); s = await lb(p);
      ok(s.open && s.src === info.plan, "floorplan opens from the keyboard", s);
      await p.keyboard.press("Escape"); await p.waitForTimeout(300);
    }
    const end = await p.evaluate(() => ({ path: location.pathname, y: scrollY >= 0, len: history.length }));
    ok(end.path === path, "still on the sold page at the end", end);
    ok(!p.errs.length, "no page errors " + path + " @" + w, p.errs);
    await p.context().close();
  }
  // a new-tab click is left alone
  const p = await open(b, "/sold/drayton-road-longton", 1440);
  await p.locator("main.cs .cs-gal a").first().click({ modifiers: ["Control"] }).catch(() => {}); await p.waitForTimeout(300);
  ok(!(await lb(p)).open, "Ctrl-click still opens the picture in a new tab");
  await p.context().close();
}

await b.close();
console.log("\n" + pass + " passed, " + fails.length + " failed");
if (fails.length) { console.log(fails.join("\n")); process.exit(1); }
