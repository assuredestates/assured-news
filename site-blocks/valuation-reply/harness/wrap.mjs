// Checks the /register/submit wrapper with a fake inner handler and fake Apps Script.
import fs from "fs"; import assert from "assert";
let src = fs.readFileSync(new URL("../src/block.js", import.meta.url), "utf8").replace(/^export default /m, "const VR_W = ");
const sent = []; let innerOk = true;
const g = { RG_SCRIPT: "https://script.example/x", RG_KEY: "k", VR_INNER: { fetch: async () => new Response(JSON.stringify({ ok: innerOk }), { status: innerOk ? 200 : 400, headers: { "content-type": "application/json" } }) },
  fetch: async (u, o) => { sent.push(JSON.parse(o.body)); return new Response("{}"); }, caches: undefined };
const W = new Function(...Object.keys(g), src + "; return VR_W;")(...Object.values(g));
const post = (fields) => { const fd = new FormData(); for (const [k, v] of Object.entries(fields)) fd.append(k, v); return new Request("https://assuredestates.co.uk/register/submit", { method: "POST", body: fd }); };
const jobs = []; const ctx = { waitUntil: (p) => jobs.push(p) };
let r = await W.fetch(post({ form: "seller", name: "Sam Lee", email: "sam@example.com", address: "1 High St", postcode: "B1 1AA", notes: "Sent from the form on /sell" }), {}, ctx);
await Promise.all(jobs); assert.equal((await r.json()).ok, true); assert.equal(sent.length, 1); assert.equal(sent[0].action, "mail"); assert.equal(sent[0].to, "sam@example.com");
await W.fetch(post({ form: "buyer", name: "B", email: "b@example.com" }), {}, ctx); await Promise.all(jobs); assert.equal(sent.length, 1);
innerOk = false; await W.fetch(post({ form: "seller", name: "C", email: "c@example.com" }), {}, ctx); await Promise.all(jobs); assert.equal(sent.length, 1);
console.log("wrapper checks pass");
