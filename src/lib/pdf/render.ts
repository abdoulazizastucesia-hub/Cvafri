import "server-only";
import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { CvDocument } from "./CvDocument";
import type { CvData, CvMode } from "@/components/cv/types";

export async function renderCvPdf(data: CvData, mode: CvMode) {
  // En mode International, on retire photo et nationalité avant rendu (défense en profondeur).
  const clean = mode === "intl" ? { ...data, photo: "", nationalite: "" } : data;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return renderToBuffer(createElement(CvDocument, { data: clean, mode }) as any);
}

export function pdfFileName(data: CvData) {
  const base = [data.prenom, data.nom].filter(Boolean).join("-") || "cv";
  return `CV-${base}`.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9-]+/g, "-") + ".pdf";
}
