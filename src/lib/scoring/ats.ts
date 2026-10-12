import { isPartialDate, missionsList, type CvData, type CvMode } from "@/components/cv/types";
import { missionsCount, skillsCount, wordCount } from "./corpus";
import { PROFIL_MAX, PROFIL_MIN, templateInfo } from "@/lib/cv-templates";

export type CheckStatus = "pass" | "warn" | "fail";
export type AtsCheck = { id: string; title: string; status: CheckStatus; detail: string; weight: number };
export type AtsResult = { score: number; label: string; checks: AtsCheck[]; improvements: string[]; wordCount: number };

const FACTOR: Record<CheckStatus, number> = { pass: 1, warn: 0.5, fail: 0 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const ACTION = /^(g[ée]r|pilot|coordon|organis|r[ée]alis|r[ée]dig|d[ée]velopp|mett|mis|suiv|suivi|anal|contr[ôo]l|superv|encadr|form|conseil|n[ée]goci|prospect|assur|pr[ée]par|[ée]labor|optimis|am[ée]lior|cr[ée]|conce|planif|accompagn|particip|anim|saisi|effectu|traiti|trait|tenu|tenue|gestion|pilotage|coordination|organisation|r[ée]alisation|r[ée]daction|d[ée]veloppement|mise|analyse|contr[ôo]le|supervision|encadrement|formation|n[ée]gociation|prospection|pr[ée]paration|[ée]laboration|cr[ée]ation|conception|planification|accompagnement|participation|animation|rapprochement|recouvrement|installation|maintenance|audit|[ée]valuation|collecte|vente|accueil|suivi|appui|support)/i;

export function atsLabel(score: number) {
  return score >= 85 ? "Excellent" : score >= 70 ? "Bon" : score >= 50 ? "Optimisable" : "À retravailler";
}

/** Score technique ATS : checklist pondérée (pass = 1, warn = 0,5, fail = 0). */
export function computeAts(cv: CvData, mode: CvMode, now = new Date()): AtsResult {
  const checks: AtsCheck[] = [];
  const add = (id: string, title: string, weight: number, status: CheckStatus, detail: string) => checks.push({ id, title, status, detail, weight });

  // 1. Identité & contact
  const emailOk = EMAIL.test(cv.email.trim());
  const phoneOk = cv.telephone.replace(/\D/g, "").length >= 8;
  add("contact", "Contact", 12, emailOk && phoneOk ? "pass" : emailOk || phoneOk ? "warn" : "fail",
    emailOk && phoneOk ? "E-mail et téléphone valides." : !emailOk && !phoneOk ? "Ajoute un e-mail professionnel valide et un numéro de téléphone." : !emailOk ? "Ajoute un e-mail valide (prenom.nom@…)." : "Ajoute un numéro de téléphone complet (avec indicatif).");
  add("identite", "Nom complet", 5, cv.nom.trim() && cv.prenom.trim() ? "pass" : "fail", cv.nom.trim() && cv.prenom.trim() ? "Nom et prénom renseignés." : "Renseigne ton nom et ton prénom.");
  add("titre", "Titre / poste visé", 6, cv.posteVise.trim() ? "pass" : "fail", cv.posteVise.trim() ? `Titre affiché : « ${cv.posteVise.trim()} ».` : "Ajoute un poste visé : c'est le premier élément lu par les ATS.");

  // 1 bis. Présentation / profil (accroche lue en premier par les recruteurs et les ATS)
  const prof = (cv.profil ?? "").trim().length;
  add("profil", "Présentation / profil", 6, prof >= PROFIL_MIN && prof <= PROFIL_MAX ? "pass" : prof > 0 ? "warn" : "fail",
    !prof ? `Ajoute une courte présentation (${PROFIL_MIN} à ${PROFIL_MAX} caractères) : métier, expérience, points forts, poste visé.`
      : prof < PROFIL_MIN ? `Présentation de ${prof} caractères : développe-la (${PROFIL_MIN} à ${PROFIL_MAX} caractères), avec tes points forts et un résultat chiffré.`
      : prof > PROFIL_MAX ? `Présentation de ${prof} caractères : resserre-la sous ${PROFIL_MAX} caractères (3 à 4 phrases).`
      : `Présentation de ${prof} caractères : longueur idéale.`);

  // 2. Sections
  const hasExp = cv.experiences.some((e) => e.poste.trim() || e.entreprise.trim());
  const hasForm = cv.formations.some((f) => f.diplome.trim() || f.niveau);
  const hasSkills = skillsCount(cv) >= 3;
  const nSec = [hasExp, hasForm, hasSkills].filter(Boolean).length;
  const missing = [!hasExp && "Expériences", !hasForm && "Formation", !hasSkills && "Compétences (3 minimum)"].filter(Boolean).join(", ");
  add("sections", "Sections clés", 15, nSec === 3 ? "pass" : nSec === 2 ? "warn" : "fail", nSec === 3 ? "Expériences, formation et compétences présentes." : `Section(s) manquante(s) : ${missing}.`);

  // 3. Dates
  const dated = [...cv.experiences, ...cv.formations];
  const cur = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const complete = dated.filter((e) => isPartialDate(e.debut) && (e.enCours || isPartialDate(e.fin)) || (!e.debut && isPartialDate(e.fin)));
  const incoherent = dated.filter((e) => (isPartialDate(e.debut) && isPartialDate(e.fin) && e.fin < e.debut) || (isPartialDate(e.debut) && e.debut.slice(0, 7) > cur));
  const ratio = dated.length ? complete.length / dated.length : 0;
  add("dates", "Dates cohérentes", 10,
    !dated.length ? "fail" : incoherent.length ? "fail" : ratio === 1 ? "pass" : ratio >= 0.6 ? "warn" : "fail",
    !dated.length ? "Aucune période renseignée." : incoherent.length ? `${incoherent.length} période(s) incohérente(s) (fin avant début ou date future).` : ratio === 1 ? "Toutes les périodes ont un début et une fin (ou « À ce jour »)." : `${dated.length - complete.length} période(s) incomplète(s) : ajoute début et fin (ou « En cours »).`);

  // 4. Puces exploitables
  const exps = cv.experiences.filter((e) => e.poste.trim() || e.entreprise.trim());
  const withBullets = exps.filter((e) => missionsCount(e.missions) >= 2).length;
  add("puces", "Missions en liste", 10, !exps.length ? "fail" : withBullets === exps.length ? "pass" : withBullets > 0 ? "warn" : "fail",
    !exps.length ? "Ajoute au moins une expérience avec ses missions." : withBullets === exps.length ? "Chaque expérience détaille au moins 2 missions." : `${exps.length - withBullets} expérience(s) avec moins de 2 missions.`);

  // 5. Résultats chiffrés & verbes d'action
  const missions = exps.flatMap((e) => missionsList(e.missions));
  const quantified = missions.filter((m) => /\d/.test(m)).length;
  add("chiffres", "Résultats chiffrés", 6, quantified >= 2 ? "pass" : quantified === 1 ? "warn" : "fail",
    quantified >= 2 ? `${quantified} missions chiffrées.` : "Ajoute des chiffres (volumes, %, montants en FCFA, délais) dans tes missions.");
  const actions = missions.filter((m) => ACTION.test(m.trim())).length;
  add("verbes", "Verbes / noms d'action", 4, !missions.length ? "fail" : actions / missions.length >= 0.6 ? "pass" : actions > 0 ? "warn" : "fail",
    !missions.length ? "Aucune mission à analyser." : `${actions}/${missions.length} missions commencent par une action (Gestion, Rédaction, Pilotage…).`);

  // 6. Mots-clés
  const nSkills = skillsCount(cv);
  add("motscles", "Mots-clés / compétences", 10, nSkills >= 6 ? "pass" : nSkills >= 3 ? "warn" : "fail",
    nSkills >= 6 ? `${nSkills} compétences listées.` : `${nSkills} compétence(s) : vise au moins 6 mots-clés précis (logiciels, méthodes, domaines).`);

  // 7. Longueur
  const wc = wordCount(cv);
  add("longueur", "Longueur", 8, wc >= 180 && wc <= 900 ? "pass" : (wc >= 100 && wc < 180) || (wc > 900 && wc <= 1200) ? "warn" : "fail",
    wc < 180 ? `${wc} mots : CV trop court, détaille tes missions et réalisations.` : wc > 900 ? `${wc} mots : resserre ton CV (1 à 2 pages).` : `${wc} mots : longueur adaptée.`);

  // 8. Langues
  add("langues", "Langues", 4, cv.langues.some((l) => l.nom.trim()) ? "pass" : "warn", cv.langues.some((l) => l.nom.trim()) ? `${cv.langues.filter((l) => l.nom.trim()).length} langue(s) avec niveau.` : "Ajoute tes langues et leur niveau (Français, Anglais, langues nationales…).");

  // 9. Mode : champs discriminatoires / photo
  if (mode === "intl") {
    const bad = [cv.photo && "photo", cv.nationalite.trim() && "nationalité"].filter(Boolean) as string[];
    add("discrimination", "Sans photo ni nationalité", 8, bad.length ? "fail" : "pass",
      bad.length ? `Mode International : retire ${bad.join(" et ")} (elles sont exclues de l'export, mais ne doivent pas figurer dans un CV ATS).` : "Aucun champ discriminatoire (photo, nationalité).");
  } else {
    add("photo", "Photo professionnelle", 4, cv.photo ? "pass" : "warn", cv.photo ? "Photo présente (attendue sur le marché local)." : "En mode Local Afrique, une photo professionnelle est souvent attendue.");
  }

  // 9 bis. Centres d'intérêt : facultatifs, valorisés s'ils restent courts (jamais pénalisants s'ils sont absents).
  const nInt = (cv.interets ?? []).filter((x) => x.trim()).length;
  if (nInt > 0) add("interets", "Centres d'intérêt", 2, nInt <= 6 ? "pass" : "warn",
    nInt <= 6 ? `${nInt} centre(s) d'intérêt : touche personnelle appréciée des recruteurs.` : `${nInt} centres d'intérêt : garde les 4 à 6 plus parlants pour le poste.`);

  // 10. Titres standards (garantis par les modèles CVafri) ; mise en page à colonnes moins sûre pour les ATS.
  const layout = templateInfo(cv.template ?? "moderne").layout;
  add("format", "Format ATS", 4, layout === "single" ? "pass" : "warn",
    layout === "single" ? "Titres de sections standards, texte sélectionnable, une seule colonne." : `Le modèle « ${templateInfo(cv.template).label} » utilise des colonnes : pour les candidatures en ligne, préfère le modèle « Minimal ATS ».`);

  const total = checks.reduce((s, c) => s + c.weight, 0);
  const score = Math.round((checks.reduce((s, c) => s + c.weight * FACTOR[c.status], 0) / total) * 100);
  const improvements = checks
    .filter((c) => c.status !== "pass")
    .sort((a, b) => FACTOR[a.status] - FACTOR[b.status] || b.weight - a.weight)
    .map((c) => c.detail);
  return { score, label: atsLabel(score), checks, improvements, wordCount: wc };
}
