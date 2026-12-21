"""Builds site-data/area/connect.json: broadband and mobile coverage for each council area we cover, plus England.

Source: Ofcom Connected Nations data downloads (Open Government Licence). Ofcom refuses downloads from cloud servers
(GitHub Actions gets 403), so this is refreshed by hand when Ofcom publishes a new update (about three times a year):
  1. In a normal browser, open the newest "Data downloads" page under
     https://www.ofcom.org.uk/phones-and-broadband/coverage-and-speeds and save the "Fixed broadband coverage" zip
     and the "Mobile coverage" zip.
  2. python3 tools/topics/connect.py <fixed-broadband-coverage.zip> <mobile-coverage.zip> <page url> <published yyyy-mm-dd>

Fixed figures use the residential file (homes, not offices): % of homes that can get superfast (30 Mbit/s), 100 Mbit/s,
full fibre and gigabit-capable broadband, and % that cannot get decent broadband (10 Mbit/s) from fixed lines or fixed
wireless. Mobile figures use the premises columns: 4G indoors from all four networks / at least one, 5G outdoors
(high confidence) from at least one / all four, and voice calls indoors from all four networks.
England is the average of the English councils, weighted by premises.
"""
import csv
import io
import json
import os
import re
import sys
import zipfile
from datetime import date

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "site-data")
COUNCILS = ["Cannock Chase", "East Staffordshire", "Lichfield", "Newcastle-under-Lyme", "South Staffordshire", "Stafford",
            "Staffordshire Moorlands", "Tamworth", "Stoke-on-Trent", "Birmingham", "Coventry", "Dudley", "Sandwell", "Solihull",
            "Walsall", "Wolverhampton", "North Warwickshire", "Nuneaton and Bedworth", "Rugby", "Stratford-on-Avon", "Warwick",
            "Bromsgrove", "Malvern Hills", "Redditch", "Worcester", "Wychavon", "Wyre Forest", "Shropshire", "Telford and Wrekin"]
MOBILE = ["4G_prem_in_4", "4G_prem_in_0", "5G_high_confidence_prem_out_0", "5G_high_confidence_prem_out_4", "Voice_prem_in_4"]


def rows_of(zpath, pattern):
    z = zipfile.ZipFile(zpath)
    name = next(n for n in z.namelist() if re.search(pattern, n, re.I))
    return list(csv.reader(io.StringIO(z.read(name).decode("utf-8-sig"))))


def num(v):
    try:
        return float(v)
    except (TypeError, ValueError):
        return 0.0


def fixed_cols(head):
    def find(*words):
        for i, h in enumerate(head):
            if all(w.lower() in h.lower() for w in words):
                return i
        raise SystemExit("column not found: %s" % (words,))
    return [find("All Premises"), find("SFBB availability"), find("UFBB (100Mbit/s) availability"),
            find("Full Fibre availability"), find("Gigabit availability"), find("% of premises unable to receive decent")]


def row(f, m):
    return {"sf": round(f[1], 1), "u100": round(f[2], 1), "ff": round(f[3], 1), "gig": round(f[4], 1), "nod": round(f[5], 1),
            "g4all": round(m[0], 2), "g4any": round(100 - m[1], 2), "g5any": round(100 - m[2], 2), "g5all": round(m[3], 2), "vall": round(m[4], 2)}


def build(fixed_zip, mobile_zip, url, published):
    fx = rows_of(fixed_zip, r"fixed_laua_res_coverage.*\.csv$")
    fc = fixed_cols(fx[0])
    mo = rows_of(mobile_zip, r"mobile_coverage_laua.*\.csv$")
    mi = [mo[0].index(c) for c in MOBILE]
    pc = mo[0].index("prem_count")
    air = json.load(open(os.path.join(ROOT, "area", "air.json")))["la"]
    code_of = {v["n"]: k for k, v in air.items()}
    fixed = {r[0]: [num(r[i]) for i in fc] for r in fx[1:] if r}
    mobile = {r[0]: ([num(r[i]) for i in mi], num(r[pc])) for r in mo[1:] if r}
    la = {}
    for n in COUNCILS:
        code = code_of[n]
        if code not in fixed or code not in mobile:
            raise SystemExit("missing council in Ofcom files: %s %s" % (n, code))
        r = {"n": n, "p": int(fixed[code][0])}
        r.update(row(fixed[code], mobile[code][0]))
        la[code] = r
    fw, fp = [0.0] * 6, 0.0
    for code, f in fixed.items():
        if re.match(r"E0[6-9]", code):
            fp += f[0]
            for j in range(1, 6):
                fw[j] += f[0] * f[j]
    mw, mp = [0.0] * 5, 0.0
    for code, (m, p) in mobile.items():
        if re.match(r"E0[6-9]", code):
            mp += p
            for j in range(5):
                mw[j] += p * m[j]
    england = row([fp] + [x / fp for x in fw[1:]], [x / mp for x in mw])
    stamp = re.search(r"(\d{4})(\d{2})_", os.path.basename(zipfile.ZipFile(fixed_zip).namelist()[0]))
    return {"src": "Ofcom Connected Nations data downloads", "url": url, "date": "%s-%s" % stamp.groups() if stamp else "",
            "pub": published, "england": england, "la": la, "built": date.today().isoformat()}


if __name__ == "__main__":
    if len(sys.argv) != 5:
        raise SystemExit(__doc__)
    out = build(*sys.argv[1:])
    with open(os.path.join(ROOT, "area", "connect.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, separators=(",", ":"), ensure_ascii=False)
    print("connect.json:", len(out["la"]), "councils, data", out["date"])
