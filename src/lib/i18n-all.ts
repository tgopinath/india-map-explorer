// Every language pack at once, for scripts and tests (never imported by the app: it would put all
// 71 packs in the base bundle). Importing this module registers them all, with their CLDR names.

import { registerPack, type LocalLang, type NamesPack, type Pack } from "./i18n";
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
import L_it from "../data/i18n/it.json";
import L_nl from "../data/i18n/nl.json";
import L_pl from "../data/i18n/pl.json";
import L_uk from "../data/i18n/uk.json";
import L_ro from "../data/i18n/ro.json";
import L_el from "../data/i18n/el.json";
import L_cs from "../data/i18n/cs.json";
import L_sv from "../data/i18n/sv.json";
import L_nb from "../data/i18n/nb.json";
import L_da from "../data/i18n/da.json";
import L_fi from "../data/i18n/fi.json";
import L_hu from "../data/i18n/hu.json";
import L_he from "../data/i18n/he.json";
import L_fa from "../data/i18n/fa.json";
import L_ps from "../data/i18n/ps.json";
import L_tr from "../data/i18n/tr.json";
import L_th from "../data/i18n/th.json";
import L_lo from "../data/i18n/lo.json";
import L_km from "../data/i18n/km.json";
import L_my from "../data/i18n/my.json";
import L_vi from "../data/i18n/vi.json";
import L_ms from "../data/i18n/ms.json";
import L_fil from "../data/i18n/fil.json";
import L_ko from "../data/i18n/ko.json";
import L_zh_Hant from "../data/i18n/zh-Hant.json";
import L_mn from "../data/i18n/mn.json";
import L_kk from "../data/i18n/kk.json";
import L_uz from "../data/i18n/uz.json";
import L_az from "../data/i18n/az.json";
import L_ka from "../data/i18n/ka.json";
import L_hy from "../data/i18n/hy.json";
import L_am from "../data/i18n/am.json";
import L_sw from "../data/i18n/sw.json";
import L_ha from "../data/i18n/ha.json";
import L_yo from "../data/i18n/yo.json";
import L_ig from "../data/i18n/ig.json";
import L_zu from "../data/i18n/zu.json";
import L_af from "../data/i18n/af.json";
import L_so from "../data/i18n/so.json";
import L_si from "../data/i18n/si.json";
import N_as from "../data/i18n-names/as.json";
import N_bn from "../data/i18n-names/bn.json";
import N_brx from "../data/i18n-names/brx.json";
import N_doi from "../data/i18n-names/doi.json";
import N_gu from "../data/i18n-names/gu.json";
import N_hi from "../data/i18n-names/hi.json";
import N_kn from "../data/i18n-names/kn.json";
import N_ks from "../data/i18n-names/ks.json";
import N_kok from "../data/i18n-names/kok.json";
import N_mai from "../data/i18n-names/mai.json";
import N_ml from "../data/i18n-names/ml.json";
import N_mni from "../data/i18n-names/mni.json";
import N_mr from "../data/i18n-names/mr.json";
import N_ne from "../data/i18n-names/ne.json";
import N_or from "../data/i18n-names/or.json";
import N_pa from "../data/i18n-names/pa.json";
import N_sa from "../data/i18n-names/sa.json";
import N_sat from "../data/i18n-names/sat.json";
import N_sd from "../data/i18n-names/sd.json";
import N_ta from "../data/i18n-names/ta.json";
import N_te from "../data/i18n-names/te.json";
import N_ur from "../data/i18n-names/ur.json";
import N_es from "../data/i18n-names/es.json";
import N_fr from "../data/i18n-names/fr.json";
import N_ar from "../data/i18n-names/ar.json";
import N_pt from "../data/i18n-names/pt.json";
import N_id from "../data/i18n-names/id.json";
import N_ja from "../data/i18n-names/ja.json";
import N_de from "../data/i18n-names/de.json";
import N_ru from "../data/i18n-names/ru.json";
import N_zh from "../data/i18n-names/zh.json";
import N_it from "../data/i18n-names/it.json";
import N_nl from "../data/i18n-names/nl.json";
import N_pl from "../data/i18n-names/pl.json";
import N_uk from "../data/i18n-names/uk.json";
import N_ro from "../data/i18n-names/ro.json";
import N_el from "../data/i18n-names/el.json";
import N_cs from "../data/i18n-names/cs.json";
import N_sv from "../data/i18n-names/sv.json";
import N_nb from "../data/i18n-names/nb.json";
import N_da from "../data/i18n-names/da.json";
import N_fi from "../data/i18n-names/fi.json";
import N_hu from "../data/i18n-names/hu.json";
import N_he from "../data/i18n-names/he.json";
import N_fa from "../data/i18n-names/fa.json";
import N_ps from "../data/i18n-names/ps.json";
import N_tr from "../data/i18n-names/tr.json";
import N_th from "../data/i18n-names/th.json";
import N_lo from "../data/i18n-names/lo.json";
import N_km from "../data/i18n-names/km.json";
import N_my from "../data/i18n-names/my.json";
import N_vi from "../data/i18n-names/vi.json";
import N_ms from "../data/i18n-names/ms.json";
import N_fil from "../data/i18n-names/fil.json";
import N_ko from "../data/i18n-names/ko.json";
import N_zh_Hant from "../data/i18n-names/zh-Hant.json";
import N_mn from "../data/i18n-names/mn.json";
import N_kk from "../data/i18n-names/kk.json";
import N_uz from "../data/i18n-names/uz.json";
import N_az from "../data/i18n-names/az.json";
import N_ka from "../data/i18n-names/ka.json";
import N_hy from "../data/i18n-names/hy.json";
import N_am from "../data/i18n-names/am.json";
import N_sw from "../data/i18n-names/sw.json";
import N_ha from "../data/i18n-names/ha.json";
import N_yo from "../data/i18n-names/yo.json";
import N_ig from "../data/i18n-names/ig.json";
import N_zu from "../data/i18n-names/zu.json";
import N_af from "../data/i18n-names/af.json";
import N_so from "../data/i18n-names/so.json";
import N_si from "../data/i18n-names/si.json";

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
  it: L_it as unknown as Pack,
  nl: L_nl as unknown as Pack,
  pl: L_pl as unknown as Pack,
  uk: L_uk as unknown as Pack,
  ro: L_ro as unknown as Pack,
  el: L_el as unknown as Pack,
  cs: L_cs as unknown as Pack,
  sv: L_sv as unknown as Pack,
  nb: L_nb as unknown as Pack,
  da: L_da as unknown as Pack,
  fi: L_fi as unknown as Pack,
  hu: L_hu as unknown as Pack,
  he: L_he as unknown as Pack,
  fa: L_fa as unknown as Pack,
  ps: L_ps as unknown as Pack,
  tr: L_tr as unknown as Pack,
  th: L_th as unknown as Pack,
  lo: L_lo as unknown as Pack,
  km: L_km as unknown as Pack,
  my: L_my as unknown as Pack,
  vi: L_vi as unknown as Pack,
  ms: L_ms as unknown as Pack,
  fil: L_fil as unknown as Pack,
  ko: L_ko as unknown as Pack,
  "zh-Hant": L_zh_Hant as unknown as Pack,
  mn: L_mn as unknown as Pack,
  kk: L_kk as unknown as Pack,
  uz: L_uz as unknown as Pack,
  az: L_az as unknown as Pack,
  ka: L_ka as unknown as Pack,
  hy: L_hy as unknown as Pack,
  am: L_am as unknown as Pack,
  sw: L_sw as unknown as Pack,
  ha: L_ha as unknown as Pack,
  yo: L_yo as unknown as Pack,
  ig: L_ig as unknown as Pack,
  zu: L_zu as unknown as Pack,
  af: L_af as unknown as Pack,
  so: L_so as unknown as Pack,
  si: L_si as unknown as Pack,
} satisfies Record<LocalLang, Pack>;

