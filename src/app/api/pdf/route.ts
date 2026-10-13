import { getCurrentUser } from "@/lib/auth";
import { cvSaveSchema, firstError } from "@/lib/validation";
import { renderCvPdf, pdfFileName } from "@/lib/pdf/render";
import { takeQuota } from "@/lib/throttle";
import { jsonError, readJson, safe } from "@/lib/api";
import { exportableCv } from "@/lib/entitlements";

export const runtime = "nodejs";

/** Export PDF de l'état courant du formulaire (même non enregistré). */
export async function POST(req: Request) {
  return safe(async () => {
    const user = await getCurrentUser();
    if (!user) return jsonError("Non authentifié.", 401);
    if (!(await takeQuota(`pdf:${user.id}`, 30, 60_000)).ok) return jsonError("Trop d'exports, patiente une minute.", 429);
    const parsed = cvSaveSchema.safeParse(await readJson(req));
    if (!parsed.success) return jsonError(firstError(parsed.error));
    // Compte gratuit : modèle Pro -> Moderne, couleur non autorisée -> violet CVafri.
    const data = await exportableCv(user.id, parsed.data.data);
    const buf = await renderCvPdf(data, parsed.data.mode);
    return new Response(new Uint8Array(buf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${pdfFileName(parsed.data.data)}"`,
        "Cache-Control": "no-store",
      },
    });
  });
}
