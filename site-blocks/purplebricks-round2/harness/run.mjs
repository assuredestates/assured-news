// Runs the WS block over the live pages with a stand-in for the block below it, saves the results and checks them.
import fs from "node:fs";
const src = fs.readFileSync(new URL("../block.js", import.meta.url), "utf8");
const live = {};
for (const p of ["/fees", "/how-we-market", "/sell", "/about"]) live[p] = await (await fetch("https://assuredestates.co.uk" + p)).text();
const code = "const WS_PREV = { fetch: async (r) => new Response(globalThis.__live[new URL(r.url).pathname] || 'x', { headers: { 'content-type': 'text/html; charset=utf-8' } }) };\n" + src.replace(/^export default Object.assign\({}, WS_PREV, WS_INNER\);$/m, "globalThis.__ws = Object.assign({}, WS_PREV, WS_INNER);");
globalThis.__live = live;
await import("data:text/javascript;base64," + Buffer.from(code).toString("base64"));
fs.mkdirSync(new URL("out/", import.meta.url), { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const out = {};
for (const p of Object.keys(live)) { out[p] = await (await globalThis.__ws.fetch(new Request("https://assuredestates.co.uk" + p), {}, {})).text(); fs.writeFileSync(new URL("out/" + p.slice(1) + ".html", import.meta.url), out[p]); }
ok((out["/fees"].match(/id="what-you-save"/g) || []).length === 1 && out["/fees"].indexOf('id="what-you-save"') < out["/fees"].indexOf('id="price-list"') && out["/fees"].includes('id="ws-css"'), "fees: calculator once, before the price list, with its styles");
ok(out["/fees"].includes("£3,000") && out["/fees"].includes(">£3,550<") && out["/fees"].includes(">£550<") && out["/fees"].includes("updated 18 December 2026") && out["/fees"].includes("hoa.org.uk"), "fees: defaults written in the page, source named and dated");
ok(!/purplebricks|yopa|strike|emoov|house simple/i.test(out["/fees"].slice(out["/fees"].indexOf('id="what-you-save"'), out["/fees"].indexOf('id="price-list"'))), "no rival named in the calculator");
ok(out["/how-we-market"].includes("You show them round at times you choose") && out["/how-we-market"].includes("Your 28-day review.") && out["/how-we-market"].includes("the viewing times that suit you"), "how we market: feedback form, 28-day review, viewing times");
ok(out["/sell"].includes("<dt>Price review</dt>"), "sell: 28-day review row");
ok(out["/about"] === live["/about"], "other pages untouched");
ok(!/buyers pay nothing/i.test(Object.values(out).join("")), "no 'buyers pay nothing'");
console.log(fails ? fails + " FAILED" : "all passed");
