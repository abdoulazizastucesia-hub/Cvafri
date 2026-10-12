// Dictionnaires du Scanner d'offre (règles, sans IA) — offres d'Afrique francophone.
import { SKILLS } from "../scoring/skills";

/** Savoir-être : forme canonique -> variantes (normalisées sans accents). */
export const SOFT_SKILLS: Record<string, string[]> = {
  "Rigueur": ["rigueur", "rigoureux", "rigoureuse", "methodique", "minutie", "minutieux"],
  "Travail en équipe": ["travail en equipe", "esprit d equipe", "travailler en equipe", "esprit de groupe"],
  "Autonomie": ["autonomie", "autonome"],
  "Sens de l'organisation": ["sens de l organisation", "organise", "organisee", "capacite d organisation", "bonne organisation"],
  "Communication": ["aisance relationnelle", "sens de la communication", "bonne communication", "qualites relationnelles", "communication orale", "communication ecrite"],
  "Leadership": ["leadership", "meneur", "capacite a diriger", "sens du leadership"],
  "Résistance au stress": ["gestion du stress", "resistance au stress", "travailler sous pression", "travail sous pression", "sous pression"],
  "Disponibilité": ["disponibilite", "disponible", "flexibilite", "horaires flexibles"],
  "Intégrité": ["integrite", "honnetete", "probite", "moralite", "intègre", "integre"],
  "Discrétion": ["discretion", "discret", "discrete", "confidentialite"],
  "Esprit d'analyse": ["esprit d analyse", "capacite d analyse", "esprit analytique", "capacites analytiques", "esprit de synthese"],
  "Adaptabilité": ["adaptabilite", "capacite d adaptation", "s adapter"],
  "Proactivité": ["proactif", "proactive", "proactivite", "sens de l initiative", "esprit d initiative", "dynamique", "dynamisme"],
  "Résolution de problèmes": ["resolution de problemes", "resoudre des problemes"],
  "Sens du service client": ["sens du service", "orientation client", "sens du client"],
  "Ponctualité": ["ponctualite", "ponctuel", "ponctuelle"],
  "Capacité de rédaction": ["capacite redactionnelle", "capacites redactionnelles", "qualites redactionnelles", "aptitudes redactionnelles"],
  "Sens des responsabilités": ["sens des responsabilites", "sens de la responsabilite"],
};

const SOFT_IN_SKILLS = new Set(["travail en équipe", "autonomie", "rigueur", "esprit d'analyse", "esprit d'équipe", "sens de l'organisation", "résolution de problèmes", "gestion du stress", "adaptabilité", "communication écrite", "communication orale", "leadership"]);
const LANGS_IN_SKILLS = new Set(["anglais", "français", "arabe", "espagnol", "portugais"]);

/** Synonymes / abréviations de compétences techniques : variante normalisée -> forme canonique. */
export const HARD_SYNONYMS: Record<string, string> = {
  "ms excel": "Excel", "microsoft excel": "Excel", "tableur": "Excel",
  "ms word": "Word", "microsoft word": "Word", "traitement de texte": "Word",
  "ms office": "Microsoft Office", "suite office": "Microsoft Office", "outils bureautiques": "Microsoft Office", "bureautique": "Microsoft Office",
  "powerbi": "Power BI", "power bi": "Power BI",
  "sage 100": "Sage", "sage saari": "Sage Saari",
  "syscoa": "SYSCOHADA", "syscohada revise": "SYSCOHADA",
  "s e": "suivi-évaluation", "m e": "suivi-évaluation", "monitoring and evaluation": "suivi-évaluation", "monitoring evaluation": "suivi-évaluation", "suivi evaluation": "suivi-évaluation", "suivi et evaluation": "suivi-évaluation", "gestion de projets": "gestion de projet",
  "gestion de projet": "gestion de projet", "project management": "gestion de projet",
  "gestion axee sur les resultats": "gestion axée sur les résultats", "gar": "gestion axée sur les résultats",
  "kobo": "KoboToolbox", "kobo toolbox": "KoboToolbox",
  "nodejs": "Node.js", "node js": "Node.js", "js": "JavaScript", "reactjs": "React", "react js": "React",
  "base de donnees": "SQL", "bases de donnees": "SQL",
  "permis de conduire b": "permis B", "permis categorie b": "permis B",
  "comptabilite ohada": "SYSCOHADA",
  "relation clientele": "relation client", "service clientele": "service client",
  "marketing numerique": "marketing digital",
  "suivi budgetaire": "budget", "rapprochements bancaires": "rapprochement bancaire", "declaration fiscale": "déclarations fiscales", "gestion budgetaire": "budget",
};

export const HARD_SKILLS: string[] = [
  ...SKILLS.filter((s) => !SOFT_IN_SKILLS.has(s.toLowerCase()) && !LANGS_IN_SKILLS.has(s.toLowerCase())),
  "gestion axée sur les résultats", "Sage 100", "Stata", "R", "gestion de caisse", "facturation", "rapprochement bancaire", "déclarations fiscales", "CNSS",
];

