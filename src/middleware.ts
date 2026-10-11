import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";
import { verificationEnabled } from "@/lib/email/config";

// Default-deny : tout /dashboard/** et toute API (hors /api/auth/*) exige une session valide.
export async function middleware(req: NextRequest) {
  const session = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  // Les routes d'authentification restent publiques ; toute autre API exige une session.
  if (req.nextUrl.pathname.startsWith("/api/auth/")) return NextResponse.next();
  // Webhooks de paiement : publics, authentifiés par signature HMAC dans la route.
  if (req.nextUrl.pathname.startsWith("/api/paiements/webhook/")) return NextResponse.next();
  if (session) {
    // E-mail non vérifié : seule la page /verification (et la suppression du compte) restent accessibles.
    if (session.verified === false && verificationEnabled()) {
      if (req.nextUrl.pathname === "/api/account") return NextResponse.next();
      if (req.nextUrl.pathname.startsWith("/api/")) return NextResponse.json({ error: "Confirme d'abord ton adresse e-mail.", verify: true }, { status: 403 });
      const url = req.nextUrl.clone();
      url.pathname = "/verification";
      url.search = "";
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  if (req.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Non authentifié." }, { status: 401 });
  }
  const url = req.nextUrl.clone();
  url.pathname = "/connexion";
  url.search = `?next=${encodeURIComponent(req.nextUrl.pathname + req.nextUrl.search)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/dashboard", "/dashboard/:path*", "/api/:path*"],
};
