import { describe, expect, it } from "vitest";
import { emptyCv, type CvData } from "@/components/cv/types";
import { aggregate, analyze, computeAts, computeMatch, extractKeywords, requiredLevel, requiredYears } from "..";
import { normalize, stem, stems } from "../text";
import { experienceYears } from "../corpus";

const NOW = new Date("2026-10-11T12:00:00Z");

const awa: CvData = {
  ...emptyCv,
  nom: "Ouédraogo", prenom: "Awa", email: "awa.ouedraogo@exemple.bf", telephone: "+226 70 12 34 56",
  posteVise: "Analyste financière", ville: "Ouagadougou, Burkina Faso", nationalite: "Burkinabè", photo: "data:image/png;base64,AAAA",
  profil: "Analyste financière avec 4 ans d'expérience en banque et en cabinet au Burkina Faso. Maîtrise du SYSCOHADA, de la modélisation financière sous Excel et du reporting de gestion. J'ai automatisé le reporting mensuel et réduit de 30 % les délais de clôture. Rigoureuse et curieuse, je souhaite rejoindre une banque en croissance.",
  interets: ["Lecture", "Bénévolat", "Football"],
  competences: "Excel, Sage, Fiscalité, Contrôle de gestion, Reporting, SYSCOHADA, Power BI",
  experiences: [
    { id: "e1", poste: "Assistante comptable", entreprise: "Coris Bank International", lieu: "Ouagadougou", debut: "2022-09", fin: "", enCours: true,
      missions: "Saisie de 300 écritures comptables par mois sous Sage\nRapprochements bancaires hebdomadaires\nPréparation des déclarations fiscales mensuelles\nÉlaboration du reporting financier mensuel sous Excel" },
    { id: "e2", poste: "Stagiaire audit", entreprise: "KPMG Burkina", lieu: "Ouagadougou", debut: "2021-06", fin: "2021-08", enCours: false,
      missions: "Participation à 4 missions d'audit légal\nContrôle des immobilisations et des stocks" },
  ],
  formations: [
    { id: "f1", niveau: "Licence", serie: "", diplome: "Licence en Gestion", etablissement: "Université Joseph Ki-Zerbo", ville: "Ouagadougou", specialite: "Finance et comptabilité", mention: "Bien", debut: "2019-10", fin: "2022-07", enCours: false },
    { id: "f2", niveau: "BAC", serie: "D", diplome: "", etablissement: "Lycée Zinda", ville: "Ouagadougou", specialite: "", mention: "", debut: "", fin: "2016-07", enCours: false },
  ],
  langues: [{ id: "l1", nom: "Français", niveau: "Courant", cecr: "C1" }, { id: "l2", nom: "Mooré", niveau: "Langue maternelle", cecr: "" }],
};

const OFFRE = `Analyste financier (H/F) — Banque, Ouagadougou
Missions principales :
- Élaborer le reporting financier mensuel et les tableaux de bord
- Assurer le contrôle de gestion et le suivi budgétaire
- Préparer les déclarations fiscales
Profil recherché :
- Bac+5 en finance, comptabilité ou contrôle de gestion
- 3 ans d'expérience minimum en banque ou cabinet d'audit
- Maîtrise d'Excel, de Power BI et de SAP
- Connaissance du SYSCOHADA
- Anglais professionnel exigé`;

describe("texte", () => {
  it("normalise et racinise le français", () => {
    expect(normalize("Contrôle de Gestion — été")).toBe("controle de gestion ete");
    expect(stem("comptables")).toBe(stem("comptable"));
    expect(stem("déclarations".normalize("NFD").replace(/[\u0300-\u036f]/g, ""))).toBe(stem("declaration"));
    expect(stems("les déclarations fiscales de la société")).toEqual(stems("déclaration fiscale société"));
  });
});

