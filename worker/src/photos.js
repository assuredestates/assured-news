// Which photo goes with which news item (2 Jan 2027: Thanby saw the same pictures again and again).
// Every article, edition and weekly story gets its own photo from photos.json, oldest item first, so a photo is not used
// twice until the lists run out, and then the one used longest ago comes back. Because the oldest item chooses first,
// adding news never changes the photos already on older items. One page never shows the same photo twice.
import BUNDLED from "../../photos.json" with { type: "json" };

const ID = /^\d{9,13}-[0-9a-f]{12}$/;
// Words to look for, in order: first the town, then the subject. Each names one or more lists in photos.json.
const TOWNS = [[/new street/i, ["station", "birmingham"]], [/stoke|burslem|hanley|longton|tunstall|fenton/i, ["stoke"]], [/birmingham/i, ["birmingham"]], [/solihull/i, ["solihull"]],
  [/coventry/i, ["coventry"]], [/wolverhampton/i, ["wolverhampton"]], [/walsall/i, ["walsall"]], [/lichfield/i, ["lichfield"]], [/sutton coldfield/i, ["sutton"]],
  [/warwick\b|warwickshire/i, ["warwick", "leamington"]], [/leamington/i, ["leamington"]], [/dudley/i, ["dudley"]], [/nuneaton/i, ["nuneaton"]], [/cannock/i, ["cannock"]], [/shrewsbury|shropshire/i, ["shrewsbury"]], [/telford|ironbridge/i, ["telford"]],
  [/\bstafford\b/i, ["stafford"]], [/staffordshire(?! and the)/i, ["staffordshire"]]];
const SUBJECTS = [[/\bauction/i, ["gavel"]], [/solar/i, ["solar"]], [/stove|wood.burn/i, ["stove"]], [/car charger|electric car/i, ["ev"]], [/church|chancel/i, ["church"]], [/farm|smallholding|septic/i, ["farm"]],
  [/\btrees?\b|knotweed/i, ["tree"]], [/fence|boundar|garden|driveway/i, ["fence", "farm"]], [/winter|christmas/i, ["snow"]], [/listed building|conservation|timber/i, ["cottage"]], [/bungalow|annexe/i, ["bungalow", "cottage"]],
  [/town cent|high street/i, ["high"]], [/commercial/i, ["office"]], [/extension|conservatory|windows|fensa/i, ["glass"]], [/new.build|new homes|off.plan|development|building regulations|loft/i, ["build", "estate"]],
  [/leasehold|\bflats?\b|ground rent|flying freehold/i, ["flat"]], [/video|online|charger|digital/i, ["tablet"]], [/interest rate|bank rate|base rate/i, ["bank", "money", "calc"]], [/mortgage|lender/i, ["calc", "keys"]],
  [/moving|vacant|downsiz|lodger|at the same time/i, ["boxes"]], [/first.time|first home|completion|keys|sold stc|landlord|lettings/i, ["keys"]],
  [/\btax|stamp duty|deposit|proof of funds|economy|price reduction|down valuation|value\b|care\b/i, ["calc", "money"]],
  [/form\b|register|title|searches|insurance|covenant|solicitor|contract|memorandum|attorney|tenants|rights of way|certificate|agreement|offer|information|unregistered|agency|epc/i, ["sign"]],
  [/terraced/i, ["terrace"]], [/house prices|market|survey|cheapest/i, ["aerial"]], [/shared ownership|right to buy|unadopted|non-standard/i, ["estate"]]];
export const GENERAL = ["home", "terrace", "estate", "aerial", "cottage"];

export const cleanPool = (j) => { const o = {}; for (const [k, v] of Object.entries((j && j.pool) || {})) if (Array.isArray(v)) { const l = v.filter((x) => typeof x === "string" && ID.test(x)); if (l.length) o[k] = l; } return o; };
export const BUILT_IN = cleanPool(BUNDLED);
export const photoIdOf = (url) => { const m = /^https:\/\/images\.unsplash\.com\/photo-(\d{9,13}-[0-9a-f]{12})(?:\?|$)/.exec(url || ""); return m ? m[1] : ""; };

// The general photos, one from each list in turn, so neighbours do not look alike.
const mix = (pool) => { const ls = GENERAL.map((k) => pool[k] || []), out = []; for (let i = 0; i < Math.max(...ls.map((l) => l.length)); i++) for (const l of ls) if (l[i]) out.push(l[i]); return out; };
const listsFor = (town, text) => { const t = (TOWNS[0][0].test(text) && TOWNS[0]) || TOWNS.find(([re]) => re.test(town)) || TOWNS.find(([re]) => re.test(text)), s = SUBJECTS.find(([re]) => re.test(text)); return [...(t ? t[1] : []), ...(s ? s[1] : [])]; };

// What needs a photo, oldest first: { key, at, town, text, own }.
export function wants(eds, arts) {
  const out = [];
  for (const r of eds) {
    out.push({ key: "/news/" + r.id, at: r.published_at || Infinity, town: "", text: "", own: r.ed.photo });
    r.ed.stories.forEach((s) => out.push({ key: `/news/${r.id}#${s.slug}`, at: r.published_at || Infinity, town: s.category, text: s.category + " " + s.headline, own: s.photo }));
  }
  for (const r of arts) out.push({ key: "/news/" + r.slug, at: r.published_at || Infinity, town: r.art.area || "", text: r.art.title, own: photoIdOf(r.art.image && r.art.image.url) });
  return out.map((w, i) => [w, i]).sort((a, b) => (a[0].at === b[0].at ? (a[0].key < b[0].key ? -1 : 1) : a[0].at - b[0].at)).map((x) => x[0]);
}

export function assign(list, pool = BUILT_IN) {
  const general = mix(pool), last = new Map(), times = new Map(), by = new Map();
  const n = (id) => times.get(id) || 0;
  list.forEach((w, i) => {
    let id = ID.test(w.own || "") && !n(w.own) ? w.own : "";
    const mine = listsFor(w.town, w.text).flatMap((k) => pool[k] || []);
    if (!id) id = mine.find((x) => !n(x)) || general.find((x) => !n(x)) || "";
    // Everything suitable has been used: take the one used least, and of those the one used longest ago.
    if (!id) id = [...mine, ...general].sort((a, b) => n(a) - n(b) || last.get(a) - last.get(b))[0];
    times.set(id, n(id) + 1); last.set(id, i); by.set(w.key, id);
  });
  return { by, general };
}

// One per page: gives each item its photo and never the same photo twice on that page.
export function picker(eds, arts, pool) {
  const { by, general } = assign(wants(eds, arts), pool), seen = new Set(), taken = new Set(by.values());
  return (key) => {
    let id = by.get(key);
    if (!id || seen.has(id)) id = general.find((x) => !seen.has(x) && !taken.has(x)) || general.find((x) => !seen.has(x)) || id || general[0];
    seen.add(id);
    return id;
  };
}
