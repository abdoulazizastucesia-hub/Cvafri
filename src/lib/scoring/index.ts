import type { CvData, CvMode } from "@/components/cv/types";
import { computeAts, type AtsResult } from "./ats";
import { computeMatch, type MatchResult } from "./matching";

export * from "./ats";
export * from "./matching";
export { extractKeywords, hasKeyword, type Keyword } from "./keywords";
export { highlightSegments, type HlKeyword, type Segment } from "./highlight";

export type Analysis = { ats: AtsResult; match: MatchResult | null; global: number };

/** Agrégation duale : 40 % technique + 60 % matching si une offre est fournie, sinon score technique seul. */
export function aggregate(ats: number, match: number | null) {
  return match === null ? ats : Math.round(ats * 0.4 + match * 0.6);
}

export function analyze(cv: CvData, mode: CvMode, offerText = "", offerTitle = "", now = new Date()): Analysis {
  const ats = computeAts(cv, mode, now);
  const match = offerText.trim().split(/\s+/).length >= 8 ? computeMatch(cv, offerText, offerTitle, now) : null;
  return { ats, match, global: aggregate(ats.score, match?.score ?? null) };
}
