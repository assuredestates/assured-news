// node harness/shots.mjs <outdir> <scale> name|path|mode|selector ...   Several pictures in one browser per mode.
import fs from "node:fs";
import { chromium, devices, open, settle, ORIGIN } from "./lib.mjs";
const [dir, scale, ...jobs] = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true });
for (const mode of ["desktop", "phone"]) {
  const mine = jobs.map((j) => j.split("|")).filter((j) => (j[2] || "desktop") === mode);
  if (!mine.length) continue;
  const s = await open({ phone: mode === "phone", scale: +scale });
  for (const [name, path, , sel, pre] of mine) {
    await s.page.goto(ORIGIN + path, { waitUntil: "domcontentloaded" }); await settle(s.page);
    if (pre) await s.page.evaluate(pre).catch((e) => console.log("pre failed", e.message));
    if (sel && sel !== "-" && sel !== "view") { const el = s.page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await s.page.waitForTimeout(500); await el.screenshot({ path: `${dir}/${name}.png` }); }
    else await s.page.screenshot({ path: `${dir}/${name}.png`, fullPage: sel !== "view" });
    console.log("shot", name, s.errors.length ? s.errors : "");
  }
  await s.browser.close();
}
