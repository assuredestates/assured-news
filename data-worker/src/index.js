// Worker "assured-data": live public data for assuredestates.co.uk, on the addresses /ae-data/*.
//
//   /ae-data/site.js                 the small browser script every page loads (added by the main Worker's
//                                    "Data hook" block); it draws the parts listed in AD_ON
//   /ae-data/rates.json              Bank of England base rate + typical mortgage rates (2/3/5-year fixed, 95%, variable)
//   /ae-data/address/find?q=&pc=     address suggestions while typing (Ideal Postcodes, free)
//   /ae-data/address/list?pc=        every address at one full postcode, sorted (valuation forms' address list; free)
//   /ae-data/address/get?id=         the full address for a picked suggestion (one Ideal Postcodes lookup)
//   /ae-data/epc/home?pc=&a=&u=      a visitor's own home's energy rating (government EPC register)
//   /ae-data/drive/street?d=&s=, /ae-data/drive?p=  drive times (clear roads) to Birmingham, the airport and the nearest motorway (drive.js)
//   /ae-data/epc/commercial?pc=&a=  a commercial building's energy rating (non-domestic EPC), shown to the visitor, not kept
//   /ae-data/epc/street?d=&s=        counts of energy ratings on one of our street pages
//   /ae-data/broadband?p=<page>      Ofcom broadband speeds for a town, neighbourhood or postcode report page
//   /ae-data/crime?p=<page>          police recorded crime within a mile of a town, neighbourhood or district centre
//   /ae-data/schools?p=<page>        open schools in that place (Department for Education register, monthly copy)
//   /ae-data/air?p=<page>            yearly fine-particle pollution for the place's council (DEFRA via Fingertips)
//   /ae-data/connect?p=<page>        broadband and mobile signal for the place's council (Ofcom Connected Nations)
//   /ae-data/nhs?p=<page>            nearest GP practices and NHS dental practices (NHS Organisation Data Service)
//   /ae-data/census?p=<page>         a town's Census 2021 profile and how people in its council travel to work
//   /ae-data/places?p=<page>         supermarkets, parks, pharmacies and pubs near a town or area (OpenStreetMap)
//   /ae-data/places/street?d=&s=     the nearest of each, and the nearest GP practice, to a street
//   /ae-data/childcare?p=<page>      nurseries and pre-schools near a town or area, with their latest Ofsted result
//   /ae-data/ev?p=<page>             public electric car charging within 2 miles of the place (Open Charge Map)
//   /ae-data/flood/street?d=&s=      flood risk (rivers and sea) for a street's postcodes + live warnings nearby
//   /ae-data/planning/street?d=&s=   conservation areas, Article 4, tree preservation zones, listed buildings nearby
//   /ae-data/noise/street?d=&s=      modelled road and rail noise (Defra 2022 noise maps, Lden) at the street's postcodes
//   /ae-data/surface/street?d=&s=    surface water flood risk (Environment Agency map) at the street's postcodes
//   /ae-data/countryside?p=<page>    green belt around a town, and National Landscapes / Parks within 20 miles
//   /ae-data/countryside/street?d=&s= green belt at a street's postcodes, National Landscapes / Parks within 3 miles
//   /ae-data/sqf/street?d=&s=        price per square foot of the 20 nearest sales (PropertyData; SQF_DAY lookups a day)
//   /ae-data/hmo/street?d=&s=        licensed shared houses on and near a street, counts only (PropertyData; HMO_DAY)
//   /ae-data/tenure/street?d=&s=     freehold or leasehold: the tenure of the street's recent sales (Land Registry)
//   /ae-data/food?p=<page path>      food hygiene ratings of the cafes, restaurants, takeaways and pubs (FSA, food.js)
//   /ae-data/brownfield?p=           sites on councils' brownfield land registers within 3 km (new homes planned)
//   /ae-data/brownfield/street?d=&s= the same within 1 km of a street, counts only
//   /ae-data/transport/street?d=&s=  nearest train stations and tram stops to a street, and bus stops within 400 m
//   /ae-data/transport?p=<page path> train stations and tram stops near the middle of a town, neighbourhood or district
//   /ae-data/ctax/street?d=&s=       council tax bands on a street (PropertyData; counts only; CTAX_DAY lookups a day),
//                                    or the council's yearly charges for each band until we have them ("la")
//   /ae-data/ctax/home?pc=&a=        a visitor's own home's council tax band (instant valuation)
//   /ae-data/sold/home?pc=&a=        what a visitor's own home has sold for since 1995 (Land Registry, soldhome.js)
//   /ae-data/area/check?pc=          area check for one postcode: flood risk, nearest schools + Ofsted, crime (areacheck.js)
//   /ae-data/lt/rooms?pc=            room rents in shared houses for a postcode district (PropertyData, 55-day cache, LT_ROOMS_DAY)
//   /ae-data/lt/rent?pc=&a=&type=&beds=&cond=  instant rent estimate for a landlord's own property (PropertyData, LT_RV_DAY)
//   /ae-data/lt/lha[?pc=]            Local Housing Allowance rates for the rate areas in our five counties, or the rate
//                                    area of one postcode (official outlines, lha.gen.js; lettings.js)
//   /ae-data/lt/town?t=<slug>        a lettings town page's rate area + how quickly homes let there (PropertyData; LT_DAY)
//   /ae-data/hmo/home?pc=&a=         is a visitor's own address on the council's HMO licence register (PropertyData; LT_HMO_DAY)
//   /ae-data/reviews                 our Google review score, once there are enough reviews (Places API, reviews.js)
//   /ae-data/comrents                typical commercial asking rents in 8 towns (PropertyData; 24 credits a month)
//   /ae-data/newhomes                new homes: sold price and cost to build per sq ft in 22 towns (PropertyData; about 70 credits a month)
//   /ae-data/bb/street?d=&s=         broadband at each of a street's postcodes (Ofcom Connected Nations 2026, bbpc.js)
//   /ae-data/bb/pc?pc=               broadband at one postcode, with its district's average
//   /ae-data/bb/place?p=<page>       broadband across a district or place (the postcodes where homes have sold)
//   /ae-data/planapps/street?d=&s=   the 10 nearest planning applications to a street in the last two years (PropertyData;
//                                    asked only when a visitor presses the button; PLAN_DAY lookups a day, default 2)
//   /ae-data/planapps/pc?pc=         the same for a postcode we cover (planning applications topic page)
//   /ae-data/health                  which keys are set (true/false only) and which parts are switched on
//   /book-a-valuation                the valuation visit booking page (Google Calendar embed, see booking.js)
//   /local-data, /local-data/<topic> topic pages: schools, stations, crime, air quality, mortgage rates, commercial
//                                    rents (part "topics", see topics.js); /local-data/sitemap.xml lists them
//   /ae-data/topic/primary?t=<town>  a town's primary schools for the schools topic page (loaded on request)
//   https://ae-internal/company/search?q=  and  /company/check?no=[&sanc=1]   office only, through a service binding (company.js)
//   https://ae-internal/company/new?days=7   new property companies near us (company.js)
//   https://ae-internal/sanctions/check?n=name|kind|dob|role   UK Sanctions List check (sanctions.js)
//
// Secrets (Cloudflare dashboard, never in code): EPC_TOKEN, OFCOM_KEY, IDEAL_KEY, PROPERTYDATA_KEY, CH_KEY, PLACES_KEY. KV binding AD keeps totals.
// OFF SWITCH: the plain variable AD_ON lists the parts the public sees, e.g. "rates,address,epc,street,broadband".
// Empty = nothing is drawn on any page (the script still loads but does nothing). Adding ?ae-try=1 to a page address
// draws every part for that visit only, for checking before a part is switched on.
import { topicRoute, primaryHtml, TOPIC_ROOT } from "./topics.js";
import COPY_GUARD from "./copy-guard.js";
import SITE_JS from "./site-js.gen.js";
import { BOOK_PATH, bookEmbed, bookingPage } from "./booking.js";
import { json, fromOurSite, allowance, cleanPostcode, kvGet, kvPut } from "./util.js";
import { crimeFor, schoolsFor, floodForStreet, airFor, connectFor, nhsFor, censusFor } from "./area.js";
import { planningForStreet, planningForPostcode } from "./planning.js";
import { noiseForStreet } from "./noise.js";
import { surfaceForStreet } from "./surface.js";
import { placesFor, placesForStreet } from "./places.js";
import { foodFor } from "./food.js";
import { brownfieldFor, brownfieldForStreet } from "./brownfield.js";
import { countrysideFor, countrysideForStreet } from "./countryside.js";
import { sqfForStreet, hmoForStreet } from "./pdstreet.js";
import { tenureForStreet } from "./tenure.js";
import { childcareFor } from "./childcare.js";
import { transportForStreet, transportForPlace } from "./transport.js";
import { ctaxForStreet, ctaxForHome, councilCtax } from "./ctax.js";
import { commercialRents } from "./comrents.js";
import { newHomes } from "./newhomes.js";
import { searchCompanies, companyCheck, newPropertyCompanies } from "./company.js";
import { sanctionsCheck, chName } from "./sanctions.js";
import { googleReviews } from "./reviews.js";
import { getRates } from "./rates.js";
import { evFor } from "./ev.js";
import { suggest, resolve, listPostcode } from "./address.js";
import { home, streetCounts, cleanDistrict, commercial } from "./epc.js";
import { driveForStreet, driveForPlace } from "./drive.js";
import { lhaAll, ltTown, hmoForHome, lhaForPostcode, roomsFor, rentEstimate } from "./lettings.js";
import { soldForHome } from "./soldhome.js";
import { areaCheck, pcPoint } from "./areacheck.js";
import { placeForPath, streetInfo, dataJson } from "./sitedata.js";
import { bbForStreet, bbForPostcode, bbForPlace, bbDistrict } from "./bbpc.js";
import { planForStreet, planForPostcode } from "./planapps.js";

