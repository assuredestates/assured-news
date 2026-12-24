#!/usr/bin/env python3
"""Builds the weekly market report for the news site.

Usage: python3 tools/weekly-report/weekly.py <week.json> [--publish]

<week.json> is written fresh each week and kept OUTSIDE this public repo (see README.md here).
It holds the postcode counts, the mortgage averages and the few paragraphs written by hand.
The script adds the postcodes up by town, compares them with last week's totals and writes
  articles/midlands-property-market-report-<day>-<month>-<year>.json
  site-data/weekly/<date>.json   (our own town totals only, for next week's comparison)
--publish also puts the report at the front of "articles" in index.json.
"""
import datetime as dt
import importlib.util
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
WEEKLY = ROOT / "site-data" / "weekly"
spec = importlib.util.spec_from_file_location("news", ROOT / "tools" / "sold-prices" / "news.py")
news = importlib.util.module_from_spec(spec)
spec.loader.exec_module(news)
gbp, pct, signed = news.gbp, news.pct, news.signed

# The postcodes we follow. Every core postcode of each town in our price reports,
# except Birmingham, where it is the eight with the most sales in the last 12 months.
TOWNS = {
    "stoke-on-trent": ("Stoke-on-Trent", ["ST1", "ST2", "ST3", "ST4", "ST6"]),
    "newcastle-under-lyme": ("Newcastle-under-Lyme", ["ST5"]),
    "stafford": ("Stafford", ["ST16", "ST17", "ST18"]),
    "wolverhampton": ("Wolverhampton", ["WV1", "WV2", "WV3", "WV4", "WV6", "WV9", "WV10", "WV11"]),
    "walsall": ("Walsall", ["WS1", "WS2", "WS3", "WS4", "WS5"]),
    "birmingham": ("Birmingham", ["B14", "B23", "B26", "B28", "B30", "B31", "B36", "B44"]),
    "solihull": ("Solihull", ["B90", "B91", "B92", "B93", "B94"]),
    "coventry": ("Coventry", ["CV1", "CV2", "CV3", "CV4", "CV5", "CV6"]),
}
N_CODES = sum(len(c) for _, c in TOWNS.values())


def long_date(d):
    return "{} {} {}".format(d.day, news.MONTHS[d.month - 1], d.year)


def total(rows):
    sale, offer, sales = (sum(r[i] for r in rows) for i in range(3))
    return {"for_sale": sale, "under_offer": offer, "sales_month": sales,
            "offer_pct": round(100 * offer / (sale + offer)), "months": round(sale / sales, 1)}


def moved(now, before):
    if now == before:
        return "no change"
    return "{} {:,}".format("up" if now > before else "down", abs(now - before))


