import type { RiskLevel } from '../types';

interface RiskGaugeProps {
  probability: number;
  level: RiskLevel;
  label: string;
}

export function RiskGauge({ probability, level, label }: RiskGaugeProps) {
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const dash = (circumference * Math.max(0, Math.min(100, probability))) / 100;

  const color =
    level === 'high' ? '#ff3b3b' : level === 'medium' ? '#ff9f1a' : '#2f7bff';
  const gradEnd =
    level === 'high' ? '#ff7b7b' : level === 'medium' ? '#ffd166' : '#19b6ff';

  return (
    <svg
      viewBox="0 0 200 200"
      className="w-full max-w-[210px] mx-auto"
      style={{ filter: `drop-shadow(0 0 12px ${color}66)` }}
    >
      <defs>
        <linearGradient id={`gauge-grad-${level}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={gradEnd} />
          <stop offset="100%" stopColor={color} />
        </linearGradient>
      </defs>
      <circle
        cx="100"
        cy="100"
        r={radius}
        fill="none"
        stroke="rgba(120, 160, 255, 0.18)"
        strokeWidth="14"
      />
      <circle
        cx="100"
        cy="100"
        r={radius}
        fill="none"
        stroke={`url(#gauge-grad-${level})`}
        strokeWidth="14"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${circumference}`}
        transform="rotate(-90 100 100)"
        className="transition-all duration-700 ease-out"
      />
      <path
        d="M84 54q8-8 16 0t16 0"
        fill="none"
        stroke="#19b6ff"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <text
        x="100"
        y="88"
        textAnchor="middle"
        fill={color}
        fontSize="18"
        fontWeight="800"
      >
        {label}
      </text>
      <text
        x="100"
        y="128"
        textAnchor="middle"
        fill="var(--fg-text)"
        fontSize="42"
        fontWeight="800"
      >
        {probability}%
      </text>
    </svg>
  );
}
