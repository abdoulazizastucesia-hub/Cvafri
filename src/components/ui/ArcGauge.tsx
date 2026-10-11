"use client";

import { motion } from "framer-motion";
import { useId } from "react";

/** Jauge en arc (≈220°) comme sur la maquette « Tes scores ». */
export function ArcGauge({
  value,
  from,
  to,
  textColor,
  size = 260,
  stroke = 30,
}: {
  value: number;
  from: string;
  to: string;
  textColor: string;
  size?: number;
  stroke?: number;
}) {
  const id = useId().replace(/:/g, "");
  const r = (size - stroke) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const start = 200;
  const end = -20;
  const pt = (deg: number) => {
    const t = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(t), cy - r * Math.sin(t)] as const;
  };
  const [sx, sy] = pt(start);
  const [ex, ey] = pt(end);
  const d = `M ${sx} ${sy} A ${r} ${r} 0 1 1 ${ex} ${ey}`;
  const height = cy + r * Math.sin((20 * Math.PI) / 180) + stroke / 2 + 2;

  return (
    <div className="relative mx-auto" style={{ width: size, height }}>
      <svg width={size} height={height} viewBox={`0 0 ${size} ${height}`} aria-hidden>
        <defs>
          <linearGradient id={`g-${id}`} x1="0" y1="1" x2="1" y2="0">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
        </defs>
        <path d={d} fill="none" stroke="#EEF0F1" strokeWidth={stroke} pathLength={100} />
        <motion.path
          d={d}
          fill="none"
          stroke={`url(#g-${id})`}
          strokeWidth={stroke}
          pathLength={100}
          strokeDasharray="100 100"
          initial={{ strokeDashoffset: 100 }}
          animate={{ strokeDashoffset: 100 - value }}
          transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-x-0 text-center" style={{ top: cy - 42 }}>
        <span className="text-[58px] font-bold leading-none tracking-[-0.02em]" style={{ color: textColor }} role="img" aria-label={`${value} pour cent`}>
          {value}
          <span className="text-[38px]">%</span>
        </span>
      </div>
    </div>
  );
}
