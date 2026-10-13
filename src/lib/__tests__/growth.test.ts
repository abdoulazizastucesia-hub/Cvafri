import { describe, it, expect } from "vitest";
import { renewalReminder, renewalOffer } from "../renewal-core";
import { computeReferralReward, makeReferralCode, normalizeReferralCode, REFERRAL_MAX_REWARDS } from "../referral-core";
import { isShareTokenFormat, normalizeWhatsappNumber, shareState, whatsappShareUrl } from "../share-core";
import { isTestOffer, maskEmail, revenueByMonth } from "../admin-core";
import { isOfferId } from "../plans";
import { buildNotifications } from "../notifications-core";

const NOW = new Date("2026-10-13T10:00:00Z");
const inDays = (d: number) => new Date(NOW.getTime() + d * 86_400_000);

describe("rappels de renouvellement", () => {
  const u = (plan: "PASS" | "PRO" | "PREMIUM" | "FREE", exp: Date | null, lastOffer?: string) => ({ role: "USER" as const, plan, planExpiresAt: exp, lastOffer });
  it("rien au-delà de J-3", () => expect(renewalReminder(u("PRO", inDays(5)), NOW)).toBeNull());
  it("J-3", () => {
    const r = renewalReminder(u("PRO", inDays(2.5)), NOW)!;
    expect(r.stage).toBe("j3");
    expect(r.offerId).toBe("pro-mensuel");
  });
  it("J-1 avec offre annuelle", () => {
    const r = renewalReminder(u("PREMIUM", inDays(0.5), "premium-annuel"), NOW)!;
    expect(r.stage).toBe("j1");
    expect(r.offerId).toBe("premium-annuel");
  });
  it("expirée (7 jours), puis plus rien", () => {
    expect(renewalReminder(u("PASS", inDays(-2)), NOW)!.stage).toBe("expired");
    expect(renewalReminder(u("PASS", inDays(-8)), NOW)).toBeNull();
  });
  it("clé distincte par étape et par période", () => {
    const a = renewalReminder(u("PRO", inDays(2)), NOW)!.key;
    const b = renewalReminder(u("PRO", inDays(0.5)), NOW)!.key;
    const c = renewalReminder(u("PRO", inDays(30.5)), inDays(28))!.key;
    expect(new Set([a, b, c]).size).toBe(3);
  });
  it("jamais pour Gratuit ni admin", () => {
    expect(renewalReminder(u("FREE", null), NOW)).toBeNull();
    expect(renewalReminder({ role: "ADMIN", plan: "PRO", planExpiresAt: inDays(1) }, NOW)).toBeNull();
  });
  it("Pass → pass-7j", () => expect(renewalOffer("PASS", "pro-annuel")).toBe("pass-7j"));
  it("apparaît en tête de la cloche", () => {
    const n = buildNotifications({ today: "2026-10-13", applications: [], cvs: [{ id: "c", title: "CV", createdAt: "2026-10-12T00:00:00Z" }], letters: [], reports: [], read: [], renewal: { key: "renew-j1-2026-10-14", title: "t", body: "b", href: "/tarifs?offre=pro-mensuel#offres", date: "2026-10-14", urgent: true } });
    expect(n[0].kind).toBe("abonnement");
  });
});

