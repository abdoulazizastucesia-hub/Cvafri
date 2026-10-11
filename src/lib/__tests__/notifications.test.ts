import { describe, expect, it } from "vitest";
import { buildNotifications, mergeRead } from "../notifications-core";
import { helpFor } from "../help-tips";

const base = {
  today: "2026-10-11",
  applications: [
    { id: "a1", company: "Orange", position: "Comptable", status: "ENVOYEE", followUpAt: "2026-10-08" },
    { id: "a2", company: "Sonabel", position: "Juriste", status: "ENTRETIEN", followUpAt: "2026-10-11" },
    { id: "a3", company: "Coris", position: "Analyste", status: "ENVOYEE", followUpAt: "2026-10-30" },
    { id: "a4", company: "Ecobank", position: "Caissier", status: "REFUS", followUpAt: "2026-10-01" },
  ],
  cvs: [{ id: "c1", title: "CV Comptable", createdAt: "2026-10-10T10:00:00Z" }, { id: "c0", title: "Vieux CV", createdAt: "2026-01-01T10:00:00Z" }],
  letters: [{ id: "l1", title: "Lettre Orange", createdAt: "2026-10-11T08:00:00Z" }],
  reports: [
    { id: "r2", cvId: "c1", cvTitle: "CV Comptable", atsScore: 55, tip: "Ajoute une accroche.", createdAt: "2026-10-11T09:00:00Z" },
    { id: "r1", cvId: "c1", cvTitle: "CV Comptable", atsScore: 40, tip: null, createdAt: "2026-10-01T09:00:00Z" },
    { id: "r3", cvId: "c9", cvTitle: "Bon CV", atsScore: 88, tip: null, createdAt: "2026-10-11T09:00:00Z" },
  ],
  read: [] as string[],
};

describe("notifications", () => {
  it("relances dues/en retard en tête, puis documents récents et score ATS faible", () => {
    const n = buildNotifications(base);
    expect(n.map((x) => x.key)).toEqual(["relance-a1-2026-10-08", "relance-a2-2026-10-11", "ats-r2", "lettre-l1", "cv-c1"]);
    expect(n[0].title).toBe("Relance en retard (3 j)");
    expect(n[1].title).toBe("Relance à faire aujourd'hui");
    expect(n.find((x) => x.kind === "ats")!.body).toContain("Ajoute une accroche.");
  });
  it("état lu persistant", () => {
    const n = buildNotifications({ ...base, read: ["cv-c1", "ats-r2"] });
    expect(n.filter((x) => !x.read)).toHaveLength(3);
    expect(mergeRead(["x"], ["y", "x"])).toEqual(["y", "x"]);
    expect(mergeRead(null, ["a"])).toEqual(["a"]);
  });
  it("aucune donnée : liste vide", () => {
    expect(buildNotifications({ ...base, applications: [], cvs: [], letters: [], reports: [] })).toEqual([]);
  });
  it("astuces contextuelles", () => {
    expect(helpFor("/dashboard/scores").title).toMatch(/ATS/);
    expect(helpFor("/dashboard/lettres/editer").title).toBe("Astuces lettre");
    expect(helpFor("/dashboard").title).toBe("Bien démarrer");
  });
});
