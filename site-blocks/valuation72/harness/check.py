# Usage: python3 -I harness/check.py <rules.json> <raw pages dir> [out dir]
# Applies the rules to saved copies of live pages (bytes), reports matches per rule and every
# "working day" left afterwards, so the kept ones (replies, calls, viewing feedback) can be read.
import json, os, re, sys, collections
rules = json.load(open(sys.argv[1]))
src = sys.argv[2]; out = sys.argv[3] if len(sys.argv) > 3 else None
pairs = [(r["before"].encode(), r["after"].encode()) for r in rules]
def apply(b):
    edits = []
    for k, (f, t) in enumerate(pairs):
        i = b.find(f)
        while i != -1:
            edits.append((i, len(f), t, k)); i = b.find(f, i + len(f))
    edits.sort(key=lambda e: (e[0], -e[1]))
    kept, end = [], -1
    for e in edits:
        if e[0] >= end: kept.append(e); end = e[0] + e[1]
    o, at = bytearray(), 0
    for e in kept:
        o += b[at:e[0]] + e[2]; at = e[0] + e[1]
    o += b[at:]
    return bytes(o), kept, len(edits) - len(kept)
hits = collections.Counter(); pages_hit = collections.Counter(); skipped = 0; changed = 0
left = collections.defaultdict(set)
for fn in sorted(os.listdir(src)):
    b = open(os.path.join(src, fn), "rb").read()
    o, kept, sk = apply(b); skipped += sk
    if kept: changed += 1
    for e in kept: hits[e[3]] += 1
    for k in set(e[3] for e in kept): pages_hit[k] += 1
    t = o.decode("utf-8", "replace")
    for m in re.finditer(r"(?i)(one|1) working day|>1 day<|1 day<", t):
        s = re.sub(r"<[^>]*>", " ", t[max(0, m.start()-90): m.end()+50]); s = re.sub(r"\s+", " ", s.replace("\\n", " "))
        left[s.strip()].add(fn)
    if out:
        os.makedirs(out, exist_ok=True); open(os.path.join(out, fn), "wb").write(o)
print(f"pages changed: {changed}; overlapping matches skipped: {skipped}")
for k, r in enumerate(rules):
    print(f"rule {k:2d}: {hits[k]:4d} swaps on {pages_hit[k]:3d} pages | {r['before'][:70]}")
print("\nLEFT AFTER THE SWAPS (should all be replies, calls, viewing feedback, complaints):")
for s, fs in sorted(left.items(), key=lambda x: -len(x[1])):
    print(f"[{len(fs)}] {s[-150:]}  <<  {sorted(fs)[0]}")
