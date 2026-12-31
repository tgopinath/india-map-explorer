"use client";

// Live quiz hub: join a room with a code (or a QR link /live?join=CODE), host one, or play the
// weekly world quiz. No names, no chat: players pick an "Adjective Animal" name from a list.

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, Presentation, RefreshCw, Users } from "lucide-react";
import LiveGame from "@/components/live/LiveGame";
import { Nick } from "@/components/live/Scoreboard";
import { Button, Card, Loading, PageHeader } from "@/components/ui";
import { useLang } from "@/lib/useLang";
import { lt } from "@/lib/live/liveText";
import { cleanCode, CODE_RE, freeNicks } from "@/lib/live/quiz";
import { getRoom, joinRoom, listPlayers, LiveError, myUid, roomExpired, type JoinProblem } from "@/lib/live/rooms";

const SAVED = "imx-live-room";

export default function LivePage() {
  const lang = useLang();
  const [code, setCode] = useState("");
  const [room, setRoom] = useState<string | null>(null);
  const [step, setStep] = useState<"code" | "name">("code");
  const [names, setNames] = useState<{ a: number; b: number }[]>([]);
  const [taken, setTaken] = useState<{ a: number; b: number }[]>([]);
  const [problem, setProblem] = useState<JoinProblem | null>(null);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);

  async function check(c: string) {
    setProblem(null);
    if (!CODE_RE.test(c)) return setProblem("none");
    setBusy(true);
    try {
      const r = await getRoom(c);
      const uid = await myUid();
      if (!r) return setProblem("none");
      if (roomExpired(r)) return setProblem("expired");
      const t = await listPlayers(c);
      if (t.some((p) => p.uid === uid)) return enter(c); // already in (another tab, or a reload)
      if (r.state !== "lobby") return setProblem("started");
      if (r.n >= r.max) return setProblem("full");
      setTaken(t);
      setNames(freeNicks(t, 6));
      setStep("name");
    } catch {
      setProblem("offline");
    } finally {
      setBusy(false);
    }
  }

  async function take(seat: { a: number; b: number }) {
    setBusy(true);
    setProblem(null);
    try {
      await joinRoom(code, seat);
      enter(code);
    } catch (e) {
      setProblem(e instanceof LiveError ? e.problem : "offline");
      if (e instanceof LiveError && e.problem !== "none") setStep("code");
    } finally {
      setBusy(false);
    }
  }

  function enter(c: string) {
    sessionStorage.setItem(SAVED, c);
    history.replaceState(null, "", "/live");
    setRoom(c);
  }
  function exit() {
    sessionStorage.removeItem(SAVED);
    setRoom(null);
    setStep("code");
    setCode("");
  }

  // Back into the room after a reload, or straight to the names for a QR link.
  useEffect(() => {
    const join = new URLSearchParams(location.search).get("join");
    const saved = sessionStorage.getItem(SAVED);
    /* eslint-disable react-hooks/set-state-in-effect */
    if (saved && CODE_RE.test(saved) && (!join || cleanCode(join) === saved)) setRoom(saved);
    else if (join) {
      setCode(cleanCode(join));
      void check(cleanCode(join));
    }
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!ready) return <Loading />;
  if (room)
    return (
      <div>
        <PageHeader title={lt(lang, "liveQuiz")} back={exit} />
        <LiveGame code={room} onExit={exit} />
      </div>
    );

  const message =
    problem === "none" ? lt(lang, "noRoom") : problem === "full" ? lt(lang, "roomFull") : problem === "started" ? lt(lang, "roomStarted") : problem === "expired" ? lt(lang, "noRoom") : problem === "offline" ? "Can't reach the quiz right now. Check the internet and try again." : null;

  return (
    <div className="space-y-6">
      <PageHeader back="/games" backLabel="All games" title={lt(lang, "liveQuiz")} subtitle="Play the same questions at the same time with your class or family. Fast right answers score more!" />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <Card className="space-y-4" data-testid="join-card">
          <h2 className="flex items-center gap-2 text-2xl font-extrabold">
            <Users className="size-7 text-primary" /> {lt(lang, "joinQuiz")}
          </h2>
          {step === "code" ? (
            <form
              className="flex flex-col gap-3 sm:flex-row"
              onSubmit={(e) => {
                e.preventDefault();
                void check(code);
              }}
            >
              <label className="min-w-0 flex-1">
                <span className="mb-1 block text-sm font-bold text-ink-soft">{lt(lang, "roomCode")}</span>
                <input
                  value={code}
                  onChange={(e) => setCode(cleanCode(e.target.value))}
                  inputMode="text"
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  maxLength={6}
                  placeholder="ABC234"
                  data-testid="code-input"
                  className="w-full rounded-2xl border-2 border-line bg-white px-4 py-3 text-center font-display text-3xl font-extrabold uppercase tracking-[0.3em] outline-none focus:border-primary"
                />
              </label>
              <Button type="submit" className="sm:self-end" disabled={busy || code.length !== 6} data-testid="code-go">
                {lt(lang, "join")} <ArrowRight className="size-5" />
              </Button>
            </form>
          ) : (
            <div className="space-y-3">
              <p className="font-display text-lg font-bold">{lt(lang, "pickName")}</p>
              <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2">
                {names.map((n) => (
                  <button
                    key={`${n.a}:${n.b}`}
                    type="button"
                    disabled={busy}
                    onClick={() => void take(n)}
                    data-testid="nick-option"
                    className="choice-3d flex min-h-14 items-center rounded-2xl border-2 border-line bg-white px-4 py-3 text-start font-display text-xl font-bold hover:border-primary hover:bg-primary-soft"
                  >
                    <Nick a={n.a} b={n.b} />
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button tone="white" onClick={() => setNames(freeNicks(taken, 6))} disabled={busy}>
                  <RefreshCw className="size-5" /> {lt(lang, "otherNames")}
                </Button>
                <Button tone="ghost" onClick={() => setStep("code")}>{lt(lang, "roomCode")}: {code}</Button>
              </div>
            </div>
          )}
          {message && <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-3 font-bold text-[#a8262b]" data-testid="join-problem">{message}</p>}
          <p className="text-sm text-ink-soft">No sign-up, no names, no chat. Your explorer name is picked from a list.</p>
        </Card>

        <div className="grid gap-4">
          <Link href="/live/host" className="flex items-center gap-4 rounded-[var(--radius-card)] bg-white p-5 shadow-[var(--shadow-card)] transition hover:-translate-y-1" data-testid="host-link">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-primary-soft">
              <Presentation className="size-8 text-primary" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-xl font-extrabold">Host a live quiz</span>
              <span className="text-ink-soft">For teachers and families: show the code on a big screen, 2–30 players</span>
            </span>
          </Link>
          <Link href="/live/weekly" className="flex items-center gap-4 banner-gloss rounded-[var(--radius-card)] bg-secondary p-5 shadow-[var(--shadow-card)] transition hover:-translate-y-1">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white">
              <CalendarDays className="size-8 text-[#b47c00]" />
            </span>
            <span className="min-w-0">
              <span className="block font-display text-xl font-extrabold">{lt(lang, "weeklyQuiz")}</span>
              <span className="text-ink/80">10 world questions, the same for everyone this week. One try!</span>
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
