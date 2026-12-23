// node test/stats-browser.mjs : runs the Umami tracker built from its GitHub source (umami-software/umami, master,
// src/tracker/index.ts, built with esbuild to /home/user/pi/work/chat-stats/umami/tracker.js) on /privacy and /
// served locally, and records what it would send to cloud.umami.is/api/send (answered locally; nothing leaves the
// machine). /sell is a bundler page (the Umami tag is only in the raw page, which the bundler then replaces).
// Checks, with the transformed page:
//  - page view: url and referrer carry no "?..." part, even when the address and the referrer have one;
//  - custom events (umami.track from the page's own code: "Phone tap" on a tel: link, gm-js scroll events) carry no
//    "?..." either, and their data is only { page: <path> };
//  - localStorage "umami.disabled" = "1" stops events at once and page views on the next load; any non-empty value
//    works; an empty string does not;
// and, for comparison, the unchanged page sends the query string.
import { readFileSync, writeFileSync } from "node:fs";
import { loadBlock } from "../harness/load.mjs";
import { launch, newBench, sleep, SITE } from "../harness/chat-env.mjs";
const B = await loadBlock();
const browser = await launch();
let pass = 0, fail = 0; const fails = [], res = {};
const ok = (c, msg) => { if (c) pass++; else { fail++; fails.push(msg); } return c; };
const Q = "?email=someone%40example.com&t=0123456789abcdef";
const REF = "https://www.google.com/search?q=assured+estates+someone%40example.com";
const sends = (log) => log.umamiSend.filter(Boolean).map((x) => ({ type: x.type, name: x.payload && x.payload.name, url: x.payload && x.payload.url, referrer: x.payload && x.payload.referrer, data: x.payload && x.payload.data }));
async function run(html, path, opts = {}) {
  const b = await newBench(browser, { width: 1440, height: 900, umami: "build" });
  if (opts.disabled !== undefined) await b.ctx.addInitScript((v) => { try { localStorage.setItem("umami.disabled", v); } catch (e) {} }, opts.disabled);
  b.docs[path + Q] = html; b.docs[path] = html;
  await b.page.goto(SITE + path + Q, { waitUntil: "load", referer: REF });
  await sleep(1500);
  // a tel: link tap (the page's own click tracker sends "Phone tap"), without leaving the page
  await b.page.evaluate(() => { document.addEventListener("click", (e) => { if (e.target.closest && e.target.closest('a[href^="tel:"]')) e.preventDefault(); }); const a = document.querySelector('a[href^="tel:"]'); if (a) a.click(); });
  // scroll to the end (gm-js "Scrolled halfway" / "Scrolled to the end")
  for (let i = 0; i < 60; i++) { const done = await b.page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 4); if (done) break; await b.page.mouse.wheel(0, 900); await sleep(100); }
  await sleep(1200);
  const before = sends(b.log);
  let after = null;
  if (opts.switchOff) {
    await b.page.evaluate(() => { localStorage.setItem("umami.disabled", "1"); window.umami && window.umami.track("Test after switch-off", { page: location.pathname }); });
    await sleep(800);
    const n = b.log.umamiSend.length;
    await b.page.reload({ waitUntil: "load" }); await sleep(1500);
    after = { eventsAfterSwitchOff: b.log.umamiSend.length - n === 0, sendsAfterReload: b.log.umamiSend.length - n };
  }
  await b.ctx.close();
  return { sends: before, after, umamiJs: b.log.umamiJs };
}
for (const path of ["/privacy", "/", "/sell"]) {
  const file = path === "/" ? "__.html" : "_" + path.slice(1) + ".html";
  const orig = readFileSync((process.env.PI_PO2_DIR || "/home/user/pi/work/chat-stats/po2") + "/" + file, "utf8"); // round 2: PI_PO2_DIR
  const tr = B.piHtml(orig, path, new URL(SITE + path));
  const base = await run(orig, path);
  const now = await run(tr, path, { switchOff: true });
  const pv = now.sends.filter((x) => x.type === "event" && !x.name), ev = now.sends.filter((x) => x.name);
  ok(base.sends.some((x) => /\?/.test(x.url || "")), path + ": unchanged page sends the query (baseline) " + JSON.stringify(base.sends.slice(0, 2)));
  ok(pv.length === 1 && pv[0].url === SITE + path && !/\?/.test(pv[0].referrer || ""), path + ": page view without query " + JSON.stringify(pv));
  ok(ev.length >= 2 && ev.every((x) => !/\?/.test(x.url) && !/\?/.test(x.referrer || "") && JSON.stringify(x.data) === JSON.stringify({ page: path })), path + ": events without query, data only the path " + JSON.stringify(ev));
  ok(ev.some((x) => x.name === "Phone tap"), path + ": Phone tap event seen");
  ok(now.after.eventsAfterSwitchOff && now.after.sendsAfterReload === 0, path + ": umami.disabled=1 stops events and page views " + JSON.stringify(now.after));
  res[path] = { baseline: base.sends.slice(0, 3), transformed: now.sends, switchOff: now.after };
}
// Which values of umami.disabled turn it off (tracker: localStorage?.getItem('umami.disabled') is truthy).
const tr = B.piHtml(readFileSync("/home/user/pi/work/chat-stats/po2/_privacy.html", "utf8"), "/privacy", new URL(SITE + "/privacy"));
res.values = {};
for (const v of ["1", "true", "false", ""]) {
  const r = await run(tr, "/privacy", { disabled: v });
  res.values[JSON.stringify(v)] = r.sends.length;
}
ok(res.values['"1"'] === 0 && res.values['"true"'] === 0 && res.values['"false"'] === 0 && res.values['""'] > 0, "umami.disabled values " + JSON.stringify(res.values));
await browser.close();
writeFileSync(process.env.PI_STATS_OUT || "/home/user/pi/work/chat-stats/stats-results.json", JSON.stringify({ pass, fail, fails, ...res }, null, 1));
console.log(JSON.stringify(res.values), "checks passed", pass, "failed", fail);
for (const m of fails) console.log("FAIL", m);
process.exit(fail ? 1 : 0);
