// node harness/shot.mjs <path> <out.jpg> [width=1440] [full=1] [env-json]
import { open, settle } from "./lib.mjs";
const [, , path, out, w = "1440", full = "1", envj = "{}"] = process.argv;
const phone = +w < 500;
const s = await open({ width: +w, height: phone ? 844 : 900, phone, env: JSON.parse(envj), scale: 1 });
await s.context.route(/elevenlabs|umami|cloudflareinsights/, (r) => r.abort());
await s.page.goto("https://assuredestates.co.uk" + path, { waitUntil: "load", timeout: 60000 });
await settle(s.page);
const H = await s.page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < H; y += 700) { await s.page.evaluate((yy) => window.scrollTo(0, yy), y); await s.page.waitForTimeout(80); }
await s.page.evaluate(() => window.scrollTo(0, 0)); await s.page.waitForTimeout(500);
await s.page.screenshot({ path: out, fullPage: full === "1", type: "jpeg", quality: 78 });
console.log(path, w, JSON.stringify(await s.page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, h: document.documentElement.scrollHeight, h1: document.querySelectorAll("h1").length, hdr: document.querySelectorAll(".hx-hdr").length }))), s.errors.slice(0, 5));
await s.browser.close();