export const LANGUAGES: Record<string, string[]> = {
  "Français": ["francais", "french"],
  "Anglais": ["anglais", "english"],
  "Arabe": ["arabe", "arabic"],
  "Espagnol": ["espagnol", "spanish"],
  "Portugais": ["portugais", "portuguese"],
  "Allemand": ["allemand", "german"],
  "Chinois": ["chinois", "mandarin"],
  "Mooré": ["moore", "mossi"],
  "Dioula": ["dioula", "jula"],
  "Fulfuldé": ["fulfulde", "peulh", "peul"],
  "Wolof": ["wolof"],
  "Bambara": ["bambara"],
  "Haoussa": ["haoussa", "hausa"],
  "Swahili": ["swahili", "kiswahili"],
  "Lingala": ["lingala"],
  "Fon": ["fon"],
  "Éwé": ["ewe"],
};

/** Niveaux de langue (normalisés) -> libellé. */
export const LANG_LEVELS: [RegExp, string][] = [
  [/\b(c2|bilingue|langue maternelle|natif|native)\b/, "Courant"],
  [/\b(c1|courant|couramment|parfaite? maitrise|excellente? maitrise|parfaitement|fluent)\b/, "Courant"],
  [/\b(b2|bonne maitrise|tres bon niveau|bon niveau|avance|professionnel|maitrise)\b/, "Avancé"],
  [/\b(b1|intermediaire|correct|connaissances?|notions?|niveau moyen|lu,? ecrit,? parle|pratique)\b/, "Intermédiaire"],
  [/\b(a1|a2|debutant|des notions de)\b/, "Débutant"],
];

/** Pièces du dossier de candidature : libellé -> motifs (normalisés). */
export const DOCUMENTS: [string, RegExp][] = [
  ["CV détaillé", /\b(cv|curriculum vitae?|c\s?v)\b/],
  ["Lettre de motivation", /lettre de motivation|lettre de candidature|lettre manuscrite/],
  ["Demande manuscrite", /demande manuscrite|demande adressee/],
  ["Copies des diplômes", /cop(ie|y)s?\s+(legalisee?s?\s+)?(des|du|de)\s+(diplome|attestation)|diplomes? legalises?|copie legalisee du diplome|copies? des diplomes/],
  ["Attestations de travail", /attestations?\s+de\s+(travail|service|stage|emploi)|certificats? de travail/],
  ["Casier judiciaire", /casier judiciaire|extrait du casier/],
  ["Certificat de nationalité", /certificat de nationalite/],
  ["Acte de naissance", /acte de naissance|extrait de naissance|jugement suppletif/],
  ["Pièce d'identité (CNIB / CNI / passeport)", /\bcnib\b|\bcni\b|carte (nationale )?d identite|piece d identite|passeport/],
  ["Photo d'identité", /photos? d identite/],
  ["Certificat médical", /certificat medical|certificat de visite medicale/],
  ["Références professionnelles", /references professionnelles|\btrois references\b|\b3 references\b|personnes de reference/],
  ["Prétentions salariales", /pretentions? salariales?|pretention salariale/],
  ["Attestation de disponibilité", /attestation de disponibilite/],
];

export const CONTRACTS: [string, RegExp][] = [
  ["CDI", /\bcdi\b|duree indeterminee/],
  ["CDD", /\bcdd\b|duree determinee/],
  ["Stage", /\bstage\b|\bstagiaire\b/],
  ["Consultance", /\bconsultant(e)?\b|\bconsultance\b|termes de reference/],
  ["Volontariat", /volontariat|\bvolontaire\b/],
  ["Freelance", /freelance|\bindependant\b/],
  ["Intérim", /\binterim\b/],
  ["Temps partiel", /temps partiel|mi-temps/],
  ["Alternance", /alternance|apprentissage/],
];

export const CITIES = [
  "Ouagadougou", "Bobo-Dioulasso", "Koudougou", "Ouahigouya", "Banfora", "Kaya", "Tenkodogo", "Fada N'Gourma", "Dédougou", "Dori", "Gaoua", "Ziniaré",
  "Abidjan", "Yamoussoukro", "Bouaké", "San-Pédro", "Dakar", "Thiès", "Saint-Louis", "Bamako", "Sikasso", "Niamey", "Lomé", "Cotonou", "Porto-Novo",
  "Parakou", "Conakry", "Douala", "Yaoundé", "Libreville", "Brazzaville", "Kinshasa", "Lubumbashi", "N'Djamena", "Nouakchott", "Kigali", "Bujumbura",
  "Antananarivo", "Rabat", "Casablanca", "Tunis", "Alger",
];
export const COUNTRIES = [
  "Burkina Faso", "Côte d'Ivoire", "Sénégal", "Mali", "Niger", "Togo", "Bénin", "Guinée", "Cameroun", "Gabon", "Congo", "RDC", "Tchad", "Mauritanie",
  "Rwanda", "Burundi", "Madagascar", "Maroc", "Tunisie", "Algérie",
];
