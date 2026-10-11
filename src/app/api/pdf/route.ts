import { getCurrentUser } from "@/lib/auth";
import { cvSaveSchema, firstError } from "@/lib/validation";
import { renderCvPdf, pdfFileName } from "@/lib/pdf/render";
import { rateLimit } from "@/lib/rate-limit";
import { jsonError, readJson, safe } from "@/lib/api";
import { colorAllowed } from "@/lib/entitlements";
import { DEFAULT_CV_COLOR } from "@/lib/cv-colors";

export const runtime = "nodejs";

/** Export PDF de l'état courant du formulaire (même non enregistré). */
export async function POST(req: Request) {
  return safe(async () => {
    const user = await getCurrentUser();
    if (!user) return jsonError("Non authentifié.", 401);
    if (!rateLimit(`pdf:${user.id}`, 30, 60_000).ok) return jsonError("Trop d'exports, patiente une minute.", 429);
    const parsed = cvSaveSchema.safeParse(await readJson(req));
    if (!parsed.success) return jsonError(firstError(parsed.error));
    // Compte gratuit : couleur personnalisée non enregistrée -> violet CVafri.
    const data = (await colorAllowed(user.id, parsed.data.data.couleur)) ? parsed.data.data : { ...parsed.data.data, couleur: DEFAULT_CV_COLOR };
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
