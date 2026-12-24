#!/usr/bin/env python3
"""Build the sale history files that the data service reads for "what this home sold for".

Source: HM Land Registry Price Paid Data, yearly files, Open Government Licence v3.0.
Contains HM Land Registry data (c) Crown copyright and database right. Royal Mail and Ordnance Survey allow the
address data to be displayed for providing residential property price information services.

Writes site-data/sold-history/<district>.json with every sale from 1995 up to the end of the year before the one
site-data/sold/ starts with (build.py keeps the last two years and this year there), so the two never overlap:
  {"d": "WS13", "y": [1995, 2023], "p": {"6EU": {"TRENT VALLEY ROAD": [[202309, 227800, "TFN", "92", ""], ...]}}}
Each sale is [year and month, price, code, house number or name, flat], newest first. The code is the type letter
(D detached, S semi, T terraced, F flat, O other), the tenure letter (F freehold, L leasehold) and N for a new build.

  python3 tools/sold-prices/history.py              add any year that is missing (the monthly job runs this)
  python3 tools/sold-prices/history.py --rebuild    every year from 1995 again (about 5 GB to download)
  --jobs N reads N yearly files at once. LR_DIR=<folder> reads saved pp-<year>.csv files instead of downloading.
"""
import argparse, concurrent.futures, datetime, json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from build import rows_for  # same files, same district filter as the price guide

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "site-data", "sold-history")
FIRST = 1995

def year_rows(year):
    out = {}
    for d, s, r in rows_for(year):
        code = (r[4] or "O")[:1] + (r[6] or "U")[:1] + ("N" if r[5] == "Y" else "")
        out.setdefault(d, []).append((s, r[9].strip(), [int(r[2][:7].replace("-", "")), int(r[1]), code, r[7].strip(), r[8].strip()]))
    return year, out

def load():
    files, years = {}, set()
    if os.path.isdir(OUT):
        for n in os.listdir(OUT):
            if not n.endswith(".json") or n == "index.json": continue
            with open(os.path.join(OUT, n)) as f: files[n[:-5]] = json.load(f)
        idx = os.path.join(OUT, "index.json")
        if os.path.exists(idx):
            with open(idx) as f: years = set(json.load(f).get("years", []))
    return files, years

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--rebuild", action="store_true")
    ap.add_argument("--jobs", type=int, default=1)
    a = ap.parse_args()
    last = datetime.date.today().year - 3  # build.py covers this year and the two before it
    files, have = ({}, set()) if a.rebuild else load()
    todo = [y for y in range(FIRST, last + 1) if y not in have]
    if not todo:
        print("Nothing to add: years", FIRST, "to", last, "are all there."); return
    print("Adding years:", todo[0], "to", todo[-1], len(todo), "files")
    got = {}
    with concurrent.futures.ProcessPoolExecutor(max_workers=max(1, a.jobs)) as ex:
        for year, rows in ex.map(year_rows, todo):
            n = sum(len(v) for v in rows.values())
            if n < 20000: sys.exit("Only %d sales found for %d; not writing anything." % (n, year))
            print(year, n, "sales", flush=True)
            got[year] = rows
    for year in sorted(got):
        for d, rows in got[year].items():
            f = files.setdefault(d, {"d": d, "y": [year, year], "p": {}})
            for s, street, sale in rows:
                f["p"].setdefault(s, {}).setdefault(street, []).append(sale)
    years = sorted(have | set(got))
    os.makedirs(OUT, exist_ok=True)
    for d, f in files.items():
        for streets in f["p"].values():
            for sales in streets.values(): sales.sort(key=lambda x: -x[0])
        f["y"] = [years[0], years[-1]]
        with open(os.path.join(OUT, d + ".json"), "w") as fh:
            json.dump(f, fh, separators=(",", ":"), sort_keys=True)
    with open(os.path.join(OUT, "index.json"), "w") as fh:
        json.dump({"years": years, "districts": len(files), "built": datetime.date.today().isoformat()}, fh)
    print("Wrote", len(files), "districts, years", years[0], "to", years[-1])

if __name__ == "__main__":
    main()
