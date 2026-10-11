// Traitement de texte français pour le scoring : normalisation, mots vides, racinisation simple.

export function stripAccents(s: string) {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/** Minuscules, sans accents ; conserve + # . / & internes (c++, c#, node.js, s&e). */
export function normalize(s: string) {
  return stripAccents(s.toLowerCase())
    .replace(/[’'`]/g, " ")
    .replace(/[^a-z0-9+#.&/\s-]/g, " ")
    .replace(/(^|\s)[-./&]+|[-./&]+(?=\s|$)/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const STOP = `a ai aie aient aies ait alors as au aucun aucune aupres auquel aura aurai auraient aurais aurait auras aurez auriez aurions aurons auront aussi autre autres aux auxquelles auxquels avaient avais avait avant avec avez aviez avions avoir avons ayant ayez ayons bon c ca car ce ceci cela celle celles celui cependant certain certaine certaines certains ces cet cette ceux chacun chacune chaque chez ci comme comment d dans de des desquelles desquels dessous dessus deux devant doit doivent donc dont du duquel durant e elle elles en encore entre es est et etaient etais etait etant etat ete etes etiez etions etre eu eue eues eurent eus eusse eut eux fait faire fois font hors i il ils j je jusqu jusque l la laquelle le lequel les lesquelles lesquels leur leurs lors lorsque lui m ma mais me meme memes mes moi moins mon n ne ni nos notre nous on ont or ou par parce pas peu peut peuvent plus pour pourquoi puis qu quand que quel quelle quelles quels qui quoi s sa sans se sera serait ses seront si sien soi soient sois soit sommes son sont sous soyez soyons suis sur t ta tandis te tel telle telles tels tes toi ton tous tout toute toutes tres tu un une unes uns v va vers voici voila vos votre vous vu y
the and or of to in for with on at by from as is are be an this that will you your we our their it its have has
etc via afin ainsi selon tout toute toutes tous bien tres plus moins deja egalement notamment surtout autres dont chez lors pendant depuis`;

/** Mots vides français (+ quelques mots anglais courants). */
export const STOPWORDS = new Set(STOP.split(/\s+/).filter(Boolean));

/** Vocabulaire générique d'offre d'emploi, sans valeur discriminante. */
export const GENERIC = new Set(
  `poste postes candidat candidate candidats candidature candidatures profil profils mission missions entreprise societe structure organisation recrute recrutement recherche recherchons cherche offre offres emploi cdi cdd contrat lieu date dossier dossiers envoyer adresser email mail cv lettre motivation h f homme femme description principales principale taches tache activites activite responsabilites responsabilite requis requise requises exige exigee exigees souhaite souhaitee souhaitees qualifications qualification competences competence experience experiences ans an annee annees minimum moins niveau diplome diplomes formation bonne bonnes excellent excellente capacite capacites aptitude aptitudes sens etre avoir sera seront assurer assure participer contribuer travail travailler equipe sein cadre aupres janvier fevrier mars avril mai juin juillet aout septembre octobre novembre decembre ouagadougou abidjan dakar bamako lome cotonou niamey conakry douala yaounde libreville burkina faso cote ivoire senegal mali togo benin niger guinee cameroun gabon congo afrique pays ville region salaire remuneration avantages interesse interessee interesses merci prière priere joindre jointe date limite depot master licence bac doctorat bts dut maitrise maitriser avance avancee courant courante charge chargee superviseur supervision coordinateur rattache sous excellentes bonne connaissance connaissances niveau h/f nombre plusieurs domaine domaines similaire similaires idealement atout atouts burkinabe burkinabes ivoirien ivoirienne senegalais senegalaise malien malienne togolais togolaise beninois beninoise nigerien nigerienne guineen guineenne camerounais camerounaise gabonais gabonaise congolais congolaise africain africaine national nationale`.split(/\s+/)
);

/** Racinisation française simplifiée (suffixes courants, pluriels). */
export function stem(word: string): string {
  let w = word;
  if (w.length <= 3 || /[0-9+#]/.test(w)) return w;
  const suffixes = [
    "issements", "issement", "ations", "ation", "atrices", "atrice", "ateurs", "ateur", "ements", "ement", "ments", "ment",
    "ances", "ance", "ences", "ence", "ites", "ite", "ives", "ive", "ifs", "if", "euses", "euse", "eurs", "eur", "iques", "ique",
    "ismes", "isme", "istes", "iste", "ables", "able", "ibles", "ible", "elles", "elle", "ieres", "iere", "iers", "ier",
    "iennes", "ienne", "iens", "ien", "aux", "ees", "ee", "es", "er", "ez", "s", "x", "e",
  ];
  for (const suf of suffixes) {
    if (w.endsWith(suf) && w.length - suf.length >= 4) {
      w = w.slice(0, -suf.length);
      break;
    }
  }
  return w;
}

export function tokenize(s: string): string[] {
  return tokenPairs(s).map((p) => p.norm);
}

/** Jetons alignés : forme d'origine (minuscules, accents conservés) + forme normalisée. */
export function tokenPairs(s: string): { orig: string; norm: string }[] {
  return s
    .toLowerCase()
    .replace(/[’'`]/g, " ")
    .replace(/[^\p{L}\p{N}+#.&/\s-]/gu, " ")
    .split(/[\s/-]+/)
    .map((t) => t.replace(/^[.&+]+|[.&]+$/g, ""))
    .filter(Boolean)
    .map((orig) => ({ orig, norm: stripAccents(orig) }));
}

export const isStop = (t: string) => STOPWORDS.has(t) || t.length < 2 || /^\d+$/.test(t);

/** Jetons utiles racinisés (sans mots vides). */
export function stems(s: string): string[] {
  return tokenize(s).filter((t) => !isStop(t)).map(stem);
}

/** Vrai si la séquence de racines `needle` apparaît (consécutivement) dans `hay`. */
export function containsSeq(hay: string[], needle: string[]): boolean {
  if (!needle.length) return false;
  outer: for (let i = 0; i + needle.length <= hay.length; i++) {
    for (let j = 0; j < needle.length; j++) if (hay[i + j] !== needle[j]) continue outer;
    return true;
  }
  return false;
}
