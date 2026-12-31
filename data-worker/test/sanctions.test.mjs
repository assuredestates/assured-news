// Sanctions check: CSV parsing, the compact index and name matching. Every name here is made up.
import test from "node:test";
import assert from "node:assert/strict";
import { parseCsv, buildIndex, searchIndex, sanctionsCheck, score, norm, chName, csvStream, readList, buildFiles, candidates } from "../src/sanctions.js";
import { filesFor } from "./sanc-files.mjs";

const HEAD = ["Last Updated", "Unique ID", "OFSI Group ID", "UN Reference Number", "Name 6", "Name 1", "Name 2", "Name 3", "Name 4", "Name 5",
  "Name type", "Alias strength", "Title", "Regime Name", "Individual, Entity, Ship", "Date Designated", "D.O.B", "Nationality(/ies)"];
const row = (o) => HEAD.map((h) => {
  const v = o[h] == null ? "" : String(o[h]);
  return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
}).join(",");
const CSV = [
  "Report Date: 20/12/2026",
  HEAD.map((h) => (h.includes(",") ? '"' + h + '"' : h)).join(","),
  row({ "Last Updated": "19/12/2026", "Unique ID": "RUS0001", "Name 6": "Fakeovich", "Name 1": "Ivan", "Name 2": "Petrov", "Name type": "Primary Name",
    "Regime Name": "Russia", "Individual, Entity, Ship": "Individual", "Date Designated": "01/03/2022", "D.O.B": "12/05/1965", "Nationality(/ies)": "Russia" }),
  row({ "Last Updated": "19/12/2026", "Unique ID": "RUS0001", "Name 6": "Fakeyevich", "Name 1": "Ivan", "Name type": "Primary Name Variation",
    "Individual, Entity, Ship": "Individual" }),
  row({ "Last Updated": "18/12/2026", "Unique ID": "CYB0002", "Name 6": "Northwind Shell Holdings, Ltd", "Name type": "Primary Name",
    "Regime Name": "Cyber", "Individual, Entity, Ship": "Entity", "Date Designated": "05/06/2024" }),
  row({ "Last Updated": "18/12/2026", "Unique ID": "CYB0003", "Name 6": "Smith", "Name 1": "Mohammed", "Name 2": "Ali", "Name type": "Primary Name",
    "Individual, Entity, Ship": "Individual", "D.O.B": "dd/mm/1980" }),
].join("\r\n");

test("parseCsv handles quotes, commas and CRLF", () => {
  const r = parseCsv('a,"b, c","say ""hi"""\r\nx,"line\nbreak",z\r\n');
  assert.deepEqual(r, [["a", "b, c", 'say "hi"'], ["x", "line\nbreak", "z"]]);
});

test("buildIndex groups names by Unique ID and finds the list date above the header", () => {
  const idx = buildIndex(parseCsv(CSV));
  assert.equal(idx.n, 3);
  assert.equal(idx.listDate, "2026-12-20");
  const ivan = idx.e.find((e) => e[0] === "RUS0001");
  assert.equal(ivan[1], "I");
  assert.equal(ivan[2], "Ivan Petrov Fakeovich");
  assert.deepEqual(ivan[3].sort(), ["IVAN FAKEYEVICH", "IVAN PETROV FAKEOVICH"]);
  assert.equal(ivan[7], "2022-03-01");
  assert.equal(buildIndex([["no", "header"]]), null);
});

test("name matching: exact, word order, one-letter spellings, never one shared word", () => {
  assert.equal(score(["IVAN", "PETROV", "FAKEOVICH"], "IVAN PETROV FAKEOVICH"), 100);
  assert.equal(score(["FAKEOVICH", "IVAN", "PETROV"], "IVAN PETROV FAKEOVICH"), 95);
  assert.ok(score(["IVAN", "FAKEOVICH"], "IVAN PETROV FAKEOVICH") >= 80);
  assert.ok(score(["MOHAMMAD", "ALI", "SMITH"], "MOHAMMED ALI SMITH") >= 90);
  assert.equal(score(["JOHN", "SMITH"], "MOHAMMED ALI SMITH"), 0);
  assert.equal(score(["SMITH"], "MOHAMMED ALI SMITH"), 0);
});

