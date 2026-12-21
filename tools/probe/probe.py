"""Temporary: look at the layout of open data sources (Ofcom, Nomis Census 2021, NHS ODS) from GitHub Actions."""
import io, json, re, sys, urllib.request, zipfile
UA = {"User-Agent": "assured-estates-data-bot"}
def get(u, n=None):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90) as r:
        return r.read() if n is None else r.read(n)

def section(t): print("\n=========", t)

section("OFCOM data downloads 2026")
try:
    h = get("https://www.ofcom.org.uk/phones-and-broadband/coverage-and-speeds/connected-nations-2026/data-downloads-2026").decode("utf8", "replace")
    links = sorted(set(re.findall(r'href="([^"]+\.(?:zip|csv|xlsx|ods)[^"]*)"', h, re.I)))
    for l in links: print("LINK", l)
    for l in sorted(set(re.findall(r'href="([^"]*(?:mobile|coverage|download)[^"]*)"', h, re.I)))[:40]: print("PAGE", l)
except Exception as e: print("ERR", e)

section("NOMIS Census 2021 datasets")
for code in ["TS001", "TS007A", "TS054", "TS061", "TS044", "TS066", "TS037", "TS003", "TS067", "TS017"]:
    try:
        j = json.loads(get("https://www.nomisweb.co.uk/api/v01/dataset/def.sdmx.json?search=*" + code + "*"))
        for k in (j.get("structure", {}).get("keyfamilies", {}) or {}).get("keyfamily", []) or []:
            print(code, k.get("id"), k.get("name", {}).get("value"))
    except Exception as e: print(code, "ERR", e)
try:
    j = json.loads(get("https://www.nomisweb.co.uk/api/v01/dataset/NM_2072_1/geography.def.sdmx.json"))
    for c in j["structure"]["codelists"]["codelist"][0]["code"]:
        print("GEOTYPE", c.get("value"), c["description"]["value"])
except Exception as e: print("geo ERR", e)

section("NHS ODS")
for u in ["https://www.odsdatasearchandexport.nhs.uk/api/getReport?report=epraccur", "https://www.odsdatasearchandexport.nhs.uk/api/getReport?report=egdpprac",
          "https://files.digital.nhs.uk/assets/ods/current/epraccur.zip", "https://files.digital.nhs.uk/assets/ods/current/egdpprac.zip"]:
    try:
        b = get(u)
        print("OK", u, len(b), b[:4])
        if b[:2] == b"PK":
            z = zipfile.ZipFile(io.BytesIO(b)); n = z.namelist(); print(" files", n); b = z.read(n[0])
        txt = b.decode("latin1").splitlines()
        print(" rows", len(txt)); print(" ", txt[0][:300]); 
        for line in txt:
            if "LICHFIELD" in line.upper(): print(" ", line[:300]); break
    except Exception as e: print("ERR", u, e)

section("NHS GP patients registered (latest)")
try:
    h = get("https://digital.nhs.uk/data-and-information/publications/statistical/patients-registered-at-a-gp-practice").decode("utf8", "replace")
    for l in re.findall(r'href="(/data-and-information/publications/statistical/patients-registered-at-a-gp-practice/[^"]+)"', h)[:5]: print("PUB", l)
except Exception as e: print("ERR", e)
