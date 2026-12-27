// node build.mjs  ->  dist/viewing-photos-block.js (the text appended to the main Worker script)
import fs from "node:fs";
const root = new URL(".", import.meta.url).pathname;
const sha = (process.env.MEDIA_SHA || fs.readFileSync(root + "MEDIA_SHA", "utf8")).trim();
if (!/^[0-9a-f]{40}$/.test(sha)) throw new Error("MEDIA_SHA must be a full commit id");
const src = fs.readFileSync(root + "src/block.js", "utf8").replace(/__MEDIA_SHA__/g, sha);
fs.mkdirSync(root + "dist", { recursive: true });
fs.writeFileSync(root + "dist/viewing-photos-block.js", src);
let a = 0; for (let i = 0; i < src.length; i++) a = (a * 31 + src.charCodeAt(i)) % 1000000007;
console.log("dist/viewing-photos-block.js", src.length, "chars, checksum", a, "media", sha.slice(0, 8));
