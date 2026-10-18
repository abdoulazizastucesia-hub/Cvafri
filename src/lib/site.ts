// Domaines publics de CVafri. cvafri.tech est le domaine principal ;
// cvafri.vercel.app reste servi (liens déjà partagés, appli installée, webhook SasPay).
export const SITE_URL = "https://cvafri.tech";
export const KNOWN_HOSTS = new Set(["cvafri.tech", "www.cvafri.tech", "cvafri.vercel.app"]);

/** Origine https d'un hôte connu (sinon null) : garde l'utilisateur sur le domaine où il est connecté. */
export function knownOrigin(host: string | null | undefined): string | null {
  const h = (host ?? "").split(",")[0].trim().toLowerCase();
  return KNOWN_HOSTS.has(h) ? `https://${h}` : null;
}

/** Origine à utiliser dans les liens envoyés par e-mail : domaine de la requête s'il est connu, sinon APP_URL. */
export function requestOrigin(req: Request): string {
  return knownOrigin(req.headers.get("x-forwarded-host") ?? req.headers.get("host")) ?? (process.env.APP_URL || SITE_URL).replace(/\/+$/, "");
}