test("searchIndex: kind and date of birth narrow the results", () => {
  const idx = buildIndex(parseCsv(CSV));
  assert.equal(searchIndex(idx, "Ivan Fakeovich", { kind: "person" })[0].id, "RUS0001");
  assert.equal(searchIndex(idx, "Ivan Fakeovich", { kind: "company" }).length, 0);
  assert.equal(searchIndex(idx, "Northwind Shell Holdings Ltd", { kind: "company" })[0].id, "CYB0002");
  const same = searchIndex(idx, "Ivan Petrov Fakeovich", { kind: "person", dob: "1965-05-12" })[0];
  assert.equal(same.dobNote, "same");
  const diff = searchIndex(idx, "Ivan Fakeovich", { kind: "person", dob: "1990-01-01" });
  assert.ok(!diff.length || diff[0].dobNote === "differs");
  assert.equal(searchIndex(idx, "Jane Ordinary Person").length, 0);
});

test("the CSV reader gives the same rows however the download is split", () => {
  const text = 'a,"b, c","say ""hi"""\r\nx,"line\nbreak",z\r\n' + CSV;
  const whole = parseCsv(text);
  for (const size of [1, 2, 3, 7, 50]) {
    const rows = [];
    const p = csvStream((r) => rows.push(r));
    for (let i = 0; i < text.length; i += size) p.push(text.slice(i, i + size));
    p.end();
    assert.deepEqual(rows, whole, "pieces of " + size);
  }
});

test("readList streams a download into the index, with either name for the type column", async () => {
  const body = new Blob([CSV.replace('"Individual, Entity, Ship"', "Designation Type")]).stream();
  const idx = await readList(new Response(body));
  assert.equal(idx.n, 3);
  assert.equal(idx.e.find((e) => e[0] === "RUS0001")[1], "I");
  assert.equal(idx.e.find((e) => e[0] === "CYB0002")[1], "E");
});

test("files: a word index and entry groups; candidates share two words, or one for a one-word name", () => {
  const idx = buildIndex(parseCsv(CSV));
  const f = buildFiles(idx, 4);
  // Entries in Unique ID order: CYB0002, CYB0003, RUS0001.
  assert.deepEqual(f.words.k.FAKEOVICH, [2]);
  assert.deepEqual(f.words.k.SMITH, [1]);
  assert.equal(f.groups[2].e[2][0], "RUS0001");
  assert.deepEqual(candidates(f.words, "Ivan Fakeovich"), [2]);
  assert.deepEqual(candidates(f.words, "Ivan Fakeyovich"), [2], "one letter out still finds it");
  assert.deepEqual(candidates(f.words, "John Smith"), [], "one shared word is not enough");
  assert.deepEqual(candidates(f.words, "Mohammad Smith").sort(), [1]);
  assert.deepEqual(candidates(f.words, "Northwind"), [0]);
});

test("sanctionsCheck loads only the groups it needs and reports each name", async () => {
  const idx = buildIndex(parseCsv(CSV));
  const { fetchImpl, asked } = filesFor(idx);
  const r = await sanctionsCheck({}, [{ name: "Ivan Fakeovich", kind: "person", role: "Buyer" }, { name: "Jane Ordinary", kind: "person" }], fetchImpl);
  assert.equal(r.results[0].clear, false);
  assert.equal(r.results[0].role, "Buyer");
  assert.equal(r.results[1].clear, true);
  assert.equal(r.list.date, "2026-12-20");
  assert.equal(r.list.n, 3);
  assert.ok(asked.includes("meta.json") && asked.includes("words.json"));
  assert.deepEqual(asked.filter((x) => x.startsWith("b/")), ["b/2.json"], "only the group holding Ivan");
  assert.deepEqual(await sanctionsCheck({}, [], fetchImpl), { none: true, why: "input" });
});

test("sanctionsCheck says why when our copy can't be read", async () => {
  const r = await sanctionsCheck({ DATA_URL: "https://down.test/site-data" }, [{ name: "Ivan Fakeovich" }], async () => new Response("down", { status: 503 }));
  assert.equal(r.none, true);
  assert.equal(r.why, "list");
  assert.equal(r.err, "no data");
});

test("helpers", () => {
  assert.equal(norm("Müller-Smith, Dr."), "MULLER SMITH DR");
  assert.equal(chName("SMITH, John Paul"), "John Paul SMITH");
  assert.equal(chName("Acme Holdings Ltd"), "Acme Holdings Ltd");
});
