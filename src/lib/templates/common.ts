// Utilitaires de rédaction (français) partagés par les modèles de lettres et d'e-mails.

export type Tone = "FORMEL" | "STANDARD";
export type Fields = Record<string, string>;

export const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** « 11 octobre 2026 » depuis AAAA-MM-JJ (ou date du jour). */
export function longDate(iso?: string, now = new Date()): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? "");
  const d = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : now;
  return `${d.getDate() === 1 ? "1er" : d.getDate()} ${MOIS[d.getMonth()]} ${d.getFullYear()}`;
}

export const todayIso = (now = new Date()) => `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

export const v = (f: Fields, k: string) => (f[k] ?? "").trim();

/** Nettoie un fragment : espaces, ponctuation finale retirée. */
export const frag = (s: string) => s.trim().replace(/\s+/g, " ").replace(/[\s.;,:!]+$/, "");

/** Phrase complète : majuscule initiale + point final. */
export function sentence(s: string): string {
  const t = s.trim().replace(/\s+/g, " ");
  if (!t) return "";
  const c = t[0].toUpperCase() + t.slice(1);
  return /[.!?…]$/.test(c) ? c : `${c}.`;
}

/** « de l'entreprise » / « de la SONABEL » : préposition + élision simple. */
export function deNom(nom: string): string {
  const n = nom.trim();
  if (!n) return "";
  return /^[aeiouyhâàéèêîïôûAEIOUYHÂÀÉÈÊÎÏÔÛ]/.test(n) ? `d'${n}` : `de ${n}`;
}

/** Liste lisible : « a, b et c ». */
export function joinFr(items: string[]): string {
  const xs = items.map((x) => x.trim()).filter(Boolean);
  if (xs.length <= 1) return xs[0] ?? "";
  return `${xs.slice(0, -1).join(", ")} et ${xs[xs.length - 1]}`;
}

export const splitList = (s: string) => s.split(/[,;\n]/).map((x) => x.trim()).filter(Boolean);

export function civ(f: Fields): string {
  return v(f, "civilite") || "Madame, Monsieur";
}
