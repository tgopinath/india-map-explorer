"use client";

import { Crown, Medal } from "lucide-react";
import { nickEmoji, nickName, type ScoreRow } from "@/lib/live/quiz";

/** A player's picked name with its animal. */
export function Nick({ a, b, className = "", wrap = false }: { a: number; b: number; className?: string; wrap?: boolean }) {
  return (
    <span className={`inline-flex min-w-0 items-center gap-1.5 ${className}`}>
      <span aria-hidden className="text-[1.3em] leading-none">{nickEmoji(b)}</span>
      <span className={wrap ? "min-w-0 leading-tight" : "truncate"}>{nickName(a, b)}</span>
    </span>
  );
}

/** Ranked list; `me` is highlighted. Shows the points each player just won. */
export function Scoreboard({ rows, me, title, limit = 10 }: { rows: ScoreRow[]; me: string | null; title: string; limit?: number }) {
  const top = rows.slice(0, limit);
  const mine = rows.find((r) => r.uid === me);
  const list = mine && !top.includes(mine) ? [...top, mine] : top;
  return (
    <section aria-label={title} className="rounded-[var(--radius-card)] bg-card p-4 shadow-[var(--shadow-card)] sm:p-5" data-testid="scoreboard">
      <h2 className="mb-3 text-2xl font-extrabold lg:text-3xl">{title}</h2>
      <ol className="space-y-2">
        {list.map((r) => (
          <li
            key={r.uid}
            className={`flex items-center gap-2 rounded-2xl px-3 py-2.5 font-display text-base font-bold min-[400px]:text-lg sm:gap-3 lg:text-2xl ${r.uid === me ? "bg-primary-soft ring-2 ring-primary" : "bg-bg"}`}
          >
            <span className="w-6 shrink-0 text-center text-ink-soft">{r.rank}</span>
            <Nick a={r.a} b={r.b} wrap className="flex-1" />
            <span className="flex shrink-0 flex-col items-end leading-tight">
              <span className="tabular-nums">{r.score.toLocaleString()}</span>
              {r.lastRight !== null && (
                <span className={`text-xs lg:text-base ${r.lastRight ? "text-success" : "text-ink-soft"}`}>{r.lastRight ? `+${r.last}` : "+0"}</span>
              )}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

const PLACES = [
  { h: "h-36 lg:h-52", bg: "bg-[linear-gradient(180deg,#ffd77f,#ffbf45)]", label: "1" },
  { h: "h-24 lg:h-36", bg: "bg-[linear-gradient(180deg,#e6ebf5,#c9d2e3)]", label: "2" },
  { h: "h-16 lg:h-24", bg: "bg-[linear-gradient(180deg,#ffc8a8,#f2a173)]", label: "3" },
];

/** The top three on blocks: 2nd, 1st, 3rd. */
export function Podium({ rows, me }: { rows: ScoreRow[]; me: string | null }) {
  const top = rows.slice(0, 3);
  const order = [1, 0, 2].filter((i) => top[i]);
  return (
    <div className="flex items-end justify-center gap-2 pt-4 sm:gap-4" data-testid="podium">
      {order.map((i) => {
        const r = top[i];
        const p = PLACES[i];
        return (
          <div key={r.uid} className="flex w-[30%] max-w-56 min-w-0 flex-col items-center gap-1 text-center">
            {i === 0 ? <Crown className="size-8 text-[#e5a100] lg:size-12" /> : <Medal className={`size-6 lg:size-9 ${i === 1 ? "text-[#8b97ad]" : "text-[#c2622c]"}`} />}
            <span aria-hidden className="text-4xl lg:text-6xl">{nickEmoji(r.b)}</span>
            <span className={`w-full break-words font-display text-sm font-extrabold leading-tight sm:text-base lg:text-2xl ${r.uid === me ? "text-primary" : ""}`}>{nickName(r.a, r.b)}</span>
            <span className="font-display text-sm font-bold text-ink-soft lg:text-xl">{r.score.toLocaleString()}</span>
            <div className={`mt-1 grid w-full place-items-center rounded-t-2xl font-display text-3xl font-extrabold text-white shadow-[inset_0_2px_0_rgba(255,255,255,0.4)] lg:text-5xl ${p.h} ${p.bg}`}>
              {p.label}
            </div>
          </div>
        );
      })}
    </div>
  );
}
