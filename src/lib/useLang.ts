"use client";

import { useProgress } from "./progress";
import { t, type Lang, type UIKey } from "./i18n";

/** The child's chosen app language. */
export const useLang = (): Lang => useProgress().voiceLang;

/** Translate menu/button strings into the chosen language. */
export function useT() {
  const lang = useLang();
  return (key: UIKey, vars?: Record<string, string | number>) => t(lang, key, vars);
}
