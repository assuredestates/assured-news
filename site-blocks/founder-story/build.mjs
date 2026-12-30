// Builds dist/founder-story-block.js (the block to paste at the end of the main Worker) from src/.
// usage: node build.mjs
import fs from "node:fs";
const rd = (f) => fs.readFileSync(new URL(f, import.meta.url), "utf8");
const top = rd("./src/story.html").replace(/\n/g, "");
const toc = '<div class="box toc"><h3>On this page</h3><a href="#story">Where we come from</a><a href="#projects">Our own projects</a>' +
  '<a href="#why">Why we started</a><a href="#different">What we do differently</a><a href="#s3v">How we value property</a>' +
  '<a href="#s3">If you\'ve been let down before</a></div>';
const desc = "Started by three landlords. Between us we have over 30 years of experience in property. Our story, our own projects and how we work.";
if (desc.includes('"') || desc.length > 160) throw new Error("description");
let out = rd("./src/block.js")
  .replace("__TOP__", () => JSON.stringify(top))
  .replace("__TOC__", () => JSON.stringify(toc))
  .replace("__DESC__", () => JSON.stringify(desc));
if (/__(TOP|TOC|DESC)__/.test(out.split("\n").filter((l) => l.startsWith("const FS_")).join(""))) throw new Error("not placed");
if ((out.match(/export default/g) || []).length !== 1) throw new Error("expected one export default");
fs.writeFileSync(new URL("./dist/founder-story-block.js", import.meta.url), out);
let a = 0; for (let i = 0; i < out.length; i++) a = (a * 31 + out.charCodeAt(i)) % 1000000007;
console.log(`dist/founder-story-block.js: ${out.length} chars, checksum ${a}`);
