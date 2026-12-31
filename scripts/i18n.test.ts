// Language pack tests: `npm test` (node:test through tsx).
// Every pack has every key, nothing is empty, nothing is left in English (apart from proper nouns and
// the few words a Latin-script language really shares with English), placeholders and numbers survive,
// right-to-left languages get dir="rtl", and the client loader can load every pack.

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { ALL_PACKS } from "../src/lib/i18n-all";
import {
  countryIn, EN_PACK, htmlAttrs, languageNameIn, packOf, INDIAN_LANGS, isRtl, LANG_INFO, langBootScript, LANGS, PLACE_IDS, REGIONS, RTL_LANGS, SCRIPTS, t, type LocalLang, type Pack,
} from "../src/lib/i18n";
import { groupLangs, searchLangs } from "../src/lib/lang-search";

const ROOT = path.resolve(import.meta.dirname, "..");
const LOCAL = LANGS.filter((l): l is LocalLang => l !== "en");
const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(",");
const nums = (s: string) => (s.match(/\d[\d,.\s]*\d|\d/g) ?? []).map((n) => n.replace(/[,.\s]/g, "")).sort().join("|");
const LETTER = /\p{L}/gu;

/** Every translatable string of a pack with a path and its English source ("" when there is none to compare). */
function strings(p: Pack): [string, string, string][] {
  const out: [string, string, string][] = [];
  for (const k of Object.keys(EN_PACK.ui) as (keyof Pack["ui"])[]) out.push([`ui.${k}`, p.ui?.[k], EN_PACK.ui[k]]);
  out.push(["hello", p.hello, EN_PACK.hello]);
  for (const k of Object.keys(EN_PACK.prompts) as (keyof Pack["prompts"])[]) out.push([`prompts.${k}`, p.prompts?.[k], EN_PACK.prompts[k]]);
  out.push(["capitalLine", p.capitalLine, EN_PACK.capitalLine]);
  p.districtsWord?.forEach((w, i) => out.push([`districtsWord.${i}`, w, EN_PACK.districtsWord[i]]));
  for (const id of PLACE_IDS) {
    out.push([`places.${id}.name`, p.places?.[id]?.name, EN_PACK.places[id].name]);
    out.push([`places.${id}.capital`, p.places?.[id]?.capital, EN_PACK.places[id].capital]);
    EN_PACK.facts[id].forEach((f, i) => out.push([`facts.${id}.${i}`, p.facts?.[id]?.[i], f]));
  }
  out.push(["terms.state", p.terms?.state, EN_PACK.terms.state], ["terms.ut", p.terms?.ut, EN_PACK.terms.ut]);
  for (const r of REGIONS) out.push([`terms.regions.${r}`, p.terms?.regions?.[r], EN_PACK.terms.regions[r]]);
  out.push(["widget.description", p.widget?.description, EN_PACK.widget.description], ["widget.map", p.widget?.map, EN_PACK.widget.map]);
  for (const k of Object.keys(EN_PACK.live) as (keyof Pack["live"])[]) out.push([`live.${k}`, p.live?.[k], EN_PACK.live[k]]);
  return out;
}

test("at least 72 languages: English, all 22 scheduled languages of India, and world languages", () => {
  assert.ok(LANGS.length >= 72, `${LANGS.length} languages`);
  assert.equal(INDIAN_LANGS.length, 22);
  for (const l of LOCAL) assert.ok(ALL_PACKS[l], `${l}: no pack`);
  // Every pack file is a language and every language has a pack file.
  const files = fs.readdirSync(path.join(ROOT, "src/data/i18n")).map((f) => f.replace(/\.json$/, "")).sort();
  assert.deepEqual(files, [...LOCAL].sort());
  const names = fs.readdirSync(path.join(ROOT, "src/data/i18n-names")).map((f) => f.replace(/\.json$/, "")).sort();
  assert.deepEqual(names, [...LOCAL].sort(), "src/data/i18n-names: one CLDR name file per language (npm run build:names)");
});

