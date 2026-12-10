import { KeyboardEvent, ReactNode, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { cn } from "@/lib/utils";
import { ORANGE } from "./Home/panel";

export interface RadarSeries {
  label: string;
  values: number[];
  color: string;
  /** A dashed outline with no fill: an average to compare against. */
  dashed?: boolean;
}

interface Props {
  axes: string[];
  series: RadarSeries[];
  /** What the line under the chart says for the selected axis. */
  readout: (index: number) => ReactNode;
  /** Value at the center; raise it to pull apart shapes of good players. */
  min?: number;
  /** Show the first series' value under each axis name. */
  showValues?: boolean;
}

// Drawing box; the chart scales to its container's width.
const W = 340, H = 300, CX = 170, CY = 148, R = 100;

/**
 * A radar of 2K category ratings. Hover, tap or focus a category (arrow keys
 * step through them) to read its numbers below the chart.
 */
const RatingRadar = ({ axes, series, readout, min = 25, showValues = false }: Props) => {
  const [active, setActive] = useState(0);
  const n = axes.length;
  const point = (i: number, f: number) => {
    const a = -Math.PI / 2 + (2 * Math.PI * i) / n;
    return [CX + Math.cos(a) * R * f, CY + Math.sin(a) * R * f];
  };
  const scale = (v: number) => Math.min(1, Math.max(0.05, (v - min) / (100 - min)));
  const polygon = (f: (i: number) => number) => axes.map((_, i) => point(i, f(i)).map((x) => x.toFixed(1)).join(",")).join(" ");
  const step = (d: number) => setActive((i) => (i + d + n) % n);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") step(1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") step(-1);
    else return;
    e.preventDefault();
  };
  const main = series.find((s) => !s.dashed) ?? series[0];

  const arrow = "grid size-6 place-items-center rounded-md bg-raised-2 text-[12px] text-white/[0.92] hover:bg-white/[0.16]";

  return (
    <div onKeyDown={onKey}>
      <div style={{ maxWidth: W, aspectRatio: `${W} / ${H}` }} className="relative mx-auto w-full">
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" aria-hidden="true" className="absolute inset-0">
          {[1, 0.66, 0.33].map((f) => (
            <polygon key={f} points={polygon(() => f)} fill="none" stroke={f === 1 ? "#3a3b42" : "#33343a"} />
          ))}
          {axes.map((_, i) => {
            const [x, y] = point(i, 1);
            return <line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke={i === active ? "#4a4b52" : "#33343a"} />;
          })}
          {series.map((s) => (
            <polygon
              key={s.label}
              points={polygon((i) => scale(s.values[i]))}
              fill={s.dashed ? "none" : s.color}
              fillOpacity={s.dashed ? undefined : 0.22}
              stroke={s.color}
              strokeWidth={s.dashed ? 1.5 : 2}
              strokeDasharray={s.dashed ? "5 4" : undefined}
            />
          ))}
          {series
            .filter((s) => !s.dashed)
            .flatMap((s) =>
              axes.map((_, i) => {
                const [x, y] = point(i, scale(s.values[i]));
                const on = i === active;
                const ink = s === main ? ORANGE : s.color;
                return (
                  <g key={`${s.label}-${i}`}>
                    {on && <circle cx={x} cy={y} r={9} fill={ink} fillOpacity={0.3} />}
                    <circle cx={x} cy={y} r={on ? 5.5 : 4} fill={on ? ink : "#fff"} />
                    {/* Larger invisible target for the mouse. */}
                    <circle cx={x} cy={y} r={14} fill="transparent" onMouseEnter={() => setActive(i)} />
                  </g>
                );
              })
            )}
        </svg>
        {axes.map((name, i) => {
          const [x, y] = point(i, 1.27);
          const on = i === active;
          return (
            <button
              key={name}
              type="button"
              onClick={() => setActive(i)}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              aria-pressed={on}
              style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}
              className={cn(
                "absolute -translate-x-1/2 -translate-y-1/2 rounded-md px-1 py-0.5 text-center text-[12px] leading-[1.25] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-orange",
                on ? "font-bold text-orange" : "font-medium text-gray-300",
              )}
            >
              {name}
              {showValues && <span className="block text-[14px] font-bold text-white">{main.values[i]}</span>}
            </button>
          );
        })}
      </div>
      <div className="mt-2 flex items-center gap-2 rounded-lg bg-[#1f2025] px-2.5 py-2 text-[13px]">
        <button type="button" aria-label="Previous category" className={arrow} onClick={() => step(-1)}>
          <FaChevronLeft />
        </button>
        <div className="min-w-0 flex-1 text-center" aria-live="polite">
          {readout(active)}
        </div>
        <button type="button" aria-label="Next category" className={arrow} onClick={() => step(1)}>
          <FaChevronRight />
        </button>
      </div>
    </div>
  );
};

export default RatingRadar;
