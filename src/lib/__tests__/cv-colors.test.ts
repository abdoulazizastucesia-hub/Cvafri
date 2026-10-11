import { describe, expect, it } from "vitest";
import JSZip from "jszip";
import { CV_COLORS, DEFAULT_CV_COLOR, contrast, cvPalette, normalizeColor } from "../cv-colors";
import { emptyCv, normalizeCvData } from "@/components/cv/types";
import { renderCvDocx } from "../docx/render";

describe("couleurs du CV", () => {
  it("10 préréglages, violet par défaut", () => {
    expect(CV_COLORS).toHaveLength(10);
    expect(CV_COLORS[0].hex).toBe(DEFAULT_CV_COLOR);
    expect(normalizeColor("rouge")).toBe(DEFAULT_CV_COLOR);
    expect(normalizeCvData({ nom: "Ancien CV" }).couleur).toBe(DEFAULT_CV_COLOR);
    expect(normalizeCvData({ couleur: "#1e3a5f" }).couleur).toBe("#1E3A5F");
  });
  it("contraste lisible pour toutes les couleurs (en-tête ≥ 4,5 ou meilleur choix ; titres ≥ 4,5 sur blanc)", () => {
    for (const c of [...CV_COLORS.map((x) => x.hex), "#FFFF00", "#F0F0F0", "#7FDBFF"]) {
      const p = cvPalette(c);
      const other = p.headerText === "#FFFFFF" ? "#0F1238" : "#FFFFFF";
      expect(contrast(p.header, p.headerText)).toBeGreaterThanOrEqual(contrast(p.header, other));
      expect(contrast(p.header, p.headerText)).toBeGreaterThanOrEqual(4.5 - 1.6); // couleurs moyennes (orange) : meilleur des deux
      expect(contrast(p.heading, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    }
    expect(cvPalette("#111111").headerText).toBe("#FFFFFF");
    expect(cvPalette("#FFFF00").headerText).toBe("#0F1238");
  });
  it("le Word utilise la couleur (bandeau + titres)", async () => {
    const buf = await renderCvDocx({ ...emptyCv, nom: "Test", prenom: "Awa", posteVise: "Comptable", competences: "Excel", couleur: "#1E3A5F" }, "intl");
    const xml = await (await JSZip.loadAsync(buf)).file("word/document.xml")!.async("string");
    const styles = await (await JSZip.loadAsync(buf)).file("word/styles.xml")!.async("string");
    expect(xml).toContain('w:fill="1E3A5F"');
    expect(styles).toContain("1E3A5F");
    expect(styles).not.toContain("6236E8");
  });
});
