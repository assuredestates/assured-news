"""Housing benefit (Local Housing Allowance) rate areas for the data Worker's postcode check.

Writes data-worker/src/lha.gen.js: the monthly Universal Credit LHA rates and simplified outlines of every broad
rental market area (BRMA) that reaches our five counties (Staffordshire, West Midlands, Warwickshire,
Worcestershire, Shropshire), clipped to a box around them.

Sources (Open Government Licence), both from GOV.UK:
  rates:    "Universal Credit Local Housing Allowance rates 2026 to 2027", england-rates-2026-to-2027.csv (VOA / DWP)
  outlines: "Broad Rental Market Area boundary data", BRMA_England_20260401.gml (effective 1 April 2026)
Each January, when new rates come out, point RATES_CSV (and, if the boundaries changed, BOUNDARY_ZIP) at the new
files, run `pip install pyproj shapely` then `python3 tools/lha/build.py`, rebuild the Worker and update LHA_YEAR
in data-worker/src/lettings.js.
"""
import csv, io, json, re, urllib.request, zipfile, xml.etree.ElementTree as ET
from pathlib import Path
from pyproj import Transformer
from shapely.geometry import Polygon, box
from shapely.ops import transform, unary_union

RATES_CSV = "https://assets.publishing.service.gov.uk/media/69d654a2e1430e837a86f64a/england-rates-2026-to-2027.csv"
BOUNDARY_ZIP = "https://assets.publishing.service.gov.uk/media/6aeda2a77114b585be7435a0/brma_boundary_data_for_england.zip"
REGION = box(-3.30, 51.90, -1.10, 53.30)  # lng/lat box around the five counties
TOLERANCE = 0.0003  # degrees, roughly 25 metres
OUT = Path(__file__).resolve().parents[2] / "data-worker" / "src" / "lha.gen.js"
G, F = "{http://www.opengis.net/gml}", "{http://www.safe.com/gml/fme}"

def name(s):
    return re.sub(r"\s+", " ", s.replace("&", "and")).strip()

def get(url):
    req = urllib.request.Request(url, headers={"user-agent": "Mozilla/5.0 (compatible; AssuredEstatesBuild/1.0)"})
    return urllib.request.urlopen(req, timeout=120).read()

def money(s):
    return float(re.sub(r"[^0-9.]", "", s))

rates = {}
for row in csv.reader(io.StringIO(get(RATES_CSV).decode("latin-1"))):
    if len(row) >= 6 and row[0] != "BRMA" and row[0].strip():
        rates[name(row[0])] = [money(x) for x in row[1:6]]

zf = zipfile.ZipFile(io.BytesIO(get(BOUNDARY_ZIP)))
gml = next(n for n in zf.namelist() if n.lower().endswith(".gml"))
to_wgs = Transformer.from_crs(27700, 4326, always_xy=True).transform

def ring(el):
    v = list(map(float, el.find(".//" + G + "posList").text.split()))
    return list(zip(v[0::2], v[1::2]))

def enc(coords):
    pts = [(round(x * 1e4), round(y * 1e4)) for x, y in coords]
    flat = [pts[0][0], pts[0][1]]
    for (a, b), (c, d) in zip(pts, pts[1:]):
        flat += [c - a, d - b]
    return flat

shapes = {}
with zf.open(gml) as fh:
    for _, el in ET.iterparse(fh):
        if el.tag != F + gml.split("/")[-1][:-4]:
            continue
        nm = name(el.find(F + "Name").text)
        polys = [Polygon(ring(pp.find(G + "exterior")), [ring(i) for i in pp.findall(G + "interior")]) for pp in el.iter(G + "PolygonPatch")]
        shapes.setdefault(nm, []).extend(polys)
        el.clear()

out = {}
for nm, polys in sorted(shapes.items()):
    g = transform(to_wgs, unary_union(polys))
    if not g.intersects(REGION):
        continue
    c = g.intersection(REGION).simplify(TOLERANCE, preserve_topology=True)
    parts = [c] if c.geom_type == "Polygon" else [p for p in getattr(c, "geoms", []) if p.geom_type == "Polygon"]
    rings = [[enc(p.exterior.coords)] + [enc(i.coords) for i in p.interiors] for p in parts if p.area > 1e-7]
    if rings:
        if nm not in rates:
            raise SystemExit("no rates for " + nm)
        out[nm] = {"r": rates[nm], "s": rings}

OUT.write_text("// Made by tools/lha/build.py from GOV.UK files (Open Government Licence); do not edit by hand.\n"
               "// Monthly Universal Credit LHA rates [shared room, 1, 2, 3, 4 bed] and BRMA outlines: lng/lat x 10000, the first\n"
               "// point in full and then the steps between points.\n"
               "export default " + json.dumps(out, separators=(",", ":")) + ";\n")
print(len(out), "areas,", OUT.stat().st_size, "bytes ->", OUT)
