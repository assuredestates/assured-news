#!/usr/bin/env python3
"""Area facts for our pages, rebuilt monthly by .github/workflows/area-data.yml.

  site-data/area/schools/<DISTRICT>.json  open schools in each postcode district we cover
      (Get Information about Schools, Department for Education, Open Government Licence)
  site-data/area/flood/<DISTRICT>.json    homes in areas at risk of flooding from rivers and the sea, per postcode
      (Environment Agency "Risk of Flooding from Rivers and Sea: postcodes in areas at risk", Open Government Licence)
  site-data/area/stations.json            train stations and tram stops in and around the counties we cover
      (NaPTAN, Department for Transport, Open Government Licence)
  site-data/area/air.json                 yearly fine-particle pollution (PM2.5) per council and for England
      (DEFRA modelling, published by OHID Fingertips, Open Government Licence)
  Ofsted results are added to the schools files ("o" per school, by URN)
      (Ofsted monthly management information, latest inspections of state-funded schools, Open Government Licence)
  site-data/area/nhs.json                 GP practices and NHS dental practices, with their position
      (NHS Organisation Data Service epraccur/egdpprac, Open Government Licence; postcodes.io, ONS Postcode Directory)
  site-data/area/childcare.json           nurseries and pre-schools (group settings only, no childminders) with their
      latest Ofsted result (Ofsted childcare providers and inspections, twice a year, Open Government Licence)
  site-data/area/results.json             GCSE and SATs results per state school, by URN, with its place in England
      (Department for Education performance tables via explore-education-statistics, Open Government Licence)
  site-data/area/places.json              supermarkets, pharmacies, pubs and named parks
      (OpenStreetMap county extracts from Geofabrik, (c) OpenStreetMap contributors, Open Database Licence; needs
      `pip install osmium`; see site-data/area/PLACES-LICENCE.md)

Only postcode districts listed in site-data/reports/index.json are written.
  python3 tools/area-data/build.py [--inspect] [schools] [flood] [stations] [ofsted] [air] [nhs] [childcare] [places] [bus] [food] [surface] [results]
"""
import csv, io, json, os, re, sys, time, zipfile, datetime, urllib.error, urllib.parse, urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
OUT = os.path.join(ROOT, "site-data", "area")
UA = {"User-Agent": "Mozilla/5.0 (compatible; AssuredEstatesData/1.0; +https://assuredestates.co.uk)"}
GIAS = "https://ea-edubase-api-prod.azurewebsites.net/edubase/downloads/public/edubasealldata{d}.csv"
ROFRS = ("https://environment.data.gov.uk/api/file/download?fileDataSetId=97781741-2982-4802-af2e-313fe3fd8f7e"
         "&fileName=RoFRS_Postcodes_in_Areas_at_Risk.zip")
INSPECT = "--inspect" in sys.argv


def get(url, timeout=300):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def districts():
    idx = json.load(open(os.path.join(ROOT, "site-data", "reports", "index.json")))
    return sorted({d["d"] for d in idx["districts"]})


def outward(pc):
    pc = re.sub(r"\s+", "", (pc or "").upper())
    return pc[:-3] if len(pc) >= 5 else ""


def norm_pc(pc):
    pc = re.sub(r"\s+", "", (pc or "").upper())
    return (pc[:-3] + " " + pc[-3:]) if len(pc) >= 5 else ""


def write(kind, d, obj):
    os.makedirs(os.path.join(OUT, kind), exist_ok=True)
    with open(os.path.join(OUT, kind, d + ".json"), "w") as f:
        json.dump(obj, f, separators=(",", ":"), ensure_ascii=False, sort_keys=True)


# ---------- Schools ----------
PHASE = {"Primary": "P", "Secondary": "S", "All-through": "A", "16 plus": "16", "Middle deemed primary": "P",
         "Middle deemed secondary": "S", "Nursery": "N", "Not applicable": ""}
SKIP_TYPES = re.compile(r"children's centre|higher education|further education|online|welsh|offshore|"
                        r"service children|secure unit|miscellaneous|institution funded|british schools overseas", re.I)


def group(type_group, type_name):
    t = (type_group or "") + " " + (type_name or "")
    if re.search(r"independent", t, re.I): return "Independent"
    if re.search(r"special", t, re.I): return "Special"
    if re.search(r"free school", t, re.I): return "Free school"
    if re.search(r"academ", t, re.I): return "Academy"
    if re.search(r"local authority|community|voluntary|foundation", t, re.I): return "Council"
    if re.search(r"pupil referral|alternative", t, re.I): return "Alternative"
    return (type_group or type_name or "").strip()


def schools(dset):
    today = datetime.date.today()
    raw = None
    for back in range(0, 10):
        day = (today - datetime.timedelta(days=back)).strftime("%Y%m%d")
        try:
            raw = get(GIAS.format(d=day)); print("schools file", day, len(raw)); break
        except Exception as e:
            print("schools file", day, "not found:", str(e)[:80])
    if raw is None:
        print("NO SCHOOLS FILE"); return False
    text = raw.decode("cp1252", errors="replace")
    rd = csv.DictReader(io.StringIO(text))
    cols = rd.fieldnames or []
    if INSPECT: print("GIAS columns:", cols)
    def col(*names):
        for n in names:
            for c in cols:
                if c.strip().lower() == n.lower(): return c
        return None
    C = {k: col(*v) for k, v in {
        "urn": ["URN"], "name": ["EstablishmentName"], "status": ["EstablishmentStatus (name)"],
        "type": ["TypeOfEstablishment (name)"], "group": ["EstablishmentTypeGroup (name)"],
        "phase": ["PhaseOfEducation (name)"], "lo": ["StatutoryLowAge"], "hi": ["StatutoryHighAge"],
        "gender": ["Gender (name)"], "pupils": ["NumberOfPupils"], "pc": ["Postcode"],
        "insp": ["OfstedLastInsp"], "rating": ["OfstedRating (name)"], "e": ["Easting"], "n": ["Northing"],
        "town": ["Town"], "street": ["Street"], "rel": ["ReligiousCharacter (name)"], "web": ["SchoolWebsite"],
    }.items()}
    print("GIAS mapped:", {k: bool(v) for k, v in C.items()})
    out = {d: [] for d in dset}
    n = 0
    for r in rd:
        if (r.get(C["status"]) or "").strip() not in ("Open", "Open, but proposed to close"): continue
        tname = r.get(C["type"]) or ""
        if SKIP_TYPES.search(tname): continue
        d = outward(r.get(C["pc"]))
        if d not in out: continue
        ph = PHASE.get((r.get(C["phase"]) or "").strip(), "")
        grp = group(r.get(C["group"]), tname)
        if not ph and grp not in ("Independent", "Special", "Alternative"): continue
        def num(x):
            try: return int(float(x))
            except Exception: return None
        insp = (r.get(C["insp"]) or "").strip() if C["insp"] else ""
        m = re.match(r"(\d{2})[-/](\d{2})[-/](\d{4})", insp)
        if m: insp = f"{m.group(3)}-{m.group(2)}-{m.group(1)}"
        item = {"u": num(r.get(C["urn"])), "n": (r.get(C["name"]) or "").strip(), "p": ph, "t": grp,
                "a": f"{r.get(C['lo']) or ''}-{r.get(C['hi']) or ''}".strip("-"),
                "pu": num(r.get(C["pupils"])) if C["pupils"] else None, "pc": norm_pc(r.get(C["pc"])),
                "e": num(r.get(C["e"])) if C["e"] else None, "no": num(r.get(C["n"])) if C["n"] else None}
        g = (r.get(C["gender"]) or "").strip() if C["gender"] else ""
        if g in ("Boys", "Girls"): item["g"] = g
        rel = (r.get(C["rel"]) or "").strip() if C["rel"] else ""
        if rel and rel not in ("None", "Does not apply", "Not applicable"): item["rel"] = rel
        if insp: item["insp"] = insp
        rt = (r.get(C["rating"]) or "").strip() if C["rating"] else ""
        if rt and rt not in ("Not applicable", "Not yet inspected", "Serious Weaknesses", "Special Measures"): item["r"] = rt
        out[d].append({k: v for k, v in item.items() if v not in (None, "")})
        n += 1
    built = today.isoformat()
    for d, lst in out.items():
        lst.sort(key=lambda x: ({"P": 0, "S": 1, "A": 2, "16": 3, "N": 4}.get(x.get("p", ""), 5), x["n"]))
        write("schools", d, {"built": built, "src": "gias", "schools": lst})
    print("schools written:", n, "in", sum(1 for v in out.values() if v), "districts")
    return n > 0


