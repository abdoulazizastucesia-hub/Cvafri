import { describe, expect, it } from "vitest";
import JSZip from "jszip";
import { renderCvDocx, renderEmailDocx, renderLetterDocx, docxResponse } from "../render";
import { normalizeCvData } from "@/components/cv/types";
import { generateLetter } from "@/lib/templates/letters";

// PNG 1×1
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
const cv = { ...normalizeCvData({
  nom: "Ouédraogo", prenom: "Awa", email: "awa@exemple.bf", telephone: "+226 70 00 00 00", posteVise: "Comptable", nationalite: "Burkinabè", ville: "Ouagadougou",
  competences: "Excel, SYSCOHADA",
  experiences: [{ id: "e", poste: "Assistante comptable", entreprise: "Coris Bank", lieu: "Ouagadougou", debut: "2021-03", fin: "", enCours: true, missions: "Saisie\nRapprochements" }],
  formations: [{ id: "a", niveau: "BAC", serie: "D", diplome: "", etablissement: "Lycée Zinda", ville: "", specialite: "", mention: "", debut: "", fin: "2014-07", enCours: false },
    { id: "b", niveau: "Licence", serie: "", diplome: "Licence en Gestion", etablissement: "UJKZ", ville: "", specialite: "", mention: "Bien", debut: "2015-10", fin: "2018-07", enCours: false }],
  langues: [{ id: "l", nom: "Mooré", niveau: "Langue maternelle", cecr: "" }],
}), photo: PNG };

async function xml(buf: Buffer) {
  const zip = await JSZip.loadAsync(buf);
  return { zip, doc: await zip.file("word/document.xml")!.async("string") };
}
const text = (x: string) => [...x.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>/g)].map((m) => m[1]).join("|");

describe("export Word", () => {
  it("CV Local : sections dans l'ordre, titres Word, « À ce jour », photo", async () => {
    const { zip, doc } = await xml(await renderCvDocx(cv, "local"));
    const s = text(doc);
    const order = ["Formation", "Expériences professionnelles", "Compétences clés", "Langues", "Infos personnelles"].map((h) => s.indexOf(h));
    expect(order.every((v, i) => v >= 0 && (i === 0 || v > order[i - 1]))).toBe(true);
    expect(s).toContain("À ce jour");
    expect(s.indexOf("Licence en Gestion")).toBeLessThan(s.indexOf("Baccalauréat série D"));
    expect(s).toContain("Burkinabè");
    expect(s).toContain("●●●●●");
    expect(doc).toContain('w:pStyle w:val="Heading1"');
    expect(doc).not.toContain("<w:tbl>");
    expect(Object.keys(zip.files).some((f) => f.startsWith("word/media/"))).toBe(true);
  });
  it("CV International : pas de photo ni de nationalité", async () => {
    const { zip, doc } = await xml(await renderCvDocx(cv, "intl"));
    expect(Object.keys(zip.files).some((f) => f.startsWith("word/media/"))).toBe(false);
    expect(text(doc)).not.toContain("Burkinabè");
  });
  it("lettre et e-mail", async () => {
    const l = text((await xml(await renderLetterDocx(generateLetter("MOTIVATION", "FORMEL", { nom: "Awa", entreprise: "SOFITEX", poste: "Comptable" }), "x"))).doc);
    expect(l).toContain("SOFITEX");
    expect(l).toContain("Objet");
    const m = text((await xml(await renderEmailDocx({ to: "rh@x.bf", subject: "Relance", body: "Bonjour,\n\nMerci" }, "x"))).doc);
    expect(m).toContain("Relance");
    expect(m).toContain("Merci");
  });
  it("nom de fichier français", () => {
    const cd = docxResponse(Buffer.from(""), "Lettre de motivation - Société Générale").headers.get("Content-Disposition")!;
    expect(cd).toContain('filename="Lettre-de-motivation-Societe-Generale.docx"');
    expect(decodeURIComponent(cd.split("UTF-8''")[1])).toBe("Lettre de motivation - Société Générale.docx");
  });
});
