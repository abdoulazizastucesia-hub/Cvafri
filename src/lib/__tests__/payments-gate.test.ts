import { afterEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { isPaymentTester, paymentsEnabledFor } from "../payments/config";
import { OFFERS } from "../plans";

const admin = { email: "admin@cvafri.app", role: "ADMIN" };
const user = { email: "a@b.com", role: "USER" };
afterEach(() => vi.unstubAllEnvs());

describe("phase de test : paiement réservé à l'admin", () => {
  it("seul admin@cvafri.app avec le rôle ADMIN est testeur", () => {
    expect(isPaymentTester(admin)).toBe(true);
    expect(isPaymentTester({ email: "admin@cvafri.app", role: "USER" })).toBe(false);
    expect(isPaymentTester({ email: "autre@cvafri.app", role: "ADMIN" })).toBe(false);
    expect(isPaymentTester(null)).toBe(false);
  });
  it("PAYMENTS_ENABLED=true sans PAYMENTS_PUBLIC : admin oui, public non", () => {
    vi.stubEnv("PAYMENTS_ENABLED", "true");
    vi.stubEnv("SASPAY_SECRET_KEY", "sk_live_x");
    vi.stubEnv("SASPAY_WEBHOOK_SECRET", "s");
    vi.stubEnv("PAYMENTS_PUBLIC", "");
    expect(paymentsEnabledFor(admin)).toBe(true);
    expect(paymentsEnabledFor(user)).toBe(false);
    expect(paymentsEnabledFor(null)).toBe(false);
    vi.stubEnv("PAYMENTS_PUBLIC", "true");
    expect(paymentsEnabledFor(user)).toBe(true);
  });
  it("paiements coupés : personne", () => {
    vi.stubEnv("PAYMENTS_ENABLED", "false");
    expect(paymentsEnabledFor(admin)).toBe(false);
  });
  it("offre de test à 200 XOF marquée adminOnly", () => {
    expect(OFFERS["test-admin"]).toMatchObject({ amount: 200, adminOnly: true, plan: "PASS" });
  });
});
