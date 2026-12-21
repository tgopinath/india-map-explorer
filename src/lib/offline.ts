// Offline support: registers public/sw.js and asks it to save pages for offline play.
import { STATES } from "@/lib/content";
import { COUNTRIES, CONTINENTS } from "@/lib/world";
import { LANDMARKS } from "@/lib/explorer";
import { BOOKS } from "@/data/books";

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

export const offlineSupported = () => typeof navigator !== "undefined" && "serviceWorker" in navigator;

/** Saves every page; onProgress gets (done, total). Resolves when finished. */
export async function saveForOffline(onProgress: (done: number, total: number) => void): Promise<void> {
  const reg = await navigator.serviceWorker.ready;
  const sw = reg.active;
  if (!sw) throw new Error("no service worker");
  const paths = offlinePaths();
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
