#!/usr/bin/env python3
"""Census 2021 town profiles for the town pages and /local-data/census, served by the assured-data Worker.

  site-data/area/census.json
    "towns": per town slug, the built-up area (BUA) it matches and its Census 2021 figures: people, median age,
             share of children (under 15) and people 65 and over, homes by type, homes by tenure, share of adults
             with a degree-level qualification, share of people aged 16 and over in work.
             Source: ONS "Towns and cities, characteristics of built-up areas, England and Wales: Census 2021".
    "eng":   the same shares for all towns and cities in England (the BUA size-class tables added together), and
             England's median age.
    "work":  how people travel to work, per council, plus England ("E92000001"): Census 2021 TS061 from Nomis.
             The BUA tables have no travel-to-work figures, so this is by council.
  All Office for National Statistics, Open Government Licence. Census figures change once a decade, so this runs
  when the script changes (see .github/workflows/census.yml) and once a year in case ONS corrects a table.

Needs: openpyxl.  Usage: python3 tools/topics/census.py [--inspect]
"""
import csv
import io
import json
import os
import re
import sys
import urllib.request
from collections import defaultdict
from datetime import date

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "site-data")
UA = {"User-Agent": "Mozilla/5.0 (compatible; AssuredEstatesData/1.0; +https://assuredestates.co.uk)"}
BUA_XLSX = ("https://www.ons.gov.uk/file?uri=/peoplepopulationandcommunity/housing/datasets/"
            "townsandcitiescharacteristicsofbuiltupareasenglandandwalescensus2021/2021/"
            "townsandcitiescharacteristicsofbuiltupareasenglandandwalescensus2021.xlsx")
NOMIS_TS061 = ("https://www.nomisweb.co.uk/api/v01/dataset/NM_2078_1.data.csv?date=latest&geography={geo}"
               "&measures=20100")
ENGLAND_MEDIAN_AGE = 40  # Census 2021, England (ONS, "Age and sex, England and Wales: Census 2021")
INSPECT = "--inspect" in sys.argv

# Our town names where the ONS built-up area has another name.
ALIAS = {"Leamington Spa": "Royal Leamington Spa", "Dudley": "Dudley (Dudley)", "Sutton Coldfield": "Royal Sutton Coldfield"}


