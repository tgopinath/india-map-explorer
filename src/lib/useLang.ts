"use client";

import { useCallback } from "react";
import { useProgress } from "./progress";
import { countryIn, t, type Lang, type UIKey } from "./i18n";
import { countryName } from "./world";

/** The child's chosen app language. */
export const useLang = (): Lang => useProgress().voiceLang;

/** Translate menu/button strings into the chosen language. */
export function useT() {
  const lang = useLang();
  return (key: UIKey, vars?: Record<string, string | number>) => t(lang, key, vars);
}

/** A country's name in the chosen language (CLDR, src/data/i18n-names), English when there is none. */
export function useCountryName() {
  const lang = useLang();
  return useCallback((id: string) => countryIn(id, lang) ?? countryName(id), [lang]);
}
