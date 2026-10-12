"use client";

import { motion } from "framer-motion";
import { FileCheck2, Gauge, PackageCheck } from "lucide-react";

const steps = [
  {
    n: "01",
    title: "Construis ton profil",
    desc: "Réponds à l'assistant : expériences, diplômes (Bac, BTS, Licence, Master), langues. Choisis le mode Local ou International.",
    icon: FileCheck2,
    visual: ["Profil", "Expériences", "Formation", "Langues"],
  },
  {
    n: "02",
    title: "Mesure et ajuste",
    desc: "Colle l'offre d'emploi. CVafri calcule ton score technique et ton matching, puis te dit exactement quoi corriger.",
    icon: Gauge,
    visual: ["Technique 88", "Matching 74", "+3 mots-clés", "Titre aligné"],
  },
  {
    n: "03",
    title: "Envoie un dossier complet",
    desc: "CV PDF, lettre, e-mail de candidature et relance : ton pack est prêt. Suis chaque candidature dans le tracker.",
    icon: PackageCheck,
    visual: ["CV.pdf", "Lettre.pdf", "E-mail", "Relance J+7"],
  },
];

export function Protocol() {
  return (
    <section id="protocole" className="relative bg-surface py-16 sm:py-24 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="eyebrow">Comment ça marche</p>
          <h2 className="mt-4 text-[clamp(30px,8.4vw,36px)] font-extrabold leading-tight tracking-[-0.03em] sm:text-5xl">
            Le protocole <span className="font-serif font-normal italic text-primary-soft">CVafri.</span>
          </h2>
        </div>
        <div className="mt-14 space-y-8">
          {steps.map((s, i) => (
            <div key={s.n} className="sticky" style={{ top: 96 + i * 24 }}>
              <motion.article
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                className="grid gap-8 overflow-hidden rounded-3xl border border-line bg-white p-8 shadow-card md:grid-cols-2 md:p-12"
              >
                <div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-sm text-primary-soft">{s.n}</span>
                    <span className="h-px flex-1 bg-line" />
                  </div>
                  <h3 className="mt-6 text-2xl font-bold tracking-tight sm:text-3xl">{s.title}</h3>
                  <p className="mt-3 max-w-md text-ink-secondary">{s.desc}</p>
                </div>
                <div className="relative grid min-h-[200px] place-items-center rounded-2xl bg-gradient-to-br from-primary-muted to-surface p-6">
                  <s.icon className="absolute right-5 top-5 text-primary/30" size={40} />
                  <div className="grid w-full max-w-xs grid-cols-2 gap-3">
                    {s.visual.map((v, j) => (
                      <motion.div
                        key={v}
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 + j * 0.08 }}
                        className="rounded-2xl border border-line bg-white px-3 py-3 text-center font-mono text-xs font-medium text-primary shadow-soft"
                      >
                        {v}
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.article>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
