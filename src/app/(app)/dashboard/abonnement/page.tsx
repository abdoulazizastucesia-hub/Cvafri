import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CalendarClock, Crown, Receipt } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getEntitlements } from "@/lib/entitlements";
import { FREE_LIMITS, OFFERS, formatFcfa, isOfferId } from "@/lib/plans";
import { HubTopBar } from "@/components/hub/HubDashboard";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Mon abonnement — CVafri" };
export const dynamic = "force-dynamic";

const STATUS = {
  SUCCEEDED: { label: "Payé", cls: "bg-success-bg text-success-text" },
  PENDING: { label: "En attente", cls: "bg-warning-bg text-warning-text" },
  FAILED: { label: "Échoué", cls: "bg-danger/10 text-danger" },
} as const;

const d = (x: Date | string) => new Date(x).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const dt = (x: Date) => new Date(x).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Ouagadougou" });

function Meter({ label, used, max }: { label: string; used: number; max: number }) {
  const pct = Math.min(100, Math.round((used / max) * 100));
  return (
    <div>
      <p className="flex justify-between text-[13px]"><span className="font-medium text-ink">{label}</span><span className="font-mono text-ink-secondary">{Math.min(used, 99)} / {max}</span></p>
      <div className="mt-1.5 h-2 rounded-full bg-[#EEEAF6]"><div className={cn("h-2 rounded-full", used >= max ? "bg-warning" : "bg-primary")} style={{ width: `${pct}%` }} /></div>
    </div>
  );
}

