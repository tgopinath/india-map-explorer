"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpenText, Pause, Play, RotateCcw } from "lucide-react";
import BookArt from "@/components/BookArt";
import { Mascot } from "@/components/Mascot";
import { StateLocator, IndiaOutlineDefs } from "@/components/StateLocator";
import { Button, Card, LinkButton, PageHeader } from "@/components/ui";
import { BOOKS, getBook } from "@/data/books";
import { REGION_COLOURS, getState } from "@/lib/content";
import { useIndiaMap } from "@/lib/geo";
import { stateNameIn } from "@/lib/i18n";
import { actions } from "@/lib/progress";
import { celebrate } from "@/lib/celebrate";
import { hasVoice, readWithWords, speak, stopSpeaking, voicesLoaded } from "@/lib/speech";
import { useLang, useT } from "@/lib/useLang";

type StoryLang = "en" | "ta";

/** Split a page into words, keeping each word's punctuation (so highlighting matches the voice). */
const words = (text: string) => text.split(/\s+/).filter(Boolean);

export default function BookReader({ id }: { id: string }) {
  const book = getBook(id)!;
  const lang = useLang();
  const T = useT();
  const { features } = useIndiaMap();
  const state = getState(book.stateId)!;
  const n = book.pages.length;

  const [page, setPage] = useState(0); // 0..n-1 story pages, n = "The End"
  const [storyLang, setStoryLang] = useState<StoryLang>("en");
  const [reading, setReading] = useState(false);
  const [word, setWord] = useState(-1);
  const [note, setNote] = useState<string | null>(null);
  const stop = useRef<() => void>(() => {});

  // Tamil readers start with the Tamil text.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (lang === "ta") setStoryLang("ta");
  }, [lang]);
  useEffect(() => actions.visit(`/books/${id}`, book.title.en), [id, book.title.en]);

  const text = page < n ? book.pages[page][storyLang] : "";
  const ws = useMemo(() => words(text), [text]);

  // Read the current page while "Read to me" is on; then turn the page and keep going.
  useEffect(() => {
    if (!reading || page >= n) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWord(-1);
    let next = 0;
    stop.current = readWithWords(text, storyLang, {
      onWord: setWord,
      onEnd: () => {
        setWord(-1);
        next = window.setTimeout(() => setPage((x) => x + 1), 900);
      },
    });
    return () => {
      window.clearTimeout(next);
      stop.current();
    };
  }, [reading, page, storyLang, text, n]);

  // Reaching the end: stop reading, award the book, celebrate.
  const langRef = useRef(storyLang);
  useEffect(() => {
    langRef.current = storyLang;
  }, [storyLang]);
  useEffect(() => {
    if (page < n) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setReading(false);
    actions.finishBook(id);
    celebrate("small");
    const ta = langRef.current === "ta" && hasVoice("ta");
    speak(ta ? "முற்றும்!" : "The end!", { force: true, lang: ta ? "ta" : "en" });
  }, [page, n, id]);

  useEffect(() => () => stopSpeaking(), []);

  const go = useCallback(
    (to: number) => {
      stop.current();
      setWord(-1);
      setPage(Math.max(0, Math.min(n, to)));
    },
    [n],
  );

  const toggleRead = () => {
    if (reading) {
      stop.current();
      setReading(false);
      setWord(-1);
      return;
    }
    // A Tamil story on a device without a Tamil voice is read in English instead.
    if (storyLang === "ta" && voicesLoaded() && !hasVoice("ta")) {
      setStoryLang("en");
      setNote("This device has no Tamil voice, so the story is read in English. இந்தச் சாதனத்தில் தமிழ்க் குரல் இல்லை.");
    } else setNote(null);
    if (page >= n) setPage(0);
    setReading(true);
  };

  const sayWord = (w: string) => {
    if (reading) return;
    speak(w.replace(/[^\p{L}\p{M}\p{N}'-]/gu, ""), { force: true, lang: storyLang === "ta" && hasVoice("ta") ? "ta" : "en", rate: 0.65 });
  };

  // Arrow keys turn pages.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(page + 1);
      if (e.key === "ArrowLeft") go(page - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, page]);

  const idx = BOOKS.findIndex((b) => b.id === id);
  const nextBook = BOOKS[(idx + 1) % BOOKS.length];

  return (
    <div data-no-announce>
      <PageHeader back="/books" backLabel={T("allBooks")} title={storyLang === "ta" ? book.title.ta : book.title.en} subtitle={storyLang === "ta" ? book.title.en : book.title.ta} />
      {features && <IndiaOutlineDefs features={features} />}

      <div className="mb-4 flex flex-wrap items-center gap-3">
        {features && <StateLocator id={state.id} features={features} colour={REGION_COLOURS[state.region]} size={56} bold />}
        <Link href={`/states/${state.id}`} className="font-display text-lg font-bold text-primary underline-offset-4 hover:underline" lang={lang}>
          {stateNameIn(state.id, lang)}
          {lang !== "en" && <span className="ms-2 text-base text-ink-soft">{state.name}</span>}
        </Link>
        <div role="group" aria-label={T("storyLang")} className="ms-auto flex rounded-full bg-white p-1 shadow-[var(--shadow-card)]">
          {(["en", "ta"] as const).map((l) => (
            <button
              key={l}
              type="button"
              lang={l}
              aria-pressed={storyLang === l}
              onClick={() => {
                stop.current();
                setWord(-1);
                setNote(null);
                setStoryLang(l);
              }}
              className={`rounded-full px-4 py-1.5 font-display font-bold transition ${storyLang === l ? "bg-primary text-white" : "text-ink-soft"}`}
            >
              {l === "en" ? "English" : "தமிழ்"}
            </button>
          ))}
        </div>
      </div>

      {page < n ? (
        <Card className="mx-auto max-w-3xl space-y-4 p-3 sm:p-5">
          <BookArt key={page} scene={book.pages[page].scene} className="block aspect-[8/5] w-full animate-pop rounded-2xl" label={`Picture for page ${page + 1}`} />
          <p lang={storyLang} className={`px-1 font-display font-bold leading-relaxed text-ink ${storyLang === "ta" ? "text-xl sm:text-2xl" : "text-2xl sm:text-3xl"}`}>
            {ws.map((w, i) => (
              <span key={i}>
                <span
                  role="button"
                  tabIndex={-1}
                  onClick={() => sayWord(w)}
                  className={`cursor-pointer rounded-lg px-0.5 transition-colors ${i === word ? "bg-secondary text-ink shadow-[0_2px_0_#d9a43a]" : i < word ? "text-ink" : reading ? "text-ink/70" : ""}`}
                >
                  {w}
                </span>{" "}
              </span>
            ))}
          </p>
          {note && <p className="rounded-2xl bg-secondary-soft px-4 py-2 text-sm font-semibold">{note}</p>}
          <div className="flex items-center gap-2">
            <Button tone="white" onClick={() => go(page - 1)} disabled={page === 0} aria-label={T("prevPage")} className="px-4">
              <ArrowLeft className="size-6" />
            </Button>
            <Button tone={reading ? "accent" : "success"} onClick={toggleRead} className="flex-1" aria-pressed={reading}>
              {reading ? <Pause className="size-6" /> : <Play className="size-6" />}
              <span lang={lang}>{reading ? T("pause") : T("readToMe")}</span>
            </Button>
            <Button tone="primary" onClick={() => go(page + 1)} aria-label={T("nextPage")} className="px-4">
              <ArrowRight className="size-6" />
            </Button>
          </div>
          <div className="flex items-center justify-center gap-1.5" aria-label={T("pageOf", { i: page + 1, n })}>
            {book.pages.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={T("pageOf", { i: i + 1, n })}
                onClick={() => go(i)}
                className={`h-2.5 rounded-full transition-all ${i === page ? "w-7 bg-primary" : "w-2.5 bg-line hover:bg-primary-soft"}`}
              />
            ))}
          </div>
        </Card>
      ) : (
        <Card className="result-card mx-auto max-w-xl animate-pop space-y-4 text-center">
          <Mascot mood="cheer" size={110} className="mx-auto" />
          <h2 className="text-4xl font-extrabold" lang={storyLang}>
            {storyLang === "ta" ? "முற்றும்" : "The End"}
          </h2>
          <p className="font-display text-lg font-bold text-success">+50 ⭐</p>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <Button onClick={() => go(0)}>
              <RotateCcw className="size-5" /> <span lang={lang}>{T("readAgain")}</span>
            </Button>
            <LinkButton href={`/books/${nextBook.id}`} tone="secondary">
              <BookOpenText className="size-5" /> {storyLang === "ta" ? nextBook.title.ta : nextBook.title.en}
            </LinkButton>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
            <LinkButton href={`/states/${state.id}`} tone="white">
              <span lang={lang}>{T("learnMore")}: {stateNameIn(state.id, lang)}</span>
            </LinkButton>
            <LinkButton href="/books" tone="white">
              <span lang={lang}>{T("allBooks")}</span>
            </LinkButton>
          </div>
        </Card>
      )}
    </div>
  );
}
