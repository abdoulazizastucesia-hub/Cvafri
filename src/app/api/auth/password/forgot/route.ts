import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { jsonError, readJson, safe } from "@/lib/api";
import { clientIp } from "@/lib/rate-limit";
import { retryText, takeQuota } from "@/lib/throttle";
import { SECURITY as S } from "@/lib/security-config";
import { passwordResetEnabled } from "@/lib/email/config";
import { sendResetLink } from "@/lib/password-reset";
import { requestOrigin } from "@/lib/site";

export const runtime = "nodejs";
const schema = z.object({ email: z.string().trim().toLowerCase().email("Entre une adresse e-mail valide.").max(160) });
/** Réponse identique que le compte existe ou non (pas d'énumération). */
const GENERIC = "Si un compte existe avec cette adresse, tu vas recevoir un e-mail avec un lien pour choisir un nouveau mot de passe.";

export async function POST(req: Request) {
  return safe(async () => {
    if (!passwordResetEnabled()) return jsonError("La réinitialisation par e-mail n'est pas encore disponible. Contacte le support.", 503);
    const rl = await takeQuota(`reset:ip:${clientIp(req.headers)}`, S.RESET_MAX_PER_IP_HOUR, 3_600_000);
    if (!rl.ok) return NextResponse.json({ error: `Trop de demandes. Réessaie dans ${retryText(rl.retryAfterSec)}.`, retryAfter: rl.retryAfterSec }, { status: 429 });
    const parsed = schema.safeParse(await readJson(req));
    if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Adresse invalide.");
    const { email } = parsed.data;
    const q = await takeQuota(`reset:email:${email}`, S.RESET_MAX_PER_EMAIL_HOUR, 3_600_000);
    if (q.ok) {
      const user = await prisma.user.findUnique({ where: { email }, select: { id: true, name: true, email: true } });
      if (user) {
        const r = await sendResetLink(user, requestOrigin(req));
        if (!r.sent) console.error("[reset] envoi du lien impossible");
      }
    }
    // Même réponse (y compris quand le quota par adresse est atteint) : rien ne révèle l'existence du compte.
    return NextResponse.json({ ok: true, message: GENERIC });
  });
}
