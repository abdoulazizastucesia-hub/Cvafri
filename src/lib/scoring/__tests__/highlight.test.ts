import { describe, expect, it } from "vitest";
import { highlightSegments } from "../highlight";
import { stems } from "../text";

describe("highlightSegments", () => {
  it("marque les expressions (accents, pluriels) et conserve le texte", () => {
    const text = "Maîtrise de la comptabilité générale et des logiciels SAGE.";
    const segs = highlightSegments(text, [
      { term: "comptabilité générale", stems: stems("comptabilité générale"), present: true },
      { term: "Sage", stems: stems("sage"), present: false },
    ]);
    expect(segs.map((s) => s.text).join("")).toBe(text);
    const marked = segs.filter((s) => s.kw).map((s) => s.text);
    expect(marked).toEqual(["comptabilité générale", "SAGE"]);
    expect(segs.find((s) => s.text === "SAGE")?.kw?.present).toBe(false);
  });
});

import { extractKeywords } from "../keywords";
import { mailtoHref } from "@/lib/templates/emails";

describe("extraction : vocabulaire générique", () => {
  it("« recrute » ne produit pas la compétence « recrutement »", () => {
    const kws = extractKeywords("La société recrute un comptable. Maîtrise de Sage et Excel exigée. Expérience en comptabilité générale.").map((k) => k.term.toLowerCase());
    expect(kws).not.toContain("recrutement");
    expect(kws).toContain("sage");
  });
});

describe("mailto", () => {
  it("encode objet et corps, garde l'adresse lisible", () => {
    const h = mailtoHref({ to: "rh@exemple.bf", subject: "Relance — poste", body: "Bonjour,\nMerci" });
    expect(h.startsWith("mailto:rh@exemple.bf?subject=Relance%20%E2%80%94%20poste&body=Bonjour%2C%0AMerci")).toBe(true);
  });
});

describe("extraction : expressions et nationalités", () => {
  it("regroupe « tableaux croisés dynamiques » et ignore « burkinabè »", () => {
    const kws = extractKeywords("Maîtrise d'Excel (tableaux croisés dynamiques). Connaissance de la fiscalité burkinabè. Esprit d'équipe.").map((k) => k.term.toLowerCase());
    expect(kws).toContain("tableaux croisés dynamiques");
    expect(kws).toContain("esprit d'équipe");
    expect(kws.some((k) => k.includes("burkinab"))).toBe(false);
    expect(kws).not.toContain("croisés");
  });
});
