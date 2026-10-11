import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

const cols = [
  { t: "Produit", l: ["Assistant CV", "Scores ATS", "Lettres & e-mails", "Tracker"] },
  { t: "Ressources", l: ["Conseils CV Afrique", "Guide ATS", "Modèles de lettres", "FAQ"] },
  { t: "CVafri", l: ["Connexion", "À propos", "Contact", "Confidentialité"] },
];

export function Footer() {
  return (
    <footer className="noise relative overflow-hidden bg-dark text-white">
      <div className="relative mx-auto max-w-6xl px-6 pb-10 pt-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo dark />
            <p className="mt-4 max-w-xs text-sm text-white/60">Le dossier de candidature complet, conçu pour l&apos;Afrique francophone.</p>
            <Link href="/inscription" className="focus-ring mt-6 inline-flex rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-primary hover:bg-primary-muted">
              Commencer gratuitement
            </Link>
          </div>
          {cols.map((c) => (
            <div key={c.t}>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#C9B2FA]">{c.t}</p>
              <ul className="mt-4 space-y-3 text-sm text-white/70">
                {c.l.map((x) => (
                  <li key={x}><a href={x === "Connexion" ? "/connexion" : "#"} className="focus-ring rounded hover:text-white">{x}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p aria-hidden className="mt-20 select-none font-serif text-[18vw] italic leading-none text-white/[0.06] md:text-[180px]">ta candidature.</p>
        <div className="mt-6 flex flex-col justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row">
          <p>© {new Date().getFullYear()} CVafri · Fait avec soin entre Ouagadougou, Abidjan et Dakar.</p>
          <p className="font-mono">Afrique francophone · FR</p>
        </div>
      </div>
    </footer>
  );
}
