"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Check, Clock, RotateCcw, Target, Trophy, Volume2, X } from "lucide-react";
import MapView, { type RegionMark } from "./MapView";
import GlobeView from "./GlobeView";
import { Flag, Photo } from "./Media";
import { Mascot, MascotSays, type Mood } from "./Mascot";
import { Button, Card, LinkButton, Loading, ProgressBar, Stars } from "./ui";
import { getDistricts, getState, STATES } from "@/lib/content";
import { DISTRICT_FILLS, STATE_FILLS, useDistrictMap, useIndiaMap, useWorldMap, type RegionFeature } from "@/lib/geo";
import { getCountry } from "@/lib/world";
import { countryDetails } from "@/lib/explorer";

const answerCentre = (id: string): [number, number] | null => {
  const c = getCountry(id);
  const ll = c ? countryDetails(c).latlng : null;
  return ll ? [ll[1], ll[0]] : null;
};
import type { Question } from "@/lib/questions";
import { actions, starsFor } from "@/lib/progress";
import { celebrate, playSound } from "@/lib/celebrate";
import { hasVoice, speak, speakLocal } from "@/lib/speech";
import { localOption, type Lang } from "@/lib/i18n";
import { useLang, useT, useCountryName } from "@/lib/useLang";

export interface RunResult {
  total: number;
  correct: number;
  wrong: number;
  score: number;
  timeSec: number;
  stars: number;
}

interface Props {
  /** Builds a fresh set of questions (called again on "Play again"). */
  make: () => Question[];
  /** State whose district map district questions use. */
  stateId?: string;
  onFinish: (r: RunResult) => void;
  backHref: string;
  backLabel: string;
}

