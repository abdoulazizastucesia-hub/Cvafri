import "server-only";
import {
  AlignmentType, BorderStyle, Document, ExternalHyperlink, HeadingLevel, ImageRun, Packer, Paragraph, ShadingType, TabStopType, TextRun,
  type IParagraphOptions, type ParagraphChild,
} from "docx";
import { bare, cvPalette } from "@/lib/cv-colors";
import { formatPeriod, formationTitle, langueDots, langueLabel, missionsList, skillsList, sortFormations, type CvData, type CvMode } from "@/components/cv/types";
import { LETTER_TYPES, generateLetter, type LetterDoc, type LetterType } from "@/lib/templates/letters";
import { EMAIL_TYPES, generateEmail, type EmailDoc, type EmailType } from "@/lib/templates/emails";
import type { Fields, Tone } from "@/lib/templates/common";

// Charte CVafri (hex sans #)
const VIOLET = "6236E8";
const DEEP = "4C2FAF";
const INK = "0F1238";
const MUTED = "4B4E63";
const FONT = "Calibri";

// A4, marges 2 cm ; largeur utile pour les tabulations à droite
const PAGE = { width: 11906, height: 16838 };
const MARGIN = 1134;
const RIGHT_TAB = PAGE.width - 2 * MARGIN;

const makeStyles = (accent = VIOLET, deep = DEEP) => ({
  default: { document: { run: { font: FONT, size: 21, color: INK }, paragraph: { spacing: { after: 40, line: 276 } } } },
  paragraphStyles: [
    { id: "Title", name: "Title", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 44, bold: true, color: deep }, paragraph: { spacing: { after: 40 } } },
    { id: "Subtitle", name: "Subtitle", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 24, color: accent, allCaps: true }, paragraph: { spacing: { after: 80 } } },
    {
      id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
      run: { font: FONT, size: 24, bold: true, color: deep, allCaps: true },
      paragraph: { spacing: { before: 280, after: 100 }, keepNext: true, border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: accent, space: 2 } } },
    },
    { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 22, bold: true, color: INK }, paragraph: { spacing: { before: 140, after: 20 }, keepNext: true } },
  ],
});

const meta = (title: string, st = makeStyles()) => ({ creator: "CVafri", lastModifiedBy: "CVafri", title, description: "Document généré avec CVafri", styles: st });
const section = (children: Paragraph[]) => ({
  properties: { page: { size: PAGE, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } },
  children,
});

const p = (children: ParagraphChild[] | string, opts: Omit<IParagraphOptions, "children" | "text"> = {}) =>
  new Paragraph({ ...opts, children: typeof children === "string" ? [new TextRun(children)] : children });
const t = (text: string, o: { bold?: boolean; color?: string; size?: number; italics?: boolean } = {}) => new TextRun({ text, ...o });

/** Titre de section (vrai style « Titre 1 » Word, lu par les ATS). */
const h1 = (text: string) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(text)] });
/** Ligne « intitulé ………… période » avec tabulation alignée à droite (pas de tableau). */
const titleWithPeriod = (title: string, period: string, color = VIOLET) =>
  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    tabStops: [{ type: TabStopType.RIGHT, position: RIGHT_TAB }],
    children: [new TextRun(title || " "), ...(period ? [new TextRun({ text: `\t${period}`, bold: false, color, size: 20 })] : [])],
  });

function photoRun(dataUrl: string): ImageRun | null {
  const m = /^data:image\/(png|jpe?g|gif|bmp);base64,(.+)$/i.exec(dataUrl || "");
  if (!m) return null;
  const kind = m[1].toLowerCase();
  const type = (kind === "jpeg" ? "jpg" : kind) as "png" | "jpg" | "gif" | "bmp";
  try {
    return new ImageRun({ type, data: Buffer.from(m[2], "base64"), transformation: { width: 96, height: 96 }, altText: { title: "Photo", description: "Photo du candidat", name: "photo" } });
  } catch {
    return null;
  }
}

