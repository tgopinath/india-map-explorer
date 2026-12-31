// Live quiz and weekly quiz logic: `npm test` (node:test through tsx). The Firestore rules have their
// own emulator tests (npm run test:rules).

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import "../src/lib/i18n-all";
import { LANG_INFO, LANGS, SCRIPTS, type LocalLang } from "../src/lib/i18n";
import {
  ADJECTIVES, ANIMALS, answerIndex, cleanCode, CODE_RE, freeNicks, liveQuestions, newCode, pointsFor, QUESTION_COUNTS, scoreboard, SECONDS, seededRandom,
  TOPIC_IDS, weekIndex, weekKey, weeklyQuestions, weekMonday, WEEKLY_COUNT, type AnswerRow, type PlayerRow,
} from "../src/lib/live/quiz";
import { LIVE_EN, LIVE_KEYS, liveTable, livePrompt, liveOption, lt } from "../src/lib/live/liveText";
import { countryIn } from "../src/lib/i18n";

const ROOT = path.resolve(import.meta.dirname, "..");
const RULES = fs.readFileSync(path.join(ROOT, "firebase/imx.rules"), "utf8");
const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(",");

test("every topic and count gives exactly that many good questions, for many seeds", () => {
  for (const topic of TOPIC_IDS)
    for (const count of QUESTION_COUNTS)
      for (let seed = 1; seed <= 40; seed++) {
        const qs = liveQuestions(topic, count, seed * 7919);
        assert.equal(qs.length, count, `${topic} × ${count} (seed ${seed})`);
        assert.equal(new Set(qs.map((q) => q.id)).size, count, `${topic}: repeated question`);
        for (const q of qs) {
          assert.ok(q.options.length >= 2 && q.options.length <= 4, `${q.id}: ${q.options.length} options (rules allow choices 0..3)`);
          assert.equal(new Set(q.options).size, q.options.length, `${q.id}: duplicate options`);
          assert.ok(answerIndex(q) >= 0, `${q.id}: answer missing from options`);
        }
      }
});

test("the same seed gives the same questions (every device builds the same quiz)", () => {
  for (const topic of TOPIC_IDS) {
    const a = liveQuestions(topic, 10, 424242);
    Math.random(); // other code using Math.random in between must not matter
    const b = liveQuestions(topic, 10, 424242);
    assert.deepEqual(a.map((q) => [q.id, q.options]), b.map((q) => [q.id, q.options]));
    assert.notDeepEqual(a.map((q) => q.id), liveQuestions(topic, 10, 424243).map((q) => q.id), `${topic}: different seeds should differ`);
  }
});

test("Math.random is restored after building questions", () => {
  const real = Math.random;
  liveQuestions("mixed", 5, 1);
  assert.equal(Math.random, real);
});

test("each language gets the same question, answer and option order", () => {
  const qs = liveQuestions("mixed", 20, 99);
  for (const lang of LANGS) {
    for (const q of qs) {
      const p = livePrompt(q, lang);
      assert.ok(p && p.trim(), `${lang}: empty prompt for ${q.id}`);
      assert.ok(!/\{\w+\}/.test(p), `${lang}: unfilled placeholder in "${p}"`);
    }
  }
  // India questions really are translated (state names and capitals too).
  const cap = liveQuestions("capitals", 5, 5)[0];
  assert.notEqual(livePrompt(cap, "ta"), cap.prompt);
  assert.ok(liveOption(cap.options[0], "hi"));
});

test("weekly quiz: ten questions, the same all week, new next week", () => {
  const w = weekIndex(Date.UTC(2026, 11, 30));
  const a = weeklyQuestions(w);
  assert.equal(a.length, WEEKLY_COUNT);
  assert.deepEqual(a.map((q) => q.id), weeklyQuestions(w).map((q) => q.id));
  assert.notDeepEqual(a.map((q) => q.id), weeklyQuestions(w + 1).map((q) => q.id));
  for (let k = w - 30; k < w + 30; k++) assert.equal(weeklyQuestions(k).length, WEEKLY_COUNT, `week ${k}`);
});

