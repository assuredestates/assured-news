// node build.mjs -> dist/no-vat-block.js (goes just before "// ---------- Polish v2") and dist/no-vat-outer.js
// (goes at the very end). Prints each file's length and checksum (a = (a * 31 + code) % 1000000007).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const here = new URL(".", import.meta.url);
const read = (p) => readFileSync(new URL(p, here), "utf8");
const rules = read("src/rules.js").trimEnd();
const src = read("src/block.js");
if (src.split("__RULES__").length !== 2) throw new Error("placeholder");
mkdirSync(new URL("dist/", here), { recursive: true });
const sum = (s) => { let a = 0; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) % 1000000007; return a; };
for (const [name, text] of [["no-vat-block.js", src.replace("__RULES__", () => rules)], ["no-vat-outer.js", read("src/outer.js")]]) {
  writeFileSync(new URL("dist/" + name, here), text);
  console.log("dist/" + name, text.length, "chars, checksum", sum(text), ", checksum without the last newline", sum(text.replace(/\n$/, "")));
}
