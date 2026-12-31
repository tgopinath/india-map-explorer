// What a player or host sees in a live quiz or the weekly world quiz, in every app language. The text
// is in each language pack ("live", English in ./liveKeys.ts) so only the chosen language is loaded.
// State and capital names and the India prompts come from the packs too (src/lib/i18n.ts); country
// names are CLDR names (src/data/i18n-names), world capitals stay in English.
//
// NEEDS NATIVE REVIEW: every translation is a machine translation by an AI model (Claude), December 2026.

import { COUNTRIES, countryName } from "../world";
import { countryIn, loadedLangs, localOption, packOf, promptIn, type Lang, type LocalLang } from "../i18n";
import { LIVE_EN, type LiveKey } from "./liveKeys";
import type { McqQuestion } from "./quiz";

export { LIVE_EN, LIVE_KEYS, type LiveKey } from "./liveKeys";

/** Every language's live-quiz text, from the packs (for the tests; needs every pack registered). */
export const liveTable = () => Object.fromEntries(loadedLangs().filter((l): l is LocalLang => l !== "en").map((l) => [l, packOf(l).live])) as Partial<Record<LocalLang, Record<LiveKey, string>>>;

/** A live-quiz string in the language, English when missing, with {n}-style holes filled. */
export function lt(lang: Lang, key: LiveKey, vars: Record<string, string | number> = {}) {
  const s = packOf(lang).live?.[key] || LIVE_EN[key];
  return s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

/** The question's prompt in the language (null when the language has none and English should show alone). */
export function livePrompt(q: McqQuestion, lang: Lang): string {
  const [kind, ...rest] = q.id.split("-");
  const subject = rest.join("-");
  switch (kind) {
    case "id":
      return promptIn("identifyState", {}, lang);
    case "cap":
      return promptIn("capitalOf", { state: subject }, lang);
    case "nb":
      return promptIn("neighbourOf", { state: subject }, lang);
    case "ic":
      return lt(lang, "countryGlow");
    case "wcap":
      return lt(lang, "worldCapital", { country: countryIn(subject, lang) ?? countryName(subject) });
    case "ld":
      return lt(lang, "landmark");
    default:
      return q.prompt;
  }
}

const COUNTRY_BY_NAME = new Map(COUNTRIES.map((c) => [c.name, c.id]));
/** An option's label in the language: state names, capitals and country names translate; world capitals stay English. */
export function liveOption(english: string, lang: Lang): string | null {
  const local = localOption(english, lang);
  if (local) return local;
  const id = COUNTRY_BY_NAME.get(english);
  return id ? countryIn(id, lang) : null;
}
