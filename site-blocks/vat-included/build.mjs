// node build.mjs -> dist/vat-included-block.js (goes at the very END of the main Worker script: the last line-start
// "export default " before it becomes "const VI_INNER = "). Prints the length and checksum (a = (a * 31 + code) % 1000000007).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const here = new URL(".", import.meta.url);
const read = (p) => readFileSync(new URL(p, here), "utf8");
const rules = read("src/rules.js").trimEnd();
const src = read("src/block.js");
if (src.split("__RULES__").length !== 2) throw new Error("placeholder");
mkdirSync(new URL("dist/", here), { recursive: true });
const sum = (s) => { let a = 0; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) % 1000000007; return a; };
const text = src.replace("__RULES__", () => rules);
writeFileSync(new URL("dist/vat-included-block.js", here), text);
console.log("dist/vat-included-block.js", text.length, "chars, checksum", sum(text), ", checksum without the last newline", sum(text.replace(/\n$/, "")));
