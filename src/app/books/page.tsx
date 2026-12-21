"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import BookArt from "@/components/BookArt";
import { PageHeader } from "@/components/ui";
import { BOOKS, THEME_LABEL, type BookTheme } from "@/data/books";
import { stateNameIn } from "@/lib/i18n";
import { actions, useProgress } from "@/lib/progress";
import { useLang, useT } from "@/lib/useLang";

const THEMES = Object.keys(THEME_LABEL) as BookTheme[];

export default function BooksPage() {
  const p = useProgress();
  const lang = useLang();
  const T = useT();
  const [theme, setTheme] = useState<BookTheme | null>(null);
  useEffect(() => actions.visit("/books", "Story Books"), []);
  const shown = theme ? BOOKS.filter((b) => b.theme === theme) : BOOKS;

  return (
    <div>
      <PageHeader back="/" title={T("books")} subtitle={T("booksIntro")} />
      <p className="-mt-4 mb-4 text-sm font-semibold text-ink-soft" lang={lang}>
        {T("storiesEnTa")} {p.booksRead.length > 0 && `· ${p.booksRead.length} / ${BOOKS.length} ✓`}
      </p>

      <div role="group" aria-label="Story topics" className="mb-5 flex flex-wrap gap-2">
        <button
          type="button"
          aria-pressed={theme === null}
          onClick={() => setTheme(null)}
          className={`rounded-2xl px-4 py-2.5 font-display text-lg font-bold transition ${theme === null ? "bg-primary text-white shadow-[0_4px_0_#2450bd]" : "bg-white text-ink-soft shadow-[var(--shadow-card)] hover:bg-primary-soft"}`}
        >
          📚 {T("allBooks")}
        </button>
        {THEMES.map((th) => (
          <button
            key={th}
            type="button"
            aria-pressed={theme === th}
            onClick={() => setTheme(th)}
            className={`rounded-2xl px-4 py-2.5 font-display text-lg font-bold transition ${theme === th ? "bg-primary text-white shadow-[0_4px_0_#2450bd]" : "bg-white text-ink-soft shadow-[var(--shadow-card)] hover:bg-primary-soft"}`}
          >
            {THEME_LABEL[th].emoji} {lang === "ta" ? THEME_LABEL[th].ta : THEME_LABEL[th].en}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((b) => {
          const done = p.booksRead.includes(b.id);
          return (
            <Link
              key={b.id}
              href={`/books/${b.id}`}
              aria-label={`${b.title.en}. ${stateNameIn(b.stateId, "en")}.`}
              className="group overflow-hidden rounded-[var(--radius-card)] bg-white shadow-[var(--shadow-card)] transition hover:-translate-y-1"
            >
              <div className="relative">
                <BookArt scene={b.cover} className="block aspect-[8/5] w-full" label={b.title.en} />
                <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-sm font-bold" lang={lang}>
                  {stateNameIn(b.stateId, lang)}
                </span>
                {done && (
                  <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-success text-white" aria-label="Read">
                    <Check className="size-5" strokeWidth={3} />
                  </span>
                )}
              </div>
              <div className="border-t-4 p-4" style={{ borderColor: b.colour }}>
                <h2 className="font-display text-xl font-extrabold leading-tight">{b.title.en}</h2>
                <p lang="ta" className="font-display text-lg font-bold text-primary">{b.title.ta}</p>
                <p className="mt-1 text-sm font-semibold text-ink-soft" lang={lang}>
                  {THEME_LABEL[b.theme].emoji} {T("pagesCount", { n: b.pages.length })}
                </p>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