describe("extraction de mots-clés", () => {
  it("repère les compétences multi-mots et ignore les mots génériques", () => {
    const terms = extractKeywords(OFFRE).map((k) => k.term.toLowerCase());
    expect(terms).toEqual(expect.arrayContaining(["contrôle de gestion", "excel", "power bi", "sap", "syscohada", "anglais", "reporting"]));
    expect(terms).not.toContain("profil");
    expect(terms).not.toContain("missions");
    expect(terms).not.toContain("ouagadougou");
  });
  it("renvoie une liste vide pour un texte vide", () => {
    expect(extractKeywords("")).toEqual([]);
  });
});

describe("exigences de l'offre", () => {
  it("détecte niveau et années", () => {
    expect(requiredLevel(OFFRE)).toBe(5);
    expect(requiredLevel("Licence ou Master en droit")).toBe(3);
    expect(requiredLevel("Aucune exigence")).toBeNull();
    expect(requiredYears(OFFRE)).toBe(3);
    expect(requiredYears("Avoir au moins deux (2) années d'expérience professionnelle")).toBe(2);
    expect(requiredYears("Débutant accepté")).toBeNull();
  });
  it("calcule les années d'expérience en fusionnant les chevauchements", () => {
    expect(experienceYears(awa, NOW)).toBeCloseTo(4.3, 1); // 2022-09 → 2026-10 (49 mois) + 2 mois de stage
    const overlap: CvData = { ...awa, experiences: [
      { ...awa.experiences[0], debut: "2020-01", fin: "2021-12", enCours: false },
      { ...awa.experiences[1], debut: "2021-01", fin: "2022-12", enCours: false },
    ] };
    expect(experienceYears(overlap, NOW)).toBe(2.9);
  });
});

describe("score technique ATS", () => {
  it("note haut un CV complet en mode Local", () => {
    const r = computeAts(awa, "local", NOW);
    expect(r.score).toBeGreaterThanOrEqual(85);
    expect(r.checks.find((c) => c.id === "contact")?.status).toBe("pass");
    expect(r.checks.find((c) => c.id === "dates")?.status).toBe("pass");
    expect(r.checks.find((c) => c.id === "photo")?.status).toBe("pass");
  });
  it("pénalise photo et nationalité en mode International", () => {
    const intl = computeAts(awa, "intl", NOW);
    const local = computeAts(awa, "local", NOW);
    expect(intl.checks.find((c) => c.id === "discrimination")?.status).toBe("fail");
    expect(intl.score).toBeLessThan(local.score);
    const clean = computeAts({ ...awa, photo: "", nationalite: "" }, "intl", NOW);
    expect(clean.checks.find((c) => c.id === "discrimination")?.status).toBe("pass");
    expect(clean.checks.some((c) => c.id === "photo")).toBe(false);
  });
  it("note bas un CV vide, avec des améliorations en français", () => {
    const r = computeAts(emptyCv, "local", NOW);
    expect(r.score).toBeLessThan(25);
    expect(r.label).toBe("À retravailler");
    expect(r.improvements.length).toBeGreaterThan(5);
    expect(r.improvements.join(" ")).toMatch(/e-mail|téléphone/);
  });
  it("détecte les dates incohérentes et les e-mails invalides", () => {
    const bad = computeAts({ ...awa, email: "awa@", experiences: [{ ...awa.experiences[0], debut: "2023-05", fin: "2021-01", enCours: false }] }, "local", NOW);
    expect(bad.checks.find((c) => c.id === "dates")?.status).toBe("fail");
    expect(bad.checks.find((c) => c.id === "contact")?.status).toBe("warn");
  });
  it("reste dans [0, 100]", () => {
    for (const cv of [emptyCv, awa]) for (const m of ["local", "intl"] as const) {
      const s = computeAts(cv, m, NOW).score;
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(100);
    }
  });
});

