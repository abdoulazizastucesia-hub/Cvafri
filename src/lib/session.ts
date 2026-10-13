// Session signée (JWT HS256 via jose) — compatible Edge (middleware) et Node.
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "cvafri_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 jours

/** verified=false : e-mail non vérifié (claim « ev ») ; absent = ancien jeton → considéré vérifié, recontrôlé en base. */
export type SessionPayload = { sub: string; role: "USER" | "ADMIN"; verified?: boolean; /** version de session (révocation) */ sv?: number };

function key() {
  const secret = process.env.SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("SESSION_SECRET manquant");
  return new TextEncoder().encode(secret);
}

export async function signSession(p: SessionPayload) {
  return new SignJWT({ role: p.role, ev: p.verified !== false, sv: p.sv ?? 0 })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(p.sub)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(key());
}

export async function verifySession(token: string | undefined): Promise<SessionPayload | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    if (!payload.sub) return null;
    return { sub: payload.sub, role: payload.role === "ADMIN" ? "ADMIN" : "USER", verified: payload.ev !== false, sv: typeof payload.sv === "number" ? payload.sv : 0 };
  } catch {
    return null;
  }
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_MAX_AGE,
};
