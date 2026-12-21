"""Builds site-data/topics/ctax.json, the council tax figures behind /local-data/council-tax.

Source: Ministry of Housing, Communities and Local Government, "Council Tax levels set by local authorities in
England", Tables 1 to 9 (Open Government Licence). Table 9 gives the average area council tax for each band, A to H,
for every billing authority (council, county, police, fire and average parish precepts together). Table 7 gives the
England average Band D. The previous year's Table 9 gives each council's change.

The newest year is found through the GOV.UK content API, so nothing needs changing when a new year is published
(late March). Run monthly by .github/workflows/ctax.yml; it only commits when the figures change.
Needs: pip install pandas odfpy
"""
import io
import json
import os
import re
import sys
import urllib.request
from datetime import date

import pandas as pd

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "site-data", "topics", "ctax.json")
UA = {"User-Agent": "assured-estates-data-bot (+https://assuredestates.co.uk)"}
PAGE = "https://www.gov.uk/government/statistics/council-tax-levels-set-by-local-authorities-in-england-%d-to-%d"

# The council areas we cover (same list as AIR_COUNCILS in data-worker/src/topics.js).
COUNCILS = [
    "Cannock Chase", "East Staffordshire", "Lichfield", "Newcastle-under-Lyme", "South Staffordshire", "Stafford",
    "Staffordshire Moorlands", "Tamworth", "Stoke-on-Trent",
    "Birmingham", "Coventry", "Dudley", "Sandwell", "Solihull", "Walsall", "Wolverhampton",
    "North Warwickshire", "Nuneaton and Bedworth", "Rugby", "Stratford-on-Avon", "Warwick",
    "Bromsgrove", "Malvern Hills", "Redditch", "Worcester", "Wychavon", "Wyre Forest",
    "Shropshire", "Telford and Wrekin",
]
BANDS = list("ABCDEFGH")


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
        return r.read()


def tables_file(y):
    """The Tables 1 to 9 spreadsheet URL for the year starting April y, or None if not published."""
    slug = (PAGE % (y, y + 1)).replace("https://www.gov.uk", "https://www.gov.uk/api/content")
    try:
        j = json.loads(get(slug))
    except Exception:
        return None
    for a in j.get("details", {}).get("attachments", []):
        if re.search(r"Tables 1 to 9", a.get("title", ""), re.I) and a.get("url", "").endswith(".ods"):
            return a["url"]
    return None


def key(name):
    return re.sub(r"[^a-z]", "", str(name).lower().replace("&", "and"))


def table(url, sheet):
    df = pd.read_excel(io.BytesIO(get(url)), sheet_name=sheet, header=None, engine="odf")
    hdr = next(i for i in range(min(12, len(df))) if any(str(v).strip() in ("Authority", "Year") for v in df.iloc[i]))
    cols = [re.sub(r"\s+", " ", str(v)).strip() for v in df.iloc[hdr]]
    return cols, df.iloc[hdr + 1:]


def num(v):
    try:
        f = float(str(v).replace(",", "").replace("£", ""))
        return round(f, 2) if f == f else None
    except ValueError:
        return None


def bands(url):
    cols, rows = table(url, "Table_9")
    ia = cols.index("Authority")
    ib = [cols.index("Band " + b) for b in BANDS]
    out = {}
    for _, r in rows.iterrows():
        v = r.tolist()
        vals = [num(v[i]) for i in ib]
        if all(x is not None for x in vals):
            out[key(v[ia])] = vals
    return out


def england(url, y):
    cols, rows = table(url, "Table_7")
    ie = next(i for i, c in enumerate(cols) if c.startswith("England") and "£" in c)
    found = {}
    for _, r in rows.iterrows():
        v = r.tolist()
        m = re.match(r"\s*(\d{4}) to (\d{4})", str(v[0]))
        if m and num(v[ie]) is not None:
            found[int(m.group(1))] = num(v[ie])
    return found.get(y), found.get(y - 1)


def main():
    this = date.today().year
    y, url = next(((y, u) for y in (this + 1, this, this - 1) for u in [tables_file(y)] if u), (None, None))
    if not url:
        sys.exit("Could not find the council tax tables on GOV.UK")
    now = bands(url)
    prev_url = tables_file(y - 1)
    prev = bands(prev_url) if prev_url else {}
    eng, eng_prev = england(url, y)
    la, missing = {}, []
    for n in COUNCILS:
        b = now.get(key(n))
        if not b:
            missing.append(n)
            continue
        p = prev.get(key(n))
        la[n] = {"b": b, "prev": p[3] if p else None}
    if missing:
        sys.exit("Not found in Table 9: " + ", ".join(missing))
    data = {"year": "%d to %d" % (y, y + 1), "src": PAGE % (y, y + 1), "england": {"d": eng, "prev": eng_prev}, "la": la}
    old = None
    if os.path.exists(OUT):
        with open(OUT, encoding="utf-8") as f:
            old = json.load(f)
    if old and {k: v for k, v in old.items() if k != "built"} == data:
        print("No change")
        return
    data["built"] = date.today().isoformat()
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, separators=(",", ":"), ensure_ascii=False)
    print("Wrote", OUT, data["year"], len(la), "councils; England Band D", eng)
    if "--print" in sys.argv:
        print("CTAXJSON " + json.dumps(data, separators=(",", ":"), ensure_ascii=False))


if __name__ == "__main__":
    main()
