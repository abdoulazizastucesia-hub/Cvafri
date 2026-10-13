// Liens de partage de CV : règles pures.
export const SHARE_EXPIRY_CHOICES = [0, 7, 30, 90] as const; // 0 = sans expiration
export const MAX_ACTIVE_SHARES = 20;

export const isShareTokenFormat = (t: string) => /^[A-Za-z0-9_-]{32}$/.test(t);

export function shareState(s: { revokedAt: Date | null; expiresAt: Date | null }, now = new Date()): "active" | "revoked" | "expired" {
  if (s.revokedAt) return "revoked";
  if (s.expiresAt && s.expiresAt <= now) return "expired";
  return "active";
}

export function whatsappShareUrl(text: string) {
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

/** Numéro WhatsApp au format international sans « + » ni espaces ; null si invalide ou absent. */
export function normalizeWhatsappNumber(v: string | undefined | null): string | null {
  if (!v) return null;
  const d = v.replace(/[\s().+-]/g, "");
  return /^\d{8,15}$/.test(d) ? d : null;
}
