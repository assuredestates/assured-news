// Loads the built block (dist/privacy-ico-block.js) as a module with a stand-in inner Worker, for tests.
// import { loadBlock } from "./load.mjs"; const B = await loadBlock(innerFetch); B.piHtml(html, path, url); await B.worker.fetch(req, env, ctx)
import { readFileSync } from "node:fs";
export async function loadBlock(innerFetch, file) {
  if (!file && process.env.PI_ONLY) file = new URL("../dist/only-" + process.env.PI_ONLY.split(",").filter(Boolean).join("-") + ".js", import.meta.url);
  const code = readFileSync(file || new URL("../dist/privacy-ico-block.js", import.meta.url), "utf8");
  const body = code.replace(/^export default /m, "const __PI_EXPORT = ");
  const fn = new Function("PI_INNER", body + "\nreturn { worker: __PI_EXPORT, piHtml, piRoute, piHeaders, piRep, PI_PARTS };");
  return fn({ fetch: innerFetch || (async () => new Response("inner", { headers: { "content-type": "text/plain" } })) });
}
