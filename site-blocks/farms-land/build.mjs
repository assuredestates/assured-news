// node build.mjs -> dist/farms-land-block.js. Goes at the very END of the main Worker script (the last line-start
// "export default " before it becomes "const FL_INNER = "). Prints the length and checksum (a = (a * 31 + code) % 1000000007).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const at = (p) => new URL(p, import.meta.url);
const read = (p) => readFileSync(at(p), "utf8").trimEnd();
const strip = (s) => s.replace(/<[^>]+>/g, "").replace(/&rsquo;/g, "’").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const ld = (o) => JSON.stringify({ "@context": "https://schema.org", ...o }).replace(/</g, "\\u003C");
const ORG = { "@type": "Organization", name: "Assured Estates", url: "https://assuredestates.co.uk/" };
const PUBLISHED = "2026-12-25", IMG = "1500382017468-9049fed747ef";
const send = "<script>" + read("src/send.js") + '</script>\n<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script>';
const main = read("src/page.html").replace("__SEND__", () => send);
const qa = [...main.matchAll(/<details><summary>([\s\S]*?)<\/summary><p>([\s\S]*?)<\/p><\/details>/g)].map((m) => [strip(m[1]), strip(m[2])]);
const page = {
  title: "Sell Farms, Land and Smallholdings | Assured Estates",
  desc: "Sell fields, paddocks, smallholdings and land with potential in Staffordshire and the Midlands, by online auction or private sale. Valued by a rural valuer.",
  crumb: "Farms, land and smallholdings",
  main,
  ld: [
    ld({ "@type": "FAQPage", mainEntity: qa.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) }),
    ld({ "@type": "Service", name: "Selling farms, land and smallholdings", serviceType: "Land sales by auction and private treaty", provider: ORG, areaServed: ["Staffordshire", "West Midlands", "Warwickshire", "Worcestershire", "Shropshire"], url: "https://assuredestates.co.uk/farms-and-land" }),
  ],
};
if (page.title.length > 66 || page.desc.length > 160) throw new Error(`title ${page.title.length}, description ${page.desc.length}`);
if (/[—–]|__[A-Z]+__/.test(main)) throw new Error("dash or placeholder left");
if (qa.length !== 6) throw new Error("questions " + qa.length);
const text = read("src/block.js").replace("__PAGE__", () => JSON.stringify(page).replace(/<\/script/gi, "<\\/script").replace(/[\u2028\u2029]/g, "")).replace("__DATE__", PUBLISHED).replace("__IMG__", IMG) + "\n";
if (/__[A-Z]+__/.test(text)) throw new Error("placeholder left in block");
mkdirSync(at("dist/"), { recursive: true });
writeFileSync(at("dist/farms-land-block.js"), text);
let a = 0; for (const c of text.split("").map((x) => x.charCodeAt(0))) a = (a * 31 + c) % 1000000007;
console.log(text.length, "chars, checksum", a);
