// A local copy of the site with the block wrapped round it, for looking at the page in a browser.
//   MK_SNAP=<folder> NODE_USE_ENV_PROXY=1 node harness/serve.mjs [port]
// Pages come from the saved copies (or the live site) through dist/test-worker.mjs. Anything that is not a page
// (fonts, scripts, sold photos) is fetched from the live site once and kept in <folder>/assets.
import http from "node:http";
import fs from "node:fs";
import crypto from "node:crypto";
const worker = (await import(new URL("../dist/test-worker.mjs", import.meta.url))).default;
const port = Number(process.argv[2] || process.env.PORT || 8799), keep = (process.env.MK_SNAP || "/tmp/mk-snap") + "/assets";
fs.mkdirSync(keep, { recursive: true });
export const server = http.createServer(async (req, res) => {
  try {
    if (req.method !== "GET" && req.method !== "HEAD") { res.writeHead(204); res.end(); return; }   // form posts are never sent on
    const url = "http://localhost:" + port + req.url, path = new URL(url).pathname;
    const page = !/\.[a-z0-9]{2,5}$/i.test(path) || path.endsWith(".xml");
    const file = keep + "/" + crypto.createHash("sha1").update(req.url).digest("hex");
    if (!page && fs.existsSync(file)) { const m = JSON.parse(fs.readFileSync(file + ".json", "utf8")); res.writeHead(m.status, { "content-type": m.type }); res.end(fs.readFileSync(file)); return; }
    const r = await worker.fetch(new Request(url, { method: req.method, headers: { accept: req.headers.accept || "*/*", "user-agent": req.headers["user-agent"] || "" } }), {}, { waitUntil() {} });
    const body = Buffer.from(await r.arrayBuffer()), type = r.headers.get("content-type") || "application/octet-stream";
    if (!page && r.status === 200) { fs.writeFileSync(file, body); fs.writeFileSync(file + ".json", JSON.stringify({ status: 200, type })); }
    const hd = { "content-type": type };
    if (r.headers.get("location")) hd.location = r.headers.get("location").replace("https://assuredestates.co.uk", "");
    res.writeHead(r.status, hd); res.end(req.method === "HEAD" ? undefined : body);
  } catch (e) { res.writeHead(502, { "content-type": "text/plain" }); res.end(String(e && e.message)); }
});
await new Promise((ok) => server.listen(port, "127.0.0.1", ok));
console.log("http://127.0.0.1:" + port + "/how-we-market");
