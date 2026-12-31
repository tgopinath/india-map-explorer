"use client";

// Host a live quiz: pick a topic, how many questions and how long each one lasts, then show the code
// and QR on a big screen. The host can play too (families) or just run it (classrooms).

import { useEffect, useState } from "react";
import { Play } from "lucide-react";
import LiveGame from "@/components/live/LiveGame";
import { Nick } from "@/components/live/Scoreboard";
import { Button, Card, Loading, PageHeader } from "@/components/ui";
import { freeNicks, QUESTION_COUNTS, SECONDS, TOPICS, type TopicId } from "@/lib/live/quiz";
import { cleanupExpired, createRoom } from "@/lib/live/rooms";
import { lt, topicText } from "@/lib/live/liveText";
import { htmlAttrs } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

const SAVED = "imx-live-host";

function Choice<T extends string | number>({ label, value, options, onChange, render, testid }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void; render?: (v: T) => React.ReactNode; testid?: string }) {
  return (
    <fieldset className="space-y-2">
      <legend className="font-display text-lg font-bold">{label}</legend>
      <div role="radiogroup" className="flex flex-wrap gap-2" data-testid={testid}>
        {options.map((o) => (
          <button
            key={String(o)}
            type="button"
            role="radio"
            aria-checked={value === o}
            onClick={() => onChange(o)}
            className={`min-h-12 min-w-16 rounded-2xl border-2 px-4 py-2 font-display text-lg font-bold transition ${value === o ? "border-primary bg-primary-soft text-primary" : "border-line bg-white hover:border-primary/40"}`}
          >
            {render ? render(o) : String(o)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function HostPage() {
  const [room, setRoom] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [topic, setTopic] = useState<TopicId>("states");
  const [count, setCount] = useState<number>(10);
  const [secs, setSecs] = useState<number>(20);
  const [plays, setPlays] = useState(false);
  const [seat, setSeat] = useState<{ a: number; b: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const lang = useLang();

  useEffect(() => {
    const saved = sessionStorage.getItem(SAVED);
    /* eslint-disable react-hooks/set-state-in-effect */
    if (saved) setRoom(saved);
    setSeat(freeNicks([], 1)[0]);
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */
    void cleanupExpired(); // no server code: hosts tidy away old rooms
  }, []);

  const create = async () => {
    setBusy(true);
    setError(null);
    try {
      const code = await createRoom({ topic, count, secs }, plays && seat ? seat : undefined);
      sessionStorage.setItem(SAVED, code);
      setRoom(code);
    } catch {
      setError(lt(lang, "cantReach"));
    } finally {
      setBusy(false);
    }
  };
  const exit = () => {
    sessionStorage.removeItem(SAVED);
    setRoom(null);
  };

  if (!ready) return <Loading />;
  if (room)
    return (
      <div>
        <PageHeader title={lt(lang, "liveQuiz")} back={exit} backLabel={lt(lang, "leaveRoom")} />
        <LiveGame code={room} onExit={exit} />
      </div>
    );

  return (
    <div className="space-y-5" lang={htmlAttrs(lang).lang}>
      <PageHeader back="/live" title={lt(lang, "hostQuiz")} subtitle={lt(lang, "hostIntro")} />
      <Card className="space-y-5">
        <fieldset className="space-y-2">
          <legend className="font-display text-lg font-bold">{lt(lang, "topic")}</legend>
          <div role="radiogroup" className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 lg:grid-cols-3" data-testid="topics">
            {TOPICS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={topic === t.id}
                onClick={() => setTopic(t.id)}
                className={`flex items-center gap-3 rounded-2xl border-2 p-3 text-start transition ${topic === t.id ? "border-primary bg-primary-soft" : "border-line bg-white hover:border-primary/40"}`}
              >
                <span aria-hidden className="text-3xl">{t.emoji}</span>
                <span className="min-w-0">
                  <span className="block font-display text-lg font-extrabold leading-tight">{topicText(t.id, lang).title}</span>
                  <span className="text-sm text-ink-soft">{topicText(t.id, lang).blurb}</span>
                </span>
              </button>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-5 sm:grid-cols-2">
          <Choice label={lt(lang, "questions")} value={count} options={QUESTION_COUNTS} onChange={setCount} testid="counts" />
          <Choice label={lt(lang, "secondsPerQ")} value={secs} options={SECONDS} onChange={setSecs} testid="seconds" />
        </div>
        <label className="flex items-center gap-3 rounded-2xl bg-bg p-3">
          <input type="checkbox" checked={plays} onChange={(e) => setPlays(e.target.checked)} className="size-6 accent-[#356ae6]" data-testid="host-plays" />
          <span className="min-w-0 font-display text-lg font-bold">
            {lt(lang, "playingToo")}
            {plays && seat ? <>: <Nick a={seat.a} b={seat.b} /></> : null}
          </span>
        </label>
        {error && <p role="alert" className="rounded-2xl bg-danger-soft px-4 py-3 font-bold text-[#a8262b]">{error}</p>}
        <Button className="w-full" onClick={() => void create()} disabled={busy} data-testid="create-room">
          <Play className="size-5" /> {lt(lang, "makeRoom")}
        </Button>
        <p className="text-sm text-ink-soft">
          {lt(lang, "roomsClose")}
        </p>
      </Card>
    </div>
  );
}
