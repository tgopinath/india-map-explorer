// Data and game checks: run with `npm run validate`.
// Fails loudly if map data, content and game logic drift apart.

import fs from "node:fs";
import path from "node:path";
import { feature } from "topojson-client";
import { getDistricts, getState, PILOT_STATE, STATES } from "../src/lib/content";
import { CONTINENT_BOX, CONTINENTS, COUNTRIES, getCountry } from "../src/lib/world";
import { CLOTHING, FEATURED, FESTIVALS, FOODS, GREETINGS, LANDMARKS, mediaFor } from "../src/lib/explorer";
import {
  continentQs, identifyCountryQs, dailyQs, findCountryQs, flagQuizQs, foodExplorerQs, landmarkDetectiveQs, worldCapitalQs,
  capitalMcqQs, districtMcqQs, districtTapQs, findCapitalQs, identifyStateQs, neighbourMcqQs, type Question,
} from "../src/lib/questions";
import { PEAKS, RANGES, RIVERS, SITES } from "../src/lib/thematic";
import { BOOKS } from "../src/data/books";
import "../src/lib/i18n-all";
import { namesFor, NAMES_DIR } from "./build-names";
import { EN_PACK, LANGS, localOption, packOf, placeNames, placeTable, PROMPT_KEYS, promptIn, SCRIPT, type LocalLang } from "../src/lib/i18n";
import { factIndexOfDay, placeOfDay, validDay } from "../src/lib/today";
import { buildGolden, buildWidgetData, serialise } from "./widget-data";

let failures = 0;
const check = (ok: unknown, msg: string) => {
  if (!ok) {
    failures++;
    console.error("✗", msg);
  }
};
const ROOT = path.resolve(import.meta.dirname, "..");

// 1. India: 28 states + 8 UTs, each with boundary, capital, languages.
check(STATES.filter((s) => s.type === "state").length === 28, "expected 28 states");
check(STATES.filter((s) => s.type === "ut").length === 8, "expected 8 Union Territories");
const india = JSON.parse(fs.readFileSync(path.join(ROOT, "public/data/india.topo.json"), "utf8"));
const indiaIds = new Set(india.objects.states.geometries.map((g: { id: string }) => g.id));
for (const s of STATES) {
  check(indiaIds.has(s.id), `${s.id}: missing from india.topo.json`);
  check(s.capital && s.languages.length && s.famousPlaces.length && s.facts.length, `${s.id}: incomplete content`);
  for (const n of s.neighbours) check(getState(n)?.neighbours.includes(s.id), `${s.id}↔${n}: neighbour list not symmetric`);
}

// 2. Known borders (independent of the data) must come out of the geometry.
const KNOWN: [string, string[]][] = [
  ["tamil-nadu", ["andhra-pradesh", "karnataka", "kerala", "puducherry"]],
  ["kerala", ["karnataka", "puducherry", "tamil-nadu"]],
  ["telangana", ["andhra-pradesh", "chhattisgarh", "karnataka", "maharashtra"]],
  ["goa", ["karnataka", "maharashtra"]],
  ["sikkim", ["west-bengal"]],
  ["meghalaya", ["assam"]],
  ["lakshadweep", []],
  ["andaman-and-nicobar-islands", []],
];
for (const [id, want] of KNOWN) check(JSON.stringify(getState(id)!.neighbours) === JSON.stringify(want), `${id}: neighbours ${getState(id)!.neighbours} ≠ ${want}`);

// 3. Every state's district file matches the index and has a valid label point.
for (const s of STATES) {
  const topo = JSON.parse(fs.readFileSync(path.join(ROOT, `public/data/districts/${s.id}.topo.json`), "utf8"));
  const fc = feature(topo, topo.objects.districts) as unknown as GeoJSON.FeatureCollection<GeoJSON.Geometry, { id: string; lx: number; ly: number }>;
  const ids = fc.features.map((f) => f.properties.id);
  check(ids.length === s.districtCount, `${s.id}: ${ids.length} shapes vs ${s.districtCount} in index`);
  check(new Set(ids).size === ids.length, `${s.id}: duplicate district ids`);
  const ds = getDistricts(s.id);
  check(ds.length === ids.length && ds.every((d) => ids.includes(d.id)), `${s.id}: district list doesn't match shapes`);
  for (const f of fc.features) check(Number.isFinite(f.properties.lx) && Number.isFinite(f.properties.ly), `${s.id}/${f.properties.id}: bad label point`);
}

