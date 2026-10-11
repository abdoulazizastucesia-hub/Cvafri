import { describe, expect, it } from "vitest";
import { emptyCv, newExperience, newFormation, newLangue, type CvData } from "../types";
import { firstInvalidStep, validateCv, validateStep } from "../validate";
import { cvFinalSchema, cvSaveSchema, parseCvSave } from "@/lib/validation";

const complete = (): CvData => ({
  ...emptyCv,
  nom: "Ouédraogo", prenom: "Awa", email: "awa@exemple.bf", telephone: "+226 70 12 34 56",
  formations: [{ ...newFormation(), niveau: "Licence", etablissement: "UJKZ", debut: "2017-10", fin: "2020-07" }],
  experiences: [{ ...newExperience(), poste: "Comptable", entreprise: "Coris Bank", debut: "2021-03", enCours: true }],
  competences: "Excel, Sage, Fiscalité",
  langues: [newLangue("Français")],
  posteVise: "Comptable",
});

describe("champs obligatoires du CV", () => {
  it("CV complet : aucune erreur", () => {
    expect(validateCv(complete())).toEqual([]);
    expect(firstInvalidStep(complete())).toBeNull();
  });
  it("Identité : nom, prénom, e-mail valide, téléphone", () => {
    const e = validateStep(0, { ...complete(), nom: "", email: "awa@", telephone: "12" });
    expect(Object.keys(e).sort()).toEqual(["email", "nom", "telephone"]);
  });
  it("Formation : au moins une, établissement + dates (fin sauf « En cours »)", () => {
    expect(validateStep(1, { ...complete(), formations: [] })).toHaveProperty("formations");
    const e = validateStep(1, { ...complete(), formations: [{ ...newFormation(), diplome: "BTS" }] });
    expect(Object.keys(e).sort()).toEqual(["form-0-debut", "form-0-etablissement", "form-0-fin"]);
    const enCours = validateStep(1, { ...complete(), formations: [{ ...newFormation(), niveau: "Master", etablissement: "X", debut: "2023-10", enCours: true }] });
    expect(enCours).toEqual({});
    const inverse = validateStep(1, { ...complete(), formations: [{ ...newFormation(), niveau: "Master", etablissement: "X", debut: "2023-10", fin: "2022-01" }] });
    expect(inverse["form-0-fin"]).toMatch(/après/);
  });
  it("Expériences : vide interdit sauf « Pas encore d'expérience »", () => {
    expect(validateStep(2, { ...complete(), experiences: [] })).toHaveProperty("experiences");
    expect(validateStep(2, { ...complete(), experiences: [], sansExperience: true })).toEqual({});
    const e = validateStep(2, { ...complete(), experiences: [newExperience()] });
    expect(Object.keys(e).sort()).toEqual(["exp-0-debut", "exp-0-entreprise", "exp-0-fin", "exp-0-poste"]);
  });
  it("Compétences ≥ 3, langues ≥ 1, poste visé", () => {
    expect(validateStep(3, { ...complete(), competences: "Excel, Sage" }).competences).toMatch(/Encore 1/);
    expect(validateStep(4, { ...complete(), langues: [] })).toHaveProperty("langues");
    expect(validateStep(4, { ...complete(), langues: [newLangue("")] })).toHaveProperty("lang-0-nom");
    expect(validateStep(5, { ...complete(), posteVise: " " })).toHaveProperty("posteVise");
  });
  it("première étape incomplète", () => {
    expect(firstInvalidStep({ ...complete(), competences: "", posteVise: "" })?.step).toBe(3);
  });
});

describe("validation serveur (Zod)", () => {
  it("brouillon incomplet accepté, final refusé avec les champs", () => {
    const draft = { mode: "local", data: { nom: "Awa" } };
    expect(cvSaveSchema.safeParse(draft).success).toBe(true);
    expect(cvFinalSchema.safeParse(draft).success).toBe(false);
    const r = parseCvSave({ ...draft, final: true });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.status).toBe(422);
      expect(r.body.fields?.some((f) => f.field === "email" && f.step === 0)).toBe(true);
      expect(r.body.error).toMatch(/CV incomplet/);
    }
    expect(parseCvSave({ mode: "local", data: complete(), final: true }).ok).toBe(true);
  });
  it("« sansExperience » conservé seulement sans expérience", () => {
    const r = cvSaveSchema.parse({ mode: "local", data: { ...complete(), sansExperience: true } });
    expect(r.data.sansExperience).toBe(false);
    const r2 = cvSaveSchema.parse({ mode: "local", data: { ...complete(), experiences: [], sansExperience: true } });
    expect(r2.data.sansExperience).toBe(true);
  });
});
