// node build.mjs -> dist/privacy-ico-block.js (goes at the very END of the main Worker script: the last line-start
// "export default " before it becomes "const PI_INNER = "). Prints the length and checksum (a = (a * 31 + code) % 1000000007).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const here = new URL(".", import.meta.url);
const read = (p) => readFileSync(new URL(p, here), "utf8");
const PARTS = ["legal", "forms", "chat", "stats", "google"];
// PI_ONLY=forms (or a comma list) builds only those parts and stand-ins for the rest, to dist/only-<parts>.js,
// so one part can be tested while others are being written.
const ONLY = (process.env.PI_ONLY || "").split(",").filter(Boolean);
const STUB = {
  legal: "function piLegal(s) { return s; }", forms: "function piForms(s) { return s; }\nfunction piFormsAsset(t) { return t; }\nfunction piFormsEnv(r, u, e) { return e; }", chat: "function piChat(s) { return s; }",
  stats: "function piStats(s) { return s; }",
  google: "function piGoogle(s) { return s; }\nasync function piGoogleRoute() { return null; }\nfunction piGoogleHeaders(h) { return h; }",
};
const parts = PARTS.map((p) => (ONLY.length && ONLY.indexOf(p) === -1 ? STUB[p] : read("src/" + p + ".js").trimEnd())).join("\n");
const src = read("src/block.js");
if (src.split("__PARTS__").length !== 2) throw new Error("placeholder");
mkdirSync(new URL("dist/", here), { recursive: true });
const sum = (s) => { let a = 0; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) % 1000000007; return a; };
const text = src.replace("__PARTS__", () => parts);
if ((text.match(/^export default /gm) || []).length !== 1) throw new Error("export default count");
const name = ONLY.length ? "dist/only-" + ONLY.join("-") + ".js" : "dist/privacy-ico-block.js";
writeFileSync(new URL(name, here), text);
console.log(name, text.length, "chars, checksum", sum(text), ", checksum without the last newline", sum(text.replace(/\n$/, "")));