def build(week):
    day = dt.date.fromisoformat(week["date"])
    codes = week["postcodes"]
    missing = [c for _, cs in TOWNS.values() for c in cs if c not in codes]
    if missing:
        sys.exit("Missing postcodes: " + ", ".join(missing))
    towns = {s: total([codes[c] for c in cs]) for s, (_, cs) in TOWNS.items()}
    everything = total([codes[c] for _, cs in TOWNS.values() for c in cs])
    snap = {"date": week["date"], "all": everything, "towns": towns}

    # Last week's totals, only if they really are about a week old.
    old = None
    for f in sorted(WEEKLY.glob("*.json"), reverse=True):
        gap = (day - dt.date.fromisoformat(f.stem)).days
        if gap >= 5:
            old = json.loads(f.read_text()) if gap <= 9 else None
            break

    name = lambda s: TOWNS[s][0]
    rank = sorted(towns, key=lambda s: -towns[s]["offer_pct"])
    top, low = rank[0], rank[-1]
    fast = min(towns, key=lambda s: towns[s]["months"])
    slow = max(towns, key=lambda s: towns[s]["months"])
    m = week["mortgage"]
    head = week["headings"]

    def bar(label, value, text, href=None, hi=False, note=None):
        r = {"label": label, "value": value, "text": text}
        if href:
            r["href"] = href
        if hi:
            r["hi"] = True
        if note:
            r["note"] = note
        return r

    # Each chart carries a plain list as well: the site draws the chart, anything older shows the list.
    def chart(rows, title=None, note=None):
        c = {"rows": rows}
        if title:
            c["title"] = title
        if note:
            c["note"] = note
        return c
    as_list = lambda c: [(("[{}]({})".format(r["label"], r["href"])) if "href" in r else r["label"]) + ": " + r["text"]
                         + (" ({})".format(r["note"]) if "note" in r else "") for r in c["rows"]]

    lead = "**{:,} homes** are for sale in the {} postcodes we follow. Another {:,} have a buyer.".format(
        everything["for_sale"], N_CODES, everything["under_offer"])
    if old:
        lead += " Compared with last week, homes for sale: {}. Homes with a buyer: {}.".format(
            moved(everything["for_sale"], old["all"]["for_sale"]), moved(everything["under_offer"], old["all"]["under_offer"]))

    town_chart = chart([bar(name(s), towns[s]["offer_pct"], "{}%".format(towns[s]["offer_pct"]), "/house-prices/" + s, s == top) for s in rank],
                       note="Share of homes on the market that are under offer. Birmingham is its eight busiest postcodes.")

    ranked_codes = sorted((c for c in codes if codes[c][0] + codes[c][1] >= 100),
                          key=lambda c: -codes[c][1] / (codes[c][0] + codes[c][1]))
    share = lambda c: round(100 * codes[c][1] / (codes[c][0] + codes[c][1]))
    places = {d["d"]: d["name"] for s in TOWNS for d in json.loads((news.REPORTS / "town" / (s + ".json")).read_text())["dists"]}
    code_bar = lambda c, hi: bar("{} {}".format(c, places[c]), share(c), "{}%".format(share(c)), "/house-prices/" + c.lower(), hi)
    hot = chart([code_bar(c, True) for c in ranked_codes[:3]], "Busiest")
    cold = chart([code_bar(c, False) for c in ranked_codes[::-1][:3]], "Quietest")
    scale = max(r["value"] for r in hot["rows"])
    hot["max"] = cold["max"] = scale

    # What the average two-year fix costs a month on a 200,000 repayment loan over 25 years, now and a year ago.
    def monthly(rate, loan=200000, years=25):
        i = rate / 1200
        return loan * i / (1 - (1 + i) ** (-12 * years))
    now_pay, then_pay = monthly(m["two"][0]), monthly(round(m["two"][0] - m["two"][2], 2))

    f = json.loads((news.REPORTS / "town" / (week["focus"] + ".json")).read_text())
    y, mo, _ = news.ymd(f["latest"])
    upto = "{} {}".format(news.MONTHS[mo - 1], y)
    types = sorted((x for x in f["types"] if x["n"] >= 20), key=lambda x: -x["med"])
    focus = chart([bar(news.TYPE[x["t"]], x["med"], gbp(x["med"]), None, False, signed(x["chg"]) + " in a year") for x in types],
                  note="Typical sold prices, 12 months to the end of {}, HM Land Registry.{}".format(
                      upto, " " + week["focus_note"] if week.get("focus_note") else ""))

    sections = [
        {"id": "week", "heading": head["towns"], "blocks": [
            {"p": lead}, {"list": as_list(town_chart), "bars": [town_chart]}]},
        {"id": "speed", "heading": head["speed"], "blocks": [
            {"p": "**{}** is quickest: about {:.1f} months to sell everything now for sale. **{}** is slowest, at {:.1f} months.".format(
                name(fast), towns[fast]["months"], name(slow), towns[slow]["months"]),
             "stats": [{"value": "{:.1f}".format(towns[fast]["months"]), "label": "months in {}, the quickest".format(name(fast)), "hi": True},
                       {"value": "{:.1f}".format(towns[slow]["months"]), "label": "months in {}, the slowest".format(name(slow))}],
             "note_text": "How long it would take to sell every home now for sale at the current pace."}]},
        {"id": "postcodes", "heading": head["postcodes"], "blocks": [
            {"list": ["Busiest: " + ", ".join(as_list(hot)), "Quietest: " + ", ".join(as_list(cold))], "bars": [hot, cold]}]},
        {"id": "mortgages", "heading": head["mortgages"].replace("{gap}", gbp(round(now_pay) - round(then_pay))), "blocks": [
            {"p": "A £200,000 mortgage at the average two-year fixed rate costs about **{} a month**, against {} a year ago.".format(gbp(now_pay), gbp(then_pay)),
             "stats": [{"value": gbp(now_pay), "label": "a month now, at {:.2f}%".format(m["two"][0]), "hi": True},
                       {"value": gbp(then_pay), "label": "a month a year ago, at {:.2f}%".format(m["two"][0] - m["two"][2])}],
             "note_text": "£200,000 repayment mortgage over 25 years, at the average two-year fixed rate."},
            {"p": week["mortgage_text"]}]},
        {"id": "focus", "heading": head["focus"], "blocks": [
            {"p": "**Town in focus.** The typical home sold for **{}**, {} in a year. [See the full report](/house-prices/{}).".format(gbp(f["med"]), pct(f["chg"]), week["focus"])},
            {"list": as_list(focus), "bars": [focus]}]},
        {"id": "selling", "heading": head["selling"], "blocks": [
            {"list": week["selling"]},
            {"p": "[Get an instant valuation](/instant-valuation) or [book a free visit](/sell#form)."}]},
    ]

    slug = "midlands-property-market-report-{}-{}-{}".format(day.day, news.MONTHS[day.month - 1].lower(), day.year)
    art = {
        "slug": slug,
        "report": True,
        "title": week["headline"],
        "seo_title": "Midlands property market report: " + long_date(day),
        "description": "Homes for sale, share under offer and mortgage rates in Stoke-on-Trent, Birmingham, Wolverhampton and five more towns. Week of {}.".format(long_date(day)),
        "area": "Staffordshire and the Midlands", "category": "Weekly market report",
        "keyword": "Midlands property market report",
        "summary": week["summary"],
        "sections": sections,
        "related": [{"title": "House prices by town and postcode", "href": "/market-reports"},
                    {"title": "{} house price report".format(f["name"]), "href": "/house-prices/" + week["focus"]},
                    {"title": "Instant valuation", "href": "/instant-valuation"},
                    {"title": "This week's property news", "href": "/news"}],
        "sources": [
            {"name": "PropertyData: homes for sale, under offer and monthly sales by postcode, looked up " + long_date(day), "url": "https://propertydata.co.uk/", "date": week["date"]},
            {"name": "Rightmove: current UK mortgage rates", "url": "https://www.rightmove.co.uk/mortgages/guides/mortgage-rates/current-uk-mortgage-rates/", "date": m["date"]},
            {"name": "HM Land Registry: Price Paid Data to the end of {} (Crown copyright, Open Government Licence v3.0)".format(upto), "url": "https://www.gov.uk/government/statistical-data-sets/price-paid-data-downloads"},
        ] + week.get("sources", []),
        "publish_at": week["publish_at"],
    }
    if top in news.PHOTO:
        pid, alt = news.PHOTO[top]
        art["image"] = {"url": "https://images.unsplash.com/photo-{}?w=1600&q=75&auto=format&fit=crop".format(pid), "alt": alt}
    return art, snap


if __name__ == "__main__":
    week = json.loads(Path(sys.argv[1]).read_text())
    art, snap = build(week)
    dump = lambda p, o: p.write_text(json.dumps(o, ensure_ascii=False, indent=1) + "\n")
    WEEKLY.mkdir(parents=True, exist_ok=True)
    dump(ROOT / "articles" / (art["slug"] + ".json"), art)
    dump(WEEKLY / (week["date"] + ".json"), snap)
    if "--publish" in sys.argv:
        p = ROOT / "index.json"
        idx = json.loads(p.read_text())
        stamp = dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        idx["articles"] = [{"slug": art["slug"], "updated": stamp}] + [a for a in idx["articles"] if a["slug"] != art["slug"]]
        dump(p, idx)
    print(art["slug"])
    print(json.dumps(snap, indent=1))
