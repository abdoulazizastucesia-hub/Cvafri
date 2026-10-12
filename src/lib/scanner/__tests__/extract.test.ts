import { describe, expect, it } from "vitest";
import { cleanOcr, extractOffer, findDates } from "../extract";
import { AD_BANK, AD_IT_CI, AD_NGO, AD_OCR } from "./samples";

describe("Scanner — annonce bancaire (Burkina)", () => {
  const f = extractOffer(AD_BANK);
  it("poste, entreprise, lieu, contrat", () => {
    expect(f.poste).toMatch(/^Comptable confirmé/);
    expect(f.entreprise).toBe("Coris Bank International");
    expect(f.lieu).toBe("Ouagadougou, Burkina Faso");
    expect(f.contrat).toBe("CDI");
  });
  it("date limite, diplôme, expérience", () => {
    expect(f.dateLimite).toBe("2026-11-15");
    expect(f.niveau).toBe(3);
    expect(f.diplome).toMatch(/BAC\+3/);
    expect(f.experienceAns).toBe(3);
  });
  it("compétences techniques et savoir-être", () => {
    expect(f.hardSkills).toEqual(expect.arrayContaining(["SYSCOHADA", "Excel", "comptabilité générale", "tableaux croisés dynamiques", "états financiers", "reporting", "rapprochement bancaire", "déclarations fiscales"]));
    expect(f.hardSkills.some((s) => /sage/i.test(s))).toBe(true);
    expect(f.softSkills).toEqual(expect.arrayContaining(["Rigueur", "Discrétion", "Résistance au stress"]));
  });
  it("langues avec niveau", () => {
    expect(f.langues).toEqual(expect.arrayContaining([{ nom: "Français", niveau: "Avancé" }, { nom: "Anglais", niveau: "Intermédiaire" }]));
  });
  it("dossier et candidature", () => {
    expect(f.documents).toEqual(expect.arrayContaining(["CV détaillé", "Lettre de motivation", "Copies des diplômes", "Attestations de travail", "Casier judiciaire", "Références professionnelles"]));
    expect(f.emails).toEqual(["recrutement@coris-bank.bf"]);
    expect(f.reference).toBe("CBI-COMPTA-2026");
  });
});

describe("Scanner — ONG (suivi-évaluation)", () => {
  const f = extractOffer(AD_NGO);
  it("champs principaux", () => {
    expect(f.poste).toBe("Chargé(e) de Suivi-Évaluation");
    expect(f.entreprise).toMatch(/^Plan Santé Afrique/);
    expect(f.lieu).toBe("Bobo-Dioulasso");
    expect(f.contrat).toBe("CDD");
    expect(f.dateLimite).toBe("2026-11-30");
    expect(f.niveau).toBe(5);
    expect(f.experienceAns).toBe(5);
  });
  it("compétences, langues, documents", () => {
    expect(f.hardSkills).toEqual(expect.arrayContaining(["KoboToolbox", "SPSS", "Stata", "Power BI", "statistiques", "bailleurs de fonds"]));
    expect(f.softSkills).toEqual(expect.arrayContaining(["Autonomie", "Esprit d'analyse", "Sens de l'organisation"]));
    expect(f.hardSkills.filter((s) => /suivi/i.test(s))).toEqual(["suivi-évaluation"]);
    const noms = f.langues.map((l) => l.nom);
    expect(noms).toEqual(expect.arrayContaining(["Français", "Anglais", "Dioula"]));
    expect(f.langues.find((l) => l.nom === "Anglais")?.niveau).toMatch(/Courant|Avancé/);
    expect(f.documents).toEqual(expect.arrayContaining(["CV détaillé", "Lettre de motivation", "Copies des diplômes"]));
    expect(f.emails).toEqual(["jobs@plansante-afrique.org"]);
  });
});

describe("Scanner — tech (Côte d'Ivoire)", () => {
  const f = extractOffer(AD_IT_CI);
  it("poste sans (H/F), entreprise, lieu, lien, date en toutes lettres", () => {
    expect(f.poste).toBe("Développeur Full Stack");
    expect(f.entreprise).toBe("Djamo Côte d'Ivoire");
    expect(f.lieu).toBe("Abidjan, Côte d'Ivoire");
    expect(f.contrat).toBe("CDI");
    expect(f.lien).toBe("https://careers.djamo.ci/jobs/fullstack");
    expect(f.dateLimite).toBe("2026-12-05");
    expect(f.niveau).toBe(5);
    expect(f.experienceAns).toBe(2);
  });
  it("compétences + anglais courant", () => {
    expect(f.hardSkills).toEqual(expect.arrayContaining(["React", "Node.js", "PostgreSQL", "Docker", "Git"]));
    expect(f.langues).toEqual([{ nom: "Anglais", niveau: "Courant" }]);
    expect(f.softSkills).toEqual(expect.arrayContaining(["Travail en équipe", "Proactivité"]));
  });
});

describe("Scanner — texte OCR bruité", () => {
  const f = extractOffer(AD_OCR);
  it("corrige date, e-mail éclaté et caractères confondus", () => {
    expect(f.dateLimite).toBe("2026-10-15");
    expect(f.emails).toEqual(["rh@sofitex.bf"]);
  });
  it("extrait poste, entreprise, contrat, diplôme, expérience", () => {
    expect(f.poste).toMatch(/^Assistant\(e\) Administratif/);
    expect(f.entreprise).toBe("SOFITEX");
    expect(f.contrat).toBe("CDD");
    expect(f.niveau).toBe(2);
    expect(f.experienceAns).toBe(2);
    expect(f.hardSkills).toEqual(expect.arrayContaining(["Word", "Excel", "archivage"]));
    expect(f.softSkills).toEqual(expect.arrayContaining(["Ponctualité", "Discrétion"]));
  });
  it("« 0uagadougou » corrigé en Ouagadougou, diplôme sans « Profil : »", () => {
    expect(f.lieu).toBe("Ouagadougou");
    expect(f.diplome).toMatch(/^Etre titulaire d'un BTS/);
  });
  it("pièces et adresse de dépôt", () => {
    expect(f.documents).toEqual(expect.arrayContaining(["Demande manuscrite", "CV détaillé", "Copies des diplômes", "Pièce d'identité (CNIB / CNI / passeport)"]));
    expect(f.adresse).toMatch(/secrétariat de la DRH|secretariat de la DRH/i);
  });
});

describe("utilitaires", () => {
  it("findDates gère 1er décembre et formats courts", () => {
    expect(findDates("le 1er décembre 2026 puis 03-01-27").map((d) => d.iso)).toEqual(["2026-12-01", "2027-01-03"]);
  });
  it("cleanOcr répare rh(at)x(dot)com", () => {
    expect(cleanOcr("rh(at)exemple(dot)com")).toBe("rh@exemple.com");
  });
  it("texte vide -> champs vides", () => {
    const f = extractOffer("");
    expect(f.poste).toBe("");
    expect(f.hardSkills).toEqual([]);
  });
});
