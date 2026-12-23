// node build.mjs -> dist/facts-fix-block.js (goes at the very END of the main Worker script: the last line-start
// "export default " before it becomes "const FF_INNER = "). Prints the length and checksum (a = (a * 31 + code) % 1000000007).
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from "node:fs";
const ffMore = (dirUrl) => { try { return readdirSync(dirUrl).filter((f) => f.endsWith(".js")).sort().map((f) => readFileSync(new URL(f, dirUrl), "utf8").trimEnd()).join("\n"); } catch (e) { return ""; } };
const here = new URL(".", import.meta.url);
const read = (p) => readFileSync(new URL(p, here), "utf8");
const rules = (read("src/rules.js").trimEnd() + "\n" + ffMore(new URL("src/more/", here))).trimEnd();
const src = read("src/block.js");
if (src.split("__RULES__").length !== 2 || src.split("__IMAGES__").length !== 2) throw new Error("placeholder");
const img = (n) => readFileSync(new URL("img/" + n, here)).toString("base64");
const images = "{\n  \"/sold-media/auction-examples/ex2.jpg\": \"" + img("ex2-ff.jpg") + "\",\n  \"/sold-media/auction-examples/ex3.jpg\": \"" + img("ex3-ff.jpg") + "\"\n}";
mkdirSync(new URL("dist/", here), { recursive: true });
const sum = (s) => { let a = 0; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) % 1000000007; return a; };
const text = src.replace("__RULES__", () => rules).replace("__IMAGES__", () => images);
writeFileSync(new URL("dist/facts-fix-block.js", here), text);
console.log("dist/facts-fix-block.js", text.length, "chars, checksum", sum(text), ", checksum without the last newline", sum(text.replace(/\n$/, "")));
