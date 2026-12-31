"use client";

// Weekly world quiz: the same 10 world questions for everyone in a (Monday-based, UTC) week, one try,
// ranked on the Baniantree leaderboard "imx-world-weekly". The try is kept in Firestore
// (imx_weekly/w<week>/attempts/<uid>) so it can't be replayed for a better score.

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Play, Trophy } from "lucide-react";
import LiveQuestion from "@/components/live/LiveQuestion";
import { Button, Card, Loading, PageHeader } from "@/components/ui";
import { MascotSays } from "@/components/Mascot";
import { celebrate, playSound } from "@/lib/celebrate";
import { useLang } from "@/lib/useLang";
import { lt } from "@/lib/live/liveText";
import { answerIndex, pointsFor, utcDate, WEEKLY_BOARD, WEEKLY_SECONDS, weekIndex, weekMonday, weeklyQuestions } from "@/lib/live/quiz";
import { finishAttempt, getAttempt, startAttempt, type Attempt } from "@/lib/live/rooms";
import { boardSdk, type BoardEntry } from "@/lib/baniantree";

type Board = { online: boolean; entries: BoardEntry[]; me: { rank: number; value: number } | null; note: string | null };

function WeeklyBoard({ week, refresh }: { week: number; refresh: number }) {
  const lang = useLang();
  const [board, setBoard] = useState<Board | null>(null);
  useEffect(() => {
    let on = true;
    void boardSdk().then(async (bt) => {
      if (!bt) return on && setBoard({ online: false, entries: [], me: null, note: "The leaderboard opens inside Baniantree games." });
      try {
        const r = await bt.topScores(WEEKLY_BOARD, { period: "week", limit: 20, date: weekMonday(week) });
        if (on) setBoard({ online: r.online, entries: r.entries ?? [], me: r.me ?? null, note: r.note ?? null });
      } catch {
        if (on) setBoard({ online: false, entries: [], me: null, note: "The leaderboard is offline right now." });
      }
    });
    return () => {
      on = false;
    };
  }, [week, refresh]);
  return (
    <Card className="space-y-3" data-testid="weekly-board">
      <h2 className="flex items-center gap-2 text-2xl font-extrabold">
        <Trophy className="size-7 text-[#e5a100]" /> {lt(lang, "weeklyTop")}
      </h2>
      {!board ? (
        <Loading />
      ) : board.entries.length ? (
        <ol className="space-y-2">
          {board.entries.map((e) => (
            <li key={e.uid} className={`flex items-center gap-3 rounded-2xl px-3 py-2 font-display text-lg font-bold ${e.mine ? "bg-primary-soft ring-2 ring-primary" : "bg-bg"}`}>
              <span className="w-7 text-center text-ink-soft">{e.rank}</span>
              <span className="min-w-0 flex-1 truncate">{e.mine ? "You" : e.name}</span>
              <span className="tabular-nums">{e.value.toLocaleString()}</span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="text-ink-soft">{board.note ?? "No scores yet this week. Be the first!"}</p>
      )}
      {board?.me && !board.entries.some((e) => e.mine) && (
        <p className="font-display text-lg font-bold">{lt(lang, "yourPlace", { n: board.me.rank })} · {board.me.value.toLocaleString()}</p>
      )}
    </Card>
  );
}

export default function WeeklyPage() {
  const lang = useLang();
  const [week, setWeek] = useState<number | null>(null);
  const [attempt, setAttempt] = useState<Attempt | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [i, setI] = useState(0);
  const [pick, setPick] = useState<number | null>(null);
  const [shown, setShown] = useState(0);
  const [now, setNow] = useState(0);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [result, setResult] = useState<{ score: number; correct: number } | null>(null);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const w = weekIndex(Date.now());
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setWeek(w);
    getAttempt(w).then(setAttempt, () => {
      setAttempt(null);
      setError("Can't reach the quiz right now. Check the internet and try again.");
    });
  }, []);

  const qs = useMemo(() => (week === null ? [] : weeklyQuestions(week)), [week]);
  const q = qs[i];
  const deadline = shown + WEEKLY_SECONDS * 1000;
  const msLeft = deadline - now;
  const revealed = pick !== null || (playing && shown > 0 && msLeft <= 0);

  useEffect(() => {
    if (!playing) return;
    const t = window.setInterval(() => setNow(Date.now()), 200);
    return () => window.clearInterval(t);
  }, [playing]);

  const finish = async (s: number, c: number) => {
    setPlaying(false);
    setResult({ score: s, correct: c });
    try {
      await finishAttempt(week!, s, c);
    } catch {}
    playSound("win");
    if (c >= 7) celebrate("big");
    const bt = await boardSdk();
    if (bt && s >= 1) {
      try {
        await bt.submitScore(WEEKLY_BOARD, s, { date: utcDate(Date.now()) });
      } catch {}
    }
    setRefresh((r) => r + 1);
  };

  // After each answer (or when time runs out), show the right answer for a moment, then move on.
  useEffect(() => {
    if (!playing || !revealed) return;
    const t = window.setTimeout(() => {
      if (i + 1 >= qs.length) return void finish(score, correct);
      setI(i + 1);
      setPick(null);
      setShown(Date.now());
      setNow(Date.now());
    }, 1800);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, revealed, i]);

  const choose = (c: number) => {
    if (pick !== null || msLeft <= 0 || !q) return;
    setPick(c);
    const right = c === answerIndex(q);
    playSound(right ? "correct" : "wrong");
    if (right) {
      setScore((s) => s + pointsFor(true, deadline - Date.now(), WEEKLY_SECONDS));
      setCorrect((n) => n + 1);
    }
  };

  const begin = async () => {
    if (week === null) return;
    try {
      await startAttempt(week); // uses up this week's try (the rules allow one)
    } catch {
      setError("You can play once a week, and this week's try is already used.");
      setAttempt(await getAttempt(week).catch(() => null));
      return;
    }
    setAttempt({ started: Date.now(), done: false, score: 0, correct: 0 });
    setI(0);
    setPick(null);
    setScore(0);
    setCorrect(0);
    setShown(Date.now());
    setNow(Date.now());
    setPlaying(true);
  };

  if (week === null || attempt === undefined) return <Loading />;

  if (playing && q)
    return (
      <div>
        <PageHeader title={lt(lang, "weeklyQuiz")} />
        <LiveQuestion
          q={q}
          index={i}
          total={qs.length}
          lang={lang}
          picked={pick}
          reveal={revealed ? answerIndex(q) : null}
          locked={pick !== null || msLeft <= 0}
          onPick={choose}
          msLeft={msLeft}
          secs={WEEKLY_SECONDS}
          footer={<p className="text-center font-display text-xl font-bold"><Trophy className="me-1 inline size-5 text-[#e5a100]" /> {score.toLocaleString()}</p>}
        />
      </div>
    );

  const finished = result ?? (attempt?.done ? { score: attempt.score, correct: attempt.correct } : null);
  return (
    <div className="space-y-5">
      <PageHeader back="/live" title={lt(lang, "weeklyQuiz")} subtitle={`Week of ${weekMonday(week)} · ${qs.length} world questions · ${WEEKLY_SECONDS} seconds each · one try`} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-4">
          {attempt ? (
            <>
              <MascotSays mood="cheer" size={64}>{lt(lang, "weeklyDone")}</MascotSays>
              {finished ? (
                <p className="font-display text-3xl font-extrabold" data-testid="weekly-score">
                  {finished.score.toLocaleString()} · {finished.correct} / {qs.length}
                </p>
              ) : (
                <p className="text-ink-soft">This week&apos;s try was started but not finished.</p>
              )}
            </>
          ) : (
            <>
              <p className="flex items-center gap-2 font-display text-xl font-bold">
                <CalendarDays className="size-6 shrink-0 text-[#b47c00]" /> Everyone in the world gets these same questions this week.
              </p>
              <p className="text-ink-soft">Answer fast: a right answer is worth 500 points plus up to 500 more for speed.</p>
              <Button className="w-full" onClick={() => void begin()} data-testid="weekly-start">
                <Play className="size-5" /> {lt(lang, "start")}
              </Button>
            </>
          )}
          {error && <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-3 font-bold text-[#a8262b]">{error}</p>}
        </Card>
        <WeeklyBoard week={week} refresh={refresh} />
      </div>
    </div>
  );
}
