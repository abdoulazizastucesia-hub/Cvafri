import { Document, Page } from "@react-pdf/renderer";
import { buildCvView } from "@/lib/cv-view";
import { CvLayout, pageStyle } from "@/components/cv/templates/CvLayout";
import { PdfPrims, registerPdfFonts } from "@/components/cv/templates/pdf-prims";
import type { CvData, CvMode } from "@/components/cv/types";

/** PDF texte sélectionnable : même mise en page que l'aperçu en direct. */
export function CvDocument({ data, mode }: { data: CvData; mode: CvMode }) {
  registerPdfFonts();
  const v = buildCvView(data, mode);
  const name = [data.prenom, data.nom].filter(Boolean).join(" ");
  return (
    <Document title={`CV ${name}`.trim()} author={name || "CVafri"} creator="CVafri" producer="CVafri">
      {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
      <Page size="A4" style={{ ...(pageStyle(v) as any), fontFamily: v.font.pdf }}>
        <CvLayout P={PdfPrims} v={v} />
      </Page>
    </Document>
  );
}
