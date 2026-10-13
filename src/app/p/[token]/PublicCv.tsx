"use client";

import { CvPreview } from "@/components/cv/CvPreview";
import { ScaledA4 } from "@/components/cv/ScaledA4";
import type { CvData, CvMode } from "@/components/cv/types";

export function PublicCv({ data, mode }: { data: CvData; mode: CvMode }) {
  return (
    <ScaledA4 base={595}>
      <CvPreview data={data} mode={mode} placeholders={false} testid="public-cv-preview" />
    </ScaledA4>
  );
}