/** CV Word : mêmes sections et même ordre que le PDF ; photo uniquement en mode Local. */
export async function renderCvDocx(input: CvData, mode: CvMode): Promise<Buffer> {
  const local = mode === "local";
  const data = local ? input : { ...input, photo: "", nationalite: "" };
  const fullName = [data.prenom, data.nom].map((x) => x.trim()).filter(Boolean).join(" ") || "Prénom Nom";
  const out: Paragraph[] = [];
  const pal = cvPalette(data.couleur);
  const ACC = bare(pal.accent), HEAD = bare(pal.heading), OFF = bare(pal.dotOff), TXT = bare(pal.headerText);
  // Bandeau d'en-tête : paragraphes ombrés (pas de tableau, texte sélectionnable), texte blanc ou foncé selon la luminance.
  const band = { shading: { type: ShadingType.CLEAR, color: "auto", fill: ACC }, indent: { left: 0, right: 0 } };

  const photo = local ? photoRun(data.photo) : null;
  if (photo) out.push(p([photo], { ...band, alignment: AlignmentType.CENTER, spacing: { before: 0, after: 0 }, border: { top: { style: BorderStyle.SINGLE, size: 48, color: ACC, space: 0 } } }));
  out.push(new Paragraph({ heading: HeadingLevel.TITLE, ...band, alignment: AlignmentType.CENTER, spacing: { before: 0, after: 0 }, ...(photo ? {} : { border: { top: { style: BorderStyle.SINGLE, size: 48, color: ACC, space: 0 } } }), children: [new TextRun({ text: fullName, color: TXT })] }));
  out.push(new Paragraph({ style: "Subtitle", ...band, alignment: AlignmentType.CENTER, spacing: { before: 0, after: 200 }, border: { bottom: { style: BorderStyle.SINGLE, size: 48, color: ACC, space: 0 } }, children: [new TextRun({ text: data.posteVise.trim() || " ", color: TXT })] }));
  const contact = [data.ville, data.email, data.telephone].map((x) => x.trim()).filter(Boolean);
  if (contact.length) out.push(p([t(contact.join("  |  "), { color: MUTED, size: 20 })], { spacing: { after: 120 } }));

  const formations = sortFormations(data.formations);
  if (formations.length) {
    out.push(h1("Formation"));
    for (const f of formations) {
      out.push(titleWithPeriod(formationTitle(f), formatPeriod(f), HEAD));
      const place = [f.etablissement, f.ville].map((x) => x.trim()).filter(Boolean).join(", ");
      if (place) out.push(p([t(place, { color: MUTED })]));
      const extra = [f.specialite.trim(), f.mention.trim() && `Mention ${f.mention.trim()}`].filter(Boolean).join(" — ");
      if (extra) out.push(p([t(extra, { color: MUTED })]));
    }
  }

  if (data.experiences.length) {
    out.push(h1("Expériences professionnelles"));
    for (const e of data.experiences) {
      out.push(titleWithPeriod(e.poste.trim() || "Poste", formatPeriod(e), HEAD));
      const where = [e.entreprise, e.lieu].map((x) => x.trim()).filter(Boolean).join(" — ");
      if (where) out.push(p([t(where, { color: MUTED, italics: true })]));
      for (const m of missionsList(e.missions)) out.push(new Paragraph({ bullet: { level: 0 }, children: [new TextRun(m)] }));
    }
  }

  const skills = skillsList(data.competences);
  if (skills.length) {
    out.push(h1("Compétences clés"));
    for (const k of skills) out.push(new Paragraph({ bullet: { level: 0 }, children: [new TextRun(k)] }));
  }

  const langues = data.langues.filter((l) => l.nom.trim());
  if (langues.length) {
    out.push(h1("Langues"));
    for (const l of langues) {
      const n = langueDots(l);
      out.push(new Paragraph({
        tabStops: [{ type: TabStopType.LEFT, position: 2600 }],
        children: [
          t(l.nom.trim(), { bold: true }),
          t("\t"),
          t("●".repeat(n), { color: ACC }),
          t("●".repeat(5 - n), { color: OFF }),
          t(`  ${langueLabel(l)}`, { color: MUTED }),
        ],
      }));
    }
  }

  out.push(h1("Infos personnelles"));
  if (local && data.nationalite.trim()) out.push(p([t("Nationalité : ", { bold: true }), t(data.nationalite.trim())]));
  if (data.ville.trim()) out.push(p([t("Ville : ", { bold: true }), t(data.ville.trim())]));
  if (data.email.trim()) out.push(p([t("E-mail : ", { bold: true }), new ExternalHyperlink({ link: `mailto:${data.email.trim()}`, children: [t(data.email.trim(), { color: HEAD })] })]));
  if (data.telephone.trim()) out.push(p([t("Téléphone : ", { bold: true }), t(data.telephone.trim())]));

  const doc = new Document({ ...meta(`CV ${fullName}`, makeStyles(ACC, HEAD)), sections: [section(out)] });
  return Packer.toBuffer(doc);
}

