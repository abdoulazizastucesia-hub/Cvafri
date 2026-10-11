import { civ, deNom, frag, joinFr, longDate, sentence, splitList, v, type Fields, type Tone } from "./common";

export type LetterType = "MOTIVATION" | "RECOMMANDATION" | "STAGE" | "SPONTANEE";

export const LETTER_TYPES: { id: LetterType; label: string; short: string; desc: string }[] = [
  { id: "MOTIVATION", label: "Lettre de motivation", short: "Motivation", desc: "Répondre à une offre d'emploi précise." },
  { id: "STAGE", label: "Demande de stage", short: "Stage", desc: "Stage académique, de fin d'études ou de perfectionnement." },
  { id: "SPONTANEE", label: "Demande d'emploi spontanée", short: "Spontanée", desc: "Proposer ta candidature sans offre publiée." },
  { id: "RECOMMANDATION", label: "Lettre de recommandation", short: "Recommandation", desc: "Recommander un collaborateur, un stagiaire ou un étudiant." },
];

export type FieldDef = { key: string; label: string; placeholder?: string; textarea?: boolean; type?: "date"; group: string; help?: string };

const SENDER: FieldDef[] = [
  { key: "nom", label: "Prénom et nom", placeholder: "Ex. : Awa Ouédraogo", group: "Expéditeur" },
  { key: "adresse", label: "Adresse", placeholder: "Ex. : Secteur 15, 01 BP 1234", group: "Expéditeur" },
  { key: "ville", label: "Ville, Pays", placeholder: "Ex. : Ouagadougou, Burkina Faso", group: "Expéditeur" },
  { key: "telephone", label: "Téléphone", placeholder: "+226 70 12 34 56", group: "Expéditeur" },
  { key: "email", label: "E-mail", placeholder: "prenom.nom@exemple.com", group: "Expéditeur" },
];
const RECIPIENT: FieldDef[] = [
  { key: "destinataire", label: "Destinataire", placeholder: "Ex. : Monsieur le Directeur des Ressources Humaines", group: "Destinataire" },
  { key: "entreprise", label: "Entreprise / structure", placeholder: "Ex. : Orange Burkina Faso", group: "Destinataire" },
  { key: "adresseDest", label: "Adresse", placeholder: "Ex. : Avenue Kwame Nkrumah, Ouagadougou", group: "Destinataire" },
  { key: "civilite", label: "Formule d'appel", placeholder: "Madame, Monsieur", group: "Destinataire", help: "Ex. : Monsieur le Directeur" },
];
const DATE: FieldDef[] = [
  { key: "lieu", label: "Fait à", placeholder: "Ex. : Ouagadougou", group: "Date" },
  { key: "date", label: "Date", type: "date", group: "Date" },
];

