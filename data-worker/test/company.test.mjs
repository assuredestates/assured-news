import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
import { companyNumber, searchCompanies, companyCheck } from "../src/company.js";
import { res, stubFetch } from "./helpers.mjs";

// Made-up companies and people only.
const PROFILE = {
  company_name: "EXAMPLE HOMES LIMITED", company_status: "active", type: "ltd", date_of_creation: "2015-03-02",
  registered_office_address: { address_line_1: "1 Example Street", locality: "Stoke-on-Trent", postal_code: "ST1 1AA" },
  sic_codes: ["68100"], accounts: { next_due: "2099-09-30", overdue: false },
  confirmation_statement: { next_due: "2099-03-16", overdue: false }, has_charges: true, has_insolvency_history: false,
};
const OFFICERS = { items: [
  { name: "SMITH, Jane", officer_role: "director", appointed_on: "2015-03-02", nationality: "British" },
  { name: "JONES, Old", officer_role: "director", appointed_on: "2015-03-02", resigned_on: "2019-01-01" },
] };
const PSC = { items: [
  { name: "Ms Jane Smith", kind: "individual-person-with-significant-control", natures_of_control: ["ownership-of-shares-75-to-100-percent"] },
  { name: "Mr Gone", ceased_on: "2018-01-01", natures_of_control: [] },
] };

test("company numbers are tidied", () => {
  assert.equal(companyNumber("1234567"), "01234567");
  assert.equal(companyNumber(" 0123 4567 "), "01234567");
  assert.equal(companyNumber("sc12345"), "SC012345");
  assert.equal(companyNumber("Example Homes"), "");
  assert.equal(companyNumber("123456789"), "");
});

test("no key: nothing is fetched", async () => {
  const log = stubFetch([]);
  assert.deepEqual(await searchCompanies({}, "example"), { none: true, why: "off" });
  assert.deepEqual(await companyCheck({}, "01234567"), { none: true, why: "off" });
  assert.equal(log.length, 0);
});

test("search sends the key as the Basic user name and keeps a short list", async () => {
  const log = stubFetch([["/search/companies", () => res(200, { items: [{ company_number: "01234567", title: "EXAMPLE HOMES LIMITED", company_status: "active", date_of_creation: "2015-03-02", address_snippet: "1 Example Street, ST1 1AA" }] })]]);
  const v = await searchCompanies({ CH_KEY: "made-up-key" }, "example homes");
  assert.deepEqual(v.items, [{ no: "01234567", name: "EXAMPLE HOMES LIMITED", status: "active", made: "2015-03-02", addr: "1 Example Street, ST1 1AA" }]);
  assert.equal(log[0].headers.authorization, "Basic " + btoa("made-up-key:"));
  assert.ok(log[0].url.includes("q=example%20homes"));
});

test("check: current officers and owners only, and flags for the office", async () => {
  stubFetch([
    ["/officers", () => res(200, OFFICERS)],
    ["/persons-with-significant-control", () => res(200, PSC)],
    ["/company/01234567", () => res(200, PROFILE)],
  ]);
  const v = await companyCheck({ CH_KEY: "k" }, "1234567");
  assert.equal(v.name, "EXAMPLE HOMES LIMITED");
  assert.equal(v.office, "1 Example Street, Stoke-on-Trent, ST1 1AA");
  assert.deepEqual(v.officers.map((o) => o.name), ["SMITH, Jane"]);
  assert.equal(v.officers[0].role, "Director");
  assert.deepEqual(v.psc.map((p) => p.name), ["Ms Jane Smith"]);
  assert.deepEqual(v.psc[0].control, ["ownership of shares 75 to 100 percent"]);
  assert.deepEqual(v.flags, ["The company has registered charges (for example a mortgage): check who must consent to a sale."]);
  assert.ok(v.url.endsWith("/company/01234567"));
});

test("check: late filings, dissolved status and missing owners are flagged", async () => {
  const p = Object.assign({}, PROFILE, { company_status: "dissolved", has_charges: false, accounts: { next_due: "2020-01-01", overdue: true }, confirmation_statement: { next_due: "2020-01-01" } });
  stubFetch([["/officers", () => res(200, { items: [] })], ["/persons-with-significant-control", () => res(200, { items: [] })], ["/company/", () => res(200, p)]]);
  const v = await companyCheck({ CH_KEY: "k" }, "01234567");
  assert.deepEqual(v.flags, [
    "Company status is dissolved.",
    "Accounts are overdue.",
    "Confirmation statement is overdue.",
    "No current person with significant control is listed: ask who owns and controls it.",
    "No current officers are listed.",
  ]);
});

test("check: unknown company and bad input", async () => {
  stubFetch([["/company/", () => res(404, { errors: [] })]]);
  assert.deepEqual(await companyCheck({ CH_KEY: "k" }, "09999999"), { none: true, why: "notfound" });
  assert.deepEqual(await companyCheck({ CH_KEY: "k" }, "not a number"), { none: true, why: "input" });
});

test("company routes answer only the internal host, never the public site", async () => {
  stubFetch([["/search/companies", () => res(200, { items: [] })]]);
  const env = { CH_KEY: "k" };
  const pub = await worker.fetch(new Request("https://assuredestates.co.uk/company/search?q=example"), env, {});
  assert.notEqual(pub.status, 200);
  const pub2 = await worker.fetch(new Request("https://assuredestates.co.uk/ae-data/company/search?q=example"), env, {});
  assert.equal(pub2.status, 404);
  const inside = await worker.fetch(new Request("https://ae-internal/company/search?q=example"), env, {});
  assert.equal(inside.status, 200);
  assert.deepEqual(await inside.json(), { items: [] });
  assert.equal(inside.headers.get("cache-control"), "private, no-store");
});
