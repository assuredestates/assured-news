import fs from "node:fs";
const r = (p) => fs.readFileSync(new URL(p, import.meta.url), "utf8");
const css = "<style id=\"vf-css\">" + r("src/form.css").replace(/\n/g, "") + "</style>";
const form = r("src/form.html").replace(/\n+/g, "\n").trim();
const js = "<script id=\"vf-js\">" + r("src/form.js") + "</script>";
const pick = "<script id=\"vf-pick\">" + r("src/pick.js") + "</script>";
for (const [n, t] of [["css", css], ["form", form], ["js", js], ["pick", pick]]) {
  if (/<\/script/i.test(t.replace(/<\/script>$/, ""))) throw new Error(n + " has a closing script tag inside");
}
const body = r("src/block.body.js");
let out = r("src/block.head.js") +
  "const VF_CSS = " + JSON.stringify(css) + ";\n" +
  "const VF_FORM = " + JSON.stringify(form) + ";\n" +
  "const VF_JS = " + JSON.stringify(js) + ";\n" +
  "const VF_PICK = " + JSON.stringify(pick) + ";\n" + body;
out = out.replace(/<\/(script|style)/gi, "<\\u002F$1").replace(/<\\u002F(script|style)>"/g, (m) => m); // keep source safe if ever embedded
fs.mkdirSync(new URL("dist/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("dist/valuation-form-block.js", import.meta.url), out);
let a = 0; for (let i = 0; i < out.length; i++) a = (a * 31 + out.charCodeAt(i)) % 1000000007;
console.log("dist/valuation-form-block.js", out.length, "chars, checksum", a);
