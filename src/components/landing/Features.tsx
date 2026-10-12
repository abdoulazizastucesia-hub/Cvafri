import { Reveal } from "@/components/ui/Reveal";
import { ArtifactWizard } from "./ArtifactWizard";
import { ArtifactScore } from "./ArtifactScore";
import { ArtifactDocs } from "./ArtifactDocs";

const items = [
  { n: "01", title: "CV guidé + PDF ATS", desc: "Un assistant pas-à-pas, en mode Local Afrique ou International ATS-strict.", C: ArtifactWizard },
  { n: "02", title: "Scores duals", desc: "Checklist technique ATS et matching CV ↔ offre, expliqués en français.", C: ArtifactScore },
  { n: "03", title: "Dossier complet", desc: "Lettres, demandes de stage et e-mails pro générés depuis ton profil.", C: ArtifactDocs },
];

export function Features() {
  return (
    <section id="fonctionnalites" className="relative bg-white py-16 sm:py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <Reveal className="max-w-2xl">
          <p className="eyebrow">Fonctionnalités</p>
          <h2 className="mt-4 text-[clamp(30px,8.4vw,36px)] font-extrabold leading-tight tracking-[-0.03em] sm:text-5xl">
            Trois instruments, <span className="font-serif font-normal italic text-primary-soft">un seul dossier.</span>
          </h2>
          <p className="mt-4 text-ink-secondary">Touche, clique, essaie : ces aperçus fonctionnent vraiment.</p>
        </Reveal>
        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {items.map(({ n, title, desc, C }, i) => (
            <Reveal key={n} delay={i * 0.1}>
              <article className="group flex h-full flex-col rounded-3xl border border-line bg-surface p-6 transition-shadow hover:shadow-card">
                <div className="flex items-baseline justify-between">
                  <h3 className="text-lg font-bold">{title}</h3>
                  <span className="font-mono text-xs text-primary-soft">{n}</span>
                </div>
                <p className="mt-1 text-sm text-ink-secondary">{desc}</p>
                <div className="mt-6 min-h-[380px] flex-1">
                  <C />
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
