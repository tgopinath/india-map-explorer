// Live quiz rooms and the weekly world quiz: the parts that need no network and no React.
//
// Every device builds the room's questions itself from the room's seed, so nobody sends questions
// (or answers) over the wire. The options are the English labels the normal quizzes use, in the
// same order on every device; a player's answer is just the option's index. Each device then shows
// the question in its own app language (see liveText.ts), so a class can play together in many
// languages.

import {
  capitalMcqQs, identifyCountryQs, identifyStateQs, landmarkDetectiveQs, neighbourMcqQs, worldCapitalQs, type Question,
} from "../questions";

export type McqQuestion = Extract<Question, { kind: "mcq" }>;

export const TOPICS = [
  { id: "states", title: "States of India", blurb: "Which state is glowing?", emoji: "🗺️" },
  { id: "capitals", title: "State capitals", blurb: "Capitals of India's states", emoji: "🏛️" },
  { id: "neighbours", title: "Neighbours", blurb: "Which states touch?", emoji: "🤝" },
  { id: "world", title: "World", blurb: "Countries and capitals", emoji: "🌍" },
  { id: "landmarks", title: "Landmarks", blurb: "Which country is this place in?", emoji: "🗼" },
  { id: "mixed", title: "A bit of everything", blurb: "India and the world", emoji: "🎲" },
] as const;
export type TopicId = (typeof TOPICS)[number]["id"];
export const TOPIC_IDS = TOPICS.map((t) => t.id) as TopicId[];
export const isTopic = (x: unknown): x is TopicId => typeof x === "string" && (TOPIC_IDS as string[]).includes(x);

/** Choices the host gets. The rules (firebase/imx.rules) accept the same ranges. */
export const QUESTION_COUNTS = [5, 10, 15, 20] as const;
export const SECONDS = [10, 15, 20, 30] as const;
export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 30;
/** A room lives three hours, then anyone's client may tidy it away. */
export const ROOM_HOURS = 3;

// ---------- Seeded questions ----------

/** A small, fast, seeded random (mulberry32). Same seed, same numbers, on every device. */
export function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A string to a 31-bit seed (FNV-1a). */
export function seedOf(s: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0) & 0x7fffffff;
}

/** Run the app's normal question generators with Math.random swapped for a seeded one. */
function withSeed<T>(seed: number, make: () => T): T {
  const real = Math.random;
  Math.random = seededRandom(seed);
  try {
    return make();
  } finally {
    Math.random = real;
  }
}

const mcq = (qs: Question[]) => qs.filter((q): q is McqQuestion => q.kind === "mcq" && q.options.length >= 2 && q.options.length <= 4);

function shuffleWith<T>(arr: T[], rand: () => number) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function build(topic: TopicId, n: number): McqQuestion[] {
  switch (topic) {
    case "states":
      return mcq(identifyStateQs(n));
    case "capitals":
      return mcq(capitalMcqQs(n));
    case "neighbours":
      return mcq(neighbourMcqQs(n));
    case "world": {
      const half = Math.ceil(n / 2);
      return mcq([...identifyCountryQs(half), ...worldCapitalQs("beginner", n - half)]);
    }
    case "landmarks":
      return mcq(landmarkDetectiveQs("beginner", n));
    case "mixed": {
      const k = Math.ceil(n / 5);
      return mcq([...identifyStateQs(k), ...capitalMcqQs(k), ...identifyCountryQs(k), ...worldCapitalQs("beginner", k), ...landmarkDetectiveQs("beginner", k)]);
    }
  }
}

/** The room's questions: the same list, in the same order, on every device. */
export function liveQuestions(topic: TopicId, count: number, seed: number): McqQuestion[] {
  return withSeed(seed, () => {
    const all = build(topic, count);
    return shuffleWith(all, Math.random).slice(0, count);
  });
}

/** The index of the right option. */
export const answerIndex = (q: McqQuestion) => q.options.indexOf(q.answer);

// ---------- Weekly world quiz ----------

export const WEEKLY_COUNT = 10;
export const WEEKLY_SECONDS = 20;
export const WEEKLY_BOARD = "imx-world-weekly";

/** Days since 1970-01-01 (UTC). */
export const dayIndex = (ms: number) => Math.floor(ms / 86400000);
/** Monday-based week number, the same as the Baniantree boards and the rules: floor((day + 3) / 7). */
export const weekIndex = (ms: number) => Math.floor((dayIndex(ms) + 3) / 7);
/** Firestore id of a week, e.g. "w2973". */
export const weekKey = (ms: number) => `w${weekIndex(ms)}`;
/** The Monday (UTC) a week starts on, as YYYY-MM-DD. */
export const weekMonday = (week: number) => new Date((week * 7 - 3) * 86400000).toISOString().slice(0, 10);
/** A UTC date inside the week, for the leaderboard SDK's `date` option. */
export const utcDate = (ms: number) => new Date(ms).toISOString().slice(0, 10);

/** The ten world questions everyone gets in a week. */
export function weeklyQuestions(week: number): McqQuestion[] {
  return withSeed(seedOf(`imx-weekly-${week}`), () => {
    const qs = mcq([...identifyCountryQs(4), ...worldCapitalQs("beginner", 3), ...landmarkDetectiveQs("beginner", 3)]);
    return shuffleWith(qs, Math.random).slice(0, WEEKLY_COUNT);
  });
}

// ---------- Scoring ----------

