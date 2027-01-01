// The shared language list (public/lang/lang.js, 13 languages, saved as "bt.lang") and this app's own 72 packs work
// together: the pack draws the menus, place names and state facts, and lang.js fills in the rest of the screen from
// its dictionary. A language only this app has (Telugu, Urdu, ...) keeps the shared choice on English.
import { actions, getProgress } from "./progress";
import { isLang, type Lang } from "./i18n";

type BTLang = { set(code: string): Promise<unknown>; readonly current: string; languages: [string, string][] };
const bt = () => (window as Window & { BTLang?: BTLang }).BTLang;
const SHARED = ["en", "zh", "ja", "es", "fr", "de", "pt", "ru", "ar", "hi", "ta", "id", "ko"];

/** Set the app language, and the shared one with it. */
export function setAppLang(next: Lang) {
  void bt()?.set(SHARED.includes(next) ? next : "en");
  actions.setVoiceLang(next);
}

/** Follow the shared choice; a language picked before the shared list existed is carried over once. */
export function followSharedLang(): () => void {
  const apply = (code: string) => {
    if (isLang(code) && getProgress().voiceLang !== code) actions.setVoiceLang(code);
  };
  const on = (e: Event) => apply((e as CustomEvent<string>).detail);
  window.addEventListener("bt:lang", on);
  const start = () => {
    let chosen: string | null = null;
    try {
      chosen = localStorage.getItem("bt.lang");
    } catch {
      /* storage may be unavailable */
    }
    const saved = getProgress().voiceLang;
    if (!chosen && saved !== "en") void bt()?.set(SHARED.includes(saved) ? saved : "en");
    else if (chosen && (chosen !== "en" || SHARED.includes(saved))) apply(chosen);
  };
  if (bt()) start();
  else window.addEventListener("load", start, { once: true });
  return () => {
    window.removeEventListener("bt:lang", on);
    window.removeEventListener("load", start);
  };
}
