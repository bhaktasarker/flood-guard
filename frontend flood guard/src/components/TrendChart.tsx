import { useState } from 'react';
import type { TrendPoint } from '../types';

interface TrendChartProps {
  points: TrendPoint[];
  locale: string;
  loading: boolean;
  loadingText: string;
}

export function TrendChart({ points, locale, loading, loadingText }: TrendChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  if (loading) {
    return (
      <div className="h-[190px] flex items-center justify-center text-sm text-fg-muted animate-pulse">
        {loadingText}
      </div>
    );
  }

  if (!points.length) {
    return <div className="h-[190px] flex items-center justify-center text-sm text-fg-muted">—</div>;
  }

  const W = 440;
  const n = points.length;
  const x = (i: number) => 42 + (n === 1 ? 0 : (i * (W - 60)) / (n - 1));
  const y = (p: number) => 142 - p * 1.18;

  const coords = points.map((pt, i) => [x(i), y(pt.probability)] as [number, number]);
  let path = `M${coords[0][0]},${coords[0][1]}`;
  for (let i = 1; i < coords.length - 1; i++) {
    path += ` Q${coords[i][0]},${coords[i][1]} ${(coords[i][0] + coords[i + 1][0]) / 2},${(coords[i][1] + coords[i + 1][1]) / 2}`;
  }
  const last = coords[coords.length - 1];
  if (coords.length > 1) path += ` L${last[0]},${last[1]}`;

  const areaPath = `${path} L${last[0]},142 L42,142 Z`;
  const step = Math.max(1, Math.ceil(n / 6));

  const formatDate = (iso: string) => {
    if (!iso) return '';
    return new Date(`${iso}T00:00`).toLocaleDateString(locale, { month: 'short', day: 'numeric' });
  };

  const active = hoverIdx !== null ? points[hoverIdx] : null;

  return (
    <div className="relative">
      {active && hoverIdx !== null && (
        <div className="mb-2 flex items-center justify-between rounded-lg bg-sky-500/10 border border-sky-400/30 px-3 py-1.5 text-xs">
          <span className="font-semibold text-fg-accent">{formatDate(active.date)}</span>
          <span>
            Risk: <b>{active.probability}%</b>
          </span>
          <span>
            Rain: <b>{active.rainMm} mm</b>
          </span>
          <span>
            Flow: <b>{active.flowRatio}×</b>
          </span>
        </div>
      )}
      <svg viewBox={`0 0 ${W} 174`} className="w-full overflow-visible">
        <defs>
          <linearGradient id="trendArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#19b6ff" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#19b6ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 25, 50, 75, 100].map((g) => (
          <g key={g}>
            <line
              x1="42"
              x2={W - 18}
              y1={y(g)}
              y2={y(g)}
              stroke="var(--fg-border)"
              strokeDasharray="3 4"
            />
            <text x="36" y={y(g) + 3} textAnchor="end" fill="var(--fg-muted)" fontSize="9">
              {g}%
            </text>
          </g>
        ))}

        <path d={areaPath} fill="url(#trendArea)" />
        <path
          d={path}
          fill="none"
          stroke="#19b6ff"
          strokeWidth="3"
          strokeLinecap="round"
          style={{ filter: 'drop-shadow(0 0 6px rgba(25,182,255,0.65))' }}
        />

        {coords.map(([cx, cy], i) => (
          <g key={i}>
            {(n <= 10 || i === n - 1 || i === hoverIdx) && (
              <circle
                cx={cx}
                cy={cy}
                r={i === hoverIdx ? 6 : 4}
                fill="#0a2a6e"
                stroke="#19b6ff"
                strokeWidth="2"
              />
            )}
            <circle
              cx={cx}
              cy={cy}
              r={12}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setHoverIdx(i)}
              onMouseLeave={() => setHoverIdx(null)}
            />
          </g>
        ))}

        {points.map(
          (pt, i) =>
            (i % step === 0 || i === n - 1) && (
              <text
                key={i}
                x={x(i)}
                y="162"
                textAnchor="middle"
                fill="var(--fg-muted)"
                fontSize="9"
              >
                {formatDate(pt.date)}
              </text>
            )
        )}
      </svg>
    </div>
  );
}
