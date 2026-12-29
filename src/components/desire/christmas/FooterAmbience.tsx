import type { CSSProperties } from "react";
import { mulberry32 } from "./rng";

// Quiet "Christmas evening" backdrop for the footer: faint pine silhouettes with a few tiny
// warm lights in the upper corners, soft gold bokeh in the lower corners, and scattered gold
// specks along the bottom edge. Everything is low-opacity and sits behind the footer content.

const f = (n: number) => +n.toFixed(1);

// One pine branch: a curved stem with paired needles that shorten toward the tip.
function buildBranch(seed: number, w: number, h: number) {
  const rnd = mulberry32(seed);
  const p0 = { x: -10, y: 18 };
  const c = { x: w * 0.55, y: -h * 0.1 };
  const p1 = { x: w, y: h * 0.78 };
  const pt = (t: number) => ({
    x: (1 - t) ** 2 * p0.x + 2 * t * (1 - t) * c.x + t ** 2 * p1.x,
    y: (1 - t) ** 2 * p0.y + 2 * t * (1 - t) * c.y + t ** 2 * p1.y,
  });
  const tangent = (t: number) => {
    const dx = 2 * (1 - t) * (c.x - p0.x) + 2 * t * (p1.x - c.x);
    const dy = 2 * (1 - t) * (c.y - p0.y) + 2 * t * (p1.y - c.y);
    return Math.atan2(dy, dx);
  };
  let d = `M${f(p0.x)} ${f(p0.y)} Q${f(c.x)} ${f(c.y)} ${f(p1.x)} ${f(p1.y)}`;
  const steps = 46;
  for (let i = 2; i <= steps; i++) {
    const t = i / steps;
    const { x, y } = pt(t);
    const a = tangent(t);
    const len = (46 - t * 30) * (0.8 + rnd() * 0.4);
    for (const side of [-1, 1]) {
      const na = a + side * (0.85 + rnd() * 0.35);
      d += ` M${f(x)} ${f(y)} l${f(Math.cos(na) * len)} ${f(Math.sin(na) * len)}`;
    }
  }
  const lights = [0.3, 0.55, 0.8].map((t, i) => ({ ...pt(t), delay: -i * 1.1 }));
  return { d, lights };
}

const BRANCH_W = 360;
const BRANCH_H = 200;
const BRANCHES = [
  { ...buildBranch(11, BRANCH_W, BRANCH_H), w: BRANCH_W, h: BRANCH_H, top: 0 },
  { ...buildBranch(29, BRANCH_W * 0.62, BRANCH_H * 0.62), w: BRANCH_W * 0.62, h: BRANCH_H * 0.62, top: 26 },
];

function Branches({ mirror }: { mirror?: boolean }) {
  return (
    <div className="fx-footer-branch" style={mirror ? { right: 0, transform: "scaleX(-1)" } : { left: 0 }}>
      {BRANCHES.map((b, i) => (
        <svg
          key={i}
          viewBox={`0 0 ${b.w} ${b.h}`}
          className="absolute left-0"
          style={{ width: b.w, height: b.h, top: b.top, overflow: "visible" }}
        >
          <path d={b.d} fill="none" stroke="#060101" strokeWidth="2.3" strokeLinecap="round" opacity="0.55" />
          {i === 0 &&
            b.lights.map((l, k) => (
              <circle key={k} cx={l.x} cy={l.y} r="2.6" className="fx-glow-dot" style={{ animationDelay: `${l.delay}s` }} />
            ))}
        </svg>
      ))}
    </div>
  );
}

type Orb = { left: number; top: number; size: number; a: number; dur: number; delay: number };

function makeBokeh(side: "l" | "r", seed: number): Orb[] {
  const rnd = mulberry32(seed);
  return Array.from({ length: 8 }, () => ({
    left: side === "l" ? 1 + rnd() * 20 : 79 + rnd() * 20,
    top: 46 + rnd() * 50,
    size: 26 + rnd() * 110,
    a: 0.07 + rnd() * 0.11,
    dur: 5 + rnd() * 6,
    delay: -rnd() * 8,
  }));
}

const BOKEH = [...makeBokeh("l", 3), ...makeBokeh("r", 9)];

const SPECKS = (() => {
  const rnd = mulberry32(17);
  return Array.from({ length: 34 }, () => ({
    left: rnd() * 100,
    bottom: rnd() * 105,
    size: 1.4 + rnd() * 2.4,
    dur: 3 + rnd() * 5,
    delay: -rnd() * 6,
  }));
})();

const CHRISTMAS_ON = false;

export function FooterAmbience() {
  // Christmas theme is off (owner, 2026-12-30). Delete this line to bring it back.
  if (!CHRISTMAS_ON) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-[3] overflow-hidden">
      <Branches />
      <Branches mirror />

      {BOKEH.map((o, i) => (
        <span
          key={`o${i}`}
          className="fx-bokeh"
          style={
            {
              left: `${o.left}%`,
              top: `${o.top}%`,
              width: o.size,
              height: o.size,
              "--a": o.a,
              animationDuration: `${o.dur}s`,
              animationDelay: `${o.delay}s`,
            } as CSSProperties
          }
        />
      ))}

      <div className="fx-footer-floor" />
      {SPECKS.map((s, i) => (
        <span
          key={`s${i}`}
          className="fx-speck"
          style={{
            left: `${s.left}%`,
            bottom: s.bottom,
            width: s.size,
            height: s.size,
            animationDuration: `${s.dur}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
