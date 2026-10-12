"use client";
// TEMPORAIRE — bouton de paiement réel de test (200 FCFA), affiché uniquement à admin@cvafri.app (contrôle serveur dans startCheckout).
import { useState } from "react";
import { Loader2 } from "lucide-react";

export function AdminTestPay() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  async function pay() {
    setBusy(true);
    setErr(null);
    try {
      const r = await fetch("/api/paiements/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ offer: "test-admin" }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && typeof j.checkoutUrl === "string" && j.checkoutUrl.startsWith("https://")) { window.location.href = j.checkoutUrl; return; }
      setErr(j.error ?? "Erreur");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div data-testid="admin-test-pay" className="mx-auto mt-8 max-w-md rounded-2xl border-2 border-dashed border-primary/40 bg-white p-5 text-center">
      <p className="text-[15px] font-semibold text-ink">Test de paiement réel (administrateur)</p>
      <p className="mt-1 text-[13.5px] text-ink-secondary">200 FCFA + frais SasPay (≈ 7,50 FCFA). Visible uniquement par toi.</p>
      <button type="button" onClick={pay} disabled={busy} data-testid="admin-test-pay-btn" className="btn-primary mt-4 h-12 w-full justify-center gap-2">
        {busy && <Loader2 size={16} className="animate-spin" />} Payer 200 FCFA (test)
      </button>
      {err && <p className="mt-2 text-[13px] text-red-600">{err}</p>}
    </div>
  );
}
