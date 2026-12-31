"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ArrowRight, Camera, Landmark, Languages, Lightbulb, Map as MapIcon, Puzzle, Users } from "lucide-react";
import MapView from "@/components/MapView";
import { Card, DataStatusBadge, LinkButton, Loading, PageHeader, ShowMore } from "@/components/ui";
import { districtsLabel, getState, REGION_COLOURS, stateName } from "@/lib/content";
import { useDistrictMap } from "@/lib/geo";
import { actions } from "@/lib/progress";
import { factsIn, htmlAttrs, languageNameIn, placeNames, regionLine, stateNameIn, t } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";

export default function StateLearn({ id }: { id: string }) {
  const s = getState(id)!;
  const { features } = useDistrictMap(id);
  useEffect(() => actions.viewState(id), [id]);
  const lang = useLang();
  const a = htmlAttrs(lang);
  // Facts in the child's language with the English underneath (English only when English is chosen).
  const localFacts = lang === "en" ? null : factsIn(id, lang);
  const tint = REGION_COLOURS[s.region];
  const where = lang === "en" ? `${s.type === "ut" ? "Union Territory" : "State"} · ${s.region === "Islands" ? "Islands" : `${s.region} India`}` : regionLine(id, lang);
  const local = lang === "en" ? null : placeNames(id, lang);
  const T = (k: Parameters<typeof t>[1], v?: Record<string, string | number>) => t(lang, k, v);

  return (
    <div className="space-y-6">
      <PageHeader back="/states" backLabel={T("allStates")} title={local?.name ?? s.name} subtitle={where} />
      {/* The title is in the child's language; the English name sits under it. */}
      {local && local.name !== s.name && (
        <p lang="en" className="-mt-4 font-display text-xl font-bold text-primary">
          <bdi>{s.name}</bdi>
        </p>
      )}

      {/* Left: map, then key facts below it. Right: neighbours, places, facts. */}
      <div className="grid items-start gap-5 lg:grid-cols-[1.25fr_1fr]">
        <div className="space-y-4">
          {features ? (
            <MapView
              features={features}
              fillFor={() => tint}
              labelMode="none"
              nameFor={(f) => f.properties.lgdName ?? ""}
              ariaLabel={T("mapOf", { name: local?.name ?? s.name })}
              zoomable
              maxHeight="56vh"
            />
          ) : (
            <Loading />
          )}
          <div className="-mt-2 flex items-center gap-2 text-sm text-ink-soft">
            <DataStatusBadge status={s.dataStatus} issues={s.issues} />
            <span>{T("districtBorders")}</span>
          </div>
          <Card className="grid grid-cols-1 p-0 sm:grid-cols-2">
            <Fact icon={Landmark} tint="text-primary" label={T("capital")} value={local?.capital ?? s.capital} />
            <Fact
              icon={MapIcon}
              tint="text-success"
              label={T("districts")}
              value={lang === "en" ? districtsLabel(s.districtCount) : String(s.districtCount)}
              className="border-t border-line sm:border-t-0 sm:border-s"
            />
            <Fact
              icon={Languages}
              tint="text-[#7b55e0]"
              label={T("officialLanguages")}
              value={s.languages.map((x) => languageNameIn(x, lang)).join(lang === "zh" || lang === "zh-Hant" || lang === "ja" ? "、" : lang === "ar" || lang === "fa" || lang === "ur" || lang === "ps" || lang === "sd" || lang === "ks" ? "، " : ", ")}
              className="border-t border-line sm:col-span-2"
            />
          </Card>
          <div className="grid grid-cols-2 gap-3">
            <LinkButton href={`/districts/${s.id}`}>
              {T("exploreDistricts")} <ArrowRight className="size-5" />
            </LinkButton>
            <LinkButton href={`/puzzle/${s.id}`} tone="white">
              <Puzzle className="size-5" /> {T("puzzle")}
            </LinkButton>
          </div>
        </div>

        <div className="space-y-5">
          <Section icon={Users} tint="text-accent" title={T("neighbours")}>
            {s.neighbours.length ? (
              <div className="flex flex-wrap gap-2">
                {s.neighbours.map((n) => (
                  <Link key={n} href={`/states/${n}`} className="rounded-full bg-bg px-3 py-1.5 font-semibold transition hover:bg-primary-soft">
                    {lang === "en" ? stateName(n) : stateNameIn(n, lang)}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-ink-soft">{T("noNeighbours")}</p>
            )}
          </Section>

          <Section icon={Camera} tint="text-primary" title={T("famousPlaces")}>
            <ShowMore
              as="ul"
              items={s.famousPlaces}
              initial={3}
              noun="places"
              className="space-y-2"
              render={(p) => (
                <li key={p} className="flex items-center gap-3 rounded-2xl bg-bg px-4 py-2.5 font-semibold">
                  <span className="size-2 shrink-0 rounded-full bg-secondary" />
                  {p}
                </li>
              )}
            />
          </Section>

          <Section icon={Lightbulb} tint="text-[#e5a100]" title={t(lang, "didYouKnow")}>
            <ShowMore
              items={s.facts}
              initial={1}
              noun="facts"
              className="space-y-2"
              render={(f, i) => (
                <div key={i} className="rounded-2xl bg-secondary-soft px-4 py-3 [overflow-wrap:break-word]">
                  {localFacts ? (
                    <>
                      <p lang={a.lang} className="text-lg leading-snug">{localFacts[i]}</p>
                      <p lang="en" dir="ltr" className="mt-1 text-sm leading-snug text-ink-soft">{f}</p>
                    </>
                  ) : (
                    <p className="text-lg leading-snug">{f}</p>
                  )}
                </div>
              )}
            />
          </Section>
        </div>
      </div>
    </div>
  );
}

function Fact({ icon: Icon, tint, label, value, className = "" }: { icon: typeof Landmark; tint: string; label: string; value: string; className?: string }) {
  return (
    <div className={`flex items-start gap-3 px-5 py-4 ${className}`}>
      <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-xl bg-bg">
        <Icon className={`size-5 ${tint}`} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-ink-soft">{label}</p>
        <p dir="auto" className="font-display text-lg font-bold leading-snug [overflow-wrap:break-word]">{value}</p>
      </div>
    </div>
  );
}

function Section({ icon: Icon, tint, title, children }: { icon: typeof Landmark; tint: string; title: string; children: React.ReactNode }) {
  return (
    <Card className="space-y-3">
      <h2 className="flex items-center gap-2 text-xl font-bold">
        <Icon className={`size-5 ${tint}`} /> {title}
      </h2>
      {children}
    </Card>
  );
}
