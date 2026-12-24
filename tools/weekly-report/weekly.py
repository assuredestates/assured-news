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

    change = ""
    if old:
        change = " Compared with last week, homes for sale: {}. Homes under offer: {}.".format(
            moved(everything["for_sale"], old["all"]["for_sale"]), moved(everything["under_offer"], old["all"]["under_offer"]))
    head = ["Town", "For sale", "Share under offer", "Months of stock"]
    if old:
        head.insert(2, "On last week")
    rows = []
    for s in rank:
        t = towns[s]
        r = ["[{}](/house-prices/{})".format(name(s), s), "{:,}".format(t["for_sale"]),
             "{}%".format(t["offer_pct"]), "{:.1f}".format(t["months"])]
        if old:
            r.insert(2, moved(t["for_sale"], old["towns"][s]["for_sale"]).capitalize())
        rows.append(r)

    ranked_codes = sorted((c for c in codes if codes[c][0] + codes[c][1] >= 100),
                          key=lambda c: -codes[c][1] / (codes[c][0] + codes[c][1]))
    share = lambda c: round(100 * codes[c][1] / (codes[c][0] + codes[c][1]))
    places = {d["d"]: d["name"] for s in TOWNS for d in json.loads((news.REPORTS / "town" / (s + ".json")).read_text())["dists"]}
    line = lambda c: "[{}, {}](/house-prices/{}): {}%".format(c, places[c], c.lower(), share(c))

    sections = [{"id": "week", "heading": "The market this week", "blocks": [
        {"p": "On {} we counted **{:,} homes for sale** across the {} postcodes we follow in eight towns and cities, with another {:,} under offer. So {}% of the homes on the market have a buyer.{}".format(
            long_date(day), everything["for_sale"], N_CODES, everything["under_offer"], everything["offer_pct"], change)},
        {"p": "**{}** has the largest share under offer at {}%, and {} the smallest at {}%. At the current pace it would take {:.1f} months to sell every home now for sale in {}, against {:.1f} months in {}.".format(
            name(top), towns[top]["offer_pct"], name(low), towns[low]["offer_pct"], towns[fast]["months"], name(fast), towns[slow]["months"], name(slow))},
        {"table": {"head": head, "rows": rows}},
        {"note": "Under offer means a sale has been agreed but not completed. Months of stock is the number of homes for sale divided by the average number sold each month: the lower it is, the faster homes are selling. The Birmingham figures cover its eight busiest postcodes, not the whole city.", "title": "How to read the table"},
    ]}]
    sections.append({"id": "postcodes", "heading": "Where homes are finding buyers", "blocks": [
        {"p": "Towns hide big differences. These are the five postcodes with the largest share of homes under offer this week, and the five with the smallest, counting only postcodes with at least 100 homes on the market."},
        {"p": "**Largest share under offer**"},
        {"list": [line(c) for c in ranked_codes[:5]]},
        {"p": "**Smallest share under offer**"},
        {"list": [line(c) for c in ranked_codes[::-1][:5]]},
    ]})
    mrow = lambda label, k: [label, "{:.2f}%".format(m[k][0]), signed2(m[k][1]), signed2(m[k][2])]
    sections.append({"id": "mortgages", "heading": "Mortgage rates this week", "blocks": [
        {"p": week["mortgage_text"]},
        {"table": {"head": ["Average fixed rate", long_date(dt.date.fromisoformat(m["date"])), "Change on the week", "Change on the year"],
                   "rows": [mrow("Two-year", "two"), mrow("Five-year", "five"),
                            mrow("Two-year, 10% deposit", "two_90"), mrow("Two-year, 40% deposit", "two_60")]}},
    ]})

    f = json.loads((news.REPORTS / "town" / (week["focus"] + ".json")).read_text())
    y, mo, _ = news.ymd(f["latest"])
    upto = "{} {}".format(news.MONTHS[mo - 1], y)
    types = [x for x in f["types"] if x["n"] >= 20]
    sections.append({"id": "focus", "heading": "Town in focus: " + f["name"], "blocks": [
        {"p": "Homes in {n} sold for a typical price of **{p}** in the 12 months to the end of {u}, {c} on the year before, across {k:,} sales recorded by HM Land Registry.".format(
            n=f["name"], p=gbp(f["med"]), u=upto, c=pct(f["chg"]), k=f["n"])},
        {"table": {"head": ["Type of home", "Typical sold price", "Change in a year", "Sales"],
                   "rows": [[news.TYPE[x["t"]], gbp(x["med"]), signed(x["chg"]), "{:,}".format(x["n"])] for x in types]}},
        {"p": week["focus_text"] + " The [full {} report](/house-prices/{}) has the charts and street prices.".format(f["name"], week["focus"])},
    ]})
    sections.append({"id": "selling", "heading": "What it means if you are selling", "blocks": [
        {"list": week["selling"]},
        {"p": "Start with an [instant valuation](/instant-valuation), or [book a free visit](/sell#form) and we will give you a figure based on what has sold near you."},
    ]})

    slug = "midlands-property-market-report-{}-{}-{}".format(day.day, news.MONTHS[day.month - 1].lower(), day.year)
    art = {
        "slug": slug,
        "title": "Midlands property market report: " + long_date(day),
        "seo_title": "Midlands property market report: " + long_date(day),
        "description": "Homes for sale, share under offer and mortgage rates in Stoke-on-Trent, Birmingham, Wolverhampton and five more towns. Week of {}.".format(long_date(day)),
        "area": "Staffordshire and the Midlands", "category": "Weekly market report",
        "keyword": "Midlands property market report",
        "summary": week["summary"],
        "key_facts": [
            {"value": "{:,}".format(everything["for_sale"]), "label": "Homes for sale", "note": "{} postcodes, {}".format(N_CODES, long_date(day))},
            {"value": "{}%".format(everything["offer_pct"]), "label": "Homes under offer", "note": "Share of homes on the market"},
            {"value": name(top), "label": "Largest share under offer", "note": "{}% have a buyer".format(towns[top]["offer_pct"])},
            {"value": "{:.2f}%".format(m["two"][0]), "label": "Average two-year fixed mortgage", "note": long_date(dt.date.fromisoformat(m["date"]))},
        ],
        "sections": sections,
        "faq": [
            {"q": "Where do these figures come from?", "a": "We look up each postcode on the day shown and add the results up by town. Homes for sale, under offer and monthly sales come from PropertyData. Sold prices come from HM Land Registry, and mortgage averages from Rightmove."},
            {"q": "How often is this report published?", "a": "Every week. Each report keeps its date and is not changed afterwards, so you can compare one week with another."},
        ],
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


def signed2(c):
    return "No change" if c == 0 else ("+" if c > 0 else "-") + "{:.2f} points".format(abs(c))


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
