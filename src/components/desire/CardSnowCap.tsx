import { useMemo } from "react";

// Snow cap that sits on the top edge of a rounded-rectangle card (corner radius `r`, px).
// Render it as a sibling of the card, inside a `relative` wrapper that has the card's width.
// Two sizes are drawn so drips keep their proportions on phones and desktops.
const f = (n: number) => +n.toFixed(1);

function build(W: number, r: number, drips: { t: number; hw: number; ln: number }[], o = 6) {
  // `o` = how far the snow overhangs each side of the card
  const base = 15;
  const ly = 26;
  const peaks = [-10, -4, -13, -6, -12, -5, -11];

  let d = `M${-o} ${r} A${r + o} ${r + o} 0 0 1 ${r} ${-o}`;
  let cx = r;
  let cy = -o;
  const span = W - 2 * r;
  peaks.forEach((y, i) => {
    const x = r + span * ((i + 1) / (peaks.length + 1));
    const dx = x - cx;
    d += ` C${f(cx + dx / 2)} ${cy} ${f(x - dx / 2)} ${y} ${f(x)} ${y}`;
    cx = x;
    cy = y;
  });
  d += ` C${f(cx + (W - r - cx) / 2)} ${cy} ${f(W - r - 20)} ${-o} ${W - r} ${-o}`;
  // Each side ends in one smooth rounded curve (no corners): the outline comes down the side
  // and sweeps back in along the bottom edge with matching tangents.
  d += ` A${r + o} ${r + o} 0 0 1 ${W + o} ${r} C${W + o} ${ly - 4} ${W - 10} ${ly + 1} ${W - 30} ${ly + 1}`;

  let cur = W - 30;
  let curY = ly + 1;
  for (const { t, hw, ln } of [...drips].sort((a, b) => b.t - a.t)) {
    const x = W * t;
    const tw = hw * 0.55;
    const yt = base + ln;
    d += ` C${f(cur - 30)} ${curY} ${f(x + hw + 30)} ${base} ${f(x + hw)} ${base}`;
    d += ` C${f(x + hw * 0.8)} ${f(base + ln * 0.3)} ${f(x + tw * 1.15)} ${f(base + ln * 0.7)} ${f(x + tw * 0.7)} ${f(yt - 3)}`;
    d += ` Q${f(x)} ${f(yt + 4)} ${f(x - tw * 0.7)} ${f(yt - 3)}`;
    d += ` C${f(x - tw * 1.15)} ${f(base + ln * 0.7)} ${f(x - hw * 0.8)} ${f(base + ln * 0.3)} ${f(x - hw)} ${base}`;
    cur = x - hw;
    curY = base;
  }
  d += ` C${f(cur - 30)} ${base} 44 ${ly + 1} 30 ${ly + 1} C10 ${ly + 1} ${-o} ${ly - 4} ${-o} ${r} Z`;
  return d;
}

type Drip = { t: number; hw: number; ln: number };

const DRIPS_LG: Drip[] = [
  { t: 0.09, hw: 24, ln: 15 },
  { t: 0.25, hw: 18, ln: 10 },
  { t: 0.5, hw: 20, ln: 8 },
  { t: 0.75, hw: 18, ln: 10 },
  { t: 0.9, hw: 24, ln: 15 },
];
const DRIPS_SM: Drip[] = [
  { t: 0.3, hw: 30, ln: 17 },
  { t: 0.7, hw: 30, ln: 17 },
];

const without = (drips: Drip[], range?: [number, number]) =>
  range ? drips.filter((d) => d.t < range[0] || d.t > range[1]) : drips;

function Layer({ w, d, id, className, lift, squash, inset = 0 }: { w: number; d: string; id: string; className: string; lift: number; squash: number; inset?: number }) {
  return (
    <svg
      aria-hidden
      viewBox={`0 -24 ${w} 64`}
      preserveAspectRatio="none"
      className={`pointer-events-none absolute left-0 z-[30] w-full ${className}`}
      style={{ top: -24 * squash - lift, left: inset, width: inset ? `calc(100% - ${inset * 2}px)` : undefined, height: 64 * squash, overflow: "visible", filter: "drop-shadow(0 3px 3px rgba(60,30,40,0.35))" }}
    >
      <defs>
        <clipPath id={`${id}-clip`}>
          <path d={d} />
        </clipPath>
        <filter id={`${id}-blur`} x="-10%" y="-60%" width="120%" height="220%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <path d={d} fill="#a9bbd4" />
      <g clipPath={`url(#${id}-clip)`}>
        <path d={d} fill="#ffffff" transform="translate(0 -7)" filter={`url(#${id}-blur)`} />
        <path d={d} fill="#fff4f4" opacity="0.55" transform="translate(0 -12)" filter={`url(#${id}-blur)`} />
      </g>
    </svg>
  );
}

// `radius` is the card's corner radius in px. `avoid` lists horizontal ranges (0..1 of the card
// width) where drips are skipped, e.g. over a left-aligned eyebrow, per breakpoint.
const CHRISTMAS_ON = false;

export function CardSnowCap({
  radius = 16,
  id = "card-snow",
  avoid,
  lift = 0,
  squash = 1,
  wide = 1,
}: {
  radius?: number;
  id?: string;
  avoid?: { lg?: [number, number]; sm?: [number, number] };
  wide?: number; // widens the drips on desktop (1 = default); for small cards stretched from a 1200-wide drawing
  squash?: number; // <1 flattens the cap vertically (shorter drips and band) for small elements
  lift?: number; // raise the whole cap by this many px (for cards with little top padding)
}) {
  // Christmas theme is off (owner, 2026-12-30). Delete this line to bring it back.
  if (!CHRISTMAS_ON) return null;
  const lg = useMemo(
    () => build(1200, radius, without(DRIPS_LG, avoid?.lg).map((dr) => ({ ...dr, hw: dr.hw * wide }))),
    [radius, wide, avoid?.lg?.[0], avoid?.lg?.[1]],
  );
  const sm = useMemo(() => build(360, radius, without(DRIPS_SM, avoid?.sm), 7), [radius, avoid?.sm?.[0], avoid?.sm?.[1]]);
  return (
    <>
      <Layer w={1200} d={lg} id={`${id}-lg`} className="hidden md:block" lift={lift} squash={squash} />
      <Layer w={360} d={sm} id={`${id}-sm`} className="md:hidden" lift={lift} squash={squash} />
    </>
  );
}
