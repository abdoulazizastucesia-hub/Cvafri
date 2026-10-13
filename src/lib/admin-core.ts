// Statistiques d'administration : fonctions pures.

/** « awa.ouedraogo@gmail.com » → « a***o@g***.com » : jamais d'adresse complète à l'écran. */
export function maskEmail(email: string): string {
  const [local = "", domain = ""] = email.split("@");
  const dot = domain.lastIndexOf(".");
  const host = dot > 0 ? domain.slice(0, dot) : domain;
  const tld = dot > 0 ? domain.slice(dot) : "";
  const l = local.length <= 2 ? `${local[0] ?? ""}*` : `${local[0]}***${local[local.length - 1]}`;
  return `${l}@${host[0] ?? ""}***${tld}`;
}

/** Offres de test (ex. « test-admin ») : exclues des revenus. */
export const isTestOffer = (offer: string) => offer.startsWith("test");

/** Revenus par mois (AAAA-MM, UTC) des paiements confirmés hors tests, du plus récent au plus ancien. */
export function revenueByMonth(payments: { offer: string; amount: number; status: string; createdAt: Date }[]) {
  const m = new Map<string, { month: string; total: number; count: number }>();
  for (const p of payments) {
    if (p.status !== "SUCCEEDED" || isTestOffer(p.offer)) continue;
    const k = p.createdAt.toISOString().slice(0, 7);
    const row = m.get(k) ?? { month: k, total: 0, count: 0 };
    row.total += p.amount;
    row.count += 1;
    m.set(k, row);
  }
  return [...m.values()].sort((a, b) => b.month.localeCompare(a.month));
}
