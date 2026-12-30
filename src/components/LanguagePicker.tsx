"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Search, X } from "lucide-react";
import { htmlAttrs, LANG_INFO, t, type Lang } from "@/lib/i18n";
import { groupLangs, searchLangs } from "@/lib/lang-search";

/** A sheet (phones) or dialog (wider screens) to pick the app language, with search. */
export function LanguagePicker({ lang, onPick, onClose }: { lang: Lang; onPick: (l: Lang) => void; onClose: () => void }) {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const groups = useMemo(() => groupLangs(searchLangs(query)), [query]);
  const attrs = htmlAttrs(lang);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    // Don't pop the phone keyboard over the list; focus the search box on bigger screens only.
    if (window.matchMedia("(min-width: 640px)").matches) input.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const section = (key: "indianLanguages" | "worldLanguages", list: Lang[]) =>
    list.length > 0 && (
      <section aria-labelledby={`lp-${key}`}>
        <h3 id={`lp-${key}`} lang={attrs.lang} className="sticky top-0 z-10 bg-white px-1 pb-1 pt-3 text-xs font-bold uppercase tracking-wide text-ink-soft">
          {t(lang, key)}
        </h3>
        <ul className="grid gap-1 sm:grid-cols-2">
          {list.map((l) => {
            const on = l === lang;
            const a = htmlAttrs(l);
            return (
              <li key={l}>
                <button
                  type="button"
                  data-lang={l}
                  aria-pressed={on}
                  aria-label={`${LANG_INFO[l].native} (${LANG_INFO[l].english})`}
                  onClick={() => onPick(l)}
                  className={`flex w-full min-w-0 items-center gap-3 rounded-2xl px-3 py-2.5 text-start transition ${on ? "bg-primary text-white" : "bg-bg hover:bg-primary-soft"}`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-display text-lg font-bold leading-tight">
                      <bdi lang={a.lang} dir={a.dir}>{LANG_INFO[l].native}</bdi>
                    </span>
                    <span lang="en" dir="ltr" className={`block truncate text-xs font-semibold ${on ? "text-white/85" : "text-ink-soft"}`}>
                      {LANG_INFO[l].english}
                      {!LANG_INFO[l].reviewed && " ·  beta"}
                    </span>
                  </span>
                  {on && <Check className="size-5 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    );

  const empty = groups.indian.length + groups.world.length === 0;
  return (
    <div className="fixed inset-0 z-[70] bg-ink/30" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="lp-title"
        lang={attrs.lang}
        dir={attrs.dir}
        onClick={(e) => e.stopPropagation()}
        className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] animate-pop flex-col rounded-t-3xl bg-white p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:inset-auto sm:left-1/2 sm:top-1/2 sm:max-h-[80dvh] sm:w-[min(40rem,calc(100vw-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 id="lp-title" className="min-w-0 text-xl font-bold">
            {t(lang, "chooseLanguage")}
          </h2>
          <button type="button" aria-label={t(lang, "close")} onClick={onClose} className="grid size-10 shrink-0 place-items-center rounded-full bg-bg">
            <X className="size-5" />
          </button>
        </div>
        <label className="flex items-center gap-2 rounded-2xl bg-bg px-3 py-2.5 focus-within:ring-2 focus-within:ring-primary">
          <Search className="size-5 shrink-0 text-ink-soft" />
          <span className="sr-only">{t(lang, "searchLanguages")}</span>
          <input
            ref={input}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(lang, "searchLanguages")}
            className="min-w-0 flex-1 bg-transparent text-base font-semibold outline-none"
            autoComplete="off"
            spellCheck={false}
          />
        </label>
        <div className="-mx-1 mt-1 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1">
          {section("indianLanguages", groups.indian)}
          {section("worldLanguages", groups.world)}
          {empty && <p className="px-1 py-6 text-center font-semibold text-ink-soft">{t(lang, "noLanguage")}</p>}
        </div>
        {!LANG_INFO[lang].reviewed && <p className="mt-2 text-xs font-semibold text-ink-soft">{t(lang, "machineNote")}</p>}
      </div>
    </div>
  );
}
