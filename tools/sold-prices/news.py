#!/usr/bin/env python3
"""Writes a monthly house price news post for a town from the report data.

Usage: python3 tools/sold-prices/news.py <town-slug> [more slugs] [--out DIR]

It reads site-data/reports/town/<slug>.json (built by reports.py from HM Land
Registry Price Paid Data) and writes articles/<slug>-house-prices-<month>-<year>.json
in the format the assured-news site accepts (check with tools/validate.mjs).

Without --publish it does NOT touch index.json, so nothing goes live.
With --publish it marks each post to publish straight away and adds it to the
front of the "articles" list in index.json (the "editions" list is never touched).
The towns approved for a monthly post are in MONTHLY below (--monthly uses them).
Every figure in the post comes from the report data. No fee figure is written.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
REPORTS = ROOT / "site-data" / "reports"
MONTHS = ["January", "February", "March", "April", "May", "June", "July",
          "August", "September", "October", "November", "December"]
TYPE = {"D": "Detached", "S": "Semi-detached", "T": "Terraced", "F": "Flats"}
TYPE_ONE = {"D": "detached house", "S": "semi-detached house", "T": "terraced house", "F": "flat"}

# A real photo of the town (the site's own list, no credit shown).
PHOTO = {
    "stoke-on-trent": ("1584132214649-86e5d5f185c9", "Red-brick terraced houses on Tunstall Road, Burslem, Stoke-on-Trent"),
    "birmingham": ("1719669753130-38c2245c014b", "Narrowboats in the canal basin near Brindleyplace, central Birmingham"),
    "wolverhampton": ("1706608936557-58e29826a511", "A West Midlands Metro tram at Wolverhampton railway station"),
    "coventry": ("1597585444434-9d80cad08290", "The Gothic tower of Coventry Cathedral framed by green leaves"),
    "solihull": ("1697055783300-c9b593501aa7", "Solihull town centre from the air, with a church spire among autumn trees"),
    "walsall": ("1653478344992-f6766a5c985f", "Victorian red-brick buildings in Walsall"),
    "stafford": ("1682627251313-647981b6c333", "Shugborough Hall and its formal garden, just outside Stafford"),
    "staffordshire": ("1629845964841-7e4287c36c71", "Green farmland and hills seen from Thor's Cave in the Staffordshire Moorlands"),
}


# Approved by the owner on 20 Dec 2026: one post a month for these eight places.
MONTHLY = ["stoke-on-trent", "birmingham", "wolverhampton", "coventry", "solihull", "walsall", "stafford", "staffordshire"]


def gbp(n):
    return "£{:,.0f}".format(n)


def pct(c):
    if c is None:
        return "no change figure"
    if abs(c) < 0.05:
        return "no change"
    return ("up " if c > 0 else "down ") + "{:.1f}%".format(abs(c))


def signed(c):
    if c is None:
        return "n/a"
    return ("+" if c > 0 else "") + "{:.1f}%".format(c)


def ymd(d):
    d = str(d)
    return int(d[:4]), int(d[4:6]), int(d[6:8])


def build(slug, today):
    t = json.loads((REPORTS / "town" / (slug + ".json")).read_text())
    name = t["name"]
    y, m, _ = ymd(t["latest"])
    to = "{} {}".format(MONTHS[m - 1], y)
    ty, tm = int(today[:4]), int(today[5:7])
    issue = "{} {}".format(MONTHS[tm - 1], ty)
    core = [d for d in t["dists"] if d.get("core")] or t["dists"]
    core = [d for d in core if d["n"] >= 30]
    up = sorted([d for d in core if d["chg"] is not None], key=lambda d: -d["chg"])
    types = [x for x in t["types"] if x["n"] >= 20]
    best_t = max(types, key=lambda x: x["chg"] if x["chg"] is not None else -99)
    worst_t = min(types, key=lambda x: x["chg"] if x["chg"] is not None else 99)
    done = [q for q in t["quarters"] if not q["part"]]
    report = "/house-prices/" + slug

    summary = (
        "The typical home in {name} sold for {med} in the 12 months to the end of {to}, {chg} on the year before, "
        "across {n:,} recorded sales. Here is what changed by postcode and by type of home, the latest sales to be "
        "registered, and what it means if you are thinking of selling."
    ).format(name=name, med=gbp(t["med"]), to=to, chg=pct(t["chg"]), n=t["n"])

    facts = [
        {"value": gbp(t["med"]), "label": "Typical sold price in " + name, "note": "12 months to the end of " + to},
        {"value": pct(t["chg"]).capitalize(), "label": "Change on the year before", "note": "From " + gbp(t["prev"])},
        {"value": "{:,}".format(t["n"]), "label": "Sales recorded", "note": "HM Land Registry, 12 months"},
    ]
    if up:
        facts.append({"value": up[0]["d"], "label": "Postcode with the biggest rise",
                      "note": "{}, {}".format(up[0]["name"], pct(up[0]["chg"]))})

    sections = []
    headline = [
        {"p": "Homes in {name} sold for a typical price of **{med}** in the 12 months to the end of {to}. A year earlier the figure was {prev}, so prices are {chg}. The typical price here is the middle one: half of homes sold for more and half for less, which stops a few very dear or very cheap sales from skewing it.".format(
            name=name, med=gbp(t["med"]), to=to, prev=gbp(t["prev"]), chg=pct(t["chg"]))},
        {"p": "These figures count every sale that HM Land Registry has recorded in {area}. Our [full {name} house price report]({report}) has the charts, every postcode and how many homes are for sale right now.".format(
            area=", ".join(d["d"] for d in core) if len(core) <= 8 else "the {} postcodes we count as {}".format(len(core), name), name=name, report=report)},
    ]
    sections.append({"id": "headline", "heading": "The headline for " + issue, "blocks": headline})

    ranked = sorted(core, key=lambda d: -(d["chg"] or 0))
    many = len(ranked) > 10
    shown = ranked[:5] + ranked[-5:] if many else ranked
    rows = [[d["d"] + " " + d["name"], gbp(d["med"]), signed(d["chg"]), "{:,}".format(d["n"])] for d in shown]
    pc_blocks = []
    if len(up) >= 2:
        hi, lo = up[0], up[-1]
        # Say "rose most" or "fell most" only when that is what happened: in a year
        # when every postcode fell, the best one "fell least", and the other way round.
        def moved(d, top):
            c = d["chg"]
            if abs(c) < 0.05:
                return "was level at a typical {}".format(gbp(d["med"])) if top else "was level at {}".format(gbp(d["med"]))
            verb = ("rose most" if c > 0 else "fell least") if top else ("fell most" if c < 0 else "rose least")
            return "{}, {} to {}{}".format(verb, pct(c), "a typical " if top else "", gbp(d["med"]))
        pc_blocks.append({"p": "The picture is not the same across {name}. **{hd} ({hn})** {hv}. At the other end, **{ld} ({ln})** {lv}.".format(
            name=name, hd=hi["d"], hn=hi["name"], hv=moved(hi, True), ld=lo["d"], ln=lo["name"], lv=moved(lo, False))})
    pc_blocks.append({"table": {"head": ["Postcode", "Typical price", "Change in a year", "Sales"], "rows": rows}})
    if any(abs(d["chg"] or 0) >= 12 for d in shown):
        pc_blocks.append({"note": "A very big rise or fall in one postcode usually means a different mix of homes sold, such as a block of new flats or a few large houses, not that every home there changed in value by that much.", "title": "Why some postcodes swing so far"})
    if many:
        pc_blocks.append({"p": "The table shows the five postcodes that rose most and the five that did least well, out of {} with enough sales to count. All of them are in the [full {} report]({}), each with its own street-by-street prices.".format(len(ranked), name, report)})
    else:
        pc_blocks.append({"p": "Each postcode has its own report with street-by-street prices: " + ", ".join(
            "[{}](/house-prices/{})".format(d["d"], d["d"].lower()) for d in core) + "."})
    sections.append({"id": "postcodes", "heading": "Which postcodes rose and which fell", "blocks": pc_blocks})

    t_blocks = [{"table": {"head": ["Type of home", "Typical price", "Change in a year", "Sales"],
                           "rows": [[TYPE[x["t"]], gbp(x["med"]), signed(x["chg"]), "{:,}".format(x["n"])] for x in types]}}]
    if best_t is not worst_t:
        t_blocks.insert(0, {"p": "By type, {b} did best, {bc} to a typical {bm}. {w} did least well, {wc} at {wm}.".format(
            b=TYPE[best_t["t"]].lower() if best_t["t"] == "F" else TYPE[best_t["t"]].lower() + " homes", bc=pct(best_t["chg"]), bm=gbp(best_t["med"]),
            w=(TYPE[worst_t["t"]] if worst_t["t"] == "F" else TYPE[worst_t["t"]] + " homes"), wc=pct(worst_t["chg"]), wm=gbp(worst_t["med"]))})
    small = [x for x in t["types"] if x["n"] < 100 and x["n"] >= 20]
    if small:
        t_blocks.append({"note": "{} had only {} sales in the year, so that figure can swing more than the others.".format(
            TYPE[small[0]["t"]], small[0]["n"]), "title": "Read small numbers with care"})
    sections.append({"id": "types", "heading": "Prices by type of home", "blocks": t_blocks})

    if len(done) >= 4:
        q_rows = [["{} {} {}".format(["January to March", "April to June", "July to September", "October to December"][q["q"] - 1], q["y"], ""), gbp(q["med"]), "{:,}".format(q["n"])] for q in done[-5:]]
        q_rows = [[r[0].strip(), r[1], r[2]] for r in q_rows]
        sections.append({"id": "quarters", "heading": "Quarter by quarter", "blocks": [
            {"table": {"head": ["Quarter", "Typical price", "Sales recorded so far"], "rows": q_rows}},
            {"note": "Sales take weeks or months to reach HM Land Registry after completion, so the latest quarters always look quieter than they were. Their sales counts will rise as more are registered.", "title": "Why recent quarters look quiet"},
        ]})

    rec = t["recent"][:8]
    if rec:
        r_rows = []
        for r in rec:
            ry, rm, _ = ymd(r["date"])
            r_rows.append(["{} {}".format(MONTHS[rm - 1], ry), r["street"] + ", " + r["d"], TYPE_ONE[r["t"]].capitalize(), gbp(r["price"])])
        sections.append({"id": "latest", "heading": "The latest sales to be registered", "blocks": [
            {"table": {"head": ["Month", "Street", "Type", "Sold for"], "rows": r_rows}},
            {"p": "We show the street, never the house number. Many streets have their own page of sold prices, linked from each postcode report."},
        ]})

    sections.append({"id": "selling", "heading": "What this means if you are selling", "blocks": [
        {"list": [
            "One typical price for the whole area can be well out for your street. Start with the [sold prices in your own postcode]({}) and then your own street.".format(report),
            "Buyers and their lenders look at recent sold prices nearby, so price against those, not against asking prices.",
            "Our [instant valuation](/instant-valuation) gives a first figure from sales within a quarter of a mile. A visit in person is still the accurate way, and ours is free.",
        ]},
        {"p": "We sell homes in {name} by estate agency and, from our first auction around mid 2027, at auction. You can [book a free valuation](/sell#form) or [compare the two routes](/which-route).".format(name=name)},
    ]})

    faq = [
        {"q": "What is the average house price in {} in {}?".format(name, issue),
         "a": "The typical (median) sold price was {} in the 12 months to the end of {}, based on {:,} sales recorded by HM Land Registry. That is {} on the year before.".format(gbp(t["med"]), to, t["n"], pct(t["chg"]))},
        {"q": "Are house prices in {} going up or down?".format(name),
         "a": "Over the last year they are {}. It varies by postcode: {}.".format(
             pct(t["chg"]), "; ".join("{} is {}".format(d["d"], pct(d["chg"])) for d in (up[:3] + up[-1:] if len(up) > 5 else up)) if up else "see the table above")},
        {"q": "Why do your figures stop at {}?".format(to),
         "a": "HM Land Registry publishes sales a month or more after they complete, and some take longer to be registered. We update our figures every month as new sales are published."},
    ]

    art = {
        "slug": "{}-house-prices-{}-{}".format(slug, MONTHS[tm - 1].lower(), ty),
        "title": "{} house prices: {} update".format(name, issue),
        "seo_title": "{} house prices: {} update".format(name, issue),
        "description": "{name} house prices, {issue}: typical sold price {med}, {chg} in a year. Which postcodes rose or fell, prices by type and the latest sales.".format(
            name=name, issue=issue, med=gbp(t["med"]), chg=pct(t["chg"]))[:170],
        "area": name,
        "category": "Market update",
        "keyword": "{} house prices {}".format(name, issue),
        "summary": summary,
        "key_facts": facts,
        "sections": sections,
        "faq": faq,
        "related": [
            {"title": name + " house price report", "href": report},
            {"title": "House valuation in " + name, "href": "/house-valuation-" + slug},
            {"title": "All market reports", "href": "/market-reports"},
            {"title": "Instant valuation", "href": "/instant-valuation"},
        ],
        "sources": [
            {"name": "HM Land Registry: Price Paid Data, sales registered to the end of {} (contains HM Land Registry data, Crown copyright, Open Government Licence v3.0)".format(to)[:160],
             "url": "https://www.gov.uk/government/statistical-data-sets/price-paid-data-downloads"},
        ],
        "auto_publish": False,
    }
    if slug in PHOTO:
        pid, alt = PHOTO[slug]
        art["image"] = {"url": "https://images.unsplash.com/photo-{}?w=1600&q=75&auto=format&fit=crop".format(pid), "alt": alt}
    return art


def main():
    args = sys.argv[1:]
    out = ROOT / "articles"
    publish = "--publish" in args
    if "--out" in args:
        i = args.index("--out")
        out = Path(args[i + 1])
        del args[i:i + 2]
    slugs = [x for x in args if not x.startswith("--")]
    if "--monthly" in args:
        slugs = MONTHLY
    index = json.loads((REPORTS / "index.json").read_text())
    today = index.get("built") or json.loads((REPORTS / "town" / (slugs[0] + ".json")).read_text())["built"]
    out.mkdir(parents=True, exist_ok=True)
    made = []
    for slug in slugs:
        art = build(slug, today)
        if publish:
            del art["auto_publish"]
            art["publish_now"] = True
        p = out / (art["slug"] + ".json")
        p.write_text(json.dumps(art, indent=1, ensure_ascii=False) + "\n")
        made.append(art["slug"])
        print(p)
    if publish:
        ip = ROOT / "index.json"
        feed = json.loads(ip.read_text())
        have = {a["slug"] for a in feed.get("articles", [])}
        stamp = today + "T06:00:00Z"
        new = [{"slug": s, "updated": stamp} for s in made if s not in have]
        feed["articles"] = new + feed.get("articles", [])
        ip.write_text(json.dumps(feed, indent=1) + "\n")
        print("index.json: added", len(new))


if __name__ == "__main__":
    main()
