#!/usr/bin/env python3
"""Build the figures behind the market report pages (/market-reports and /house-prices/...).

Reads the sold-price files that build.py writes (site-data/sold/<district>.json) and writes small, ready-to-show
files to site-data/reports/: index.json (the hub), town/<slug>.json, district/<district>.json and
place/<slug>.json (the neighbourhood pages, /estate-agents-<place>; places.json says which postcodes each one is).
Run after build.py: python3 tools/sold-prices/reports.py

Source: HM Land Registry Price Paid Data, Open Government Licence v3.0. Only standard sales (category A) of
detached, semi-detached, terraced homes and flats are counted, the same rule the town pages use.
"""
import collections, datetime, json, os, re, statistics, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SOLD = os.path.join(HERE, "..", "..", "site-data", "sold")
OUT = os.path.join(HERE, "..", "..", "site-data", "reports")
STREET_MIN = 10  # street pages with fewer sales in two years are kept out of Google
sys.path.insert(0, HERE)
from build import CORE, LISTED  # the districts behind each town page  # noqa: E402

NAMES = json.load(open(os.path.join(HERE, "names.json"), encoding="utf-8"))
# Neighbourhood pages. Each place is one postcode district, or the postcode sectors of a district that make up the
# place ("sectors": {"ST6": "56"} = ST6 5 and ST6 6). The wording in places.json says exactly what is counted.
PLACES = json.load(open(os.path.join(HERE, "places.json"), encoding="utf-8"))
TOWN_NAMES = {"birmingham": "Birmingham", "burton-upon-trent": "Burton upon Trent", "cannock": "Cannock", "coventry": "Coventry",
              "dudley": "Dudley", "leamington-spa": "Leamington Spa", "lichfield": "Lichfield",
              "newcastle-under-lyme": "Newcastle-under-Lyme", "nuneaton": "Nuneaton", "rugby": "Rugby", "solihull": "Solihull",
              "stafford": "Stafford", "staffordshire": "Staffordshire", "stoke-on-trent": "Stoke-on-Trent",
              "sutton-coldfield": "Sutton Coldfield", "tamworth": "Tamworth", "walsall": "Walsall", "warwickshire": "Warwickshire",
              "west-bromwich": "West Bromwich", "wolverhampton": "Wolverhampton",
              "worcester": "Worcester", "kidderminster": "Kidderminster", "redditch": "Redditch", "bromsgrove": "Bromsgrove",
              "worcestershire": "Worcestershire", "shrewsbury": "Shrewsbury", "telford": "Telford", "shropshire": "Shropshire"}
COUNTIES = ("staffordshire", "warwickshire", "worcestershire", "shropshire")
# Fallback for which town report a district belongs to: first match wins (same order as the price guide on the
# site). parent() below prefers the town pages' own lists (CORE, LISTED) and only then falls back to this.
TOWN_OF = [(r"^(B6[01]|B9[6-8]|DY1[0-3])$", "worcestershire"), (r"^WR", "worcestershire"),
           (r"^(DY14|WV1[56]|SY|TF)", "shropshire"), (r"^(B46|B49|B50|B80|B95)$", "warwickshire"), (r"^B9[0-4]$", "solihull"), (r"^B7[2-6]$", "sutton-coldfield"),
           (r"^B7[7-9]$", "tamworth"), (r"^B(6[2-9]|7[01])$", "west-bromwich"), (r"^B\d{1,2}$", "birmingham"),
           (r"^CV[1-7]$", "coventry"), (r"^CV1[0-2]$", "nuneaton"), (r"^CV2[1-3]$", "rugby"), (r"^CV3[1-4]$", "leamington-spa"),
           (r"^CV", "warwickshire"), (r"^DY4$", "west-bromwich"), (r"^DY", "dudley"), (r"^ST[57]$", "newcastle-under-lyme"),
           (r"^ST([1-4]|6)$", "stoke-on-trent"), (r"^ST(1[5-9]|2[01])$", "stafford"), (r"^ST", "staffordshire"),
           (r"^WS(1[34]|7)$", "lichfield"), (r"^WS(1[12]|15)$", "cannock"), (r"^WS", "walsall"), (r"^WV1[23]$", "walsall"),
           (r"^WV", "wolverhampton"), (r"^DE1[3-5]$", "burton-upon-trent")]
