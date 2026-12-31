import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/index.js";
const store = new Map();
const AD = { async get(k) { return store.get(k) || null; }, async put(k, v) { store.set(k, v); } };
import { buildIndex, parseCsv } from "../src/sanctions.js";
import { filesFor } from "./sanc-files.mjs";
const HEAD = ["Last Updated","Unique ID","Name 6","Name 1","Name type","\"Individual, Entity, Ship\"","D.O.B"];
const csv = ["Report Date: 20/12/2026", HEAD.join(","), "19/12/2026,RUS1,Fakeovich,Ivan,Primary Name,Individual,12/05/1965"].concat(Array.from({length:600},(_,i)=>`19/12/2026,X${i},Filler${i} Co,,Primary Name,Entity,`)).join("\n");
const sanc = filesFor(buildIndex(parseCsv(csv)));
const CH = {
  "/company/00000001": { company_name: "NEWCO HOMES LTD", company_status: "active", type: "ltd", date_of_creation: "2026-12-01", registered_office_address: { address_line_1: "1 High St", locality: "Lichfield", postal_code: "WS13 6AA" }, sic_codes: ["68100"], accounts: {}, confirmation_statement: {} },
};
const fetchImpl = async (u) => {
  u = String(u);
  if (u.includes("/sanctions/")) return sanc.fetchImpl(u);
  const p = u.replace("https://api.company-information.service.gov.uk", "");
  if (p.startsWith("/company/00000001/officers")) return Response.json({ items: [{ name: "FAKEOVICH, Ivan", officer_role: "director", appointed_on: "2026-12-01" }] });
  if (p.startsWith("/company/00000001/persons")) return Response.json({ items: [{ name: "Mrs Jane Ordinary", kind: "individual-person-with-significant-control", natures_of_control: ["ownership-of-shares-75-to-100-percent"] }] });
  if (CH[p]) return Response.json(CH[p]);
  if (p.startsWith("/advanced-search/companies")) {
    const sic = /sic_codes=(\d+)/.exec(p)[1];
    return Response.json({ hits: 2, items: [
      { company_number: "1" + sic, company_name: "WS PROPERTY " + sic + " LTD", date_of_creation: "2026-12-20", registered_office_address: { address_line_1: "2 Bird St", locality: "Lichfield", postal_code: "WS13 6PR" } },
      { company_number: "2" + sic, company_name: "LONDON LETS LTD", date_of_creation: "2026-12-20", registered_office_address: { postal_code: "SW1A 1AA" } }] });
  }
  return new Response("no", { status: 404 });
};
globalThis.fetch = fetchImpl;
const env = { AD, CH_KEY: "k", AD_ON: "" };
const get = async (u) => (await worker.fetch(new Request(u), env, { waitUntil() {} })).json();

test("office sanctions check: a listed name is flagged, an ordinary one is clear", async () => {
  const j = await get("https://ae-internal/sanctions/check?n=Ivan%20Fakeovich|person||Buyer&n=Jane%20Ordinary|person");
  assert.deepEqual(j.results.map((x) => [x.name, x.role, x.clear]), [["Ivan Fakeovich", "Buyer", false], ["Jane Ordinary", "", true]]);
  assert.equal(j.list.date, "2026-12-20");
});

test("company check with sanc=1 runs the company, officers and owners through the list", async () => {
  const j = await get("https://ae-internal/company/check?no=1&sanc=1");
  assert.deepEqual(j.sanctions.results.map((x) => [x.role, x.name, x.clear]),
    [["Company", "NEWCO HOMES LTD", true], ["Director", "Ivan FAKEOVICH", false], ["Owner (PSC)", "Jane Ordinary", true]]);
  const plain = await get("https://ae-internal/company/check?no=1");
  assert.equal(plain.sanctions, undefined);
});

test("new property companies: only our postcode areas, one row per company with every activity", async () => {
  const j = await get("https://ae-internal/company/new?days=7");
  assert.equal(j.n, 3);
  assert.ok(j.items.every((c) => c.pc.startsWith("WS13")));
  assert.ok([...store.keys()].some((k) => k.startsWith("chnew:")));
});

test("office routes are not reachable from the internet", async () => {
  const r = await worker.fetch(new Request("https://assuredestates.co.uk/sanctions/check?n=x"), env, { waitUntil() {} });
  assert.notEqual(r.status, 200);
});

import { extras, descOf } from "../src/epc.js";
import { planningForPostcode } from "../src/planning.js";

test("EPC certificate: walls and main heating descriptions in any of the shapes the schemas use", () => {
  const a = extras({ walls: [{ description: { value: "Cavity wall, as built, insulated (assumed)", language: "1" } }], main_heating: [{ description: "Boiler and radiators, mains gas" }], main_fuel: "mains gas (not community)" });
  assert.equal(a.walls, "Cavity wall, as built, insulated (assumed)");
  assert.equal(a.heating, "Boiler and radiators, mains gas");
  assert.equal(a.fuel, "mains gas (not community)");
  const b = extras({ data: { wallsDescription: "Solid brick, as built, no insulation (assumed)", mainheatDescription: "Room heaters, electric" } });
  assert.equal(b.walls, "Solid brick, as built, no insulation (assumed)");
  assert.equal(b.heating, "Room heaters, electric");
  assert.equal(descOf(26), "");
  assert.equal(descOf([{}, { value: "Pitched, 270 mm loft insulation" }]), "Pitched, 270 mm loft insulation");
});

test("planning for one postcode: conservation area at the point, listed buildings within 100 m", async () => {
  const store2 = new Map();
  const env2 = { AD: { async get(k) { return store2.get(k) || null; }, async put(k, v) { store2.set(k, v); } } };
  const pt = async () => ({ lat: 52.6836, lng: -1.8262 });
  const sq = (lng, lat, d) => `POLYGON((${lng - d} ${lat - d},${lng + d} ${lat - d},${lng + d} ${lat + d},${lng - d} ${lat + d},${lng - d} ${lat - d}))`;
  const fetchImpl = async () => Response.json({ entities: [
    { dataset: "conservation-area", name: "Lichfield City Centre", geometry: sq(-1.8262, 52.6836, 0.002) },
    { dataset: "listed-building", name: "Example House", "listed-building-grade": "II", point: "POINT(-1.8263 52.6837)" },
    { dataset: "listed-building", name: "Far Away Hall", "listed-building-grade": "II", point: "POINT(-1.8400 52.6900)" },
  ] });
  const v = await planningForPostcode(env2, "ws13 6aa", pt, fetchImpl);
  assert.equal(v.inCa, "Lichfield City Centre");
  assert.equal(v.lb, 1);
  assert.equal(v.a4, false);
  assert.ok(store2.has("plan:pc:WS136AA"));
  assert.equal((await planningForPostcode(env2, "nonsense", pt, fetchImpl)).why, "pc");
});
