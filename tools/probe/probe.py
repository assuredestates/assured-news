"""Temporary: look at the layout of open data sources (ONS built-up areas, postcodes.io, nhs.uk) from GitHub Actions."""
import io, json, re, sys, urllib.request
UA = {"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"}
def get(u, data=None, ctype=None):
    h = dict(UA)
    if ctype: h["Content-Type"] = ctype
    with urllib.request.urlopen(urllib.request.Request(u, data=data, headers=h), timeout=180) as r:
        return r.read()
def section(t): print("\n=========", t, flush=True)
TOWNS = ["Lichfield", "Sutton Coldfield", "Leamington", "Stoke-on-Trent", "Birmingham", "Burton upon Trent", "Newcastle-under-Lyme", "West Bromwich", "Telford"]

section("ONS built-up areas xlsx")
try:
    import openpyxl
    b = get("https://www.ons.gov.uk/file?uri=/peoplepopulationandcommunity/housing/datasets/townsandcitiescharacteristicsofbuiltupareasenglandandwalescensus2021/2021/townsandcitiescharacteristicsofbuiltupareasenglandandwalescensus2021.xlsx")
    print("bytes", len(b))
    wb = openpyxl.load_workbook(io.BytesIO(b), read_only=True, data_only=True)
    for ws in wb.worksheets:
        rows = list(ws.iter_rows(values_only=True))
        print("SHEET", ws.title, "rows", len(rows))
        for r in rows[:8]:
            cells = [str(c)[:60] for c in r if c is not None]
            if cells: print("   ", " | ".join(cells)[:600])
        hit = 0
        for r in rows:
            s = " | ".join(str(c) for c in r if c is not None)
            if any(t in s for t in TOWNS[:3]):
                print("   HIT", s[:700]); hit += 1
                if hit >= 3: break
except Exception as e: print("ERR", repr(e))

section("postcodes.io")
try:
    print(get("https://api.postcodes.io/postcodes", json.dumps({"postcodes": ["WS13 6HX", "B73 6AA"]}).encode(), "application/json")[:400])
    print(get("https://api.postcodes.io/places?q=Lichfield&limit=3")[:500])
except Exception as e: print("ERR", e)

section("nhs.uk pages")
for u in ["https://www.nhs.uk/services/dentist/x/V00001", "https://www.nhs.uk/service-search/find-a-dentist/results/WS13%206HX",
          "https://www.nhs.uk/service-search/find-a-gp/results/WS13%206HX"]:
    try:
        t = get(u).decode("utf8", "replace")
        print("OK", u, len(t), re.findall(r"<title>(.*?)</title>", t)[:1], len(re.findall(r"accept", t, re.I)))
        for m in re.findall(r".{80}accepting.{120}", t, re.I)[:3]: print("   ", re.sub(r"<[^>]+>", " ", m))
    except Exception as e: print("ERR", u, e)

section("ODS dental + GP rows near Lichfield")
for rep in ["epraccur", "egdpprac"]:
    try:
        t = get("https://www.odsdatasearchandexport.nhs.uk/api/getReport?report=" + rep).decode("latin1").splitlines()
        rows = [l for l in t if '"WS13' in l or ',WS13' in l]
        print(rep, len(t), "WS13 rows", len(rows))
        for l in rows[:3]: print("   ", l[:400])
    except Exception as e: print("ERR", rep, e)
