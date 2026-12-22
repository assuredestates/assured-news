// node build.mjs -> dist/home-portal-block.js, which goes at the very end of the main Worker script after the
// live last block's line-start "export default " is renamed to "const HC_INNER = ".
// Prints the length and checksum (a = (a * 31 + code) % 1000000007), with and without the last newline.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const here = new URL(".", import.meta.url);
const read = (p) => readFileSync(new URL(p, here), "utf8");
const logo = read("src/logo.svg").trim();
const src = read("src/block.js");
if (src.split("'__LOGO__'").length !== 2 || logo.includes("'")) throw new Error("placeholder");
const out = src.replace("'__LOGO__'", () => "'" + logo + "'");
mkdirSync(new URL("dist/", here), { recursive: true });
writeFileSync(new URL("dist/home-portal-block.js", here), out);
const sum = (s) => { let a = 0; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) % 1000000007; return a; };
console.log("dist/home-portal-block.js", out.length, "chars, checksum", sum(out), ", without the last newline", sum(out.replace(/\n$/, "")));
