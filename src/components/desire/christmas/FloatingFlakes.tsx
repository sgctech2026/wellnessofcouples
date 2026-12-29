import { useMemo, type CSSProperties } from "react";

import { mulberry32 } from "./rng";

type Flake = {
  left: number;
  top: number;
  size: number;
  dur: number;
  delay: number;
  dx: number;
  dy: number;
  rot: number;
  opacity: number;
  blur: number;
  color: string;
  dot: boolean;
};

const COLORS = ["#8fb6e3", "#a9c8ec", "#8fb6e3", "#e59ba2"];

function shuffled(n: number, rnd: () => number) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// One flake per slot along each axis (stratified), so they spread out instead of clumping.
function makeFlakes(count: number, seed: number, edges: boolean): Flake[] {
  const rnd = mulberry32(seed);
  const rows = shuffled(count, rnd);
  const cols = shuffled(count, rnd);
  return Array.from({ length: count }, (_, i) => {
    const dot = rnd() < 0.3;
    const big = !dot && rnd() < 0.22;
    const size = dot ? 4 + rnd() * 5 : big ? 26 + rnd() * 18 : 8 + rnd() * 14;
    const dur = 9 + rnd() * 10;
    const col = (cols[i] + 0.1 + rnd() * 0.8) / count; // 0..1
    // With `edges`, keep the middle mostly clear for text: map 0..1 onto the outer 18% on each side.
    const left = edges ? (col < 0.5 ? col * 2 * 18 : 82 + (col - 0.5) * 2 * 18) : col * 100;
    return {
      left,
      top: 4 + ((rows[i] + 0.1 + rnd() * 0.8) / count) * 90,
      size,
      dur,
      delay: -rnd() * dur,
      dx: (rnd() - 0.5) * 70,
      dy: 50 + rnd() * 100,
      rot: (rnd() - 0.5) * 160,
      opacity: big ? 0.35 + rnd() * 0.25 : 0.5 + rnd() * 0.4,
      blur: dot || big ? 0.8 : 0,
      color: COLORS[Math.floor(rnd() * COLORS.length)],
      dot,
    };
  });
}

const ARM = "M0 0 V-42 M0 -27 L-10 -37 M0 -27 L10 -37 M0 -15 L-7 -22 M0 -15 L7 -22";

function Crystal() {
  return (
    <svg viewBox="-50 -50 100 100" width="100%" height="100%" fill="none" stroke="currentColor" strokeWidth="5" strokeLinecap="round">
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <path key={a} d={ARM} transform={`rotate(${a})`} />
      ))}
    </svg>
  );
}

// Soft snowflakes that drift downward, sway and fade in/out. Decorative only.
// `behind` sends the flakes behind the section's content (use with `isolation: isolate` on the section
// when the content itself isn't positioned).
const CHRISTMAS_ON = false;

export function FloatingFlakes({
  seed = 7,
  count = 26,
  edges = false,
  behind = false,
}: {
  seed?: number;
  count?: number;
  edges?: boolean;
  behind?: boolean;
}) {
  // Christmas theme is off (owner, 2026-12-30). Delete this line to bring it back.
  if (!CHRISTMAS_ON) return null;
  const flakes = useMemo(() => makeFlakes(count, seed, edges), [count, seed, edges]);
  return (
    <div aria-hidden className={`fx-flakes pointer-events-none absolute inset-0 overflow-hidden${behind ? " -z-10" : ""}`}>
      {flakes.map((f, i) => (
        <span
          key={i}
          className="fx-flake"
          style={
            {
              left: `${f.left}%`,
              top: `${f.top}%`,
              width: f.size,
              height: f.size,
              color: f.color,
              filter: f.blur ? `blur(${f.blur}px)` : undefined,
              "--o": f.opacity,
              "--dx": `${f.dx}px`,
              "--dy": `${f.dy}px`,
              "--rot": `${f.rot}deg`,
              animationDuration: `${f.dur}s`,
              animationDelay: `${f.delay}s`,
            } as CSSProperties
          }
        >
          {f.dot ? (
            <span className="block h-full w-full rounded-full" style={{ background: "currentColor" }} />
          ) : (
            <span className="fx-flake-spin block h-full w-full" style={{ animationDuration: `${f.dur * 0.7}s`, animationDelay: `${f.delay}s` }}>
              <Crystal />
            </span>
          )}
        </span>
      ))}
    </div>
  );
}