// 4. Tamil Nadu pilot: all 38 official districts, all curated.
const TN_OFFICIAL = [
  "Ariyalur", "Chengalpattu", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", "Erode", "Kallakurichi",
  "Kancheepuram", "Kanniyakumari", "Karur", "Krishnagiri", "Madurai", "Mayiladuthurai", "Nagapattinam", "Namakkal",
  "Perambalur", "Pudukkottai", "Ramanathapuram", "Ranipet", "Salem", "Sivaganga", "Tenkasi", "Thanjavur", "The Nilgiris",
  "Theni", "Thiruvallur", "Thiruvarur", "Thoothukudi", "Tiruchirappalli", "Tirunelveli", "Tirupathur", "Tiruppur",
  "Tiruvannamalai", "Vellore", "Viluppuram", "Virudhunagar",
];
const tn = getDistricts(PILOT_STATE);
check(getState(PILOT_STATE)!.dataStatus === "verified", "Tamil Nadu should be verified");
check(JSON.stringify(tn.map((d) => d.name).sort()) === JSON.stringify([...TN_OFFICIAL].sort()), `Tamil Nadu names differ: ${tn.map((d) => d.name).filter((n) => !TN_OFFICIAL.includes(n))}`);
check(tn.every((d) => d.curated && d.headquarters && d.fact), "every Tamil Nadu district needs headquarters + fact");

// 5. Game logic: many random rounds, every question must be well-formed.
const validate = (q: Question, label: string) => {
  if (q.kind === "mcq") {
    check(q.options.length >= 3 && q.options.length <= 4, `${label} ${q.id}: ${q.options.length} options`);
    check(new Set(q.options).size === q.options.length, `${label} ${q.id}: duplicate options ${q.options}`);
    check(q.options.filter((o) => o === q.answer).length === 1, `${label} ${q.id}: answer not exactly once`);
  } else {
    check(q.map === "india" ? indiaIds.has(q.answer) : true, `${label} ${q.id}: tap answer not on map`);
  }
};
for (let i = 0; i < 200; i++) {
  identifyStateQs().forEach((q) => validate(q, "identify"));
  capitalMcqQs().forEach((q) => validate(q, "capital"));
  neighbourMcqQs().forEach((q) => validate(q, "neighbour"));
  findCapitalQs().forEach((q) => validate(q, "find-capital"));
}
for (const s of STATES.filter((x) => x.districtCount >= 4)) {
  for (let i = 0; i < 20; i++) {
    districtMcqQs(s.id).forEach((q) => validate(q, `district-mcq ${s.id}`));
    districtTapQs(s.id).forEach((q) => validate(q, `district-tap ${s.id}`));
  }
}

// 6. World map: every country has a shape; India uses the official outline and its
// neighbours match India's official map; continent puzzles have countries.
const world = JSON.parse(fs.readFileSync(path.join(ROOT, "public/data/world.topo.json"), "utf8"));
const worldIds = new Set(world.objects.countries.geometries.map((g: { id: string }) => g.id));
check(COUNTRIES.every((c) => worldIds.has(c.id)), "world: country without a shape");
check(JSON.stringify(getCountry("in")?.neighbours) === JSON.stringify(["af", "bd", "bt", "cn", "mm", "np", "pk"]), `world: India neighbours ${getCountry("in")?.neighbours}`);
check(getCountry("in")?.capitals[0] === "New Delhi", "world: India capital");
for (const k of CONTINENTS) if (CONTINENT_BOX[k.id]) check(COUNTRIES.filter((c) => c.continent === k.id).length >= 10, `world: ${k.id} puzzle too small`);
for (const [id, cap] of [["fr", "Paris"], ["jp", "Tokyo"], ["kz", "Astana"], ["lk", "Sri Jayawardenepura Kotte"], ["au", "Canberra"]] as const)
  check(getCountry(id)?.capitals.includes(cap), `world: ${id} capital should include ${cap}`);
