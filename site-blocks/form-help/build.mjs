// node build.mjs -> dist/form-help-block.js. Prints the length and checksum (a = (a * 31 + code) % 1000000007).
import { readFileSync, writeFileSync } from "node:fs";
const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const js = read("src/page.js").trim();
if (js.includes("</script")) throw new Error("script end");
new Function(js);
const out = read("src/block.js").replace("__JS__", () => JSON.stringify(js));
writeFileSync(new URL("dist/form-help-block.js", import.meta.url), out);
let a = 0; for (let i = 0; i < out.length; i++) a = (a * 31 + out.charCodeAt(i)) % 1000000007;
console.log(out.length, "chars, checksum", a);