NEARBY = {"stoke-on-trent": ["newcastle-under-lyme", "stafford", "staffordshire"], "newcastle-under-lyme": ["stoke-on-trent", "stafford", "staffordshire"],
          "stafford": ["stoke-on-trent", "cannock", "staffordshire"], "cannock": ["stafford", "lichfield", "walsall"],
          "lichfield": ["tamworth", "cannock", "sutton-coldfield"], "tamworth": ["lichfield", "sutton-coldfield", "nuneaton"],
          "burton-upon-trent": ["lichfield", "tamworth", "staffordshire"], "staffordshire": ["stoke-on-trent", "stafford", "lichfield"],
          "birmingham": ["solihull", "sutton-coldfield", "west-bromwich"], "solihull": ["birmingham", "coventry", "warwickshire"],
          "sutton-coldfield": ["birmingham", "lichfield", "tamworth"], "west-bromwich": ["birmingham", "dudley", "walsall"],
          "dudley": ["west-bromwich", "wolverhampton", "birmingham"], "wolverhampton": ["walsall", "dudley", "cannock"],
          "walsall": ["wolverhampton", "west-bromwich", "cannock"], "coventry": ["nuneaton", "rugby", "solihull"],
          "nuneaton": ["coventry", "rugby", "tamworth"], "rugby": ["coventry", "leamington-spa", "nuneaton"],
          "leamington-spa": ["coventry", "rugby", "warwickshire"], "warwickshire": ["leamington-spa", "rugby", "nuneaton"],
          "worcester": ["worcestershire", "bromsgrove", "redditch"], "kidderminster": ["bromsgrove", "worcester", "dudley"],
          "redditch": ["bromsgrove", "worcester", "solihull"], "bromsgrove": ["redditch", "kidderminster", "birmingham"],
          "worcestershire": ["worcester", "kidderminster", "redditch"], "shrewsbury": ["telford", "shropshire", "stafford"],
          "telford": ["shrewsbury", "shropshire", "wolverhampton"], "shropshire": ["shrewsbury", "telford", "kidderminster"]}
MIN_DISTRICT_SALES = 20   # a postcode needs this many sales in 12 months to get its own report
TOWN_STREET_MIN = 5       # sales in 24 months for a street to enter a town's ranking
DISTRICT_STREET_MIN = 3   # sales in 24 months for a street to be listed on a postcode report
STREET_PAGE_MIN = 8       # sales in 24 months for a street to get a page of its own (/house-prices/<postcode>/<street>)

med = lambda v: int(statistics.median(v)) if v else 0


def town_of(d):
    for rx, slug in TOWN_OF:
        if re.match(rx, d): return slug
    return ""


def parent(d):
    """The report a postcode district sits under, and whether it is truly inside that place ("core").

    1. the town whose own postcodes (CORE) include it; 2. the price guide's answer, when that town page lists the
    district or is a county; 3. any other town page that lists it; 4. the price guide's answer as a last resort.
    A district that is only "around" a town (Halesowen B62 under Dudley) is not core, so pages never say it is in it.
    """
    for slug in sorted(CORE):
        if d in CORE[slug]: return slug, True
    t = town_of(d)
    if t in COUNTIES: return t, True
    if t and d in LISTED.get(t, []): return t, False
    for slug in sorted(LISTED):
        if slug not in COUNTIES and d in LISTED[slug]: return slug, False
    return t, False


def pct(a, b):
    return round((a / b - 1) * 100, 1) if a and b else None


def title(s):
    # "ST PETERS WAY" -> "St Peters Way"; keeps things like "A34" readable
    return " ".join(w if re.search(r"\d", w) else w.capitalize() for w in s.split())


