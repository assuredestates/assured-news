// Rebuilds src/px-css.js from the shared picture styles (site-blocks/pictures/src/pictures.css).
import fs from "node:fs";
const here = new URL(".", import.meta.url).pathname, css = fs.readFileSync(here + "../../site-blocks/pictures/src/pictures.css", "utf8");
const min = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, "\n").replace(/\n+/g, "").trim();
fs.writeFileSync(here + "../src/px-css.js", "// Made from site-blocks/pictures/src/pictures.css (the shared px- styles). Do not edit here: run\n//   node dev/px-css.mjs\n// after changing that file.\nexport const PX_CSS = " + JSON.stringify(min) + ";\n");
