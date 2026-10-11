import { describe, expect, it } from "vitest";
import { formatPeriod, normalizeCvData, parseLegacyPeriod, sortFormations, langueDots, newFormation } from "../types";

describe("migration des CV v1", () => {
  it("convertit les champs plats en entrées multiples", () => {
    const v1 = {
      nom: "Ouédraogo", prenom: "Awa", diplome: "Licence en Gestion", etablissement: "UJKZ", specialite: "Finance", periodeFormation: "2019 – 2022",
      poste: "Assistante comptable", entreprise: "Coris Bank", missions: "Saisie\nRapprochements", periodeExperience: "2022 – Présent", lieuExperience: "Ouagadougou",
      competences: "Excel", posteVise: "Analyste", nationalite: "Burkinabè", ville: "Ouagadougou",
    };
    const v2 = normalizeCvData(v1);
    expect(v2.experiences).toHaveLength(1);
    expect(v2.experiences[0]).toMatchObject({ poste: "Assistante comptable", entreprise: "Coris Bank", lieu: "Ouagadougou", debut: "2022-01", enCours: true, fin: "" });
    expect(v2.formations[0]).toMatchObject({ niveau: "Licence", diplome: "Licence en Gestion", debut: "2019-01", fin: "2022-01", enCours: false });
    expect(v2.langues).toEqual([]);
    expect(v2).not.toHaveProperty("poste");
  });
  it("garde un CV v2 intact et ignore les valeurs invalides", () => {
    const v2 = normalizeCvData({ experiences: [{ id: "a", poste: "X", debut: "2021-13", enCours: true, fin: "2022-01" }], langues: [{ id: "l", nom: "Mooré", niveau: "N'importe", cecr: "Z9" }] });
    expect(v2.experiences[0]).toMatchObject({ id: "a", debut: "", fin: "", enCours: true });
    expect(v2.langues[0]).toMatchObject({ niveau: "Intermédiaire", cecr: "" });
  });
  it("supporte une entrée vide ou absurde", () => {
    expect(normalizeCvData(null).experiences).toEqual([]);
    expect(normalizeCvData("x").formations).toEqual([]);
  });
});

describe("dates", () => {
  it("formate les périodes", () => {
    expect(formatPeriod({ debut: "2022-03", fin: "", enCours: true })).toBe("Mars 2022 – À ce jour");
    expect(formatPeriod({ debut: "2019-09-15", fin: "2022-07", enCours: false })).toBe("15 septembre 2019 – juillet 2022");
    expect(formatPeriod({ debut: "", fin: "", enCours: false })).toBe("");
  });
  it("interprète les périodes libres", () => {
    expect(parseLegacyPeriod("mars 2021 - juin 2023")).toEqual({ debut: "2021-03", fin: "2023-06", enCours: false });
    expect(parseLegacyPeriod("")).toEqual({ debut: "", fin: "", enCours: false });
  });
  it("trie les formations de la plus récente à la plus ancienne (en cours d'abord)", () => {
    const a = { ...newFormation(), diplome: "BAC", fin: "2016-07" };
    const b = { ...newFormation(), diplome: "Master", enCours: true, debut: "2023-10" };
    const c = { ...newFormation(), diplome: "Licence", fin: "2022-07" };
    expect(sortFormations([a, b, c]).map((f) => f.diplome)).toEqual(["Master", "Licence", "BAC"]);
  });
  it("niveaux de langue → points", () => {
    expect(langueDots({ niveau: "Langue maternelle", cecr: "" })).toBe(5);
    expect(langueDots({ niveau: "Débutant", cecr: "" })).toBe(1);
    expect(langueDots({ niveau: "Débutant", cecr: "C1" })).toBe(4);
  });
});
