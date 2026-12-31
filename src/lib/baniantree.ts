"use client";

// Baniantree account (games.baniantreee.com). When Map Explorer runs inside the games site, the SDK
// (loaded by layout.tsx) gives the player trophies for passport stamps and games, posts their explorer
// points as the best score, and keeps a small progress snapshot in their account (merged by max on load).
// On its own the SDK keeps these in this browser. Everything is optional: no SDK, no change.

import { actions, getProgress, subscribeProgress, type Progress } from "./progress";

interface BaniantreeSDK {
  ready(): Promise<{ embedded: boolean }>;
  trophy(id: string, title: string, emoji: string): Promise<boolean>;
  score(n: number): Promise<boolean>;
  save(data: unknown): Promise<boolean>;
  load(): Promise<unknown>;
}
const sdk = () => (window as unknown as { Baniantree?: BaniantreeSDK }).Baniantree;

// ---------- Global leaderboards (the weekly world quiz uses board "imx-world-weekly") ----------

export interface BoardEntry {
  rank: number;
  uid: string;
  name: string;
  value: number;
  mine: boolean;
}
export interface BoardSDK {
  submitScore(board: string, value: number, opts?: { date?: string }): Promise<{ ok: boolean; online: boolean; best: boolean; reason?: string }>;
  topScores(board: string, opts?: { period?: "all" | "week" | "day"; limit?: number; date?: string }): Promise<{
    online: boolean;
    entries?: BoardEntry[];
    me?: { rank: number; value: number } | null;
    note?: string | null;
  }>;
}
/** The SDK's leaderboard calls, once its script has loaded (null if it never does, e.g. offline). */
export async function boardSdk(waitMs = 6000): Promise<BoardSDK | null> {
  const has = () => {
    const s = sdk() as unknown as Partial<BoardSDK> | undefined;
    return s && typeof s.submitScore === "function" && typeof s.topScores === "function" ? (s as BoardSDK) : null;
  };
  for (let t = 0; t < waitMs; t += 250) {
    const s = has();
    if (s) return s;
    await new Promise((r) => setTimeout(r, 250));
  }
  return has();
}

export interface AccountSnapshot {
  v: 1;
  points: number;
  streakBest: number;
  badges: string[];
  quizBest: Progress["quizBest"];
}

const awarded = new Set<string>();
function award(id: string, title: string, emoji: string) {
  if (awarded.has(id)) return;
  awarded.add(id);
  try {
    void sdk()?.trophy(id, title, emoji);
  } catch {}
}
let posted = 0;
function btScore(n: number) {
  try {
    if (n > posted && sdk()) {
      posted = n;
      void sdk()!.score(n);
    }
  } catch {}
}

function check(p: Progress) {
  const stamps = Math.max(Object.keys(p.stamps).length, p.countriesExplored.length);
  const gamesPlayed = Object.values(p.games).reduce((n, g) => n + (g.plays || 0), 0) + p.quizzes.length;
  if (stamps >= 1) award("first-stamp", "First passport stamp", "🛂");
  if (stamps >= 10) award("stamps-10", "10 passport stamps", "🌍");
  if (stamps >= 50) award("stamps-50", "50 passport stamps", "✈️");
  if (gamesPlayed >= 1) award("first-game", "First game played", "🎮");
  if (Object.keys(p.games).length >= 5) award("five-games", "Played 5 different games", "🕹️");
  if (Object.keys(p.puzzles).length >= 1) award("first-puzzle", "First map puzzle", "🧩");
  if (Object.keys(p.puzzles).some((k) => k.endsWith(":hard"))) award("hard-puzzle", "Hard puzzle hero", "💪");
  if (Object.values(p.quizBest).some((q) => (q?.stars ?? 0) >= 3)) award("quiz-star", "Three-star quiz", "⭐");
  if (p.statesViewed.length >= 10) award("ten-states", "Visited 10 states", "🗺️");
  if (p.streak.best >= 3) award("streak-3", "Three days in a row", "🔥");
  btScore(p.points);
}

const snapshot = (p: Progress): AccountSnapshot => ({
  v: 1,
  points: p.points,
  streakBest: p.streak.best,
  badges: Object.keys(p.badges),
  quizBest: p.quizBest,
});

export function startBaniantree() {
  let timer: number | undefined;
  let cloudReady = false;
  let stopped = false;
  const onChange = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      try {
        const p = getProgress();
        check(p);
        if (cloudReady) void sdk()?.save(snapshot(p));
      } catch {}
    }, 1500);
  };
  const off = subscribeProgress(onChange);
  const cloudLoad = async () => {
    try {
      const bt = sdk();
      if (!bt || stopped) return;
      const r = await bt.ready();
      if (!r.embedded) return onChange();
      const d = (await bt.load()) as AccountSnapshot | null;
      if (stopped) return;
      if (d && d.v === 1) actions.mergeAccount(d);
      cloudReady = true;
      const p = getProgress();
      check(p);
      void bt.save(snapshot(p));
    } catch {}
  };
  const tag = document.getElementById("btsdk");
  if (sdk()) void cloudLoad();
  else tag?.addEventListener("load", cloudLoad);
  return () => {
    stopped = true;
    off();
    tag?.removeEventListener("load", cloudLoad);
    window.clearTimeout(timer);
  };
}
