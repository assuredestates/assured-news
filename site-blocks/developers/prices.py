#!/usr/bin/env python3
"""Sold prices of newly built homes by town, for the developer pages. Writes prices.json beside this file.

Source: site-data/sold/*.json (HM Land Registry Price Paid Data, refreshed monthly by tools/sold-prices/build.py).
Counts standard sales of new homes since the first date in those files. A figure needs at least MIN_SALES sales on at
least MIN_STREETS different streets, with no street holding more than MAX_SHARE of them, so that one development, or one block sold to an investor, never stands for a town.
Run: python3 site-blocks/developers/prices.py
"""
import collections, json, os, statistics, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "tools", "sold-prices"))
from build import CORE, OUT

MIN_SALES, MIN_STREETS, MAX_SHARE = 10, 3, 0.6
NAMES = {"stoke-on-trent": "Stoke-on-Trent", "newcastle-under-lyme": "Newcastle-under-Lyme", "burton-upon-trent": "Burton upon Trent"}


def figures(rows):
    if len(rows) < MIN_SALES or len({r[8] for r in rows}) < MIN_STREETS:
        return None
    if max(collections.Counter(r[8] for r in rows).values()) > MAX_SHARE * len(rows):
        return None
    low, mid, high = statistics.quantiles([r[1] for r in rows], n=4, method="inclusive")
    return [round(low), round(mid), round(high), len(rows)]


def main():
    towns, first, last = [], 99999999, 0
    for slug, districts in CORE.items():
        rows = []
        for d in districts:
            path = os.path.join(OUT, d + ".json")
            if not os.path.exists(path):  # some districts in CORE do not exist, such as B22
                continue
            with open(path) as f:
                rows += json.load(f)["s"]
        first, last = min(first, min(r[0] for r in rows)), max(last, max(r[0] for r in rows))
        new = [r for r in rows if r[5] == 1 and r[9] == "A" and r[3] in "DSTF"]
        kinds = {k: figures([r for r in new if r[3] == k]) for k in "DSTF"}
        if any(kinds.values()):
            towns.append({"slug": slug, "name": NAMES.get(slug, slug.replace("-", " ").title()), "n": len(new), **kinds})
    towns.sort(key=lambda t: t["name"])
    with open(os.path.join(HERE, "prices.json"), "w") as f:
        json.dump({"first": first, "last": last, "towns": towns}, f, indent=1)
        f.write("\n")
    print(len(towns), "towns,", sum(t["n"] for t in towns), "new homes,", first, "to", last)


main()
