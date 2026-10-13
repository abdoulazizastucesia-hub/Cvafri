import { NextResponse } from "next/server";
import { normalizeReferralCode } from "@/lib/referral-core";
import { REF_COOKIE } from "@/lib/referral";

export const runtime = "nodejs";

/** Lien de parrainage : mémorise le code (30 jours) puis envoie vers l'inscription. */
export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  const code = normalizeReferralCode((await params).code);
  const res = new NextResponse(null, { status: 303, headers: { Location: code ? `/inscription?ref=${code}` : "/inscription" } });
  if (code) res.cookies.set(REF_COOKIE, code, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 30 * 86_400 });
  return res;
}