test("weeks start on Monday (UTC) and match the rules and the Baniantree boards", () => {
  assert.equal(new Date(weekMonday(weekIndex(Date.UTC(2026, 11, 30)))).getUTCDay(), 1);
  assert.equal(weekMonday(weekIndex(Date.UTC(2026, 11, 30))), "2026-12-28");
  assert.equal(weekIndex(Date.UTC(2026, 11, 28)), weekIndex(Date.UTC(2027, 0, 3, 23, 59)));
  assert.equal(weekIndex(Date.UTC(2027, 0, 4)), weekIndex(Date.UTC(2027, 0, 3)) + 1);
  assert.equal(weekKey(Date.UTC(2026, 11, 30)), `w${weekIndex(Date.UTC(2026, 11, 30))}`);
  assert.match(RULES, /int\(\(int\(request\.time\.toMillis\(\) \/ 86400000\) \+ 3\) \/ 7\)/);
});

test("scoring: 500 for right, up to 500 more for speed, 0 for wrong", () => {
  assert.equal(pointsFor(false, 20000, 20), 0);
  assert.equal(pointsFor(true, 20000, 20), 1000);
  assert.equal(pointsFor(true, 10000, 20), 750);
  assert.equal(pointsFor(true, 0, 20), 500);
  assert.equal(pointsFor(true, -50, 20), 500);
  assert.equal(pointsFor(true, 99999, 20), 1000);
});

test("scoreboard: worked out from answers, ranked with ties, last question's points", () => {
  const qs = liveQuestions("states", 3, 7);
  const players: PlayerRow[] = [
    { uid: "a", a: 0, b: 0, joined: 1 },
    { uid: "b", a: 1, b: 1, joined: 2 },
    { uid: "c", a: 2, b: 2, joined: 3 },
  ];
  const right = (q: number) => answerIndex(qs[q]);
  const wrong = (q: number) => (answerIndex(qs[q]) + 1) % qs[q].options.length;
  const ans: AnswerRow[] = [
    { uid: "a", q: 0, c: right(0), at: 1000 + 0, qs: 1000 },
    { uid: "b", q: 0, c: right(0), at: 1000 + 10000, qs: 1000 },
    { uid: "c", q: 0, c: wrong(0), at: 1000, qs: 1000 },
    { uid: "a", q: 1, c: wrong(1), at: 50000, qs: 40000 },
    { uid: "b", q: 1, c: right(1), at: 40000, qs: 40000 },
    { uid: "zzz", q: 1, c: right(1), at: 40000, qs: 40000 }, // not a player: ignored
    { uid: "c", q: 2, c: right(2), at: 90000, qs: 90000 }, // after upTo: ignored
  ];
  const s = scoreboard(players, ans, qs, 20, 1);
  assert.deepEqual(s.map((r) => [r.uid, r.score, r.rank]), [["b", 1750, 1], ["a", 1000, 2], ["c", 0, 3]]);
  assert.equal(s.find((r) => r.uid === "b")!.last, 1000);
  assert.equal(s.find((r) => r.uid === "a")!.lastRight, false);
  assert.equal(s.find((r) => r.uid === "c")!.lastRight, null);
  const tie = scoreboard(players, [], qs, 20, 0);
  assert.deepEqual(tie.map((r) => r.rank), [1, 1, 1]);
});

test("room codes: six easy letters, the same pattern as the rules", () => {
  const rand = seededRandom(3);
  for (let i = 0; i < 2000; i++) assert.match(newCode(rand), CODE_RE);
  assert.ok(RULES.includes("code.matches('^[A-HJ-NP-Z2-9]{6}$')"));
  assert.equal(cleanCode(" k7q-px m "), "K7QPXM");
  assert.equal(cleanCode("O0I1ABCDEFG"), "ABCDEF");
});

