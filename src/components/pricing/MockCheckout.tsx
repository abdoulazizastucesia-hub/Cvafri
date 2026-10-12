"use client";

import { useState } from "react";
import { Loader2, ShieldCheck } from "lucide-react";
import { formatFcfa } from "@/lib/plans";

export function MockCheckout({ reference, label, amount, email }: { reference: string; label: string; amount: number; email: string }) {
  const [busy, setBusy] = useState<"PAID" | "FAILED" | null>(null);
  const [err, setErr] = useState("");
  const go = async (outcome: "PAID" | "FAILED") => {
    setBusy(outcome);
    const res = await fetch(`/api/paiements/mock/${reference}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ outcome }) });
    const j = await res.json().catch(() => ({}));
    if (res.ok && j.returnUrl) return window.location.assign(j.returnUrl);
    setErr(j.error ?? "Erreur");
    setBusy(null);
  };
  return (
    <main className="grid min-h-[100dvh] place-items-center bg-[#0F1238] px-4">
      <div data-testid="mock-checkout" className="w-full max-w-sm rounded-3xl bg-white p-7 shadow-card">
        <p className="rounded-lg bg-warning-bg px-3 py-1.5 text-center text-[12px] font-semibold text-warning-text">Paiement de TEST — prestataire factice (local)</p>
        <p className="mt-5 text-sm text-ink-secondary">Payer à CVafri</p>
        <p className="mt-1 text-lg font-bold text-ink">{label}</p>
        <p className="mt-2 font-mono text-3xl font-semibold text-ink">{formatFcfa(amount)} <span className="text-base">FCFA</span></p>
        <p data-testid="mock-fee-note" className="mt-1 text-[13px] text-ink-secondary">+ frais de paiement Mobile Money à la charge du client</p>
        <p className="mt-2 text-[13px] text-ink-secondary">{email}</p>
        <button data-testid="mock-pay" disabled={!!busy} onClick={() => go("PAID")} className="btn-primary mt-6 h-12 w-full justify-center rounded-xl text-[15px] font-semibold">
          {busy === "PAID" && <Loader2 size={16} className="animate-spin" />} Payer (succès simulé)
        </button>
        <button data-testid="mock-fail" disabled={!!busy} onClick={() => go("FAILED")} className="focus-ring mt-2 h-11 w-full rounded-xl border border-line text-[14px] font-medium text-danger hover:bg-danger/5">
          {busy === "FAILED" && <Loader2 size={16} className="mr-2 inline animate-spin" />} Simuler un échec
        </button>
        {err && <p className="mt-3 text-sm text-danger">{err}</p>}
        <p className="mt-5 flex items-center justify-center gap-1.5 text-[12px] text-ink-secondary"><ShieldCheck size={14} /> Webhook signé HMAC comme SasPay</p>
      </div>
    </main>
  );
}
