// node build.mjs -> dist/lettings-block.js. Goes at the very END of the main Worker script (the last line-start
// "export default " before it becomes "const LT_INNER = "). Prints the length and checksum (a = (a * 31 + code) % 1000000007).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const here = new URL(".", import.meta.url);
const main = readFileSync(new URL("lettings-main.html", here), "utf8");
const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/&pound;/g, "£").replace(/&rarr;/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const faq = [...main.matchAll(/<details><summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)].map((m) => ({ "@type": "Question", name: strip(m[1]), acceptedAnswer: { "@type": "Answer", text: strip(m[2]) } }));
if (faq.length < 5) throw new Error("questions not found");
const ld = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq }).replace(/</g, "\\u003C");
const esc = (s) => JSON.stringify(s).replace(/<\/script/gi, "<\\/script").replace(/\u2028|\u2029/g, "");
const src = readFileSync(new URL("src/block.js", here), "utf8");
const text = src.replace("__MAIN__", () => esc(main)).replace("__FAQ__", () => esc(ld)).replace("__DATE__", () => new Date().toISOString().slice(0, 10));
mkdirSync(new URL("dist/", here), { recursive: true });
const sum = (s) => { let a = 0; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) % 1000000007; return a; };
writeFileSync(new URL("dist/lettings-block.js", here), text);
console.log("questions:", faq.length, "| dist/lettings-block.js", text.length, "chars, checksum", sum(text), ", without the last newline", sum(text.replace(/\n$/, "")));