export const ALL_NAMES = {
  "as": N_as as NamesPack,
  bn: N_bn as NamesPack,
  brx: N_brx as NamesPack,
  doi: N_doi as NamesPack,
  gu: N_gu as NamesPack,
  hi: N_hi as NamesPack,
  kn: N_kn as NamesPack,
  ks: N_ks as NamesPack,
  kok: N_kok as NamesPack,
  mai: N_mai as NamesPack,
  ml: N_ml as NamesPack,
  mni: N_mni as NamesPack,
  mr: N_mr as NamesPack,
  ne: N_ne as NamesPack,
  or: N_or as NamesPack,
  pa: N_pa as NamesPack,
  sa: N_sa as NamesPack,
  sat: N_sat as NamesPack,
  sd: N_sd as NamesPack,
  ta: N_ta as NamesPack,
  te: N_te as NamesPack,
  ur: N_ur as NamesPack,
  es: N_es as NamesPack,
  fr: N_fr as NamesPack,
  ar: N_ar as NamesPack,
  pt: N_pt as NamesPack,
  id: N_id as NamesPack,
  ja: N_ja as NamesPack,
  de: N_de as NamesPack,
  ru: N_ru as NamesPack,
  zh: N_zh as NamesPack,
  it: N_it as NamesPack,
  nl: N_nl as NamesPack,
  pl: N_pl as NamesPack,
  uk: N_uk as NamesPack,
  ro: N_ro as NamesPack,
  el: N_el as NamesPack,
  cs: N_cs as NamesPack,
  sv: N_sv as NamesPack,
  nb: N_nb as NamesPack,
  da: N_da as NamesPack,
  fi: N_fi as NamesPack,
  hu: N_hu as NamesPack,
  he: N_he as NamesPack,
  fa: N_fa as NamesPack,
  ps: N_ps as NamesPack,
  tr: N_tr as NamesPack,
  th: N_th as NamesPack,
  lo: N_lo as NamesPack,
  km: N_km as NamesPack,
  my: N_my as NamesPack,
  vi: N_vi as NamesPack,
  ms: N_ms as NamesPack,
  fil: N_fil as NamesPack,
  ko: N_ko as NamesPack,
  "zh-Hant": N_zh_Hant as NamesPack,
  mn: N_mn as NamesPack,
  kk: N_kk as NamesPack,
  uz: N_uz as NamesPack,
  az: N_az as NamesPack,
  ka: N_ka as NamesPack,
  hy: N_hy as NamesPack,
  am: N_am as NamesPack,
  sw: N_sw as NamesPack,
  ha: N_ha as NamesPack,
  yo: N_yo as NamesPack,
  ig: N_ig as NamesPack,
  zu: N_zu as NamesPack,
  af: N_af as NamesPack,
  so: N_so as NamesPack,
  si: N_si as NamesPack,
} satisfies Record<LocalLang, NamesPack>;

for (const [l, p] of Object.entries(ALL_PACKS)) registerPack(l as LocalLang, { ...p, names: ALL_NAMES[l as LocalLang] });
