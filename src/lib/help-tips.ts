// Astuces contextuelles du panneau « Aide rapide » (header).
export type HelpContext = { title: string; tips: string[] };

const CTX: { match: (p: string) => boolean; ctx: HelpContext }[] = [
  { match: (p) => p.startsWith("/dashboard/cv") || p.startsWith("/dashboard/mes-cv"), ctx: { title: "Astuces CV", tips: [
    "Commence chaque expérience par un verbe d'action : « Géré », « Piloté », « Réduit »…",
    "Chiffre tes résultats (budget, nombre de clients, % de hausse) : les recruteurs les repèrent en 6 secondes.",
    "Reprends l'intitulé exact du poste visé : les logiciels ATS le comparent à l'offre.",
    "Évite tableaux et colonnes dans la version envoyée en ligne ; exporte aussi en Word pour les portails.",
  ] } },
  { match: (p) => p.startsWith("/dashboard/scores"), ctx: { title: "Améliorer ton score ATS", tips: [
    "Colle l'offre complète : le score de correspondance repose sur ses mots-clés.",
    "Ajoute les compétences manquantes que tu maîtrises vraiment, dans tes expériences et pas seulement en liste.",
    "Utilise des titres de sections standards : Expérience, Formation, Compétences, Langues.",
    "Vise 70/100 ou plus avant d'envoyer ta candidature.",
  ] } },
  { match: (p) => p.startsWith("/dashboard/adapter"), ctx: { title: "Adapter à une offre", tips: [
    "Une offre = une version de CV : garde ton CV de base intact et crée une copie ciblée.",
    "Place les 3 mots-clés principaux de l'offre dans ton titre et ton accroche.",
    "Ne copie pas l'offre mot pour mot : reformule avec tes propres réalisations.",
  ] } },
  { match: (p) => p.startsWith("/dashboard/lettres"), ctx: { title: "Astuces lettre", tips: [
    "Une page maximum : 3 paragraphes (toi, eux, nous) suffisent.",
    "Cite l'entreprise et le poste dès la première phrase.",
    "Termine par une demande d'entretien claire et une formule de politesse adaptée.",
  ] } },
  { match: (p) => p.startsWith("/dashboard/emails"), ctx: { title: "Astuces e-mail", tips: [
    "Objet précis : « Candidature — [Poste] — [Prénom Nom] ».",
    "Corps court (5 à 8 lignes) ; CV et lettre en pièces jointes, en PDF nommés proprement.",
    "Relance poliment après 7 à 10 jours sans réponse.",
  ] } },
  { match: (p) => p.startsWith("/dashboard/suivi"), ctx: { title: "Suivre tes candidatures", tips: [
    "Renseigne une date de relance pour chaque candidature envoyée : la cloche te prévient.",
    "Déplace la carte en « Entretien » dès qu'on te contacte pour garder une vue claire.",
    "Note le nom du recruteur et la date d'envoi dans les notes de la carte.",
  ] } },
  { match: (p) => p.startsWith("/dashboard/checklist"), ctx: { title: "Dossier complet", tips: [
    "Scanne tes diplômes et pièces d'identité en PDF lisible (300 dpi).",
    "Vérifie la date de validité du casier judiciaire (souvent moins de 3 mois).",
    "Fais légaliser les copies demandées à l'avance : cela prend parfois plusieurs jours.",
  ] } },
];

const DEFAULT: HelpContext = { title: "Bien démarrer", tips: [
  "Crée ton CV avec l'assistant : les champs obligatoires sont marqués d'un astérisque rouge.",
  "Calcule ton score ATS puis adapte ton CV à chaque offre avant d'envoyer.",
  "Ajoute tes candidatures au tracker pour ne rater aucune relance.",
] };

export const helpFor = (path: string): HelpContext => CTX.find((c) => c.match(path))?.ctx ?? DEFAULT;
