import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { InstallApp } from "@/components/pwa/InstallApp";

const cols = [
  { t: "Produit", l: ["Assistant CV", "Scores ATS", "Lettres & e-mails", "Tracker"] },
  { t: "Ressources", l: ["Conseils CV Afrique", "Guide ATS", "Modèles de lettres", "FAQ"] },
  { t: "CVafri", l: ["Connexion", "Tarifs", "Contact", "Mentions légales", "Confidentialité", "CGU / CGV"] },
];

const HREF: Record<string, string> = {
  Connexion: "/connexion",
  Tarifs: "/tarifs",
  Contact: "/contact",
  "Mentions légales": "/mentions-legales",
  Confidentialité: "/confidentialite",
  "CGU / CGV": "/cgu-cgv",
  FAQ: "/tarifs#faq",
};

export function Footer() {
  return (
    <footer className="noise relative overflow-hidden bg-dark text-white">
      <div className="relative mx-auto max-w-6xl px-6 pb-[calc(32px+env(safe-area-inset-bottom))] pt-16 sm:pb-10 sm:pt-20">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div className="col-span-2 md:col-span-1">
            <Logo dark />
            <p className="mt-4 max-w-xs text-sm text-white/60">Le dossier de candidature complet, conçu pour l&apos;Afrique francophone.</p>
            <Link href="/inscription" className="focus-ring mt-6 inline-flex rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-primary hover:bg-primary-muted">
              Commencer gratuitement
            </Link>
            <InstallApp variant="dark" className="mt-3" />
          </div>
          {cols.map((c) => (
            <div key={c.t}>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#C9B2FA]">{c.t}</p>
              <ul className="mt-3 space-y-0 text-[15px] text-white/70 sm:mt-4 sm:space-y-3 sm:text-sm">
                {c.l.map((x) => (
                  <li key={x}><a href={HREF[x] ?? "#"} className="focus-ring inline-flex min-h-[44px] items-center rounded hover:text-white sm:min-h-0">{x}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-16 border-t border-white/10 pt-6 text-[13px] text-white/50 sm:text-xs">
          <p data-testid="footer-copyright">© 2026 CVafri. Tous droits réservés.</p>
        </div>
      </div>
    </footer>
  );
}