export default async function AbonnementPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const [ent, payments] = await Promise.all([
    getEntitlements(user.id),
    prisma.payment.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 }),
  ]);
  const daysLeft = ent.expiresAt ? Math.max(0, Math.ceil((new Date(ent.expiresAt).getTime() - Date.now()) / 86400_000)) : null;
  return (
    <main className="px-4 pb-10 pt-6 sm:px-8 lg:pl-8 lg:pr-9 lg:pt-7">
      <HubTopBar title="Mon abonnement" subtitle="Ton offre, sa date d'expiration et l'historique de tes paiements." />

      <section className="mt-7 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <div data-testid="abo-plan" data-plan={ent.plan} className={cn("rounded-2xl border p-6", ent.paid ? "border-primary bg-[linear-gradient(135deg,#6542DC,#8A63F5)] text-white" : "border-[#EEEBF3] bg-white")}>
          <p className={cn("flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wider", ent.paid ? "text-white/80" : "text-ink-secondary")}><Crown size={16} /> Offre actuelle</p>
          <p data-testid="abo-plan-label" className="mt-2 text-3xl font-bold">{ent.planLabel}</p>
          <p data-testid="abo-expiry" className={cn("mt-2 flex items-start gap-2 text-[15px] sm:items-center sm:text-[14.5px]", ent.paid ? "text-white/90" : "text-ink-body")}>
            <CalendarClock size={16} className="shrink-0" />
            <span>{ent.expiresAt ? <>Active jusqu&apos;au <b>{d(ent.expiresAt)}</b> ({daysLeft} jour{daysLeft === 1 ? "" : "s"} restant{daysLeft === 1 ? "" : "s"})</> : ent.paid ? <>Sans expiration</> : <>Gratuit, pour toujours</>}</span>
          </p>
          {ent.paid && ent.expiresAt && <p className="mt-2 text-[13px] text-white/80">À l&apos;expiration, ton compte repasse automatiquement en Gratuit. Tes documents restent accessibles.</p>}
          <Link href="/tarifs" data-testid="abo-cta" className={cn("mt-5 inline-flex h-11 items-center gap-2 rounded-xl px-5 text-[14px] font-semibold", ent.paid ? "bg-white text-primary hover:bg-primary-muted" : "btn-primary")}>
            {ent.paid ? "Prolonger ou changer d'offre" : "Passer à Pro"} <ArrowRight size={16} />
          </Link>
        </div>
        <div className="rounded-2xl border border-[#EEEBF3] bg-white p-6">
          <p className="text-[15px] font-semibold text-ink">{ent.paid ? "Ton usage" : "Limites de l'offre Gratuite"}</p>
          {ent.paid ? (
            <ul className="mt-4 space-y-2 text-[14px] text-ink-body">
              <li>CV : <b>{ent.usage.cvs}</b> (illimités)</li>
              <li>Lettres : <b>{ent.usage.letters}</b> (illimitées)</li>
              <li>Scores ATS ce mois-ci : <b>{ent.usage.scoresThisMonth}</b> (illimités)</li>
            </ul>
          ) : (
            <div className="mt-4 space-y-4">
              <Meter label="CV" used={ent.usage.cvs} max={FREE_LIMITS.cvs} />
              <Meter label="Lettres de motivation" used={ent.usage.letters} max={FREE_LIMITS.letters} />
              <Meter label="Scores ATS ce mois-ci" used={ent.usage.scoresThisMonth} max={FREE_LIMITS.scoresPerMonth} />
              <p className="text-[12.5px] text-ink-secondary">Export Word, couleurs, mails, tracker, checklist et adaptation sont inclus dans Pro et le Pass Candidature.</p>
            </div>
          )}
        </div>
      </section>

      <section aria-labelledby="hist" className="mt-8 rounded-2xl border border-[#EEEBF3] bg-white">
        <h2 id="hist" className="flex items-center gap-2 border-b border-[#EEEBF3] px-6 py-4 text-[16px] font-semibold text-ink"><Receipt size={18} className="text-primary" /> Historique des paiements</h2>
        {payments.length === 0 ? (
          <p data-testid="abo-no-payments" className="px-6 py-8 text-center text-sm text-ink-secondary">Aucun paiement pour l&apos;instant.</p>
        ) : (
          <>
          <ul data-testid="abo-cards" className="divide-y divide-[#F1EEF6] sm:hidden">
            {payments.map((p) => (
              <li key={p.id} data-testid="abo-card" className="px-5 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[16px] font-semibold text-ink">{isOfferId(p.offer) ? OFFERS[p.offer].label : p.offer}{p.provider === "mock" && <span className="ml-1.5 rounded bg-surface px-1 text-[12px] text-ink-secondary">test</span>}</p>
                    <p className="mt-0.5 font-mono text-[13px] text-ink-secondary">{dt(p.createdAt)}</p>
                  </div>
                  <p className="shrink-0 font-mono text-[15px] font-semibold text-ink">{formatFcfa(p.amount)} FCFA</p>
                </div>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-[14px] text-ink-body">
                  <span className={cn("rounded-full px-2.5 py-0.5 text-[13px] font-semibold", STATUS[p.status].cls)}>{STATUS[p.status].label}</span>
                  {p.periodStart && p.periodEnd && <span>{d(p.periodStart)} → {d(p.periodEnd)}</span>}
                  {p.status === "PENDING" && <Link href={`/paiement/retour?p=${p.id}`} className="ml-auto inline-flex min-h-[44px] items-center font-semibold text-primary">Vérifier</Link>}
                </div>
              </li>
            ))}
          </ul>
          <div className="hidden overflow-x-auto sm:block">
            <table data-testid="abo-history" className="w-full min-w-[620px] text-left text-sm">
              <thead><tr className="text-[12.5px] text-ink-secondary"><th className="px-6 py-3 font-semibold">Date</th><th className="px-3 py-3 font-semibold">Offre</th><th className="px-3 py-3 font-semibold">Montant</th><th className="px-3 py-3 font-semibold">Statut</th><th className="px-6 py-3 font-semibold">Période</th></tr></thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} data-testid="abo-row" data-status={p.status} className="border-t border-[#F1EEF6]">
                    <td className="px-6 py-3 font-mono text-[13px] text-ink-body">{dt(p.createdAt)}</td>
                    <td className="px-3 py-3 font-medium text-ink">{isOfferId(p.offer) ? OFFERS[p.offer].label : p.offer}{p.provider === "mock" && <span className="ml-1.5 rounded bg-surface px-1 text-[10.5px] text-ink-secondary">test</span>}</td>
                    <td className="px-3 py-3 font-mono">{formatFcfa(p.amount)} FCFA</td>
                    <td className="px-3 py-3">
                      <span className={cn("rounded-full px-2 py-0.5 text-[12px] font-semibold", STATUS[p.status].cls)}>{STATUS[p.status].label}</span>
                      {p.status === "PENDING" && <Link href={`/paiement/retour?p=${p.id}`} className="ml-2 text-[12.5px] font-semibold text-primary hover:underline">Vérifier</Link>}
                    </td>
                    <td className="px-6 py-3 text-ink-body">{p.periodStart && p.periodEnd ? `${d(p.periodStart)} → ${d(p.periodEnd)}` : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </section>
    </main>
  );
}
