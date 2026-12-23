// node test/google-embed.mjs [--write] [file ...]: checks that every font named in src/google.js matches the copy in
// site-assets/fonts/ (SHA-256) and, with --write, embeds the named files (default: the latin files page text uses)
// as base64 in src/google.js and empties the b64 of the others. Prints sizes.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const here = new URL("../", import.meta.url);
const FONTS = new URL("../../../site-assets/fonts/", import.meta.url);
const args = process.argv.slice(2);
const write = args.includes("--write");
const want = args.filter((a) => !a.startsWith("--"));
// the latin files of the fonts pages use: Gilda Display + Inter (site.css) and DM Sans + Fraunces (rs.css, Restyle)
const embed = want.length ? want : ["gilda-display-v20-latin.woff2", "inter-v21-latin.woff2", "dm-sans-v17-latin.woff2", "fraunces-v40-latin.woff2"];
let src = readFileSync(new URL("src/google.js", here), "utf8");
const re = /^  "([a-z0-9-]+\.woff2)": \{ g: "([^"]+)", sha: "([0-9a-f]{64})", b64: "([A-Za-z0-9+/=]*)" \},$/gm;
let m, total = 0, bad = 0, n = 0;
const lines = [];
while ((m = re.exec(src))) {
  n++;
  const [line, name, g, sha, b64] = m;
  const buf = readFileSync(new URL(name, FONTS));
  const got = createHash("sha256").update(buf).digest("hex");
  if (got !== sha) { bad++; console.log("SHA MISMATCH", name, got); }
  if (b64 && Buffer.from(b64, "base64").compare(buf) !== 0) { bad++; console.log("EMBEDDED COPY DIFFERS", name); }
  const nb = embed.includes(name) ? buf.toString("base64") : "";
  if (nb) total += nb.length;
  console.log(name.padEnd(34), String(buf.length).padStart(6), "bytes", nb ? "embedded (" + nb.length + " base64 chars)" : "fetched from the repository (PI_FONT_SHA) or Google, server side");
  lines.push([line, '  "' + name + '": { g: "' + g + '", sha: "' + sha + '", b64: "' + nb + '" },']);
}
console.log("fonts", n, "sha/embedded mismatches", bad, "embedded base64 total", total, "chars");
if (write) { for (const [a, b] of lines) src = src.replace(a, () => b); writeFileSync(new URL("src/google.js", here), src); console.log("written src/google.js"); }
process.exit(bad || n !== 10 ? 1 : 0);
