#!/usr/bin/env python3
"""Real "last changed" dates for the main sitemap (https://assuredestates.co.uk/sitemap.xml).

Reads every page in the live sitemap, hashes the visible text of its <main> (header, footer, menus, scripts and
styles left out) and keeps site-data/sitemap-dates.json = {path: {"h": hash, "d": "YYYY-MM-DD"}}. Numbers are left out of the hash (live lookups can briefly fail). A page whose text
hash changed, or that is new, gets today's date (UTC); every other page keeps its date. The main Worker's Growth
block reads this file and writes these dates into the sitemap, so lastmod moves only when a page really changes.
Run daily by .github/workflows/sitemap-dates.yml (before the IndexNow run, which sends pages with a fresh lastmod).
"""
import concurrent.futures as cf, datetime, hashlib, html, json, os, re, sys, urllib.request

SITE = "https://assuredestates.co.uk"
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "site-data", "sitemap-dates.json")
UA = {"User-Agent": "Mozilla/5.0 (compatible; assured-sitemap-dates)"}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read().decode("utf-8", "replace")


def text_hash(path):
    s = get(SITE + path)
    m = re.search(r"<main\b[\s\S]*?</main>", s)
    b = m.group(0) if m else s
    b = re.sub(r"<(script|style|noscript|svg|template)\b[\s\S]*?</\1>", " ", b)
    b = re.sub(r"<(header|footer|nav)\b[\s\S]*?</\1>", " ", b)
    t = re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", b))).strip()
    # Figures that come from live data lookups (rents, yields, prices) can be missing on one visit and back on the
    # next, so numbers and dash placeholders are left out of the hash: a page's date moves when its words change.
    t = re.sub(r"(?:[£$]?\d[\d,.]*%?|[–—-])(?=\s|$)", "#", t)
    return hashlib.sha1(t.encode()).hexdigest()[:12] if len(t) > 200 else None


def main():
    today = os.environ.get("TODAY") or datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d")
    paths = []
    for u in re.findall(r"<loc>\s*([^<\s]+)\s*</loc>", get(SITE + "/sitemap.xml")):
        if u.startswith(SITE):
            p = u[len(SITE):] or "/"
            if p not in paths: paths.append(p)
    if len(paths) < 50:
        sys.exit(f"only {len(paths)} pages in the sitemap, stopping")
    try: old = json.load(open(OUT, encoding="utf-8"))
    except FileNotFoundError: old = {}
    new, changed, failed = {}, 0, 0
    with cf.ThreadPoolExecutor(6) as ex:
        futs = {ex.submit(text_hash, p): p for p in paths}
        for f in cf.as_completed(futs):
            p = futs[f]
            try: h = f.result()
            except Exception as e:
                h = None; print("fail", p, str(e)[:80])
            prev = old.get(p)
            if h is None:  # could not read it: keep what we had
                failed += 1
                if prev: new[p] = prev
                continue
            if prev and prev.get("h") == h: new[p] = prev
            else:
                new[p] = {"h": h, "d": today}; changed += 1
                print("changed" if prev else "new", p)
    if failed > len(paths) // 4:
        sys.exit(f"{failed} of {len(paths)} pages failed, not saving")
    json.dump(dict(sorted(new.items())), open(OUT, "w", encoding="utf-8"), indent=0, separators=(",", ":"))
    open(OUT, "a").write("\n")
    print(f"{len(new)} pages, {changed} new or changed, {failed} failed")


if __name__ == "__main__":
    main()
