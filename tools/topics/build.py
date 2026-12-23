"""Builds the data files behind the topic pages (/local-data/...) served by the assured-data Worker.

  site-data/topics/schools.json   state secondary and special schools per town, with counts, from our monthly
                                  schools files (area-data workflow); primary/<town>.json holds the primary schools
  site-data/topics/towns.json     nearest stations and recorded crime per town, read from the live data service,
                                  which already works them out (NaPTAN stations, police.uk street crime)

Run monthly by .github/workflows/topics.yml after the area data and the police figures are refreshed.
Usage: python3 tools/topics/build.py [schools] [towns]   (both when no part is named)
"""
import json
import os
import sys
import time
import urllib.parse
import urllib.request
from datetime import date

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "site-data")
SITE = "https://assuredestates.co.uk"
OUT = os.path.join(ROOT, "topics")


def load(rel):
    with open(os.path.join(ROOT, rel), encoding="utf-8") as f:
        return json.load(f)


def towns():
    idx = load("reports/index.json")
    out = []
    for t in idx["towns"]:
        if t.get("county"):
            continue
        tj = load("reports/town/%s.json" % t["slug"])
        out.append({"slug": t["slug"], "name": t["name"], "dists": [d["d"] for d in tj.get("dists", []) if d.get("d") and d.get("core", True)]})
    return sorted(out, key=lambda x: x["name"])


def keep(s):
    # Only what the page shows: name, URN, phase, type, ages, pupils, gender, religion, Ofsted. The Ofsted report
    # link is always .../provider/ELS/<URN>, so it is left out and rebuilt on the page.
    k = {"n": s["n"], "u": s["u"], "t": s.get("t"), "a": s.get("a"), "pu": s.get("pu")}
    for f in ("g", "rel"):
        if s.get(f):
            k[f] = s[f]
    o = {x: y for x, y in (s.get("o") or {}).items() if x != "l"}
    if o:
        k["o"] = o
    if s.get("p") and s.get("t") != "Special":
        k["p"] = s["p"]
    return k


def build_schools(ts):
    """schools.json: per town, counts plus the secondary and special schools (the page shows these in full).
    primary/<town>.json: the primary schools, loaded only when a visitor asks for them."""
    built = date.today().isoformat()
    res = {"built": built, "towns": []}
    all_sec, all_pri = set(), set()  # page totals count each school once, even where two towns share it
    for t in ts:
        seen, rows = set(), []
        for d in t["dists"]:
            p = os.path.join(ROOT, "area", "schools", d + ".json")
            if not os.path.exists(p):
                continue
            with open(p, encoding="utf-8") as f:
                for s in json.load(f).get("schools", []):
                    # Independent schools are inspected by others (ISI), so they are left out, as on the area pages.
                    if s["u"] in seen or s.get("t") == "Independent":
                        continue
                    seen.add(s["u"])
                    rows.append(s)
        rows.sort(key=lambda s: s["n"].lower())
        sec = [keep(s) for s in rows if s.get("t") != "Special" and s.get("p") in ("S", "A", "16")]
        spc = [keep(s) for s in rows if s.get("t") == "Special"]
        pri = [keep(s) for s in rows if s.get("t") != "Special" and s.get("p") == "P"]
        nur = sum(1 for s in rows if s.get("t") != "Special" and s.get("p") == "N")
        res["towns"].append({"slug": t["slug"], "name": t["name"], "sec": sec, "special": spc,
                             "count": {"primary": len(pri), "secondary": len(sec), "special": len(spc), "nursery": nur}})
        write("primary/%s.json" % t["slug"], {"built": built, "name": t["name"], "schools": pri}, quiet=True)
        all_sec.update(s["u"] for s in sec)
        all_pri.update(s["u"] for s in pri)
    res["total"] = {"secondary": len(all_sec), "primary": len(all_pri)}
    return res


def get(path):
    url = SITE + path
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, headers={"user-agent": "assured-topics-build", "accept": "application/json"})
            with urllib.request.urlopen(req, timeout=40) as r:
                return json.load(r)
        except Exception as e:  # the police service is busy at times; try again a little later
            print("  retry", path, e, file=sys.stderr)
            time.sleep(5 * (attempt + 1))
    return None


def build_towns(ts):
    res = {"built": date.today().isoformat(), "towns": []}
    for t in ts:
        p = urllib.parse.quote("/estate-agents-" + t["slug"])
        tr = get("/ae-data/transport?p=" + p) or {}
        cr = get("/ae-data/crime?p=" + p) or {}
        row = {"slug": t["slug"], "name": t["name"]}
        if tr.get("rail") or tr.get("tram"):
            row["rail"], row["tram"] = tr.get("rail", []), tr.get("tram", [])
            if isinstance(tr.get("railN"), int):
                row["railN"] = tr["railN"]
        if cr.get("month") and isinstance(cr.get("n"), int):
            row["crime"] = {k: cr.get(k) for k in ("month", "n", "cats", "prevMonth", "prev")}
        res["towns"].append(row)
        time.sleep(0.4)
    return res


def write(name, obj, quiet=False):
    path = os.path.join(OUT, name)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, separators=(",", ":"), sort_keys=True)
        f.write("\n")
    if not quiet:
        print("wrote", name, os.path.getsize(path), "bytes")


def main():
    parts = set(sys.argv[1:]) or {"schools", "towns"}
    ts = towns()
    if "schools" in parts:
        write("schools.json", build_schools(ts))
    if "towns" in parts:
        res = build_towns(ts)
        # Keep last month's file rather than publish a half-empty one when the data service or police.uk is down.
        if sum(1 for t in res["towns"] if "crime" in t) < len(ts) * 0.8 or sum(1 for t in res["towns"] if "rail" in t) < len(ts) * 0.8:
            sys.exit("too many towns missing; not writing towns.json")
        write("towns.json", res)


if __name__ == "__main__":
    main()
