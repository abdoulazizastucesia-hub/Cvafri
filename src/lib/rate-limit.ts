// Limiteur en mémoire (fenêtre glissante) — suffisant pour une instance unique.
const buckets = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    buckets.set(key, hits);
    return { ok: false, retryAfter: Math.ceil((windowMs - (now - hits[0])) / 1000) };
  }
  hits.push(now);
  buckets.set(key, hits);
  return { ok: true, retryAfter: 0 };
}

/**
 * IP du client. Sur Vercel, x-real-ip / x-forwarded-for sont réécrits par la plateforme (non falsifiables) ;
 * cf-connecting-ip n'est plus lu car un client peut l'envoyer lui-même.
 */
export function clientIp(headers: Headers) {
  return (headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0] ?? "local").trim().slice(0, 64) || "local";
}