export const LETTER_FIELDS: Record<LetterType, FieldDef[]> = {
  MOTIVATION: [
    ...SENDER, ...RECIPIENT, ...DATE,
    { key: "poste", label: "Poste visé", placeholder: "Ex. : Analyste financier", group: "L'offre" },
    { key: "reference", label: "Référence de l'offre", placeholder: "Ex. : AF-2026-12", group: "L'offre" },
    { key: "source", label: "Où as-tu vu l'offre ?", placeholder: "Ex. : sur LinkedIn / dans Sidwaya", group: "L'offre" },
    { key: "diplome", label: "Diplôme principal", placeholder: "Ex. : Licence en Gestion", group: "Ton profil" },
    { key: "experience", label: "Expérience clé", placeholder: "Ex. : 3 ans comme assistante comptable chez Coris Bank", group: "Ton profil" },
    { key: "competences", label: "Atouts / compétences", placeholder: "Ex. : Sage, fiscalité, reporting", group: "Ton profil" },
    { key: "realisation", label: "Une réalisation chiffrée", placeholder: "Ex. : réduit de 30 % les délais de clôture mensuelle", group: "Ton profil", textarea: true },
    { key: "motivation", label: "Pourquoi cette structure ?", placeholder: "Ex. : son engagement pour l'inclusion financière", group: "Ta motivation", textarea: true },
    { key: "disponibilite", label: "Disponibilité", placeholder: "Ex. : immédiatement", group: "Ta motivation" },
  ],
  STAGE: [
    ...SENDER, ...RECIPIENT, ...DATE,
    { key: "niveau", label: "Niveau d'études actuel", placeholder: "Ex. : Licence 3", group: "Ta formation" },
    { key: "filiere", label: "Filière", placeholder: "Ex. : Finance-Comptabilité", group: "Ta formation" },
    { key: "ecole", label: "Établissement", placeholder: "Ex. : Université Joseph Ki-Zerbo", group: "Ta formation" },
    { key: "typeStage", label: "Type de stage", placeholder: "Ex. : stage académique / de fin de cycle", group: "Le stage" },
    { key: "duree", label: "Durée", placeholder: "Ex. : trois (3) mois", group: "Le stage" },
    { key: "periode", label: "Période", placeholder: "Ex. : à partir du 1er juillet 2026", group: "Le stage" },
    { key: "domaine", label: "Service / domaine souhaité", placeholder: "Ex. : la direction financière", group: "Le stage" },
    { key: "competences", label: "Compétences à mettre en avant", placeholder: "Ex. : Excel, Sage, rigueur", group: "Le stage" },
    { key: "objectif", label: "Ce que tu veux apprendre", placeholder: "Ex. : consolider mes acquis en contrôle de gestion", group: "Le stage", textarea: true },
  ],
  SPONTANEE: [
    ...SENDER, ...RECIPIENT, ...DATE,
    { key: "poste", label: "Poste ou fonction souhaités", placeholder: "Ex. : Assistant administratif", group: "Ta demande" },
    { key: "domaine", label: "Domaine / service", placeholder: "Ex. : l'administration et la logistique", group: "Ta demande" },
    { key: "diplome", label: "Diplôme principal", placeholder: "Ex. : BTS en Secrétariat de direction", group: "Ton profil" },
    { key: "experience", label: "Expérience clé", placeholder: "Ex. : 2 ans d'assistanat dans une ONG", group: "Ton profil" },
    { key: "competences", label: "Atouts / compétences", placeholder: "Ex. : Pack Office, archivage, accueil", group: "Ton profil" },
    { key: "motivation", label: "Pourquoi cette structure ?", placeholder: "Ex. : sa réputation dans le secteur minier", group: "Ta motivation", textarea: true },
    { key: "disponibilite", label: "Disponibilité", placeholder: "Ex. : immédiatement", group: "Ta motivation" },
  ],
  RECOMMANDATION: [
    { key: "nom", label: "Ton prénom et nom (recommandeur)", placeholder: "Ex. : Dr Issa Sawadogo", group: "Recommandeur" },
    { key: "fonction", label: "Ta fonction", placeholder: "Ex. : Directeur financier", group: "Recommandeur" },
    { key: "organisation", label: "Ta structure", placeholder: "Ex. : Coris Bank International", group: "Recommandeur" },
    { key: "telephone", label: "Téléphone", placeholder: "+226 …", group: "Recommandeur" },
    { key: "email", label: "E-mail", placeholder: "…", group: "Recommandeur" },
    { key: "ville", label: "Ville, Pays", placeholder: "Ex. : Ouagadougou, Burkina Faso", group: "Recommandeur" },
    { key: "destinataire", label: "Destinataire", placeholder: "À qui de droit", group: "Destinataire" },
    { key: "civilite", label: "Formule d'appel", placeholder: "Madame, Monsieur", group: "Destinataire" },
    { key: "lieu", label: "Fait à", placeholder: "Ex. : Ouagadougou", group: "Date" },
    { key: "date", label: "Date", type: "date", group: "Date" },
    { key: "candidat", label: "Personne recommandée", placeholder: "Ex. : Mme Awa Ouédraogo", group: "Candidat" },
    { key: "candidatPoste", label: "Poste occupé chez vous", placeholder: "Ex. : assistante comptable", group: "Candidat" },
    { key: "duree", label: "Durée de collaboration", placeholder: "Ex. : de septembre 2022 à ce jour", group: "Candidat" },
    { key: "qualites", label: "Qualités observées", placeholder: "Ex. : rigueur, sens des responsabilités, esprit d'équipe", group: "Candidat" },
    { key: "realisations", label: "Réalisations marquantes", placeholder: "Ex. : mise en place du reporting mensuel", group: "Candidat", textarea: true },
    { key: "posteVise", label: "Poste ou programme visé", placeholder: "Ex. : le poste d'analyste financier", group: "Candidat" },
  ],
};