// /ae-data/site.js version tag (worked out once per running copy; the file only changes with settings or a deploy).
let siteTag = null;
function hashText(t) {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 + c, 2246822519) ^ (h2 >>> 13); }
  return (h1 >>> 0).toString(36) + "-" + (h2 >>> 0).toString(36) + "-" + t.length.toString(36);
}
import { placeTotals } from "./broadband.js";

export const PARTS = ["rates", "address", "epc", "street", "broadband", "crime", "schools", "flood", "book", "planning", "transport", "ctax", "comrents", "reviews", "air", "ev", "mcrates", "topics", "connect", "nhs", "census", "noise", "places", "childcare", "bus", "ae", "food", "brownfield", "surface", "greenbelt", "sqf", "tenure", "hmo", "lettings", "history", "areacheck", "rooms", "investor", "bbpc", "planapps", "glance", "buycalc", "comtools", "results", "drive"];

// Where the "book a valuation visit" buttons go: our own /book-a-valuation page once its calendar embed is set
// (BOOK_EMBED), otherwise Google's public booking page (BOOK_URL), otherwise nowhere (no buttons).
export function bookUrl(env) {
  if (bookEmbed(env)) return BOOK_PATH;
  const u = String(env.BOOK_URL || "").trim();
  return /^https:\/\/(calendar\.app\.google|calendar\.google\.com)\//.test(u) ? u : "";
}

