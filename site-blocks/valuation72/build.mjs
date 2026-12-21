// node build.mjs -> dist/valuation72-block.js (rules from src/rules.json put into src/block.js)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const here = new URL(".", import.meta.url);
const rules = JSON.parse(readFileSync(new URL("src/rules.json", here), "utf8"));
const arr = JSON.stringify(rules.map((r) => [r.before, r.after]));
const src = readFileSync(new URL("src/block.js", here), "utf8");
if (src.split("__RULES__").length !== 2) throw new Error("placeholder");
mkdirSync(new URL("dist/", here), { recursive: true });
const out = src.replace("__RULES__", () => arr);
writeFileSync(new URL("dist/valuation72-block.js", here), out);
let a = 0; for (let i = 0; i < out.length; i++) a = (a * 31 + out.charCodeAt(i)) % 1000000007;
console.log("dist/valuation72-block.js", out.length, "chars, checksum", a, ",", rules.length, "rules");
