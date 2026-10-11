"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Briefcase, GraduationCap, Languages, Mail, MapPin, Phone, Star, UserRound } from "lucide-react";
import { LevelDots } from "./CvEntryEditors";
import { formatPeriod, formationTitle, langueDots, langueLabel, missionsList, skillsList, sortFormations, type CvData, type CvMode } from "./types";

const or = (v: string, fallback: string) => (v.trim() ? v : fallback);
const Placeholder = ({ children }: { children: React.ReactNode }) => <span className="text-ink-secondary/70">{children}</span>;

/** Aperçu en direct du CV (modèle « Violet » V1). */
export function CvPreview({ data, mode }: { data: CvData; mode: CvMode }) {
  const fullName = [data.prenom, data.nom].filter((s) => s.trim()).join(" ");
  const skills = skillsList(data.competences);
  const chips = skills.length ? skills : ["Compétence 1", "Compétence 2", "Compétence 3", "Compétence 4", "Compétence 5"];
  const formations = sortFormations(data.formations);
  const langues = data.langues.filter((l) => l.nom.trim());

  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-[0_10px_40px_-12px_rgba(76,47,175,0.35),0_1px_3px_rgba(15,18,56,0.06)]">
      {/* En-tête violet à bord courbe */}
      <div className="relative bg-[linear-gradient(135deg,#6E4CE0,#5F3FD9)] px-6 pb-9 pt-3 text-center text-white">
        <AnimatePresence initial={false}>
          {mode === "local" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.6, height: 0 }}
              animate={{ opacity: 1, scale: 1, height: 70 }}
              exit={{ opacity: 0, scale: 0.6, height: 0 }}
              className="mx-auto mb-1.5 grid w-[70px] place-items-center"
            >
              <span className="grid h-[70px] w-[70px] place-items-center overflow-hidden rounded-full border-[3px] border-white bg-[#E9E6F2]">
                {data.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={data.photo} alt="" className="h-full w-full object-cover" />
                ) : (
                  <UserRound size={58} className="mt-4 fill-[#B9B5C9] text-[#B9B5C9]" />
                )}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
        <p className="text-[21px] font-semibold uppercase tracking-[0.04em]">{or(fullName, "Votre prénom nom")}</p>
        <p className="mt-0.5 text-[12px] font-medium uppercase tracking-[0.25em] text-white/90">{or(data.posteVise, "Poste visé")}</p>
        <span className="mx-auto mt-2 block h-[2px] w-10 rounded bg-white/80" />
        <svg aria-hidden viewBox="0 0 400 40" preserveAspectRatio="none" className="absolute -bottom-px left-0 h-8 w-full">
          <path d="M0 40 L0 30 C 150 40, 300 30, 400 0 L400 40 Z" fill="#fff" />
        </svg>
      </div>

      <div className="space-y-2.5 px-4 pb-4 pt-1 text-[11px] leading-snug text-ink" data-testid="cv-preview">
        <Section icon={GraduationCap} title="Formation">
          {formations.length === 0 ? (
            <>
              <p className="font-semibold"><Placeholder>Diplôme / Titre du diplôme</Placeholder></p>
              <p><Placeholder>Établissement · 20XX – 20XX</Placeholder></p>
            </>
          ) : (
            <div className="space-y-2">
              {formations.map((f) => (
                <div key={f.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-semibold">{formationTitle(f) || <Placeholder>Diplôme</Placeholder>}</p>
                    <p className="shrink-0 text-[10px] font-medium text-primary-deep">{formatPeriod(f, true)}</p>
                  </div>
                  <p className="text-ink-body/80">{[f.etablissement, f.ville].filter(Boolean).join(", ")}</p>
                  {(f.specialite || f.mention) && <p className="text-ink-body/80">{[f.specialite, f.mention && `Mention ${f.mention}`].filter(Boolean).join(" — ")}</p>}
                </div>
              ))}
            </div>
          )}
        </Section>
        <Section icon={Briefcase} title="Expériences professionnelles">
          {data.experiences.length === 0 ? (
            <>
              <p className="font-semibold"><Placeholder>Intitulé du poste</Placeholder></p>
              <ul className="mt-0.5 list-disc pl-4 text-ink-secondary/70">
                <li>Réalisation de missions et responsabilités clés</li>
                <li>Résultats et impacts obtenus</li>
              </ul>
            </>
          ) : (
            <div className="space-y-2">
              {data.experiences.map((e) => (
                <div key={e.id}>
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="font-semibold">{e.poste || <Placeholder>Intitulé du poste</Placeholder>}</p>
                    <p className="shrink-0 text-[10px] font-medium text-primary-deep">{formatPeriod(e, true)}</p>
                  </div>
                  <p className="text-ink-body/80">{[e.entreprise, e.lieu].filter(Boolean).join(" — ")}</p>
                  {missionsList(e.missions).length > 0 && (
                    <ul className="mt-0.5 list-disc pl-4">
                      {missionsList(e.missions).map((b, i) => <li key={i}>{b}</li>)}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          )}
        </Section>
        <Section icon={Star} title="Compétences clés">
          <div className="flex flex-wrap gap-1.5">
            {chips.map((c, i) => (
              <span key={i} className="rounded bg-primary-muted px-2 py-0.5 text-[9.5px] font-medium text-primary-deep">{c}</span>
            ))}
          </div>
        </Section>
        {langues.length > 0 && (
          <Section icon={Languages} title="Langues">
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
              {langues.map((l) => (
                <li key={l.id} className="flex items-center justify-between gap-2" data-testid="preview-langue">
                  <span className="min-w-0"><b className="font-semibold">{l.nom}</b> <span className="text-[9.5px] text-ink-secondary">{langueLabel(l)}</span></span>
                  <LevelDots n={langueDots(l)} />
                </li>
              ))}
            </ul>
          </Section>
        )}
        <Section icon={UserRound} title="Infos personnelles" last>
          <div className="space-y-1">
            {mode === "local" ? (
              <p className="flex items-start gap-2"><MapPin size={13} className="mt-0.5 shrink-0 text-primary-deep" /><span><b className="font-semibold">Nationalité :</b> {or(data.nationalite, "Votre nationalité")}<br />{or(data.ville, "Ville, Pays")}</span></p>
            ) : (
              <p className="flex items-center gap-2"><MapPin size={13} className="shrink-0 text-primary-deep" />{or(data.ville, "Ville, Pays")}</p>
            )}
            <p className="flex items-center gap-2"><Mail size={13} className="shrink-0 text-primary-deep" /><span><b className="font-semibold">Email :</b> {or(data.email, "votre.email@exemple.com")}</span></p>
            {data.telephone.trim() && <p className="flex items-center gap-2"><Phone size={13} className="shrink-0 text-primary-deep" />{data.telephone}</p>}
          </div>
        </Section>
      </div>
    </div>
  );
}

function Section({ icon: Icon, title, children, last }: { icon: typeof Star; title: string; children: React.ReactNode; last?: boolean }) {
  return (
    <section className={last ? "" : "border-b border-[#EEEBF3] pb-2.5"}>
      <div className="flex gap-2.5">
        <Icon size={17} className="mt-px shrink-0 fill-primary-deep/10 text-primary-deep" />
        <div className="min-w-0 flex-1">
          <h3 className="mb-1.5 text-[11.5px] font-bold uppercase tracking-wide text-primary-deep">{title}</h3>
          {children}
        </div>
      </div>
    </section>
  );
}
