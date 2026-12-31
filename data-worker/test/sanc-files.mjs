// Test helper: serve a sanctions index as the files the GitHub Action writes (meta.json, words.json, b/<n>.json).
import { buildFiles, GROUPS } from "../src/sanctions.js";

export function filesFor(idx) {
  const f = buildFiles(idx);
  const meta = { built: "2026-12-25T06:00:00Z", listDate: idx.listDate, n: idx.n, h: "abc", groups: GROUPS };
  const asked = [];
  const fetchImpl = async (u) => {
    u = String(u).replace(/\?.*$/, ""); asked.push(u.replace(/.*\/sanctions\//, ""));
    if (u.endsWith("/sanctions/meta.json")) return Response.json(meta);
    if (u.endsWith("/sanctions/words.json")) return Response.json(f.words);
    const m = /\/sanctions\/b\/(\d+)\.json$/.exec(u);
    if (m && f.groups[+m[1]]) return Response.json(f.groups[+m[1]]);
    return new Response("no", { status: 404 });
  };
  return { fetchImpl, asked, meta, files: f };
}
