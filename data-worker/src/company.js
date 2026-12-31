// Companies House checks for the office (company sellers and buyers): the public register's own data, nothing
// private. Free API key from the Companies House developer hub (secret CH_KEY), sent as the Basic auth user name.
// Limit: 600 calls per 5 minutes for the whole key; each check makes 4 calls.
import { fetchWithTimeout } from "./util.js";

export const CH = "https://api.company-information.service.gov.uk";

function chHeaders(env) {
  return { authorization: "Basic " + btoa(env.CH_KEY + ":"), accept: "application/json" };
}
async function chGet(env, path, fetchImpl) {
  try {
    const r = await (fetchImpl || fetchWithTimeout)(CH + path, { headers: chHeaders(env) }, 8000);
    if (r.status === 404) return { missing: true };
    if (!r.ok) return null;
    return await r.json();
  } catch (e) { return null; }
}

// "assured estates group" -> a short list; "17612381" or "sc123456" -> that company
export function companyNumber(q) {
  const t = String(q || "").toUpperCase().replace(/\s+/g, "");
  if (/^\d{1,8}$/.test(t)) return t.padStart(8, "0");
  if (/^(SC|NI|OC|SO|NC|R0|LP|SL|FC|SE|IP|SP|RS|NP|NO)\d{1,6}$/.test(t)) return t.slice(0, 2) + t.slice(2).padStart(6, "0");
  return "";
}

export async function searchCompanies(env, q, fetchImpl) {
  if (!env.CH_KEY) return { none: true, why: "off" };
  const text = String(q || "").trim().slice(0, 120);
  if (text.length < 2) return { none: true, why: "input" };
  const j = await chGet(env, "/search/companies?items_per_page=8&q=" + encodeURIComponent(text), fetchImpl);
  if (!j) return { none: true, why: "error" };
  return { items: (j.items || []).slice(0, 8).map((c) => ({ no: c.company_number, name: c.title, status: c.company_status, made: c.date_of_creation || "", addr: c.address_snippet || "" })) };
}

const ROLE = { director: "Director", secretary: "Secretary", "llp-member": "LLP member", "llp-designated-member": "LLP designated member", "corporate-director": "Corporate director" };

// One company: status, address, age, accounts and confirmation statement due dates, current officers and people with
// significant control, and simple warning flags for the office to look at.
export async function companyCheck(env, num, fetchImpl) {
  if (!env.CH_KEY) return { none: true, why: "off" };
  const no = companyNumber(num);
  if (!no) return { none: true, why: "input" };
  const p = await chGet(env, "/company/" + no, fetchImpl);
  if (!p) return { none: true, why: "error" };
  if (p.missing) return { none: true, why: "notfound" };
  const [off, psc] = await Promise.all([
    chGet(env, "/company/" + no + "/officers?items_per_page=50", fetchImpl),
    chGet(env, "/company/" + no + "/persons-with-significant-control?items_per_page=25", fetchImpl),
  ]);
  const today = new Date().toISOString().slice(0, 10);
  const a = p.registered_office_address || {};
  const out = {
    no, name: p.company_name, status: p.company_status, type: p.type, made: p.date_of_creation || "", ceased: p.date_of_cessation || "",
    office: [a.premises, a.address_line_1, a.address_line_2, a.locality, a.region, a.postal_code].filter(Boolean).join(", "),
    sic: p.sic_codes || [],
    accountsDue: (p.accounts && p.accounts.next_due) || "", accountsLate: !!(p.accounts && p.accounts.overdue),
    csDue: (p.confirmation_statement && p.confirmation_statement.next_due) || "", csLate: !!(p.confirmation_statement && p.confirmation_statement.overdue),
    charges: !!p.has_charges, insolvency: !!p.has_insolvency_history,
    officers: ((off && off.items) || []).filter((o) => !o.resigned_on).map((o) => ({ name: o.name, role: ROLE[o.officer_role] || o.officer_role, since: o.appointed_on || "", nat: o.nationality || "" })),
    psc: ((psc && psc.items) || []).filter((x) => !x.ceased_on && !x.ceased).map((x) => ({ name: x.name || x.description || "", kind: x.kind || "", control: (x.natures_of_control || []).map((n) => n.replace(/-/g, " ")) })),
    url: "https://find-and-update.company-information.service.gov.uk/company/" + no,
  };
  const flags = [];
  if (out.status && out.status !== "active") flags.push("Company status is " + out.status.replace(/-/g, " ") + ".");
  if (out.accountsLate || (out.accountsDue && out.accountsDue < today)) flags.push("Accounts are overdue.");
  if (out.csLate || (out.csDue && out.csDue < today)) flags.push("Confirmation statement is overdue.");
  if (out.insolvency) flags.push("The company has insolvency history.");
  if (out.charges) flags.push("The company has registered charges (for example a mortgage): check who must consent to a sale.");
  if (out.made && out.made > new Date(Date.now() - 365 * 86400000).toISOString().slice(0, 10)) flags.push("The company is less than a year old.");
  if (!out.psc.length) flags.push("No current person with significant control is listed: ask who owns and controls it.");
  if (off && off.items && !out.officers.length) flags.push("No current officers are listed.");
  out.flags = flags;
  return out;
}

