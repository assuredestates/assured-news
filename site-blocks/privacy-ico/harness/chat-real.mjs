// node harness/chat-real.mjs <saved page.html> <path> <out prefix> : loads the UNCHANGED live page with the real widget
// bundle and the agent's widget config stubbed, lets the live loader fetch the widget, then measures and screenshots
// the orb at 1440x900, 768x1024 and 390x844 (touch). Prints JSON with the host element and orb button geometry/styles.
import { readFileSync, writeFileSync } from "node:fs";
import { launch, newBench, sleep, SITE } from "./chat-env.mjs";
const [file, path, out] = process.argv.slice(2);
const html = readFileSync(file, "utf8");
const sizes = [[1440, 900, false], [768, 1024, true], [390, 844, true]];
const browser = await launch();
const res = {};
export const MEASURE = () => {
  const el = document.querySelector("elevenlabs-convai"), sr = el && el.shadowRoot;
  const cs = (e, props) => { const c = getComputedStyle(e); const o = {}; for (const p of props) o[p] = c.getPropertyValue(p); return o; };
  const rect = (e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, right: innerWidth - r.right, bottom: innerHeight - r.bottom }; };
  const o = { vw: innerWidth, vh: innerHeight, variant: el && el.getAttribute("variant"), host: el ? { rect: rect(el), css: cs(el, ["position", "bottom", "right", "z-index", "display", "visibility"]) } : null };
  if (!sr) return o;
  const bs = [...sr.querySelectorAll("button")];
  const orb = bs.find((b) => b.classList.contains("rounded-full") && b.classList.contains("w-12")) || null;
  o.buttons = bs.map((b) => ({ cls: b.className.slice(0, 200), aria: b.getAttribute("aria-label"), text: (b.textContent || "").trim().slice(0, 60), rect: rect(b) }));
  if (orb) {
    o.orb = { rect: rect(orb), css: cs(orb, ["background-color", "background-image", "border-radius", "box-shadow", "border", "outline", "padding", "color", "cursor", "transition", "opacity", "transform"]), html: orb.outerHTML.slice(0, 3000) };
    let p = orb.parentElement, chain = [];
    for (let i = 0; i < 8 && p; i++, p = p.parentElement) chain.push({ tag: p.tagName, cls: (p.className && p.className.baseVal === undefined ? p.className : "").slice(0, 200), rect: rect(p), css: cs(p, ["position", "bottom", "right", "padding", "margin", "box-shadow", "background-color", "border-radius"]) });
    o.chain = chain;
    const kids = [...orb.querySelectorAll("*")].map((k) => ({ tag: k.tagName, cls: (typeof k.className === "string" ? k.className : (k.className && k.className.baseVal) || "").slice(0, 160), rect: rect(k), css: cs(k, ["background-color", "background-image", "border-radius", "box-shadow", "opacity", "filter"]) }));
    o.kids = kids.slice(0, 20);
  }
  return o;
};
for (const [w, h, touch] of sizes) {
  const b = await newBench(browser, { width: w, height: h, mobile: touch });
  b.docs[path] = html;
  await b.page.goto(SITE + path, { waitUntil: "load" });
  await b.page.mouse.move(5, 5);
  await b.page.evaluate(() => dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" })));
  let ok = false;
  for (let i = 0; i < 60 && !ok; i++) { await sleep(250); ok = await b.page.evaluate(() => { const el = document.querySelector("elevenlabs-convai"), sr = el && el.shadowRoot; return !!(sr && [...sr.querySelectorAll("button")].some((x) => x.classList.contains("rounded-full") && x.classList.contains("w-12"))); }); }
  await sleep(1500);
  const m = await b.page.evaluate(MEASURE);
  m.ok = ok; m.widgetJs = b.log.widgetJs; m.widgetCfg = b.log.widgetCfg; m.third = [...new Set(b.log.third.map((x) => x.host))]; m.console = b.log.console.slice(0, 8);
  res[w] = m;
  await b.page.screenshot({ path: `${out}-${w}.png` });
  if (m.orb) {
    const r = m.orb.rect, pad = 70;
    await b.page.screenshot({ path: `${out}-${w}-zoom.png`, clip: { x: Math.max(0, r.x - pad * 2), y: Math.max(0, r.y - pad), width: Math.min(w - Math.max(0, r.x - pad * 2), r.w + pad * 3), height: Math.min(h - Math.max(0, r.y - pad), r.h + pad * 2) } });
  }
  await b.ctx.close();
}
await browser.close();
writeFileSync(out + ".json", JSON.stringify(res, null, 1));
console.log(JSON.stringify(res, null, 1).slice(0, 20000));
