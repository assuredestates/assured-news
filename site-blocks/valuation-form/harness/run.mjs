// Test the Valuation form block on the LIVE pages, in a test browser: the live page is fetched, the block's page change is
// applied here, and the address list, the security check and /register/submit are answered by this script, so no enquiry is sent.
// node harness/run.mjs [outdir]
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium, devices } = require("playwright");
const OUT = process.argv[2] || "/tmp/vf-shots";
fs.mkdirSync(OUT, { recursive: true });
let src = fs.readFileSync(new URL("../dist/valuation-form-block.js", import.meta.url), "utf8");
src = src.replace("export default", "globalThis.__vfDefault =");
const VF = new Function("VF_PREV", src + "\n;return { vfPage };")({ fetch() {} });
const B = "https://assuredestates.co.uk";
const HITS = [];
for (let i = 1; i <= 41; i += 2) HITS.push({ id: "paf_" + i, s: i + " Lonsdale Street, Stoke-on-Trent, ST4" });
HITS.push({ id: "paf_x", s: "The Old Chapel, Lonsdale Street, Stoke-on-Trent, ST4" });
const sent = [];
let fails = 0;
function ok(c, m) { if (!c) { fails++; console.log("FAIL", m); } else console.log("ok  ", m); }
const b = await chromium.launch();
async function ctx(dev) {
  const c = await b.newContext(dev);
  await c.route(/cloud\.umami\.is|googletagmanager|google-analytics/, (r) => r.abort());
  await c.route(/challenges\.cloudflare\.com\/turnstile/, (r) => r.fulfill({ contentType: "text/javascript", body: "window.turnstile={render:function(el,o){setTimeout(function(){o.callback('tok')},50);return 1},getResponse:function(){return 'tok'},reset:function(){}};setTimeout(function(){window.__aeLbTs&&window.__aeLbTs()},10);" }));
  await c.route(B + "/ae-data/address/list**", (r) => { const pc = new URL(r.request().url()).searchParams.get("pc"); r.fulfill({ contentType: "application/json", body: JSON.stringify({ hits: /ST44DT/i.test(pc.replace(/\s/g, "")) ? HITS : [] }) }); });
  await c.route(B + "/register/submit", (r) => { sent.push(r.request().postData() || ""); r.fulfill({ contentType: "application/json", body: '{"ok":true}' }); });
  await c.route(/assuredestates\.co\.uk\/(valuation|instant-valuation|sell|fees|contact|buy)(\?.*)?$/, async (r) => {
    const resp = await r.fetch();
    const html = await resp.text();
    r.fulfill({ response: resp, body: VF.vfPage(html, new URL(r.request().url()).pathname) });
  });
  return c;
}
for (const [label, dev] of [["computer", { viewport: { width: 1440, height: 900 } }], ["iphone", devices["iPhone 13"]]]) {
  const c = await ctx(dev);
  const p = await c.newPage();
  const errs = []; p.on("pageerror", (e) => errs.push(String(e)));
  await p.goto(B + "/valuation", { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(2500);
  await p.addStyleTag({ content: "header,.tr-top,.gt-ban,#hx,.hx,[class^=hx-],[class*=cookie],[id*=cookie],.ck,#ae-ck,.ae-chat,[class*=chat-orb],a.skip,.skip-link{visibility:hidden!important}" });
  ok(await p.locator("#vf").count() === 1 && await p.locator("#vc-form").count() === 0, label + ": new form replaces the old one");
  await p.locator('a[data-vf-m="visit"]').click(); await p.waitForTimeout(700);
  ok(await p.locator('.vf-ways button[data-v="visit"]').getAttribute("aria-checked") === "true", label + ": Book a home visit opens the form with home visit chosen");
  await p.locator("a[data-vc-go]").first().click(); await p.waitForTimeout(700);
  ok(await p.locator('.vf-ways button[data-v="video"]').getAttribute("aria-checked") === "true", label + ": Book a video call chooses video");
  await p.locator("#vf").scrollIntoViewIfNeeded();
  await p.locator("#vf-next").click();
  ok((await p.locator(".vf-err").textContent()).includes("postcode"), label + ": step 1 asks for a postcode");
  await p.fill("#vf-pc", "st44dt"); await p.waitForTimeout(1200);
  ok(await p.locator("#vf-list option").count() === HITS.length + 2, label + ": address list shows every address + not listed");
  ok((await p.inputValue("#vf-pc")) === "ST4 4DT", label + ": postcode tidied");
  await p.locator("#vf").screenshot({ path: OUT + "/" + label + "-1-address-list.jpg", type: "jpeg", quality: 85 });
  await p.selectOption("#vf-list", "2");
  ok((await p.locator("#vf-picked").textContent()).includes("5 Lonsdale Street, Stoke-on-Trent, ST4 4DT"), label + ": picked address shown");
  await p.locator("#vf").screenshot({ path: OUT + "/" + label + "-2-address-picked.jpg", type: "jpeg", quality: 85 });
  await p.click("#vf-next"); await p.waitForTimeout(500);
  await p.click("#vf-next");
  ok((await p.locator(".vf-err").textContent()).includes("type of property"), label + ": step 2 needs type");
  for (const [q, v] of [["type", "Semi-detached house"], ["beds", "3"], ["baths", "1"], ["recs", "2"], ["cond", "Good"]]) await p.click(`.vf-q[data-q="${q}"] button[data-v="${v}"]`);
  await p.click('.vf-q[data-q="extras"] button[data-v="Garden"]'); await p.click('.vf-q[data-q="extras"] button[data-v="Driveway or parking"]');
  await p.selectOption("#vf-ten", "Freehold"); await p.selectOption("#vf-occ", "I live there");
  await p.locator("#vf").screenshot({ path: OUT + "/" + label + "-3-about.jpg", type: "jpeg", quality: 85 });
  await p.click("#vf-next"); await p.waitForTimeout(500);
  await p.click('.vf-q[data-q="why"] button[data-v="Ready to sell"]');
  await p.selectOption("#vf-when", "Within 3 months"); await p.selectOption("#vf-mkt", "No");
  await p.selectOption("#vf-day", { index: 2 }); await p.selectOption("#vf-time", { index: 1 });
  ok(await p.locator("#vf-app").isVisible(), label + ": video app shown for video");
  await p.locator("#vf").screenshot({ path: OUT + "/" + label + "-4-plans.jpg", type: "jpeg", quality: 85 });
  // reload keeps answers
  await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForTimeout(2500);
  ok((await p.locator("#vf-count").textContent()) .startsWith("Step 3 of 4"), label + ": reload keeps the step");
  await p.click("#vf-next"); await p.waitForTimeout(500);
  await p.fill("#vf-name", "Test Person"); await p.fill("#vf-phone", "07700 900123"); await p.fill("#vf-email", "test@example.com");
  await p.click('.vf-q[data-q="contact"] button[data-v="WhatsApp"]');
  await p.locator("#vf").screenshot({ path: OUT + "/" + label + "-5-details.jpg", type: "jpeg", quality: 85 });
  const n0 = sent.length;
  await p.click("#vf-next"); await p.waitForTimeout(1500);
  ok(sent.length === n0 + 1, label + ": one send");
  const body = sent[sent.length - 1] || "";
  for (const want of ["seller", "Test Person", "5 Lonsdale Street, Stoke-on-Trent", "ST4 4DT", "VIDEO CALL valuation request", "Semi-detached house, 3 bedrooms, 1 bathroom, 2 living rooms", "Extras: Garden, Driveway or parking", "Contact by: WhatsApp", "Reason: Ready to sell", "tok"]) ok(body.includes(want), label + ": sends " + want);
  ok(await p.locator(".vf-done").count() === 1, label + ": thank-you shown");
  await p.locator("#vf").screenshot({ path: OUT + "/" + label + "-6-thanks.jpg", type: "jpeg", quality: 85 });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), label + ": no sideways scroll");
  // typed address path + unknown postcode
  await p.evaluate(() => sessionStorage.clear()); await p.goto(B + "/valuation?t=2#video", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(2000);
  await p.fill("#vf-pc", "B1 1AA"); await p.click("#vf-find"); await p.waitForTimeout(400);
  ok(await p.locator("#vf-addr").isVisible(), label + ": no list -> type address box");
  await p.click("#vf-next"); ok((await p.locator(".vf-err").textContent()).includes("house number"), label + ": typed address required");
  await p.fill("#vf-addr", "1 New Street"); await p.click("#vf-next"); await p.waitForTimeout(300);
  ok((await p.locator("#vf-count").textContent()) .startsWith("Step 2 of 4"), label + ": typed address moves on");
  ok(errs.length === 0, label + ": no page errors " + errs.join(" | "));
  // full page picture
  await p.goto(B + "/valuation", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(2500);
  await p.evaluate(() => { sessionStorage.clear(); });
  // other forms: instant valuation + a short form
  await p.goto(B + "/instant-valuation", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(2500);
  await p.fill("#iv-pc", "ST4 4DT"); await p.click('#iv-type button[data-v="S"]'); await p.click('#iv-beds button[data-v="3"]'); await p.click("#iv-1 .iv-go"); await p.waitForTimeout(1200);
  ok(await p.locator("#iv-1 .vf-2m").count() === 1, label + ": instant valuation says 2 minutes");
  ok(await p.locator("#iv-2 .vf-pick select").count() === 1, label + ": instant valuation step 2 has the address list");
  await p.locator("#iv-2 .vf-pick select").selectOption({ index: 3 });
  ok((await p.inputValue("#iv-addr")) === "5 Lonsdale Street, Stoke-on-Trent", label + ": choosing fills the address");
  await p.locator("#iv-2").screenshot({ path: OUT + "/" + label + "-7-instant.jpg", type: "jpeg", quality: 85 });
  await p.goto(B + "/fees", { waitUntil: "domcontentloaded" }); await p.waitForTimeout(3000);
  const gf = p.locator('form.gf-form input[name="postcode"]').first();
  if (await gf.count()) {
    await gf.scrollIntoViewIfNeeded(); await gf.fill("ST4 4DT"); await p.waitForTimeout(1200);
    ok(await p.locator("form.gf-form .vf-2m").count() >= 1, label + ": short form says 2 minutes");
    ok(await p.locator("form.gf-form .vf-pick select").count() >= 1, label + ": short form on /fees gets the address list");
    await p.locator("form.gf-form").first().screenshot({ path: OUT + "/" + label + "-8-short-form.jpg", type: "jpeg", quality: 85 });
  } else ok(false, label + ": no gf-form on /fees");
  ok(errs.length === 0, label + ": no page errors at the end " + errs.join(" | "));
  await c.close();
}
await b.close();
console.log(fails ? fails + " FAILED" : "all passed");
process.exit(fails ? 1 : 0);
