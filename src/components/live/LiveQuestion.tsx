"use client";

// One multiple-choice question of a live quiz or the weekly quiz: the glowing map or the photo, the
// prompt in the child's language (English underneath), four big answer buttons and a countdown.
// Fits a 360 px phone and grows to a classroom projector.

import { Check, X } from "lucide-react";
import MapView, { type RegionMark } from "@/components/MapView";
import { Flag, Photo } from "@/components/Media";
import { Loading } from "@/components/ui";
import { STATE_FILLS, useIndiaMap, useWorldMap } from "@/lib/geo";
import type { Lang } from "@/lib/i18n";
import { livePrompt, liveOption } from "@/lib/live/liveText";
import type { McqQuestion } from "@/lib/live/quiz";

const TILE = ["#356ae6", "#ff8b5c", "#36b37e", "#e5a100"];
const SHAPE = ["▲", "◆", "●", "■"];

export function Countdown({ msLeft, secs }: { msLeft: number; secs: number }) {
  const left = Math.max(0, Math.ceil(msLeft / 1000));
  const frac = Math.max(0, Math.min(1, msLeft / (secs * 1000)));
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative grid size-14 shrink-0 place-items-center" role="timer" aria-label={`${left} seconds left`} data-testid="countdown">
      <svg viewBox="0 0 52 52" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="26" cy="26" r={r} fill="white" stroke="#e8ecf4" strokeWidth="6" />
        <circle cx="26" cy="26" r={r} fill="none" stroke={left <= 5 ? "#ff8b5c" : "#356ae6"} strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} />
      </svg>
      <span className="relative font-display text-xl font-extrabold">{left}</span>
    </div>
  );
}

interface Props {
  q: McqQuestion;
  index: number;
  total: number;
  lang: Lang;
  /** The option this player picked (or null). */
  picked: number | null;
  /** The right option once the question has closed (null while it is open). */
  reveal: number | null;
  locked: boolean;
  onPick?: (i: number) => void;
  msLeft: number;
  secs: number;
  /** Shown under the answers (e.g. "Answer locked in!" or the host's controls). */
  footer?: React.ReactNode;
}

export default function LiveQuestion({ q, index, total, lang, picked, reveal, locked, onPick, msLeft, secs, footer }: Props) {
  const isWorld = q.map === "world" || q.map === "globe";
  const india = useIndiaMap();
  const world = useWorldMap(isWorld);
  const features = isWorld ? world.features : india.features;
  const local = livePrompt(q, lang);
  const showEnglish = lang !== "en" && local !== q.prompt;

  const marks: Record<string, RegionMark | undefined> = {};
  if (features && q.highlight) features.forEach((f) => (marks[f.properties.id] = f.properties.id === q.highlight ? "target" : "dim"));

  return (
    // Phones: question, then the map or photo, then the answers, all on one screen.
    // Wide screens and projectors: the big map on the left, question and answers on the right.
    <div className="grid grid-cols-1 gap-3 [grid-template-areas:'head'_'vis'_'opts'] lg:grid-cols-[minmax(0,1fr)_420px] lg:grid-rows-[auto_1fr] lg:gap-x-5 lg:[grid-template-areas:'vis_head'_'vis_opts']">
      <div className="min-w-0 [grid-area:head]">
        <div className="flex items-center gap-3">
          <Countdown msLeft={reveal === null ? msLeft : 0} secs={secs} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-ink-soft" data-testid="q-index">{index + 1} / {total}</p>
            <h2 className="text-lg font-extrabold leading-snug min-[400px]:text-xl sm:text-2xl lg:text-3xl" data-testid="q-prompt">
              <span lang={lang} className="block">{local}</span>
              {showEnglish && <span className="mt-0.5 block text-xs font-semibold text-ink-soft min-[400px]:text-sm sm:text-base">{q.prompt}</span>}
            </h2>
          </div>
        </div>
      </div>
      <div className="min-w-0 [grid-area:opts]">
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
          {q.options.map((o, i) => {
            const right = reveal !== null && i === reveal;
            const wrong = reveal !== null && i === picked && i !== reveal;
            const mine = picked === i;
            const loc = liveOption(o, lang);
            return (
              <button
                key={o}
                type="button"
                disabled={locked || reveal !== null}
                onClick={() => onPick?.(i)}
                data-testid={`option-${i}`}
                aria-pressed={mine}
                style={reveal === null ? { background: TILE[i] } : undefined}
                className={`choice-3d flex min-h-16 min-w-0 items-center gap-2 rounded-2xl border-4 px-2 py-2 text-start font-display text-base font-bold leading-tight transition sm:gap-3 sm:px-3 sm:text-lg lg:min-h-16 lg:text-xl ${
                  reveal !== null
                    ? right
                      ? "is-right border-success bg-success text-white"
                      : wrong
                        ? "is-wrong border-danger bg-danger-soft text-[#a8262b]"
                        : "border-transparent bg-[#eef1f7] text-ink-soft"
                    : mine
                      ? "border-ink text-white ring-4 ring-white/70"
                      : locked
                        ? "border-transparent text-white opacity-45"
                        : "border-transparent text-white hover:brightness-110"
                }`}
              >
                <span aria-hidden className="hidden size-8 shrink-0 place-items-center rounded-xl bg-white/25 text-base min-[400px]:grid">{SHAPE[i]}</span>
                {q.optionFlags?.[i] && <Flag id={q.optionFlags[i]} size={24} />}
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  {loc ? (
                    <>
                      <span lang={lang} className="block">{loc}</span>
                      <span className="block text-xs font-semibold opacity-80 sm:text-sm">{o}</span>
                    </>
                  ) : (
                    o
                  )}
                </span>
                {right && <Check className="size-5 shrink-0" strokeWidth={3} />}
                {wrong && <X className="size-5 shrink-0" strokeWidth={3} />}
              </button>
            );
          })}
        </div>
        {footer && <div className="mt-3">{footer}</div>}
      </div>

      <div className="min-w-0 [grid-area:vis]">
        {q.map === "none" ? (
          q.image ? <Photo id={q.image} alt="Picture for this question" ratio="aspect-[16/9] lg:aspect-[4/3]" credit={reveal !== null} /> : null
        ) : features ? (
          <div className="overflow-hidden rounded-[var(--radius-card)] bg-white p-1.5 shadow-[var(--shadow-card)] lg:p-2">
            <MapView
              key={`${q.id}-${q.map}`}
              features={features}
              fillFor={(f) => STATE_FILLS[f.properties.c]}
              marks={marks}
              labelMode="none"
              selectedId={null}
              nameFor={() => "Map region"}
              projection={isWorld ? "world" : "mercator"}
              tinyArea={isWorld ? 4 : undefined}
              focusId={null}
              ariaLabel="Quiz map with one place glowing"
              maxHeight="clamp(170px, 30vh, 680px)"
            />
          </div>
        ) : (
          <Loading />
        )}
      </div>
    </div>
  );
}