for (let i = 0; i < 200; i++) {
  identifyCountryQs().forEach((q) => validate(q, "country"));
  continentQs().forEach((q) => validate(q, "continent"));
}

// 7. World Explorer content: every item points at a real country, landmarks have a photo,
// a credit and coordinates; games produce valid questions at every level.
for (const l of LANDMARKS) {
  check(getCountry(l.country), `landmark ${l.id}: unknown country ${l.country}`);
  const m = mediaFor(l.id);
  check(m?.coords, `landmark ${l.id}: no coordinates`);
  check(m?.image && m.credit, `landmark ${l.id}: no credited photo`);
}
for (const f of [...FOODS, ...CLOTHING]) check(getCountry(f.country), `${f.id}: unknown country ${f.country}`);
for (const f of FESTIVALS) check(f.country === null || getCountry(f.country), `${f.id}: unknown country`);
for (const g of GREETINGS) check(getCountry(g.country) && /^[a-z]{2}-[A-Z]{2}$/.test(g.voice), `greeting ${g.id}`);
for (const id of FEATURED) check(getCountry(id), `profile ${id}: unknown country`);
for (const level of ["beginner", "intermediate", "advanced"] as const) {
  for (let i = 0; i < 40; i++) {
    worldCapitalQs(level).forEach((q) => validate(q, `wcap-${level}`));
    landmarkDetectiveQs(level).forEach((q) => validate(q, `ld-${level}`));
    foodExplorerQs(level).forEach((q) => validate(q, `fe-${level}`));
    flagQuizQs(level).forEach((q) => validate(q, `flag-${level}`));
    findCountryQs(level).forEach((q) => validate(q, `find-${level}`));
  }
}
const d1 = JSON.stringify(dailyQs("2026-11-17"));
check(d1 === JSON.stringify(dailyQs("2026-11-17")), "daily challenge is not the same for everyone on a day");
check(d1 !== JSON.stringify(dailyQs("2026-11-18")), "daily challenge does not change between days");
// Theme maps: every point inside India's box, unique ids, peaks highest first, sites oldest first.
const inIndia = ([lon, lat]: [number, number]) => lon >= 68 && lon <= 97.5 && lat >= 6 && lat <= 37.5;
for (const r of RIVERS) { check(r.path.length >= 4, `river ${r.id}: too few points`); for (const pt of r.path) check(inIndia(pt), `river ${r.id}: ${pt} outside India`); }
for (const x of [...PEAKS, ...RANGES, ...SITES]) check(inIndia(x.at), `${x.id}: outside India`);
const themeIds = [...RIVERS, ...PEAKS, ...RANGES, ...SITES].map((x) => x.id);
check(new Set(themeIds).size === themeIds.length, "theme maps: duplicate id");
check(PEAKS.every((p, i) => i === 0 || PEAKS[i - 1].height >= p.height), "peaks: not highest first");
check(SITES.every((s, i) => i === 0 || SITES[i - 1].year <= s.year), "history sites: not oldest first");

