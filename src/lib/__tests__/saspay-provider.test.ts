import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { saspayProvider } from "../payments/saspay";
import { signWebhook } from "../payments/signature";

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

describe("SasPay provider", () => {
  beforeEach(() => {
    process.env.SASPAY_SECRET_KEY = "sk_test_dummy";
    process.env.SASPAY_WEBHOOK_SECRET = "whsec_dummy";
  });
  afterEach(() => vi.unstubAllGlobals());

  it("checkout : montant décimal, Bearer, return_url ; réponse enveloppée {success,data}", async () => {
    const f = vi.fn(async () => json({ success: true, data: { id: "c9a1", checkout_url: "https://pay.saspay.me/c/abc", status: "PENDING" } }, 201));
    vi.stubGlobal("fetch", f);
    const r = await saspayProvider.createCheckout({ paymentId: "p1", amount: 3500, currency: "XOF", description: "Pro", customerEmail: "a@b.c", customerName: "A B", returnUrl: "https://x/paiement/retour?p=p1", appUrl: "https://x", metadata: { payment_id: "p1" } });
    expect(r).toEqual({ providerRef: "c9a1", checkoutUrl: "https://pay.saspay.me/c/abc" });
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.saspay.me/api/v1/checkout-sessions/");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer sk_test_dummy");
    expect(JSON.parse(String(init.body))).toMatchObject({ amount: "3500.00", currency: "XOF", return_url: "https://x/paiement/retour?p=p1", fee_charge_mode: "ADD_ON" });
  });

  it("statut : session PAID + transaction vérifiée SUCCESS -> SUCCEEDED avec montant", async () => {
    vi.stubGlobal("fetch", vi.fn(async (u: string) =>
      u.includes("/status/")
        ? json({ id: "c9a1", status: "PAID", transaction_id: "t1", transaction_status: "SUCCESS" })
        : json({ id: "t1", status: "SUCCESS", requested_amount: "3500.00", currency: "XOF" })
    ));
    expect(await saspayProvider.fetchStatus("c9a1")).toMatchObject({ status: "SUCCEEDED", txnId: "t1", amount: 3500, currency: "XOF" });
  });

  it("statut : la page de retour seule ne suffit pas — transaction PENDING -> PENDING", async () => {
    vi.stubGlobal("fetch", vi.fn(async (u: string) => (u.includes("/status/") ? json({ status: "PAID", transaction_id: "t1" }) : json({ status: "PENDING", requested_amount: "3500.00" }))));
    expect((await saspayProvider.fetchStatus("c9a1")).status).toBe("PENDING");
  });

  it("statut : session expirée -> FAILED ; sans transaction -> PENDING", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => json({ status: "EXPIRED", transaction_id: null })));
    expect((await saspayProvider.fetchStatus("c")).status).toBe("FAILED");
    vi.stubGlobal("fetch", vi.fn(async () => json({ status: "PENDING", transaction_id: null })));
    expect((await saspayProvider.fetchStatus("c")).status).toBe("PENDING");
  });

  it("erreur HTTP : exception sans fuite de la clé", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => json({ code: "authentication_failed" }, 401)));
    await expect(saspayProvider.fetchStatus("c")).rejects.toThrow(/HTTP 401/);
    await expect(saspayProvider.fetchStatus("c")).rejects.not.toThrow(/sk_test/);
  });

  it("webhook : signature valide acceptée, invalide refusée", () => {
    const body = JSON.stringify({ event: "transaction.success", data: { id: "t1", status: "SUCCESS" } });
    const ts = String(Math.floor(Date.now() / 1000));
    const ok = saspayProvider.parseWebhook(body, new Headers({ "x-webhook-signature": signWebhook(body, ts, "whsec_dummy"), "x-webhook-timestamp": ts }));
    expect(ok).toEqual({ ok: true, event: { event: "transaction.success", txnId: "t1", status: "SUCCESS" } });
    const bad = saspayProvider.parseWebhook(body, new Headers({ "x-webhook-signature": signWebhook(body, ts, "autre"), "x-webhook-timestamp": ts }));
    expect(bad.ok).toBe(false);
  });
});
