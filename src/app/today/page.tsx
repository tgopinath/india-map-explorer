"use client";

import { useEffect, useSyncExternalStore } from "react";
import { ArrowRight, BookOpenText, Landmark, Lightbulb, Volume2 } from "lucide-react";
import { IndiaOutlineDefs, StateLocator } from "@/components/StateLocator";
import { Button, Card, LinkButton, Loading, PageHeader } from "@/components/ui";
import { booksForState } from "@/data/books";
import { REGION_COLOURS } from "@/lib/content";
import { useIndiaMap } from "@/lib/geo";
import { factsIn, htmlAttrs, placeNames, regionLine, stateCapitalLine } from "@/lib/i18n";
import { actions, useToday } from "@/lib/progress";
import { speakLocal } from "@/lib/speech";
import { factIndexOfDay, placeOfDay, validDay } from "@/lib/today";
import { useLang, useT } from "@/lib/useLang";

/** `?day=YYYY-MM-DD` from the Android home-screen widget, so a tap opens the place the widget showed. */
const linkedDay = () => validDay(new URLSearchParams(window.location.search).get("day"));
const useLinkedDay = () => useSyncExternalStore(() => () => {}, linkedDay, () => "");

/** Place of the Day: one Indian state or UT a day. Opened from the app's home-screen shortcut and widget. */
export default function TodayPage() {
  const today = useToday();
  const linked = useLinkedDay();
  const day = linked || today;
  const lang = useLang();
  const T = useT();
  const { features } = useIndiaMap();
  const s = day ? placeOfDay(day) : null;
  const local = s ? placeNames(s.id, lang) : null;
  const factIdx = s ? factIndexOfDay(day, s.facts.length) : 0;
  const fact = s ? s.facts[factIdx] : "";
  // The fact in the child's language (English when the pack has none); English underneath.
  const localFact = s && lang !== "en" ? factsIn(s.id, lang)[factIdx] : null;
  const a = htmlAttrs(lang);

  const say = () => {
    if (!s) return;
    const line = stateCapitalLine(s.id);
    speakLocal(`Today's place is ${s.name}. Its capital is ${s.capital.replace(/\s*\(([^)]*)\)/g, " in $1")}. ${fact}`, localFact && line[lang] ? { [lang]: `${line[lang]} ${localFact}` } : line, { force: true });
  };
  useEffect(() => {
    if (!s) return;
    actions.viewState(s.id);
    actions.visit("/today", "Place of the Day");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s?.id]);

  if (!s || !local) return <Loading />;
  const stories = booksForState(s.id);

  return (
    <div>
      <PageHeader back="/" title={T("placeOfDay")} subtitle={T("todayIntro")} />
      {features && <IndiaOutlineDefs features={features} />}
      <div className="grid items-start gap-5 lg:grid-cols-[auto_1fr]">
        <Card className="flex justify-center">
          {features ? <StateLocator id={s.id} features={features} colour={REGION_COLOURS[s.region]} size={260} bold /> : <Loading />}
        </Card>
        <div className="space-y-4">
          <Card className="space-y-2">
            <p className="text-sm font-bold uppercase tracking-wide text-ink-soft">
              <span dir="ltr">{day}</span> · <span lang={a.lang}>{regionLine(s.id, lang)}</span>
            </p>
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <h2 lang="en" className="text-4xl font-extrabold leading-tight [overflow-wrap:break-word]">{s.name}</h2>
                {lang !== "en" && (
                  <p lang={a.lang} className="font-display text-2xl font-bold text-primary [overflow-wrap:break-word]">
                    {local.name}
                  </p>
                )}
              </div>
              <Button onClick={say} aria-label={T("readThisOut")} className="px-4">
                <Volume2 className="size-6" />
              </Button>
            </div>
            <p className="flex flex-wrap items-center gap-x-2 text-lg">
              <Landmark className="size-5 text-primary" />
              <span lang={a.lang} className="font-bold">{T("capital")}:</span> {lang === "en" ? s.capital : <span lang={a.lang}>{local.capital}</span>}
              {lang !== "en" && <span lang="en" dir="ltr" className="text-ink-soft">({s.capital})</span>}
            </p>
          </Card>
          <Card className="flex gap-3 bg-secondary-soft">
            <Lightbulb className="mt-1 size-6 shrink-0 text-[#e5a100]" />
            <div className="min-w-0 space-y-1">
              <p lang={a.lang} className="font-display text-sm font-bold uppercase tracking-wide text-[#8a5b00]">{T("didYouKnow")}</p>
              <p lang={localFact ? a.lang : "en"} className="text-xl leading-snug [overflow-wrap:break-word]">{localFact ?? fact}</p>
              {localFact && <p lang="en" dir="ltr" className="text-base leading-snug text-ink-soft">{fact}</p>}
            </div>
          </Card>
          <div className="flex flex-col gap-2 sm:flex-row">
            <LinkButton href={`/states/${s.id}`}>
              <span lang={lang}>{T("learnMore")}</span> <ArrowRight className="size-5" />
            </LinkButton>
            {stories.map((b) => (
              <LinkButton key={b.id} href={`/books/${b.id}`} tone="secondary">
                <BookOpenText className="size-5" /> <span lang={lang}>{T("readStory")}</span>: {lang === "ta" ? b.title.ta : b.title.en}
              </LinkButton>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
