"""Temporary: print the layout of the government's council tax tables so the real builder can read them."""
import io, json, re, urllib.request
import pandas as pd

UA = {"User-Agent": "assured-estates-data-bot"}
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()

for y in (2027, 2026):
    slug = "council-tax-levels-set-by-local-authorities-in-england-%d-to-%d" % (y, y + 1)
    try:
        j = json.loads(get("https://www.gov.uk/api/content/government/statistics/" + slug))
    except Exception as e:
        print("no", slug, e); continue
    atts = j.get("details", {}).get("attachments", [])
    for a in atts:
        print("ATT", a.get("title"), a.get("url"), a.get("content_type"))
    break

want = re.compile(r"Lichfield|Stoke|Telford|Shropshire|Birmingham|Tamworth|England", re.I)
for a in atts:
    u = a.get("url", "")
    if not u.endswith(".ods"):
        continue
    print("\n==== FILE", a.get("title"), u)
    x = pd.read_excel(io.BytesIO(get(u)), sheet_name=None, header=None, engine="odf")
    for name, df in x.items():
        print("\n--- SHEET", repr(name), df.shape)
        for i in range(min(14, len(df))):
            print(i, [str(v)[:40] for v in df.iloc[i].tolist()[:16]])
        hits = 0
        for i in range(len(df)):
            row = [str(v) for v in df.iloc[i].tolist()]
            if any(want.search(v) for v in row[:6]):
                print("HIT", i, [v[:30] for v in row[:20]])
                hits += 1
                if hits > 6: break
