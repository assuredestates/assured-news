// Builds dist/causes-block.js from src/block.js with the two logos (logos/*.png) put in as base64.
import { readFileSync, writeFileSync } from "node:fs";
const here = new URL(".", import.meta.url);
const b64 = (f) => readFileSync(new URL("logos/" + f, here)).toString("base64");
let src = readFileSync(new URL("src/block.js", here), "utf8");
src = src.replace("__CG_LOGO_ST_BASILS__", b64("st-basils.png")).replace("__CG_LOGO_BRIGHTER_FUTURES__", b64("brighter-futures.png"));
if (src.includes("__CG_LOGO_")) throw new Error("logo placeholder left");
writeFileSync(new URL("dist/causes-block.js", here), src);
let a = 0; for (let i = 0; i < src.length; i++) a = (a * 31 + src.charCodeAt(i)) % 1000000007;
console.log("dist/causes-block.js", src.length, "chars, checksum", a);
