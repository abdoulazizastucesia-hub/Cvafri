"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, RefreshCw, XCircle } from "lucide-react";

type State = {
  payment: { status: "PENDING" | "SUCCEEDED" | "FAILED"; offerLabel: string; amount: number; periodEnd: string | null; checkoutUrl: string | null };
  plan: { label: string; expiresAt: string | null };
};

const POLL_MS = 3000;
const MAX_WAIT_MS = 3 * 60_000;

export function PaymentReturn({ paymentId }: { paymentId: string }) {
  const [s, setS] = useState<State | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [netErr, setNetErr] = useState(false);
  const started = useRef(Date.now());

  useEffect(() => {
    let stop = false;
    let t: ReturnType<typeof setTimeout>;
    const tick = async () => {
      try {
        const res = await fetch(`/api/paiements/${paymentId}`, { cache: "no-store" });
        if (res.ok) {
          const j = (await res.json()) as State;
          if (stop) return;
          setS(j);
          setNetErr(false);
          if (j.payment.status !== "PENDING") return;
        } else setNetErr(true);
      } catch {
        setNetErr(true);
      }
      if (Date.now() - started.current > MAX_WAIT_MS) return setTimedOut(true);
      t = setTimeout(tick, POLL_MS);
    };
    tick();
    return () => { stop = true; clearTimeout(t); };
  }, [paymentId, timedOut]);

  const status = s?.payment.status ?? "PENDING";
  const date = (x: string) => new Date(x).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div data-testid="payment-return" data-status={status} className="rounded-3xl border border-line bg-white p-8 text-center shadow-card" aria-live="polite">
      {status === "SUCCEEDED" ? (
        <>
          <CheckCircle2 size={56} className="mx-auto text-success" />
          <h1 className="mt-4 text-2xl font-bold text-ink">Paiement confirmé 🎉</h1>
          <p className="mt-2 text-[15px] text-ink-body">
            <b>{s!.payment.offerLabel}</b> est actif{s!.plan.expiresAt ? <> jusqu&apos;au <b data-testid="return-expiry">{date(s!.plan.expiresAt)}</b></> : null}.
          </p>
          <Link href="/dashboard" data-testid="return-dashboard" className="btn-primary mt-6 h-11 w-full justify-center rounded-xl text-[15px] font-semibold">Aller à mon espace <ArrowRight size={16} /></Link>
          <Link href="/dashboard/abonnement" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">Voir mon abonnement</Link>
        </>
      ) : status === "FAILED" ? (
        <>
          <XCircle size={56} className="mx-auto text-danger" />
          <h1 className="mt-4 text-2xl font-bold text-ink">Paiement non abouti</h1>
          <p className="mt-2 text-[15px] text-ink-body">Le paiement a échoué ou a été annulé. Aucun montant n&apos;a été validé pour cette tentative.</p>
          <Link href="/tarifs" className="btn-primary mt-6 h-11 w-full justify-center rounded-xl text-[15px] font-semibold">Réessayer <RefreshCw size={16} /></Link>
          <Link href="/dashboard" className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">Retour à mon espace</Link>
        </>
      ) : (
        <>
          <Loader2 size={52} className="mx-auto animate-spin text-primary" />
          <h1 className="mt-4 text-2xl font-bold text-ink">Paiement en cours de confirmation…</h1>
          <p className="mt-2 text-[15px] text-ink-body">
            {timedOut
              ? "La confirmation prend plus de temps que prévu. Tu peux fermer cette page : ton offre sera activée automatiquement dès que le paiement sera confirmé."
              : "Nous vérifions ton paiement auprès de l'opérateur. Garde cette page ouverte quelques instants."}
          </p>
          {netErr && <p className="mt-2 text-[13px] font-medium text-warning-text">Connexion instable, nouvel essai…</p>}
          {timedOut && <button onClick={() => { started.current = Date.now(); setTimedOut(false); }} className="btn-ghost mt-5 h-11 w-full justify-center">Vérifier à nouveau</button>}
          {s?.payment.checkoutUrl && <a href={s.payment.checkoutUrl} className="mt-3 inline-block text-sm font-semibold text-primary hover:underline">Revenir à la page de paiement</a>}
        </>
      )}
    </div>
  );
}
