// One landlord database guide for each of England's 47 counties (Thanby, 24 Dec 2026: "do one guide for every county").
// The database covers England only and opens region by region, so each guide carries its own dates, first payments,
// councils, prices, rents and neighbouring deadlines. counties.json: council prices from the UK House Price Index
// (HM Land Registry, October 2026) and rents from the Office for National Statistics (November 2026).
import { readFileSync } from "node:fs";
const here = new URL(".", import.meta.url);
export const counties = JSON.parse(readFileSync(new URL("counties.json", here), "utf8"));
const REGIONS = { // first day and last day of each region's window (GOV.UK)
  "West Midlands": ["2026-12-15", "2027-03-14"], "East of England": ["2027-01-15", "2027-04-14"], "East Midlands": ["2027-02-15", "2027-05-14"],
  "South East": ["2027-03-15", "2027-06-14"], "Yorkshire and the Humber": ["2027-04-15", "2027-07-14"], "North West": ["2027-05-15", "2027-08-14"],
  "North East": ["2027-06-15", "2027-09-14"], "London": ["2027-07-15", "2027-10-14"], "South West": ["2027-08-15", "2027-11-14"] };
const DAY = 86400000, utc = (s) => Date.parse(s + "T00:00:00Z");
const say = (s) => new Date(utc(s)).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const gbp = (n) => "£" + n.toLocaleString("en-GB");
// GOV.UK's formula, rounded down to the penny: (65 / year length) * (year length - days before 15 November 2027).
export function firstPayment(day) {
  const d = new Date(utc(day)), end = Date.UTC(d.getUTCFullYear() + 1, d.getUTCMonth(), d.getUTCDate()), len = Math.round((end - d) / DAY);
  const free = Math.max(0, Math.round((utc("2027-11-15") - d) / DAY));
  return "£" + (Math.floor(65 * (len - free) / len * 100 + 1e-9) / 100).toFixed(2);
}
const list = (a) => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const plain = (n) => n.replace(" county", "");
export const countySlug = (c) => "landlord-database-" + c.slug;
const reg = (r) => (r === "London" ? "London" : "the " + r.replace(/^the /, "")) + (/of England|Humber|London/.test(r) ? "" : " region");
export function countyGuide(c) {
  const [open, end] = REGIONS[c.region], name = plain(c.name), isWM = c.slug === "west-midlands", inN = isWM ? "the West Midlands county" : name;
  const odd = c.councils.filter((x) => x.region), oddR = odd.length ? odd[0].region : null, two = c.councils.filter((x) => x.district), one = c.councils.filter((x) => !x.district);
  const mid = [0, 1, 2].map((m) => { const d = new Date(utc(open)); d.setUTCMonth(d.getUTCMonth() + m); return d.toISOString().slice(0, 10); });
  const byPrice = c.councils.slice().sort((a, b) => a.price - b.price), lo = byPrice[0], hi = byPrice[byPrice.length - 1], n = c.councils.length;
  const near = c.near.map((x) => counties.find((y) => y.name === x)), diff = near.filter((x) => x.region !== c.region).sort((a, b) => utc(REGIONS[a.region][1]) - utc(REGIONS[b.region][1])), same = near.filter((x) => x.region === c.region);
  const rents = c.councils.filter((x) => x.rent), fromTo = `${firstPayment(open)} to ${firstPayment(end)}`;
  const who = n === 1 ? `${c.councils[0].name} has one council that deals with private renting.`
    : two.length ? `${name} has two layers of council. Private renting is dealt with by the ${two.length} district and borough councils${one.length ? `, and by ${list(one.map((x) => x.name))}, which ${one.length > 1 ? "run their" : "runs its"} own services` : ""}.`
    : `Private renting in ${inN} is dealt with by ${n} separate councils${n > 12 ? "" : `: ${list(c.councils.map((x) => x.name))}`}.`;
  const late = odd.length && utc(REGIONS[oddR][1]) > utc(end) ? REGIONS[oddR][1] : end;
  const S = [];
  S.push({ id: "short-answer", heading: "The short answer", blocks: [
    { p: `If you let a home in ${inN}, you must register yourself and the property on the government's landlord database by midnight on ${say(end)}. ${isWM || name === "Greater London" ? "The county is" : name + " is"} in ${reg(c.region)}, where registration runs from ${say(open)}.` },
    ...(odd.length ? [{ note: `${list(odd.map((x) => x.name))} ${odd.length > 1 ? "count" : "counts"} as ${reg(oddR)}, not ${reg(c.region)}. Homes there have a different window: ${say(REGIONS[oddR][0])} to ${say(REGIONS[oddR][1])}.`, title: "One county, two deadlines" }] : []),
    { p: "It is where the property is that counts, not where you live. You register online on GOV.UK, in a service called Register your rental property. The landlord has to start the registration and pay, even when an agent manages the home." },
  ] });
  S.push({ id: "download", heading: "Free guide to download", blocks: [{ service: true }] });
  S.push({ id: "fee", heading: `What you will pay in ${name}`, blocks: [
    { p: `The fee is £65 a year for each property, but the first payment is smaller. In ${inN} it runs from ${fromTo}, and goes up a little each day.` },
    { steps4: [...mid, end].map((d) => ({ day: say(d), pay: firstPayment(d) })) },
    { calc: { open, end: late, first: firstPayment(open), name: inN } },
    { p: `All your properties renew on the same date, at £65 each.` },
  ] });
  S.push({ id: "councils", heading: `Which council enforces it in ${name}`, blocks: [
    { p: who + (two.length ? " Your district council is the one with the duty to enforce the rules. The county council can also issue penalties." : "") + ` The council can fine a landlord up to £7,000 for not registering, and up to £40,000 for false information or repeated breaches.` },
    ...(n > 3 ? [{ picker: c.councils.map((x) => ({ name: x.name, price: gbp(x.price), ch: x.ch ? (x.ch > 0 ? "up " : "down ") + Math.abs(x.ch).toFixed(1) + "% in a year" : "no change in a year", rent: x.rent ? gbp(x.rent) : "", end: say(REGIONS[x.region || c.region][1]) })) }] : []),
    { fold: n > 3 ? `See all ${n} councils` : "", table: { head: ["Council", "Average house price", "Change in a year", ...(odd.length ? ["Deadline"] : [])], rows: c.councils.map((x) => [x.name, gbp(x.price), (x.ch > 0 ? "up " : x.ch < 0 ? "down " : "") + (x.ch ? Math.abs(x.ch).toFixed(1) + "%" : "no change"), ...(odd.length ? [say(REGIONS[x.region || c.region][1])] : [])]) } },
    ...(n > 1 ? [{ p: `Prices are for October 2026. ${lo.name} is the lowest of the ${n} at ${gbp(lo.price)}, and ${hi.name} the highest at ${gbp(hi.price)}.` + (n > 2 ? ` If you let homes in more than one of these areas, each council deals with the homes in its own area, but you only register yourself once.` : "") }] : [{ p: "Prices are for October 2026." }]),
  ] });
  if (c.slug === "surrey") S[S.length - 1].blocks.push({ title: "Surrey's councils change on 1 April 2027", note: "The district and borough councils and the county council are due to be replaced by two new councils, East Surrey and West Surrey, on 1 April 2027. That is before Surrey's deadline, so from then on it is one of the new councils that deals with private renting." });
  if (rents.length) {
    const y = (x) => (x.rent * 1200 / x.price).toFixed(1) + "%";
    S.push({ id: "rents", heading: `Rents in ${name}`, blocks: [
      { p: `You will be asked for the rent when you register. ${rents.map((x) => `In ${x.name} the average private rent was ${gbp(x.rent)} a month in November 2026, ${x.rent < x.prev ? "down" : "up"} from ${gbp(x.prev)} a year earlier.`).join(" ")}` },
      { bars: rents.map((x) => ({ name: x.name, beds: x.beds, ret: y(x) })) },
      { p: "The simple return is a year of the average rent set against the average house price, before any costs. It is a guide to the area, not to one property." },
    ] });
  }
  S.push({ id: "ready", heading: "What to have ready", blocks: [
    { ticks: ["Your contact details, date of birth and proof of identity.", "The address, type, number of bedrooms and tenure of each property.", "The rent, and the number of tenants and households.", "The gas safety certificate, electrical safety report and energy certificate.", `Any licence from ${n === 1 ? "the council" : "your council"}. Check its website for HMO and selective licensing in your street.`] },
    { p: "Certificates and tenancy details can follow within 28 days. Joint landlords must each register. A licensed HMO needs one registration, not one for each room." },
  ] });
  if (diff.length || same.length) S.push({ id: "border", heading: `If you also let homes near ${name}`, blocks: [
    ...(diff.length ? [{ p: `${list(diff.map((x) => plain(x.name)))} ${diff.length > 1 ? "are" : "is"} next door but in ${new Set(diff.map((x) => x.region)).size > 1 ? "other regions" : "another region"}, so the dates are not the same.` },
      { table: { head: ["County", "Region", "Deadline"], rows: diff.map((x) => [plain(x.name), x.region, say(REGIONS[x.region][1])]) } }] : []),
    ...(same.length ? [{ p: `${list(same.map((x) => plain(x.name)))} ${same.length > 1 ? "have" : "has"} the same deadline as ${inN}.` }] : []),
  ] });
  const local = c.region === "West Midlands" && c.slug !== "herefordshire";
  if (local) S.push({ id: "help", heading: `Letting or selling in ${name}`, blocks: [{ p: `We are based in the region and cover ${inN}. If the new rules have you thinking about whether to keep a property, a free valuation tells you where you stand. We sell homes with the tenant in place or empty.` }] });
  const faq = [
    { q: `When is the landlord database deadline in ${name}?`, a: `Midnight on ${say(end)}. Registration for ${reg(c.region)} runs from ${say(open)}.` + (odd.length ? ` ${list(odd.map((x) => x.name))} ${odd.length > 1 ? "have" : "has"} until ${say(REGIONS[oddR][1])}.` : "") },
    { q: `How much does it cost to register a rental property in ${name}?`, a: `The fee is £65 a year for each property. The first payment is reduced to between ${firstPayment(open)} and ${firstPayment(end)}, depending on the day you register.` },
    { q: `Who can fine me for not registering in ${name}?`, a: n === 1 ? `The council. The fine can be up to £7,000 for not registering.` : `The council for the area the property is in${two.length ? ", which is the district or borough council in most of the county" : ""}. The fine can be up to £7,000 for not registering.` },
    { q: "Can my letting agent register for me?", a: "Not from start to finish. The landlord must start the registration and pay the fee. An agent can then add the tenancy, licence and safety details." },
    ...(diff.length ? [{ q: `I live in ${name} but my rental is in ${plain(diff[0].name)}. Which date applies?`, a: `The one for ${plain(diff[0].name)}, which is ${say(REGIONS[diff[0].region][1])}. The deadline follows the property, not the landlord.` }] : []),
  ];
  const g = (s) => "/lettings/guides/" + s;
  return { slug: countySlug(c), photo: c.photo, alt: c.alt, open, end, place: inN, title: `Landlord database in ${name}: register by ${say(end)}`, seo_title: `Landlord Database ${name}: Deadline ${say(end).replace(/ (\w{3})\w* /, " $1 ")}`,
    description: `Landlords in ${name} must register by ${say(end)}. See the first payment (${fromTo}), which council enforces it, and download a free guide.`,
    area: name, published: "2026-12-24", updated: "2026-12-24",
    summary: `Every landlord letting a home in ${inN} must register it with the government. Here are the dates, the real first payment and the council that checks, with a free guide to download.`,
    key_facts: [{ value: say(end), label: "deadline, at midnight" }, { value: say(open), label: open < "2026-12-24" ? "registration opened" : "registration opens" }, { value: fromTo, label: "first payment for each property" }, { value: "Up to £7,000", label: "fine for not registering" }],
    sections: S, faq,
    related: [{ title: "How to register on the landlord database, step by step", href: g("landlord-database-register-rental-property") }, ...same.concat(diff).slice(0, 4).map((x) => ({ title: `Landlord database in ${plain(x.name)}`, href: g(countySlug(x)) })), { title: "The Renters' Rights Act for landlords", href: g("renters-rights-act-landlords-guide") }, { title: "Landlord safety certificates: gas, electrics and alarms", href: g("landlord-safety-certificates-gas-electrical-alarms") }],
    sources: [{ name: "GOV.UK: Register your rental property", url: "https://www.gov.uk/register-your-rental-property" }, { name: "GOV.UK: Guidance for landlords, with the regional dates and fee", url: "https://www.gov.uk/guidance/register-your-rental-property-service-guidance-for-landlords" }, { name: "GOV.UK: Regions of England and their local councils", url: "https://assets.publishing.service.gov.uk/media/6adb3b992263175ac2aca36b/Regions_of_England_and_their_local_councils.pdf" }, { name: "HM Land Registry: UK House Price Index, October 2026", url: "https://landregistry.data.gov.uk/app/ukhpi" }, ...(c.slug === "surrey" ? [{ name: "GOV.UK: Surrey local government reorganisation", url: "https://www.gov.uk/government/collections/surrey-local-government-reorganisation" }] : []), ...rents.map((x) => ({ name: `Office for National Statistics: Housing prices in ${x.name}`, url: `https://www.ons.gov.uk/visualisations/housingpriceslocal/${x.code}/` }))] };
}