# ---------- Flood ----------
def flood(dset):
    try:
        raw = get(ROFRS, timeout=600)
    except Exception as e:
        print("NO FLOOD FILE:", str(e)[:120]); return False
    print("flood zip", len(raw))
    z = zipfile.ZipFile(io.BytesIO(raw))
    names = [i.filename for i in z.infolist()]
    print("flood zip files:", names[:20])
    csvs = [n for n in names if n.lower().endswith(".csv")]
    if not csvs:
        print("NO CSV IN FLOOD ZIP"); return False
    out = {d: {} for d in dset}
    cols_seen = None
    for name in csvs:
        text = z.read(name).decode("utf-8-sig", errors="replace")
        rd = csv.DictReader(io.StringIO(text))
        cols = rd.fieldnames or []
        if cols_seen is None:
            cols_seen = cols; print("flood columns:", cols)
        pcc = "PC" if "PC" in cols else next((c for c in cols if re.search(r"post ?code|pcds|pcd", c, re.I)), None)
        if not pcc: print("no postcode column in", name); continue
        # Counts per likelihood band; residential if the file splits property types.
        band_cols = {}
        for c in cols:
            lc = c.lower()
            if c == pcc: continue
            band = "h" if "high" in lc else "m" if "medium" in lc else "vl" if "very" in lc else "l" if "low" in lc else None
            if not band: continue
            kind = "res" if re.search(r"res", lc) and not re.search(r"non", lc) else "non" if re.search(r"non", lc) else "all"
            band_cols.setdefault(kind, {})[band] = c
        if INSPECT: print("band columns:", band_cols)
        if all(("RES_CNT_" + b) in cols for b in ("High", "Medium", "Low", "VeryLow")):
            use = {"h": "RES_CNT_High", "m": "RES_CNT_Medium", "l": "RES_CNT_Low", "vl": "RES_CNT_VeryLow"}
        else:
            use = band_cols.get("res") or band_cols.get("all") or {}
        print("flood uses:", use, "postcode column:", pcc)
        if not use:
            # Long format: one row per postcode and band
            bc = next((c for c in cols if re.search(r"risk|likelihood|band|prob", c, re.I)), None)
            cc = next((c for c in cols if re.search(r"count|number|props|properties|total", c, re.I) and not re.search(r"non", c, re.I)), None)
            tc = next((c for c in cols if re.search(r"type|class", c, re.I)), None)
            print("long format?", bc, cc, tc)
            for r in rd:
                d = outward(r.get(pcc))
                if d not in out: continue
                if tc and re.search(r"non", r.get(tc) or "", re.I): continue
                lv = (r.get(bc) or "").lower()
                band = "h" if "high" in lv else "m" if "medium" in lv else "vl" if "very" in lv else "l" if "low" in lv else None
                if not band: continue
                try: k = int(float(r.get(cc) or 0))
                except Exception: k = 0
                pc = norm_pc(r.get(pcc)); rec = out[d].setdefault(pc, {"h": 0, "m": 0, "l": 0, "vl": 0}); rec[band] += k
            continue
        for r in rd:
            d = outward(r.get(pcc))
            if d not in out: continue
            rec = {}
            for b, c in use.items():
                try: rec[b] = int(float(r.get(c) or 0))
                except Exception: rec[b] = 0
            pc = norm_pc(r.get(pcc))
            prev = out[d].get(pc)
            if prev:
                for b in rec: prev[b] = prev.get(b, 0) + rec[b]
            else:
                out[d][pc] = rec
    built = datetime.date.today().isoformat()
    total = 0
    for d, pcs in out.items():
        pcs = {pc: [v.get("h", 0), v.get("m", 0), v.get("l", 0), v.get("vl", 0)] for pc, v in pcs.items() if any(v.values())}
        total += len(pcs)
        sums = [sum(v[i] for v in pcs.values()) for i in range(4)]
        write("flood", d, {"built": built, "src": "rofrs", "order": ["high", "medium", "low", "very low"], "sum": sums, "pcs": pcs})
    print("flood postcodes written:", total)
    return True


# ---------- Train stations and tram stops ----------
# NaPTAN (Department for Transport, Open Government Licence): one row per stop. RLY is a railway station's access area
# (one per station), TMU a tram or metro stop's access area. Only stops in and around the counties we cover are kept.
NAPTAN = "https://naptan.api.dft.gov.uk/v1/access-nodes?dataFormat=csv"
BOX = (51.6, 53.6, -3.5, -0.8)  # south, north, west, east


def tidy_stop(name, kind):
    n = re.sub(r"\s+", " ", name or "").strip()
    if kind == "r":
        n = re.sub(r"\s+(Rail(way)? Station|Station)$", "", n, flags=re.I)
    else:
        # Only West Midlands Metro: the one tram network in the areas we cover. NaPTAN also files heritage railways
        # and other cities' trams (by platform) under the same stop type, and the site labels these "West Midlands Metro".
        if not re.search(r"\((West )?Midlands? Metro( Stop)?\)$", n, flags=re.I): return ""
        n = re.sub(r"\s*\((West )?Midlands? Metro( Stop)?\)$", "", n, flags=re.I)
    return n


