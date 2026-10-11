import { civ, frag, longDate, sentence, v, type Fields, type Tone } from "./common";

export type EmailType = "CANDIDATURE" | "RELANCE" | "REMERCIEMENT" | "ACCEPTATION" | "REFUS" | "INFORMATION";

export const EMAIL_TYPES: { id: EmailType; label: string; short: string; desc: string }[] = [
  { id: "CANDIDATURE", label: "Envoi de candidature", short: "Candidature", desc: "Accompagner ton CV et ta lettre." },
  { id: "RELANCE", label: "Relance", short: "Relance", desc: "Relancer poliment après quelques jours sans réponse." },
  { id: "REMERCIEMENT", label: "Remerciement après entretien", short: "Remerciement", desc: "Remercier et confirmer ta motivation." },
  { id: "ACCEPTATION", label: "Acceptation d'offre", short: "Acceptation", desc: "Accepter une proposition d'embauche." },
  { id: "REFUS", label: "Refus d'offre", short: "Refus", desc: "Décliner une offre avec élégance." },
  { id: "INFORMATION", label: "Demande d'information", short: "Information", desc: "Poser une question sur un poste ou un recrutement." },
];

export type EmailFieldDef = { key: string; label: string; placeholder?: string; textarea?: boolean; type?: "date" | "email" };

const BASE: EmailFieldDef[] = [
  { key: "to", label: "E-mail du destinataire", placeholder: "recrutement@entreprise.com", type: "email" },
  { key: "civilite", label: "Formule d'appel", placeholder: "Madame, Monsieur (ou Madame Traoré)" },
  { key: "entreprise", label: "Entreprise", placeholder: "Ex. : Wave Sénégal" },
  { key: "poste", label: "Poste", placeholder: "Ex. : Chargé de clientèle" },
];
const SIGN: EmailFieldDef[] = [
  { key: "nom", label: "Ton prénom et nom", placeholder: "Ex. : Awa Ouédraogo" },
  { key: "telephone", label: "Ton téléphone", placeholder: "+226 70 12 34 56" },
];

export const EMAIL_FIELDS: Record<EmailType, EmailFieldDef[]> = {
  CANDIDATURE: [...BASE, { key: "reference", label: "Référence de l'offre", placeholder: "Ex. : CC-2026-04" }, { key: "atout", label: "Ton atout principal", placeholder: "Ex. : 3 ans d'expérience en relation client", textarea: true }, ...SIGN],
  RELANCE: [...BASE, { key: "dateCandidature", label: "Date d'envoi de la candidature", type: "date" }, ...SIGN],
  REMERCIEMENT: [...BASE, { key: "dateEntretien", label: "Date de l'entretien", type: "date" }, { key: "point", label: "Un point marquant de l'échange", placeholder: "Ex. : le projet d'extension à Bobo-Dioulasso", textarea: true }, ...SIGN],
  ACCEPTATION: [...BASE, { key: "dateDebut", label: "Date de prise de fonction", type: "date" }, ...SIGN],
  REFUS: [...BASE, { key: "motif", label: "Motif (facultatif)", placeholder: "Ex. : j'ai accepté une autre proposition", textarea: true }, ...SIGN],
  INFORMATION: [...BASE, { key: "question", label: "Ta question", placeholder: "Ex. : la date limite de dépôt des dossiers", textarea: true }, ...SIGN],
};

export type EmailDoc = { to: string; subject: string; body: string };