test("kid-safe names: two numbers in the ranges the rules accept", () => {
  assert.equal(ADJECTIVES.length, 24);
  assert.equal(ANIMALS.length, 24);
  assert.ok(RULES.includes("request.resource.data.a < 24") && RULES.includes("request.resource.data.b < 24"));
  const taken = [{ a: 1, b: 1 }, { a: 2, b: 2 }];
  for (let i = 0; i < 200; i++) {
    const n = freeNicks(taken, 6, seededRandom(i));
    assert.equal(n.length, 6);
    for (const x of n) {
      assert.ok(x.a >= 0 && x.a < 24 && x.b >= 0 && x.b < 24);
      assert.ok(!taken.some((t) => t.a === x.a && t.b === x.b));
    }
    assert.equal(new Set(n.map((x) => x.b)).size, 6);
  }
  assert.equal(freeNicks(Array.from({ length: 30 }, (_, i) => ({ a: i % 24, b: (i * 5) % 24 })), 6, seededRandom(1)).length, 6);
});

test("topics, counts and seconds match the rules", () => {
  for (const t of TOPIC_IDS) assert.ok(RULES.includes(`'${t}'`), `rules miss topic ${t}`);
  assert.ok(RULES.includes(`count in [${QUESTION_COUNTS.join(", ")}]`));
  assert.ok(RULES.includes(`secs in [${SECONDS.join(", ")}]`));
});

test("live quiz text: every language has every string (host screens too), in its own script, placeholders kept", () => {
  const local = LANGS.filter((l): l is LocalLang => l !== "en");
  const table = liveTable();
  assert.deepEqual(Object.keys(table).sort(), [...local].sort());
  for (const l of local) {
    const row = table[l]!;
    assert.deepEqual(Object.keys(row).sort(), [...LIVE_KEYS].sort(), `${l}: live keys`);
    for (const key of LIVE_KEYS) {
      const s = row[key];
      assert.ok(s && s.trim(), `${l}.${key} is empty`);
      assert.equal(holes(s), holes(LIVE_EN[key]), `${l}.${key}: placeholders ${holes(s)} vs ${holes(LIVE_EN[key])}`);
      assert.ok(SCRIPTS[LANG_INFO[l].script].test(s.replace(/\{\w+\}/g, "")), `${l}.${key} is not in ${LANG_INFO[l].script} script: ${s}`);
    }
  }
  assert.equal(lt("hi", "explorers", { n: 3 }), "खोजी: 3");
  assert.equal(lt("en", "yourPlace", { n: 2 }), "Your place: 2");
  assert.notEqual(lt("ko", "makeRoom"), LIVE_EN.makeRoom);
});

test("world questions use CLDR country names in the player's language", () => {
  assert.equal(countryIn("de", "fr"), "Allemagne");
  assert.equal(countryIn("jp", "ko"), "일본");
  assert.equal(liveOption("Germany", "he"), "גרמניה");
  const q = { id: "wcap-fr", prompt: "What is the capital of France?", options: ["Paris"], answer: "Paris" } as unknown as Parameters<typeof livePrompt>[0];
  assert.match(livePrompt(q, "es"), /Francia/);
});

test("the rules block has its begin/end markers and only touches imx_ collections", () => {
  const lines = RULES.trimEnd().split("\n");
  assert.ok(lines[0].startsWith("    // ── KIDS MAP EXPLORER LIVE QUIZ (begin)"));
  assert.equal(lines.at(-1), "    // ── KIDS MAP EXPLORER LIVE QUIZ (end)");
  const matches = [...RULES.matchAll(/^\s*match \/(\w+)/gm)].map((m) => m[1]);
  assert.ok(matches.length > 0 && matches.every((m) => m.startsWith("imx_") || m === "players" || m === "answers"), matches.join(","));
  const fns = [...RULES.matchAll(/function (\w+)\(/g)].map((m) => m[1]);
  assert.ok(fns.every((f) => f.startsWith("imx")), `functions must be prefixed imx (shared rules file): ${fns}`);
});
