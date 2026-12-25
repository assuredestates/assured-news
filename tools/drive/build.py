#!/usr/bin/env python3
"""Drive times for every postcode sector we cover, rebuilt every three months by .github/workflows/drive-times.yml.

  site-data/area/drive/<DISTRICT>.json
      {"built": "2026-12-25", "to": [...], "d": [b, a, m, "M6 J10"], "s": {"6": [b, a, m, "M6 J10"], ...}}
      b = minutes to Birmingham city centre (New Street station), a = minutes to Birmingham Airport,
      m = minutes to the nearest motorway junction, then that junction's name. "d" is the district's middle sector.

Roads: OpenStreetMap (Geofabrik extracts for West Midlands, Staffordshire, Warwickshire, Worcestershire, Shropshire,
Derbyshire and Cheshire, joined), (c) OpenStreetMap contributors, Open Database Licence.
Routing: OSRM's car profile, running in the workflow on http://127.0.0.1:5000. Times assume clear roads (no traffic).
Postcode positions: Ordnance Survey Code-Point Open, Open Government Licence (contains OS data (c) Crown copyright).

  python3 tools/drive/build.py --pbf west-midlands-latest.osm.pbf [--inspect]
"""
import csv, io, json, math, os, re, sys, statistics, urllib.request, zipfile, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "site-data", "area", "drive")
UA = {"User-Agent": "Mozilla/5.0 (compatible; AssuredEstatesData/1.0; +https://assuredestates.co.uk)"}
CPO = "https://api.os.uk/downloads/v1/products/CodePointOpen/downloads?area=GB&format=CSV&redirect"
OSRM = "http://127.0.0.1:5000"
INSPECT = "--inspect" in sys.argv
TO = [("Birmingham city centre", 52.4778, -1.8990), ("Birmingham Airport", 52.4527, -1.7337)]
NEAR_J = 16  # slip road ends tried for each sector, nearest first in a straight line (about four junctions)


def get(url, timeout=600):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout) as r:
        return r.read()


def districts():
    idx = json.load(open(os.path.join(ROOT, "site-data", "reports", "index.json")))
    return sorted({d["d"] for d in idx["districts"]})


def en_to_ll(e, n):
    from pyproj import Transformer
    global _T
    try: _T
    except NameError: _T = Transformer.from_crs("EPSG:27700", "EPSG:4326", always_xy=True)
    lng, lat = _T.transform(e, n)
    return lat, lng


def sectors(ds):
    want = set(ds)
    areas = sorted({re.match(r"[A-Z]+", d).group(0) for d in ds})
    z = zipfile.ZipFile(io.BytesIO(get(CPO)))
    pts = {}
    for name in z.namelist():
        m = re.search(r"/([a-z]{1,2})\.csv$", name)
        if not m or m.group(1).upper() not in areas: continue
        for row in csv.reader(io.StringIO(z.read(name).decode("utf-8", "replace"))):
            if len(row) < 4: continue
            pc = re.sub(r"\s+", "", row[0].upper())
            if len(pc) < 5: continue
            out, inw = pc[:-3], pc[-3:]
            if out not in want: continue
            try: e, n = float(row[2]), float(row[3])
            except ValueError: continue
            if e <= 0 or n <= 0: continue
            pts.setdefault((out, inw[0]), []).append((e, n))
    res = {}
    for (d, s), lst in pts.items():
        e = sum(p[0] for p in lst) / len(lst); n = sum(p[1] for p in lst) / len(lst)
        # The postcode nearest the middle, so the point is on a real street rather than in a field between two.
        e, n = min(lst, key=lambda p: (p[0] - e) ** 2 + (p[1] - n) ** 2)
        res[(d, s)] = en_to_ll(e, n) + (len(lst),)
    print("sectors:", len(res), "from postcodes:", sum(len(v) for v in pts.values()))
    return res


def junctions(pbf):
    import osmium
    nodes, ways, mpts = {}, [], []

    class H(osmium.SimpleHandler):
        def node(self, n):
            if n.tags.get("highway") == "motorway_junction" and n.location.valid():
                nodes[n.id] = (n.location.lat, n.location.lon, n.tags.get("ref", ""), n.tags.get("name", ""))

        def way(self, w):
            if w.tags.get("highway") == "motorway":
                ref = (w.tags.get("ref", "") or "").split(";")[0].strip()
                ways.append((ref, [x.ref for x in w.nodes]))
                if ref:
                    for x in w.nodes:
                        if x.location.valid(): mpts.append((x.location.lat, x.location.lon, ref))

    H().apply_file(pbf, locations=True)
    road = {}
    for ref, ns in ways:
        for nid in ns:
            if nid in nodes and ref: road.setdefault(nid, set()).add(ref)
    # A junction node that isn't on a motorway way (mapped on the slip road): the motorway within 300 metres.
    grid = {}
    for lat, lng, ref in mpts: grid.setdefault((round(lat * 50), round(lng * 30)), []).append((lat, lng, ref))
    def near_road(lat, lng):
        best, top = None, 0.3
        gy, gx = round(lat * 50), round(lng * 30)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                for p in grid.get((gy + dy, gx + dx), []):
                    k = km((lat, lng), p)
                    if k < top: best, top = p[2], k
        return best
    out, how = [], {"on": 0, "near": 0, "none": 0}
    for nid, (lat, lng, ref, name) in nodes.items():
        roads = sorted(road.get(nid, []))
        if roads: how["on"] += 1
        else:
            r = near_road(lat, lng)
            if r: roads = [r]; how["near"] += 1
            else: how["none"] += 1; continue
        jr = re.sub(r"^J", "", ref.strip(), flags=re.I)
        if not jr and re.search(r"services", name, re.I): continue  # a service area, not a way on or off
        if re.match(r"^T\d", jr): roads = ["M6 Toll"]  # T numbers are only used on the M6 Toll
        r = "/".join(roads)
        if jr: label = r + (" " if r == "M6 Toll" else " J") + jr
        else: label = r + (" (" + name + ")" if name else "")
        out.append((lat, lng, label))
    print("motorway junction nodes:", len(out), how)
    if INSPECT: print("junctions:", sorted({x[2] for x in out}))
    return access_points(pbf, out)


