import { useEffect, useRef } from "react";

// Falling snow contained in its parent (which must be `relative`). Meant for dark sections where
// white flakes read well. Three depth layers: far = small/slow/dim, near = bigger/faster/blurred.
// Pauses when the section is off-screen or the tab is hidden; static when reduced motion is on.

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; o: number; blur: number };

const LAYERS = [
  { share: 0.5, r: [0.8, 1.6], vy: [0.35, 0.7], o: [0.35, 0.6], blur: 0 },
  { share: 0.35, r: [1.6, 2.6], vy: [0.8, 1.3], o: [0.5, 0.8], blur: 0 },
  { share: 0.15, r: [3, 5], vy: [1.4, 2.1], o: [0.35, 0.6], blur: 2.5 },
] as const;

const rand = (a: number, b: number) => a + Math.random() * (b - a);

// `slope` slants the fall: 0 = straight down, 0.7 = drifts left ~0.7px per px fallen (enters from the
// top and right edges, like embers blown across). `from` (0..1) is where along the width the snow
// starts: 0.5 = only the right half is a source, so the left stays clear. `z` is the stacking order.
const CHRISTMAS_ON = false;

export function SectionSnowfall({
  density = 1,
  slope = 0,
  from = 0,
  z = 1,
  className = "",
}: {
  density?: number;
  slope?: number;
  from?: number;
  z?: number;
  className?: string;
}) {
  // Christmas theme is off (owner, 2026-12-30). Delete this line to bring it back.
  if (!CHRISTMAS_ON) return null;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    let flakes: Flake[] = [];
    let raf = 0;
    let running = false;
    let visible = true;

    // A flake that has fallen `y` px has also drifted `y * slope` px left, so back-compute x from a
    // point on the top spawn band [from*w, w + h*slope]; this keeps the flow continuous.
    const spawn = (initial: boolean) => {
      const y = initial ? Math.random() * h : -10;
      const xs = from * w + Math.random() * ((1 - from) * w + h * slope);
      return { x: xs - Math.max(y, 0) * slope, y };
    };

    const make = (layer: (typeof LAYERS)[number], initial: boolean): Flake => ({
      ...spawn(initial),
      r: rand(layer.r[0], layer.r[1]),
      vy: rand(layer.vy[0], layer.vy[1]),
      sway: rand(0.2, 0.9),
      phase: Math.random() * Math.PI * 2,
      o: rand(layer.o[0], layer.o[1]),
      blur: layer.blur,
    });

    const layerOf = (f: Flake) => LAYERS.find((l) => f.blur === l.blur && f.r >= l.r[0] - 0.01 && f.r <= l.r[1] + 0.01) ?? LAYERS[0];

    const resize = () => {
      w = parent.clientWidth;
      h = parent.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const total = Math.max(40, Math.min(170, Math.round(((w * h) / 9000) * density * (w < 768 ? 0.6 : 1))));
      flakes = LAYERS.flatMap((l) => Array.from({ length: Math.round(total * l.share) }, () => make(l, true)));
      if (reduced) draw(0);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255,255,255,${f.o})`;
        ctx.shadowColor = "rgba(255,255,255,0.8)";
        ctx.shadowBlur = f.blur ? f.blur * 3 : f.r * 2;
        ctx.fill();
        if (reduced) continue;
        f.y += f.vy;
        f.x += Math.sin(t / 1300 + f.phase) * f.sway - f.vy * slope;
        if (f.y > h + 10 || f.x < -20) Object.assign(f, make(layerOf(f), false));
        else if (!slope && f.x > w + 10) f.x = -10;
      }
    };

    const tick = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (reduced || running || !visible || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    resize();
    start();

    const ro = new ResizeObserver(resize);
    ro.observe(parent);
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visible ? start() : stop();
    });
    io.observe(parent);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [density, slope, from]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute left-0 top-0 ${className}`}
      style={{ zIndex: z }}
    />
  );
}
