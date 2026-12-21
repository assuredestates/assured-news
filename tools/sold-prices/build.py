#!/usr/bin/env python3
"""Build the sold-price files the website's price guide and town pages read.

Source: HM Land Registry Price Paid Data, yearly files (updated monthly), Open Government Licence v3.0.
Contains HM Land Registry data (c) Crown copyright and database right. Royal Mail and Ordnance Survey allow the
address data to be displayed for providing residential property price information services.

Writes site-data/sold/<district>.json (every sale since 1 January two years ago, newest first) and
site-data/sold/towns.json (figures for the town pages). Run: python3 tools/sold-prices/build.py
"""
import csv, io, json, os, statistics, sys, urllib.error, urllib.request, datetime

BASE = "http://prod1.publicdata.landregistry.gov.uk.s3-website-eu-west-1.amazonaws.com/pp-%d.csv"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "site-data", "sold")
AREAS = ("B", "CV", "DY", "ST", "WS", "WV", "WR", "TF")
# SY1 to SY13 only: SY14 is Cheshire and SY15 to SY25 are in Wales. CW3 is Madeley and Betley.
EXTRA = ("DE13", "DE14", "DE15", "CW3") + tuple(f"SY{i}" for i in range(1, 14))
# Districts behind each town page's headline figures (the town itself), and every district its page lists.
CORE = {'birmingham': [f'B{i}' for i in list(range(1, 39)) + [42, 43, 44]], 'solihull': ['B90','B91','B92','B93','B94'],
 'coventry': ['CV1','CV2','CV3','CV4','CV5','CV6'], 'wolverhampton': ['WV1','WV2','WV3','WV4','WV6','WV9','WV10','WV11'],
 'walsall': ['WS1','WS2','WS3','WS4','WS5'], 'lichfield': ['WS13','WS14'], 'tamworth': ['B77','B78','B79'],
 'stafford': ['ST16','ST17','ST18'], 'cannock': ['WS11','WS12'], 'dudley': ['DY1','DY2','DY3'], 'west-bromwich': ['B70','B71'],
 'sutton-coldfield': ['B72','B73','B74','B75','B76'], 'nuneaton': ['CV10','CV11'], 'rugby': ['CV21','CV22','CV23'],
 'leamington-spa': ['CV31','CV32'], 'burton-upon-trent': ['DE13','DE14','DE15'], 'newcastle-under-lyme': ['ST5'],
 'stoke-on-trent': ['ST1','ST2','ST3','ST4','ST6'],
 'worcester': ['WR1','WR2','WR3','WR4','WR5'], 'kidderminster': ['DY10','DY11'], 'redditch': ['B97','B98'], 'bromsgrove': ['B60','B61'],
 'shrewsbury': ['SY1','SY2','SY3'], 'telford': ['TF1','TF2','TF3','TF4','TF5','TF7']}
LISTED = {"birmingham": ["B1", "B3", "B4", "B5", "B6", "B7", "B8", "B9", "B10", "B11", "B12", "B13", "B14", "B15", "B16", "B17", "B18", "B19", "B20", "B21", "B23", "B24", "B25", "B26", "B27", "B28", "B29", "B30", "B31", "B32", "B33", "B34", "B35", "B36", "B37", "B38", "B42", "B43", "B44", "B72", "B73", "B74", "B75", "B76"], "burton-upon-trent": ["DE13", "DE14", "DE15", "ST14"], "cannock": ["WS11", "WS12", "WS15"], "coventry": ["CV1", "CV2", "CV3", "CV4", "CV5", "CV6", "CV7", "CV8", "CV10", "CV11", "CV12"], "dudley": ["DY1", "DY2", "DY3", "DY5", "DY6", "DY8", "DY9", "B62", "B63", "WV14"], "leamington-spa": ["CV31", "CV32", "CV34", "CV8"], "lichfield": ["WS13", "WS14", "WS7", "B78", "DE13"], "newcastle-under-lyme": ["ST5", "ST7"], "nuneaton": ["CV10", "CV11", "CV12", "CV7"], "rugby": ["CV21", "CV22", "CV23"], "solihull": ["B90", "B91", "B92", "B93", "B94", "B36", "B37", "CV7"], "stafford": ["ST16", "ST17", "ST18", "ST15", "ST20", "ST21"], "staffordshire": ["ST16", "ST17", "ST18", "B77", "B78", "B79", "DE13", "DE14", "DE15", "ST15", "ST14", "ST5", "ST7", "ST13", "ST10", "WS13", "WS14", "WS11", "WS12", "WS15"], "stoke-on-trent": ["ST16", "ST17", "ST18", "ST1", "ST2", "ST3", "ST4", "ST6", "ST5", "ST7", "ST8", "ST9", "ST10", "ST11", "ST12", "ST13", "ST15"], "sutton-coldfield": ["B72", "B73", "B74", "B75", "B76"], "tamworth": ["B77", "B78", "B79"], "walsall": ["WS1", "WS2", "WS3", "WS4", "WS5", "WS8", "WS9", "WS10", "WV12", "WV13", "B74"], "warwickshire": ["CV21", "CV22", "CV23", "CV34", "CV31", "CV32", "CV8", "CV37", "CV10", "CV11", "CV12", "CV9", "B46"], "west-bromwich": ["B64", "B65", "B66", "B67", "B68", "B69", "B70", "B71", "B43", "DY4", "WS10"], "wolverhampton": ["WV1", "WV2", "WV3", "WV4", "WV9", "WV10", "WV11", "WV6", "WV14"], "worcestershire": ["WR1", "WR2", "WR3", "WR4", "WR5", "DY10", "DY11", "B97", "B98", "B60", "B61", "WR9", "WR10", "WR11", "WR12", "WR13", "WR14", "WR15", "WR6", "WR7", "WR8", "DY12", "DY13", "B96"], "shropshire": ["SY1", "SY2", "SY3", "TF1", "TF2", "TF3", "TF4", "TF5", "TF7", "SY4", "SY5", "SY6", "SY7", "SY8", "SY9", "SY10", "SY11", "SY12", "SY13", "TF6", "TF8", "TF9", "TF10", "TF11", "TF12", "TF13", "WV15", "WV16", "DY14"]}

