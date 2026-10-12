// Scanner d'offre — extraction par règles (sans IA) des informations clés d'une offre d'emploi.
// Module pur (client + serveur). Pensé pour les annonces d'Afrique francophone, y compris texte OCR bruité.
import { requiredLevel, requiredYears } from "../scoring/matching";
import { stripAccents } from "../scoring/text";
import { CITIES, CONTRACTS, COUNTRIES, DOCUMENTS, HARD_SKILLS, HARD_SYNONYMS, LANGUAGES, LANG_LEVELS, SOFT_SKILLS } from "./dictionary";

export type OfferLanguage = { nom: string; niveau: string };
export type OfferFields = {
  poste: string;
  entreprise: string;
  lieu: string;
  contrat: string;
  /** AAAA-MM-JJ ou "" */
  dateLimite: string;
  diplome: string;
  /** Années après le BAC (BAC = 0), null si non précisé. */
  niveau: number | null;
  experienceAns: number | null;
  hardSkills: string[];
  softSkills: string[];
  langues: OfferLanguage[];
  documents: string[];
  emails: string[];
  adresse: string;
  lien: string;
  reference: string;
};

export const emptyOffer = (): OfferFields => ({
  poste: "", entreprise: "", lieu: "", contrat: "", dateLimite: "", diplome: "", niveau: null, experienceAns: null,
  hardSkills: [], softSkills: [], langues: [], documents: [], emails: [], adresse: "", lien: "", reference: "",
});

