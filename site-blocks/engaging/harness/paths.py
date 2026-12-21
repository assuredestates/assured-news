# python3 -I harness/paths.py src/swaps.json <saved pages dir>
# Fills each rule's "paths" with the pages (as addresses) whose saved HTML holds its "before" text, plain or as it sits
# in a bundler page's JSON template. Saved pages: one file per address, "/" turned into "__", homepage as home.html.
import json, os, sys
rules_file, pages_dir = sys.argv[1], sys.argv[2]
def tpl(s): return json.dumps(s, ensure_ascii=False)[1:-1].replace("</", "<\\u002F")
rules = json.load(open(rules_file, encoding="utf-8"))
pages = {}
for f in os.listdir(pages_dir):
    if not f.endswith(".html"): continue
    name = f[:-5]
    path = "/" if name == "home" else "/" + name.replace("__", "/")
    pages[path] = open(os.path.join(pages_dir, f), encoding="utf-8", errors="ignore").read()
missing = 0
for r in rules:
    r["paths"] = sorted(p for p, h in pages.items() if r["before"] in h or tpl(r["before"]) in h)
    if not r["paths"]: missing += 1; print("NOT FOUND:", r["before"][:70])
json.dump(rules, open(rules_file, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(len(rules), "rules,", missing, "not found,", len({p for r in rules for p in r["paths"]}), "pages")
