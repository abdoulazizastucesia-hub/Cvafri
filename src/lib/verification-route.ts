import "server-only";
import { NextResponse } from "next/server";
import { getSessionUser, type SessionUser } from "./auth";
import { clientIp } from "./rate-limit";
import { jsonError, safe } from "./api";
import { verificationEnabled } from "./email/config";

/** Routes de vérification : session requise (même non vérifiée), fonctionnalité active. */
export function verificationRoute(fn: (user: SessionUser, req: Request, ip: string) => Promise<Response>) {
  return (req: Request) =>
    safe(async () => {
      if (!verificationEnabled()) return jsonError("La vérification d'e-mail n'est pas activée.", 404);
      const user = await getSessionUser();
      if (!user) return jsonError("Non authentifié.", 401);
      if (user.verified) return NextResponse.json({ ok: true, alreadyVerified: true });
      return fn(user, req, clientIp(req.headers));
    });
}
