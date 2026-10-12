import { describe, expect, it } from "vitest";
import { emptyCv, normalizeCvData } from "@/components/cv/types";
import { DEFAULT_ORDER, FREE_TEMPLATES, MAX_INTERETS, TEMPLATES, TEMPLATE_IDS, defaultTemplateFor, normalizeOrder } from "../cv-templates";
import { buildCvView } from "../cv-view";
import { cvDataSchema } from "../validation";

describe("modèles de CV", () => {
  it("6 modèles, dont 2 gratuits (Moderne, Minimal ATS)", () => {
    expect(TEMPLATE_IDS.length).toBeGreaterThanOrEqual(6);
    expect([...FREE_TEMPLATES].sort()).toEqual(["minimal", "moderne"]);
    expect(new Set(TEMPLATES.map((t) => t.layout))).toEqual(new Set(["single", "sidebar", "twocol"]));
  });
  it("un ancien CV sans modèle passe en Moderne, sans perdre ses données", () => {
    const old = normalizeCvData({ nom: "Ouédraogo", competences: "Excel" });
    expect(old.template).toBe("moderne");
    expect(old.police).toBe("jakarta");
    expect(old.profil).toBe("");
    expect(old.interets).toEqual([]);
    expect(old.ordre).toEqual(DEFAULT_ORDER);
    expect(old.photoForme).toBe("rond");
    expect(old.competences).toBe("Excel");
  });
  it("valeurs inconnues ramenées aux défauts", () => {
    const d = normalizeCvData({ template: "bidon", police: "comic", photoForme: "triangle", ordre: ["langues", "x", "langues"] });
    expect(d.template).toBe("moderne");
    expect(d.police).toBe("jakarta");
    expect(d.photoForme).toBe("rond");
    expect(d.ordre[0]).toBe("langues");
    expect([...d.ordre].sort()).toEqual([...DEFAULT_ORDER].sort());
    expect(normalizeOrder(["infos"])).toHaveLength(DEFAULT_ORDER.length);
  });
  it("centres d'intérêt : nettoyés, dédoublonnés, limités", () => {
    const d = normalizeCvData({ interets: [" Lecture ", "lecture", "", "Sport", ...Array.from({ length: 12 }, (_, i) => `Loisir ${i}`)] });
    expect(d.interets[0]).toBe("Lecture");
    expect(d.interets.filter((x) => x.toLowerCase() === "lecture")).toHaveLength(1);
    expect(d.interets.length).toBe(MAX_INTERETS);
  });
  it("Minimal ATS par défaut en International", () => {
    expect(defaultTemplateFor("intl")).toBe("minimal");
    expect(defaultTemplateFor("local")).toBe("moderne");
  });
  it("schéma : modèle inconnu ramené à Moderne, nouveaux champs acceptés", () => {
    const bad = cvDataSchema.safeParse({ ...emptyCv, template: "bidon" });
    expect(bad.success && bad.data.template).toBe("moderne");
    expect(cvDataSchema.safeParse({ ...emptyCv, template: "elegant", police: "lora", profil: "Bonjour", interets: ["Lecture"], masquees: ["interets"] }).success).toBe(true);
  });
  it("vue : ordre, sections masquées, colonnes et mode International", () => {
    const data = { photo: "", ...normalizeCvData({ prenom: "Awa", nationalite: "Burkinabè", photo: "data:image/png;base64,AA", competences: "Excel, Sage", langues: [{ id: "l", nom: "Français", niveau: "Courant", cecr: "" }], interets: ["Lecture"], profil: "Profil", template: "elegant", ordre: ["langues", "competences"], masquees: ["interets", "profil"] }) } as import("@/components/cv/types").CvData;
    const v = buildCvView(data, "local");
    expect(v.sections.slice(0, 2)).toEqual(["langues", "competences"]);
    expect(v.sections).not.toContain("interets");
    expect(v.profil).toBe("");
    expect(v.side).toContain("langues");
    expect(v.main).not.toContain("langues");
    const intl = buildCvView(data, "intl");
    expect(intl.photo).toBe("");
    expect(intl.infos.some((i) => i.kind === "nationalite")).toBe(false);
  });
});