def stations():
    try:
        raw = get(NAPTAN, timeout=900)
    except Exception as e:
        print("NO NAPTAN FILE:", str(e)[:120]); return False
    text = raw.decode("utf-8-sig", errors="replace")
    rd = csv.DictReader(io.StringIO(text))
    print("naptan columns:", (rd.fieldnames or [])[:40])
    keep, seen, kinds = [], set(), {}
    for r in rd:
        st = (r.get("StopType") or "").strip().upper()
        kinds[st] = kinds.get(st, 0) + 1
        kind = "r" if st == "RLY" else "t" if st == "TMU" else None
        if not kind: continue
        if re.search(r"inactive|del", r.get("Status") or "", re.I): continue
        try:
            lat, lng = float(r.get("Latitude") or "nan"), float(r.get("Longitude") or "nan")
        except ValueError:
            continue
        if not (BOX[0] <= lat <= BOX[1] and BOX[2] <= lng <= BOX[3]): continue
        name = tidy_stop(r.get("CommonName"), kind)
        if not name: continue
        key = (kind, name.lower())
        if key in seen: continue
        seen.add(key)
        keep.append([name, round(lat, 5), round(lng, 5), kind])
    if INSPECT: print("naptan stop types:", sorted(kinds.items(), key=lambda x: -x[1])[:20])
    keep.sort(key=lambda x: (x[3], x[0]))
    print("stations kept:", sum(1 for k in keep if k[3] == "r"), "rail,", sum(1 for k in keep if k[3] == "t"), "tram")
    if len([k for k in keep if k[3] == "r"]) < 50:
        print("TOO FEW STATIONS, not written"); return False
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "stations.json"), "w") as f:
        json.dump({"built": datetime.date.today().isoformat(), "src": "naptan", "s": keep}, f, separators=(",", ":"), ensure_ascii=False)
    return True


# ---------- Ofsted (latest inspection of each state-funded school) ----------
OFSTED_PAGE = "https://www.gov.uk/government/statistical-data-sets/monthly-management-information-ofsteds-school-inspections-outcomes"


def ofsted_csv():
    html = get(OFSTED_PAGE, timeout=60).decode("utf-8", errors="replace")
    links = re.findall(r'href="(https://assets\.publishing\.service\.gov\.uk/[^"]+latest_inspections[^"]+\.csv)"', html)
    if not links: print("NO OFSTED CSV LINK"); return None, ""
    print("ofsted file", links[0])
    raw = get(links[0], timeout=300)
    for enc in ("utf-8-sig", "cp1252"):
        try: return raw.decode(enc), links[0]
        except UnicodeDecodeError: pass
    return raw.decode("cp1252", errors="replace"), links[0]


OF_RC = [("Inclusion", "in"), ("Curriculum and teaching", "ct"), ("Achievement", "ac"), ("Attendance and behaviour", "ab"),
         ("Personal development and wellbeing", "pd"), ("Early years (where applicable)", "ey"),
         ("Post-16 provision (where applicable)", "p16"), ("Leadership and governance", "lg")]
OEIF_WORD = {"1": "Outstanding", "2": "Good", "3": "Requires improvement", "4": "Inadequate"}
BLANK = ("", "NULL", "Not applicable", "N/A", "Not judged", "-")


def dmy(x):
    m = re.match(r"(\d{1,2})/(\d{1,2})/(\d{4})", (x or "").strip())
    if m: return f"{m.group(3)}-{int(m.group(2)):02d}-{int(m.group(1)):02d}"
    m = re.match(r"(\d{4})-(\d{2})-(\d{2})", (x or "").strip())
    return f"{m.group(1)}-{m.group(2)}-{m.group(3)}" if m else ""


def ofsted(dset):
    """Adds each school's latest Ofsted result ("o") to the schools files, by URN. Report cards (from November 2025)
    give a grade for each area; older graded inspections give one overall grade (or, from September 2024, none)."""
    text, src = ofsted_csv()
    if not text: return False
    rd = csv.DictReader(io.StringIO(text))
    cols = set(rd.fieldnames or [])
    need = {"URN", "Inspection start date", "Latest OEIF overall effectiveness",
            "Inspection start date of latest OEIF graded inspection"} | {c for c, _ in OF_RC}
    if need - cols:
        print("OFSTED COLUMNS MISSING:", sorted(need - cols)); return False
    seen_grades, seen_sg, seen_ug = {}, {}, {}
    by = {}
    for r in rd:
        try: urn = int(r["URN"])
        except (TypeError, ValueError): continue
        v = lambda c: (r.get(c) or "").strip()
        o = {}
        rc = dmy(v("Inspection start date"))
        g = {k: v(c) for c, k in OF_RC if v(c) not in BLANK}
        if rc and g:
            o["rc"] = rc
            o["g"] = g
            for x in g.values(): seen_grades[x] = seen_grades.get(x, 0) + 1
            sg = v("Safeguarding standards")
            if sg not in BLANK: o["sg"] = sg; seen_sg[sg] = seen_sg.get(sg, 0) + 1
            if v("Does the latest full inspection relate to the URN of the current school?") == "No": o["rcp"] = 1
        od = dmy(v("Inspection start date of latest OEIF graded inspection"))
        if od:
            o["od"] = od
            oe = OEIF_WORD.get(v("Latest OEIF overall effectiveness"))
            if oe: o["oe"] = oe
            qe = OEIF_WORD.get(v("Latest OEIF quality of education"))
            if qe and not oe: o["qe"] = qe
            if v("Does the latest OEIF graded inspection relate to the URN of the current school?") == "No": o["odp"] = 1
        ud = dmy(v("Date of latest ungraded inspection"))
        uo = v("Ungraded inspection overall outcome")
        if ud and uo not in BLANK and (not od or ud > od) and (not rc or ud > rc):
            o["ud"] = ud; o["uo"] = uo; seen_ug[uo] = seen_ug.get(uo, 0) + 1
        cc = v("Most recent category of concern")
        if cc not in BLANK: o["cc"] = cc
        link = v("Web Link (opens in new window)")
        if re.match(r"https?://(www\.)?(ofsted|reports\.ofsted)\.gov\.uk/", link): o["l"] = "https://" + link.split("://", 1)[1]
        if o: by[urn] = o
    print("ofsted schools with a result:", len(by))
    print("OFSTED report card grades seen:", seen_grades)
    print("OFSTED safeguarding seen:", seen_sg)
    print("OFSTED ungraded outcomes seen:", sorted(seen_ug.items(), key=lambda x: -x[1])[:12])
    if len(by) < 10000:
        print("TOO FEW OFSTED RESULTS, not written"); return False
    merged = files = 0
    for d in dset:
        f = os.path.join(OUT, "schools", d + ".json")
        if not os.path.exists(f): continue
        obj = json.load(open(f))
        for sc in obj.get("schools", []):
            sc.pop("o", None)
            if sc.get("u") in by: sc["o"] = by[sc["u"]]; merged += 1
        obj["ofsted"] = src.rsplit("/", 1)[-1]
        write("schools", d, obj)
        files += 1
    print("ofsted merged into", merged, "schools in", files, "district files")
    return merged > 0


# ---------- Air quality (fine particles, PM2.5, yearly average per council) ----------
# DEFRA's modelled background PM2.5, as published per council by OHID Fingertips (indicator 93861, "Air pollution:
# fine particulate matter (new method - concentrations of total PM2.5)"), area type 501 = districts and unitary
# authorities from April 2023. Open Government Licence.
FT_AIR = "https://fingertips.phe.org.uk/api/all_data/csv/by_indicator_id?indicator_ids=93861&child_area_type_id=501"


