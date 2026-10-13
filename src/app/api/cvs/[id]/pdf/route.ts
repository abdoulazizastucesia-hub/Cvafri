import { getCurrentUser } from "@/lib/auth";
import { fromDbMode, getOwnedCv, toCvData } from "@/lib/cvs";
import { renderCvPdf, pdfFileName } from "@/lib/pdf/render";
import { jsonError, safe } from "@/lib/api";
import { exportableCv } from "@/lib/entitlements";

export const runtime = "nodejs";

export async function GET(_req: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  return safe(async () => {
    const user = await getCurrentUser();
    if (!user) return jsonError("Non authentifié.", 401);
    const cv = await getOwnedCv(user.id, params.id);
    if (!cv) return jsonError("CV introuvable.", 404);
    const data = await exportableCv(user.id, toCvData(cv));
    const buf = await renderCvPdf(data, fromDbMode(cv.mode));
    return new Response(new Uint8Array(buf), {
      headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${pdfFileName(data)}"`, "Cache-Control": "no-store" },
    });
  });
}
