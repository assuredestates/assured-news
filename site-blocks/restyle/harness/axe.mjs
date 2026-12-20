import fs from "node:fs";
import { open, settle, ORIGIN } from "/home/user/assured-news/site-blocks/restyle/harness/lib.mjs";
const axe = fs.readFileSync("/tmp/axe/node_modules/axe-core/axe.min.js", "utf8");
const pages = process.argv.slice(2);
for (const phone of [false, true]) {
  const s = await open({ phone, env: { GOOGLE_MAPS_KEY: "TESTKEY" } });
  await s.context.route(/elevenlabs|umami|cloudflareinsights/, (r) => r.abort());
  for (const p of pages) {
    await s.page.goto(ORIGIN + p, { waitUntil: "load" }); await settle(s.page);
    await s.page.evaluate(axe);
    const res = await s.page.evaluate(async () => { const r = await window.axe.run(document, { runOnly: ["color-contrast", "link-name", "button-name", "image-alt", "heading-order", "landmark-one-main", "duplicate-id"] }); return r.violations.map((v) => ({ id: v.id, n: v.nodes.length, eg: v.nodes.slice(0, 6).map((n) => n.target.join(" ").slice(0, 90) + " :: " + (n.any[0] && n.any[0].data ? [n.any[0].data.fgColor, n.any[0].data.bgColor, n.any[0].data.contrastRatio].join(" ") : "")) })); });
    console.log(phone ? "phone" : "desk", p, JSON.stringify(res, null, 0));
  }
  await s.browser.close();
}
