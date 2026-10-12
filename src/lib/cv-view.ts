// Vue normalisée d'un CV pour les rendus (aperçu HTML, PDF, Word) : mêmes données, même ordre partout.
import { formatPeriod, formationTitle, langueDots, langueLabel, missionsList, skillsList, sortFormations, type CvData, type CvMode } from "@/components/cv/types";
import { cvPalette, type CvPalette } from "@/lib/cv-colors";
import { FONTS, SECTION_LABELS, SIDE_SECTIONS, templateInfo, type SectionId, type TemplateId } from "@/lib/cv-templates";

export type ViewExperience = { id: string; title: string; org: string; period: string; missions: string[] };
export type ViewFormation = { id: string; title: string; place: string; extra: string; period: string };
export type ViewLangue = { id: string; nom: string; label: string; dots: number };
export type ViewInfo = { kind: "nationalite" | "ville" | "email" | "telephone"; label: string; value: string };

export type CvView = {
  template: TemplateId;
  layout: "single" | "sidebar" | "twocol";
  local: boolean;
  pal: CvPalette;
  font: (typeof FONTS)[keyof typeof FONTS];
  photo: string;
  photoRound: boolean;
  name: string;
  role: string;
  profil: string;
  experiences: ViewExperience[];
  formations: ViewFormation[];
  skills: string[];
  langues: ViewLangue[];
  interets: string[];
  infos: ViewInfo[];
  /** Sections visibles, dans l'ordre choisi, non vides. */
  sections: SectionId[];
  main: SectionId[];
  side: SectionId[];
  titles: Record<SectionId, string>;
  /** Aperçu : textes d'exemple tant que la section est vide. */
  placeholders: boolean;
};

const clean = (s: string) => s.trim();

/** Construit la vue. `placeholders` : l'aperçu montre des exemples grisés pour les sections principales vides. */
export function buildCvView(data: CvData, mode: CvMode, opts: { placeholders?: boolean } = {}): CvView {
  const local = mode === "local";
  const ph = !!opts.placeholders;
  const info = templateInfo(data.template);
  const hidden = new Set(data.masquees);
  const experiences = data.experiences.map((e) => ({ id: e.id, title: clean(e.poste), org: [e.entreprise, e.lieu].map(clean).filter(Boolean).join(" — "), period: formatPeriod(e), missions: missionsList(e.missions) }));
  const formations = sortFormations(data.formations).map((f) => ({
    id: f.id, title: formationTitle(f), place: [f.etablissement, f.ville].map(clean).filter(Boolean).join(", "),
    extra: [clean(f.specialite), clean(f.mention) && `Mention ${clean(f.mention)}`].filter(Boolean).join(" — "), period: formatPeriod(f),
  }));
  const skills = skillsList(data.competences);
  const langues = data.langues.filter((l) => clean(l.nom)).map((l) => ({ id: l.id, nom: clean(l.nom), label: langueLabel(l), dots: langueDots(l) }));
  const interets = data.interets.map(clean).filter(Boolean);
  const infos: ViewInfo[] = [];
  if (local && clean(data.nationalite)) infos.push({ kind: "nationalite", label: "Nationalité", value: clean(data.nationalite) });
  if (clean(data.ville)) infos.push({ kind: "ville", label: "Ville", value: clean(data.ville) });
  if (clean(data.email)) infos.push({ kind: "email", label: "E-mail", value: clean(data.email) });
  if (clean(data.telephone)) infos.push({ kind: "telephone", label: "Téléphone", value: clean(data.telephone) });

  const filled: Record<SectionId, boolean> = {
    formations: formations.length > 0 || ph,
    experiences: experiences.length > 0 || ph,
    competences: skills.length > 0 || ph,
    langues: langues.length > 0,
    interets: interets.length > 0,
    infos: infos.length > 0 || ph,
  };
  const sections = data.ordre.filter((id) => !hidden.has(id) && filled[id]);
  const split = info.layout !== "single";
  return {
    template: data.template,
    layout: info.layout,
    local,
    pal: cvPalette(data.couleur),
    font: FONTS[data.police],
    photo: local ? data.photo : "",
    photoRound: data.photoForme !== "carre",
    name: [data.prenom, data.nom].map(clean).filter(Boolean).join(" "),
    role: clean(data.posteVise),
    profil: hidden.has("profil") ? "" : clean(data.profil),
    experiences, formations, skills, langues, interets, infos,
    sections,
    main: split ? sections.filter((s) => !SIDE_SECTIONS.includes(s)) : sections,
    side: split ? sections.filter((s) => SIDE_SECTIONS.includes(s)) : [],
    titles: { ...SECTION_LABELS, infos: local ? "Infos personnelles" : "Contact" },
    placeholders: ph,
  };
}
