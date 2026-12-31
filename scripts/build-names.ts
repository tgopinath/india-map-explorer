// Country names and the names of India's official languages in every app language, from CLDR (the
// Unicode Common Locale Data Repository) through Node's Intl.DisplayNames. Written once at build time
// to src/data/i18n-names/<code>.json, loaded with that language's pack, so browsers don't need full
// ICU data and every device shows the same names.
//
//   npm run build:names            (rewrite the files)
//   npm run build:names -- --check (fail if they are out of date; npm run validate runs this)
//
// A name CLDR does not have in a language is left out (the app shows the English name). The country
// "Indian Ocean Ter." has no ISO code and always stays English. Names keep CLDR's own case ("tamil" in
// French and Spanish, as written mid-sentence).

import fs from "node:fs";
import path from "node:path";
import { LANGS, type LocalLang, type NamesPack } from "../src/lib/i18n";
import { COUNTRIES } from "../src/lib/world";
import statesJson from "../src/data/states.json";

const ROOT = path.resolve(import.meta.dirname, "..");
export const NAMES_DIR = path.join(ROOT, "src/data/i18n-names");

/** India's official languages as states.json writes them, with their ISO 639 codes. */
export const LANGUAGE_CODES: Record<string, string> = {
  Assamese: "as", Bengali: "bn", "Bengali (Barak Valley)": "bn", Bodo: "brx", Chhattisgarhi: "hne", Dogri: "doi", English: "en", French: "fr",
  Garo: "grt", Gujarati: "gu", Hindi: "hi", Kannada: "kn", Kashmiri: "ks", Khasi: "kha", Kokborok: "trp", Konkani: "kok", Lepcha: "lep",
  Malayalam: "ml", Marathi: "mr", "Meitei (Manipuri)": "mni", Mizo: "lus", Nepali: "ne", Odia: "or", Punjabi: "pa", Sanskrit: "sa",
  Sikkimese: "sip", Tamil: "ta", Telugu: "te", Urdu: "ur",
};

const regionCode = (c: { id: string; iso2: string | null }) => (c.id === "cn-tw" ? "TW" : c.iso2 && /^[A-Z]{2}$/.test(c.iso2) && c.iso2.toLowerCase() === c.id ? c.iso2 : null);

export function namesFor(lang: LocalLang): NamesPack {
  const regions = new Intl.DisplayNames([lang], { type: "region", fallback: "none" });
  const languages = new Intl.DisplayNames([lang], { type: "language", fallback: "none" });
  const enRegions = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" });
  const enLanguages = new Intl.DisplayNames(["en"], { type: "language", fallback: "none" });
  const countries: Record<string, string> = {};
  for (const c of COUNTRIES) {
    const code = regionCode(c);
    const name = code && regions.of(code);
    // Skip a missing name and CLDR's own English fallback (a language without that name returns English).
    if (name && name !== code && name !== enRegions.of(code!)) countries[c.id] = name;
  }
  const langNames: Record<string, string> = {};
  const used = new Set((statesJson as { states: { languages: string[] }[] }).states.flatMap((s) => s.languages));
  for (const en of [...used].sort()) {
    const code = LANGUAGE_CODES[en];
    if (!code) throw new Error(`build-names: no ISO code for the language "${en}" (add it to LANGUAGE_CODES)`);
    const name = languages.of(code);
    if (!name || name === code || name === enLanguages.of(code)) continue;
    if (en === "Bengali (Barak Valley)") continue; // keeps its English note; "Bengali" alone is translated
    langNames[en] = name;
  }
  return { countries, languages: langNames };
}

const fileOf = (l: LocalLang) => path.join(NAMES_DIR, `${l}.json`);
const text = (n: NamesPack) => JSON.stringify(n, null, 1) + "\n";

if (process.argv[1] && import.meta.filename === path.resolve(process.argv[1])) {
  const check = process.argv.includes("--check");
  const stale: string[] = [];
  fs.mkdirSync(NAMES_DIR, { recursive: true });
  for (const l of LANGS) {
    if (l === "en") continue;
    const want = text(namesFor(l));
    if (check) {
      if (!fs.existsSync(fileOf(l)) || fs.readFileSync(fileOf(l), "utf8") !== want) stale.push(l);
    } else fs.writeFileSync(fileOf(l), want);
  }
  if (stale.length) {
    console.error(`src/data/i18n-names is out of date for: ${stale.join(", ")}. Run npm run build:names.`);
    process.exit(1);
  }
  if (!check) console.log(`wrote ${LANGS.length - 1} name files to ${path.relative(ROOT, NAMES_DIR)}`);
}
