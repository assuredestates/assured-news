// node harness/pictures.mjs   Pictures for review, at double sharpness. PD_LIVE=1 with a key file uses real figures.
import fs from "node:fs";
import { open, settle, ORIGIN } from "./lib.mjs";
const out = new URL("../shots/pics/", import.meta.url).pathname; fs.mkdirSync(out, { recursive: true });
const key = process.env.PD_KEY_FILE ? fs.readFileSync(process.env.PD_KEY_FILE, "utf8").trim() : "test-key";
const box = (page, sel, pad = 0) => page.evaluate(([s, p]) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: 0, y: Math.max(0, r.top + scrollY - p), width: document.documentElement.clientWidth, height: r.height + 2 * p }; }, [sel, pad]);
const clip = async (page, name, c) => { await page.screenshot({ path: out + name + ".png", fullPage: true, clip: c }); console.log("pic", name, Math.round(c.height)); };
const go = async (s, path) => { await s.page.goto(ORIGIN + path, { waitUntil: "domcontentloaded" }); await settle(s.page); await s.page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } scrollTo(0, 0); }); await s.page.waitForTimeout(700); };

let s = await open({ scale: 2, height: 1000, env: { PROPERTYDATA_KEY: key } });
await go(s, "/estate-agents-stoke-on-trent");
await clip(s.page, "d-town-top", { x: 0, y: 0, width: 1440, height: 1640 });
let q = await box(s.page, "#gr-qa", 30), f = await box(s.page, 'footer#ae-foot', 0);
await clip(s.page, "d-town-questions", { x: 0, y: q.y, width: 1440, height: Math.min(q.height, 980) });
let rel = await box(s.page, "section.gl", 30);
await clip(s.page, "d-town-links", { x: 0, y: rel.y, width: 1440, height: f.y - rel.y });
await go(s, "/");
await clip(s.page, "d-home-band", await box(s.page, ".gf-band", 0));
await go(s, "/calculators/stamp-duty-calculator");
await clip(s.page, "d-calcpage", { x: 0, y: 0, width: 1440, height: 1150 });
await s.browser.close();

s = await open({ phone: true, scale: 2, env: { PROPERTYDATA_KEY: key } });
await go(s, "/estate-agents-stoke-on-trent");
await s.page.screenshot({ path: out + "p-town-top.png" });
await s.page.locator('a[href="/sell#form"]:visible').first().click(); await s.page.waitForTimeout(2200);
await s.page.screenshot({ path: out + "p-town-form.png" }); console.log("pic p-town-form", s.page.url());
await go(s, "/property-auction-stoke-on-trent");
await clip(s.page, "p-auction-calc", await box(s.page, "#gc", 12));
await go(s, "/instant-valuation");
await s.page.fill("#iv-pc", process.env.IV_PC || "ST4 5EY"); await s.page.locator('#iv-type button[data-v="' + (process.env.IV_TYPE || "S") + '"]').click(); await s.page.locator('#iv-beds button[data-v="' + (process.env.IV_BEDS || "3") + '"]').click();
await s.page.locator("#iv-1 .iv-go").click(); await s.page.waitForSelector("#iv-2:not([hidden])", { timeout: 15000 });
await s.page.fill("#iv-addr", "12 Example Street"); await s.page.fill("#iv-name", "Sam Taylor"); await s.page.fill("#iv-phone", "07700 900123"); await s.page.fill("#iv-email", "sam@example.com"); await s.page.locator("#iv-when").selectOption({ index: 1 });
await s.page.waitForTimeout(400);
await clip(s.page, "p-iv-step2", await box(s.page, "#iv", 12));
await s.page.locator("#iv-send").click(); await s.page.waitForSelector("#iv-3:not([hidden])", { timeout: 30000 }); await s.page.waitForTimeout(600);
await clip(s.page, "p-iv-result", await box(s.page, "#iv", 12));
console.log("posts caught, not sent:", s.posts.length, "errors:", s.errors.length, "PD calls:", (globalThis.__PD.calls || []).length);
await s.browser.close();
