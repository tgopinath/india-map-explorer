// Offline support: registers public/sw.js and asks it to save pages for offline play.
import { STATES } from "@/lib/content";
import { COUNTRIES, CONTINENTS } from "@/lib/world";
import { LANDMARKS } from "@/lib/explorer";
import { BOOKS } from "@/data/books";
import { LANG_INFO, type Lang, type Script } from "@/lib/i18n";
import { ensurePack } from "@/lib/i18n-load";
import { getProgress } from "@/lib/progress";

const GAMES = ["continent-challenge", "daily", "district-explorer", "find-capital", "find-country", "food-explorer", "guess-capital", "identify-country", "identify-state", "landmark-detective", "match-flags", "neighbours"];

export function registerOffline() {
  if (typeof window === "undefined" || !("serviceWorker" in navigator) || location.protocol !== "https:" && location.hostname !== "localhost") return;
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}

/** Every page in the app, plus the map data files. India first, so a short save still covers it. */
export function offlinePaths(): string[] {
  return [
    "/", "/explore", "/states", "/districts", "/puzzle", "/games", "/quiz", "/progress", "/world", "/landmarks", "/cultures", "/books", "/today",
    ...BOOKS.map((b) => `/books/${b.id}`),
    "/data/india.topo.json", "/data/world.topo.json",
    ...STATES.flatMap((s) => [`/states/${s.id}`, `/districts/${s.id}`, `/puzzle/${s.id}`, `/data/districts/${s.id}.topo.json`]),
    "/puzzle/india",
    ...GAMES.map((g) => `/games/${g}`),
    ...CONTINENTS.map((c) => `/world/continent/${c.slug}`),
    ...LANDMARKS.map((l: { id: string }) => `/landmarks/${l.id}`),
    ...COUNTRIES.map((c) => `/world/${c.id}`),
  ];
}

/** The font files (public/fonts, see globals.css) a language's script needs; none for scripts the device draws. */
const FONT_FILES: Partial<Record<Script, string[]>> = {
  bengali: ["noto-sans-bengali"], devanagari: ["noto-sans-devanagari"], gujarati: ["noto-sans-gujarati"], gurmukhi: ["noto-sans-gurmukhi"],
  oriya: ["noto-sans-oriya"], tamil: ["noto-sans-tamil"], telugu: ["noto-sans-telugu"], kannada: ["noto-sans-kannada"],
  malayalam: ["noto-sans-malayalam"], arabic: ["noto-naskh-arabic"], olchiki: ["noto-sans-ol-chiki-400", "noto-sans-ol-chiki-700"],
  hebrew: ["noto-sans-hebrew"], thai: ["noto-sans-thai"], lao: ["noto-sans-lao"], khmer: ["noto-sans-khmer"], myanmar: ["noto-sans-myanmar"],
  sinhala: ["noto-sans-sinhala"], ethiopic: ["noto-sans-ethiopic"], georgian: ["noto-sans-georgian"], armenian: ["noto-sans-armenian"],
};
export const fontPaths = (lang: Lang) => (FONT_FILES[LANG_INFO[lang].script] ?? []).map((f) => `/fonts/${f}.woff2`);

export const offlineSupported = () => typeof navigator !== "undefined" && "serviceWorker" in navigator;

/** Saves every page; onProgress gets (done, total). Resolves when finished. */
export async function saveForOffline(onProgress: (done: number, total: number) => void): Promise<void> {
  const reg = await navigator.serviceWorker.ready;
  const sw = reg.active;
  if (!sw) throw new Error("no service worker");
  // The child's language: its pack (a script chunk the worker keeps once fetched) and its script's font.
  const lang = getProgress().voiceLang;
  await ensurePack(lang);
  const paths = [...fontPaths(lang), ...offlinePaths()];
  await new Promise<void>((resolve) => {
    const ch = new MessageChannel();
    ch.port1.onmessage = (e) => {
      onProgress(e.data.done, e.data.total);
      if (e.data.finished) resolve();
    };
    sw.postMessage({ type: "save-offline", paths }, [ch.port2]);
  });
  try { localStorage.setItem("mx.offlineSaved", new Date().toISOString().slice(0, 10)); } catch {}
}

export const offlineSavedOn = () => { try { return localStorage.getItem("mx.offlineSaved"); } catch { return null; } };