/** Génère objet + corps d'un e-mail professionnel (aucune IA). */
// AI_PLUGIN_POINT: personnalisation fine du ton par un modèle de langue.
export function generateEmail(type: EmailType, tone: Tone, f: Fields): EmailDoc {
  const formel = tone === "FORMEL";
  const poste = v(f, "poste") || "………";
  const ent = v(f, "entreprise");
  const hello = formel ? `${civ(f)},` : `Bonjour${v(f, "civilite") ? ` ${v(f, "civilite").replace(/,$/, "")}` : ""},`;
  const bye = formel ? `Je vous prie d'agréer, ${civ(f)}, l'expression de mes salutations distinguées.` : "Bien cordialement,";
  const sign = [v(f, "nom"), v(f, "telephone")].filter(Boolean).join("\n");
  let subject = "";
  const P: string[] = [];

  switch (type) {
    case "CANDIDATURE":
      subject = `Candidature au poste de ${poste}${v(f, "reference") ? ` — réf. ${v(f, "reference")}` : ""}`;
      P.push(sentence(`${formel ? "J'ai l'honneur de vous adresser" : "Je vous adresse"} ma candidature au poste de ${poste}${ent ? ` au sein de ${ent}` : ""}${v(f, "reference") ? ` (réf. ${v(f, "reference")})` : ""}`));
      if (v(f, "atout")) P.push(sentence(`${formel ? "Je me permets de souligner" : "En quelques mots :"} ${frag(v(f, "atout"))}`));
      P.push("Vous trouverez ci-joint mon CV et ma lettre de motivation.");
      P.push(formel ? "Je me tiens à votre disposition pour un entretien à votre convenance." : "Je serais ravi(e) d'échanger avec vous lors d'un entretien.");
      break;
    case "RELANCE":
      subject = `Relance — candidature au poste de ${poste}`;
      P.push(sentence(`${v(f, "dateCandidature") ? `Le ${longDate(v(f, "dateCandidature"))}, je vous ai transmis` : "Je vous ai récemment transmis"} ma candidature au poste de ${poste}${ent ? ` chez ${ent}` : ""}`));
      P.push(formel ? "Je me permets de revenir vers vous afin de savoir si mon dossier a retenu votre attention." : "Je me permets de vous relancer pour savoir où en est le processus de recrutement.");
      P.push("Ce poste m'intéresse toujours vivement et je reste disponible pour tout échange ou information complémentaire.");
      break;
    case "REMERCIEMENT":
      subject = `Merci pour notre entretien — ${poste}`;
      P.push(sentence(`Je vous remercie pour l'entretien ${v(f, "dateEntretien") ? `du ${longDate(v(f, "dateEntretien"))} ` : ""}concernant le poste de ${poste}${ent ? ` chez ${ent}` : ""}`));
      if (v(f, "point")) P.push(sentence(`J'ai particulièrement apprécié notre échange sur ${frag(v(f, "point"))}`));
      P.push("Cet entretien a renforcé ma motivation à rejoindre votre équipe et à contribuer à vos projets.");
      P.push(formel ? "Je reste à votre disposition pour toute information complémentaire." : "N'hésitez pas à revenir vers moi si vous avez besoin d'autres éléments.");
      break;
    case "ACCEPTATION":
      subject = `Acceptation de votre proposition — ${poste}`;
      P.push(sentence(`C'est avec un grand plaisir que j'accepte votre proposition pour le poste de ${poste}${ent ? ` au sein de ${ent}` : ""}`));
      if (v(f, "dateDebut")) P.push(sentence(`Je vous confirme ma prise de fonction le ${longDate(v(f, "dateDebut"))}`));
      P.push("Je vous remercie de la confiance accordée et reste à votre disposition pour les formalités administratives.");
      break;
    case "REFUS":
      subject = `Votre proposition pour le poste de ${poste}`;
      P.push(sentence(`Je vous remercie sincèrement pour votre proposition concernant le poste de ${poste}${ent ? ` chez ${ent}` : ""}`));
      P.push(sentence(`Après mûre réflexion, je suis au regret de ne pas pouvoir y donner suite${v(f, "motif") ? `, ${frag(v(f, "motif"))}` : ""}`));
      P.push("J'ai beaucoup apprécié la qualité de nos échanges et espère que nos chemins se croiseront à nouveau.");
      break;
    case "INFORMATION":
      subject = `Demande d'information — ${v(f, "poste") ? poste : "recrutement"}`;
      P.push(sentence(`Intéressé(e) par ${v(f, "poste") ? `le poste de ${poste}` : "vos opportunités"}${ent ? ` chez ${ent}` : ""}, je me permets de vous contacter pour une précision`));
      P.push(sentence(v(f, "question") ? `Pourriez-vous m'indiquer ${frag(v(f, "question")).replace(/^(m'indiquer|indiquer)\s+/i, "")}` : "Pourriez-vous m'indiquer les modalités de candidature ?").replace(/\.$/, " ?"));
      P.push("Je vous remercie par avance pour votre retour.");
      break;
  }
  const body = [hello, "", ...P.flatMap((p) => [p, ""]), bye, sign ? `\n${sign}` : ""].join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return { to: v(f, "to"), subject, body };
}

export function mailtoHref(d: EmailDoc) {
  return `mailto:${encodeURIComponent(d.to).replace(/%40/g, "@").replace(/%2C/gi, ",")}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}`;
}

export function defaultEmailTitle(type: EmailType, f: Fields) {
  const t = EMAIL_TYPES.find((x) => x.id === type)!.label;
  return `${t}${v(f, "entreprise") ? ` — ${v(f, "entreprise")}` : ""}`.slice(0, 120);
}