def wanted(d):
    if d in EXTRA: return True
    if d.startswith("SY"): return False
    for a in AREAS:
        if d.startswith(a) and d[len(a):len(a) + 1].isdigit(): return True
    return False

def _open(year):
    # LR_DIR=<folder holding pp-<year>.csv> reads saved copies instead of downloading (same files, same result).
    local = os.environ.get("LR_DIR")
    if local:
        path = os.path.join(local, "pp-%d.csv" % year)
        if not os.path.exists(path): raise urllib.error.HTTPError(path, 404, "missing", None, None)
        return open(path, "rb")
    return urllib.request.urlopen(BASE % year, timeout=600)

def rows_for(year):
    with _open(year) as r:
        for row in csv.reader(io.TextIOWrapper(r, encoding="utf-8", newline="")):
            pc = row[3]
            if " " not in pc: continue
            d, s = pc.split(" ", 1)
            if wanted(d) and row[15] != "D": yield d, s, row

def main():
    this = datetime.date.today().year
    by = {}
    for y in (this - 2, this - 1, this):
        try:
            for d, s, r in rows_for(y):
                by.setdefault(d, []).append([int(r[2][:10].replace("-", "")), int(r[1]), s, r[4], r[6], 1 if r[5] == "Y" else 0, r[7], r[8], r[9], r[14], r[15]])
        except urllib.error.HTTPError as e:
            if y == this and e.code in (403, 404): continue  # no file yet early in January
            raise
    if sum(len(v) for v in by.values()) < 50000: sys.exit("Too few sales found; not overwriting the files.")
    # Yearly files hold the current state of each sale; drop the record-status column.
    os.makedirs(OUT, exist_ok=True)
    latest = 0
    data = {}
    for d, rows in by.items():
        rows.sort(key=lambda x: -x[0])
        rows = [x[:10] for x in rows]
        latest = max(latest, rows[0][0])
        data[d] = rows
    for d, rows in data.items():
        with open(os.path.join(OUT, d + ".json"), "w") as f:
            json.dump({"d": d, "u": latest, "s": rows}, f, separators=(",", ":"))
    ly, lm = divmod(latest // 100, 100)
    def back(m):
        y, mm = ly, lm - m
        while mm <= 0: mm += 12; y -= 1
        return (y * 100 + mm) * 100 + 99
    cur = back(12)
    med = lambda v: int(statistics.median(v)) if v else 0
    def stats(ds):
        a = [r for d in ds for r in data.get(d, []) if r[9] == "A" and r[3] in "DSTF" and r[0] > cur]
        return {"med": med([r[1] for r in a]), "n12": len(a), "types": {t: [med([r[1] for r in a if r[3] == t]), sum(1 for r in a if r[3] == t)] for t in "DSTF"}}, a
    towns = {}
    for slug in sorted(set(CORE) | set(LISTED)):
        core = CORE.get(slug) or LISTED[slug]
        o, a = stats(core)
        o["dists"] = []
        for d in LISTED.get(slug, core):
            so, _ = stats([d])
            if so["n12"] >= 5: o["dists"].append([d, d, so["med"], so["n12"]])
        recent, seen = [], set()
        for d in core:
            for r in data.get(d, []):
                if r[9] == "A" and r[3] in "DSTF" and r[0] > cur and r[1] >= 50000: recent.append((r[0], r[1], r[8].title(), d, d, r[3], r[4], r[5]))
        recent.sort(key=lambda x: -x[0])
        o["recent"] = []
        for x in recent:
            if x[2] and x[2] not in seen:
                seen.add(x[2]); o["recent"].append(list(x))
            if len(o["recent"]) == 6: break
        towns[slug] = o
    with open(os.path.join(OUT, "towns.json"), "w") as f:
        json.dump({"meta": {"latest": latest, "cur_from": cur}, "towns": towns}, f, separators=(",", ":"))
    print("districts", len(data), "sales", sum(len(v) for v in data.values()), "latest", latest)

if __name__ == "__main__":
    main()
