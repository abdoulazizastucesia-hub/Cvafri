// Garde-fous HTTP (compatibles Edge) : anti-CSRF par contrôle d'origine et taille maximale des corps de requête.

export const MAX_API_BODY_BYTES = 1_000_000; // 1 Mo : largement au-dessus d'un CV ou d'une lettre.
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/** Une requête modifiante (POST/PUT/PATCH/DELETE) doit venir du même site. */
export function originAllowed(method: string, h: { get(name: string): string | null }): boolean {
  if (SAFE_METHODS.has(method.toUpperCase())) return true;
  const host = (h.get("x-forwarded-host") ?? h.get("host") ?? "").split(",")[0].trim().toLowerCase();
  const origin = h.get("origin");
  if (origin && origin !== "null") {
    try {
      return new URL(origin).host.toLowerCase() === host && host !== "";
    } catch {
      return false;
    }
  }
  if (origin === "null") return false;
  // Pas d'en-tête Origin (client non navigateur, ou très vieux navigateur) : on s'appuie sur Sec-Fetch-Site si présent.
  const site = h.get("sec-fetch-site");
  return !site || site === "same-origin" || site === "none";
}

/** Corps déclaré trop volumineux. */
export function bodyTooLarge(h: { get(name: string): string | null }, max = MAX_API_BODY_BYTES): boolean {
  const n = Number(h.get("content-length") ?? 0);
  return Number.isFinite(n) && n > max;
}
