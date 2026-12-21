// Picture-book illustrations: a painted SVG landscape (sky, sun or moon, land) with the page's
// characters and things standing in it. Scenes are described in src/data/books.ts.

import type { Land, Scene, Sky } from "@/data/books";

const W = 400;
const H = 250;
const HORIZON = 150;

const SKY: Record<Sky, [string, string]> = {
  day: ["#8fd0ff", "#e6f6ff"],
  dawn: ["#ffc59e", "#fff1dc"],
  dusk: ["#ff8f6b", "#ffd59a"],
  night: ["#17224d", "#3b4f94"],
  rain: ["#8f9db3", "#d5dde8"],
  cloud: ["#b9cbe0", "#eef3f8"],
};

// Small deterministic jitter so repeated scenes don't look identical.
const seeded = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);

function Ground({ land, night }: { land: Land; night: boolean }) {
  const dim = (c: string) => (night ? `color-mix(in srgb, ${c} 55%, #101a3a)` : c);
  switch (land) {
    case "sea":
      return (
        <>
          <rect y={HORIZON - 10} width={W} height={H} fill={dim("#3b8fd9")} />
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M0 ${HORIZON + 15 + i * 24} q25 -8 50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0 t50 0`} stroke="#ffffff" strokeOpacity={0.45} strokeWidth={2.5} fill="none" />
          ))}
        </>
      );
    case "beach":
      return (
        <>
          <rect y={HORIZON - 15} width={W} height={60} fill={dim("#3b8fd9")} />
          <path d={`M0 ${HORIZON + 15} q40 -6 80 0 t80 0 t80 0 t80 0 t80 0`} stroke="#fff" strokeOpacity={0.6} strokeWidth={3} fill="none" />
          <path d={`M0 ${HORIZON + 30} Q200 ${HORIZON + 10} 400 ${HORIZON + 30} V250 H0Z`} fill={dim("#f3d9a4")} />
        </>
      );
    case "backwater":
    case "lake":
      return (
        <>
          <path d={`M0 ${HORIZON - 8} Q100 ${HORIZON - 26} 200 ${HORIZON - 10} T400 ${HORIZON - 12} V250 H0Z`} fill={dim("#5cbf74")} />
          <path d={`M-10 ${HORIZON + 22} Q200 ${HORIZON + 2} 410 ${HORIZON + 24} V214 Q200 228 -10 214Z`} fill={dim(land === "lake" ? "#4aa6e0" : "#3f9fb8")} />
          <path d={`M60 ${HORIZON + 40} h60 M220 ${HORIZON + 52} h80`} stroke="#fff" strokeOpacity={0.5} strokeWidth={2.5} strokeLinecap="round" />
          {land === "backwater" && <Palms night={night} />}
        </>
      );
    case "river":
      return (
        <>
          <rect y={HORIZON - 10} width={W} height={H} fill={dim("#6cc46f")} />
          <path d={`M170 ${HORIZON - 10} C150 ${HORIZON + 30} 260 ${HORIZON + 50} 200 250 H330 C380 ${HORIZON + 60} 220 ${HORIZON + 30} 215 ${HORIZON - 10}Z`} fill={dim("#4aa6e0")} />
        </>
      );
    case "desert":
      return (
        <>
          <path d={`M0 ${HORIZON} Q90 ${HORIZON - 40} 180 ${HORIZON} T400 ${HORIZON - 5} V250 H0Z`} fill={dim("#f2c46d")} />
          <path d={`M0 ${HORIZON + 40} Q120 ${HORIZON + 5} 240 ${HORIZON + 40} T400 ${HORIZON + 30} V250 H0Z`} fill={dim("#e9ad4d")} />
        </>
      );
    case "saltflat":
      return (
        <>
          <rect y={HORIZON - 5} width={W} height={H} fill={dim("#f7f7f2")} />
          {[...Array(7)].map((_, i) => (
            <path key={i} d={`M${i * 60 - 20} 250 L${i * 60 + 40} ${HORIZON + 10} L${i * 60 + 90} 250`} stroke="#d7dde6" strokeWidth={1.5} fill="none" />
          ))}
        </>
      );
    case "field":
    case "goldfield": {
      const c = land === "goldfield" ? ["#f1c24b", "#e0a92c"] : ["#7fd06a", "#5db44f"];
      return (
        <>
          <rect y={HORIZON - 10} width={W} height={H} fill={dim(c[0])} />
          {[...Array(7)].map((_, i) => (
            <path key={i} d={`M200 ${HORIZON - 10} L${i * 80 - 80} 250`} stroke={dim(c[1])} strokeWidth={9} />
          ))}
        </>
      );
    }
    case "forest":
    case "mangrove":
      return (
        <>
          {land === "mangrove" ? (
            <rect y={HORIZON} width={W} height={H} fill={dim("#5f8f86")} />
          ) : (
            <rect y={HORIZON - 10} width={W} height={H} fill={dim("#4e9a54")} />
          )}
          {[...Array(9)].map((_, i) => (
            <g key={i}>
              {land === "mangrove" && <path d={`M${i * 48 + 14} ${HORIZON + 8} l-8 18 M${i * 48 + 14} ${HORIZON + 8} l8 18 M${i * 48 + 14} ${HORIZON + 8} v18`} stroke={dim("#6b4a2b")} strokeWidth={2.5} />}
              <circle cx={i * 48 + 14} cy={HORIZON - 12 - (i % 2) * 10} r={28} fill={dim(i % 2 ? "#2f7d3b" : "#3a8f46")} />
            </g>
          ))}
        </>
      );
    case "mountain":
    case "snow":
      return (
        <>
          {[
            [-40, 160, 70],
            [110, 290, 40],
            [240, 450, 60],
          ].map(([a, b, top], i) => (
            <g key={i}>
              <path d={`M${a} ${HORIZON + 10} L${(a + b) / 2} ${top} L${b} ${HORIZON + 10}Z`} fill={dim(i === 1 ? "#8d93a6" : "#a5abbd")} />
              <path d={`M${(a + b) / 2 - 22} ${top + 26} L${(a + b) / 2} ${top} L${(a + b) / 2 + 22} ${top + 26} l-8 -4 l-7 6 l-7 -6Z`} fill="#ffffff" />
            </g>
          ))}
          <rect y={HORIZON + 5} width={W} height={H} fill={dim(land === "snow" ? "#eef4fb" : "#cdb994")} />
        </>
      );
    case "hills":
    case "grass":
      return (
        <>
          <path d={`M0 ${HORIZON - 20} Q100 ${HORIZON - 70} 200 ${HORIZON - 20} T400 ${HORIZON - 30} V250 H0Z`} fill={dim("#6cbf5e")} />
          <path d={`M0 ${HORIZON + 10} Q140 ${HORIZON - 30} 280 ${HORIZON + 10} T400 ${HORIZON} V250 H0Z`} fill={dim(land === "grass" ? "#a9c94d" : "#4fa84a")} />
        </>
      );
    case "city":
      return (
        <>
          {[...Array(10)].map((_, i) => {
            const h = 40 + ((i * 37) % 60);
            return <rect key={i} x={i * 42} y={HORIZON - h} width={36} height={h + 10} rx={3} fill={dim(i % 2 ? "#9aa8c7" : "#b7c2da")} />;
          })}
          {[...Array(10)].map((_, i) => (
            <rect key={`w${i}`} x={i * 42 + 10} y={HORIZON - 25} width={6} height={8} fill={night ? "#ffe27a" : "#ffffff"} opacity={0.8} />
          ))}
          <rect y={HORIZON + 10} width={W} height={H} fill={dim("#d9d2c3")} />
        </>
      );
    case "village":
      return (
        <>
          <rect y={HORIZON - 5} width={W} height={H} fill={dim("#8fcf6d")} />
          {[30, 300].map((x, i) => (
            <g key={i}>
              <rect x={x} y={HORIZON - 30} width={60} height={36} fill={dim("#f2e1c2")} />
              <path d={`M${x - 8} ${HORIZON - 28} L${x + 30} ${HORIZON - 58} L${x + 68} ${HORIZON - 28}Z`} fill={dim("#c0603a")} />
              <rect x={x + 24} y={HORIZON - 14} width={13} height={20} fill={dim("#8a5a3b")} />
            </g>
          ))}
          <rect y={HORIZON + 20} width={W} height={H} fill={dim("#e8c98f")} />
        </>
      );
    case "palace":
      return (
        <>
          <g fill={dim("#f4e3c1")}>
            <rect x={110} y={70} width={180} height={90} />
            <rect x={90} y={95} width={30} height={65} />
            <rect x={280} y={95} width={30} height={65} />
            <path d="M160 70 Q200 15 240 70Z" />
          </g>
          <path d="M160 70 Q200 15 240 70" fill="none" stroke={dim("#e5a100")} strokeWidth={3} />
          {night &&
            [...Array(26)].map((_, i) => <circle key={i} cx={95 + (i % 13) * 17} cy={i < 13 ? 72 : 160} r={2.2} fill="#ffe27a" />)}
          <rect y={HORIZON + 10} width={W} height={H} fill={dim("#c9b48d")} />
        </>
      );
  }
}

function Palms({ night }: { night: boolean }) {
  const leaf = night ? "#1f4a2a" : "#2f8f46";
  return (
    <>
      {[20, 360].map((x) => (
        <g key={x}>
          <path d={`M${x} ${HORIZON + 10} q6 -50 -4 -90`} stroke={night ? "#3a2c20" : "#8a5a3b"} strokeWidth={6} fill="none" />
          {[-60, -25, 15, 50].map((a) => (
            <ellipse key={a} cx={x - 4} cy={HORIZON - 82} rx={28} ry={7} fill={leaf} transform={`rotate(${a} ${x - 4} ${HORIZON - 80})`} />
          ))}
        </g>
      ))}
    </>
  );
}

export default function BookArt({ scene, className = "", label }: { scene: Scene; className?: string; label?: string }) {
  const id = `sky-${scene.sky}`;
  const night = scene.sky === "night";
  const r = seeded(scene.props.join("").length * 7 + scene.land.length);
  const n = scene.props.length;
  // Hero thing in front, the others either side, a little further back.
  const slots = n === 1 ? [[200, 205, 96]] : n === 2 ? [[140, 208, 88], [270, 190, 66]] : [[200, 210, 90], [80, 188, 60], [322, 186, 60]];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={label ?? "Story picture"}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SKY[scene.sky][0]} />
          <stop offset="1" stopColor={SKY[scene.sky][1]} />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${id})`} />
      {night ? (
        <>
          {[...Array(18)].map((_, i) => (
            <circle key={i} cx={r() * W} cy={r() * 90} r={r() * 1.4 + 0.6} fill="#ffffff" opacity={0.85} />
          ))}
          <circle cx={330} cy={45} r={20} fill="#fff6d1" />
          <circle cx={340} cy={40} r={17} fill={SKY.night[0]} />
        </>
      ) : scene.sky === "rain" || scene.sky === "cloud" ? (
        <>
          {[60, 230, 330].map((x, i) => (
            <g key={x} fill="#ffffff" opacity={0.9}>
              <ellipse cx={x} cy={40 + i * 8} rx={40} ry={16} />
              <ellipse cx={x + 26} cy={32 + i * 8} rx={26} ry={14} />
            </g>
          ))}
          {scene.sky === "rain" &&
            [...Array(30)].map((_, i) => {
              const x = r() * W;
              const y = 60 + r() * 150;
              return <path key={i} d={`M${x} ${y} l-5 12`} stroke="#5f86c4" strokeWidth={2} strokeLinecap="round" opacity={0.7} />;
            })}
        </>
      ) : (
        <circle cx={scene.sky === "day" ? 330 : 300} cy={scene.sky === "day" ? 48 : 110} r={26} fill={scene.sky === "day" ? "#ffd84d" : "#ffb347"} />
      )}
      <Ground land={scene.land} night={night} />
      {scene.props.slice(0, 3).map((e, i) => {
        const [x, y, size] = slots[i];
        return (
          <g key={i}>
            <ellipse cx={x} cy={y + 4} rx={size * 0.34} ry={size * 0.08} fill="#000" opacity={0.12} />
            <text x={x} y={y} fontSize={size} textAnchor="middle" style={{ fontFamily: "\"BT Emoji\", 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif" }}>
              {e}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