test("CLDR country and language names are loaded with each pack", () => {
  for (const l of LOCAL) assert.ok(ALL_PACKS[l] && Object.keys((packOf(l).names?.countries) ?? {}).length >= 10, `${l}: few country names`);
  assert.equal(countryIn("in", "ta"), "இந்தியா");
  assert.equal(countryIn("de", "en"), null);
  assert.equal(languageNameIn("Telugu", "hi"), "तेलुगू");
  assert.equal(languageNameIn("Telugu", "en"), "Telugu");
  assert.equal(languageNameIn("Khasi", "sat"), "Khasi"); // CLDR has no Santali name: English stays
});

for (const l of LOCAL) {
  test(`${l} (${LANG_INFO[l].english}): every key present, nothing empty, placeholders and numbers kept`, () => {
    const p = ALL_PACKS[l];
    assert.match(p.review, /review/i, "review note must say it needs native review");
    assert.deepEqual(Object.keys(p.ui).sort(), Object.keys(EN_PACK.ui).sort(), "ui keys");
    assert.deepEqual(Object.keys(p.prompts).sort(), Object.keys(EN_PACK.prompts).sort(), "prompt keys");
    assert.deepEqual(Object.keys(p.places).sort(), [...PLACE_IDS].sort(), "places");
    assert.deepEqual(Object.keys(p.facts).sort(), [...PLACE_IDS].sort(), "facts");
    assert.deepEqual(Object.keys(p.terms.regions).sort(), [...REGIONS].sort(), "regions");
    assert.deepEqual(Object.keys(p.live).sort(), Object.keys(EN_PACK.live).sort(), "live keys");
    for (const id of PLACE_IDS) assert.equal(p.facts[id].length, EN_PACK.facts[id].length, `facts.${id}: count`);
    for (const [where, v, en] of strings(p)) {
      assert.ok(typeof v === "string" && v.trim(), `${where}: empty`);
      assert.equal(holes(v), holes(en), `${where}: placeholders`);
      if (where.startsWith("facts.") || where.startsWith("ui.") || where.startsWith("live.")) assert.equal(nums(v), nums(en), `${where}: numbers changed`);
    }
  });

  test(`${l}: no English left over (only proper nouns, and listed same-as-English words)`, () => {
    const p = ALL_PACKS[l];
    const script = LANG_INFO[l].script;
    const same = new Set(p.sameAsEnglish ?? []);
    for (const [where, v, en] of strings(p)) {
      const letters = v.replace(/\{\w+\}/g, "").match(LETTER) ?? [];
      if (script !== "latin") {
        // Non-Latin scripts: every letter in the language's own script, so no English word can hide.
        const bad = letters.filter((ch) => !SCRIPTS[script].test(ch));
        assert.equal(bad.join(""), "", `${where}: letters outside ${script}: ${v}`);
      } else if (where.startsWith("ui.")) {
        if (v.trim() === en.trim()) assert.ok(same.has(where.slice(3)), `${where}: still English ("${v}") and not in sameAsEnglish`);
      } else if (!where.startsWith("places.")) {
        // Place names may be the same proper noun (Kerala, Goa); facts must always be translated; other
        // short words only when listed (French "district").
        if (where.startsWith("facts.") || !same.has(where)) assert.notEqual(v.trim(), en.trim(), `${where}: still English`);
      }
    }
    if (script !== "latin") assert.deepEqual(p.sameAsEnglish ?? [], [], "sameAsEnglish is only for Latin-script languages");
  });
}

test("t() falls back to English only for a language whose pack has not loaded", () => {
  assert.equal(t("ml", "quiz"), ALL_PACKS.ml.ui.quiz);
  assert.notEqual(t("ml", "quiz"), "Quiz Challenge");
  assert.equal(t("en", "streak", { n: 3 }), "3-day streak");
});

