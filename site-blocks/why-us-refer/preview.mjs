// Live pages with this block applied on the way through; nothing is published. node preview.mjs <out folder>
import fs from "node:fs"; import { createRequire } from "node:module";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const out = process.argv[2], S = "https://assuredestates.co.uk";
const src = fs.readFileSync(new URL("./block.js", import.meta.url), "utf8").replace("export default ", "return ");
const W = new Function("RF_PREV", src)({ fetch: async (r) => { const q = new URL(r.url); const x = await get(q.pathname); return new Response(x, { headers: { "content-type": "text/html" } }); } });
import { execFileSync } from "node:child_process"; const cache = {};
async function get(p) { return cache[p] ||= execFileSync("curl", ["-s", S + p], { maxBuffer: 3e7 }).toString(); }
const b = await chromium.launch({ proxy: { server: process.env.HTTPS_PROXY } }); let bad = 0;
const ok = (n, v, x = "") => { if (!v) bad++; console.log(v ? "ok  " : "FAIL", n, x); };
ok("sitemap entry", (await (await W.fetch(new Request(S + "/sitemap.xml"))).text()).split("/refer-a-friend<").length === 2);
await Promise.all([1440, 390].map(async (w) => {
  const c = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 2 });
  await Promise.all(["/", "/refer-a-friend"].map(async (path) => {
    const p = await c.newPage(), errs = []; p.on("pageerror", (e) => errs.push(e.message)); let sent = null;
    await p.route((u) => u.origin === S && u.pathname === path, async (r) => { const q = await W.fetch(new Request(S + path)); await r.fulfill({ status: q.status, contentType: "text/html", body: await q.text() }); });
    await p.route("**/turnstile/**", (r) => r.fulfill({ contentType: "text/javascript", body: "window.turnstile={render:(b,o)=>{o.callback('t');return 1},getResponse:()=>'t',reset(){}};window.__aeLbTs&&__aeLbTs()" }));
    await p.route("**/register/submit", (r) => { sent = r.request().postData(); return r.fulfill({ contentType: "application/json", body: '{"ok":true}' }); });
    await p.goto(S + path, { waitUntil: "domcontentloaded" }); await p.waitForTimeout(2500);
    await p.getByRole("button", { name: "No thanks" }).click({ timeout: 1500 }).catch(() => {});
    const t = w + path; ok(t + " no sideways scroll", await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); ok(t + " one h1", await p.locator("h1").count() === 1);
    if (path === "/") {
      const s = p.locator("#why-us"); await s.scrollIntoViewIfNeeded(); await p.waitForTimeout(1500); await p.addStyleTag({ content: "header,#ae-h4,.ae-h4,elevenlabs-convai,[class*=chat],[class*=skip],a[href='#po2-main'],a[href='#main']{visibility:hidden!important}" });
      await s.screenshot({ path: `${out}/home-${w}.png` }); await s.locator("summary").nth(1).click(); ok(t + " one panel open", await s.locator("details[open]").count() === 1);
      await s.screenshot({ path: `${out}/home-refer-${w}.png` });
      for (const a of await s.locator("a").evaluateAll((x) => x.map((e) => e.getAttribute("href")))) if (a[0] === "#") ok(t + " target " + a, await p.locator(a).count() === 1);
    } else {
      await p.addStyleTag({ content: "header,#ae-h4,.ae-h4,elevenlabs-convai,[class*=chat],[class*=skip],a[href='#po2-main'],a[href='#main']{visibility:hidden!important}" }); for (let y = 0; y < 2600; y += 300) { await p.mouse.wheel(0, 300); await p.waitForTimeout(150); } await p.waitForTimeout(900);
      const bx = await p.locator("main").evaluate((e) => ({ x: 0, y: e.getBoundingClientRect().top + scrollY, width: innerWidth, height: e.offsetHeight, left: e.querySelector("h1").getBoundingClientRect().left })); ok(t + " side margin", bx.left >= 15, bx.left); await p.screenshot({ path: `${out}/refer-full-${w}.png`, fullPage: true, clip: bx });
      const btn = p.locator(".rf-fm button"); await btn.click(); ok(t + " empty form stopped", (await p.locator(".rf-msg").textContent()).length > 5 && !sent);
      for (const [k, v] of Object.entries({ name: "Test Person", by: "Test Friend", phone: "01210000000", email: "t@example.com", addr: "1 Test Road", pc: "ST4 5AB" })) await p.fill("#rf-" + k, v);
      await btn.click(); await p.locator(".rf-done").waitFor({ timeout: 8000 }).catch(() => {}); ok(t + " form sends referrer", !!sent && sent.includes("Recommended by: Test Friend") && sent.includes("ST4 5AB"));
    }
    ok(t + " no page errors", !errs.length, errs.join("|"));
  }));
}));
await Promise.all(["/sale-ready", "/early-access", "/part-exchange-and-assisted-move"].map(async (path) => {
  const e = await b.newPage({ viewport: { width: 390, height: 800 } }), body = await (await W.fetch(new Request(S + path))).text();
  await e.route((u) => u.origin === S && u.pathname === path, (r) => r.fulfill({ contentType: "text/html", body }));
  await e.goto(S + path, { waitUntil: "domcontentloaded" }); await e.waitForTimeout(1200);
  const x = await e.evaluate(() => document.querySelector("h1").getBoundingClientRect().left); ok("phone margin " + path, x >= 15, x);
}));
await b.close(); process.exit(bad ? 1 : 0);