def air():
    raw = get(FT_AIR, timeout=300).decode("utf-8-sig", errors="replace")
    rd = csv.DictReader(io.StringIO(raw))
    cols = rd.fieldnames or []
    if INSPECT: print("AIR columns:", cols)
    best = {}
    for r in rd:
        if (r.get("Sex") or "Persons") not in ("Persons", "") or (r.get("Category") or "").strip(): continue
        code, name = (r.get("Area Code") or "").strip(), (r.get("Area Name") or "").strip()
        try: v = float(r.get("Value") or "")
        except ValueError: continue
        per = (r.get("Time period") or "").strip()
        srt = r.get("Time period Sortable") or per
        if code not in best or srt > best[code][0]: best[code] = (srt, per, round(v, 1), name, (r.get("Area Type") or "").strip())
    eng = best.get("E92000001")
    las = {c: {"n": b[3], "v": b[2], "y": b[1]} for c, b in best.items() if re.match(r"^E0[6789]", c)}
    print("air councils:", len(las), "england:", eng)
    if INSPECT:
        for c in list(las)[:3]: print("AIR sample:", c, las[c])
    if len(las) < 250 or not eng:
        print("TOO FEW AIR VALUES, not written"); return False
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "air.json"), "w") as f:
        json.dump({"built": datetime.date.today().isoformat(), "src": "fingertips-93861", "england": {"v": eng[2], "y": eng[1]}, "la": las},
                  f, separators=(",", ":"), ensure_ascii=False, sort_keys=True)
    return True


# ---------- GP practices and NHS dental practices (NHS Organisation Data Service) ----------
ODS = "https://www.odsdatasearchandexport.nhs.uk/api/getReport?report="
PIO_BULK = "https://api.postcodes.io/postcodes"
# Postcode areas in and around the counties we cover; anything outside BOX is dropped after the lookup.
NHS_AREAS = {"B", "CV", "DY", "ST", "TF", "SY", "WR", "WS", "WV", "DE", "CW", "HR", "GL", "LE", "NN", "OX"}
NOT_HIGH_STREET = re.compile(r"orthodont|community dental|domiciliary|sedation|oral surgery|special care|prison|\bhmp\b|"
                             r"\bhmyoi\b|young offender|immigration|out of hours|urgent|walk.?in|\bcds\b|salaried|"
                             r"hospital|university|dental school|training", re.I)
SMALL = {"and", "of", "the", "at", "on", "in", "for", "by", "&"}
KEEP_UPPER = {"NHS", "GP", "UK", "PMS", "GMS", "APMS", "LLP", "MDS", "BDS", "II", "III", "ABC", "DR", "ST"}


def gp_name(n):
    """Some practices are listed by place alone ("ALREWAS"): say what they are."""
    t = tidy_name(n)
    return t + " GP practice" if re.fullmatch(r"[A-Za-z'-]+", t) else t


def tidy_name(n):
    words = re.sub(r"\s+", " ", (n or "").strip()).split(" ")
    out = []
    for i, w in enumerate(words):
        lw = w.lower()
        if w in KEEP_UPPER and w not in ("DR", "ST"):
            out.append(w)
        elif lw in ("dr", "dr."):
            out.append("Dr")
        elif lw in ("st", "st."):
            out.append("St")
        elif i > 0 and lw in SMALL:
            out.append(lw)
        else:
            t = "-".join(x[:1].upper() + x[1:].lower() for x in w.split("-"))
            t = re.sub(r"'S\b", "'s", t)
            t = re.sub(r"^Mc([a-z])", lambda m: "Mc" + m.group(1).upper(), t)
            out.append(t)
    t = " ".join(out)
    for pat, rep in ((r"\bH/Ctr\b\.?", "Health Centre"), (r"\bHc\b", "Health Centre"), (r"\bCtr\b\.?", "Centre"),
                     (r"\bPract\b\.?", "Practice"), (r"\bMed\b\.?", "Medical"), (r"\bSurg\b\.?", "Surgery"),
                     (r"\bHlth\b\.?", "Health"), (r"\bRd\b\.?", "Road"), (r"\bSt\b\.?$", "Street"),
                     (r"\bFam\.?\s*Hth\.?\s*Centre\b", "Family Health Centre"), (r"\bPct\b", "PCT")):
        t = re.sub(pat, rep, t, flags=re.I)
    t = re.sub(r"\s+", " ", t).strip()
    # A doctor's initials after the surname stay in capitals: "Dr Arora Rk" -> "Dr Arora RK".
    m = re.match(r"^(.*\bDr [A-Z][A-Za-z'-]+) ([A-Za-z]{1,2})$", t)
    if m and m.group(2).lower() not in SMALL:
        t = m.group(1) + " " + m.group(2).upper()
    return t


GENERIC_DENTAL = re.compile(r"^(the )?dental (surgery|practice|centre|clinic)s?$", re.I)
DENTAL_SUFFIX = re.compile(r"\s*[\(\[]\s*dental (surgery|practice)\s*[\)\]]\s*$", re.I)


def dental_name(name, addr1):
    """Some NHS dental contracts are filed under an address, or just "Dental Surgery": show those as
    "Dental surgery, <address>". Returns (name, generic)."""
    n = name.strip()
    if GENERIC_DENTAL.match(n):
        a = tidy_name(addr1)
        return ("Dental surgery, " + a if a else "Dental surgery"), True
    if DENTAL_SUFFIX.search(n):
        return "Dental surgery, " + tidy_name(DENTAL_SUFFIX.sub("", n)), True
    if re.match(r"^\d", n) and not re.search(r"dent|smile|teeth|tooth|orthodont", n, re.I):
        return "Dental surgery, " + tidy_name(n), True
    return tidy_name(n), False


def ods_rows(report):
    raw = get(ODS + report, timeout=300).decode("latin1")
    return list(csv.reader(io.StringIO(raw)))


def geocode(pcs):
    out = {}
    pcs = sorted(set(pcs))
    for i in range(0, len(pcs), 100):
        chunk = pcs[i:i + 100]
        for attempt in range(3):
            try:
                req = urllib.request.Request(PIO_BULK, data=json.dumps({"postcodes": chunk}).encode(),
                                             headers=dict(UA, **{"Content-Type": "application/json"}))
                with urllib.request.urlopen(req, timeout=60) as r:
                    res = json.load(r).get("result") or []
                for x in res:
                    g = x.get("result")
                    if g and g.get("latitude") is not None:
                        out[x["query"]] = (round(g["latitude"], 5), round(g["longitude"], 5))
                break
            except Exception as e:
                print("postcodes.io retry", i, str(e)[:80])
                import time; time.sleep(3 * (attempt + 1))
    return out


