// Builds dist/assured-data.js: the browser script is put into src/site-js.gen.js as a string, then everything is
// bundled into one file with esbuild (the file pasted into the Cloudflare editor).
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
const here = new URL(".", import.meta.url).pathname;
const browser = readFileSync(here + "src/site.browser.js", "utf8");
writeFileSync(here + "src/site-js.gen.js", "// Made by build.mjs from site.browser.js. Do not edit.\nexport default " + JSON.stringify(browser) + ";\n");
mkdirSync(here + "dist", { recursive: true });
execFileSync("npx", ["--yes", "esbuild", here + "src/index.js", "--bundle", "--format=esm", "--target=es2022", "--charset=ascii", "--outfile=" + here + "dist/assured-data.js"], { stdio: "inherit" });
const out = readFileSync(here + "dist/assured-data.js", "utf8");
let a = 0; for (let i = 0; i < out.length; i++) a = (a * 31 + out.charCodeAt(i)) % 1000000007;
console.log("dist/assured-data.js", out.length, "chars, checksum", a);
