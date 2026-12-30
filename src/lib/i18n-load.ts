"use client";
// Loads a language's pack (src/data/i18n/<code>.json) only when a child picks that language. Each pack
// is its own script chunk, so the base app carries English only; the service worker (public/sw.js)
// keeps a chunk once it has been fetched, so a chosen language keeps working offline.

import { registerPack, hasPack, type LocalLang, type Lang, type Pack } from "./i18n";

const LOADERS: Record<LocalLang, () => Promise<{ default: unknown }>> = {
  "as": () => import("@/data/i18n/as.json"),
  bn: () => import("@/data/i18n/bn.json"),
  brx: () => import("@/data/i18n/brx.json"),
  doi: () => import("@/data/i18n/doi.json"),
  gu: () => import("@/data/i18n/gu.json"),
  hi: () => import("@/data/i18n/hi.json"),
  kn: () => import("@/data/i18n/kn.json"),
  ks: () => import("@/data/i18n/ks.json"),
  kok: () => import("@/data/i18n/kok.json"),
  mai: () => import("@/data/i18n/mai.json"),
  ml: () => import("@/data/i18n/ml.json"),
  mni: () => import("@/data/i18n/mni.json"),
  mr: () => import("@/data/i18n/mr.json"),
  ne: () => import("@/data/i18n/ne.json"),
  or: () => import("@/data/i18n/or.json"),
  pa: () => import("@/data/i18n/pa.json"),
  sa: () => import("@/data/i18n/sa.json"),
  sat: () => import("@/data/i18n/sat.json"),
  sd: () => import("@/data/i18n/sd.json"),
  ta: () => import("@/data/i18n/ta.json"),
  te: () => import("@/data/i18n/te.json"),
  ur: () => import("@/data/i18n/ur.json"),
  es: () => import("@/data/i18n/es.json"),
  fr: () => import("@/data/i18n/fr.json"),
  ar: () => import("@/data/i18n/ar.json"),
  pt: () => import("@/data/i18n/pt.json"),
  id: () => import("@/data/i18n/id.json"),
  ja: () => import("@/data/i18n/ja.json"),
  de: () => import("@/data/i18n/de.json"),
  ru: () => import("@/data/i18n/ru.json"),
  zh: () => import("@/data/i18n/zh.json"),
};

const pending = new Map<Lang, Promise<void>>();

/** Fetch and register a language pack (no-op for English or one already loaded). */
export function ensurePack(lang: Lang): Promise<void> {
  if (lang === "en" || hasPack(lang)) return Promise.resolve();
  let p = pending.get(lang);
  if (!p) {
    p = LOADERS[lang]()
      .then((m) => registerPack(lang, m.default as Pack))
      .catch(() => {
        pending.delete(lang); // offline before the pack was ever saved: stay in English, try again later
      });
    pending.set(lang, p);
  }
  return p;
}
