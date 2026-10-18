import "server-only";
import { NextResponse } from "next/server";
import { getSessionUser, type SessionUser } from "./auth";
import { clientIp } from "./rate-limit";
import { jsonError, safe } from "./api";
import { verificationEnabled } from "./email/config";
import { readPending } from "./pending";

type Pending = { email: string };

/**
 * Routes de vérification : session requise (même non vérifiée), fonctionnalité active.
 * onPending : inscription « fantôme » (adresse déjà inscrite) → réponses identiques, sans aucun effet.
 */
export function verificationRoute(
  fn: (user: SessionUser, req: Request, ip: string) => Promise<Response>,
  onPending?: (pending: Pending, req: Request, ip: string) => Promise<Response>,
) {
  return (req: Request) =>
    safe(async () => {
      if (!verificationEnabled()) return jsonError("La vérification d'e-mail n'est pas activée.", 404);
      const user = await getSessionUser();
      if (!user) {
        const pending = onPending ? await readPending() : null;
        if (pending && onPending) return onPending(pending, req, clientIp(req.headers));
        return jsonError("Non authentifié.", 401);
      }
      if (user.verified) return NextResponse.json({ ok: true, alreadyVerified: true });
      return fn(user, req, clientIp(req.headers));
    });
}
