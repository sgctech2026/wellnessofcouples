// Snow cap that drapes over the top of a pill-shaped (fully rounded) element.
// Absolutely fills a `relative` parent; the geometry follows the pill's curved
// ends with a small overhang, so it scales with the parent (e.g. on hover).
// `w` / `h` are the viewBox size and should roughly match the pill's aspect ratio.
const f = (n: number) => +n.toFixed(1);

function buildPath(W: number, H: number, ds: number, count: number, wide: number, thick: number) {
  const k = H / 301;
  const v = H / 200; // drip-length scale (tuned at h=200)
  const R = H / 2;
  const R2 = R + 22 * k;
  const base = 70 * k + thick;
  const ly = 92 * k + thick;
  const sy = 92 * k + thick + 8; // where the rounded side ends: low, so each end is a soft bulb
  const top = R - R2;
  const xs = R - Math.sqrt(R2 * R2 - (R - sy) ** 2);
  const xe = W - xs;
  const span = W - 2 * R;
  const hwScale = Math.min(1, W / 650);

  let d = `M${f(xs)} ${f(sy)} A${f(R2)} ${f(R2)} 0 0 1 ${R} ${f(top)}`;
  const heights = [-36, -28, -48, -30, -40, -46];
  let cx = R;
  let cy = top;
  heights.forEach((h, i) => {
    const x = R + span * ((i + 1) / (heights.length + 1));
    const y = h * k;
    const dx = x - cx;
    d += ` C${f(cx + dx / 2)} ${f(cy)} ${f(x - dx / 2)} ${f(y)} ${f(x)} ${f(y)}`;
    cx = x;
    cy = y;
  });
  d += ` C${f(cx + (W - R - cx) / 2)} ${f(cy)} ${f(W - R - 30)} ${f(top)} ${f(W - R)} ${f(top)}`;
  d += ` A${f(R2)} ${f(R2)} 0 0 1 ${f(xe)} ${f(sy)} C${f(xe + 2)} ${f(sy + 12)} ${f(xe - 16)} ${f(sy + 14)} ${f(xe - 40)} ${f(ly + 3)}`;

  // Listed right-to-left (the path is traced that way).
  const DRIP_SETS: Record<number, { t: number; hw: number; ln: number }[]> = {
    2: [
      { t: 0.74, hw: 80, ln: 40 },
      { t: 0.26, hw: 80, ln: 40 },
    ],
    3: [
      { t: 0.8, hw: 36, ln: 30 },
      { t: 0.47, hw: 30, ln: 20 },
      { t: 0.16, hw: 38, ln: 34 },
    ],
    4: [
      { t: 0.86, hw: 24, ln: 40 },
      { t: 0.62, hw: 20, ln: 28 },
      { t: 0.38, hw: 25, ln: 44 },
      { t: 0.14, hw: 20, ln: 30 },
    ],
    5: [
      { t: 0.9, hw: 30, ln: 24 },
      { t: 0.7, hw: 26, ln: 16 },
      { t: 0.5, hw: 32, ln: 28 },
      { t: 0.3, hw: 26, ln: 17 },
      { t: 0.1, hw: 30, ln: 26 },
    ],
  };
  const drips = (DRIP_SETS[count] ?? DRIP_SETS[3]).map((dr) => ({
    x: R + span * dr.t,
    hw: dr.hw * hwScale * ds * wide,
    ln: dr.ln * v * ds,
  }));
  let cur = xe - 40;
  let curY = ly + 3;
  for (const { x, hw, ln } of drips) {
    const tw = hw * 0.55;
    const yt = base + ln;
    d += ` C${f(cur - 60)} ${f(curY)} ${f(x + hw + 60)} ${f(base)} ${f(x + hw)} ${f(base)}`;
    d += ` C${f(x + hw * 0.8)} ${f(base + ln * 0.3)} ${f(x + tw * 1.15)} ${f(base + ln * 0.7)} ${f(x + tw * 0.7)} ${f(yt - 5 * v)}`;
    d += ` Q${f(x)} ${f(yt + 8 * v)} ${f(x - tw * 0.7)} ${f(yt - 5 * v)}`;
    d += ` C${f(x - tw * 1.15)} ${f(base + ln * 0.7)} ${f(x - hw * 0.8)} ${f(base + ln * 0.3)} ${f(x - hw)} ${f(base)}`;
    cur = x - hw;
    curY = base;
  }
  d += ` C${f(cur - 60)} ${f(base)} 70 ${f(ly + 3)} 40 ${f(ly + 3)} C${f(xs + 16)} ${f(sy + 14)} ${f(xs - 2)} ${f(sy + 12)} ${f(xs)} ${f(sy)} Z`;
  return d;
}

function Sparkle({ x, y, r, o }: { x: number; y: number; r: number; o: number }) {
  return (
    <path
      transform={`translate(${x} ${y})`}
      d={`M0 -${r} Q${r / 7} -${r / 7} ${r} 0 Q${r / 7} ${r / 7} 0 ${r} Q-${r / 7} ${r / 7} -${r} 0 Q-${r / 7} -${r / 7} 0 -${r}Z`}
      fill="#fff"
      opacity={o}
    />
  );
}

// `drips` scales the size of the hanging drips (1 = default); `count` is how many hang (2 to 5).
const CHRISTMAS_ON = false;

export function PillSnowCap({
  w = 650,
  h = 200,
  id = "pill",
  drips = 1,
  count = 3,
  wide = 1,
  lift = 0,
  thick = 0,
  inset = 0,
}: {
  w?: number;
  h?: number;
  id?: string;
  drips?: number;
  count?: 2 | 3 | 4 | 5;
  wide?: number; // widens each drip without making it any longer (1 = default)
  inset?: number; // px to pull each side in, so the snow hugs the button's curved ends
  thick?: number; // extra snow depth in viewBox units: a fuller band above the drips
  lift?: number; // raises the whole cap by this many px so less of it sits on the button face
}) {
  // Christmas theme is off (owner, 2026-12-30). Delete this line to bring it back.
  if (!CHRISTMAS_ON) return null;
  const D = buildPath(w, h, drips, count, wide, thick);
  const v = h / 200;
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 z-[3] h-full w-full"
      style={{ overflow: "visible", left: inset, right: inset, width: inset ? `calc(100% - ${inset * 2}px)` : undefined, transform: lift ? `translateY(${-lift}px)` : undefined, filter: "drop-shadow(0 3px 3px rgba(150,30,45,0.35))" }}
    >
      <defs>
        <clipPath id={`${id}-snow-clip`}>
          <path d={D} />
        </clipPath>
        <filter id={`${id}-snow-blur`} x="-10%" y="-60%" width="120%" height="220%">
          <feGaussianBlur stdDeviation={9 * v} />
        </filter>
      </defs>
      <path d={D} fill="#a9bbd4" />
      <g clipPath={`url(#${id}-snow-clip)`}>
        <path d={D} fill="#ffffff" transform={`translate(0 ${-13 * v})`} filter={`url(#${id}-snow-blur)`} />
        <path d={D} fill="#fff4f4" opacity="0.55" transform={`translate(0 ${-22 * v})`} filter={`url(#${id}-snow-blur)`} />
      </g>
      <Sparkle x={w * 0.72} y={4 * v} r={15 * v} o={0.9} />
      <Sparkle x={w * 0.26} y={10 * v} r={9 * v} o={0.8} />
    </svg>
  );
}
