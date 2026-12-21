// node build.mjs          -> dist/engaging-block.js, everything (CSS src/en.css + src/friday/friday.css, swaps src/swaps.json + Friday box)
// node build.mjs friday   -> the same block with only the homepage Friday box (no other CSS, swaps or moves)
// FRI=a|b|c picks the Friday box design (src/friday/<x>.html); default a.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const here = new URL(".", import.meta.url);
const onlyFriday = process.argv[2] === "friday";
const fri = process.env.FRI || "a";
const strip = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n+/g, "\n").trim();
// Friday CSS: keep the lines for the chosen design only (.en-phone = b, .en-inbox = c).
const friCss = strip(readFileSync(new URL("src/friday/friday.css", here), "utf8")).split("\n")
  .filter((l) => !(/\.en-phone/.test(l) && fri !== "b") && !(/\.en-inbox/.test(l) && fri !== "c")).join("\n");
let css = (onlyFriday ? "" : strip(readFileSync(new URL("src/en.css", here), "utf8")) + "\n" + strip(readFileSync(new URL("src/town/town.css", here), "utf8")) + "\n") + friCss;
// Every rule gets an id-level lift (body:not(#en-x):not(#en-y):not(#en-z)) so it wins over the older blocks' !important rules.
css = css.split("html body ").join("html body:not(#en-x):not(#en-y):not(#en-z) ");
let ch = 0; for (let i = 0; i < css.length; i++) ch = (ch * 31 + css.charCodeAt(i)) % 1000000007;
const cssPath = "/_en/en." + ch.toString(36) + ".css";
const townJs = onlyFriday ? "" : readFileSync(new URL("src/town/town.js", here), "utf8").replace(/^\/\*[\s\S]*?\*\/\n/, "").trim();
let th = 0; for (let i = 0; i < townJs.length; i++) th = (th * 31 + townJs.charCodeAt(i)) % 1000000007;
const townPath = "/_en/town." + th.toString(36) + ".js";
const rules = onlyFriday ? [] : JSON.parse(readFileSync(new URL("src/swaps.json", here), "utf8"));
const friOld = '<div class="hx-msg"><div><b>Assured Estates</b><span>Friday, 4:02pm</span></div><p>Your listing went live on Tuesday. Two viewings are booked for next week. We will call you on Monday.</p></div>';
rules.push({ why: "Homepage Friday update shown as an email", before: friOld, after: readFileSync(new URL("src/friday/" + fri + ".html", here), "utf8").trim(), paths: ["/"] });
const byPath = new Map();
for (const r of rules) for (const p0 of r.paths || []) { const p = p0.length > 1 ? p0.replace(/\/+$/, "") : p0; if (!byPath.has(p)) byPath.set(p, []); byPath.get(p).push([r.before, r.after]); }
const swaps = [...byPath.entries()];
let src = readFileSync(new URL("src/block.js", here), "utf8");
for (const k of ["__CSS__", "__CSSPATH__", "__SWAPS__", "__PORTALS__", "__TOWNJS__", "__TOWNPATH__"]) if (src.split(k).length !== 2) throw new Error("placeholder " + k);
src = src.replace("__CSS__", () => JSON.stringify(css)).replace("__CSSPATH__", () => JSON.stringify(cssPath)).replace("__SWAPS__", () => JSON.stringify(swaps)).replace("__PORTALS__", onlyFriday ? "false" : "true").replace("__TOWNJS__", () => JSON.stringify(townJs)).replace("__TOWNPATH__", () => JSON.stringify(townPath));
mkdirSync(new URL("dist/", here), { recursive: true });
writeFileSync(new URL("dist/engaging-block.js", here), src);
// A test copy that runs in Node: the export line becomes a plain export of the page function.
const test = src.replace(/^export default .*$/m, "").replace("async function enFetch", "export { enPage, EN_SWAPS, EN_CSS, EN_CSS_PATH, EN_TOWN_JS, EN_TOWN_PATH };\nasync function enFetch");
writeFileSync(new URL("dist/test-block.mjs", here), test);
let a = 0; for (let i = 0; i < src.length; i++) a = (a * 31 + src.charCodeAt(i)) % 1000000007;
console.log(onlyFriday ? "FRIDAY ONLY (" + fri + ")" : "FULL (friday " + fri + ")", "dist/engaging-block.js", src.length, "chars, checksum", a, ",", rules.length, "swaps on", swaps.length, "pages, css", css.length, cssPath, "town js", townJs.length, townPath);
