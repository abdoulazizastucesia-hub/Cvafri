"use client";

import { useMemo } from "react";
import { buildCvView } from "@/lib/cv-view";
import { CvLayout, pageStyle } from "./templates/CvLayout";
import { AccentCtx, DomPrims, QuietCtx } from "./templates/dom-prims";
import { PAGE_H, PAGE_W } from "./templates/prims";
import type { CvData, CvMode } from "./types";

/** Aperçu en direct : même mise en page que le PDF (page A4 de 595 px, à placer dans <ScaledA4 base={595}>). */
export function CvPreview({ data, mode, placeholders = true, testid = "cv-preview" }: { data: CvData; mode: CvMode; placeholders?: boolean; testid?: string }) {
  const v = useMemo(() => buildCvView(data, mode, { placeholders }), [data, mode, placeholders]);
  const ps = pageStyle(v);
  return (
    <QuietCtx.Provider value={testid !== "cv-preview"}><AccentCtx.Provider value={v.pal.accent}>
      <div data-testid={testid} data-template={v.template} data-font={data.police}
        style={{ ...(ps as React.CSSProperties), width: PAGE_W, minHeight: PAGE_H, position: "relative", overflow: "hidden", fontFamily: v.font.css, boxSizing: "border-box", textRendering: "geometricPrecision", fontKerning: "normal" }}>
        <CvLayout P={DomPrims} v={v} />
      </div>
    </AccentCtx.Provider></QuietCtx.Provider>
  );
}