export type LetterDoc = { sender: string[]; recipient: string[]; placeDate: string; objet: string; salutation: string; paragraphs: string[]; closing: string; signature: string[] };

const lines = (...xs: string[]) => xs.map((x) => x.trim()).filter(Boolean);

/** Génère une lettre complète à partir du modèle, du ton et des champs (aucune IA). */
// AI_PLUGIN_POINT: un modèle de langue pourrait reformuler les paragraphes générés ici.
export function generateLetter(type: LetterType, tone: Tone, f: Fields, now = new Date()): LetterDoc {
  const formel = tone === "FORMEL";
  const c = civ(f);
  const ent = v(f, "entreprise");
  const placeDate = `${v(f, "lieu") || frag(v(f, "ville").split(",")[0] ?? "") || "………"}, le ${longDate(v(f, "date"), now)}`;
  const sender = type === "RECOMMANDATION"
    ? lines(v(f, "nom"), v(f, "fonction"), v(f, "organisation"), v(f, "ville"), v(f, "telephone") && `Tél. : ${v(f, "telephone")}`, v(f, "email"))
    : lines(v(f, "nom"), v(f, "adresse"), v(f, "ville"), v(f, "telephone") && `Tél. : ${v(f, "telephone")}`, v(f, "email"));
  const recipient = type === "RECOMMANDATION" ? lines(v(f, "destinataire") || "À qui de droit") : lines(v(f, "destinataire"), ent, v(f, "adresseDest"));
  const signature = lines(v(f, "nom"), type === "RECOMMANDATION" ? [v(f, "fonction"), v(f, "organisation")].filter(Boolean).join(", ") : "");
  const closingFormel = `Dans l'attente d'une suite favorable, je vous prie d'agréer, ${c}, l'expression de mes salutations distinguées.`;
  const closingStd = "Je vous remercie de l'attention portée à ma demande et vous adresse mes cordiales salutations.";
  const skills = joinFr(splitList(v(f, "competences")).slice(0, 5));
  const P: string[] = [];
  let objet = "";

  if (type === "MOTIVATION") {
    const poste = v(f, "poste") || "………";
    objet = `Candidature au poste de ${poste}${v(f, "reference") ? ` (réf. ${v(f, "reference")})` : ""}`;
    const src = v(f, "source") ? ` parue ${frag(v(f, "source"))}` : "";
    P.push(formel
      ? `Suite à votre offre d'emploi${src}, j'ai l'honneur de solliciter le poste de ${poste}${ent ? ` au sein ${deNom(ent)}` : ""}.`
      : `J'ai découvert avec beaucoup d'intérêt votre offre${src} pour le poste de ${poste}${ent ? ` chez ${ent}` : ""}, et je souhaite vous proposer ma candidature.`);
    if (v(f, "motivation")) P.push(formel ? sentence(`Votre structure retient particulièrement mon attention pour ${frag(v(f, "motivation"))}`) : sentence(`Ce qui me donne envie de vous rejoindre, c'est ${frag(v(f, "motivation"))}`));
    const profil: string[] = [];
    if (v(f, "diplome")) profil.push(`Titulaire d'un diplôme de ${frag(v(f, "diplome")).replace(/^(une?|le|la)\s+/i, "")}`);
    if (v(f, "experience")) profil.push(`${profil.length ? "j'ai acquis" : "J'ai acquis"} une expérience solide : ${frag(v(f, "experience"))}`);
    if (profil.length) P.push(sentence(profil.join(", ")));
    if (skills || v(f, "realisation")) P.push([skills && sentence(`Je maîtrise notamment ${skills}`), v(f, "realisation") && sentence(`À titre d'exemple, j'ai ${frag(v(f, "realisation")).replace(/^j'ai\s+/i, "")}`)].filter(Boolean).join(" "));
    P.push(formel
      ? `${v(f, "disponibilite") ? `Disponible ${frag(v(f, "disponibilite"))}, je` : "Je"} souhaiterais vous exposer plus en détail mes motivations lors d'un entretien.`
      : `${v(f, "disponibilite") ? `Je suis disponible ${frag(v(f, "disponibilite"))} et j'aimerais` : "J'aimerais"} beaucoup échanger avec vous de vive voix sur ce poste.`);
  }

  if (type === "STAGE") {
    const typeStage = frag(v(f, "typeStage")) || "stage";
    objet = `Demande de ${typeStage}${v(f, "filiere") ? ` en ${frag(v(f, "filiere"))}` : ""}`;
    const cursus = [v(f, "niveau"), v(f, "filiere") && `en ${frag(v(f, "filiere"))}`].filter(Boolean).join(" ");
    P.push(formel
      ? sentence(`Actuellement en ${cursus || "formation"}${v(f, "ecole") ? ` à ${frag(v(f, "ecole"))}` : ""}, j'ai l'honneur de solliciter auprès de votre haute bienveillance un ${typeStage}${ent ? ` au sein ${deNom(ent)}` : ""}`)
      : sentence(`Je suis actuellement en ${cursus || "formation"}${v(f, "ecole") ? ` à ${frag(v(f, "ecole"))}` : ""} et je souhaite effectuer un ${typeStage}${ent ? ` chez ${ent}` : ""}`));
    const when = [v(f, "duree") && `d'une durée de ${frag(v(f, "duree"))}`, v(f, "periode") && frag(v(f, "periode"))].filter(Boolean).join(", ");
    if (when || v(f, "domaine")) P.push(sentence(`Ce stage, ${when || "à la période qui vous conviendra"}, se déroulerait idéalement ${v(f, "domaine") ? `au sein de ${frag(v(f, "domaine")).replace(/^(au sein de|dans)\s+/i, "")}` : "dans le service de votre choix"}`));
    if (v(f, "objectif")) P.push(sentence(`Il me permettrait de ${frag(v(f, "objectif")).replace(/^(de|d')\s*/i, "")}`));
    if (skills) P.push(sentence(`Je mettrai à votre service ma motivation ainsi que mes compétences en ${skills}`));
    P.push(formel ? "Vous trouverez ci-joint mon curriculum vitae ; je me tiens à votre entière disposition pour un entretien." : "Vous trouverez mon CV en pièce jointe et je serais ravi(e) d'en discuter avec vous lors d'un entretien.");
  }

  if (type === "SPONTANEE") {
    const poste = v(f, "poste");
    objet = `Candidature spontanée${poste ? ` — ${poste}` : ""}`;
    P.push(formel
      ? sentence(`J'ai l'honneur de vous soumettre ma candidature spontanée${poste ? ` pour un poste de ${frag(poste)}` : ""}${ent ? ` au sein ${deNom(ent)}` : ""}${v(f, "domaine") ? `, dans le domaine de ${frag(v(f, "domaine")).replace(/^(de|du|des|la|l')\s*/i, "")}` : ""}`)
      : sentence(`Je me permets de vous adresser ma candidature spontanée${poste ? ` pour un poste de ${frag(poste)}` : ""}${ent ? ` chez ${ent}` : ""}`));
    if (v(f, "motivation")) P.push(sentence(`${formel ? "Votre structure retient particulièrement mon attention pour" : "Je suis attiré(e) par votre structure pour"} ${frag(v(f, "motivation"))}`));
    const profil = [v(f, "diplome") && `Titulaire d'un diplôme de ${frag(v(f, "diplome")).replace(/^(une?|le|la)\s+/i, "")}`, v(f, "experience") && `fort(e) d'une expérience : ${frag(v(f, "experience"))}`].filter(Boolean).join(", ");
    if (profil) P.push(sentence(profil));
    if (skills) P.push(sentence(`Mes principaux atouts sont ${skills}`));
    P.push(formel
      ? `${v(f, "disponibilite") ? `Disponible ${frag(v(f, "disponibilite"))}, je` : "Je"} serais honoré(e) de pouvoir vous présenter mon parcours lors d'un entretien.`
      : `${v(f, "disponibilite") ? `Disponible ${frag(v(f, "disponibilite"))}, j'aimerais` : "J'aimerais"} vous rencontrer pour en discuter.`);
  }

  if (type === "RECOMMANDATION") {
    const cand = v(f, "candidat") || "………";
    objet = `Lettre de recommandation en faveur de ${cand}`;
    const who = [v(f, "nom") || "………", v(f, "fonction") && frag(v(f, "fonction")), v(f, "organisation") && `${v(f, "fonction") ? "à" : "de"} ${frag(v(f, "organisation"))}`].filter(Boolean);
    P.push(sentence(`${formel ? "Je soussigné(e)" : "Je suis"} ${who[0]}${who.length > 1 ? `, ${who.slice(1).join(" ")}` : ""}, ${formel ? "recommande vivement" : "et je recommande avec plaisir"} ${cand}${v(f, "candidatPoste") ? `, qui a occupé le poste de ${frag(v(f, "candidatPoste"))} au sein de notre structure` : ""}${v(f, "duree") ? ` (${frag(v(f, "duree"))})` : ""}`));
    if (v(f, "qualites")) P.push(sentence(`Au cours de notre collaboration, ${cand} a fait preuve de ${joinFr(splitList(v(f, "qualites")))}`));
    if (v(f, "realisations")) P.push(sentence(`Parmi ses réalisations, je retiens en particulier : ${frag(v(f, "realisations"))}`));
    P.push(sentence(`${formel ? "C'est donc sans réserve que je recommande" : "Je recommande donc sans hésiter"} ${cand}${v(f, "posteVise") ? ` pour ${frag(v(f, "posteVise"))}` : ""}`));
    return {
      sender, recipient, placeDate, objet, salutation: `${c},`, paragraphs: P,
      closing: formel ? `Je reste à votre disposition pour tout renseignement complémentaire et vous prie d'agréer, ${c}, l'expression de ma considération distinguée.` : "Je reste joignable pour tout complément d'information. Bien cordialement,",
      signature,
    };
  }

  return { sender, recipient, placeDate, objet, salutation: `${c},`, paragraphs: P, closing: formel ? closingFormel : closingStd, signature };
}

/** Version texte brut (copie / .txt). */
export function letterToText(d: LetterDoc): string {
  return [
    d.sender.join("\n"), "", d.recipient.map((l) => `\t\t\t\t${l}`).join("\n"), "", `\t\t\t\t${d.placeDate}`, "",
    `Objet : ${d.objet}`, "", d.salutation, "", d.paragraphs.join("\n\n"), "", d.closing, "", d.signature.map((l) => `\t\t\t\t${l}`).join("\n"),
  ].join("\n");
}

export function defaultLetterTitle(type: LetterType, f: Fields) {
  const t = LETTER_TYPES.find((x) => x.id === type)!.short;
  const who = v(f, "entreprise") || v(f, "candidat") || v(f, "poste");
  return `${t}${who ? ` — ${who}` : ""}`.slice(0, 120);
}
