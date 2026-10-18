import "server-only";
// Inscription « fantôme » : quand l'adresse a déjà un compte, on affiche exactement le même parcours
// (page de saisie du code) sans créer de session, pour ne pas révéler l'existence du compte.
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export const PENDING_COOKIE = "cvafri_pending";
const MAX_AGE = 60 * 60; // 1 h

const key = () => new TextEncoder().encode(`${process.env.SESSION_SECRET ?? ""}:pending`);

export async function signPending(email: string) {
  return new SignJWT({ pe: email }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(`${MAX_AGE}s`).sign(key());
}

export async function readPending(): Promise<{ email: string } | null> {
  const t = (await cookies()).get(PENDING_COOKIE)?.value;
  if (!t) return null;
  try {
    const { payload } = await jwtVerify(t, key(), { algorithms: ["HS256"] });
    return typeof payload.pe === "string" ? { email: payload.pe } : null;
  } catch {
    return null;
  }
}

export const pendingCookieOptions = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: MAX_AGE };