describe("parrainage", () => {
  it("code lisible et normalisé", () => {
    const c = makeReferralCode(new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7]));
    expect(normalizeReferralCode(c.toLowerCase())).toBe(c);
    expect(normalizeReferralCode("ABC")).toBeNull();
    expect(normalizeReferralCode("ABCDEFG0")).toBeNull();
    expect(normalizeReferralCode({})).toBeNull();
  });
  it("Gratuit → Pro 7 jours", () => {
    const r = computeReferralReward({ role: "USER", plan: "FREE", expiresAt: null, rewardsGranted: 0 }, NOW);
    expect(r).toEqual({ granted: true, plan: "PRO", expiresAt: inDays(7) });
  });
  it("Premium actif → prolongé, reste Premium", () => {
    const r = computeReferralReward({ role: "USER", plan: "PREMIUM", expiresAt: inDays(10), rewardsGranted: 3 }, NOW);
    expect(r).toEqual({ granted: true, plan: "PREMIUM", expiresAt: inDays(17) });
  });
  it("Pass actif → Pro jusqu'à fin du Pass + 7 j", () => {
    const r = computeReferralReward({ role: "USER", plan: "PASS", expiresAt: inDays(2), rewardsGranted: 0 }, NOW);
    expect(r).toEqual({ granted: true, plan: "PRO", expiresAt: inDays(9) });
  });
  it("Pro expiré → repart de maintenant", () => {
    const r = computeReferralReward({ role: "USER", plan: "PRO", expiresAt: inDays(-3), rewardsGranted: 0 }, NOW);
    expect(r).toEqual({ granted: true, plan: "PRO", expiresAt: inDays(7) });
  });
  it("plafond et admin", () => {
    expect(computeReferralReward({ role: "USER", plan: "FREE", expiresAt: null, rewardsGranted: REFERRAL_MAX_REWARDS }, NOW).granted).toBe(false);
    expect(computeReferralReward({ role: "ADMIN", plan: "FREE", expiresAt: null, rewardsGranted: 0 }, NOW).granted).toBe(false);
  });
});

describe("partage de CV et WhatsApp", () => {
  it("format de jeton strict", () => {
    expect(isShareTokenFormat("a".repeat(32))).toBe(true);
    expect(isShareTokenFormat("a".repeat(31))).toBe(false);
    expect(isShareTokenFormat("../" + "a".repeat(29))).toBe(false);
  });
  it("état actif / révoqué / expiré", () => {
    expect(shareState({ revokedAt: null, expiresAt: null }, NOW)).toBe("active");
    expect(shareState({ revokedAt: NOW, expiresAt: null }, NOW)).toBe("revoked");
    expect(shareState({ revokedAt: null, expiresAt: inDays(-1) }, NOW)).toBe("expired");
  });
  it("numéro WhatsApp normalisé, invalide → null", () => {
    expect(normalizeWhatsappNumber("+226 72 77 29 47")).toBe("22672772947");
    expect(normalizeWhatsappNumber("")).toBeNull();
    expect(normalizeWhatsappNumber("abc")).toBeNull();
    expect(normalizeWhatsappNumber(undefined)).toBeNull();
  });
  it("texte encodé dans wa.me", () => expect(whatsappShareUrl("a b&c")).toBe("https://wa.me/?text=a%20b%26c"));
});

describe("admin", () => {
  it("e-mail masqué", () => {
    expect(maskEmail("awa.ouedraogo@gmail.com")).toBe("a***o@g***.com");
    expect(maskEmail("ab@x.org")).toBe("a*@x***.org");
    expect(maskEmail("awa.ouedraogo@gmail.com")).not.toContain("ouedraogo");
  });
  it("revenus par mois hors tests et hors échecs", () => {
    const d = (s: string) => new Date(s);
    const r = revenueByMonth([
      { offer: "pro-mensuel", amount: 3500, status: "SUCCEEDED", createdAt: d("2026-10-02T00:00:00Z") },
      { offer: "pass-7j", amount: 2000, status: "SUCCEEDED", createdAt: d("2026-10-05T00:00:00Z") },
      { offer: "test-admin", amount: 200, status: "SUCCEEDED", createdAt: d("2026-10-05T00:00:00Z") },
      { offer: "pass-7j", amount: 2000, status: "FAILED", createdAt: d("2026-10-05T00:00:00Z") },
      { offer: "premium-annuel", amount: 63000, status: "SUCCEEDED", createdAt: d("2026-09-30T23:00:00Z") },
    ]);
    expect(r).toEqual([{ month: "2026-10", total: 5500, count: 2 }, { month: "2026-09", total: 63000, count: 1 }]);
    expect(isTestOffer("test-admin")).toBe(true);
  });
  it("offre : clés héritées du prototype refusées", () => {
    expect(isOfferId("constructor")).toBe(false);
    expect(isOfferId("toString")).toBe(false);
    expect(isOfferId("pro-mensuel")).toBe(true);
  });
});
