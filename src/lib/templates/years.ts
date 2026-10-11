import { isPartialDate, type Experience } from "@/components/cv/types";

/** « (2 ans) » pour une expérience datée. */
export function experienceYearsLabel(e: Experience, now = new Date()): string {
  if (!isPartialDate(e.debut)) return "";
  const [y, m] = e.debut.split("-").map(Number);
  const end = e.enCours ? [now.getFullYear(), now.getMonth() + 1] : isPartialDate(e.fin) ? e.fin.split("-").map(Number) : null;
  if (!end) return "";
  const months = (end[0] - y) * 12 + (end[1] - m);
  if (months < 1) return "";
  if (months < 12) return `(${months} mois)`;
  const yrs = Math.floor(months / 12);
  return `(${yrs} an${yrs > 1 ? "s" : ""})`;
}