export default function QuizRunner({ make, stateId, onFinish, backHref, backLabel }: Props) {
  const countryName = useCountryName();
  // Questions are random, so build them after mount to keep server and client HTML identical.
  const [qs, setQs] = useState<Question[]>([]);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [score, setScore] = useState(0);
  const [startAt, setStartAt] = useState(0);
  const [qStart, setQStart] = useState(0);
  const [now, setNow] = useState(0);
  const [result, setResult] = useState<RunResult | null>(null);
  const [say, setSay] = useState<{ mood: Mood; text: string } | null>(null);
  const [wrongTap, setWrongTap] = useState<string | null>(null);
  const lang = useLang();
  const T = useT();

  const india = useIndiaMap();
  const world = useWorldMap(qs.some((x) => x.map === "world" || x.map === "globe"));
  const dist = useDistrictMap(stateId ?? null);
  const q = qs[i];
  const features = q?.map === "district" ? dist.features : q?.map === "world" || q?.map === "globe" ? world.features : india.features;

  const names = useMemo(() => {
    const m = new Map<string, string>();
    if (stateId) getDistricts(stateId).forEach((d) => m.set(d.id, d.name));
    return m;
  }, [stateId]);
  // English option label -> Tamil name (states and curated districts).
  const taByName = useMemo(() => {
    const m = new Map<string, string>();
    STATES.forEach((s) => s.ta && m.set(s.name, s.ta.name));
    if (stateId) getDistricts(stateId).forEach((d) => d.ta && m.set(d.name, d.ta.name));
    return m;
  }, [stateId]);
  /** An answer option (or region name) in the chosen language, when there is a translation. */
  const localOf = (o: string, l: Lang = lang) => (l === "en" ? null : localOption(o, l) ?? (l === "ta" ? taByName.get(o) ?? null : null));
  const localPrompt = (x: Question) => (lang !== "en" && x.say ? x.say[lang] : null);
  /** Read a question and its choices, in the chosen language when the device has that voice. */
  const sayQuestion = (x: Question, force = false) => {
    const lp = localPrompt(x);
    if (lp && hasVoice(lang)) {
      const opts = x.kind === "mcq" ? x.options.map((o) => localOf(o) ?? o).join(". ") : "";
      speak(opts ? `${lp} ${opts}.` : lp, { lang, force });
    } else speak(x.kind === "mcq" ? `${x.prompt} ${x.options.join(". ")}.` : x.prompt, { force });
  };
  const regionName = (id: string) => (q?.map === "district" ? names.get(id) ?? "" : q?.map === "world" || q?.map === "globe" ? countryName(id) : getState(id)?.name ?? "");
  const nameOf = (f: RegionFeature) => regionName(f.properties.id);

  useEffect(() => {
    if (result) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [result]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQs(make());
    setStartAt(Date.now());
    setQStart(Date.now());
    setNow(Date.now());
    // build once per mount; "Play again" rebuilds via restart()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const restart = () => {
    setQs(make());
    setI(0);
    setPicked(null);
    setTries(0);
    setCorrect(0);
    setScore(0);
    setStartAt(Date.now());
    setQStart(Date.now());
    setResult(null);
    setSay(null);
  };

  // Read each new question (and its choices) aloud.
  useEffect(() => {
    const cur = qs[i];
    if (!cur) return;
    sayQuestion(cur);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qs, i]);

  const answered = picked !== null;
  const answer = (value: string) => {
    if (answered || !q) return;
    const ok = value === q.answer;
    if (q.kind === "tap" && !ok && tries === 0) {
      // Taps get one friendly retry before the answer is shown.
      setTries(1);
      setWrongTap(value);
      window.setTimeout(() => setWrongTap(null), 700);
      playSound("wrong");
      setSay({ mood: "oops", text: `That's ${regionName(value)}. Have another go!` });
      return;
    }
    setPicked(value);
    actions.answer(q.key, ok);
    if (ok) {
      const secs = (Date.now() - qStart) / 1000;
      const gained = (tries ? 50 : 100) + Math.max(0, Math.round(50 - secs * 5));
      setScore((s) => s + gained);
      setCorrect((c) => c + 1);
      playSound("correct");
      setSay({ mood: "cheer", text: `Correct! +${gained}. ${q.explain}` });
    } else {
      playSound("wrong");
      setSay({ mood: "think", text: `Not this time. ${q.explain}` });
    }
  };

  const next = () => {
    if (i + 1 >= qs.length) {
      const r: RunResult = {
        total: qs.length,
        correct,
        wrong: qs.length - correct,
        score,
        timeSec: Math.round((Date.now() - startAt) / 1000),
        stars: starsFor(correct / qs.length),
      };
      setResult(r);
      onFinish(r);
      if (r.stars >= 2) celebrate("big");
      playSound("win");
      return;
    }
    setI(i + 1);
    setPicked(null);
    setTries(0);
    setSay(null);
    setQStart(Date.now());
  };

  if (result) return <Results r={result} onRetry={restart} backHref={backHref} backLabel={backLabel} />;
  if (!q) return <Loading label="Getting questions ready…" />;

  const marks: Record<string, RegionMark | undefined> = {};
  const target = q.kind === "mcq" ? q.highlight : null;
  if (features) {
    if (target) features.forEach((f) => (marks[f.properties.id] = f.properties.id === target ? "target" : "dim"));
    if (q.kind === "tap" && answered) marks[q.answer] = picked === q.answer ? "correct" : "hint";
    if (q.kind === "tap" && answered && picked !== q.answer && picked) marks[picked] = "wrong";
    if (wrongTap) marks[wrongTap] = "wrong";
  }
  const fills = q.map === "district" ? DISTRICT_FILLS : STATE_FILLS;
  const elapsed = Math.round((now - startAt) / 1000);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <span className="rounded-full bg-white px-4 py-2 font-display font-bold shadow-[var(--shadow-card)]">
          {T("questionOf", { i: i + 1, n: qs.length })}
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 font-display font-bold shadow-[var(--shadow-card)]">
          <Trophy className="size-4 text-[#e5a100]" /> {score}
        </span>
        <span className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 font-display font-bold shadow-[var(--shadow-card)]">
          <Clock className="size-4 text-accent" /> {Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, "0")}
        </span>
      </div>
      <ProgressBar value={i / qs.length} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="order-2 min-w-0 lg:order-1">
          {q.map === "none" ? (
            q.kind === "mcq" && q.image ? (
              <Photo id={q.image} alt="Picture for this question" ratio="aspect-[4/3]" credit={answered} />
            ) : null
          ) : features && q.map === "globe" ? (
            <GlobeView
              key={q.id}
              features={features}
              fillFor={(f) => fills[f.properties.c]}
              nameFor={(id) => (answered || wrongTap === id ? countryName(id) : "")}
              marks={marks}
              selectedId={answered ? q.answer : null}
              onSelect={q.kind === "tap" && !answered ? answer : undefined}
              focus={answered && q.kind === "tap" && answerCentre(q.answer) ? { coords: answerCentre(q.answer)!, zoom: 2 } : null}
              height="min(64vh, 560px)"
              ariaLabel="Quiz globe. Spin it to find the country."
            />
          ) : features ? (
            <MapView
              key={q.map}
              features={features}
              fillFor={(f) => fills[f.properties.c]}
              marks={marks}
              labelMode={answered ? "selected" : "none"}
              selectedId={answered ? (q.kind === "tap" ? q.answer : target) : null}
              labelFor={nameOf}
              nameFor={(f) => (q.kind === "tap" ? nameOf(f) : "Map region")}
              onSelect={q.kind === "tap" && !answered ? answer : undefined}
              projection={q.map === "world" ? "world" : "mercator"}
              tinyArea={q.map === "world" ? 4 : undefined}
              focusId={null}
              ariaLabel="Quiz map"
              maxHeight="64vh"
            />
          ) : (
            <Loading />
          )}
        </div>

        <div className="order-1 min-w-0 space-y-3 lg:order-2">
          <Card className="space-y-4">
            <div className="flex items-start gap-2">
              <h2 className="flex flex-1 items-start gap-2 text-2xl font-extrabold leading-snug">
                {q.kind === "tap" && <Target className="mt-1 size-6 shrink-0 text-accent" />}
                {localPrompt(q) ? (
                  <span>
                    <span lang={lang} className="block">{localPrompt(q)}</span>
                    <span className="mt-1 block text-base font-semibold text-ink-soft">{q.prompt}</span>
                  </span>
                ) : (
                  q.prompt
                )}
              </h2>
              <button
                type="button"
                aria-label={T("readQuestion")}
                data-no-announce
                title={T("readQuestion")}
                onClick={() => sayQuestion(q, true)}
                className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-white shadow-[0_3px_0_#2450bd]"
              >
                <Volume2 className="size-5" />
              </button>
            </div>
            {q.kind === "mcq" && (
              <div className="grid gap-2">
                {q.options.map((o) => {
                  const isAns = o === q.answer;
                  const state = !answered ? "idle" : isAns ? "right" : o === picked ? "wrong" : "idle";
                  return (
                    <div key={o} className="flex items-center gap-1.5">
                    <button
                      type="button"
                      aria-label={`Say ${o}`}
                      data-no-announce
                      onClick={() => speakLocal(o, { [lang]: localOf(o) }, { force: true })}
                      className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-soft text-primary"
                    >
                      <Volume2 className="size-5" />
                    </button>
                    <button
                      type="button"
                      disabled={answered}
                      onClick={() => answer(o)}
                      className={`choice-3d flex min-h-12 min-w-0 flex-1 items-center justify-between rounded-2xl border-2 px-4 py-3 text-start font-display text-lg font-bold ${
                        state === "right"
                          ? "is-right border-success bg-success text-white"
                          : state === "wrong"
                            ? "is-wrong animate-shake border-danger bg-danger-soft text-[#a8262b]"
                            : "border-line bg-white hover:border-primary hover:bg-primary-soft disabled:opacity-60"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        {q.optionFlags?.[q.options.indexOf(o)] && <Flag id={q.optionFlags[q.options.indexOf(o)]} size={30} />}
                        {localOf(o) ? (
                          <span>
                            <span lang={lang} className="block">{localOf(o)}</span>
                            <span className="block text-sm font-semibold opacity-75">{o}</span>
                          </span>
                        ) : (
                          o
                        )}
                      </span>
                      {state === "right" && <Check className="size-5" />}
                      {state === "wrong" && <X className="size-5" />}
                    </button>
                    </div>
                  );
                })}
              </div>
            )}
            {q.kind === "tap" && !answered && <p className="text-ink-soft">{T("tapMap")}</p>}
          </Card>
          {answered && (
            <div
              role="status"
              className={`animate-pop rounded-[var(--radius-card)] p-5 text-white shadow-[var(--shadow-card)] ${picked === q.answer ? "bg-success" : "bg-accent"}`}
            >
              <p className="flex items-center gap-2 font-display text-lg font-bold text-white/90">
                {picked === q.answer ? <Check className="size-6" strokeWidth={3} /> : <X className="size-6" strokeWidth={3} />}
                {picked === q.answer ? T("correct") : T("answerIs")}
              </p>
              <p className="mt-1 font-display text-4xl font-extrabold leading-tight">{q.kind === "tap" ? regionName(q.answer) : q.answer}</p>
              {localOf(q.kind === "tap" ? regionName(q.answer) : q.answer) && (
                <p lang={lang} className="font-display text-2xl font-bold text-white/90">{localOf(q.kind === "tap" ? regionName(q.answer) : q.answer)}</p>
              )}
            </div>
          )}
          {say && <MascotSays say mood={say.mood} size={60}>{say.text}</MascotSays>}
          {answered && (
            <Button className="w-full animate-pop" onClick={next}>
              {i + 1 >= qs.length ? T("seeResults") : T("nextQuestion")} <ArrowRight className="size-5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export function Results({ r, onRetry, backHref, backLabel }: { r: RunResult; onRetry: () => void; backHref: string; backLabel: string }) {
  const T = useT();
  const msg = r.stars === 3 ? "Amazing! You're a geography star!" : r.stars === 2 ? "Great job! Keep exploring!" : "Good try! Practice makes perfect.";
  return (
    <Card className="result-card relative mx-auto max-w-xl animate-pop space-y-5 overflow-hidden text-center">
      {r.stars > 0 && <div className="rays pointer-events-none absolute left-1/2 top-[-60px] -ml-[150px] size-[300px] rounded-full" aria-hidden />}
      <Mascot mood={r.stars >= 2 ? "cheer" : "happy"} size={120} className="relative mx-auto" />
      <div>
        <h2 className="text-3xl font-extrabold">{msg}</h2>
        <div className="stars-pop mt-2 flex justify-center">
          <Stars count={r.stars} size="size-11" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2 text-start sm:grid-cols-3">
        {[
          ["Questions", r.total],
          ["Correct", r.correct],
          ["Wrong", r.wrong],
          ["Score", r.score.toLocaleString()],
          ["Time", `${Math.floor(r.timeSec / 60)}m ${r.timeSec % 60}s`],
          ["Stars", `${r.stars} / 3`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-2xl bg-bg p-3">
            <p className="text-xs font-bold uppercase tracking-wide text-ink-soft">{k}</p>
            <p className="font-display text-2xl font-bold">{v}</p>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Button onClick={onRetry}>
          <RotateCcw className="size-5" /> {T("playAgain")}
        </Button>
        <LinkButton href={backHref} tone="white">
          {backLabel}
        </LinkButton>
      </div>
    </Card>
  );
}