def slug_of(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def main():
    data = {}
    for f in sorted(os.listdir(SOLD)):
        if not f.endswith(".json") or f == "towns.json": continue
        j = json.load(open(os.path.join(SOLD, f)))
        data[j["d"]] = [r for r in j["s"] if r[9] == "A" and r[3] in "DSTF"]
    latest = max(r[0] for rows in data.values() for r in rows)
    ly, lm = latest // 10000, latest // 100 % 100

    def back(m):
        y, mm = ly, lm - m
        while mm <= 0: mm += 12; y -= 1
        return (y * 100 + mm) * 100 + 99
    c12, c24 = back(12), back(24)

    # Streets that get a page of their own: enough sales in two years, in a postcode that has a report.
    ok_d = {d for d in data if d in NAMES and parent(d)[0] and sum(1 for r in data[d] if r[0] > c12) >= MIN_DISTRICT_SALES}
    by_street = {}
    for d in ok_d:
        g = collections.defaultdict(list)
        for r in data[d]:
            if r[8]: g[title(r[8])].append(r)
        seen = {}
        for name in sorted(g, key=lambda x: (-sum(1 for r in g[x] if r[0] > c24), x)):
            sl = slug_of(name)
            if sl and sl not in seen and sum(1 for r in g[name] if r[0] > c24) >= STREET_PAGE_MIN: seen[sl] = name
        by_street[d] = {sl: (name, g[name]) for sl, name in seen.items()}
    street_u = {(name, d): d.lower() + "/" + sl for d in by_street for sl, (name, _) in by_street[d].items()}

    def block(ds, keep=None):
        rows = [(d, r) for d in ds for r in data.get(d, []) if keep is None or keep(d, r)]
        cur = [r for _, r in rows if r[0] > c12]
        prev = [r for _, r in rows if c24 < r[0] <= c12]
        o = {"med": med([r[1] for r in cur]), "prev": med([r[1] for r in prev]), "n": len(cur)}
        o["chg"] = pct(o["med"], o["prev"])
        o["types"] = []
        for t in "DSTF":
            a = [r[1] for r in cur if r[3] == t]; b = [r[1] for r in prev if r[3] == t]
            o["types"].append({"t": t, "med": med(a), "chg": pct(med(a), med(b)) if len(a) >= 5 and len(b) >= 5 else None, "n": len(a)})
        q = collections.defaultdict(list)
        for _, r in rows:
            q[(r[0] // 10000, (r[0] // 100 % 100 - 1) // 3 + 1)].append(r[1])
        o["quarters"] = [{"y": k[0], "q": k[1], "med": med(q[k]), "n": len(q[k]), "part": k == (ly, (lm - 1) // 3 + 1)} for k in sorted(q)[-8:]]
        st = collections.defaultdict(list)
        for d, r in rows:
            if r[0] > c24 and r[8]: st[(title(r[8]), d)].append(r)
        o["_streets"] = st
        rec = sorted((r for d, r in rows if r[1] >= 50000 and r[8]), key=lambda r: -r[0])
        dmap = {id(r): d for d, r in rows}
        o["recent"] = [{"date": r[0], "price": r[1], "street": title(r[8]), "d": dmap[id(r)], "t": r[3], "ten": r[4]} for r in rec[:10]]
        return o

    def street_row(k, rows, with_d=True):
        prices = [r[1] for r in rows]
        o = {"s": k[0], "med": med(prices), "n": len(rows), "lo": min(prices), "hi": max(prices)}
        if with_d: o["d"] = k[1]
        # the postcode with the most of these sales: where the street's map, Street View and flood check point
        pcs = collections.Counter(r[2] for r in rows if r[2])
        if pcs: o["pc"] = k[1] + " " + sorted(pcs, key=lambda x: (-pcs[x], x))[0]
        if sum(r[5] for r in rows) * 10 >= len(rows) * 6: o["new"] = 1   # mostly brand-new homes
        if k in street_u: o["u"] = street_u[k]                           # the street's own page
        return o

    os.makedirs(os.path.join(OUT, "town"), exist_ok=True)
    os.makedirs(os.path.join(OUT, "district"), exist_ok=True)
    # "built" is the month shown as "Updated"; it only moves when the sales data itself moves.
    built = datetime.date.today().isoformat()
    old = {}
    try:
        old = json.load(open(os.path.join(OUT, "index.json"), encoding="utf-8"))
        if old.get("latest") == latest and old.get("built"): built = old["built"]
    except (OSError, ValueError):
        pass
    index = {"latest": latest, "built": built, "towns": [], "districts": []}

    # postcode reports
    kept = {}
    for d in sorted(data, key=lambda x: (re.match(r"[A-Z]+", x).group(0), int(re.search(r"\d+", x).group(0)))):
        slug, is_core = parent(d)
        if d not in NAMES or not slug: continue
        o = block([d])
        if o["n"] < MIN_DISTRICT_SALES: continue
        st = o.pop("_streets")
        o["streets"] = sorted((street_row(k, v, False) for k, v in st.items() if len(v) >= DISTRICT_STREET_MIN), key=lambda x: x["s"])
        o.update({"d": d, "name": NAMES[d], "town": slug, "town_name": TOWN_NAMES[slug], "core": is_core, "latest": latest, "built": built})
        kept[d] = o
    # neighbourhood pages: figures first, so the postcode and town reports can link to them
    places = []
    for p in PLACES:
        sec = p.get("sectors") or {}
        keep = (lambda d, r, sec=sec: d not in sec or r[2][:1] in sec[d]) if sec else None
        o = block(p["districts"], keep)
        if o["n"] < MIN_DISTRICT_SALES or p["parent"] not in TOWN_NAMES: continue
        st = o.pop("_streets")
        rows = [street_row(k, v, False) for k, v in st.items() if len(v) >= DISTRICT_STREET_MIN]
        o["streets"] = sorted(rows, key=lambda x: (-x["n"], x["s"]))[:12]          # where most homes sold
        ranked = sorted(rows, key=lambda x: (-x["med"], x["s"]))
        o["top"] = ranked[:5] if len(ranked) >= 12 else []
        o["low"] = ranked[-5:][::-1] if len(ranked) >= 12 else []
        o["streets_n"] = len(rows)
        o["recent"] = o["recent"][:6]
        o.update({k: p[k] for k in ("slug", "name", "full", "inside", "agents", "auction", "districts", "area", "covers", "about")})
        o.update({k: p[k] for k in ("county", "photo", "auction_page", "val", "h1", "towns") if k in p})   # optional (county pages, own photo, auction page)
        o.update({"whole": not sec, "parent": p["parent"], "latest": latest, "built": built})
        if sec: o["sectors"] = sec                                                 # the page filters schools by these
        places.append(o)
    # A county page (Worcestershire, the West Midlands) is not a neighbourhood: postcode reports never list it, and a
    # town report lists it only when it is that county's own report.
    place_links = lambda keep: [{"slug": x["slug"], "name": x["name"]} for x in places if keep(x) and not (x.get("county") and x["slug"] != x["parent"])]

    for d, o in kept.items():
        sib = [x for x in kept if x != d and kept[x]["town"] == o["town"]]
        num = lambda x: int(re.search(r"\d+", x).group(0))
        sib.sort(key=lambda x: (abs(num(x) - num(d)), x))
        o["near"] = [{"d": x, "name": kept[x]["name"], "med": kept[x]["med"]} for x in sib[:8]]
        pl = place_links(lambda x: d in x["districts"] and not x.get("county"))
        if pl: o["places"] = pl
        json.dump(o, open(os.path.join(OUT, "district", d + ".json"), "w"), separators=(",", ":"), ensure_ascii=False)
        index["districts"].append({"d": d, "name": o["name"], "town": o["town"], "med": o["med"], "chg": o["chg"], "n": o["n"]})

    # street pages: one file per postcode. Month, price, type and tenure of each sale; never a house number.
    assert set(kept) == ok_d, sorted(set(kept) ^ ok_d)
    os.makedirs(os.path.join(OUT, "street"), exist_ok=True)
    for f in os.listdir(os.path.join(OUT, "street")): os.remove(os.path.join(OUT, "street", f))
    street_index = {}
    street_thin = {}
    for d in kept:
        k, out = kept[d], {}
        for sl, (name, rows) in sorted(by_street[d].items()):
            two = [r for r in rows if r[0] > c24]
            o = street_row((name, d), two, False)
            o.pop("u", None)
            o["types"] = [{"t": t, "med": med([r[1] for r in two if r[3] == t]), "n": sum(1 for r in two if r[3] == t)} for t in "DSTF" if any(r[3] == t for r in two)]
            yrs = collections.defaultdict(list)
            for r in rows: yrs[r[0] // 10000].append(r[1])
            o["years"] = [{"y": y, "med": med(v), "n": len(v)} for y, v in sorted(yrs.items())]
            o["sales"] = [[r[0] // 100, r[1], r[3], r[4], 1 if r[5] else 0] for r in sorted(rows, key=lambda r: (-r[0], -r[1]))]
            out[sl] = o
        if not out: continue
        sec = lambda x: (x.get("pc") or " ").split(" ")[-1][:1]
        for sl, o in out.items():
            others = sorted((x for x in out if x != sl), key=lambda x: (sec(out[x]) != sec(o), -out[x]["n"], x))
            o["near"] = [{"u": x, "s": out[x]["s"], "med": out[x]["med"]} for x in others[:8]]
        json.dump({"d": d, "name": k["name"], "town": k["town"], "town_name": k["town_name"], "core": k["core"], "med": k["med"], "n": k["n"],
                   "latest": latest, "built": built, "streets": out}, open(os.path.join(OUT, "street", d + ".json"), "w"), separators=(",", ":"), ensure_ascii=False)
        street_index[d] = sorted(out)
        thin = sorted(sl for sl, o in out.items() if o["n"] < STREET_MIN)
        if thin: street_thin[d] = thin
    json.dump(street_index, open(os.path.join(OUT, "street", "index.json"), "w"), separators=(",", ":"), ensure_ascii=False)
    # Street pages kept out of Google (noindex, not in the sitemap); the Worker uses the same cut-off, STREET_MIN in render.js.
    json.dump(street_thin, open(os.path.join(OUT, "street", "thin.json"), "w"), separators=(",", ":"), ensure_ascii=False)
    index["street_pages"] = sum(len(v) for v in street_index.values())

    # town and county reports
    town_med = {}
    for slug in sorted(TOWN_NAMES):
        county = slug in COUNTIES
        mine = [d for d in kept if kept[d]["town"] == slug]          # postcode reports that sit under this one
        listed = LISTED.get(slug) or CORE[slug]
        listed = listed + [d for d in mine if d not in listed]
        core = listed if county else CORE.get(slug) or LISTED[slug]  # a county's own figure counts all its districts
        o = block(core)
        st = o.pop("_streets")
        ranked = sorted((street_row(k, v) for k, v in st.items() if len(v) >= TOWN_STREET_MIN), key=lambda x: (-x["med"], x["s"]))
        o["top"] = ranked[:10]
        o["low"] = ranked[-10:][::-1] if len(ranked) >= 20 else []
        o["streets_ranked"] = len(ranked)
        o["dists"] = []
        for d in listed:
            if d in kept:
                k = kept[d]
                o["dists"].append({"d": d, "name": k["name"], "med": k["med"], "chg": k["chg"], "n": k["n"], "core": d in core})
        o.update({"slug": slug, "name": TOWN_NAMES[slug], "county": county, "core": core, "latest": latest, "built": built,
                  "near": [{"slug": s, "name": TOWN_NAMES[s]} for s in NEARBY[slug]]})
        pl = place_links(lambda x: x["parent"] == slug)
        if pl: o["places"] = pl
        town_med[slug] = o["med"]
        json.dump(o, open(os.path.join(OUT, "town", slug + ".json"), "w"), separators=(",", ":"), ensure_ascii=False)
        index["towns"].append({"slug": slug, "name": o["name"], "county": o["county"], "med": o["med"], "chg": o["chg"], "n": o["n"]})

    # /sell-by-property-type pages: new-build and flat figures for each town and county report (25 Dec 2026).
    # r[3] type D/S/T/F, r[4] tenure F/L, r[5] 1 = brand new. Standard sales in the last 12 months only.
    tt = {"latest": latest, "built": built, "towns": []}
    for slug in sorted(TOWN_NAMES):
        county = slug in COUNTIES
        listed = LISTED.get(slug) or CORE[slug]
        core = listed if county else CORE.get(slug) or LISTED[slug]
        cur = [r for d in core for r in data.get(d, []) if r[0] > c12]
        if len(cur) < 100: continue
        new = [r[1] for r in cur if r[5]]; resale = [r[1] for r in cur if not r[5] and r[3] != "F"]
        newh = [r[1] for r in cur if r[5] and r[3] != "F"]
        fl = [r for r in cur if r[3] == "F"]
        det = [r[1] for r in cur if r[3] == "D"]
        tt["towns"].append({"slug": slug, "name": TOWN_NAMES[slug], "county": county, "n": len(cur),
            "new_n": len(new), "new_house_med": med(newh), "resale_house_med": med(resale),
            "flat_n": len(fl), "flat_med": med([r[1] for r in fl]), "flat_lease_n": sum(1 for r in fl if r[4] == "L"),
            "det_n": len(det), "det_med": med(det)})
    json.dump(tt, open(os.path.join(OUT, "types.json"), "w"), separators=(",", ":"), ensure_ascii=False)

    # neighbourhood pages: add the place they sit in, and each other
    os.makedirs(os.path.join(OUT, "place"), exist_ok=True)
    index["places"] = []
    par_of = {o["slug"]: o["parent"] for o in places}
    for o in places:
        par = par_of[o["slug"]]
        o["parent"] = {"slug": par, "name": TOWN_NAMES[par], "med": town_med[par], "county": par in COUNTIES}
        o["near"] = [{"slug": x["slug"], "name": x["name"], "med": x["med"]} for x in places if x is not o and par_of[x["slug"]] == par and not x.get("county")]
        o["reports"] = [d for d in o["districts"] if d in kept]
        json.dump(o, open(os.path.join(OUT, "place", o["slug"] + ".json"), "w"), separators=(",", ":"), ensure_ascii=False)
        ix = {"slug": o["slug"], "name": o["name"], "full": o["full"], "parent": par, "districts": o["districts"], "med": o["med"], "n": o["n"]}
        if o.get("county"): ix["county"] = True
        if o.get("auction_page"): ix["ap"] = True                                  # also has /property-auction-<slug>
        index["places"].append(ix)

    # "added": the day a page first appeared, for pages newer than the sales data, so the sitemap date of a new page
    # is not older than the page. Kept from the last run; a page seen for the first time gets today's date.
    seen = {"t:" + x["slug"] for x in old.get("towns", [])} | {"d:" + x["d"] for x in old.get("districts", [])} | {"p:" + x["slug"] for x in old.get("places", [])}
    today = datetime.date.today().isoformat()
    keys = ["t:" + x["slug"] for x in index["towns"]] + ["d:" + x["d"] for x in index["districts"]] + ["p:" + x["slug"] for x in index["places"]]
    added = {}
    for k in keys:
        a = (old.get("added") or {}).get(k) or (None if (k in seen or not old) else today)
        if a and a > built: added[k] = a
    if added: index["added"] = added
    json.dump(index, open(os.path.join(OUT, "index.json"), "w"), separators=(",", ":"), ensure_ascii=False)
    print("reports: towns", len(index["towns"]), "districts", len(index["districts"]), "places", len(index["places"]), "street pages", index["street_pages"], "latest", latest)


if __name__ == "__main__":
    main()
