# python3 -I harness/integ-diff.py : compares the integration screenshots (/home/user/pi/shots/integ-<name>-<w>-live[-full].png
# with -new[-full].png) pixel by pixel (a pixel differs when any colour channel differs by more than 24), writes
# integ-<name>-<w>[-full]-diff.png (differences in red over a faded copy of the new shot), lists the bands of rows that
# differ, and diffs the visible text of both runs (/home/user/pi/work/integration/text/). Output: diff.json + printout.
import json, os, re, difflib
from PIL import Image
import numpy as np

SHOTS = "/home/user/pi/shots"
OUT = "/home/user/pi/work/integration"
rows = []
names = sorted({re.match(r"integ-(.+)-(1440|390)-live(-full)?\.png$", f).group(1, 2) for f in os.listdir(SHOTS) if re.match(r"integ-(.+)-(1440|390)-live(-full)?\.png$", f)})
for name, w in names:
    rec = {"name": name, "width": int(w)}
    for suf in ["", "-full"]:
        a_p = f"{SHOTS}/integ-{name}-{w}-live{suf}.png"; b_p = f"{SHOTS}/integ-{name}-{w}-new{suf}.png"
        if not (os.path.exists(a_p) and os.path.exists(b_p)):
            continue
        a = np.asarray(Image.open(a_p).convert("RGB")).astype(np.int16)
        b = np.asarray(Image.open(b_p).convert("RGB")).astype(np.int16)
        h = max(a.shape[0], b.shape[0]); wd = max(a.shape[1], b.shape[1])
        A = np.zeros((h, wd, 3), np.int16); A[: a.shape[0], : a.shape[1]] = a
        Bn = np.zeros((h, wd, 3), np.int16); Bn[: b.shape[0], : b.shape[1]] = b
        d = (np.abs(A - Bn) > 24).any(axis=2)
        n = int(d.sum())
        bands = []
        ys = np.where(d.any(axis=1))[0]
        if len(ys):
            s = ys[0]; p = ys[0]
            for y in ys[1:]:
                if y - p > 24:
                    xs = np.where(d[s : p + 1].any(axis=0))[0]
                    bands.append([int(s), int(p), int(xs[0]), int(xs[-1])]); s = y
                p = y
            xs = np.where(d[s : p + 1].any(axis=0))[0]
            bands.append([int(s), int(p), int(xs[0]), int(xs[-1])])
        if n:
            base = Bn.astype(np.float32) * 0.35 + 255 * 0.65
            base[d] = [255, 0, 0]
            Image.fromarray(base.clip(0, 255).astype(np.uint8)).save(f"{SHOTS}/integ-{name}-{w}{suf}-diff.png")
        elif os.path.exists(f"{SHOTS}/integ-{name}-{w}{suf}-diff.png"):
            os.remove(f"{SHOTS}/integ-{name}-{w}{suf}-diff.png")
        rec["full" if suf else "viewport"] = {"sizeLive": [a.shape[1], a.shape[0]], "sizeNew": [b.shape[1], b.shape[0]], "pixels": n, "share": round(n / (h * wd), 5), "bands": bands[:12], "bandCount": len(bands)}
    ta = f"{OUT}/text/{name}-{w}-live.txt"; tb = f"{OUT}/text/{name}-{w}-new.txt"
    if os.path.exists(ta) and os.path.exists(tb):
        la = [x.strip() for x in open(ta, encoding="utf-8").read().split("\n") if x.strip()]
        lb = [x.strip() for x in open(tb, encoding="utf-8").read().split("\n") if x.strip()]
        rem, add = [], []
        for op in difflib.SequenceMatcher(None, la, lb, autojunk=False).get_opcodes():
            if op[0] in ("replace", "delete"): rem += la[op[1] : op[2]]
            if op[0] in ("replace", "insert"): add += lb[op[3] : op[4]]
        rec["text"] = {"linesLive": len(la), "linesNew": len(lb), "removed": len(rem), "added": len(add), "removedSample": [x[:160] for x in rem[:8]], "addedSample": [x[:160] for x in add[:8]]}
    rows.append(rec)
json.dump(rows, open(f"{OUT}/diff.json", "w"), indent=1)
for r in rows:
    v = r.get("viewport", {}); f = r.get("full", {}); t = r.get("text", {})
    print(f"{r['name']:<18}{r['width']:>5} | viewport {v.get('share', 0)*100:6.2f}% {v.get('bandCount')} bands | full {f.get('sizeLive')}->{f.get('sizeNew')} {f.get('share', 0)*100:6.2f}% {f.get('bandCount')} bands | text -{t.get('removed')} +{t.get('added')}")
