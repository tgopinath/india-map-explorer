"use client";
// Loads a language's pack (src/data/i18n/<code>.json) only when a child picks that language. Each pack
// is its own script chunk, so the base app carries English only; the service worker (public/sw.js)
// keeps a chunk once it has been fetched, so a chosen language keeps working offline.

import { registerPack, hasPack, type LocalLang, type Lang, type NamesPack, type Pack } from "./i18n";

// A pack and its CLDR names (src/data/i18n-names) are separate chunks fetched together.
const LOADERS: Record<LocalLang, () => Promise<[{ default: unknown }, { default: unknown }]>> = {
  "as": () => Promise.all([import("@/data/i18n/as.json"), import("@/data/i18n-names/as.json")]),
  bn: () => Promise.all([import("@/data/i18n/bn.json"), import("@/data/i18n-names/bn.json")]),
  brx: () => Promise.all([import("@/data/i18n/brx.json"), import("@/data/i18n-names/brx.json")]),
  doi: () => Promise.all([import("@/data/i18n/doi.json"), import("@/data/i18n-names/doi.json")]),
  gu: () => Promise.all([import("@/data/i18n/gu.json"), import("@/data/i18n-names/gu.json")]),
  hi: () => Promise.all([import("@/data/i18n/hi.json"), import("@/data/i18n-names/hi.json")]),
  kn: () => Promise.all([import("@/data/i18n/kn.json"), import("@/data/i18n-names/kn.json")]),
  ks: () => Promise.all([import("@/data/i18n/ks.json"), import("@/data/i18n-names/ks.json")]),
  kok: () => Promise.all([import("@/data/i18n/kok.json"), import("@/data/i18n-names/kok.json")]),
  mai: () => Promise.all([import("@/data/i18n/mai.json"), import("@/data/i18n-names/mai.json")]),
  ml: () => Promise.all([import("@/data/i18n/ml.json"), import("@/data/i18n-names/ml.json")]),
  mni: () => Promise.all([import("@/data/i18n/mni.json"), import("@/data/i18n-names/mni.json")]),
  mr: () => Promise.all([import("@/data/i18n/mr.json"), import("@/data/i18n-names/mr.json")]),
  ne: () => Promise.all([import("@/data/i18n/ne.json"), import("@/data/i18n-names/ne.json")]),
  or: () => Promise.all([import("@/data/i18n/or.json"), import("@/data/i18n-names/or.json")]),
  pa: () => Promise.all([import("@/data/i18n/pa.json"), import("@/data/i18n-names/pa.json")]),
  sa: () => Promise.all([import("@/data/i18n/sa.json"), import("@/data/i18n-names/sa.json")]),
  sat: () => Promise.all([import("@/data/i18n/sat.json"), import("@/data/i18n-names/sat.json")]),
  sd: () => Promise.all([import("@/data/i18n/sd.json"), import("@/data/i18n-names/sd.json")]),
  ta: () => Promise.all([import("@/data/i18n/ta.json"), import("@/data/i18n-names/ta.json")]),
  te: () => Promise.all([import("@/data/i18n/te.json"), import("@/data/i18n-names/te.json")]),
  ur: () => Promise.all([import("@/data/i18n/ur.json"), import("@/data/i18n-names/ur.json")]),
  es: () => Promise.all([import("@/data/i18n/es.json"), import("@/data/i18n-names/es.json")]),
  fr: () => Promise.all([import("@/data/i18n/fr.json"), import("@/data/i18n-names/fr.json")]),
  ar: () => Promise.all([import("@/data/i18n/ar.json"), import("@/data/i18n-names/ar.json")]),
  pt: () => Promise.all([import("@/data/i18n/pt.json"), import("@/data/i18n-names/pt.json")]),
  id: () => Promise.all([import("@/data/i18n/id.json"), import("@/data/i18n-names/id.json")]),
  ja: () => Promise.all([import("@/data/i18n/ja.json"), import("@/data/i18n-names/ja.json")]),
  de: () => Promise.all([import("@/data/i18n/de.json"), import("@/data/i18n-names/de.json")]),
  ru: () => Promise.all([import("@/data/i18n/ru.json"), import("@/data/i18n-names/ru.json")]),
  zh: () => Promise.all([import("@/data/i18n/zh.json"), import("@/data/i18n-names/zh.json")]),
  it: () => Promise.all([import("@/data/i18n/it.json"), import("@/data/i18n-names/it.json")]),
  nl: () => Promise.all([import("@/data/i18n/nl.json"), import("@/data/i18n-names/nl.json")]),
  pl: () => Promise.all([import("@/data/i18n/pl.json"), import("@/data/i18n-names/pl.json")]),
  uk: () => Promise.all([import("@/data/i18n/uk.json"), import("@/data/i18n-names/uk.json")]),
  ro: () => Promise.all([import("@/data/i18n/ro.json"), import("@/data/i18n-names/ro.json")]),
  el: () => Promise.all([import("@/data/i18n/el.json"), import("@/data/i18n-names/el.json")]),
  cs: () => Promise.all([import("@/data/i18n/cs.json"), import("@/data/i18n-names/cs.json")]),
  sv: () => Promise.all([import("@/data/i18n/sv.json"), import("@/data/i18n-names/sv.json")]),
  nb: () => Promise.all([import("@/data/i18n/nb.json"), import("@/data/i18n-names/nb.json")]),
  da: () => Promise.all([import("@/data/i18n/da.json"), import("@/data/i18n-names/da.json")]),
  fi: () => Promise.all([import("@/data/i18n/fi.json"), import("@/data/i18n-names/fi.json")]),
  hu: () => Promise.all([import("@/data/i18n/hu.json"), import("@/data/i18n-names/hu.json")]),
  he: () => Promise.all([import("@/data/i18n/he.json"), import("@/data/i18n-names/he.json")]),
  fa: () => Promise.all([import("@/data/i18n/fa.json"), import("@/data/i18n-names/fa.json")]),
  ps: () => Promise.all([import("@/data/i18n/ps.json"), import("@/data/i18n-names/ps.json")]),
  tr: () => Promise.all([import("@/data/i18n/tr.json"), import("@/data/i18n-names/tr.json")]),
  th: () => Promise.all([import("@/data/i18n/th.json"), import("@/data/i18n-names/th.json")]),
  lo: () => Promise.all([import("@/data/i18n/lo.json"), import("@/data/i18n-names/lo.json")]),
  km: () => Promise.all([import("@/data/i18n/km.json"), import("@/data/i18n-names/km.json")]),
  my: () => Promise.all([import("@/data/i18n/my.json"), import("@/data/i18n-names/my.json")]),
  vi: () => Promise.all([import("@/data/i18n/vi.json"), import("@/data/i18n-names/vi.json")]),
  ms: () => Promise.all([import("@/data/i18n/ms.json"), import("@/data/i18n-names/ms.json")]),
  fil: () => Promise.all([import("@/data/i18n/fil.json"), import("@/data/i18n-names/fil.json")]),
  ko: () => Promise.all([import("@/data/i18n/ko.json"), import("@/data/i18n-names/ko.json")]),
  "zh-Hant": () => Promise.all([import("@/data/i18n/zh-Hant.json"), import("@/data/i18n-names/zh-Hant.json")]),
  mn: () => Promise.all([import("@/data/i18n/mn.json"), import("@/data/i18n-names/mn.json")]),
  kk: () => Promise.all([import("@/data/i18n/kk.json"), import("@/data/i18n-names/kk.json")]),
  uz: () => Promise.all([import("@/data/i18n/uz.json"), import("@/data/i18n-names/uz.json")]),
  az: () => Promise.all([import("@/data/i18n/az.json"), import("@/data/i18n-names/az.json")]),
  ka: () => Promise.all([import("@/data/i18n/ka.json"), import("@/data/i18n-names/ka.json")]),
  hy: () => Promise.all([import("@/data/i18n/hy.json"), import("@/data/i18n-names/hy.json")]),
  am: () => Promise.all([import("@/data/i18n/am.json"), import("@/data/i18n-names/am.json")]),
  sw: () => Promise.all([import("@/data/i18n/sw.json"), import("@/data/i18n-names/sw.json")]),
  ha: () => Promise.all([import("@/data/i18n/ha.json"), import("@/data/i18n-names/ha.json")]),
  yo: () => Promise.all([import("@/data/i18n/yo.json"), import("@/data/i18n-names/yo.json")]),
  ig: () => Promise.all([import("@/data/i18n/ig.json"), import("@/data/i18n-names/ig.json")]),
  zu: () => Promise.all([import("@/data/i18n/zu.json"), import("@/data/i18n-names/zu.json")]),
  af: () => Promise.all([import("@/data/i18n/af.json"), import("@/data/i18n-names/af.json")]),
  so: () => Promise.all([import("@/data/i18n/so.json"), import("@/data/i18n-names/so.json")]),
  si: () => Promise.all([import("@/data/i18n/si.json"), import("@/data/i18n-names/si.json")]),
};

const pending = new Map<Lang, Promise<void>>();

/** Fetch and register a language pack (no-op for English or one already loaded). */
export function ensurePack(lang: Lang): Promise<void> {
  if (lang === "en" || hasPack(lang)) return Promise.resolve();
  let p = pending.get(lang);
  if (!p) {
    p = LOADERS[lang]()
      .then(([pack, names]) => registerPack(lang, { ...(pack.default as Pack), names: names.default as NamesPack }))
      .catch(() => {
        pending.delete(lang); // offline before the pack was ever saved: stay in English, try again later
      });
    pending.set(lang, p);
  }
  return p;
}
