// Behaviour tests for Fixes v1, in a real browser, on live pages passed through the block locally.
// Nothing is sent: form posts are caught. Run: NODE_USE_ENV_PROXY=1 node harness/test.mjs [group ...]
// After a deploy, FX_LIVE=1 runs the same checks against the live site itself.
import fs from "node:fs";
import { launch, open, sideways, ORIGIN, worker, LIVE } from "./lib.mjs";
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

// Second round (items 10 to 19): readable buttons and the placement tidy-ups.
if (want("tidy")) {
  console.log("tidy");
  const done = async (p, label) => { ok((await sideways(p)) <= 0, "no sideways scroll " + label); ok(!p.errs.length, "no page errors " + label, p.errs); await p.context().close(); };
  // 10. every button inside a text column can be read (label against its own background)
  const readable = () => [...document.querySelectorAll(".bj-body a.gc-go,.bj-body a.btn")].filter((e) => e.offsetParent !== null).map((e) => {
    const lum = (c) => { const v = c.match(/[\d.]+/g).slice(0, 3).map((x) => { x = x / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
    let bg = "rgba(0, 0, 0, 0)", n = e; while (n && /rgba\(0, 0, 0, 0\)|transparent/.test(bg)) { bg = getComputedStyle(n).backgroundColor; n = n.parentElement; }
    const a = lum(getComputedStyle(e).color), c = lum(bg); return { t: e.textContent.trim().slice(0, 30), ratio: Math.round(((Math.max(a, c) + 0.05) / (Math.min(a, c) + 0.05)) * 10) / 10 };
  });
  for (const path of ["/calculators/stamp-duty-calculator", "/calculators/cost-of-selling-a-house", "/calculators/auction-or-estate-agent", "/calculators/auction-buying-costs", "/calculators/rental-yield-calculator", "/landlords-and-investors"]) for (const w of [1440, 390]) {
    const p = await open(b, path, w); const r = await p.evaluate(readable);
    ok(r.length > 0 && r.every((x) => x.ratio >= 4.5), "buttons in the text can be read " + path + " @" + w, r);
    if (w === 1440 && /stamp|landlords/.test(path)) { await p.locator(".bj-body a.gc-go,.bj-body a.btn").first().scrollIntoViewIfNeeded(); await shot(p, "tidy-button-" + path.split("/").pop()); }
    await done(p, path + " @" + w);
  }
  // 11. homepage shows six sold cards and the link to the rest; its fees statement stays
  for (const w of [1440, 768, 390]) {
    const p = await open(b, "/", w, { wait: 1500 });
    const s = await p.evaluate(() => { const lis = [...document.querySelectorAll("#recently-sold .hx-ours-grid>li")], more = document.querySelector("#recently-sold .hx-ours-more a"), fees = document.querySelector("section.hx-statement.hx-fees"); return { all: lis.length, shown: lis.filter((l) => l.offsetParent !== null).length, more: more && more.offsetParent !== null && more.getAttribute("href"), fees: !!fees && fees.offsetParent !== null }; });
    ok(s.all >= 6 && s.shown === 6 && s.more === "/sold" && s.fees, "homepage shows six sold cards, the link to all of them and its fees statement @" + w, s);
    if (shots) { await p.locator("#recently-sold").scrollIntoViewIfNeeded(); await shot(p, "tidy-home-sold-" + w, { fullPage: true }); }
    await done(p, "/ @" + w);
  }
  // 12. guides page: no old logo tile
  { const p = await open(b, "/guides/", 1440); const c = await p.evaluate(() => { const e = document.querySelector(".closer"); return e && getComputedStyle(e, "::after").content; });
    ok(c === "none", "guides page has no old logo tile", c); if (shots) { await p.locator(".closer").scrollIntoViewIfNeeded(); await shot(p, "tidy-guides-closer"); } await done(p, "/guides/"); }
  // 13. sold pages: cards line up with the heading, all of them still listed
  for (const w of [1440, 1024, 900, 768, 390, 320]) {
    const p = await open(b, "/sold", w);
    const s = await p.evaluate(() => { const X = (e) => Math.round(e.getBoundingClientRect().left), g = document.querySelector("main.cs .hx-ours-grid"), lis = [...g.children]; return { head: X(document.querySelector("main.cs h1")), card: X(lis[0]), right: Math.round(innerWidth - g.getBoundingClientRect().right), shown: lis.filter((l) => l.offsetParent !== null).length, all: lis.length, stmt: (() => { const e = document.querySelector("main.cs>section.hx-statement.hx-fees"); return e ? getComputedStyle(e).display : "gone"; })(), band: !!document.querySelector("section.gf-band") }; });
    ok(Math.abs(s.head - s.card) <= 1 && Math.abs(s.card - s.right) <= 1, "sold cards line up with the heading @" + w, s);
    ok(s.shown === s.all && s.all >= 14, "every sold card is still listed @" + w, s);
    ok(s.band && (s.stmt === "none" || s.stmt === "gone"), "sold page has one call to action, the form @" + w, s);
    if (w === 1440 || w === 390) await shot(p, "tidy-sold-" + w);
    await done(p, "/sold @" + w);
  }
  // 14. a sold page with one photo does not repeat it; the viewer still opens from the main photo
  for (const w of [1440, 390]) {
    let p = await open(b, "/sold/commercial-building-cradley-heath", w);
    let s = await p.evaluate(() => ({ figs: document.querySelectorAll(".cs-gal>figure").length, gal: getComputedStyle(document.querySelector(".cs-galwrap")).display, head: Math.round(document.querySelector("main.cs h1").getBoundingClientRect().left), more: Math.round(document.querySelector("main.cs .cs-more .hx-ours-grid>li").getBoundingClientRect().left) }));
    ok(s.figs === 1 && s.gal === "none", "single photo is not repeated under Photos @" + w, s);
    ok(Math.abs(s.head - s.more) <= 1, "more sold cards line up with the heading @" + w, s);
    await p.locator("main.cs .cs-hero img").click(); await p.waitForTimeout(700);
    const o = await p.evaluate(() => { const d = document.querySelector("dialog.fx-lb"); return { open: !!(d && d.open), n: d && (d.querySelector(".fx-lb-n") || {}).textContent }; });
    ok(o.open, "main photo still opens the viewer on a one-photo page @" + w, o);
    await p.keyboard.press("Escape"); await done(p, "/sold/commercial-building-cradley-heath @" + w);
    p = await open(b, "/sold/drayton-road-longton", w);
    s = await p.evaluate(() => ({ figs: document.querySelectorAll(".cs-gal>figure").length, gal: getComputedStyle(document.querySelector(".cs-galwrap")).display }));
    ok(s.figs > 1 && s.gal !== "none", "a sold page with several photos keeps its Photos section @" + w, s);
    await done(p, "/sold/drayton-road-longton @" + w);
  }
  // 15. "Questions people ask" lines up with the page above it
  for (const path of ["/sell", "/probate-property-auction"]) for (const w of [1440, 1100, 1024, 768, 390]) {
    const p = await open(b, path, w, { wait: 3000 });
    const s = await p.evaluate(() => { const X = (e) => e && Math.round(e.getBoundingClientRect().left), q = document.querySelector(".ae-page~.gq-band .gq-in"); return { h1: X(document.querySelector("div.ae-page h1")), q: q && X(q.querySelector("h2")), w: q && Math.round(q.querySelector("h2").getBoundingClientRect().width) }; });
    ok(s.q !== null && Math.abs(s.h1 - s.q) <= 1 && s.w <= 760, "questions line up with the page " + path + " @" + w, s);
    if (path === "/sell" && w === 1440 && shots) { await p.locator(".gq-band").scrollIntoViewIfNeeded(); await shot(p, "tidy-sell-questions"); }
    ok(!p.errs.length, "no page errors " + path + " @" + w, p.errs); await p.context().close();
  }
  // 16. fees photo has square corners
  { const p = await open(b, "/fees", 1440, { wait: 3000 }); const r = await p.evaluate(() => { const i = document.querySelector(".ae-page .ae-hero-img img"); return i && getComputedStyle(i).borderRadius; });
    ok(r === "0px", "fees photo has square corners", r); ok(!p.errs.length, "no page errors /fees", p.errs); await p.context().close(); }
  // 17. one call to action, not two in a row
  const cta = () => { const v = (e) => !!e && e.offsetParent !== null, c = document.querySelector("main .wrap>.cta"); return { wrapCta: c ? v(c) : null, nw: document.querySelector(".nw-cta") ? v(document.querySelector(".nw-cta")) : null, band: v(document.querySelector("section.gf-band")), form: !!document.querySelector("section.gf-band form") }; };
  for (const path of ["/areas", "/instruct", "/developers-and-land", "/guides/auction-basics", "/guides/buying", "/guides/commercial-land-and-property-types", "/guides/finance-and-tax", "/guides/legal-checks", "/guides/selling-situations", "/guides/selling"]) {
    const p = await open(b, path, 1440); const s = await p.evaluate(cta);
    ok(s.wrapCta === false && s.band && s.form, "one call to action (the form) " + path, s);
    if (path === "/areas" && shots) { await p.locator("section.gf-band").scrollIntoViewIfNeeded(); await shot(p, "tidy-areas-one-band"); }
    await done(p, path);
  }
  for (const path of ["/news", "/news/2026-12-13", "/news/guides", "/news/sell-house-fast-stoke-on-trent"]) for (const w of [1440, 390]) {
    const p = await open(b, path, w); const s = await p.evaluate(cta);
    ok(s.nw === false && s.band && s.form, "news page has one call to action (the form) " + path + " @" + w, s); await done(p, path + " @" + w);
  }
  { let p = await open(b, "/accessibility", 1440); let s = await p.evaluate(cta); ok(s.wrapCta === true, "the WhatsApp band on /accessibility stays", s); await done(p, "/accessibility");
    p = await open(b, "/estate-agents-hanley", 1440); s = await p.evaluate(cta); ok(s.wrapCta === true, "a page whose form is in the side column keeps its band", s); await done(p, "/estate-agents-hanley");
    p = await open(b, "/about", 390); s = await p.evaluate(cta); ok(s.wrapCta === true, "/about keeps its band", s); await done(p, "/about @390"); }
  // 18. footer: less empty space on a computer, the chat button's room kept on a phone
  for (const [w, lo, hi] of [[1440, 90, 130], [768, 90, 130], [390, 190, 215]]) {
    const p = await open(b, "/about", w);
    const gap = await p.evaluate(() => { const f = document.querySelector("footer#ae-foot"); let last = 0; const tw = document.createTreeWalker(f, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { if (!n.textContent.trim() || n.parentElement.closest("style,script")) continue; const r = document.createRange(); r.selectNodeContents(n); const q = r.getBoundingClientRect(); if (q.height && q.bottom > last) last = q.bottom; } return Math.round(f.getBoundingClientRect().bottom - last); });
    ok(gap >= lo && gap <= hi, "space under the footer's last line @" + w, gap); await done(p, "/about footer @" + w);
  }
  // 19. no staff login link on the public auction pages
  for (const path of ["/auctions/lots", "/auctions/results", "/auctions/residential"]) for (const w of [1440, 390]) {
    const p = await open(b, path, w); const s = await p.evaluate(() => [...document.querySelectorAll(".au-staff,a[href*='staff=1']")].filter((e) => e.offsetParent !== null).length);
    ok(s === 0, "no staff login link shown " + path + " @" + w, s); await done(p, path + " @" + w);
  }
}

// ---- Pictures v1: photo tops, sold homes and picture steps; the new Commercial page; header links; sitemap ----
if (want("pictures")) {
  console.log("pictures");
  const TOWNS = { "stoke-on-trent": "stoke", "newcastle-under-lyme": "stoke", staffordshire: "stoke", stafford: "stoke", cannock: "stoke", lichfield: "stoke", "burton-upon-trent": "stoke", tamworth: "stoke", birmingham: "wm", dudley: "wm",
    "west-bromwich": "wm", wolverhampton: "wm", walsall: "wm", solihull: "wm", "sutton-coldfield": "wm", coventry: "wm", warwickshire: "mix", "leamington-spa": "mix", nuneaton: "mix", rugby: "mix" };
  const NOPHOTO = ["tamworth", "newcastle-under-lyme", "rugby", "burton-upon-trent"];
  const GROUP = { stoke: ["Recently sold in Stoke-on-Trent", ["market-street-longton-3-bed", "drayton-road-longton", "foley-street-fenton"]], wm: ["Recently sold in the West Midlands", ["downing-street-halesowen", "century-way-halesowen", "cradley-park-road-netherton"]],
    mix: ["Recently sold", ["downing-street-halesowen", "drayton-road-longton", "foley-street-fenton"]] };
  const look = (p) => p.evaluate(async () => {
    const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += 800) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0);
    await Promise.all([...document.images].filter((i) => !i.complete).map((i) => new Promise((r) => { i.onload = i.onerror = r; setTimeout(r, 5000); })));
    const cw = document.documentElement.clientWidth, main = document.querySelector("main") || document.body, vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }, hero = document.querySelector("main > section.px-hero");
    const strip = document.querySelector(".px-sold"), ul = strip && strip.querySelector("ul"), hi = hero && hero.querySelector(":scope > img"), top = hero ? hero.getBoundingClientRect() : null, hdr = document.getElementById("hx-hdr").getBoundingClientRect();
    return { side: document.documentElement.scrollWidth - cw, h1: [...document.querySelectorAll("h1")].filter(vis).map((h) => h.textContent.trim()), hero: !!hero, heroFull: top ? Math.round(top.width) === cw : false, heroUnderHeader: top ? Math.abs(top.top - hdr.bottom) <= 10 && !hero.previousElementSibling : false,
      photo: hi ? { ok: hi.complete && hi.naturalWidth > 0, src: hi.currentSrc, alt: hi.alt } : null, crumbs: hero ? hero.querySelector(".px-crumbs").textContent.trim() : "", lede: hero ? hero.querySelector(".px-lede").textContent.trim().length : 0,
      btns: hero ? [...hero.querySelectorAll(".px-btns a")].map((a) => a.getAttribute("href")) : [], facts: hero ? hero.querySelectorAll(".px-facts li").length : 0, oldTop: [...main.querySelectorAll(".crumbs, .wrap .lede, .wrap h1, .ag-hero, span.pill.blue")].filter(vis).length,
      oldFig: [...document.querySelectorAll("figure.ae-hero-img:not(.tp-photo2)")].filter(vis).length, soldH: strip ? strip.querySelector("h2").textContent : "", sold: ul ? [...ul.querySelectorAll("a")].map((a) => a.getAttribute("href").slice(6)) : [],
      soldImgs: ul ? [...ul.querySelectorAll("img")].filter((i) => i.complete && i.naturalWidth > 0 && i.getBoundingClientRect().height > 60).length : 0, soldFirst: ul ? Math.round(ul.firstElementChild.getBoundingClientRect().left) : -1,
      soldCols: ul ? new Set([...ul.children].map((c) => Math.round(c.getBoundingClientRect().left))).size : 0, forms: document.querySelectorAll("#gf-form").length, steps: document.querySelectorAll(".px-steps li").length, tiles: document.querySelectorAll(".px-tiles li").length,
      fold: !!document.querySelector("details.px-fold table"), foldOpen: !!(document.querySelector("details.px-fold") || {}).open, oldLists: [...main.querySelectorAll("h2#e1, h2#e2")].length, calc: !!document.querySelector("#gc"),
      nav: [...document.querySelectorAll("#hx-hdr nav.hx-words a")].filter((a) => a.textContent.trim() === "Commercial").map((a) => a.getAttribute("href")), menu: [...document.querySelectorAll("a")].filter((a) => a.textContent.trim() === "Commercial property").map((a) => a.getAttribute("href")),
      small: [...main.querySelectorAll(".px-hero *, .px-sold *, .px-steps *, .px-tiles *, .px-routes *")].filter((e) => vis(e) && e.children.length === 0 && e.textContent.trim() && parseFloat(getComputedStyle(e).fontSize) < 12).length };
  });
  // the test copy of the sold list makes the same cards as the live homepage shows
  { const m = await worker(), fs = await import("node:fs"), snap = process.env.FX_SNAP;
    if (snap && !LIVE) { const home = fs.readFileSync(snap + "/home.html", "utf8"); for (const h of m.RS_SOLD) ok(home.includes(m.rsSoldCard(h)), "sold card matches the homepage's: " + h.slug); } }
  // /estate-agency
  for (const w of [1440, 1024, 768, 390, 320]) {
    const p = await open(b, "/estate-agency", w), s = await look(p);
    ok(s.side <= 0, "/estate-agency no sideways scroll @" + w, s.side); ok(s.h1.length === 1 && /estate agency/i.test(s.h1[0]), "/estate-agency one heading @" + w, s.h1);
    ok(s.hero && s.heroFull && s.heroUnderHeader, "/estate-agency photo top spans the page under the header @" + w, s); ok(s.photo && s.photo.ok && /Burslem/.test(s.photo.alt), "/estate-agency local photo loads @" + w, s.photo);
    ok(s.crumbs.replace(/\s+/g, "") === "Home/Estateagency" && s.lede > 80 && s.facts === 3, "/estate-agency top carries the page's own words @" + w, [s.crumbs, s.lede, s.facts]);
    ok(s.oldTop === 0 && s.oldFig === 0, "/estate-agency old top and old photo gone @" + w, [s.oldTop, s.oldFig]); ok(s.sold.length === 6 && (w > 900 ? s.soldImgs === 6 : s.soldImgs >= 1) && s.soldH === "Recently sold", "/estate-agency six sold homes with photos @" + w, [s.sold.length, s.soldImgs, s.soldH]);
    ok(w > 900 ? s.soldCols === 3 : s.soldFirst === 20, "/estate-agency sold homes laid out @" + w, [s.soldCols, s.soldFirst]); ok(s.steps === 5 && s.tiles === 6, "/estate-agency five steps and six tiles @" + w, [s.steps, s.tiles]);
    ok(s.fold && !s.foldOpen && s.oldLists === 0, "/estate-agency table folded, old lists moved @" + w, [s.fold, s.foldOpen, s.oldLists]); ok(s.forms === 1 && s.calc, "/estate-agency keeps its form and calculator @" + w, [s.forms, s.calc]);
    ok(s.small === 0, "/estate-agency no tiny words @" + w, s.small); ok(p.errs.length === 0, "/estate-agency no script errors @" + w, p.errs);
    if (w === 1440 || w === 390) { await p.click("details.px-fold > summary"); ok(await p.evaluate(() => document.querySelector("details.px-fold").open && document.querySelector("details.px-fold table").getBoundingClientRect().height > 50), "/estate-agency fold opens @" + w);
      await p.click('.px-hero a[href="#px-how"]'); await p.waitForTimeout(700); ok(await p.evaluate(() => Math.abs(document.getElementById("px-how").getBoundingClientRect().top) < 200), "/estate-agency 'See how it works' goes to the steps @" + w);
      await shot(p, "pictures-estate-agency-" + w, { fullPage: true }); }
    await p.context().close();
  }
  // town pages
  for (const [slug, g] of Object.entries(TOWNS)) for (const w of slug === "stoke-on-trent" || slug === "tamworth" || slug === "birmingham" ? [1440, 1024, 768, 390, 320] : [1440, 390]) {
    const path = "/estate-agents-" + slug, p = await open(b, path, w), s = await look(p), noPhoto = NOPHOTO.includes(slug);
    ok(s.side <= 0, path + " no sideways scroll @" + w, s.side); ok(s.h1.length === 1 && /^Estate agents in /.test(s.h1[0]), path + " one heading, the page's own @" + w, s.h1);
    ok(s.hero && s.heroFull && s.heroUnderHeader, path + " top spans the page under the header @" + w); ok(noPhoto ? s.photo === null : s.photo && s.photo.ok && s.photo.alt.length > 10 && /images\.unsplash\.com/.test(s.photo.src), path + (noPhoto ? " has no photo (by choice)" : " its own town photo loads") + " @" + w, s.photo);
    ok(/^Home\//.test(s.crumbs.replace(/\s+/g, "")) && s.lede > 60 && s.facts === 4, path + " top carries the page's own words @" + w, [s.crumbs, s.lede, s.facts]); ok(s.oldTop === 0 && s.oldFig === 0, path + " old top and first photo not repeated @" + w, [s.oldTop, s.oldFig]);
    ok(s.btns[0] === "/sell#form" && s.btns[1] === "/house-prices/" + slug, path + " buttons @" + w, s.btns); ok(s.soldH === GROUP[g][0] && s.sold.join() === GROUP[g][1].join() && (w > 900 ? s.soldImgs === 3 : s.soldImgs >= 1), path + " three nearest sold homes @" + w, [s.soldH, s.sold, s.soldImgs]);
    ok(w > 900 ? s.soldCols === 3 : s.soldFirst === 20, path + " sold homes laid out @" + w, [s.soldCols, s.soldFirst]); ok(s.forms === 1 && s.calc, path + " keeps its form and calculator @" + w); ok(s.small === 0 && p.errs.length === 0, path + " no tiny words, no script errors @" + w, [s.small, p.errs]);
    if ((slug === "stoke-on-trent" || slug === "tamworth") && (w === 1440 || w === 390)) await shot(p, "pictures-" + slug + "-" + w, { fullPage: true });
    await p.context().close();
  }
  // a town page this block does not know is left alone
  { const p = await open(b, "/estate-agents-burslem", 1440), s = await look(p); ok(!s.hero && s.h1.length === 1, "neighbourhood page left as it is", [s.hero, s.h1]); await p.context().close(); }
  // /commercial
  for (const w of [1440, 1024, 768, 390, 320]) {
    const p = await open(b, "/commercial", w, { ts: true }), s = await look(p), doc = p.docs[p.docs.length - 1];
    const meta = await p.evaluate(() => ({ title: document.title, desc: (document.querySelector('meta[name="description"]') || {}).content || "", canon: (document.querySelector('link[rel="canonical"]') || {}).href || "", og: (document.querySelector('meta[property="og:url"]') || {}).content || "",
      ld: document.querySelectorAll('script[type="application/ld+json"]').length, soldCards: document.querySelectorAll("main .hx-ours-card").length, routes: document.querySelectorAll(".px-route").length, routeImgs: [...document.querySelectorAll(".px-route img")].filter((i) => i.complete && i.naturalWidth > 0).length,
      band: (document.querySelector("section.gf-band h2") || {}).textContent || "", btn: (document.querySelector("#gf-form button[type=submit]") || {}).textContent || "", guides: [...document.querySelectorAll("#px-guides a")].map((a) => a.getAttribute("href")), fee: /\d(\.\d)?% \+ VAT/.test(document.querySelector("main").innerText), glossary: /glossary/i.test(document.querySelector("main").innerText) }));
    ok(doc && doc.status === 200, "/commercial answers 200 @" + w, doc); ok(s.side <= 0, "/commercial no sideways scroll @" + w, s.side); ok(s.h1.length === 1 && /commercial property/i.test(s.h1[0]), "/commercial one heading @" + w, s.h1);
    ok(s.hero && s.heroFull && s.heroUnderHeader && s.photo && s.photo.ok && /Birmingham/.test(s.photo.alt), "/commercial photo top @" + w, s.photo); ok(/^Commercial property sales/.test(meta.title) && meta.desc.length > 80 && meta.canon === "https://assuredestates.co.uk/commercial" && meta.og === meta.canon && meta.ld === 0, "/commercial its own title lines @" + w, meta);
    ok(meta.soldCards === 0, "/commercial shows no sold cards @" + w, meta.soldCards); ok(!meta.fee, "/commercial states no fee figure @" + w); ok(!meta.glossary, "/commercial nothing left of the frame page @" + w);
    ok(s.tiles === 12 && meta.routes === 2 && meta.routeImgs === 2, "/commercial tiles and two routes with photos @" + w, [s.tiles, meta.routes, meta.routeImgs]); ok(s.forms === 1 && meta.band === "Tell us about your commercial property" && meta.btn === "Request my free appraisal", "/commercial enquiry form @" + w, [s.forms, meta.band, meta.btn]);
    ok(meta.guides.length === 6 && meta.guides.every((h) => h.indexOf("/guides/") === 0), "/commercial guide links @" + w, meta.guides); ok(s.small === 0 && p.errs.length === 0, "/commercial no tiny words, no script errors @" + w, [s.small, p.errs]);
    if (w === 1440 || w === 390) {
      await p.click('.px-hero a[href="#gf"]'); await p.waitForTimeout(700); ok(await p.evaluate(() => { const r = document.getElementById("gf").getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; }), "/commercial 'Ask for a free appraisal' goes to the form @" + w);
      await p.fill('#gf-form input[name="name"]', "Test Person"); await p.fill('#gf-form input[name="phone"]', "07700 900123"); await p.fill('#gf-form input[name="postcode"]', "B1 1AA"); await p.fill('#gf-form input[name="email"]', "test@example.com"); await p.fill('#gf-form input[name="address"]', "1 Test Street");
      await p.click("#gf-form button[type=submit]"); await p.waitForTimeout(1500);
      const post = p.posts.find((x) => x.url.indexOf("/register/submit") === 0); ok(post && /name="form"\s+seller/.test(post.body) && /Sent from the form on \/commercial/.test(post.body), "/commercial form sends as a seller enquiry naming the page @" + w, post ? post.body.slice(0, 300) : p.posts);
      await shot(p, "pictures-commercial-" + w, { fullPage: true });
    }
    await p.context().close();
  }
  // the header's Commercial links open the new page, everywhere (including pages that rebuild themselves)
  for (const path of ["/", "/about", "/sell", "/fees", "/sold", "/guides/commercial-land-and-property-types", "/estate-agents-burslem", "/house-prices/st4", "/news", "/commercial"]) for (const w of [1440, 390]) {
    const p = await open(b, path, w, { wait: 1600 }), s = await look(p);
    ok(s.nav.length === 1 && s.nav[0] === "/commercial", path + " header 'Commercial' opens /commercial @" + w, s.nav); ok(s.menu.length >= 1 && s.menu.every((h) => h === "/commercial"), path + " menu 'Commercial property' opens /commercial @" + w, s.menu);
    await p.context().close();
  }
  // the guide hub keeps its own links to itself, and the sitemap lists the new page once
  { const m = (await worker()).default, get = async (u) => (await m.fetch(new Request(ORIGIN + u, { headers: { accept: "text/html" } }), {}, { waitUntil() {} }));
    const hub = await (await get("/guides/commercial-land-and-property-types")).text(); ok(hub.includes('<link rel="canonical" href="https://assuredestates.co.uk/guides/commercial-land-and-property-types"'), "guide hub keeps its own address");
    const sm = await (await get("/sitemap.xml")).text(); ok(sm.split("<loc>https://assuredestates.co.uk/commercial</loc>").length === 2 && sm.trim().endsWith("</urlset>"), "sitemap lists /commercial once");
    const slash = await get("/commercial/"); ok(slash.status === 301 && /\/commercial$/.test(slash.headers.get("location") || ""), "/commercial/ goes to /commercial", [slash.status, slash.headers.get("location")]);
    const hd = await m.fetch(new Request(ORIGIN + "/commercial", { method: "HEAD" }), {}, { waitUntil() {} }); ok(hd.status === 200, "/commercial answers a HEAD request", hd.status); }
}

await b.close();
console.log("\n" + pass + " passed, " + fails.length + " failed");
if (fails.length) { console.log(fails.join("\n")); process.exit(1); }
