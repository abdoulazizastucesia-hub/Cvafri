import "server-only";
import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { CvDocument } from "./CvDocument";
import { LetterDocument } from "./LetterDocument";
import { ReportDocument } from "./ReportDocument";
import type { CvData, CvMode } from "@/components/cv/types";
import { generateLetter, defaultLetterTitle, type LetterType } from "@/lib/templates/letters";
import type { Tone } from "@/lib/templates/common";
import type { Analysis } from "@/lib/scoring";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const render = (el: unknown) => renderToBuffer(el as any);

export async function renderCvPdf(data: CvData, mode: CvMode) {
  // En mode International, on retire photo et nationalité avant rendu (défense en profondeur).
  const clean = mode === "intl" ? { ...data, photo: "", nationalite: "" } : data;
  return render(createElement(CvDocument, { data: clean, mode }));
}

export async function renderLetterPdf(type: LetterType, tone: Tone, data: Record<string, string>) {
  return render(createElement(LetterDocument, { doc: generateLetter(type, tone, data), title: defaultLetterTitle(type, data) }));
}

export async function renderReportPdf(p: { analysis: Analysis; cvTitle: string; offerTitle: string; mode: CvMode; createdAt: Date }) {
  return render(createElement(ReportDocument, p));
}

export const safeFileName = (s: string) =>
  (s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "document") + ".pdf";

export function pdfFileName(data: CvData) {
  return safeFileName(`CV-${[data.prenom, data.nom].filter(Boolean).join("-") || "cv"}`);
}

export function pdfResponse(buf: Buffer, title: string) {
  return new Response(new Uint8Array(buf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${safeFileName(title)}"`, "Cache-Control": "no-store" },
  });
}