test("right-to-left: Urdu, Kashmiri, Sindhi, Arabic, Persian, Pashto and Hebrew set dir=\"rtl\"; all others ltr", () => {
  assert.deepEqual([...RTL_LANGS].sort(), ["ar", "fa", "he", "ks", "ps", "sd", "ur"]);
  for (const l of LANGS) {
    assert.equal(htmlAttrs(l).dir, isRtl(l) ? "rtl" : "ltr", l);
    if (isRtl(l)) assert.ok(["arabic", "hebrew"].includes(LANG_INFO[l].script), `${l}: RTL language in a non-RTL script`);
    else assert.ok(!["arabic", "hebrew"].includes(LANG_INFO[l].script), `${l}: RTL script but ltr`);
  }
  // The <head> boot script sets <html lang dir> from saved progress before the first paint.
  const run = (voiceLang: string) => {
    const documentElement = { lang: "en", dir: "ltr" };
    const ctx = { document: { documentElement }, localStorage: { getItem: () => JSON.stringify({ voiceLang }) }, JSON };
    vm.runInNewContext(langBootScript(), ctx);
    return documentElement;
  };
  for (const l of RTL_LANGS) assert.deepEqual(run(l), { lang: l, dir: "rtl" });
  assert.deepEqual(run("ta"), { lang: "ta", dir: "ltr" });
  assert.deepEqual(run("zh"), { lang: "zh-Hans", dir: "ltr" });
  assert.deepEqual(run("zh-Hant"), { lang: "zh-Hant", dir: "ltr" });
  assert.deepEqual(run("he"), { lang: "he", dir: "rtl" });
  assert.deepEqual(run("klingon"), { lang: "en", dir: "ltr" });
});

test("language picker: search by English name, native name, code or other spelling; Indian and world groups", () => {
  const g = groupLangs(searchLangs(""));
  assert.equal(g.indian.length, 22);
  assert.equal(g.world[0], "en");
  assert.equal(g.indian.length + g.world.length, LANGS.length);
  assert.deepEqual(searchLangs("urdu"), ["ur"]);
  assert.ok(searchLangs("espanol").includes("es"));
  assert.ok(searchLangs("മലയാളം").includes("ml"));
  assert.ok(searchLangs("ol chiki").includes("sat"));
  assert.ok(searchLangs("bangla").includes("bn"));
  assert.deepEqual(searchLangs("zzzz"), []);
  assert.ok(searchLangs("farsi").includes("fa"));
  assert.ok(searchLangs("ivrit").includes("he"));
  assert.ok(searchLangs("ภาษา").length === 0 && searchLangs("ไทย").includes("th"));
  assert.ok(searchLangs("traditional").includes("zh-Hant"));
  assert.ok(searchLangs("tagalog").includes("fil"));
  assert.ok(searchLangs("amharic").includes("am"));
});

test("the client loader has a lazy import for every pack (and the app never imports i18n-all)", () => {
  const loader = fs.readFileSync(path.join(ROOT, "src/lib/i18n-load.ts"), "utf8");
  for (const l of LOCAL) {
    assert.ok(loader.includes(`import("@/data/i18n/${l}.json")`), `${l}: not in LOADERS`);
    assert.ok(loader.includes(`import("@/data/i18n-names/${l}.json")`), `${l}: names not in LOADERS`);
  }
  const offenders: string[] = [];
  const walk = (dir: string) => {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, f.name);
      if (f.isDirectory()) walk(full);
      else if (/\.tsx?$/.test(f.name) && !full.endsWith("i18n-all.ts") && /(?:from|import)\s+["'][^"']*(?:i18n-all|data\/i18n(?:-names)?\/[\w-]+\.json)["']/.test(fs.readFileSync(full, "utf8"))) offenders.push(full);
    }
  };
  walk(path.join(ROOT, "src"));
  assert.deepEqual(offenders, [], "these files would put every pack in the base bundle");
});