export const INTERNAL_HOST = "ae-internal";

export function partsOn(env) {
  return String(env.AD_ON || "").split(",").map((s) => s.trim()).filter((s) => PARTS.includes(s));
}

async function handle(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");
  const q = (k) => (url.searchParams.get(k) || "").slice(0, 200);
  if (request.method !== "GET" && request.method !== "HEAD") return json({ error: "method" }, 405);

  // Office only: Companies House checks for company sellers and buyers. These answer only a service binding call
  // from another of our Workers (for example the staff back office), because a request from the internet always
  // carries our real host name and can never arrive as "ae-internal".
  if (url.hostname === INTERNAL_HOST) {
    if (path === "/company/search") return json(await searchCompanies(env, q("q")));
    if (path === "/company/check") {
      const c = await companyCheck(env, q("no"));
      // sanc=1: also run the company, its officers and its owners (PSCs) through the UK Sanctions List.
      if (!c.none && q("sanc") === "1") {
        const corp = (o) => /corporate|legal-person/.test(String(o.kind || o.role || "").toLowerCase());
        const names = [{ name: c.name, kind: "company", role: "Company" }]
          .concat(c.officers.map((o) => ({ name: chName(o.name), kind: corp(o) ? "company" : "person", role: o.role })))
          .concat(c.psc.map((x) => ({ name: x.name.replace(/^(Mr|Mrs|Ms|Miss|Dr)\.?\s+/i, ""), kind: corp(x) ? "company" : "person", role: "Owner (PSC)" })));
        c.sanctions = await sanctionsCheck(env, names);
      }
      return json(c);
    }
    // n=<name>|<person|company>|<date of birth>|<role>, up to 20 times.
    if (path === "/sanctions/check") {
      const names = url.searchParams.getAll("n").slice(0, 20).map((v) => {
        const [name, kind, dob, role] = String(v).slice(0, 300).split("|");
        return { name, kind: kind === "company" ? "company" : kind === "person" ? "person" : "", dob: dob || "", role: role || "" };
      });
      return json(await sanctionsCheck(env, names));
    }
    if (path === "/company/new") return json(await newPropertyCompanies(env, q("days"), undefined, { get: kvGet, put: kvPut }));
    return json({ error: "notfound" }, 404);
  }

  if (path === BOOK_PATH) {
    if (!partsOn(env).includes("book")) return Response.redirect("https://assuredestates.co.uk/sell#form", 302);
    return bookingPage(request, env, ctx);
  }
  if (path.startsWith(BOOK_PATH)) return Response.redirect("https://assuredestates.co.uk" + BOOK_PATH, 301);

  // Topic pages (/local-data, /local-data/schools, ...): one page per subject across the towns we cover.
  if (path === TOPIC_ROOT || path.startsWith(TOPIC_ROOT + "/")) {
    if (!partsOn(env).includes("topics")) return Response.redirect("https://assuredestates.co.uk/market-reports", 302);
    if (url.pathname !== path) return Response.redirect("https://assuredestates.co.uk" + path, 301);
    const r = await topicRoute(request, env, ctx, path);
    return r || Response.redirect("https://assuredestates.co.uk" + TOPIC_ROOT, 301);
  }
  if (path === "/ae-data/topic/primary") {
    if (!partsOn(env).includes("topics")) return json({ none: true }, 404);
    const html = await primaryHtml(env, q("t"));
    return html ? json({ html }, 200, 21600) : json({ none: true }, 404, 600);
  }

  if (path === "/ae-data/site.js") {
    const body = "window.__aeDataOn=" + JSON.stringify(partsOn(env)) + ";window.__aeBook=" + JSON.stringify(bookUrl(env)) + ";\n" + COPY_GUARD + SITE_JS;
    // A tag for this exact file, so a browser that already has it gets a short "not changed" answer.
    if (!siteTag || siteTag.body !== body) siteTag = { body, etag: '"' + hashText(body) + '"' };
    const headers = { "content-type": "application/javascript; charset=utf-8", "cache-control": "public, max-age=300, stale-while-revalidate=86400", etag: siteTag.etag };
    if ((request.headers.get("if-none-match") || "").split(/\s*,\s*/).includes(siteTag.etag)) return new Response(null, { status: 304, headers });
    return new Response(body, { headers });
  }

  if (path === "/ae-data/health") {
    return json({ on: partsOn(env), epc: !!env.EPC_TOKEN, ofcom: !!env.OFCOM_KEY, ideal: !!env.IDEAL_KEY, pd: !!env.PROPERTYDATA_KEY, ch: !!env.CH_KEY, places: !!env.PLACES_KEY, ocm: !!env.OCM_KEY, kv: !!env.AD, bbpc: !!(env.AD && (await bbDistrict(env, "B1"))) });
  }

  if (path === "/ae-data/rates.json") {
    const r = await getRates(env, ctx);
    return json(r || {}, 200, r ? 1800 : 60);
  }

  if (path === "/ae-data/address/find") {
    if (!fromOurSite(request)) return json({ hits: [] }, 403);
    if (!(await allowance(request, "find", 400))) return json({ hits: [], limit: true }, 429);
    return json(await suggest(env, q("q"), q("pc")));
  }

  if (path === "/ae-data/address/list") {
    if (!fromOurSite(request)) return json({ hits: [] }, 403);
    if (!(await allowance(request, "list", 200))) return json({ hits: [], limit: true }, 429);
    return json(await listPostcode(env, q("pc")), 200, 86400);
  }

  if (path === "/ae-data/address/get") {
    if (!fromOurSite(request)) return json({ error: "site" }, 403);
    if (!(await allowance(request, "get", 20))) return json({ error: "limit" }, 429);
    const a = await resolve(env, q("id"));
    return a ? json(a) : json({ error: "notfound" }, 404);
  }

  if (path === "/ae-data/epc/home") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!(await allowance(request, "epc", 30))) return json({ none: true, why: "limit" }, 429);
    if (!env.EPC_TOKEN) return json({ none: true, why: "off" });
    return json(await home(env, { pc: q("pc"), a: q("a"), u: q("u") }));
  }

  if (path === "/ae-data/epc/commercial") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!(await allowance(request, "epcnd", 30))) return json({ none: true, why: "limit" }, 429);
    if (!env.EPC_TOKEN) return json({ none: true, why: "off" });
    return json(await commercial(env, { pc: q("pc"), a: q("a") }));
  }

  if (path === "/ae-data/epc/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await streetCounts(env, d, s, info.name, info.postcodes);
    if (!v || v.n < 5) return json({ none: true, n: v ? v.n : 0 }, 200, 3600);
    return json(Object.assign({ name: info.name }, v), 200, 21600);
  }

  if (path === "/ae-data/broadband") {
    const place = await placeForPath(env, q("p"));
    if (!place) return json({ none: true }, 404, 3600);
    const t = await placeTotals(env, place, 3);
    return json(t, 200, t.pending ? 0 : 21600);
  }

  if (path === "/ae-data/crime" || path === "/ae-data/schools" || path === "/ae-data/air" || path === "/ae-data/ev" || path === "/ae-data/connect"
    || path === "/ae-data/nhs" || path === "/ae-data/census" || path === "/ae-data/places" || path === "/ae-data/childcare"
    || path === "/ae-data/food" || path === "/ae-data/brownfield" || path === "/ae-data/countryside") {
    const place = await placeForPath(env, q("p"));
    if (!place) return json({ none: true }, 404, 3600);
    const v = path === "/ae-data/crime" ? await crimeFor(env, place) : path === "/ae-data/air" ? await airFor(env, place)
      : path === "/ae-data/connect" ? await connectFor(env, place)
      : path === "/ae-data/nhs" ? await nhsFor(env, place) : path === "/ae-data/census" ? await censusFor(env, place)
      : path === "/ae-data/places" ? await placesFor(env, place) : path === "/ae-data/childcare" ? await childcareFor(env, place)
      : path === "/ae-data/food" ? await foodFor(env, place) : path === "/ae-data/brownfield" ? await brownfieldFor(env, place)
      : path === "/ae-data/countryside" ? await countrysideFor(env, place)
      : path === "/ae-data/ev" ? await evFor(env, place) : await schoolsFor(env, place);
    return json(v, 200, v.none ? 600 : v.pending ? 60 : 21600);
  }

  if (path === "/ae-data/brownfield/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await brownfieldForStreet(env, d, s, info.name, info.postcodes);
    return json(v, 200, v.none ? 3600 : v.pending ? 60 : 21600);
  }

  if (path === "/ae-data/flood/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await floodForStreet(env, d, info.name, info.postcodes);
    return json(v, 200, v.none ? 600 : 1800);
  }

  if (path === "/ae-data/drive/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await driveForStreet(env, d, info.name, info.postcodes);
    return json(v, 200, v.none ? 600 : 86400);
  }
  if (path === "/ae-data/drive") {
    const place = await placeForPath(env, q("p"));
    if (!place) return json({ none: true }, 404, 3600);
    const v = await driveForPlace(env, place);
    return json(v, 200, v.none ? 600 : 86400);
  }

  if (path === "/ae-data/planning/street" || path === "/ae-data/transport/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = path === "/ae-data/planning/street"
      ? await planningForStreet(env, d, s, info.name, info.postcodes)
      : await transportForStreet(env, d, s, info.name, info.postcodes);
    return json(v, 200, v.none || v.pending ? 600 : 21600);
  }

  if (path === "/ae-data/places/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await placesForStreet(env, d, s, info.name, info.postcodes);
    return json(v, 200, v.none || v.pending ? 600 : 21600);
  }

  if (path === "/ae-data/noise/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await noiseForStreet(env, d, s, info.name, info.postcodes);
    return json(v, 200, v.none || v.pending ? 600 : 86400);
  }

  if (path === "/ae-data/surface/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await surfaceForStreet(env, d, s, info.name, info.postcodes);
    return json(v, 200, v.none || v.pending ? 600 : 86400);
  }

  if (path === "/ae-data/countryside/street" || path === "/ae-data/tenure/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    if (path === "/ae-data/tenure/street") { const v = await tenureForStreet(env, d, s); return json(v, 200, v.none ? 3600 : 21600); }
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await countrysideForStreet(env, d, s, info.name, info.postcodes);
    return json(v, 200, v.none || v.pending ? 600 : 86400);
  }

  // PropertyData lookups cost credits: only for our own pages, a few a day per visitor, and a daily cap in pdstreet.js.
  if (path === "/ae-data/sqf/street" || path === "/ae-data/hmo/street") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    if (!(await allowance(request, "pdst", 80))) return json({ none: true, why: "limit" }, 429);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = path === "/ae-data/sqf/street" ? await sqfForStreet(env, d, s, info.name, info.postcodes) : await hmoForStreet(env, d, s, info.name, info.postcodes);
    return json(v, 200, v.none ? 3600 : v.pending ? 600 : 21600);
  }

  // Broadband for a street's postcodes, one postcode, or a district / place (Ofcom Connected Nations, bbpc.js; free).
  if (path === "/ae-data/bb/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await bbForStreet(env, d, info.name, info.postcodes);
    return json(v, 200, v.none ? 3600 : 86400);
  }
  if (path === "/ae-data/bb/pc") {
    const v = await bbForPostcode(env, q("pc"));
    return json(v, v.why === "pc" ? 400 : 200, v.why === "pc" ? 0 : 86400);
  }
  if (path === "/ae-data/bb/place") {
    const place = await placeForPath(env, q("p"));
    if (!place) return json({ none: true }, 404, 3600);
    const v = await bbForPlace(env, place);
    return json(v, 200, v.none ? 3600 : 86400);
  }

  // Planning applications near a street or a postcode (our data supplier, planapps.js; 1 credit a lookup, PLAN_DAY).
  if (path === "/ae-data/planapps/street" || path === "/ae-data/planapps/pc") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (path === "/ae-data/planapps/pc") {
      const pc = cleanPostcode(q("pc"));
      if (!pc) return json({ none: true, why: "pc" }, 400);
      const idx = await dataJson(env, "reports/index.json");
      if (!idx || !(idx.districts || []).some((x) => x.d === pc.split(" ")[0])) return json({ none: true, why: "area", pc });
      if (!(await allowance(request, "papp", 12))) return json({ none: true, why: "limit" }, 429);
      const v = await planForPostcode(env, pc);
      return json(v, 200, v.pending ? 0 : 3600);
    }
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    if (!(await allowance(request, "papp", 12))) return json({ none: true, why: "limit" }, 429);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await planForStreet(env, d, s, info.name, info.postcodes);
    return json(v, 200, v.pending ? 0 : 3600);
  }

  if (path === "/ae-data/ctax/street") {
    const d = cleanDistrict(q("d")), s = q("s").toLowerCase();
    if (!d || !/^[a-z0-9-]{2,80}$/.test(s)) return json({ none: true }, 400);
    const info = await streetInfo(env, d, s);
    if (!info) return json({ none: true }, 404, 3600);
    const v = await ctaxForStreet(env, d, s, info.name, info.postcodes);
    if (v.none || v.pending) {
      // No bands for this street yet: give the council's yearly charges instead (free government figures).
      const la = await councilCtax(env, d, s, info.postcodes);
      if (la) return json(Object.assign({}, v, { name: info.name, la }), 200, v.pending ? 600 : 21600);
    }
    return json(v, 200, v.none || v.pending ? 600 : 21600);
  }

  if (path === "/ae-data/ctax/home") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!(await allowance(request, "ctax", 10))) return json({ none: true, why: "limit" }, 429);
    return json(await ctaxForHome(env, q("pc"), q("a")));
  }

  if (path === "/ae-data/lt/rooms") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!(await allowance(request, "ltrooms", 30))) return json({ none: true, why: "limit" }, 429);
    return json(await roomsFor(env, q("pc")));
  }

  if (path === "/ae-data/lt/rent") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!(await allowance(request, "ltrent", 4))) return json({ none: true, why: "limit" }, 429);
    const pc = q("pc"), a = q("a");
    const epcLookup = () => (env.EPC_TOKEN ? home(env, { pc, a }) : null);
    return json(await rentEstimate(env, { pc, a, type: q("type"), beds: q("beds"), cond: q("cond") }, epcLookup));
  }

  // The back office's material information: conservation area, Article 4 and nearby listed buildings for a postcode.
  if (path === "/ae-data/planning/pc") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!(await allowance(request, "planpc", 40))) return json({ none: true, why: "limit" }, 429);
    const v = await planningForPostcode(env, q("pc"), pcPoint);
    return json(v, v.why === "pc" ? 400 : 200, v.none ? 0 : 3600);
  }
  if (path === "/ae-data/area/check") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!(await allowance(request, "areacheck", 40))) return json({ none: true, why: "limit" }, 429);
    const v = await areaCheck(env, q("pc"));
    return json(v, 200, v.none ? 0 : 3600);
  }

  if (path === "/ae-data/sold/home") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!(await allowance(request, "soldhome", 60))) return json({ none: true, why: "limit" }, 429);
    return json(await soldForHome(env, q("pc"), q("a")));
  }

  if (path === "/ae-data/lt/lha") {
    if (!url.searchParams.get("pc")) return json(lhaAll(), 200, 86400);
    if (!(await allowance(request, "ltlha", 200))) return json({ none: true, why: "limit" }, 429);
    const v = await lhaForPostcode(env, q("pc"));
    return json(v, 200, v.why === "input" ? 0 : 86400);
  }
  if (path === "/ae-data/lt/town") {
    const v = await ltTown(env, q("t").toLowerCase());
    if (!v) return json({ none: true }, 404, 3600);
    return json(v, 200, v.demand ? 21600 : 900);
  }
  if (path === "/ae-data/hmo/home") {
    if (!fromOurSite(request)) return json({ none: true }, 403);
    if (!(await allowance(request, "lthmo", 15))) return json({ none: true, why: "limit" }, 429);
    return json(await hmoForHome(env, q("pc"), q("a")));
  }

  if (path === "/ae-data/comrents") {
    const v = await commercialRents(env);
    return json(v, 200, v.none ? 600 : v.pending ? 60 : 21600);
  }

  if (path === "/ae-data/newhomes") {
    const v = await newHomes(env);
    return json(v, 200, v.none ? 600 : v.pending ? 15 : 21600);
  }

  if (path === "/ae-data/reviews") {
    const v = await googleReviews(env);
    return json(v, 200, v.none ? 3600 : 21600);
  }

  if (path === "/ae-data/transport") {
    const place = await placeForPath(env, q("p"));
    if (!place) return json({ none: true }, 404, 3600);
    const v = await transportForPlace(env, place);
    return json(v, 200, v.none ? 600 : 21600);
  }

  return json({ error: "notfound" }, 404);
}

export default {
  async fetch(request, env, ctx) {
    try { return await handle(request, env, ctx); }
    catch (e) { return json({ error: "server" }, 500); }
  },
};