describe("matching CV ↔ offre", () => {
  it("trouve les mots-clés présents et manquants", () => {
    const m = computeMatch(awa, OFFRE, "Analyste financier", NOW);
    const lower = (a: string[]) => a.map((x) => x.toLowerCase());
    expect(lower(m.present)).toEqual(expect.arrayContaining(["contrôle de gestion", "excel", "power bi", "syscohada"]));
    expect(lower(m.missing)).toEqual(expect.arrayContaining(["sap", "anglais"]));
    expect(m.required).toEqual({ level: 5, years: 3 });
    expect(m.criteria.find((c) => c.id === "niveau")?.value).toBe(0.5); // Licence (3) vs Bac+5
    expect(m.criteria.find((c) => c.id === "annees")?.value).toBe(1);
    expect(m.criteria.find((c) => c.id === "titre")?.value).toBe(1); // « analyste financière » ≈ « analyste financier »
    expect(m.score).toBeGreaterThan(55);
    expect(m.improvements.join(" ")).toMatch(/SAP/i);
  });
  it("un CV sans rapport obtient un score faible", () => {
    const cuisinier: CvData = { ...emptyCv, posteVise: "Cuisinier", competences: "Pâtisserie, cuisine locale, hygiène", experiences: [{ ...awa.experiences[0], poste: "Cuisinier", entreprise: "Hôtel Azalaï", missions: "Préparation des repas\nGestion des commandes" }], formations: [{ ...awa.formations[1] }] };
    const m = computeMatch(cuisinier, OFFRE, "Analyste financier", NOW);
    expect(m.score).toBeLessThan(30);
    expect(m.label).toBe("Faible correspondance");
  });
  it("ajouter les mots-clés manquants augmente le score", () => {
    const before = computeMatch(awa, OFFRE, "Analyste financier", NOW).score;
    const after = computeMatch({ ...awa, competences: awa.competences + ", SAP, Anglais, tableaux de bord, suivi budgétaire" }, OFFRE, "Analyste financier", NOW).score;
    expect(after).toBeGreaterThan(before);
  });
});

describe("agrégation duale", () => {
  it("pondère 40/60 avec offre, score technique seul sans offre", () => {
    expect(aggregate(80, 50)).toBe(62);
    expect(aggregate(73, null)).toBe(73);
    const a = analyze(awa, "local", OFFRE, "Analyste financier", NOW);
    expect(a.match).not.toBeNull();
    expect(a.global).toBe(aggregate(a.ats.score, a.match!.score));
    expect(analyze(awa, "local", "trop court", "", NOW).match).toBeNull();
  });
});

describe("présentation, centres d'intérêt et modèles (ATS)", () => {
  const st = (cv: CvData, id: string) => computeAts(cv, "local", NOW).checks.find((c) => c.id === id)?.status;
  it("récompense une présentation de 300 à 600 caractères", () => {
    expect(st(awa, "profil")).toBe("pass");
    expect(st({ ...awa, profil: "Analyste financière motivée." }, "profil")).toBe("warn");
    expect(st({ ...awa, profil: "x".repeat(700) }, "profil")).toBe("warn");
    expect(st({ ...awa, profil: "" }, "profil")).toBe("fail");
    expect(computeAts(awa, "local", NOW).score).toBeGreaterThan(computeAts({ ...awa, profil: "" }, "local", NOW).score);
  });
  it("les centres d'intérêt sont un bonus, jamais une pénalité", () => {
    expect(st(awa, "interets")).toBe("pass");
    expect(st({ ...awa, interets: [] }, "interets")).toBeUndefined();
    expect(st({ ...awa, interets: ["a", "b", "c", "d", "e", "f", "g"] }, "interets")).toBe("warn");
  });
  it("la présentation compte dans le matching et la longueur", () => {
    const sans = computeAts({ ...awa, profil: "" }, "local", NOW).wordCount;
    expect(computeAts(awa, "local", NOW).wordCount).toBeGreaterThan(sans + 40);
  });
  it("format : une colonne = sûr, colonnes = avertissement", () => {
    expect(st({ ...awa, template: "minimal" }, "format")).toBe("pass");
    expect(st({ ...awa, template: "moderne" }, "format")).toBe("pass");
    expect(st({ ...awa, template: "elegant" }, "format")).toBe("warn");
    expect(st({ ...awa, template: "creatif" }, "format")).toBe("warn");
  });
});
