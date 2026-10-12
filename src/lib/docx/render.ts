import "server-only";
import {
  AlignmentType, BorderStyle, Document, ExternalHyperlink, HeadingLevel, ImageRun, Packer, Paragraph, ShadingType, TabStopType, TextRun,
  type IParagraphOptions, type ParagraphChild,
} from "docx";
import { bare } from "@/lib/cv-colors";
import type { CvData, CvMode } from "@/components/cv/types";
import { buildCvView } from "@/lib/cv-view";
import { FONTS, type TemplateId } from "@/lib/cv-templates";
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

/** Styles Word d'un modèle de CV (police, titres). */
function cvStyles(tpl: TemplateId, font: string, accent: string, heading: string) {
  const center = tpl === "classique";
  const inkHeads = tpl === "minimal" || tpl === "executif";
  const headColor = inkHeads ? (tpl === "executif" ? heading : INK) : heading;
  const rule = tpl === "minimal" || tpl === "executif" ? { style: BorderStyle.SINGLE, size: 4, color: "DCDCE6", space: 2 } : { style: BorderStyle.SINGLE, size: 8, color: accent, space: 2 };
  const titleSize = tpl === "executif" ? 60 : tpl === "minimal" ? 40 : 44;
  return {
    default: { document: { run: { font, size: 20, color: INK }, paragraph: { spacing: { after: 40, line: 276 } } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font, size: titleSize, bold: true, color: tpl === "elegant" ? heading : INK }, paragraph: { spacing: { after: 40 } } },
      { id: "Subtitle", name: "Subtitle", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font, size: 22, color: heading, allCaps: tpl !== "minimal" && tpl !== "creatif" }, paragraph: { spacing: { after: 80 } } },
      {
        id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true,
        run: { font, size: tpl === "executif" ? 19 : 22, bold: true, color: headColor, allCaps: tpl !== "creatif" },
        paragraph: { spacing: { before: 260, after: 100 }, keepNext: true, ...(center ? { alignment: AlignmentType.CENTER } : {}), ...(tpl === "creatif" ? {} : { border: { bottom: rule } }) },
      },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font, size: 21, bold: true, color: INK }, paragraph: { spacing: { before: 120, after: 20 }, keepNext: true } },
    ],
  };
}

/**
 * CV Word : le modèle choisi est reproduit sur une seule colonne (en-tête et titres propres à chaque modèle),
 * dans l'ordre de lecture ATS : en-tête, présentation, puis les sections dans l'ordre choisi (barre latérale à la fin).
 * Photo uniquement en mode Local.
 */