def nhs():
    """site-data/area/nhs.json: active GP practices ("g") and NHS dental practices ("d") in and around the counties we
    cover, as [name, lat, lng, postcode]. Source: NHS Organisation Data Service (epraccur, egdpprac), Open Government
    Licence; positions from postcodes.io (ONS Postcode Directory, Open Government Licence)."""
    try:
        gp, dent = ods_rows("epraccur"), ods_rows("egdpprac")
    except Exception as e:
        print("NO ODS FILES:", str(e)[:120]); return False
    if INSPECT:
        from collections import Counter
        for label, rows in (("epraccur", gp), ("egdpprac", dent)):
            print(label, "rows", len(rows), "width", Counter(len(r) for r in rows).most_common(3))
            for c in (12, 13, 25):
                print("  col", c + 1, Counter(r[c] for r in rows if len(r) > c).most_common(8))
    def pick(rows, is_gp):
        keep, seen = [], set()
        for r in rows:
            if len(r) < 13 or r[12].strip().upper() not in ("ACTIVE", "A"): continue
            if is_gp and len(r) > 25 and r[25].strip() not in ("RO76", "4"): continue
            name, pc = r[1].strip(), norm_pc(r[9])
            if not name or not pc or pc.split(" ")[0].rstrip("0123456789") not in NHS_AREAS: continue
            if not is_gp and NOT_HIGH_STREET.search(name): continue
            key = (re.sub(r"[^a-z0-9]", "", name.lower()), pc)
            if key in seen: continue
            seen.add(key)
            nice, generic = (gp_name(name), False) if is_gp else dental_name(name, r[4] if len(r) > 4 else "")
            keep.append((nice, pc, generic))
        if not is_gp:
            # A contract filed under an address often sits beside the named practice at the same postcode.
            named = {pc for _, pc, gen in keep if not gen}
            keep = [k for k in keep if not (k[2] and k[1] in named)]
        return [(n, pc) for n, pc, _ in keep]
    g, d = pick(gp, True), pick(dent, False)
    print("nhs candidates:", len(g), "gp,", len(d), "dental")
    where = geocode([x[1] for x in g + d])
    def place(lst):
        out = []
        for name, pc in lst:
            ll = where.get(pc)
            if not ll or not (BOX[0] <= ll[0] <= BOX[1] and BOX[2] <= ll[1] <= BOX[3]): continue
            out.append([name, ll[0], ll[1], pc])
        out.sort(key=lambda x: (x[0], x[3]))
        return out
    G, Dn = place(g), place(d)
    print("nhs kept:", len(G), "gp,", len(Dn), "dental; postcodes found", len(where))
    if INSPECT:
        for x in G[:5] + Dn[:5]: print("  sample", x)
    if len(G) < 300 or len(Dn) < 300:
        print("TOO FEW NHS PRACTICES, not written"); return False
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "nhs.json"), "w") as f:
        json.dump({"built": datetime.date.today().isoformat(), "src": "ods", "g": G, "d": Dn}, f, separators=(",", ":"), ensure_ascii=False)
    return True


# ---------- Childcare (Ofsted early years register) ----------
CHILDCARE_PAGE = "https://www.gov.uk/government/statistical-data-sets/childcare-providers-and-inspections-management-information"


def childcare_csv():
    html = get(CHILDCARE_PAGE, timeout=60).decode("utf-8", errors="replace")
    links = re.findall(r'href="(https://assets\.publishing\.service\.gov\.uk/[^"]+childcare_providers_data[^"]*\.csv)"', html)
    if not links: print("NO CHILDCARE CSV LINK"); return None, ""
    print("childcare file", links[0])
    raw = get(links[0], timeout=600)
    for enc in ("utf-8-sig", "cp1252"):
        try: return raw.decode(enc), links[0]
        except UnicodeDecodeError: pass
    return raw.decode("cp1252", errors="replace"), links[0]


def show_columns(rows, label):
    """Prints each column with its most common values, but only for columns with few distinct values, so no
    names, addresses or other free text reach the (public) workflow log."""
    from collections import Counter
    head = rows[0]
    print(label, "rows", len(rows) - 1, "columns", len(head))
    for i, h in enumerate(head):
        c = Counter(r[i].strip() for r in rows[1:] if len(r) > i)
        if len(c) <= 40: print("  [%d] %s -> %s" % (i, h, c.most_common(10)))
        else: print("  [%d] %s -> %d distinct values" % (i, h, len(c)))


def childcare():
    text, src = childcare_csv()
    if not text: return False
    rows = list(csv.reader(io.StringIO(text)))
    # The file can start with notes: the header is the first row naming a URN column.
    start = next((i for i, r in enumerate(rows[:30]) if any("URN" in x for x in r)), 0)
    rows = rows[start:]
    head = [h.strip() for h in rows[0]]
    if INSPECT: show_columns(rows, "childcare")
    col = {h: i for i, h in enumerate(head) if h}
    need = ["Provider URN", "Provider type", "Provider subtype", "Provider Early Years Register flag", "Provider name",
            "Provider postcode", "Local authority", "EYR OEIF/CIF: Most recent: Overall effectiveness",
            "EYR OEIF: Most recent: Full inspection date", "EYR REIF: Most recent: Inspection date"]
    miss = [h for h in need if h not in col]
    if miss: print("CHILDCARE COLUMNS MISSING", miss); return False
    rc = [h for h in head if h.startswith("EYR REIF: Most recent: ") and h.split(": ")[-1] not in
          ("Inspection visit type", "Inspection number", "Inspection date", "Safeguarding standards met?")]
    print("childcare report card areas", [h.split(": ")[-1] for h in rc])
    from collections import Counter
    cm_pc = Counter()
    keep = []
    for r in rows[1:]:
        if len(r) < len(head): r = r + [""] * (len(head) - len(r))
        g = lambda h: r[col[h]].strip()
        typ, sub = g("Provider type"), g("Provider subtype")
        pc = norm_pc(g("Provider postcode"))
        area = pc.split(" ")[0].rstrip("0123456789") if pc else ""
        if typ.startswith("Childminder"):
            cm_pc["with postcode" if pc else "no postcode"] += 1
            continue
        if typ != "Childcare on non-domestic premises" or sub not in ("Full day care", "Sessional day care"): continue
        if g("Provider Early Years Register flag") != "Y" or not pc or area not in NHS_AREAS: continue
        name = g("Provider name")
        if not name or "REDACTED" in name.upper(): continue
        # Latest inspection: the new report cards (from November 2025) or the older single overall grade.
        rdate, odate = dmy(g("EYR REIF: Most recent: Inspection date")), dmy(g("EYR OEIF: Most recent: Full inspection date"))
        grade = ""
        if rdate:
            words = [r[col[h]].strip() for h in rc]
            grade = "r:" + "".join({"Exceptional": "X", "Strong standard": "S", "Expected standard": "E", "Needs attention": "N",
                                    "Urgent improvement": "U"}.get(w, "-") for w in words) + ":" + rdate[:7]
        elif odate and g("EYR OEIF/CIF: Most recent: Overall effectiveness") in ("1", "2", "3", "4"):
            grade = "o:" + g("EYR OEIF/CIF: Most recent: Overall effectiveness") + ":" + odate[:7]
        keep.append([tidy_name(name) if name.isupper() else re.sub(r"\s+", " ", name), pc, "N" if sub == "Full day care" else "P", grade, g("Provider URN")])
    print("childcare: childminders", dict(cm_pc), "nurseries and pre-schools kept", len(keep), "with a grade", sum(1 for k in keep if k[3]))
    where = geocode([k[1] for k in keep])
    out = []
    for name, pc, kind, grade, urn in keep:
        ll = where.get(pc)
        if not ll or not (BOX[0] <= ll[0] <= BOX[1] and BOX[2] <= ll[1] <= BOX[3]): continue
        out.append([name, ll[0], ll[1], pc, kind, grade, urn])
    out.sort(key=lambda x: (x[0], x[3]))
    print("childcare placed", len(out))
    if INSPECT:
        print("  grades", Counter((x[5] or "none")[:2] for x in out).most_common())
    if len(out) < 300:
        print("TOO FEW CHILDCARE PROVIDERS, not written"); return False
    as_at = re.search(r"as_at_(\d+_[A-Za-z]+_\d{4})", src)
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "childcare.json"), "w") as f:
        json.dump({"built": datetime.date.today().isoformat(), "src": "ofsted", "asAt": as_at.group(1).replace("_", " ") if as_at else "",
                   "rc": [h.split(": ")[-1] for h in rc], "n": out}, f, separators=(",", ":"), ensure_ascii=False)
    return True


