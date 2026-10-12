"use client";

import { useEffect, useRef, useState } from "react";

/** Affiche un aperçu à largeur fixe (page A4 de `base` px) réduit pour tenir dans la largeur disponible. */
export function ScaledA4({ base = 430, children }: { base?: number; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [h, setH] = useState(base * 1.414);
  useEffect(() => {
    const ro = new ResizeObserver(() => {
      const w = box.current?.clientWidth ?? base;
      const s = Math.min(1, w / base);
      setScale(s);
      setH(Math.max(base * 1.414, inner.current?.scrollHeight ?? 0) * s);
    });
    if (box.current) ro.observe(box.current);
    if (inner.current) ro.observe(inner.current);
    return () => ro.disconnect();
  }, [base]);
  return (
    <div ref={box} className="w-full" style={{ height: h }}>
      <div ref={inner} data-testid="a4-preview" style={{ width: base, minHeight: base * 1.414, transform: `scale(${scale})`, transformOrigin: "top left" }} className="rounded-xl bg-white">
        {children}
      </div>
    </div>
  );
}
