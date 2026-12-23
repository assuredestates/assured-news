// node build.mjs -> dist/chart-lift-block.js: block.js with every parts/*.js file pasted in (alphabetical order).
// Goes at the very END of the main Worker script (the last line-start "export default " before it becomes
// "const CL_INNER = "). Prints the length and checksum (a = (a * 31 + code) % 1000000007).
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
const here = new URL(".", import.meta.url);
const src = readFileSync(new URL("src/block.js", here), "utf8");
if (src.split("__PARTS__").length !== 2) throw new Error("placeholder");
// SKIP=content leaves a part out (23 Dec 2026: content.js waits for its own pictures and the owner's yes).
const skip = (process.env.SKIP || "").split(",").filter(Boolean);
const files = readdirSync(new URL("parts/", here)).filter((f) => f.endsWith(".js") && !skip.includes(f.replace(/\.js$/, ""))).sort();
const parts = files.map((f) => "// ---- part: " + f + " ----\n" + readFileSync(new URL("parts/" + f, here), "utf8").trimEnd()).join("\n");
mkdirSync(new URL("dist/", here), { recursive: true });
const sum = (s) => { let a = 0; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) % 1000000007; return a; };
const text = src.replace("__PARTS__", () => parts);
writeFileSync(new URL("dist/chart-lift-block.js", here), text);
console.log("parts:", files.join(", "));
console.log("dist/chart-lift-block.js", text.length, "chars, checksum", sum(text), ", checksum without the last newline", sum(text.replace(/\n$/, "")));