# Where you actually get on: the local-road end of each slip road (a motorway_link end that a non-motorway road also
# uses), named after the nearest numbered junction within 2 km. Junctions between two motorways have no such end, so
# they drop out, and the time is to the roundabout or junction you drive onto, not to a point on the carriageway.
LOCAL = {"trunk", "trunk_link", "primary", "primary_link", "secondary", "secondary_link", "tertiary", "tertiary_link",
         "unclassified", "residential", "service", "living_street", "road"}


def access_points(pbf, named):
    import osmium
    ends = {}

    class Links(osmium.SimpleHandler):
        def way(self, w):
            if w.tags.get("highway") == "motorway_link" and len(w.nodes) >= 2:
                for x in (w.nodes[0], w.nodes[-1]):
                    if x.location.valid(): ends[x.ref] = (x.location.lat, x.location.lon)

    Links().apply_file(pbf, locations=True)
    local = set()

    class Roads(osmium.SimpleHandler):
        def way(self, w):
            if w.tags.get("highway") in LOCAL:
                for x in w.nodes:
                    if x.ref in ends: local.add(x.ref)

    Roads().apply_file(pbf)
    out, skipped = [], 0
    for nid in local:
        lat, lng = ends[nid]
        best, top = None, 2.0
        for j in named:
            if not re.search(r" J\d|Toll T\d", j[2]): continue  # numbered junctions only
            k = km((lat, lng), j)
            if k < top: best, top = j[2], k
        if best and best.startswith("A38(M)"): best = "A38(M) Aston Expressway"  # its junctions aren't numbered on signs
        if best: out.append((lat, lng, best))
        else: skipped += 1
    print("slip road ends on local roads:", len(out), "without a numbered junction nearby:", skipped)
    if INSPECT: print("named access points:", sorted({x[2] for x in out}))
    return out


def km(a, b):
    r = math.pi / 180
    x = (b[1] - a[1]) * r * math.cos((a[0] + b[0]) / 2 * r); y = (b[0] - a[0]) * r
    return 6371 * math.hypot(x, y)


def table(src, dests):
    coords = ";".join("%.6f,%.6f" % (p[1], p[0]) for p in [src] + dests)
    url = OSRM + "/table/v1/driving/" + coords + "?sources=0&annotations=duration"
    j = json.loads(get(url, timeout=60))
    if j.get("code") != "Ok": return None
    return j["durations"][0][1:]


def main():
    pbf = sys.argv[sys.argv.index("--pbf") + 1]
    ds = districts()
    sec = sectors(ds)
    js = junctions(pbf)
    if not sec or not js: print("NOTHING TO DO"); sys.exit(1)
    by_d = {}
    bad = 0
    for (d, s), (lat, lng, npc) in sorted(sec.items()):
        here = (lat, lng)
        near = sorted(js, key=lambda j: km(here, j))[:NEAR_J]
        t = table(here, [(p[1], p[2]) for p in TO] + [(j[0], j[1]) for j in near])
        if not t or t[0] is None or t[1] is None: bad += 1; continue
        jt = [(t[2 + i], near[i][2]) for i in range(len(near)) if t[2 + i] is not None]
        if not jt: bad += 1; continue
        mt, ml = min(jt)
        by_d.setdefault(d, {})[s] = [round(t[0] / 60), round(t[1] / 60), max(1, round(mt / 60)), ml, npc]
    print("sectors routed:", sum(len(v) for v in by_d.values()), "failed:", bad)
    os.makedirs(OUT, exist_ok=True)
    built = datetime.date.today().isoformat()
    for d, ss in by_d.items():
        # The district's middle: the sector with the most postcodes.
        mid = max(ss.values(), key=lambda v: v[4])
        obj = {"built": built, "to": [p[0] for p in TO] + ["nearest motorway junction"], "d": mid[:4], "s": {k: v[:4] for k, v in ss.items()}}
        with open(os.path.join(OUT, d + ".json"), "w") as f:
            json.dump(obj, f, separators=(",", ":"), ensure_ascii=False, sort_keys=True)
    if INSPECT:
        for d in ["WS13", "B1", "ST5", "SY1", "CV34"]:
            if d in by_d: print(d, by_d[d])
    print("districts written:", len(by_d))
    if not by_d: sys.exit(1)


if __name__ == "__main__":
    main()