def get(url, timeout=300):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def load(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as f:
        return json.load(f)


def towns():
    idx = load("reports/index.json")
    return sorted(({"slug": t["slug"], "name": t["name"]} for t in idx["towns"] if not t.get("county")), key=lambda t: t["name"])


def num(x):
    try:
        return float(str(x).replace(",", ""))
    except (TypeError, ValueError):
        return 0.0  # "[c]": too few people to publish


def sheet_rows(wb, name):
    """Rows of one table as dicts keyed by its header row (the row that starts with "Country code")."""
    ws = wb[name]
    head, out = None, []
    for row in ws.iter_rows(values_only=True):
        cells = [("" if c is None else c) for c in row]
        if head is None:
            if str(cells[0]).strip().lower() == "country code":
                head = [re.sub(r"\s+", " ", str(c)).strip() for c in cells]
            continue
        if not str(cells[0]).strip():
            continue
        out.append(dict(zip(head, cells)))
    if INSPECT:
        print("SHEET", name, "rows", len(out), "head", head)
    return out


def cat_col(head):
    # The category column sits after "BUA size classification" and before "Counts".
    keys = list(head)
    i = keys.index("BUA size classification") if "BUA size classification" in keys else -1
    for k in keys[i + 1:]:
        if k not in ("Counts", "Sex") and not k.lower().startswith("percentage"):
            return k
    return None


def tally(rows, by):
    """{group: {category: count}} for a long table (one row per area and category)."""
    if not rows:
        return {}
    cc = cat_col(rows[0].keys())
    out = defaultdict(lambda: defaultdict(float))
    for r in rows:
        out[str(r.get(by, "")).strip()][str(r.get(cc, "")).strip()] += num(r.get("Counts"))
    return out


def shares(c, picks):
    tot = sum(c.values())
    if tot <= 0:
        return None
    res = {}
    for key, test in picks.items():
        res[key] = round(100 * sum(v for k, v in c.items() if test(k)) / tot, 1)
    return res


AGE_LOW = lambda k: (lambda m: m is not None and int(m.group(1)) < 15)(re.search(r"(\d+)", k)) or "4 years and under" in k
AGE_HIGH = lambda k: (lambda m: m is not None and int(m.group(1)) >= 65)(re.search(r"(\d+)", k)) and "4 years and under" not in k
HOMES = {"det": lambda k: "Detached" in k, "semi": lambda k: "Semi-detached" in k, "ter": lambda k: "Terraced" in k,
         "flat": lambda k: k.lower().startswith("flat") or "apartment" in k.lower()}
TENURE = {"out": lambda k: "outright" in k, "mort": lambda k: "mortgage" in k, "soc": lambda k: "social" in k.lower(),
          "priv": lambda k: "private" in k.lower()}
QUAL = {"deg": lambda k: k.startswith("Level 4"), "noq": lambda k: k.startswith("No qualifications")}
WORK = {"emp": lambda k: k.strip().lower() == "employed"}


def profile(age, homes, ten, qual, emp):
    p = {}
    a = shares(age, {"u15": AGE_LOW, "o65": AGE_HIGH}) if age else None
    if a: p["age"] = a
    h = shares(homes, HOMES) if homes else None
    if h: p["homes"] = h
    t = shares(ten, TENURE) if ten else None
    if t: p["ten"] = t
    q = shares(qual, QUAL) if qual else None
    if q: p.update(q)
    e = shares(emp, WORK) if emp else None
    if e: p.update(e)
    return p


def bua_part(ts):
    import openpyxl
    raw = get(BUA_XLSX, timeout=600)
    wb = openpyxl.load_workbook(io.BytesIO(raw), read_only=True, data_only=True)
    pop = sheet_rows(wb, "1c")
    med = sheet_rows(wb, "2c")
    # Pick the BUA for each town: same name in the West Midlands region, largest first.
    by_name = defaultdict(list)
    for r in pop:
        by_name[str(r["BUA name"]).strip().lower()].append(r)
    chosen = {}
    for t in ts:
        want = ALIAS.get(t["name"], t["name"]).lower()
        cand = [r for r in by_name.get(want, []) if str(r.get("Region", "")).strip() == "West Midlands"]
        if not cand:
            near = sorted({str(r["BUA name"]) for r in pop if want.split("-")[0].split(" ")[0] in str(r["BUA name"]).lower()
                           and str(r.get("Region", "")).strip() == "West Midlands"})[:8]
            print("NO BUA for", t["name"], "near:", near)
            continue
        best = max(cand, key=lambda r: num(r["Counts"]))
        chosen[str(best["BUA code"]).strip()] = (t, int(num(best["Counts"])), str(best["BUA name"]).strip())
    medians = {str(r["BUA code"]).strip(): int(num(r["Median age"])) for r in med}
    tabs = {}
    for key, sheet in (("age", "3c"), ("homes", "5c"), ("ten", "6c"), ("qual", "7c"), ("emp", "8c")):
        tabs[key] = tally(sheet_rows(wb, sheet), "BUA code")
    eng = {}
    for key, sheet in (("age", "3a"), ("homes", "5a"), ("ten", "6a"), ("qual", "7a"), ("emp", "8a")):
        rows = sheet_rows(wb, sheet)
        tot = defaultdict(float)
        if rows:
            cc = [k for k in rows[0].keys() if k not in ("Country code", "Country", "BUA size classification", "Counts", "Sex")
                  and not k.lower().startswith("percentage")]
            for r in rows:
                if str(r.get("Country code", "")).startswith("E92"):
                    tot[str(r.get(cc[0], "")).strip()] += num(r.get("Counts"))
        eng[key] = tot
    if INSPECT:
        for key in eng:
            print("ENG", key, dict(list(eng[key].items())[:14]))
    out = {}
    for code, (t, people, bua) in chosen.items():
        p = profile(*(tabs[k].get(code) for k in ("age", "homes", "ten", "qual", "emp")))
        # "Dudley (Dudley)": ONS adds the council in brackets where a name is used twice.
        p.update({"name": t["name"], "bua": re.sub(r"\s*\([^)]*\)$", "", bua), "code": code, "pop": people, "med": medians.get(code)})
        out[t["slug"]] = p
    e = profile(*(eng[k] for k in ("age", "homes", "ten", "qual", "emp")))
    e["med"] = ENGLAND_MEDIAN_AGE
    return out, e


METHODS = [("home", r"from home"), ("car", r"^driving"), ("pass", r"^passenger"), ("bus", r"^bus"), ("train", r"^train"),
           ("tram", r"underground|metro|tram"), ("walk", r"on foot"), ("cycle", r"bicycle")]


def work_part(codes):
    geos = ",".join(["2092957699"] + sorted(codes))
    try:
        raw = get(NOMIS_TS061.format(geo=geos), timeout=180).decode("utf-8-sig", errors="replace")
    except Exception as e:
        print("NOMIS by code failed:", str(e)[:120], "- trying all councils")
        raw = get(NOMIS_TS061.format(geo="2092957699,TYPE424"), timeout=300).decode("utf-8-sig", errors="replace")
    rd = csv.DictReader(io.StringIO(raw))
    cols = rd.fieldnames or []
    if INSPECT:
        print("NOMIS columns:", cols)
    cat = next((c for c in cols if c.startswith("C2021") and c.endswith("_NAME")), None)
    if not cat:
        print("NOMIS: no category column"); return {}
    agg = defaultdict(dict)
    names = {}
    for r in rd:
        code = r.get("GEOGRAPHY_CODE", "").strip()
        names[code] = r.get("GEOGRAPHY_NAME", "").strip()
        agg[code][r[cat].strip()] = num(r.get("OBS_VALUE"))
    out = {}
    for code, c in agg.items():
        if code != "E92000001" and code not in codes:
            continue
        total = next((v for k, v in c.items() if k.lower().startswith("total")), 0)
        if total <= 0:
            continue
        row = {"n": names.get(code, "")}
        for key, pat in METHODS:
            row[key] = round(100 * sum(v for k, v in c.items() if re.search(pat, k, re.I)) / total, 1)
        out[code] = row
    if INSPECT:
        print("NOMIS sample:", out.get("E92000001"), list(out.items())[:1])
    return out


def main():
    ts = towns()
    by_town, eng = bua_part(ts)
    print("census towns:", len(by_town), "of", len(ts))
    codes = set(load("area/connect.json")["la"].keys())
    work = work_part(codes)
    print("travel to work councils:", len(work))
    if len(by_town) < len(ts) * 0.8 or len(work) < len(codes) * 0.8 or "E92000001" not in work:
        sys.exit("too much missing; not writing census.json")
    res = {"built": date.today().isoformat(), "src": "ons-census-2021", "towns": by_town, "eng": eng, "work": work}
    path = os.path.join(ROOT, "area", "census.json")
    with open(path, "w", encoding="utf-8") as f:
        json.dump(res, f, ensure_ascii=False, separators=(",", ":"), sort_keys=True)
        f.write("\n")
    print("wrote area/census.json", os.path.getsize(path), "bytes")
    if INSPECT:
        print(json.dumps(by_town.get("lichfield")), json.dumps(eng))


if __name__ == "__main__":
    main()
