import { describe, expect, it } from "vitest";
import { knownOrigin, SITE_URL } from "../site";

describe("domaines", () => {
  it("domaine principal", () => expect(SITE_URL).toBe("https://cvafri.tech"));
  it("garde l'utilisateur sur un domaine connu", () => {
    expect(knownOrigin("cvafri.tech")).toBe("https://cvafri.tech");
    expect(knownOrigin("CVAFRI.vercel.app")).toBe("https://cvafri.vercel.app");
    expect(knownOrigin("cvafri.tech, proxy")).toBe("https://cvafri.tech");
  });
  it("refuse un hôte inconnu", () => {
    expect(knownOrigin("evil.example")).toBeNull();
    expect(knownOrigin("cvafri.tech.evil.example")).toBeNull();
    expect(knownOrigin(null)).toBeNull();
  });
});