/** Minuscules sans accents, ponctuation -> espaces (pour chercher des expressions). */
export const nz = (s: string) =>
  stripAccents(s.toLowerCase()).replace(/[’'`]/g, " ").replace(/[^a-z0-9+#@.\s]/g, " ").replace(/\.(?![a-z0-9])|(?<![a-z0-9])\./g, " ").replace(/\s+/g, " ").trim();
const has = (hay: string, phrase: string) => hay.includes(` ${nz(phrase)} `);
const clean = (s: string) => s.replace(/\s+/g, " ").replace(/^[\s:–—\-•*·.,;]+|[\s:–—\-•*·,;]+$/g, "").trim();
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const uniq = <T>(a: T[]) => [...new Set(a)];

/** Corrige les erreurs OCR les plus fréquentes sans abîmer le texte normal. */
export function cleanOcr(raw: string): string {
  return raw
    .replace(/\r/g, "")
    .replace(/[\u00A0\u2007\u202F]/g, " ")
    .replace(/[‘’`´]/g, "'")
    .replace(/[“”«»]/g, '"')
    .replace(/(?<=[a-zà-ÿ])[|¦](?=[a-zà-ÿ])/g, "i")
    .replace(/[|¦]/g, "l")
    // « AVlS » -> « AVIS » : l minuscule entre deux majuscules
    .replace(/(?<=[A-Z])l(?=[A-Z])/g, "I")
    // chiffres mal lus dans les dates : l5/1O/2O26 -> 15/10/2026
    .replace(/\b[\dOolI]{1,2}\s*[/.-]\s*[\dOolI]{1,2}\s*[/.-]\s*[\dOolI]{2,4}\b/g, (d) => d.replace(/[Oo]/g, "0").replace(/[lI]/g, "1").replace(/\s+/g, ""))
    // « 0uagadougou » -> « Ouagadougou » (zéro lu à la place d'un O en début de mot)
    .replace(/\b0(?=[a-zà-ÿ]{2,})/g, "O")
    // césures de fin de ligne : « recrute-\nment » -> « recrutement »
    .replace(/([a-zà-ÿ])-\n([a-zà-ÿ])/g, "$1$2")
    // e-mails éclatés : « rh @ exemple . com », « rh(at)exemple.com », « rh[at]exemple[dot]com »
    .replace(/\s*(?:\(at\)|\[at\]|\s@\s|@\s|\s@)\s*/gi, "@")
    .replace(/\s*(?:\(dot\)|\[dot\])\s*/gi, ".")
    .replace(/(@[a-z0-9-]+)\s*\.\s*([a-z]{2,6})\b/gi, "$1.$2")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const MONTHS: Record<string, number> = {
  janvier: 1, fevrier: 2, mars: 3, avril: 4, mai: 5, juin: 6, juillet: 7, aout: 8, septembre: 9, octobre: 10, novembre: 11, decembre: 12,
  janv: 1, fev: 2, avr: 4, juil: 7, sept: 9, oct: 10, nov: 11, dec: 12,
};
const pad = (n: number) => String(n).padStart(2, "0");
function isoDate(d: number, m: number, y: number): string {
  if (y < 100) y += 2000;
  if (m < 1 || m > 12 || d < 1 || d > 31 || y < 2000 || y > 2100) return "";
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCDate() === d ? `${y}-${pad(m)}-${pad(d)}` : "";
}
/** Toutes les dates d'un texte (formats 15/11/2026, 15-11-26, 15 novembre 2026, 1er décembre 2026). */
export function findDates(text: string): { iso: string; index: number }[] {
  const out: { iso: string; index: number }[] = [];
  const n = stripAccents(text.toLowerCase());
  for (const m of n.matchAll(/\b(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(\d{2,4})\b/g)) {
    const iso = isoDate(+m[1], +m[2], +m[3]);
    if (iso) out.push({ iso, index: m.index! });
  }
  for (const m of n.matchAll(/\b(\d{1,2})(?:er)?\s+(janv(?:ier)?|fev(?:rier)?|mars|avr(?:il)?|mai|juin|juil(?:let)?|aout|sept(?:embre)?|oct(?:obre)?|nov(?:embre)?|dec(?:embre)?)\.?\s+(\d{4})\b/g)) {
    const iso = isoDate(+m[1], MONTHS[m[2]], +m[3]);
    if (iso) out.push({ iso, index: m.index! });
  }
  return out.sort((a, b) => a.index - b.index);
}

const DEADLINE_CUE = /(date\s+limite|au\s+plus\s+tard|avant\s+le|jusqu.?au|deadline|cloture|clôture|delai\s+de\s+(depot|reception|soumission)|fin\s+de\s+(depot|reception))/;
function deadline(text: string): string {
  const n = stripAccents(text.toLowerCase());
  const dates = findDates(text);
  for (const m of n.matchAll(new RegExp(DEADLINE_CUE, "g"))) {
    const d = dates.find((x) => x.index >= m.index! && x.index - m.index! < 160);
    if (d) return d.iso;
  }
  return "";
}

const LABEL = (labels: string) => new RegExp(`^\\s*(?:[-•*·]\\s*)?(?:${labels})\\s*(?:du poste|de l.offre|d.affectation|de travail|d.emploi)?\\s*[:：-]\\s*(.+)$`, "im");
const firstLabel = (text: string, labels: string) => {
  const m = LABEL(labels).exec(stripAccentsKeepCase(text));
  if (!m) return "";
  // retrouve la valeur avec ses accents d'origine
  const start = m.index + m[0].length - m[1].length;
  return clean(text.slice(start, start + m[1].length));
};
/** Retire les accents en gardant les longueurs (pour réutiliser les index sur le texte d'origine). */
function stripAccentsKeepCase(s: string) {
  return [...s].map((c) => { const b = stripAccents(c); return b.length === 1 ? b : c; }).join("");
}

function title(text: string): string {
  const v = firstLabel(text, "poste|intitule(?: du poste)?|titre du poste|fonction|emploi|position|job title");
  if (v) return trimTitle(v);
  const t = stripAccentsKeepCase(text);
  const pats = [
    /\brecrute(?:nt)?\b\s*(?::|pour\s+(?:son|sa|ses)\s+[^:\n]{0,60}?)?\s*(?:un|une|des|deux|trois|\(\d+\)|\d+)?\s*(?:\(\d+\)\s*)?(?:\(e\)\s*)?([^\n.]{3,90})/i,
    /avis\s+de\s+(?:recrutement|vacance\s+de\s+poste|appel\s+a\s+candidatures?)\s*(?::|d.un|d.une|pour\s+(?:le\s+poste\s+(?:de|d.)\s*)?|-)?\s*(?:un|une)?\s*(?:\(e\)\s*)?([^\n.]{3,90})/i,
    /offre\s+d.emploi\s*[:-]\s*([^\n.]{3,90})/i,
    /(?:au\s+)?poste\s+(?:de|d.)\s*([^\n.,]{3,80})/i,
  ];
  for (const re of pats) {
    const m = re.exec(t);
    if (m && m[1]) {
      const s = trimTitle(text.slice(m.index + m[0].length - m[1].length, m.index + m[0].length));
      if (s.length >= 3 && !/^(son|sa|ses|le|la|les)\b/i.test(s)) return s;
    }
  }
  return "";
}
function trimTitle(s: string) {
  s = s.replace(/^[^()\n]{0,30}?\b(?:un|une)\s*(?:\(e\))?\s+(?=\S)/i, "");
  return cap(clean(s.replace(/\s+(?:pour|base[e]?|basee|bas[ée]e?|a|à|au|dans|en\s+CD[DI])\s+(?:son|sa|ses|le|la|les|l'|ouagadougou|abidjan|dakar|bamako|lom[ée]|cotonou|niamey|douala|yaound[ée]|un|une|bureau|si[eè]ge|direction|contrat|cd[di]).*$/i, "").replace(/\s*\(h\/f\)|\s*\(f\/h\)|\s*h\/f\b/gi, "").replace(/^(?:d.un|d.une|un|une|des)\s+/i, "")).slice(0, 120));
}

function company(text: string): string {
  const v = firstLabel(text, "entreprise|societe|structure|employeur|organisation|organisme|client|recruteur|institution");
  if (v) return cap(v.replace(/\s+recrute.*$/i, "")).slice(0, 120);
  const t = stripAccentsKeepCase(text);
  const lines = text.split("\n");
  for (const line of lines.slice(0, 12)) {
    const m = /^\s*(?:la\s+soci[eé]t[eé]\s+|l.ong\s+|le\s+cabinet\s+|la\s+banque\s+|le\s+groupe\s+)?([\p{Lu}0-9][\p{L}\d&'’.\- ]{1,60}?)\s+(?:recrute(?:nt)?|lance|recherche|souhaite recruter)\b/iu.exec(line);
    if (m && !/^(avis|offre|nous|on|il|elle|qui)\b/i.test(m[1].trim())) return cleanCompany(m[1]);
  }
  const m2 = /(?:la\s+soci[eé]t[eé]|l.ONG|l.entreprise|le\s+cabinet|le\s+groupe|la\s+banque|l.organisation|le\s+projet)\s+(\p{Lu}[\p{L}\d&'’.\-]*(?:\s+[\p{Lu}0-9][\p{L}\d&'’.\-]*){0,4})/u.exec(text);
  if (m2) return cleanCompany(m2[1]);
  void t;
  return "";
}
const cleanCompany = (s: string) => clean(s.replace(/^(?:la|le|l')\s+/i, "")).slice(0, 120);

function location(text: string): string {
  const v = firstLabel(text, "lieu|localisation|lieu d.affectation|lieu de travail|affectation|ville|zone|base|duty station");
  if (v) return cap(v).slice(0, 120);
  const n = nz(text);
  const m = /(?:base|basee|situe|situee|poste base|affecte|affectee)\s+a\s+([a-z][a-z' -]{2,30})/.exec(n);
  const city = CITIES.find((c) => has(` ${n} `, c)) ?? (m ? CITIES.find((c) => nz(c) === m[1].trim().split(" ")[0]) : undefined);
  const country = COUNTRIES.find((c) => has(` ${n} `, c));
  return [city, country].filter(Boolean).join(", ");
}

function contract(text: string): string {
  const v = firstLabel(text, "type de contrat|contrat|nature du contrat|type d.emploi");
  const n = ` ${nz(v || text)} `;
  for (const [label, re] of CONTRACTS) if (re.test(n)) return label;
  return v ? cap(v).slice(0, 60) : "";
}

function diploma(text: string): string {
  const v = firstLabel(text, "diplome(?:\\s+requis)?|niveau(?:\\s+d.etudes)?(?:\\s+requis)?|formation(?:\\s+requise)?|qualifications?");
  if (v && /bac|licence|master|doctorat|bts|dut|ingenieur|diplome|niveau|cap|bepc|dess|mba/i.test(stripAccents(v))) return v.slice(0, 200);
  for (const line of text.split(/\n|(?<=[.;])\s+/)) {
    const s = stripAccents(line.toLowerCase());
    if (/(etre titulaire|titulaire d|diplome|niveau|minimum).{0,80}(bac|licence|master|doctorat|bts|dut|ingenieur|dess|mba|cap\b|bepc)/.test(s)) return clean(line.replace(/^[-•*·\s]+/, "")).slice(0, 200);
  }
  return "";
}

function phraseHits(n: string, terms: string[]): string[] {
  return terms.filter((t) => { const k = nz(t); return k.length > 1 && n.includes(` ${k} `); });
}
function hardSkills(n: string): string[] {
  const hits = phraseHits(n, HARD_SKILLS);
  for (const [syn, canon] of Object.entries(HARD_SYNONYMS)) if (n.includes(` ${syn} `)) hits.push(canon);
  // garder la forme la plus précise : retire « comptabilité » si « comptabilité générale » est présent
  const canon = (h: string) => HARD_SYNONYMS[nz(h)] ?? HARD_SKILLS.find((s) => nz(s) === nz(h)) ?? h;
  const list = uniq(hits.map(canon));
  const low = list.map((s) => nz(s));
  return list.filter((s, i) => !low.some((o, j) => j !== i && o !== low[i] && o.includes(low[i]) && o.split(" ").length > low[i].split(" ").length)).slice(0, 30);
}
function softSkills(n: string): string[] {
  return Object.entries(SOFT_SKILLS).filter(([, vars]) => vars.some((v) => n.includes(` ${nz(v)} `))).map(([k]) => k);
}
function languages(text: string): OfferLanguage[] {
  const n = nz(text);
  const out: OfferLanguage[] = [];
  for (const [nom, vars] of Object.entries(LANGUAGES)) {
    let idx = -1;
    for (const v of vars) { const i = ` ${n} `.indexOf(` ${v} `); if (i >= 0 && (idx < 0 || i < idx)) idx = i; }
    if (idx < 0) continue;
    // « français » cité seulement comme langue de l'annonce ? on l'accepte s'il y a un contexte « langue / maîtrise / parlé / écrit »
    const clause = clauseOf(text, vars) ?? n.slice(Math.max(0, idx - 70), idx + 70);
    const ctx = nz(clause);
    if (nom === "Français" && !/(maitris|parl|ecri|langue|courant|bilingue|niveau|lu|connaissance)/.test(ctx)) continue;
    let niveau = "";
    for (const [re, lvl] of LANG_LEVELS) if (re.test(ctx)) { niveau = lvl; break; }
    out.push({ nom, niveau: niveau || "Non précisé" });
  }
  return out;
}
/** Proposition (entre ; . ou retour ligne) qui cite la langue. */
function clauseOf(text: string, vars: string[]): string | null {
  for (const c of stripAccents(text.toLowerCase()).split(/[;\n]|\.(?!\d)/)) {
    const k = ` ${nz(c)} `;
    if (vars.some((v) => k.includes(` ${v} `))) return c;
  }
  return null;
}
/** Texte utile pour les compétences : sans l'en-tête « avis de recrutement », ni la section dossier/candidature, ni les e-mails. */
function skillsText(text: string) {
  const cut = stripAccents(text.toLowerCase()).search(/\n\s*(dossiers?\s+de\s+candidature|pi[eè]ces\s+a\s+fournir|composition\s+du\s+dossier|comment\s+postuler|modalites\s+de\s+candidature)/);
  const t = cut > 0 ? text.slice(0, cut) : text;
  return t.replace(/avis\s+de\s+recrutement|avis\s+de\s+vacance|recrute(?:nt)?\b|direct(?:eur|rice|ion)\s+des\s+ressources\s+humaines/gi, " ").replace(/\S+@\S+/g, " ");
}
function documents(text: string): string[] {
  const n = ` ${nz(text)} `;
  return DOCUMENTS.filter(([, re]) => re.test(n)).map(([l]) => l);
}
function emails(text: string): string[] {
  return uniq([...text.matchAll(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g)].map((m) => m[0].replace(/\.$/, "").toLowerCase())).slice(0, 5);
}
function address(text: string): string {
  const v = firstLabel(text, "adresse|depot des dossiers|lieu de depot");
  if (v && !/@/.test(v)) return v.slice(0, 200);
  const m = /(?:d[ée]pos(?:[ée]e?s?|er)|envoy(?:[ée]e?s?|er)|adress(?:[ée]e?s?|er))\s+(?:sous pli ferm[ée]\s+)?(?:au|a|à|a l'adresse|à l'adresse)\s+([^\n]{8,160})/i.exec(text);
  if (m && !/@/.test(m[1])) return clean(m[1].replace(/\s+(?:au plus tard|avant le|jusqu).*/i, "")).slice(0, 200);
  return "";
}
function link(text: string) {
  return /https?:\/\/[^\s)>\]]+/i.exec(text)?.[0].replace(/[.,;]$/, "") ?? "";
}
function reference(text: string) {
  const m = /\b(?:r[ée]f(?:[ée]rence)?|ref)\.?\s*(?:de l.offre|du poste|de l.avis|n[°o])?\s*[:#n°]*\s*([A-Z0-9][A-Z0-9/_.-]{2,30})/i.exec(text);
  return m ? m[1].replace(/[.,;]$/, "") : "";
}

const LEVEL_NAME = (r: number | null) => (r === null ? "" : r >= 8 ? "Doctorat" : r >= 5 ? `Bac+${r}` : r >= 2 ? `Bac+${r}` : r === 0 ? "BAC" : "");

/** Retire une étiquette courte en tête (« Profil : », « Prof1l : »…) si elle ne contient pas elle-même le diplôme. */
function stripLabel(s: string) {
  const m = /^([^:\n]{1,30}):\s*(.+)$/.exec(s);
  if (!m || /bac|licence|master|doctorat|bts|dut|ing[ée]nieur|dipl[oô]me|niveau/i.test(m[1])) return s;
  return m[2];
}

/** Extraction complète d'une offre. */
export function extractOffer(raw: string): OfferFields {
  const text = cleanOcr(raw).slice(0, 20000);
  const n = ` ${nz(skillsText(text))} `;
  const diplome = cap(stripLabel(diploma(text)).replace(/^[-•*·]\s*/, ""));
  const niveau = requiredLevel(diplome || text);
  return {
    poste: title(text),
    entreprise: company(text),
    lieu: location(text),
    contrat: contract(text),
    dateLimite: deadline(text),
    diplome: diplome || LEVEL_NAME(niveau),
    niveau,
    experienceAns: requiredYears(text),
    hardSkills: hardSkills(n),
    softSkills: softSkills(n),
    langues: languages(text),
    documents: documents(text),
    emails: emails(text),
    adresse: address(text),
    lien: link(text),
    reference: reference(text),
  };
}

/** Recompose un texte d'offre à partir des champs (sert au calcul de correspondance après édition). */
export function fieldsToText(f: OfferFields): string {
  return [
    f.poste, f.entreprise, f.lieu, f.contrat, f.diplome,
    f.experienceAns != null ? `${f.experienceAns} ans d'expérience` : "",
    "Compétences : " + f.hardSkills.join(", "),
    "Qualités : " + f.softSkills.join(", "),
    "Langues : " + f.langues.map((l) => `${l.nom} ${l.niveau}`).join(", "),
  ].filter(Boolean).join("\n");
}
