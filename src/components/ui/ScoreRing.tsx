"use client";

import { motion } from "framer-motion";

/** Jauge circulaire de score (0-100). */
export function ScoreRing({
  value,
  size = 120,
  stroke = 10,
  label,
  color = "#6236E8",
}: {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  color?: string;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - Math.min(100, Math.max(0, value)) / 100);
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#EFE9FD" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={false}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="font-mono text-2xl font-semibold leading-none text-ink">
            {Math.round(value)}
            <span className="text-sm text-ink-secondary">/100</span>
          </div>
          {label && <div className="mt-1 text-[11px] font-medium text-ink-secondary">{label}</div>}
        </div>
      </div>
    </div>
  );
}