const RIGHT_BLOCK = 5200; // retrait gauche du bloc destinataire / date / signature

/** Lettre Word (tous types). */
export async function renderLetterDocx(d: LetterDoc, title: string): Promise<Buffer> {
  const out: Paragraph[] = [];
  out.push(p([], { border: { top: { style: BorderStyle.SINGLE, size: 24, color: VIOLET, space: 1 } }, spacing: { after: 200 } }));
  d.sender.forEach((l, i) => out.push(p([t(l, i === 0 ? { bold: true, color: DEEP, size: 24 } : { size: 20 })], { spacing: { after: 0 } })));
  out.push(p([], { spacing: { after: 240 } }));
  d.recipient.forEach((l, i) => out.push(p([t(l, i === 0 ? { bold: true } : {})], { indent: { left: RIGHT_BLOCK }, spacing: { after: 0 } })));
  out.push(p([t(d.placeDate)], { indent: { left: RIGHT_BLOCK }, spacing: { before: 240, after: 360 } }));
  out.push(p([t("Objet : ", { bold: true }), t(d.objet, { bold: true })], { spacing: { after: 280 } }));
  out.push(p(d.salutation, { spacing: { after: 160 } }));
  for (const para of d.paragraphs) out.push(p(para, { alignment: AlignmentType.JUSTIFIED, spacing: { after: 160 } }));
  out.push(p(d.closing, { alignment: AlignmentType.JUSTIFIED, spacing: { after: 480 } }));
  d.signature.forEach((l, i) => out.push(p([t(l, i === 0 ? { bold: true } : { color: MUTED, size: 20 })], { indent: { left: RIGHT_BLOCK }, spacing: { after: 0 } })));
  return Packer.toBuffer(new Document({ ...meta(title), sections: [section(out)] }));
}

/** E-mail Word : destinataire, objet, corps. */
export async function renderEmailDocx(m: EmailDoc, title: string): Promise<Buffer> {
  const out: Paragraph[] = [new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("E-mail professionnel")] })];
  if (m.to.trim()) out.push(p([t("À : ", { bold: true }), t(m.to.trim())]));
  out.push(p([t("Objet : ", { bold: true }), t(m.subject, { bold: true })], {
    spacing: { before: 60, after: 240 },
    shading: { type: ShadingType.CLEAR, color: "auto", fill: "F5F1FF" },
  }));
  for (const block of m.body.split(/\n{2,}/)) {
    const lines = block.split("\n");
    out.push(new Paragraph({ spacing: { after: 160 }, children: lines.map((l, i) => new TextRun({ text: l, break: i ? 1 : 0 })) }));
  }
  return Packer.toBuffer(new Document({ ...meta(title), sections: [section(out)] }));
}

const ascii = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9 _.-]+/g, "-").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
const clean = (s: string) => s.replace(/[\\/:*?"<>|\r\n\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 90) || "document";

/** Réponse .docx avec nom de fichier français (UTF-8) + repli ASCII. */
export function docxResponse(buf: Buffer, baseName: string) {
  const name = `${clean(baseName)}.docx`;
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${ascii(clean(baseName)) || "document"}.docx"; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Cache-Control": "no-store",
    },
  });
}

export const cvDocxName = (d: CvData) => `CV - ${[d.prenom, d.nom].map((x) => x.trim()).filter(Boolean).join(" ") || "sans nom"}`;


const who = (f: Fields) => (f.entreprise || f.candidat || f.poste || "").trim();

export async function letterDocx(type: LetterType, tone: Tone, data: Fields) {
  const label = LETTER_TYPES.find((x) => x.id === type)?.label ?? "Lettre";
  const name = who(data) ? `${label} - ${who(data)}` : label;
  return docxResponse(await renderLetterDocx(generateLetter(type, tone, data), name), name);
}

export async function emailDocx(type: EmailType, tone: Tone, data: Fields) {
  const label = EMAIL_TYPES.find((x) => x.id === type)?.label ?? "E-mail";
  const name = `E-mail - ${label}${who(data) ? ` - ${who(data)}` : ""}`;
  return docxResponse(await renderEmailDocx(generateEmail(type, tone, data), name), name);
}
