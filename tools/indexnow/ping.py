#!/usr/bin/env python3
"""Tell search engines (Bing, Yandex, Seznam, Naver and the rest of IndexNow)
which assuredestates.co.uk pages are new or changed.

Reads every sitemap listed in robots.txt, picks pages by their <lastmod>, and
POSTs them to https://api.indexnow.org/indexnow (which shares them with every
IndexNow search engine). Google does not use IndexNow; it reads the sitemaps.

Modes (env MODE):
  changed  (default) pages whose lastmod is today or yesterday (UTC)
  all      every page in the sitemaps (use once, after setup)
  list     only the addresses in env URLS (spaces, commas or new lines between)
Env DRY_RUN=1 prints what would be sent without sending.

Nothing is sent unless the key file answers with the key, so the job is safe
to run before the key file is live.
"""
import datetime as dt
import json
import os
import re
import sys
import urllib.error
import urllib.request

HOST = "assuredestates.co.uk"
SITE = "https://" + HOST
KEY = "ee3cf03d0b2e881f21b541983c8301e2"
KEY_LOCATION = f"{SITE}/{KEY}.txt"
# env ENDPOINT can point at one engine (e.g. https://www.bing.com/indexnow) to test it
ENDPOINT = (os.environ.get("ENDPOINT") or "").strip() or "https://api.indexnow.org/indexnow"
UA = "Mozilla/5.0 (compatible; assured-indexnow/1.0)"
BATCH = 10000  # IndexNow limit per POST


def get(url, timeout=60):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.status, r.read().decode("utf-8", "replace")


def sitemap_entries(url, seen=None):
    """Yield (loc, lastmod or None) from a sitemap or sitemap index."""
    seen = seen if seen is not None else set()
    if url in seen:
        return
    seen.add(url)
    status, text = get(url)
    if status != 200:
        print(f"  ! {url} answered {status}, skipped")
        return
    if "<sitemapindex" in text:
        for loc in re.findall(r"<sitemap>\s*<loc>\s*([^<\s]+)\s*</loc>", text):
            yield from sitemap_entries(loc, seen)
        return
    for block in re.findall(r"<url>(.*?)</url>", text, re.S):
        loc = re.search(r"<loc>\s*([^<\s]+)\s*</loc>", block)
        if not loc:
            continue
        lm = re.search(r"<lastmod>\s*([^<\s]+)\s*</lastmod>", block)
        yield loc.group(1).replace("&amp;", "&"), (lm.group(1)[:10] if lm else None)


def main():
    mode = (os.environ.get("MODE") or "changed").strip().lower()
    dry = os.environ.get("DRY_RUN") == "1"

    try:
        status, body = get(KEY_LOCATION, timeout=30)
    except urllib.error.HTTPError as e:
        status, body = e.code, ""
    if status != 200 or body.strip() != KEY:
        print(f"Key file {KEY_LOCATION} is not live yet (answered {status}). Nothing sent.")
        return 0

    if mode == "list":
        urls = [u for u in re.split(r"[\s,]+", os.environ.get("URLS") or "") if u]
    else:
        _, robots = get(f"{SITE}/robots.txt")
        maps = re.findall(r"(?im)^\s*sitemap:\s*(\S+)", robots) or [f"{SITE}/sitemap.xml"]
        today = dt.datetime.now(dt.timezone.utc).date()
        window = {today.isoformat(), (today - dt.timedelta(days=1)).isoformat()}
        urls, total = [], 0
        for sm in maps:
            n = picked = 0
            for loc, lastmod in sitemap_entries(sm):
                n += 1
                if mode == "all" or (lastmod and lastmod in window):
                    urls.append(loc)
                    picked += 1
            total += n
            print(f"  {sm}: {n} pages, {picked} picked")
        print(f"Sitemaps: {total} pages; mode {mode}; window {sorted(window)}")

    # keep our own pages only, no duplicates, order kept
    seen, clean = set(), []
    for u in urls:
        if re.match(rf"^https://{re.escape(HOST)}(/|$)", u) and u not in seen:
            seen.add(u)
            clean.append(u)
    print(f"Pages to send: {len(clean)}")
    if not clean:
        return 0
    if dry:
        for u in clean[:20]:
            print("   ", u)
        print("Dry run: nothing sent.")
        return 0

    failed = False
    for i in range(0, len(clean), BATCH):
        chunk = clean[i:i + BATCH]
        payload = json.dumps({"host": HOST, "key": KEY, "keyLocation": KEY_LOCATION,
                              "urlList": chunk}).encode("utf-8")
        req = urllib.request.Request(ENDPOINT, data=payload, method="POST", headers={
            "Content-Type": "application/json; charset=utf-8", "User-Agent": UA})
        try:
            with urllib.request.urlopen(req, timeout=60) as r:
                code, answer = r.status, r.read(500)
        except urllib.error.HTTPError as e:
            code, answer = e.code, e.read(500)
        meaning = {200: "accepted", 202: "accepted, key check pending", 400: "bad request",
                   403: "key not valid", 422: "addresses or key do not match the site",
                   429: "too many requests"}.get(code, "unexpected")
        print(f"Sent {len(chunk)} pages to {ENDPOINT}: HTTP {code} ({meaning})")
        text = answer.decode("utf-8", "replace").strip()
        if text:
            print("  Answer:", text[:500])
        if code not in (200, 202):
            failed = True
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
