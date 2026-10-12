import { describe, expect, it } from "vitest";
import { emptyCv, type CvData } from "@/components/cv/types";
import { compareWithCv, mergeSkills } from "../compare";
import { extractOffer } from "../extract";
import { AD_BANK } from "./samples";

const cv: CvData = {
  ...emptyCv,
  prenom: "Awa", nom: "Ouédraogo", posteVise: "Comptable",
  competences: "Comptabilité générale, SYSCOHADA, Excel, Sage",
  experiences: [{ id: "e1", poste: "Assistante comptable", entreprise: "Ecobank", lieu: "Ouagadougou", debut: "2021-01", fin: "", enCours: true, missions: "Saisie des pièces comptables\nReporting mensuel" }],
  formations: [{ id: "f1", niveau: "Licence", serie: "", diplome: "Licence en Finance-Comptabilité", etablissement: "Université Joseph Ki-Zerbo", ville: "Ouagadougou", specialite: "", mention: "", debut: "2017-10", fin: "2020-07", enCours: false }],
  langues: [{ id: "l1", nom: "Français", niveau: "Courant", cecr: "" }],
  profil: "Comptable rigoureuse.",
};
const now = new Date("2026-10-12T00:00:00Z");

describe("Scanner — comparaison CV ↔ offre", () => {
  const f = extractOffer(AD_BANK);
  const r = compareWithCv(cv, f, now);
  it("compétences présentes / manquantes", () => {
    const ok = r.hard.filter((h) => h.ok).map((h) => h.label);
    const ko = r.hard.filter((h) => !h.ok).map((h) => h.label);
    expect(ok).toEqual(expect.arrayContaining(["comptabilité générale", "SYSCOHADA", "Excel", "reporting"]));
    expect(ko).toEqual(expect.arrayContaining(["déclarations fiscales", "états financiers"]));
  });
  it("diplôme, expérience, langues", () => {
    expect(r.diplome?.ok).toBe(true);
    expect(r.experience?.ok).toBe(true); // 2021-01 -> 2026-10 ≈ 5,8 ans >= 3
    expect(r.langues.find((l) => l.label.startsWith("Français"))?.ok).toBe(true);
    expect(r.langues.find((l) => l.label.startsWith("Anglais"))?.ok).toBe(false);
  });
  it("score borné et cohérent", () => {
    expect(r.score).toBeGreaterThan(50);
    expect(r.score).toBeLessThanOrEqual(100);
  });
  it("suggestions construites à partir de l'offre", () => {
    expect(r.suggestions.profil).toHaveLength(3);
    expect(r.suggestions.profil[0]).toMatch(/Coris Bank International/);
    expect(r.suggestions.competences).toContain("déclarations fiscales");
    expect(r.suggestions.lettreAccroche).toMatch(/réf\. CBI-COMPTA-2026/);
    expect(r.suggestions.lettreAccroche).toMatch(/Comptable confirmé\(e\)/);
    expect(r.suggestions.puces.length).toBeGreaterThan(0);
    expect(r.checklist).toContain("Casier judiciaire");
  });
  it("CV vide : score bas, pas d'erreur", () => {
    const e = compareWithCv(emptyCv, f, now);
    expect(e.score).toBeLessThan(30);
    expect(e.experience?.ok).toBe(false);
  });
  it("mergeSkills sans doublon (accents/casse)", () => {
    expect(mergeSkills("Excel, SYSCOHADA", ["excel", "Déclarations fiscales"])).toEqual({ value: "Excel, SYSCOHADA, Déclarations fiscales", added: ["Déclarations fiscales"] });
  });
});
