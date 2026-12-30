// Every language pack at once, for scripts and tests (never imported by the app: it would put all
// 31 packs in the base bundle). Importing this module registers them all.

import { registerPack, type LocalLang, type Pack } from "./i18n";
import L_as from "../data/i18n/as.json";
import L_bn from "../data/i18n/bn.json";
import L_brx from "../data/i18n/brx.json";
import L_doi from "../data/i18n/doi.json";
import L_gu from "../data/i18n/gu.json";
import L_hi from "../data/i18n/hi.json";
import L_kn from "../data/i18n/kn.json";
import L_ks from "../data/i18n/ks.json";
import L_kok from "../data/i18n/kok.json";
import L_mai from "../data/i18n/mai.json";
import L_ml from "../data/i18n/ml.json";
import L_mni from "../data/i18n/mni.json";
import L_mr from "../data/i18n/mr.json";
import L_ne from "../data/i18n/ne.json";
import L_or from "../data/i18n/or.json";
import L_pa from "../data/i18n/pa.json";
import L_sa from "../data/i18n/sa.json";
import L_sat from "../data/i18n/sat.json";
import L_sd from "../data/i18n/sd.json";
import L_ta from "../data/i18n/ta.json";
import L_te from "../data/i18n/te.json";
import L_ur from "../data/i18n/ur.json";
import L_es from "../data/i18n/es.json";
import L_fr from "../data/i18n/fr.json";
import L_ar from "../data/i18n/ar.json";
import L_pt from "../data/i18n/pt.json";
import L_id from "../data/i18n/id.json";
import L_ja from "../data/i18n/ja.json";
import L_de from "../data/i18n/de.json";
import L_ru from "../data/i18n/ru.json";
import L_zh from "../data/i18n/zh.json";

export const ALL_PACKS = {
  "as": L_as as unknown as Pack,
  bn: L_bn as unknown as Pack,
  brx: L_brx as unknown as Pack,
  doi: L_doi as unknown as Pack,
  gu: L_gu as unknown as Pack,
  hi: L_hi as unknown as Pack,
  kn: L_kn as unknown as Pack,
  ks: L_ks as unknown as Pack,
  kok: L_kok as unknown as Pack,
  mai: L_mai as unknown as Pack,
  ml: L_ml as unknown as Pack,
  mni: L_mni as unknown as Pack,
  mr: L_mr as unknown as Pack,
  ne: L_ne as unknown as Pack,
  or: L_or as unknown as Pack,
  pa: L_pa as unknown as Pack,
  sa: L_sa as unknown as Pack,
  sat: L_sat as unknown as Pack,
  sd: L_sd as unknown as Pack,
  ta: L_ta as unknown as Pack,
  te: L_te as unknown as Pack,
  ur: L_ur as unknown as Pack,
  es: L_es as unknown as Pack,
  fr: L_fr as unknown as Pack,
  ar: L_ar as unknown as Pack,
  pt: L_pt as unknown as Pack,
  id: L_id as unknown as Pack,
  ja: L_ja as unknown as Pack,
  de: L_de as unknown as Pack,
  ru: L_ru as unknown as Pack,
  zh: L_zh as unknown as Pack,
} satisfies Record<LocalLang, Pack>;

for (const [l, p] of Object.entries(ALL_PACKS)) registerPack(l as LocalLang, p);
