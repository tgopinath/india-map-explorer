// Search and grouping for the language picker (src/components/LanguagePicker.tsx). No React, so tests can use it.

import { LANG_INFO, LANGS, type Lang } from "./i18n";

/** Lowercase, accents off, so "espanol" finds Español. */
const fold = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Languages matching a search, in the picker's order (by code, English or native name, or other spellings). */
export function searchLangs(query: string): Lang[] {
  const q = fold(query.trim());
  if (!q) return [...LANGS];
  return LANGS.filter((l) => {
    const i = LANG_INFO[l];
    return [l, i.english, i.native, i.also ?? ""].some((x) => fold(x).includes(q));
  });
}

/** Picker groups: languages of India, then English and the world languages. Each sorted by English name. */
export function groupLangs(list: Lang[]) {
  const byName = (a: Lang, b: Lang) => LANG_INFO[a].english.localeCompare(LANG_INFO[b].english);
  return {
    indian: list.filter((l) => LANG_INFO[l].group === "indian").sort(byName),
    world: list.filter((l) => LANG_INFO[l].group === "world").sort((a, b) => (a === "en" ? -1 : b === "en" ? 1 : byName(a, b))),
  };
}
