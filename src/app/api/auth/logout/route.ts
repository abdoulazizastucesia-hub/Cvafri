import { NextResponse } from "next/server";
import { SESSION_COOKIE, cookieOptions } from "@/lib/session";

// Redirection relative : fonctionne derrière un proxy / tunnel.
export async function POST() {
  const res = new NextResponse(null, { status: 303, headers: { Location: "/connexion" } });
  res.cookies.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
  return res;
}