# ---------- Shops, parks, pharmacies and pubs (OpenStreetMap) ----------
PLACES_BOX = (51.95, 53.25, -3.25, -1.15)  # south, north, west, east of the counties we cover, roughly
# OpenStreetMap county extracts from Geofabrik (made for downloading; updated daily), parsed with pyosmium.
OSM_MIRRORS = ["https://download.geofabrik.de/europe/united-kingdom/england/%s-latest.osm.pbf",
               "https://download.openstreetmap.fr/extracts/europe/united_kingdom/england/%s-latest.osm.pbf"]
PLACE_COUNTIES = ["staffordshire", "west-midlands", "warwickshire", "worcestershire", "shropshire", "derbyshire", "cheshire"]


def osm_download(county, f):
    """Fetch one county file, trying each mirror, over IPv4 if the default route fails."""
    import socket
    for url in OSM_MIRRORS:
        for v4 in (False, True):
            real = socket.getaddrinfo
            if v4: socket.getaddrinfo = lambda *a, **k: [x for x in real(*a, **k) if x[0] == socket.AF_INET]
            try:
                req = urllib.request.Request(url % county, headers=UA)
                with urllib.request.urlopen(req, timeout=600) as r, open(f, "wb") as out:
                    while True:
                        b = r.read(1 << 20)
                        if not b: break
                        out.write(b)
                return True
            except Exception as ex:
                print("osm download retry", url.split("/")[2], "ipv4" if v4 else "", str(ex)[:120])
            finally:
                socket.getaddrinfo = real
    return False


def place_name(tags, fallback):
    n = (tags.get("name") or tags.get("brand") or tags.get("operator") or "").strip()
    if not n: return fallback
    return re.sub(r"\s+", " ", n)[:60]


# Hospitals in and around the area with a full A&E department open to adults (type 1), as named on OpenStreetMap.
# Not City Hospital or Sandwell General (their A&Es moved to Midland Metropolitan in October 2024), and not
# Birmingham Children's Hospital (children only). Check against NHS England's list when hospitals change.
AE_SITES = [
    "queen elizabeth hospital birmingham", "queen elizabeth hospital", "heartlands hospital", "good hope hospital",
    "solihull hospital", "midland metropolitan university hospital", "russells hall hospital", "manor hospital",
    "new cross hospital", "university hospital coventry", "warwick hospital", "george eliot hospital",
    "royal stoke university hospital", "county hospital", "queen's hospital", "worcestershire royal hospital",
    "alexandra hospital", "royal shrewsbury hospital", "princess royal hospital", "royal derby hospital",
    "leighton hospital", "macclesfield district general hospital", "countess of chester hospital",
]
AE_NOT = re.compile(r"children|urgent|community|private|nuffield|spire|bmi|mental|psychiatric", re.I)


def is_ae_site(name):
    n = re.sub(r"\s+", " ", name.replace("\u2019", "'")).strip().lower()
    if not n or AE_NOT.search(n): return False
    n = re.sub(r"^(birmingham|walsall|the) ", "", n)
    n = re.sub(r" & warwickshire$| \(.*\)$|, .*$", "", n)
    return n in AE_SITES


def place_kind(t):
    """Which list an OpenStreetMap object belongs in, with its fallback name, or None."""
    if t.get("disused") or t.get("abandoned") or t.get("access") in ("private", "no"): return None
    if t.get("shop") == "supermarket": return ("s", "Supermarket")
    if t.get("amenity") == "pharmacy": return ("ph", "Pharmacy")
    # Hospitals with a full (type 1) A&E department. OpenStreetMap's emergency tag is patchy (it missed Worcester,
    # Burton and Nuneaton and included an urgent care centre), so the hospitals are matched by name against AE_SITES.
    if t.get("amenity") == "hospital" and is_ae_site(t.get("name") or ""): return ("ae", None)
    if t.get("amenity") == "pub" and t.get("name"): return ("pub", None)
    if t.get("leisure") == "park" and t.get("name"): return ("p", None)
    return None


def places():
    """site-data/area/places.json: supermarkets ("s"), pharmacies ("ph"), pubs ("pub"), named parks ("p") and hospitals
    with A&E ("ae") in and
    around the counties we cover, as [name, lat, lng]. Source: OpenStreetMap, (c) OpenStreetMap contributors,
    Open Database Licence (see site-data/area/PLACES-LICENCE.md)."""
    try:
        import osmium
    except ImportError:
        print("NO OSMIUM (pip install osmium)"); return False
    s, n, w, e = PLACES_BOX
    found = {}

    class Grab(osmium.SimpleHandler):
        def take(self, oid, tags, lat, lng):
            if oid in found or not (s <= lat <= n and w <= lng <= e): return
            t = {x.k: x.v for x in tags}
            k = place_kind(t)
            if not k: return
            nm = place_name(t, k[1])
            if nm: found[oid] = (k[0], nm, lat, lng)

        def node(self, o):
            if len(o.tags) and o.location.valid(): self.take("n%d" % o.id, o.tags, o.location.lat, o.location.lon)

        def area(self, a):
            if not len(a.tags) or not place_kind({x.k: x.v for x in a.tags}): return
            lat = lng = 0.0; c = 0
            for ring in a.outer_rings():
                pts = [(nd.location.lat, nd.location.lon) for nd in ring if nd.location.valid()]
                if len(pts) > 1 and pts[0] == pts[-1]: pts.pop()  # the ring repeats its first point at the end
                for la, ln in pts: lat += la; lng += ln; c += 1
            if c: self.take(("w%d" if a.from_way() else "r%d") % a.orig_id(), a.tags, lat / c, lng / c)

    tmp = os.path.join(os.environ.get("RUNNER_TEMP", "/tmp"), "osm")
    os.makedirs(tmp, exist_ok=True)
    for county in PLACE_COUNTIES:
        f = os.path.join(tmp, county + ".osm.pbf")
        try:
            if not osm_download(county, f): return False
            before = len(found)
            Grab().apply_file(f, locations=True)
            print("places", county, os.path.getsize(f) // 1000000, "MB, found", len(found) - before)
        except Exception as ex:
            print("NO OSM FILE for", county, str(ex)[:160]); return False
        finally:
            if os.path.exists(f): os.remove(f)
    out = {"built": datetime.date.today().isoformat(), "src": "osm"}
    for key in ("s", "ph", "pub", "p", "ae"):
        seen, lst = set(), []
        for kind, nm, lat, lng in found.values():
            if kind != key: continue
            k = (nm.lower(), round(lat, 3), round(lng, 3))
            if k in seen: continue
            seen.add(k)
            lst.append([nm, round(lat, 5), round(lng, 5)])
        lst.sort(key=lambda x: (x[1], x[2]))
        if key == "ae":
            # One entry per hospital: OpenStreetMap often maps a site and its main building separately.
            keep = []
            for x in lst:
                if not any(abs(x[1] - y[1]) < 0.01 and abs(x[2] - y[2]) < 0.015 for y in keep): keep.append(x)
            lst = keep
            print("places ae:", [x[0] for x in lst])
        print("places", key, len(lst))
        if INSPECT:
            for x in lst[:3]: print("  sample", x)
        out[key] = lst
    if len(out["s"]) < 300 or len(out["p"]) < 300:
        print("TOO FEW PLACES, not written"); return False
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "places.json"), "w") as f:
        json.dump(out, f, separators=(",", ":"), ensure_ascii=False)
    return True


