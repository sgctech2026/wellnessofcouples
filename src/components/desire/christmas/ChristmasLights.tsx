import { useMemo, type CSSProperties } from "react";

// A string of twinkling Christmas lights that sags across the top of a dark section.
// The wire is an SVG stretched to the width (x in %, y in px); bulbs are positioned in
// plain HTML along the same curve so they never distort when the width changes.
const TOP = 2;
const COLORS = ["#ff3b3b", "#ffc857", "#fff2d6", "#2fd37a", "#ff3b3b", "#ffc857", "#7fb8ff"];

// Top edge of the black area under PainPointsMarquee's curved divider (px from the divider's top).
const curvedAnchor = (t: number) => 40 + 160 * t * (1 - t);
// Half-ellipse edge (80px deep) used by `.brand-values-section::after`: 0 at the sides, 80 in the middle.
// The very ends are held at 34px so the string can run all the way to the screen edge (where the
// curve itself is 0) without starting up in the white corner.
const ellipseAnchor = (t: number) => Math.max(34, 160 * Math.sqrt(Math.max(0, t * (1 - t))));
const flatAnchor = () => 0;

type Curve = "flat" | "pain" | "ellipse";
const ANCHORS: Record<Curve, (t: number) => number> = { flat: flatAnchor, pain: curvedAnchor, ellipse: ellipseAnchor };

type Swag = { t0: number; t1: number; per: number; sag: number };

function buildSwags(swags: Swag[], anchor: (t: number) => number) {
  let wire = "";
  let maxY = 0;
  let i = 0;
  const bulbs: { x: number; y: number; color: string; delay: number; dur: number }[] = [];
  swags.forEach(({ t0, t1, per, sag }, s) => {
    const a0 = TOP + anchor(t0);
    const a1 = TOP + anchor(t1);
    const c = (a0 + a1) / 2 + 2 * sag;
    wire += `${s === 0 ? "M" : "L"}${t0 * 100} ${a0} Q${((t0 + t1) / 2) * 100} ${c} ${t1 * 100} ${a1} `;
    for (let k = 1; k <= per; k++) {
      const u = k / (per + 1);
      i++;
      const y = (1 - u) ** 2 * a0 + 2 * u * (1 - u) * c + u ** 2 * a1;
      maxY = Math.max(maxY, y);
      bulbs.push({
        x: (t0 + (t1 - t0) * u) * 100,
        y,
        color: COLORS[i % COLORS.length],
        delay: -((i * 0.37) % 2.4),
        dur: 1.8 + ((i * 7) % 5) * 0.28,
      });
    }
  });
  return { wire: wire.trim(), bulbs, height: Math.ceil(maxY) + 20 };
}

// Evenly spaced swags, `per` bulbs each.
function build(n: number, per: number, sag: number, anchor: (t: number) => number) {
  return buildSwags(
    Array.from({ length: n }, (_, k) => ({ t0: k / n, t1: (k + 1) / n, per, sag })),
    anchor,
  );
}

// Swags between the given hook positions (0..1). Bulb count follows each swag's width and the sag
// shrinks on short swags, so steep edges stay hugged while the long middle swags droop freely.
function buildFit(stops: number[], totalBulbs: number, sag: number, anchor: (t: number) => number) {
  const swags = stops.slice(1).map((t1, k) => {
    const t0 = stops[k];
    const w = t1 - t0;
    return {
      t0,
      t1,
      per: Math.max(2, Math.round(w * totalBulbs)),
      sag: Math.min(sag, Math.max(10, sag * (w / 0.18))),
    };
  });
  return buildSwags(swags, anchor);
}

type Built = ReturnType<typeof build>;

function Strand({ data, className }: { data: Built; className: string }) {
  return (
    <div className={`absolute inset-x-0 top-0 ${className}`} style={{ height: data.height }}>
      <svg
        viewBox={`0 0 100 ${data.height}`}
        preserveAspectRatio="none"
        className="absolute inset-0 h-full w-full"
        style={{ overflow: "visible" }}
      >
        <path d={data.wire} fill="none" stroke="#4a362e" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      </svg>
      {data.bulbs.map((b, i) => (
        <span
          key={i}
          className="fx-bulb"
          style={
            {
              left: `${b.x}%`,
              top: b.y,
              "--c": b.color,
              animationDelay: `${b.delay}s`,
              animationDuration: `${b.dur}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

// `sag` is how far (px) the string droops between hooks. `curve` makes the hooks follow a curved
// edge so both ends stay attached to it: "pain" = PainPointsMarquee's divider (render inside the
// divider, which must allow overflow), "ellipse" = a half-ellipse white cap drawn by a section's
// ::after. Steeper edges need more (shorter) swags so the wire hugs the edge instead of cutting
// across it; override with `swags` / `per` (bulbs per swag) as `{ lg, sm }`.
const CHRISTMAS_ON = false;

export function ChristmasLights({
  sag = 26,
  curve = "flat",
  curved,
  swags,
  per,
  stops,
  bulbs,
}: {
  sag?: number;
  curve?: Curve;
  curved?: boolean; // legacy alias for curve="pain"
  swags?: { lg: number; sm: number };
  per?: { lg: number; sm: number };
  // Hook positions (0..1) per breakpoint; switches to width-fitted swags. `bulbs` = total bulbs.
  stops?: { lg: number[]; sm: number[] };
  bulbs?: { lg: number; sm: number };
}) {
  // Christmas theme is off (owner, 2026-12-30). Delete this line to bring it back.
  if (!CHRISTMAS_ON) return null;
  const kind: Curve = curved ? "pain" : curve;
  const key = JSON.stringify([sag, kind, swags, per, stops, bulbs]);
  const { desktop, mobile } = useMemo(() => {
    const anchor = ANCHORS[kind];
    if (stops) {
      return {
        desktop: buildFit(stops.lg, bulbs?.lg ?? 40, sag, anchor),
        mobile: buildFit(stops.sm, bulbs?.sm ?? 18, sag, anchor),
      };
    }
    return {
      desktop: build(swags?.lg ?? 6, per?.lg ?? 7, sag, anchor),
      mobile: build(swags?.sm ?? 3, per?.sm ?? 5, sag, anchor),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 top-0 z-[4] overflow-visible"
      style={{ position: "absolute" }}
    >
      <Strand data={desktop} className="hidden md:block" />
      <Strand data={mobile} className="md:hidden" />
    </div>
  );
}
