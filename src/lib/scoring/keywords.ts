import { SKILLS } from "./skills";
import { GENERIC, containsSeq, isStop, stem, stems, tokenPairs } from "./text";

export type Keyword = { term: string; stems: string[]; weight: number; kind: "skill" | "keyword" };

type Tok = { orig: string; norm: string; stem: string; generic: boolean; bonus: number };

const PROFILE_HEAD = /(profil|comp[ée]tences|qualifications?|exigences|requis|savoir|connaissances|aptitudes|qualit[ée]s)/i;
const OTHER_HEAD = /(dossier|candidature|avantages|conditions|date limite|comment postuler|pi[eè]ces)/i;

/** Jetons utiles d'un texte (sans mots vides), avec bonus pour la section « profil / compétences ». */
function usefulTokens(text: string): Tok[] {
  const out: Tok[] = [];
  let bonus = 1;
  for (const line of text.split(/\n+/)) {
    const short = line.trim().length < 70;
    if (short && PROFILE_HEAD.test(line)) bonus = 1.4;
    else if (short && OTHER_HEAD.test(line)) bonus = 0.6;
    for (const p of tokenPairs(line)) {
      if (isStop(p.norm)) continue;
      out.push({ ...p, stem: stem(p.norm), generic: GENERIC.has(p.norm) || GENERIC.has(stem(p.norm)), bonus });
    }
  }
  return out;
}

const DICT = SKILLS.map((term) => ({ term, stems: stems(term) })).filter((d) => d.stems.length);

/**
 * Extrait les mots-clés d'une offre : compétences connues (multi-mots), puis expressions
 * et mots fréquents non génériques. Résultat trié par importance.
 */
export function extractKeywords(text: string, limit = 24): Keyword[] {
  const toks = usefulTokens(text);
  const st = toks.map((t) => t.stem);
  const found: Keyword[] = [];
  const covered = new Set<number>();

  // 1. Compétences du dictionnaire
  const allGeneric = (i: number, len: number) => toks.slice(i, i + len).every((t) => t.generic);
  for (const d of DICT) {
    let n = 0;
    for (let i = 0; i + d.stems.length <= st.length; i++) {
      if (d.stems.every((s, j) => st[i + j] === s) && !allGeneric(i, d.stems.length)) n++;
    }
    if (!n) continue;
    found.push({ term: d.term, stems: d.stems, weight: 2 + n, kind: "skill" });
  }
  // une compétence incluse dans une plus longue et pas plus fréquente est retirée
  const skills = found.filter((k) => !found.some((o) => o !== k && o.stems.length > k.stems.length && containsSeq(o.stems, k.stems) && o.weight >= k.weight));
  for (const k of skills) {
    for (let i = 0; i + k.stems.length <= st.length; i++) {
      if (k.stems.every((s, j) => st[i + j] === s)) for (let j = 0; j < k.stems.length; j++) covered.add(i + j);
    }
  }

  // 2. Expressions de deux mots répétées
  const bi = new Map<string, { n: number; orig: string; stems: string[]; bonus: number }>();
  for (let i = 0; i + 1 < toks.length; i++) {
    const a = toks[i], b = toks[i + 1];
    if (a.generic || b.generic || covered.has(i) || covered.has(i + 1) || a.norm.length < 3 || b.norm.length < 3) continue;
    const key = `${a.stem} ${b.stem}`;
    const cur = bi.get(key) ?? { n: 0, orig: `${a.orig} ${b.orig}`, stems: [a.stem, b.stem], bonus: 1 };
    cur.n++;
    cur.bonus = Math.max(cur.bonus, a.bonus);
    bi.set(key, cur);
  }
  const bigrams: Keyword[] = [...bi.values()].filter((b) => b.n >= 2).map((b) => ({ term: b.orig, stems: b.stems, weight: b.n * 1.2 * b.bonus, kind: "keyword" as const }));
  const biStems = new Set(bigrams.flatMap((b) => b.stems));

  // 3. Mots isolés fréquents
  const uni = new Map<string, { n: number; orig: string; bonus: number }>();
  toks.forEach((t, i) => {
    if (t.generic || covered.has(i) || t.norm.length < 4 || biStems.has(t.stem)) return;
    const cur = uni.get(t.stem) ?? { n: 0, orig: t.orig, bonus: 1 };
    cur.n++;
    cur.bonus = Math.max(cur.bonus, t.bonus);
    uni.set(t.stem, cur);
  });
  const shortText = toks.length < 60;
  const unigrams: Keyword[] = [...uni.entries()]
    .filter(([s, u]) => u.n >= 2 || (u.bonus > 1 && s.length >= 5) || shortText)
    .map(([s, u]) => ({ term: u.orig, stems: [s], weight: u.n * u.bonus, kind: "keyword" as const }));

  const all = [...skills.sort((a, b) => b.weight - a.weight), ...[...bigrams, ...unigrams].sort((a, b) => b.weight - a.weight)];
  const seen = new Set<string>();
  return all.filter((k) => {
    const key = k.stems.join(" ");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, limit);
}

/** Présence d'un mot-clé dans un corpus (racines) : séquence exacte, ou tous les mots présents. */
export function hasKeyword(corpusStems: string[], k: Keyword): boolean {
  if (containsSeq(corpusStems, k.stems)) return true;
  if (k.stems.length > 1) {
    const set = new Set(corpusStems);
    return k.stems.every((s) => set.has(s));
  }
  return false;
}