/** 500 for a right answer plus up to 500 for speed. Wrong or no answer: 0. */
export function pointsFor(correct: boolean, msLeft: number, secs: number) {
  if (!correct) return 0;
  const left = Math.min(Math.max(msLeft, 0), secs * 1000);
  return 500 + Math.round((500 * left) / (secs * 1000));
}
export const MAX_POINTS_PER_QUESTION = 1000;

export interface AnswerRow {
  uid: string;
  q: number;
  c: number;
  /** Server time of the answer, in ms. */
  at: number;
  /** Server time the question opened, in ms (copied from the room; the rules check it). */
  qs: number;
}
export interface PlayerRow {
  uid: string;
  a: number;
  b: number;
  joined: number;
}
export interface ScoreRow extends PlayerRow {
  score: number;
  correct: number;
  rank: number;
  /** Points from the latest question counted. */
  last: number;
  lastRight: boolean | null;
}

/**
 * The scoreboard after questions 0..upTo. Every device works the same numbers out from the same
 * answers (and their server times), so nobody writes scores and nobody can change anybody else's.
 */
export function scoreboard(players: PlayerRow[], answers: AnswerRow[], questions: McqQuestion[], secs: number, upTo: number): ScoreRow[] {
  const rows = new Map<string, ScoreRow>(players.map((p) => [p.uid, { ...p, score: 0, correct: 0, rank: 0, last: 0, lastRight: null }]));
  for (const a of answers) {
    const r = rows.get(a.uid);
    const q = questions[a.q];
    if (!r || !q || a.q > upTo) continue;
    const right = a.c === answerIndex(q);
    const pts = pointsFor(right, secs * 1000 - (a.at - a.qs), secs);
    r.score += pts;
    if (right) r.correct++;
    if (a.q === upTo) {
      r.last = pts;
      r.lastRight = right;
    }
  }
  const list = [...rows.values()].sort((x, y) => y.score - x.score || y.correct - x.correct || x.joined - y.joined);
  list.forEach((r, i) => (r.rank = i > 0 && list[i - 1].score === r.score ? list[i - 1].rank : i + 1));
  return list;
}

// ---------- Room codes ----------

/** No 0/O, 1/I: easy to read off a classroom screen. */
export const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const CODE_RE = /^[A-HJ-NP-Z2-9]{6}$/;
export function newCode(rand: () => number = Math.random) {
  let s = "";
  for (let i = 0; i < 6; i++) s += CODE_ALPHABET[Math.floor(rand() * CODE_ALPHABET.length)];
  return s;
}
/** Tidy what a child typed: upper case, only letters a code can have, six at most. */
export const cleanCode = (s: string) => s.toUpperCase().replace(/[^A-HJ-NP-Z2-9]/g, "").slice(0, 6);

// ---------- Kid-safe names ----------
// Players never type a name: they pick one of these pairs, stored as two numbers. The rules only
// accept numbers in range, so no free text ever reaches the database.

export const ADJECTIVES = [
  "Brave", "Clever", "Happy", "Swift", "Curious", "Jolly", "Bright", "Calm", "Lucky", "Mighty", "Sunny", "Gentle",
  "Bold", "Cheerful", "Quick", "Kind", "Daring", "Merry", "Wise", "Zippy", "Cosy", "Busy", "Proud", "Friendly",
] as const;
export const ANIMALS = [
  { name: "Tiger", emoji: "🐯" }, { name: "Elephant", emoji: "🐘" }, { name: "Peacock", emoji: "🦚" }, { name: "Panda", emoji: "🐼" },
  { name: "Dolphin", emoji: "🐬" }, { name: "Owl", emoji: "🦉" }, { name: "Koala", emoji: "🐨" }, { name: "Penguin", emoji: "🐧" },
  { name: "Turtle", emoji: "🐢" }, { name: "Fox", emoji: "🦊" }, { name: "Rabbit", emoji: "🐰" }, { name: "Lion", emoji: "🦁" },
  { name: "Parrot", emoji: "🦜" }, { name: "Camel", emoji: "🐫" }, { name: "Zebra", emoji: "🦓" }, { name: "Giraffe", emoji: "🦒" },
  { name: "Otter", emoji: "🦦" }, { name: "Whale", emoji: "🐳" }, { name: "Monkey", emoji: "🐵" }, { name: "Squirrel", emoji: "🐿️" },
  { name: "Butterfly", emoji: "🦋" }, { name: "Hedgehog", emoji: "🦔" }, { name: "Flamingo", emoji: "🦩" }, { name: "Yak", emoji: "🐃" },
] as const;

export const nickName = (a: number, b: number) => `${ADJECTIVES[a] ?? "Happy"} ${ANIMALS[b]?.name ?? "Explorer"}`;
export const nickEmoji = (b: number) => ANIMALS[b]?.emoji ?? "🧭";

/** A few names nobody in the room has yet (names are told apart by both words). */
export function freeNicks(taken: { a: number; b: number }[], n: number, rand: () => number = Math.random) {
  const used = new Set(taken.map((t) => `${t.a}:${t.b}`));
  const usedAnimals = new Set(taken.map((t) => t.b));
  const out: { a: number; b: number }[] = [];
  for (let tries = 0; out.length < n && tries < 500; tries++) {
    const a = Math.floor(rand() * ADJECTIVES.length);
    const b = Math.floor(rand() * ANIMALS.length);
    // Prefer animals nobody has, so the scoreboard is easy to read; fall back to any free pair.
    if (used.has(`${a}:${b}`) || out.some((o) => o.a === a || o.b === b)) continue;
    if (usedAnimals.has(b) && tries < 300) continue;
    out.push({ a, b });
  }
  return out;
}
