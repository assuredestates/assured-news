#!/usr/bin/env python3
"""Price-change figures per postcode district, for "Track my home" and the "good time to sell?" meter.

Reads site-data/sold-history/<district>.json (1995 to the end of the year before site-data/sold starts) and
site-data/sold/<district>.json (the last two years and this year, refreshed monthly) and writes
site-data/reports/hpi/<district>.json for every district that has a report (site-data/reports/index.json):

  {
    "d": "ST4", "latest": 20261030,
    "y": {"D": {"1995": [median, count], ...}, "S": {...}, "T": {...}, "F": {...}, "A": {...}},
         one entry per calendar year with sales; "A" = all types together
    "r": {"D": [median, count], ...},   the 12 months up to the latest sale, every sale (pairs with "y" for ratios)
    "now": {"D": [median, p25, p75, count], ..., "A": [...]},   the 12 months up to the latest sale, standard sales
    "prev": {"A": [median, count], ...},                         the 12 months before that
    "m": [12 counts],      standard sales completed in each calendar month (Jan..Dec), 24 months ending 3 months before the latest
    "q": [[count, median], ...]  last 8 complete quarters, oldest first (volume trend)
  }

No addresses, only medians and counts (HM Land Registry Price Paid Data, Open Government Licence).
Runs after reports.py in the monthly sold-prices workflow.
"""
import json, os, statistics

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "site-data")
TYPES = ("D", "S", "T", "F")


def load(p):
    try:
        with open(p) as f:
            return json.load(f)
    except FileNotFoundError:
        return None


def pct(vals, q):
    vals = sorted(vals)
    if not vals:
        return 0
    i = (len(vals) - 1) * q
    lo, hi = int(i), min(int(i) + 1, len(vals) - 1)
    return vals[lo] + (vals[hi] - vals[lo]) * (i - lo)


def r500(x):
    return int(round(x / 500.0) * 500)


def months_back(ym, n):
    y, m = divmod(ym, 100)
    t = y * 12 + (m - 1) - n
    return (t // 12) * 100 + t % 12 + 1


def quarters_months(std, lym):
    # completions by calendar month: 24 months ending three months before the latest sale (HM Land Registry takes
    # months to register sales, so the newest months always look thin); every month counts exactly twice
    hi_m, lo_m = months_back(lym, 3), months_back(lym, 26)
    m = [0] * 12
    for ym, p, t in std:
        if lo_m <= ym <= hi_m:
            m[ym % 100 - 1] += 1
    ly, lm = divmod(lym, 100)
    qi = ly * 4 + (lm - 1) // 3
    q = []
    for k in range(8, 0, -1):
        y, qq = divmod(qi - k, 4)
        v = [p for ym, p, t in std if ym // 100 == y and (ym % 100 - 1) // 3 == qq]
        q.append([len(v), r500(statistics.median(v)) if v else 0])
    return m, q


def build(d):
    hist = load(os.path.join(ROOT, "sold-history", d + ".json"))
    recent = load(os.path.join(ROOT, "sold", d + ".json"))
    if not recent:
        return None
    # (yyyymm, price, type, standard) ; standard = HM Land Registry category A. The history file does not keep the
    # category, so the year-by-year figures (used only as a ratio, then-to-now) count every sale in both halves,
    # and the figures shown on pages ("now", "prev", "m", "q") count standard sales of houses and flats only, the
    # same rule as the report pages (reports.py).
    sales = []
    if hist:
        for streets in hist.get("p", {}).values():
            for lst in streets.values():
                for x in lst:
                    sales.append((int(x[0]), int(x[1]), (x[2] or "O")[0], True, False))
    for r in recent.get("s", []):
        sales.append((int(r[0]) // 100, int(r[1]), r[3] or "O", r[9] == "A", True))
    latest = int(recent.get("u") or max(s[0] for s in sales) * 100 + 28)
    lym = latest // 100

    by = {t: {} for t in TYPES + ("A",)}
    for ym, price, t, _, _r in sales:
        y = str(ym // 100)
        by["A"].setdefault(y, []).append(price)
        if t in TYPES:
            by[t].setdefault(y, []).append(price)
    yout = {t: {y: [r500(statistics.median(v)), len(v)] for y, v in sorted(by[t].items())} for t in by}

    lo12, lo24 = months_back(lym, 11), months_back(lym, 23)
    now, prev, ratio_now = {}, {}, {}
    std = [(ym, p, t) for ym, p, t, a, rec in sales if a and rec and t in TYPES]   # the monthly file only: it keeps the category
    for t in TYPES + ("A",):
        every = [p for ym, p, tt, _, _r in sales if lo12 <= ym <= lym and (t == "A" or tt == t)]
        if every:
            ratio_now[t] = [r500(statistics.median(every)), len(every)]
        cur = [p for ym, p, tt in std if lo12 <= ym <= lym and (t == "A" or tt == t)]
        old = [p for ym, p, tt in std if lo24 <= ym < lo12 and (t == "A" or tt == t)]
        if cur:
            now[t] = [r500(statistics.median(cur)), r500(pct(cur, .25)), r500(pct(cur, .75)), len(cur)]
        if old:
            prev[t] = [r500(statistics.median(old)), len(old)]

    m, q = quarters_months(std, lym)

    return {"d": d, "latest": latest, "y": yout, "r": ratio_now, "now": now, "prev": prev, "m": m, "q": q}


def town_file(slug, ds):
    """Months and quarters for a town report: its core postcode districts together (standard sales)."""
    std, latest = [], 0
    for d in ds:
        recent = load(os.path.join(ROOT, "sold", d + ".json"))
        if not recent:
            continue
        latest = max(latest, int(recent.get("u") or 0))
        std += [(int(r[0]) // 100, int(r[1]), r[3]) for r in recent.get("s", []) if r[9] == "A" and r[3] in TYPES]
    if not std or not latest:
        return None
    m, q = quarters_months(std, latest // 100)
    return {"town": slug, "latest": latest, "m": m, "q": q}


def main():
    idx = load(os.path.join(ROOT, "reports", "index.json")) or {}
    out_dir = os.path.join(ROOT, "reports", "hpi")
    os.makedirs(out_dir, exist_ok=True)
    n = 0
    for dist in idx.get("districts", []):
        v = build(dist["d"])
        if not v:
            continue
        with open(os.path.join(out_dir, dist["d"] + ".json"), "w") as f:
            json.dump(v, f, separators=(",", ":"))
        n += 1
    os.makedirs(os.path.join(out_dir, "town"), exist_ok=True)
    t = 0
    for town in idx.get("towns", []):
        tj = load(os.path.join(ROOT, "reports", "town", town["slug"] + ".json")) or {}
        ds = [x["d"] for x in tj.get("dists", []) if x.get("core")]
        v = town_file(town["slug"], ds)
        if not v:
            continue
        with open(os.path.join(out_dir, "town", town["slug"] + ".json"), "w") as f:
            json.dump(v, f, separators=(",", ":"))
        t += 1
    print("hpi files:", n, "towns:", t)


if __name__ == "__main__":
    main()