// 8. Languages: every menu string, state name, capital and India quiz prompt exists in every app
// language, in the right script (no letters from another script), with the same {placeholders}.
// (scripts/i18n.test.ts checks the rest of each pack: facts, widget text, no English left over.)
const LETTER = /\p{L}/gu;
const LOCAL = LANGS.filter((l): l is LocalLang => l !== "en");
const inScript = (text: string, lang: LocalLang, allowLatin = false) => {
  const letters = text.match(LETTER) ?? [];
  if (!letters.some((ch) => SCRIPT[lang].test(ch))) return false;
  return letters.every((ch) => SCRIPT[lang].test(ch) || (allowLatin && /[A-Za-z]/.test(ch)));
};
const holes = (t: string) => (t.match(/\{\w+\}/g) ?? []).sort().join(",");
for (const lang of LANGS) {
  for (const [key, en] of Object.entries(EN_PACK.ui)) {
    const v = packOf(lang).ui[key as keyof typeof EN_PACK.ui];
    check(v && v.trim(), `ui ${lang}.${key}: missing`);
    check(holes(v) === holes(en), `ui ${lang}.${key}: placeholders ${holes(v)} ≠ ${holes(en)}`);
    if (lang !== "en") check(inScript(v.replace(/\{\w+\}/g, ""), lang), `ui ${lang}.${key}: not in ${lang} script: ${v}`);
  }
}
for (const lang of LOCAL) {
  const rows = placeTable(lang);
  check(rows.length === STATES.length, `${lang}: ${rows.length} state names, expected ${STATES.length}`);
  for (const r of rows) {
    check(r.name && inScript(r.name, lang), `${lang} ${r.id}: name "${r.name}" not in script`);
    check(r.capital && inScript(r.capital, lang), `${lang} ${r.id}: capital "${r.capital}" not in script`);
    const en = STATES.find((x) => x.id === r.id)!;
    // Two-seat capitals ("Shimla (summer), Dharamshala (winter)") must have two local names too.
    check(en.capital.includes(",") === r.capital.includes(","), `${lang} ${r.id}: capital seats differ: ${r.capital}`);
    check(localOption(en.name, lang) === r.name, `${lang} ${r.id}: quiz option not translated`);
  }
  // Same-name places agree (Chandigarh the UT and the capital of Punjab and Haryana).
  check(placeNames("chandigarh", lang).name === placeNames("punjab", lang).capital, `${lang}: Chandigarh spelt two ways`);
  check(placeNames("puducherry", lang).name === placeNames("puducherry", lang).capital, `${lang}: Puducherry spelt two ways`);
  for (const key of PROMPT_KEYS) {
    const t = promptIn(key, { state: "kerala", capital: "assam", district: { en: "Chennai", ta: "சென்னை" } }, lang);
    check(!/[{}]/.test(t), `prompt ${lang}.${key}: unfilled placeholder`);
    // District names are only translated for Tamil Nadu (Tamil), so other languages keep them in English.
    check(inScript(t, lang, key === "whereDistrict"), `prompt ${lang}.${key}: not in ${lang} script: ${t}`);
  }
}
// CLDR country and language names (src/data/i18n-names) match what npm run build:names writes now.
for (const lang of LOCAL) {
  const want = JSON.stringify(namesFor(lang), null, 1) + "\n";
  const file = path.join(NAMES_DIR, `${lang}.json`);
  check(fs.existsSync(file) && fs.readFileSync(file, "utf8") === want, `names ${lang}: src/data/i18n-names/${lang}.json is out of date (npm run build:names)`);
}
// Tamil state names are also in states.json (district pages use them); the Tamil pack must agree.
for (const s of STATES) if (s.ta) check(packOf("ta").places[s.id]?.name === s.ta.name, `ta ${s.id}: pack name differs from states.json`);
const indiaQs: Question[] = [...identifyStateQs(36), ...capitalMcqQs(20), ...findCapitalQs(20), ...neighbourMcqQs(20), ...districtMcqQs("tamil-nadu"), ...districtTapQs("kerala")];
for (const q of indiaQs) for (const lang of LANGS) check(q.say?.[lang] && !/[{}]/.test(q.say[lang]), `question ${q.id}: no ${lang} prompt`);
for (const q of capitalMcqQs(30)) if (q.kind === "mcq") for (const lang of LOCAL) check(q.options.every((o) => localOption(o, lang)), `${q.id}: a capital option has no ${lang} name`);