// New property companies near us, for the office's letters about auctions, lettings and selling: companies
// incorporated in the last few days whose business is buying, selling or letting their own property, or
// developing building projects, with a registered office in a postcode area we cover. Public register data;
// letters go to the company at its registered office. One advanced search call per code, kept a day in KV.
export const NEW_SIC = { "68100": "Buying and selling own property", "68209": "Letting own property", "41100": "Property development" };
const OUR_PC = /^(B|CV|DY|ST|WS|WV|WR|TF|SY|DE1[3-5]|CW3)\d/;

export async function newPropertyCompanies(env, days, fetchImpl, kv) {
  if (!env.CH_KEY) return { none: true, why: "off" };
  const n = Math.max(1, Math.min(31, parseInt(days, 10) || 7));
  const to = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
  const from = new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
  const key = "chnew:" + from + ":" + to;
  if (kv) { const rec = await kv.get(env, key); if (rec && rec.v && Date.now() - rec.at < 86400000) return rec.v; }
  const seen = new Map();
  let failed = 0;
  for (const sic of Object.keys(NEW_SIC)) {
    let start = 0;
    for (let page = 0; page < 3; page++) {
      const j = await chGet(env, `/advanced-search/companies?sic_codes=${sic}&incorporated_from=${from}&incorporated_to=${to}&company_status=active&size=5000&start_index=${start}`, fetchImpl);
      if (!j || j.missing) { if (!j) failed++; break; }
      const items = j.items || [];
      for (const c of items) {
        const a = c.registered_office_address || {};
        const pc = String(a.postal_code || "").toUpperCase().replace(/\s+/g, " ").trim();
        if (!OUR_PC.test(pc.replace(/\s/g, ""))) continue;
        const was = seen.get(c.company_number);
        if (was) { if (!was.what.includes(NEW_SIC[sic])) was.what.push(NEW_SIC[sic]); continue; }
        seen.set(c.company_number, {
          no: c.company_number, name: c.company_name, made: c.date_of_creation || "", what: [NEW_SIC[sic]],
          office: [a.premises, a.address_line_1, a.address_line_2, a.locality, a.region].filter(Boolean).join(", "), pc,
          url: "https://find-and-update.company-information.service.gov.uk/company/" + c.company_number,
        });
      }
      start += items.length;
      if (!items.length || start >= (j.hits || 0)) break;
    }
  }
  if (failed === Object.keys(NEW_SIC).length) return { none: true, why: "error" };
  const items = [...seen.values()].sort((a, b) => (b.made || "").localeCompare(a.made || "") || a.pc.localeCompare(b.pc));
  const out = { from, to, n: items.length, items };
  if (kv && !failed) await kv.put(env, key, out, 2);
  return out;
}
