"use client";

import { useMemo, useState } from "react";
import { Landmark, Mountain, Waves } from "lucide-react";
import MapView, { type MapLayerCtx } from "@/components/MapView";
import { Card, Loading, PageHeader } from "@/components/ui";
import { useIndiaMap } from "@/lib/geo";
import { speakLocal } from "@/lib/speech";
import { PEAKS, RANGES, RIVERS, SITES, yearLabel } from "@/lib/thematic";

type Theme = "rivers" | "mountains" | "history";
const THEMES: { id: Theme; label: string; icon: typeof Waves; intro: string }[] = [
  { id: "rivers", label: "Rivers", icon: Waves, intro: "India's great rivers. Tap a river to hear about it." },
  { id: "mountains", label: "Mountains", icon: Mountain, intro: "Mountain ranges and their highest peaks." },
  { id: "history", label: "History", icon: Landmark, intro: "Places from India's story, from the Indus Valley to the freedom struggle." },
];

export default function ThemeMapsPage() {
  const { features, error } = useIndiaMap();
  const [theme, setTheme] = useState<Theme>("rivers");
  const [picked, setPicked] = useState<string | null>(null);
  const pick = (id: string, say: string) => { setPicked(id); speakLocal(say); };

  const item = useMemo(() => {
    if (!picked) return null;
    const r = RIVERS.find((x) => x.id === picked);
    if (r) return { title: r.name, sub: `Length ${r.length}`, fact: r.fact };
    const p = PEAKS.find((x) => x.id === picked);
    if (p) return { title: p.name, sub: `${p.height.toLocaleString("en-IN")} m · ${p.range}`, fact: p.fact };
    const s = SITES.find((x) => x.id === picked);
    if (s) return { title: s.name, sub: `${s.era} · around ${yearLabel(s.year)}`, fact: s.fact };
    return null;
  }, [picked]);

  const layer = ({ project, k, u }: MapLayerCtx) => {
    const px = (n: number) => (n * u) / k; // screen px → viewBox units at this zoom
    const font = px(12);
    if (theme === "rivers") {
      return RIVERS.map((r) => {
        const pts = r.path.map(([lon, lat]) => project(lon, lat)).filter(Boolean) as [number, number][];
        const on = picked === r.id;
        const mid = pts[Math.floor(pts.length / 2)];
        return (
          <g key={r.id} onClick={() => pick(r.id, `${r.name}. ${r.fact}`)} style={{ cursor: "pointer" }}>
            <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke="transparent" strokeWidth={px(16)} />
            <polyline points={pts.map((p) => p.join(",")).join(" ")} fill="none" stroke={r.colour} strokeWidth={px(on ? 5 : 3)} strokeLinecap="round" strokeLinejoin="round" opacity={picked && !on ? 0.45 : 1} />
            <text x={mid[0]} y={mid[1] - px(6)} fontSize={font} fontWeight={700} textAnchor="middle" fill="#0d3a6e" stroke="#fff" strokeWidth={px(3)} paintOrder="stroke">{r.name}</text>
          </g>
        );
      });
    }
    if (theme === "mountains") {
      return (
        <>
          {RANGES.map((g) => { const p = project(...g.at); return p && <text key={g.id} x={p[0]} y={p[1]} fontSize={px(13)} fontStyle="italic" fontWeight={700} textAnchor="middle" fill="#6b4a1f" stroke="#fff" strokeWidth={px(3)} paintOrder="stroke" pointerEvents="none">{g.name}</text>; })}
          {PEAKS.map((m) => {
            const p = project(...m.at); if (!p) return null;
            const s = px(picked === m.id ? 11 : 8);
            return (
              <g key={m.id} onClick={() => pick(m.id, `${m.name}, ${m.height} metres high. ${m.fact}`)} style={{ cursor: "pointer" }}>
                <circle cx={p[0]} cy={p[1] - s / 2} r={s * 1.4} fill="transparent" />
                <path d={`M${p[0]},${p[1] - s * 1.3} L${p[0] + s},${p[1] + s * 0.5} L${p[0] - s},${p[1] + s * 0.5} Z`} fill={picked === m.id ? "#c2410c" : "#8b5e34"} stroke="#fff" strokeWidth={px(1.5)} />
                <text x={p[0]} y={p[1] + s * 0.5 + font} fontSize={font} fontWeight={700} textAnchor="middle" fill="#3d2a12" stroke="#fff" strokeWidth={px(3)} paintOrder="stroke">{m.name}</text>
              </g>
            );
          })}
        </>
      );
    }
    return SITES.map((s) => {
      const p = project(...s.at); if (!p) return null;
      const on = picked === s.id;
      return (
        <g key={s.id} onClick={() => pick(s.id, `${s.name}. ${s.fact}`)} style={{ cursor: "pointer" }}>
          <circle cx={p[0]} cy={p[1]} r={px(on ? 9 : 7)} fill={on ? "#c2410c" : "#7c3aed"} stroke="#fff" strokeWidth={px(2)} />
          {(on || k > 2.2) && <text x={p[0]} y={p[1] - px(11)} fontSize={font} fontWeight={700} textAnchor="middle" fill="#2e1065" stroke="#fff" strokeWidth={px(3)} paintOrder="stroke">{s.name}</text>}
        </g>
      );
    });
  };

  const list =
    theme === "rivers" ? RIVERS.map((r) => ({ id: r.id, name: r.name, sub: r.length, say: `${r.name}. ${r.fact}`, dot: r.colour }))
      : theme === "mountains" ? PEAKS.map((m) => ({ id: m.id, name: m.name, sub: `${m.height.toLocaleString("en-IN")} m`, say: `${m.name}, ${m.height} metres high. ${m.fact}`, dot: "#8b5e34" }))
      : SITES.map((s) => ({ id: s.id, name: s.name, sub: yearLabel(s.year), say: `${s.name}. ${s.fact}`, dot: "#7c3aed" }));

  return (
    <div>
      <PageHeader back="/explore" title="Maps of India" subtitle={THEMES.find((t) => t.id === theme)!.intro}>
        <div className="flex rounded-2xl bg-white p-1 shadow-[var(--shadow-card)]">
          {THEMES.map((t) => (
            <button key={t.id} type="button" onClick={() => { setTheme(t.id); setPicked(null); }}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 font-display font-semibold ${theme === t.id ? "bg-primary text-white" : "text-ink-soft"}`}>
              <t.icon className="size-5" />{t.label}
            </button>
          ))}
        </div>
      </PageHeader>
      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div>
          {error ? <Card>Couldn&apos;t load the map. Please check your connection and try again.</Card>
            : !features ? <Loading />
            : <MapView features={features} fillFor={() => (theme === "mountains" ? "#e9dfc9" : theme === "history" ? "#ece6f8" : "#dfeefc")} labelMode="none"
                nameFor={(f) => f.properties.id} ariaLabel={`Map of India: ${theme}`} maxHeight="78vh" layer={layer} />}
          {theme === "rivers" && <p className="mt-2 text-sm text-ink-soft">River lines are simplified: each one runs through real towns on the river.</p>}
        </div>
        <div className="space-y-4">
          {item && (
            <Card className="animate-pop space-y-2" key={picked}>
              <h2 className="font-display text-2xl font-bold">{item.title}</h2>
              <div className="text-sm font-bold text-primary">{item.sub}</div>
              <p className="text-lg">{item.fact}</p>
            </Card>
          )}
          <Card className="p-2">
            <ul>
              {list.map((x) => (
                <li key={x.id}>
                  <button type="button" onClick={() => pick(x.id, x.say)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-start ${picked === x.id ? "bg-primary-soft" : "hover:bg-primary-soft"}`}>
                    <span className="size-3 shrink-0 rounded-full" style={{ background: x.dot }} />
                    <span className="flex-1 font-display text-lg font-semibold">{x.name}</span>
                    <span className="text-sm text-ink-soft">{x.sub}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
