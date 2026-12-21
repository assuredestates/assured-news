// Builds dist/agreement-block.js (the block to paste at the end of the main Worker) from src/block.js and the rules.
// usage: node build.mjs
import fs from "node:fs";
import { RULES } from "./src/rules.mjs";
const src = fs.readFileSync(new URL("./src/block.js", import.meta.url), "utf8");
// Each rule becomes [pages, before, after]. Rules with the same pages stay in file order.
const rules = RULES.map((r) => [r.pages, r.before, r.after]);
const out = src.replace("__RULES__", JSON.stringify(rules));
if (out.includes("__RULES__")) throw new Error("rules not placed");
if ((out.match(/export default/g) || []).length !== 1) throw new Error("expected one export default");
fs.mkdirSync(new URL("./dist/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("./dist/agreement-block.js", import.meta.url), out);
let a = 0; for (let i = 0; i < out.length; i++) a = (a * 31 + out.charCodeAt(i)) % 1000000007;
console.log(`dist/agreement-block.js: ${out.length} chars, ${RULES.length} rules, checksum ${a}`);
