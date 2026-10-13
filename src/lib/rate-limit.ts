/**
 * IP du client. Sur Vercel, x-real-ip / x-forwarded-for sont réécrits par la plateforme (non falsifiables) ;
 * cf-connecting-ip n'est plus lu car un client peut l'envoyer lui-même.
 */
export function clientIp(headers: Headers) {
  return (headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0] ?? "local").trim().slice(0, 64) || "local";
}
