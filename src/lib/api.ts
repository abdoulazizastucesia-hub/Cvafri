import { NextResponse } from "next/server";

export const jsonError = (message: string, status = 400) => NextResponse.json({ error: message }, { status });

/** Exécute un handler en masquant toute erreur interne (pas de stack trace côté client). */
export async function safe(fn: () => Promise<Response>) {
  try {
    return await fn();
  } catch (e) {
    console.error("[api]", e);
    return jsonError("Une erreur interne est survenue. Réessaie dans un instant.", 500);
  }
}

export async function readJson(req: Request) {
  try {
    return await req.json();
  } catch {
    return null;
  }
}