// 9. Picture books: at least 12, 6-10 pages each, English + Tamil on every page, short pages,
// a real state, 1-3 things drawn per picture, and where the facts were checked.
check(BOOKS.length >= 12, `books: only ${BOOKS.length}`);
check(new Set(BOOKS.map((b) => b.id)).size === BOOKS.length, "books: duplicate id");
for (const b of BOOKS) {
  check(getState(b.stateId), `book ${b.id}: unknown state ${b.stateId}`);
  check(b.pages.length >= 6 && b.pages.length <= 10, `book ${b.id}: ${b.pages.length} pages`);
  check(b.title.en && inScript(b.title.ta, "ta"), `book ${b.id}: title`);
  check(b.sources.length > 0, `book ${b.id}: no sources`);
  b.pages.forEach((pg, i) => {
    const where = `book ${b.id} p${i + 1}`;
    check(pg.en.trim() && !SCRIPT.ta.test(pg.en), `${where}: English text`);
    check(inScript(pg.ta, "ta", true) && !/[A-Za-z]/.test(pg.ta), `${where}: Tamil text must be Tamil script only`);
    check(pg.en.split(/\s+/).length <= 30, `${where}: too long for a picture book (${pg.en.split(/\s+/).length} words)`);
    check(pg.scene.props.length >= 1 && pg.scene.props.length <= 3, `${where}: 1-3 things in the picture`);
    // Numbers in the English must appear in the Tamil too (e.g. 1893, 3,500), so translations keep facts.
    for (const num of pg.en.match(/\d+(?:,\d{3})*/g) ?? []) check(pg.ta.includes(num), `${where}: number ${num} missing from Tamil`);
  });
}

// 10. Place of the Day: the same for everyone on a date, and every state/UT within 36 days.
check(placeOfDay("2026-12-21").id === placeOfDay("2026-12-21").id, "place of the day is not stable");
{
  const seen = new Set<string>();
  for (let d = 0; d < STATES.length; d++) seen.add(placeOfDay(new Date(Date.UTC(2027, 0, 1 + d)).toISOString().slice(0, 10)).id);
  check(seen.size === STATES.length, `place of the day: ${seen.size} places in ${STATES.length} days`);
}
check(validDay("2026-02-28") === "2026-02-28" && validDay("2026-02-30") === "" && validDay("26-1-1") === "" && validDay(null) === "", "validDay");
for (const s of STATES) check(factIndexOfDay("2026-12-29", s.facts.length) < s.facts.length, `${s.id}: fact of the day out of range`);

// 11. The Android widget's export (npm run build:widget; the widget lives in android-wrappers/map-explorer).
{
  const data = buildWidgetData();
  const golden = buildGolden();
  check(serialise(data) === serialise(buildWidgetData()) && serialise(golden) === serialise(buildGolden()), "widget export is not reproducible");
  check(data.places.length === STATES.length, `widget export: ${data.places.length} places`);
  for (const p of data.places) {
    check(p.facts.length > 0 && p.map.d.startsWith("M"), `widget export: ${p.id} has no fact or map shape`);
    for (const l of LANGS) check(p.name[l]?.trim() && p.capital[l]?.trim(), `widget export: ${p.id} has no ${l} name or capital`);
  }
  // Pick the place the way the Android widget does (only the exported order, start and step) and
  // compare with the web app for every date in the table the Android tests use.
  const start = Date.parse(`${data.cycleStart}T00:00:00Z`);
  const n = data.places.length;
  let mismatches = 0;
  for (const g of golden.days) {
    const days = Math.round((Date.parse(`${g.day}T00:00:00Z`) - start) / 86400000);
    const p = data.places[(((days * data.cycleStep) % n) + n) % n];
    const s = placeOfDay(g.day);
    if (p.id !== s.id || g.id !== s.id || g.fact !== factIndexOfDay(g.day, s.facts.length) || p.facts[g.fact] !== s.facts[g.fact]) mismatches++;
  }
  check(golden.days.length > 1000 && mismatches === 0, `widget export: ${mismatches} of ${golden.days.length} days pick a different place or fact`);
}
if (failures) {
  console.error(`\n${failures} check(s) failed`);
  process.exit(1);
}
console.log(`✓ all checks passed — ${COUNTRIES.length} world regions, ${STATES.length} states/UTs, ${STATES.reduce((a, s) => a + s.districtCount, 0)} districts, Tamil Nadu verified (${tn.length}), ${BOOKS.length} picture books, ${LANGS.length} languages`);
