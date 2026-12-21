"""Temporary: look at the layout of open data sources (Ofcom, Nomis Census 2021) from GitHub Actions."""
import io, json, re, sys, urllib.request, zipfile
UA = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
      "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8", "Accept-Language": "en-GB,en;q=0.9"}
def get(u, n=None):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=120) as r:
        return r.read() if n is None else r.read(n)
def section(t): print("\n=========", t, flush=True)
CN = "https://www.ofcom.org.uk/siteassets/resources/documents/research-and-data/multi-sector/infrastructure-research/connected-nations-2026/"
COUNCILS = ["Lichfield", "Tamworth", "Stoke-on-Trent", "Birmingham", "Worcester", "Shropshire"]

section("OFCOM page")
try:
    h = get("https://www.ofcom.org.uk/phones-and-broadband/coverage-and-speeds/connected-nations-2026/data-downloads-2026").decode("utf8", "replace")
    print("page OK", len(h), sorted(set(re.findall(r'(\d{6}-[a-z-]+\.zip)', h))))
except Exception as e: print("page ERR", e)
for f in ["202607-mobile-coverage.zip", "202607-fixed-broadband-coverage.zip"]:
    section("OFCOM " + f)
    try:
        b = get(CN + f)
        z = zipfile.ZipFile(io.BytesIO(b))
        for i in z.infolist(): print("FILE", i.filename, i.file_size)
        for i in z.infolist():
            if not i.filename.lower().endswith(".csv"): continue
            lines = z.read(i.filename).decode("utf-8-sig", "replace").splitlines()
            print("--", i.filename, "rows", len(lines)); print("  HEAD", lines[0][:1500])
            shown = 0
            for line in lines[1:]:
                if any(c.lower() in line.lower() for c in COUNCILS) or re.match(r'"?WS13 6', line):
                    print("  ", line[:700]); shown += 1
                    if shown >= 4: break
            if shown == 0: print("  ROW1", lines[1][:700] if len(lines) > 1 else "")
    except Exception as e: print("ERR", f, e)

section("NOMIS geography types for NM_2072_1")
for u in ["https://www.nomisweb.co.uk/api/v01/dataset/NM_2072_1/geography/2092957703TYPE.def.sdmx.json",
          "https://www.nomisweb.co.uk/api/v01/dataset/NM_2072_1/geography/2092957699.def.sdmx.json",
          "https://www.nomisweb.co.uk/api/v01/dataset/NM_2072_1/geography.def.sdmx.json?search=lichfield*",
          "https://www.nomisweb.co.uk/api/v01/dataset/NM_2072_1/geography.def.sdmx.json?search=leamington*",
          "https://www.nomisweb.co.uk/api/v01/dataset/NM_2072_1/geography.def.sdmx.json?search=sutton*coldfield*"]:
    try:
        j = json.loads(get(u))
        cl = j["structure"]["codelists"]["codelist"][0]["code"]
        print("URL", u.split("/api/v01/")[1], "codes", len(cl))
        for c in cl[:30]:
            ann = {a["annotationtitle"]: a["annotationtext"] for a in (c.get("annotations", {}) or {}).get("annotation", [])}
            print("  ", c.get("value"), c["description"]["value"], ann.get("TypeName", ""), ann.get("TypeCode", ""), ann.get("GeogCode", ""))
    except Exception as e: print("ERR", u, e)

section("NOMIS sample: TS054 tenure for Lichfield LAD")
for u in ["https://www.nomisweb.co.uk/api/v01/dataset/NM_2072_1.data.csv?date=latest&geography=lichfield&measures=20100,20301&select=geography_name,geography_type,c2021_tenure_9_name,measures_name,obs_value",
          "https://www.nomisweb.co.uk/api/v01/dataset/NM_2072_1.def.sdmx.json"]:
    try:
        t = get(u).decode("utf8", "replace")
        print("URL", u[:120]); print(t[:2500])
    except Exception as e: print("ERR", u, e)
