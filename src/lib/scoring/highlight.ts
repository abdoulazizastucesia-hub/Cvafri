import { isStop, stem, stripAccents } from "./text";

export type HlKeyword = { term: string; stems: string[]; present: boolean };
export type Segment = { text: string; kw?: HlKeyword };

/** Découpe un texte d'offre en segments, en marquant les occurrences de mots-clés (racines). */
export function highlightSegments(text: string, keywords: HlKeyword[]): Segment[] {
  const toks: { start: number; end: number; stem: string }[] = [];
  for (const m of text.matchAll(/[\p{L}\p{N}+#.&]+/gu)) {
    let raw = m[0];
    let start = m.index ?? 0;
    const lead = raw.match(/^[.&+]+/)?.[0].length ?? 0;
    raw = raw.slice(lead);
    start += lead;
    raw = raw.replace(/[.&]+$/, "");
    if (!raw) continue;
    const norm = stripAccents(raw.toLowerCase());
    if (isStop(norm)) continue;
    toks.push({ start, end: start + raw.length, stem: stem(norm) });
  }
  const marks: { start: number; end: number; kw: HlKeyword }[] = [];
  const used = new Set<number>();
  const sorted = [...keywords].sort((a, b) => b.stems.length - a.stems.length);
  for (const kw of sorted) {
    if (!kw.stems.length) continue;
    for (let i = 0; i + kw.stems.length <= toks.length; i++) {
      let ok = true;
      for (let j = 0; j < kw.stems.length; j++) if (used.has(i + j) || toks[i + j].stem !== kw.stems[j]) { ok = false; break; }
      if (!ok) continue;
      for (let j = 0; j < kw.stems.length; j++) used.add(i + j);
      marks.push({ start: toks[i].start, end: toks[i + kw.stems.length - 1].end, kw });
    }
  }
  marks.sort((a, b) => a.start - b.start);
  const out: Segment[] = [];
  let pos = 0;
  for (const m of marks) {
    if (m.start > pos) out.push({ text: text.slice(pos, m.start) });
    out.push({ text: text.slice(m.start, m.end), kw: m.kw });
    pos = m.end;
  }
  if (pos < text.length) out.push({ text: text.slice(pos) });
  return out;
}
