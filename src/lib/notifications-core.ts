// Construction pure des notifications (testable, sans base de données).

export type NotifKind = "relance" | "cv" | "lettre" | "ats" | "abonnement";
export type Notif = { key: string; kind: NotifKind; title: string; body: string; href: string; date: string; urgent: boolean; read: boolean };

export type NotifSource = {
  today: string; // AAAA-MM-JJ
  applications: { id: string; company: string; position: string; status: string; followUpAt: string }[];
  cvs: { id: string; title: string; createdAt: string }[];
  letters: { id: string; title: string; createdAt: string }[];
  reports: { id: string; cvId: string | null; cvTitle: string; atsScore: number; tip: string | null; createdAt: string }[];
  read: string[];
  /** Rappel de renouvellement (J-3, J-1, expiré), calculé côté serveur. */
  renewal?: { key: string; title: string; body: string; href: string; date: string; urgent: boolean } | null;
};

export const LOW_ATS = 70;
export const RECENT_DAYS = 14;
const ACTIVE = new Set(["ENVOYEE", "ENTRETIEN"]);
const DAY = 86_400_000;
const dayNum = (d: string) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) / DAY;

export function buildNotifications(s: NotifSource): Notif[] {
  const read = new Set(s.read);
  const today = dayNum(s.today);
  const out: Notif[] = [];
  if (s.renewal) out.push({ ...s.renewal, kind: "abonnement", read: false });

  for (const a of s.applications) {
    if (!a.followUpAt || !ACTIVE.has(a.status)) continue;
    const diff = dayNum(a.followUpAt) - today;
    if (diff > 2) continue;
    const who = `${a.position} — ${a.company}`;
    const title = diff < 0 ? `Relance en retard (${-diff} j)` : diff === 0 ? "Relance à faire aujourd'hui" : `Relance dans ${diff} j`;
    out.push({ key: `relance-${a.id}-${a.followUpAt}`, kind: "relance", title, body: who, href: "/dashboard/suivi", date: a.followUpAt, urgent: diff <= 0, read: false });
  }

  const recent = (iso: string) => today - dayNum(iso.slice(0, 10)) <= RECENT_DAYS;
  for (const c of s.cvs.filter((c) => recent(c.createdAt)).slice(0, 3))
    out.push({ key: `cv-${c.id}`, kind: "cv", title: "CV enregistré", body: c.title, href: `/dashboard/cv?id=${c.id}`, date: c.createdAt, urgent: false, read: false });
  for (const l of s.letters.filter((l) => recent(l.createdAt)).slice(0, 3))
    out.push({ key: `lettre-${l.id}`, kind: "lettre", title: "Lettre enregistrée", body: l.title, href: `/dashboard/lettres/editer?id=${l.id}`, date: l.createdAt, urgent: false, read: false });

  // Dernier score par CV : conseil si le score ATS est faible.
  const seen = new Set<string>();
  for (const r of s.reports) {
    const k = r.cvId ?? r.cvTitle;
    if (seen.has(k)) continue;
    seen.add(k);
    if (r.atsScore >= LOW_ATS) continue;
    out.push({
      key: `ats-${r.id}`, kind: "ats", title: `Score ATS faible : ${r.atsScore}/100`,
      body: `${r.cvTitle} — ${r.tip ?? "Ajoute des mots-clés de l'offre et des résultats chiffrés."}`,
      href: `/dashboard/scores?id=${r.id}`, date: r.createdAt, urgent: false, read: false,
    });
  }

  const rank = (n: Notif) => (n.kind === "abonnement" ? -1 : n.kind === "relance" ? (n.urgent ? 0 : 1) : 2);
  return out
    .map((n) => ({ ...n, read: read.has(n.key) }))
    .sort((a, b) => rank(a) - rank(b) || (rank(a) < 2 && rank(a) >= 0 ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)))
    .slice(0, 20);
}

/** Fusionne les clés lues, en ne gardant que les plus récentes. */
export const mergeRead = (prev: unknown, keys: string[], max = 300) => {
  const xs = Array.isArray(prev) ? prev.filter((x): x is string => typeof x === "string") : [];
  return Array.from(new Set([...keys, ...xs])).slice(0, max);
};
