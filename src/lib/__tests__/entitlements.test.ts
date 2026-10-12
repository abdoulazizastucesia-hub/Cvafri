import { describe, expect, it } from "vitest";
import { can, canBuy, effectivePlan, monthStart, nextPeriod } from "../entitlements-core";
import { OFFERS, PREMIUM_ANNUAL_SAVING, addDuration, annualInfo, isOfferId } from "../plans";

const now = new Date("2026-10-11T12:00:00Z");
const inDays = (n: number) => new Date(now.getTime() + n * 86400_000);

describe("effectivePlan", () => {
  it("FREE reste FREE", () => expect(effectivePlan({ plan: "FREE", planExpiresAt: null }, now)).toEqual({ plan: "FREE", expiresAt: null }));
  it("plan payant actif", () => expect(effectivePlan({ plan: "PRO", planExpiresAt: inDays(3) }, now).plan).toBe("PRO"));
  it("plan expiré -> FREE automatiquement", () => {
    expect(effectivePlan({ plan: "PASS", planExpiresAt: inDays(-1) }, now).plan).toBe("FREE");
    expect(effectivePlan({ plan: "PREMIUM", planExpiresAt: now }, now).plan).toBe("FREE");
  });
  it("plan payant sans date (incohérent) -> FREE", () => expect(effectivePlan({ plan: "PRO", planExpiresAt: null }, now).plan).toBe("FREE"));
  it("admin = PREMIUM permanent, même avec un plan expiré", () => {
    expect(effectivePlan({ plan: "FREE", planExpiresAt: null, role: "ADMIN" }, now)).toEqual({ plan: "PREMIUM", expiresAt: null });
    expect(effectivePlan({ plan: "PRO", planExpiresAt: inDays(-10), role: "ADMIN" }, now).plan).toBe("PREMIUM");
  });
});

describe("can (limites gratuites)", () => {
  it("1 CV", () => {
    expect(can("FREE", "cv", { cvs: 0 })).toBe(true);
    expect(can("FREE", "cv", { cvs: 1 })).toBe(false);
    expect(can("FREE", "cv", { cvs: 5 })).toBe(false); // ancien compte : garde ses CV, n'en crée plus
  });
  it("1 lettre, 1 score par mois", () => {
    expect(can("FREE", "letter", { letters: 0 })).toBe(true);
    expect(can("FREE", "letter", { letters: 1 })).toBe(false);
    expect(can("FREE", "score", { scoresThisMonth: 0 })).toBe(true);
    expect(can("FREE", "score", { scoresThisMonth: 1 })).toBe(false);
  });
  it("fonctions payantes refusées en gratuit", () => {
    for (const f of ["word", "color", "email", "tracker", "checklist", "adapter"] as const) expect(can("FREE", f)).toBe(false);
  });
  it("tout est illimité pour PASS / PRO / PREMIUM", () => {
    for (const p of ["PASS", "PRO", "PREMIUM"] as const) {
      expect(can(p, "cv", { cvs: 999 })).toBe(true);
      expect(can(p, "score", { scoresThisMonth: 999 })).toBe(true);
      expect(can(p, "word")).toBe(true);
      expect(can(p, "color")).toBe(true);
    }
  });
  it("le quota de scores repart au 1er du mois (UTC)", () => expect(monthStart(new Date("2026-10-31T23:59:00Z")).toISOString()).toBe("2026-10-01T00:00:00.000Z"));
});

describe("périodes", () => {
  it("Pass = 7 jours, Pro = 1 mois, Premium annuel = 12 mois", () => {
    expect(addDuration(now, OFFERS["pass-7j"].duration).toISOString()).toBe("2026-10-18T12:00:00.000Z");
    expect(addDuration(now, OFFERS["pro-mensuel"].duration).toISOString()).toBe("2026-11-11T12:00:00.000Z");
    expect(addDuration(now, OFFERS["premium-annuel"].duration).toISOString()).toBe(new Date(now.getTime() + 365 * 86400_000).toISOString());
  });
  it("31 janvier + 1 mois = fin février", () => expect(addDuration(new Date("2027-01-31T10:00:00Z"), { months: 1 }).toISOString()).toBe("2027-02-28T10:00:00.000Z"));
  it("même offre active : prolongation depuis l'expiration", () => {
    const r = nextPeriod({ plan: "PRO", expiresAt: inDays(10) }, "PRO", (f) => addDuration(f, { months: 1 }), now);
    expect(r.start).toEqual(inDays(10));
  });
  it("montée en gamme ou compte gratuit : démarre maintenant", () => {
    expect(nextPeriod({ plan: "PASS", expiresAt: inDays(3) }, "PRO", (f) => f, now).start).toEqual(now);
    expect(nextPeriod({ plan: "FREE", expiresAt: null }, "PASS", (f) => f, now).start).toEqual(now);
  });
  it("achat d'une offre inférieure refusé", () => {
    expect(canBuy("PREMIUM", "PRO")).toBe(false);
    expect(canBuy("PRO", "PASS")).toBe(false);
    expect(canBuy("PRO", "PRO")).toBe(true);
    expect(canBuy("FREE", "PASS")).toBe(true);
  });
  it("économie Premium annuel affichée", () => expect(PREMIUM_ANNUAL_SAVING).toEqual({ amount: 27000, percent: 30 }));
});

describe("annuel = 12 mensualités −30 %", () => {
  it("Pro 42 000 → 29 400, 2 450 / mois", () => expect(annualInfo("PRO")).toEqual({ full: 42000, amount: 29400, perMonth: 2450, saving: 12600, percent: 30 }));
  it("Premium 90 000 → 63 000, 5 250 / mois", () => expect(annualInfo("PREMIUM")).toEqual({ full: 90000, amount: 63000, perMonth: 5250, saving: 27000, percent: 30 }));
  it("offres annuelles de 365 jours, Pass inchangé", () => {
    expect(isOfferId("pro-annuel")).toBe(true);
    expect(OFFERS["pro-annuel"]).toMatchObject({ plan: "PRO", amount: 29400, duration: { days: 365 } });
    expect(OFFERS["premium-annuel"]).toMatchObject({ plan: "PREMIUM", amount: 63000, duration: { days: 365 } });
    expect(OFFERS["pass-7j"]).toMatchObject({ amount: 2000, duration: { days: 7 } });
  });
});

describe("Scanner d'offre : Premium uniquement", () => {
  it("refusé à Gratuit, Pass et Pro ; accordé à Premium", async () => {
    const { can } = await import("../entitlements-core");
    expect(can("FREE", "scanner")).toBe(false);
    expect(can("PASS", "scanner")).toBe(false);
    expect(can("PRO", "scanner")).toBe(false);
    expect(can("PREMIUM", "scanner")).toBe(true);
  });
});
