"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export type Series = {
  name: string;
  color: string;
  points: { x: number; y: number }[];
  dashed?: boolean;
};

type Props = {
  series: Series[];
  height?: number;
  formatX: (x: number) => string;
  formatY: (y: number) => string;
  /** Linha de referência horizontal (ex.: fechamento anterior). */
  reference?: { y: number; label: string };
  xTicks?: number[];
  ariaLabel: string;
  /** Ocupa a altura do contêiner (ignora `height`). */
  fill?: boolean;
};

const PAD = { top: 8, right: 8, bottom: 18, left: 52 };

function niceTicks(min: number, max: number, count = 4) {
  const span = max - min || Math.abs(max) || 1;
  const step0 = span / count;
  const mag = Math.pow(10, Math.floor(Math.log10(step0)));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= count) ?? step0;
  const ticks: number[] = [];
  for (let t = Math.ceil(min / step) * step; t <= max + 1e-9; t += step) ticks.push(t);
  return ticks;
}

/** Gráfico de linhas em SVG com eixo único, crosshair e tooltip ao passar o mouse. */
export function LineChart({
  series,
  height: fixedHeight = 140,
  formatX,
  formatY,
  reference,
  xTicks,
  ariaLabel,
  fill,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(400);
  const [measuredHeight, setMeasuredHeight] = useState(fixedHeight);
  const height = fill ? measuredHeight : fixedHeight;
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      setWidth(Math.max(120, e.contentRect.width));
      if (fill) setMeasuredHeight(Math.max(80, e.contentRect.height));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fill]);

  const geo = useMemo(() => {
    const pts = series.flatMap((s) => s.points);
    if (pts.length === 0) return null;
    const ys = pts.map((p) => p.y).concat(reference ? [reference.y] : []);
    const xs = pts.map((p) => p.x);
    let yMin = Math.min(...ys);
    let yMax = Math.max(...ys);
    const padY = (yMax - yMin) * 0.08 || Math.abs(yMax) * 0.001 || 1;
    yMin -= padY;
    yMax += padY;
    const xMin = Math.min(...xs);
    const xMax = Math.max(...xs);
    const w = width - PAD.left - PAD.right;
    const h = height - PAD.top - PAD.bottom;
    const sx = (x: number) => PAD.left + ((x - xMin) / (xMax - xMin || 1)) * w;
    const sy = (y: number) => PAD.top + (1 - (y - yMin) / (yMax - yMin)) * h;
    const allX = [...new Set(xs)].sort((a, b) => a - b);
    return { sx, sy, yTicks: niceTicks(yMin, yMax), allX, xMin, xMax };
  }, [series, reference, width, height]);

  if (!geo) {
    return (
      <div
        ref={ref}
        className="flex items-center justify-center text-xs text-dim"
        style={fill ? { height: "100%" } : { height }}
      >
        sem dados
      </div>
    );
  }

  const { sx, sy, yTicks, allX } = geo;
  const hoverX = hover != null ? allX[hover] : null;

  function onMove(e: React.MouseEvent<SVGSVGElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    let best = 0;
    let bestDist = Infinity;
    allX.forEach((x, i) => {
      const d = Math.abs(sx(x) - px);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    setHover(best);
  }

  const ticksX = xTicks ?? [allX[0], allX[Math.floor(allX.length / 2)], allX[allX.length - 1]];

  return (
    <div ref={ref} className="relative w-full" style={fill ? { height: "100%" } : { height }}>
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={ariaLabel}
        onMouseMove={onMove}
        onMouseLeave={() => setHover(null)}
        className="block"
      >
        {yTicks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={width - PAD.right} y1={sy(t)} y2={sy(t)} stroke="#1f1f1f" />
            <text x={PAD.left - 4} y={sy(t)} dy="0.32em" textAnchor="end" fontSize={9} fill="#8a8a8a">
              {formatY(t)}
            </text>
          </g>
        ))}
        {ticksX.map((x, i) => (
          <text
            key={`${x}-${i}`}
            x={sx(x)}
            y={height - 5}
            fontSize={9}
            fill="#8a8a8a"
            textAnchor={i === 0 ? "start" : i === ticksX.length - 1 ? "end" : "middle"}
          >
            {formatX(x)}
          </text>
        ))}
        {reference && (
          <g>
            <line
              x1={PAD.left}
              x2={width - PAD.right}
              y1={sy(reference.y)}
              y2={sy(reference.y)}
              stroke="#666"
              strokeDasharray="3 3"
            />
            <text x={width - PAD.right} y={sy(reference.y) - 3} fontSize={9} fill="#8a8a8a" textAnchor="end">
              {reference.label}
            </text>
          </g>
        )}
        {series.map((s) => (
          <path
            key={s.name}
            d={s.points.map((p, i) => `${i ? "L" : "M"}${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join("")}
            fill="none"
            stroke={s.color}
            strokeWidth={2}
            strokeDasharray={s.dashed ? "4 3" : undefined}
            strokeLinejoin="round"
          />
        ))}
        {hoverX != null && (
          <g pointerEvents="none">
            <line x1={sx(hoverX)} x2={sx(hoverX)} y1={PAD.top} y2={height - PAD.bottom} stroke="#555" />
            {series.map((s) => {
              const p = s.points.find((pp) => pp.x === hoverX);
              return p ? (
                <circle
                  key={s.name}
                  cx={sx(p.x)}
                  cy={sy(p.y)}
                  r={4}
                  fill={s.color}
                  stroke="#0d0d0d"
                  strokeWidth={2}
                />
              ) : null;
            })}
          </g>
        )}
      </svg>
      {hoverX != null && (
        <div
          className="pointer-events-none absolute top-1 z-10 border border-line bg-black/90 px-2 py-1 text-[10px] leading-tight"
          style={sx(hoverX) > width / 2 ? { right: width - sx(hoverX) + 8 } : { left: sx(hoverX) + 8 }}
        >
          <div className="text-dim">{formatX(hoverX)}</div>
          {series.map((s) => {
            const p = s.points.find((pp) => pp.x === hoverX);
            return p ? (
              <div key={s.name} className="flex items-center gap-1 whitespace-nowrap">
                <span aria-hidden className="inline-block h-0.5 w-2.5" style={{ background: s.color }} />
                <span className="text-dim">{s.name}</span>
                <span className="ml-auto pl-2 text-ink">{formatY(p.y)}</span>
              </div>
            ) : null;
          })}
        </div>
      )}
    </div>
  );
}

export function Legend({ series }: { series: Pick<Series, "name" | "color" | "dashed">[] }) {
  return (
    <div className="flex gap-3 text-[10px] text-dim">
      {series.map((s) => (
        <span key={s.name} className="flex items-center gap-1">
          <svg width="14" height="4" aria-hidden>
            <line
              x1="0"
              x2="14"
              y1="2"
              y2="2"
              stroke={s.color}
              strokeWidth="2"
              strokeDasharray={s.dashed ? "4 3" : undefined}
            />
          </svg>
          {s.name}
        </span>
      ))}
    </div>
  );
}