# ---------- Bus stops (NaPTAN) ----------
# On-street bus stops ("BCT") and bus station bays ("BCS"), active only, in tiles of 0.1 by 0.1 degrees so a street page
# loads one small file: site-data/area/bus/<floor(lat*10)>_<floor(lng*10)>.json = {"s": [[name, lat, lng], ...]}.
def bus():
    try:
        raw = get(NAPTAN, timeout=900)
    except Exception as e:
        print("NO NAPTAN FILE:", str(e)[:120]); return False
    rd = csv.DictReader(io.StringIO(raw.decode("utf-8-sig", errors="replace")))
    s, n, w, e = PLACES_BOX
    tiles, total = {}, 0
    for r in rd:
        if (r.get("StopType") or "").strip().upper() not in ("BCT", "BCS"): continue
        if re.search(r"inactive|del", r.get("Status") or "", re.I): continue
        try:
            lat, lng = float(r.get("Latitude") or "nan"), float(r.get("Longitude") or "nan")
        except ValueError:
            continue
        if not (s <= lat <= n and w <= lng <= e): continue
        name = re.sub(r"\s+", " ", r.get("CommonName") or "").strip()[:50]
        ind = re.sub(r"\s+", " ", r.get("Indicator") or "").strip()
        if not name: continue
        if ind and len(ind) <= 14 and ind.lower() not in name.lower(): name += " (" + ind + ")"
        key = "%d_%d" % (int(lat * 10 // 1), int(lng * 10 // 1))
        tiles.setdefault(key, []).append([name, round(lat, 5), round(lng, 5)])
        total += 1
    print("bus stops kept:", total, "in", len(tiles), "tiles")
    if total < 5000:
        print("TOO FEW BUS STOPS, not written"); return False
    built = datetime.date.today().isoformat()
    for key, lst in tiles.items():
        lst.sort(key=lambda x: (x[1], x[2]))
        write("bus", key, {"built": built, "src": "naptan", "s": lst})
    if INSPECT: print("bus sample:", next(iter(tiles.values()))[:2])
    return True


# ---------- Food hygiene ratings (Food Standards Agency) ----------
# Eating and drinking places only (restaurants and cafes, takeaways, pubs and bars), counted per postcode district by
# rating 0-5: site-data/area/food.json = {"d": {"WS13": [n0, n1, n2, n3, n4, n5]}}. No business names are kept.
FSA = "https://api.ratings.food.gov.uk"
FSA_TYPES = {1, 7843, 7844}  # Restaurant/Cafe/Canteen, Pub/bar/nightclub, Takeaway/sandwich shop


def fsa(path):
    # The ratings API answers 429 when asked too quickly: wait and try again, up to five times.
    for wait in (0, 10, 30, 60, 120):
        if wait:
            print("fsa busy, waiting", wait, "s"); time.sleep(wait)
        req = urllib.request.Request(FSA + path, headers={**UA, "x-api-version": "2", "accept": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                return json.loads(r.read().decode("utf-8"))
        except urllib.error.HTTPError as e:
            if e.code not in (429, 502, 503, 504): raise
    raise RuntimeError("FSA still busy after five tries")


def food(dset):
    want = set(dset)
    try:
        auths = fsa("/Authorities").get("authorities", [])
    except Exception as e:
        print("NO FSA AUTHORITIES:", str(e)[:120]); return False
    mine = [a for a in auths if (a.get("RegionName") or "").lower() == "west midlands"]
    print("fsa authorities in the West Midlands:", len(mine))
    out, seen_types = {}, {}
    for a in mine:
        page, pages = 1, 1
        while page <= pages:
            try:
                j = fsa("/Establishments?localAuthorityId=%d&pageSize=5000&pageNumber=%d" % (a["LocalAuthorityId"], page))
            except Exception as e:
                print("FSA failed for", a.get("Name"), str(e)[:80]); return False
            pages = (j.get("meta") or {}).get("totalPages") or 1
            for x in j.get("establishments", []):
                seen_types[x.get("BusinessTypeID")] = x.get("BusinessType")
                if x.get("BusinessTypeID") not in FSA_TYPES: continue
                rv = str(x.get("RatingValue") or "")
                if rv not in ("0", "1", "2", "3", "4", "5"): continue
                d = outward(x.get("PostCode"))
                if d not in want: continue
                out.setdefault(d, [0, 0, 0, 0, 0, 0])[int(rv)] += 1
            page += 1
        print("fsa", a.get("Name"), "pages", pages)
        time.sleep(2)
    if INSPECT: print("fsa business types:", sorted((k, v) for k, v in seen_types.items() if k)[:30])
    n = sum(sum(v) for v in out.values())
    print("food: districts", len(out), "rated places", n)
    if n < 3000:
        print("TOO FEW FOOD RATINGS, not written"); return False
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "food.json"), "w") as f:
        json.dump({"built": datetime.date.today().isoformat(), "src": "fsa", "d": out}, f, separators=(",", ":"), sort_keys=True)
    return True


# ---------- Surface water flood risk (Environment Agency, postcodes) ----------
# Postcodes Risk Assessment: the long term flood risk for each postcode, as used by GOV.UK's check-your-flood-risk
# service. First run with --inspect to see its columns; surface water counts are written once the columns are known.
PRA = ("https://environment.data.gov.uk/api/file/download?fileDataSetId=fb921496-1788-4fc2-b469-7b51e2a45553"
       "&fileName=Postcodes_Risk_Assessment_All.csv")


def surface(dset):
    try:
        raw = get(PRA, timeout=900)
    except Exception as e:
        print("NO POSTCODE RISK FILE:", str(e)[:120]); return False
    print("postcode risk file bytes:", len(raw))
    text = raw.decode("utf-8-sig", errors="replace")
    rd = csv.DictReader(io.StringIO(text))
    print("postcode risk columns:", rd.fieldnames)
    shown, vals = 0, {}
    for r in rd:
        if shown < 4:
            print("row:", {k: (v[:30] if isinstance(v, str) else v) for k, v in r.items()}); shown += 1
        for k, v in r.items():
            if k and re.search(r"sw|surface|risk|band|cat", k, re.I):
                vals.setdefault(k, {}); vals[k][v] = vals[k].get(v, 0) + 1
    for k, c in vals.items():
        print("values of", k, ":", sorted(c.items(), key=lambda x: -x[1])[:12])
    return False


# ---------- Exam results (DfE performance tables) ----------
# Key stage 4 (GCSEs) and key stage 2 (SATs) results for each state school we list, from the Department for Education's
# explore-education-statistics API (Open Government Licence). Written to site-data/area/results.json by URN, with each
# school's place among all schools in England that have a result ("p" = share of schools with a lower figure).
EES = "https://api.education.gov.uk/statistics/v1/data-sets/%s/csv"
KS4_SET = "19e39901-a96c-be76-b9c2-6af54ae076d2"   # Key stage 4 institution level - Performance ("Performance tables schools data")
KS2_SET = "019afee4-e5d0-72f9-9a8f-d7a1a56eac1d"   # Key stage 2 institution level - Schools (performance)


def ees_rows(set_id, label):
    raw = get(EES % set_id, timeout=900)
    if raw[:2] == b"\x1f\x8b":
        import gzip
        raw = gzip.decompress(raw)
    elif raw[:2] == b"PK":
        z = zipfile.ZipFile(io.BytesIO(raw))
        name = max((n for n in z.namelist() if n.lower().endswith(".csv")), key=lambda n: z.getinfo(n).file_size)
        raw = z.read(name)
    print(label, "bytes:", len(raw))
    rd = csv.DictReader(io.StringIO(raw.decode("utf-8-sig", errors="replace")))
    print(label, "columns:", rd.fieldnames)
    return rd


def fnum(x):
    try:
        v = float(str(x).replace(",", "").strip())
        return v if v == v else None
    except Exception:
        return None


def is_total(r):
    if "breakdown_topic" in r and (r.get("breakdown_topic") or "").strip() not in ("", "Total", "All pupils"): return False
    if "breakdown" in r and (r.get("breakdown") or "").strip() not in ("", "Total"): return False
    return True


# Schools compared with: state mainstream schools only (not independent, special or alternative provision).
NOT_POOL = re.compile(r"independent|special|alternative|pupil referral|hospital|college|non-maintained", re.I)


def year_label(tp):
    tp = str(tp or "").strip()
    return tp[:4] + "/" + tp[4:] if re.fullmatch(r"\d{6}", tp) else tp


def place_of(vals):
    vals = sorted(vals)
    def p(x):
        import bisect
        return round(100 * bisect.bisect_left(vals, x) / len(vals)) if vals else None
    return p


def results(dset):
    ours = set()
    for d in dset:
        f = os.path.join(OUT, "schools", d + ".json")
        if os.path.exists(f):
            for s in json.load(open(f)).get("schools", []):
                if s.get("u"): ours.add(str(s["u"]))
    print("schools of ours:", len(ours))
    out, meta = {}, {}
    # Key stage 4: share getting grade 5 or above in English and maths, and the Attainment 8 average.
    try:
        best = {}
        shown, seen = 0, {}
        for r in ees_rows(KS4_SET, "KS4"):
            if INSPECT and shown < 3: print("KS4 row:", {k: (v[:40] if isinstance(v, str) else v) for k, v in r.items()}); shown += 1
            if INSPECT:
                for k in ("geographic_level", "breakdown_topic", "breakdown", "time_period", "establishment_type_group", "version"):
                    if k in r: seen.setdefault(k, {}); seen[k][r[k]] = seen[k].get(r[k], 0) + 1
            if (r.get("geographic_level") or "School") != "School" or not is_total(r): continue
            u = (r.get("school_urn") or "").strip()
            e5, a8 = fnum(r.get("engmath_95_percent")), fnum(r.get("attainment8_average"))
            if not u or e5 is None: continue
            tp = r.get("time_period") or ""
            pool = not NOT_POOL.search(r.get("establishment_type_group") or "")
            if u not in best or tp > best[u][0]: best[u] = (tp, e5, a8, pool)
        if INSPECT: print("KS4 values:", {k: sorted(v.items(), key=lambda x: -x[1])[:12] for k, v in seen.items()})
        if best:
            latest = max(v[0] for v in best.values())
            cur = {u: v for u, v in best.items() if v[0] == latest}
            pe = place_of([v[1] for v in cur.values() if v[3]])
            for u, (tp, e5, a8, pool) in cur.items():
                if u in ours:
                    o = {"k": 4, "e5": round(e5)}
                    if pool: o["p"] = pe(e5)
                    if a8 is not None: o["a8"] = round(a8, 1)
                    out[u] = o
            meta["ks4"] = {"y": year_label(latest), "n": sum(1 for v in cur.values() if v[3])}
            print("KS4", latest, "schools in England:", len(cur), "ours:", sum(1 for u in cur if u in ours))
    except Exception as e:
        print("KS4 FAILED:", str(e)[:200])
    # Key stage 2: share meeting the expected standard in reading, writing and maths (and the higher standard).
    try:
        best = {}
        shown, seen = 0, {}
        for r in ees_rows(KS2_SET, "KS2"):
            if INSPECT and shown < 3: print("KS2 row:", {k: (v[:40] if isinstance(v, str) else v) for k, v in r.items()}); shown += 1
            if INSPECT:
                for k in ("geographic_level", "breakdown_topic", "breakdown", "subject", "time_period", "version"):
                    if k in r: seen.setdefault(k, {}); seen[k][r[k]] = seen[k].get(r[k], 0) + 1
            if (r.get("geographic_level") or "School") != "School" or not is_total(r): continue
            if (r.get("subject") or "").strip().lower() != "reading, writing and maths": continue
            u = (r.get("school_urn") or "").strip()
            ex, hi = fnum(r.get("expected_standard_pupil_percent")), fnum(r.get("higher_standard_pupil_percent"))
            if not u or ex is None: continue
            tp = r.get("time_period") or ""
            if u not in best or tp > best[u][0]: best[u] = (tp, ex, hi)
        if INSPECT: print("KS2 values:", {k: sorted(v.items(), key=lambda x: -x[1])[:12] for k, v in seen.items()})
        if best:
            latest = max(v[0] for v in best.values())
            cur = {u: v for u, v in best.items() if v[0] == latest}
            pe = place_of([v[1] for v in cur.values()])
            for u, (tp, ex, hi) in cur.items():
                if u in ours and u not in out:
                    o = {"k": 2, "ex": round(ex), "p": pe(ex)}
                    if hi is not None: o["hi"] = round(hi)
                    out[u] = o
            meta["ks2"] = {"y": year_label(latest), "n": len(cur)}
            print("KS2", latest, "schools in England:", len(cur), "ours:", sum(1 for u in cur if u in ours))
    except Exception as e:
        print("KS2 FAILED:", str(e)[:200])
    if not out:
        print("NO RESULTS"); return False
    obj = dict(meta, built=datetime.date.today().isoformat(), src="dfe", r=out)
    with open(os.path.join(OUT, "results.json"), "w") as f:
        json.dump(obj, f, separators=(",", ":"), ensure_ascii=False, sort_keys=True)
    print("results written:", len(out))
    return True


if __name__ == "__main__":
    ds = districts()
    print("districts:", len(ds))
    only = [a for a in sys.argv[1:] if not a.startswith("--")]
    ok1 = schools(ds) if not only or "schools" in only else False
    ok2 = flood(ds) if not only or "flood" in only else False
    ok3 = stations() if not only or "stations" in only else False
    ok4 = ofsted(ds) if not only or "ofsted" in only else False
    ok5 = air() if not only or "air" in only else False
    ok6 = nhs() if not only or "nhs" in only else False
    ok7 = childcare() if not only or "childcare" in only else False
    ok8 = places() if not only or "places" in only else False
    ok9 = bus() if not only or "bus" in only else False
    ok10 = food(ds) if not only or "food" in only else False
    ok11 = surface(ds) if "surface" in only else False  # inspect only for now
    ok12 = results(ds) if not only or "results" in only else False
    if not (ok1 or ok2 or ok3 or ok4 or ok5 or ok6 or ok7 or ok8 or ok9 or ok10 or ok12):
        sys.exit(1)
