// node test/google-shotdiff.mjs [shots dir]: compares /home/user/pi/shots/google-<page>-<width>-before*.png with the
// matching -after*.png (pixels that differ by more than 24 in any colour channel), prints the share of pixels that
// differ and the box around them, and writes google-<page>-<width>[-full]-diff.png (differences in red).
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("/usr/local/lib/node_modules_global/playwright");
import fs from "node:fs";
const dir = process.argv[2] || "/home/user/pi/shots";
const pairs = fs.readdirSync(dir).filter((f) => /^google-.*-before(-full|-map)?\.png$/.test(f)).sort();
const b = await chromium.launch();
const page = await b.newPage();
const rows = [];
for (const f of pairs) {
  const g = f.replace("-before", "-after");
  if (!fs.existsSync(dir + "/" + g)) continue;
  const A = "data:image/png;base64," + fs.readFileSync(dir + "/" + f).toString("base64");
  const Bn = "data:image/png;base64," + fs.readFileSync(dir + "/" + g).toString("base64");
  const r = await page.evaluate(async ([a, c]) => {
    const load = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = s; });
    const [x, y] = await Promise.all([load(a), load(c)]);
    const w = Math.max(x.width, y.width), h = Math.max(x.height, y.height);
    const cv = (i) => { const k = document.createElement("canvas"); k.width = w; k.height = h; const t = k.getContext("2d"); t.fillStyle = "#000"; t.fillRect(0, 0, w, h); t.drawImage(i, 0, 0); return t.getImageData(0, 0, w, h); };
    const dx = cv(x), dy = cv(y);
    const out = document.createElement("canvas"); out.width = w; out.height = h; const ot = out.getContext("2d"); ot.drawImage(y, 0, 0); ot.fillStyle = "rgba(255,255,255,.7)"; ot.fillRect(0, 0, w, h);
    const od = ot.getImageData(0, 0, w, h);
    let n = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (let i = 0; i < dx.data.length; i += 4) {
      if (Math.abs(dx.data[i] - dy.data[i]) > 24 || Math.abs(dx.data[i + 1] - dy.data[i + 1]) > 24 || Math.abs(dx.data[i + 2] - dy.data[i + 2]) > 24) {
        n++; const p = i / 4, px = p % w, py = (p - px) / w;
        if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py;
        od.data[i] = 255; od.data[i + 1] = 0; od.data[i + 2] = 0; od.data[i + 3] = 255;
      }
    }
    ot.putImageData(od, 0, 0);
    return { size: [x.width, x.height, y.width, y.height], n, share: n / (w * h), box: n ? [x0, y0, x1, y1] : null, png: n ? out.toDataURL("image/png") : null };
  }, [A, Bn]);
  const d = f.replace("-before", "-diff");
  if (r.png) fs.writeFileSync(dir + "/" + d, Buffer.from(r.png.split(",")[1], "base64")); else if (fs.existsSync(dir + "/" + d)) fs.unlinkSync(dir + "/" + d);
  const sameSize = r.size[0] === r.size[2] && r.size[1] === r.size[3];
  rows.push({ f, sameSize, size: r.size, n: r.n, share: r.share, box: r.box });
  console.log(f.replace("-before", "").padEnd(36), sameSize ? "same size " + r.size[0] + "x" + r.size[1] : "SIZE " + r.size.join("/"), "| differing pixels", r.n, "(" + (r.share * 100).toFixed(3) + "%)", r.box ? "in box x" + r.box[0] + "-" + r.box[2] + " y" + r.box[1] + "-" + r.box[3] : "");
}
await b.close();
fs.writeFileSync(process.env.PI_G_DIFF_OUT || "/home/user/pi/work/google/shotdiff.json", JSON.stringify(rows, null, 1));
