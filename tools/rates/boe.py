"""Bank of England rates for the website's calculators and news box.

The Bank's database does not reliably answer our Cloudflare Worker (on 21 Dec 2026 it was served a copy from
3 December), so this script, run by .github/workflows/boe-rates.yml a few times a day, keeps a copy in the repo:
site-data/rates/boe.json = { "built": ISO time, "series": { CODE: [[YYYY-MM-DD, value], ...oldest first] } }.
The Worker (data-worker/src/rates.js) uses whichever of this copy and its own fetch has the newer figures.

Series: IUDBEDR Bank Rate (daily); IUMBV34 / IUMBV37 / IUMBV42 2-, 3- and 5-year fixed at 75% loan to value;
IUM2WTL 2-year fixed at 95%; IUMTLMV revert-to (standard variable) rate. No key needed.
"""
import csv, datetime, io, json, os, sys, time, urllib.request

SERIES = ["IUDBEDR", "IUMBV34", "IUMBV37", "IUMBV42", "IUM2WTL", "IUMTLMV"]
MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "site-data", "rates", "boe.json")
UA = {"User-Agent": "Mozilla/5.0 (compatible; AssuredEstatesData/1.0; +https://assuredestates.co.uk)",
      "Accept": "text/csv,text/plain,*/*"}


def url(today):
    to = "%02d/%s/%d" % (today.day, MON[today.month - 1], today.year)
    return ("https://www.bankofengland.co.uk/boeapps/database/_iadb-fromshowcolumns.asp?csv.x=yes"
            "&Datefrom=01/Jan/%d&Dateto=%s&SeriesCodes=%s&CSVF=TN&UsingCodes=Y&VPD=Y&VFD=N"
            % (today.year - 3, to, ",".join(SERIES)))


def parse(text):
    rows = list(csv.reader(io.StringIO(text)))
    head = next((i for i, r in enumerate(rows) if r and r[0].strip().strip('"').upper() == "DATE"), None)
    if head is None:
        return None
    cols = [c.strip().upper() for c in rows[head]]
    out = {c: [] for c in cols[1:]}
    for r in rows[head + 1:]:
        if not r:
            continue
        try:
            d = datetime.datetime.strptime(r[0].strip(), "%d %b %Y").date().isoformat()
        except ValueError:
            continue
        for i, c in enumerate(cols[1:], start=1):
            v = r[i].strip() if i < len(r) else ""
            try:
                out[c].append([d, float(v)])
            except ValueError:
                pass
    for c in out:
        out[c].sort()
    return out


def main():
    today = datetime.datetime.now(datetime.timezone.utc).date()
    u = url(today)
    text = None
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60) as r:
                text = r.read().decode("utf-8-sig", errors="replace")
            break
        except Exception as e:  # noqa: BLE001
            print("attempt", attempt + 1, "failed:", e)
            time.sleep(10)
    s = parse(text or "")
    if not s or not s.get("IUDBEDR"):
        print("No usable figures from the Bank of England:", (text or "")[:200].replace("\n", " "))
        return 1
    last = s["IUDBEDR"][-1]
    print("Bank Rate", last[1], "on", last[0], "| latest monthly:",
          {c: (s[c][-1] if s.get(c) else None) for c in SERIES[1:]})
    age = (today - datetime.date.fromisoformat(last[0])).days
    if age > 10:
        print("Bank Rate figures end", age, "days ago: an old copy, not saved")
        return 1
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w") as f:
        json.dump({"built": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds"),
                   "series": {c: s.get(c, []) for c in SERIES}}, f, separators=(",", ":"))
    return 0


if __name__ == "__main__":
    sys.exit(main())