export async function renderCvDocx(input: CvData, mode: CvMode): Promise<Buffer> {
  const local = mode === "local";
  const data = local ? input : { ...input, photo: "", nationalite: "" };
  const v = buildCvView(data, mode);
  const tpl = v.template;
  const fullName = v.name || "Prénom Nom";
  const out: Paragraph[] = [];
  const ACC = bare(v.pal.accent), HEAD = bare(v.pal.heading), OFF = bare(v.pal.dotOff), TXT = bare(v.pal.headerText);
  const photo = local ? photoRun(data.photo) : null;
  const contact = v.infos.filter((i) => i.kind !== "nationalite").map((i) => i.value);
  const centered = tpl === "moderne" || tpl === "classique";
  const align = centered ? { alignment: AlignmentType.CENTER } : {};

  if (tpl === "moderne") {
    // Bandeau : paragraphes ombrés (pas de tableau, texte sélectionnable), texte blanc ou foncé selon la luminance.
    const band = { shading: { type: ShadingType.CLEAR, color: "auto", fill: ACC }, indent: { left: 0, right: 0 } };
    const top = { border: { top: { style: BorderStyle.SINGLE, size: 48, color: ACC, space: 0 } } };
    if (photo) out.push(p([photo], { ...band, ...align, spacing: { before: 0, after: 0 }, ...top }));
    out.push(new Paragraph({ heading: HeadingLevel.TITLE, ...band, ...align, spacing: { before: 0, after: 0 }, ...(photo ? {} : top), children: [new TextRun({ text: fullName, color: TXT })] }));
    out.push(new Paragraph({ style: "Subtitle", ...band, ...align, spacing: { before: 0, after: v.profil ? 0 : 200 }, ...(v.profil ? {} : { border: { bottom: { style: BorderStyle.SINGLE, size: 48, color: ACC, space: 0 } } }), children: [new TextRun({ text: v.role || " ", color: TXT })] }));
    if (v.profil) out.push(p([t(v.profil, { color: TXT, size: 19 })], { ...band, ...align, spacing: { before: 60, after: 200 }, border: { bottom: { style: BorderStyle.SINGLE, size: 48, color: ACC, space: 0 } } }));
  } else {
    if (tpl === "classique") out.push(p([], { border: { top: { style: BorderStyle.SINGLE, size: 24, color: HEAD, space: 1 } }, spacing: { after: 120 } }));
    if (photo) out.push(p([photo], { ...align, spacing: { after: 80 } }));
    out.push(new Paragraph({ heading: HeadingLevel.TITLE, ...align, children: [new TextRun(tpl === "classique" ? fullName.toUpperCase() : fullName)] }));
    if (v.role) out.push(new Paragraph({ style: "Subtitle", ...align, children: [new TextRun(v.role)] }));
    if (tpl === "creatif") out.push(p([], { border: { bottom: { style: BorderStyle.SINGLE, size: 18, color: ACC, space: 1 } }, spacing: { after: 60 } }));
    if (tpl === "executif") out.push(p([], { border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: INK, space: 1 } }, spacing: { after: 60 } }));
    if (contact.length) out.push(p([t(contact.join(tpl === "classique" ? "  ·  " : "  |  "), { color: MUTED, size: 18 })], { ...align, spacing: { after: 100 } }));
    if (v.profil) out.push(p([t(v.profil, { color: tpl === "executif" ? INK : MUTED, italics: tpl === "classique" })], { ...align, spacing: { after: 120 } }));
  }
  if (tpl === "moderne" && contact.length) out.push(p([t(contact.join("  |  "), { color: MUTED, size: 18 })], { spacing: { after: 120 } }));

  const order = [...v.main, ...v.side];
  for (const id of order) {
    out.push(h1(v.titles[id]));
    switch (id) {
      case "formations":
        for (const f of v.formations) {
          out.push(titleWithPeriod(f.title, f.period, HEAD));
          if (f.place) out.push(p([t(f.place, { color: MUTED })]));
          if (f.extra) out.push(p([t(f.extra, { color: MUTED })]));
        }
        break;
      case "experiences":
        for (const e of v.experiences) {
          out.push(titleWithPeriod(e.title || "Poste", e.period, HEAD));
          if (e.org) out.push(p([t(e.org, { color: MUTED, italics: true })]));
          for (const m of e.missions) out.push(new Paragraph({ bullet: { level: 0 }, children: [new TextRun(m)] }));
        }
        break;
      case "competences":
        if (tpl === "minimal" || tpl === "classique" || tpl === "executif") out.push(p(v.skills.join("  ·  ")));
        else for (const k of v.skills) out.push(new Paragraph({ bullet: { level: 0 }, children: [new TextRun(k)] }));
        break;
      case "langues":
        for (const l of v.langues) {
          out.push(new Paragraph({
            tabStops: [{ type: TabStopType.LEFT, position: 2600 }],
            children: tpl === "minimal"
              ? [t(l.nom, { bold: true }), t(` — ${l.label}`, { color: MUTED })]
              : [t(l.nom, { bold: true }), t("\t"), t("●".repeat(l.dots), { color: ACC }), t("●".repeat(5 - l.dots), { color: OFF }), t(`  ${l.label}`, { color: MUTED })],
          }));
        }
        break;
      case "interets":
        out.push(p(v.interets.join("  ·  ")));
        break;
      case "infos":
        for (const i of v.infos) {
          if (i.kind === "email") out.push(p([t(`${i.label} : `, { bold: true }), new ExternalHyperlink({ link: `mailto:${i.value}`, children: [t(i.value, { color: HEAD })] })]));
          else out.push(p([t(`${i.label} : `, { bold: true }), t(i.value)]));
        }
        break;
    }
  }

  const font = FONTS[data.police]?.docx ?? "Calibri";
  const doc = new Document({ ...meta(`CV ${fullName}`), styles: cvStyles(tpl, font, ACC, HEAD), sections: [section(out)] });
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
