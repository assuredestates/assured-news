// node harness/shot.mjs <name> <path> [phone] [selector]   -> shots/<name>.png (whole page, or one element)
import { open, settle, health, ORIGIN } from "./lib.mjs";
const [name, path, mode, sel] = process.argv.slice(2);
const s = await open({ phone: mode === "phone" });
await s.page.goto(ORIGIN + path, { waitUntil: "domcontentloaded" });
await settle(s.page);
console.log(path, mode || "desktop", JSON.stringify(await health(s.page)), s.errors.length ? s.errors : "no errors");
if (sel && sel !== "-") { const el = s.page.locator(sel).first(); await el.scrollIntoViewIfNeeded(); await s.page.waitForTimeout(300); await el.screenshot({ path: `shots/${name}.png` }); }
else await s.page.screenshot({ path: `shots/${name}.png`, fullPage: !sel });
await s.browser.close();
