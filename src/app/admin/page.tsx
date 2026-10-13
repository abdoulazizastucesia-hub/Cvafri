import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { adminStats } from "@/lib/admin";
import { formatFcfa, OFFERS, isOfferId } from "@/lib/plans";
import { Logo } from "@/components/ui/Logo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin — CVafri", robots: { index: false, follow: false } };

const dt = (iso: string) => new Date(iso).toLocaleString("fr-FR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Ouagadougou" });
const monthLabel = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" });
const offerLabel = (o: string) => (isOfferId(o) ? OFFERS[o].label : o);
const STATUS: Record<string, string> = { SUCCEEDED: "Réussi", PENDING: "En attente", FAILED: "Échoué" };
const STATUS_CLS: Record<string, string> = { SUCCEEDED: "bg-success-bg text-success-text", PENDING: "bg-warning-bg text-warning-text", FAILED: "bg-danger/10 text-danger" };

function Stat({ label, value, sub, testid }: { label: string; value: string; sub?: string; testid?: string }) {
  return (
    <div data-testid={testid} className="rounded-2xl border border-line bg-white p-4">
      <p className="text-[13px] text-ink-secondary">{label}</p>
      <p className="mt-1 text-[26px] font-extrabold tracking-[-0.02em] text-ink">{value}</p>
      {sub && <p className="mt-0.5 text-[12.5px] text-ink-secondary">{sub}</p>}
    </div>
  );
}

/** Tableau de bord administrateur : 404 pour toute personne non administratrice (même non connectée). */
export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") notFound();
  const s = await adminStats();
  return (
    <main className="min-h-[100dvh] bg-[#FAF9FE] pb-24">
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Logo className="[&_span:last-child]:text-[20px]" />
          <Link href="/dashboard" className="focus-ring inline-flex h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-primary hover:bg-primary-muted"><ArrowLeft size={16} /> Dashboard</Link>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
        <h1 className="text-[26px] font-extrabold tracking-[-0.02em] text-ink sm:text-[32px]">Administration</h1>
        <p className="mt-1 text-[14px] text-ink-secondary">Données agrégées. Les adresses e-mail sont masquées ; aucune exportation n&apos;est proposée.</p>

        <section className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4" data-testid="admin-users">
          <Stat label="Inscrits" value={String(s.users.total)} testid="admin-total" />
          <Stat label="Inscrits (7 j)" value={String(s.users.d7)} />
          <Stat label="Inscrits (30 j)" value={String(s.users.d30)} />
          <Stat label="Revenus encaissés" value={`${formatFcfa(s.revenue.total)} F`} sub={`${s.revenue.count} paiement(s)${s.revenue.testExcluded ? ` · ${s.revenue.testExcluded} test exclu(s)` : ""}`} testid="admin-revenue" />
        </section>

        <section className="mt-3 grid grid-cols-3 gap-3" data-testid="admin-active">
          <Stat label="Pass actifs" value={String(s.active.PASS)} />
          <Stat label="Pro actifs" value={String(s.active.PRO)} />
          <Stat label="Premium actifs" value={String(s.active.PREMIUM)} />
        </section>
        <p className="mt-2 text-[12.5px] text-ink-secondary">Revenus = montants des offres payés (FCFA). Les frais Mobile Money sont à la charge du client et ne sont pas inclus. Parrainages récompensés : {s.referrals} · liens CV actifs : {s.shares}.</p>

        <section className="mt-8">
          <h2 className="text-[18px] font-bold text-ink">Revenus par mois</h2>
          <div className="mt-3 overflow-x-auto rounded-2xl border border-line bg-white">
            <table className="w-full min-w-[320px] text-left text-[14px]" data-testid="admin-months">
              <thead className="bg-surface text-ink-secondary"><tr><th className="px-4 py-2.5 font-semibold">Mois</th><th className="px-4 py-2.5 font-semibold">Paiements</th><th className="px-4 py-2.5 text-right font-semibold">Total (FCFA)</th></tr></thead>
              <tbody>
                {s.revenue.months.length === 0 && <tr><td colSpan={3} className="px-4 py-4 text-ink-secondary">Aucun revenu pour le moment.</td></tr>}
                {s.revenue.months.map((m) => (
                  <tr key={m.month} className="border-t border-line"><td className="px-4 py-2.5 capitalize">{monthLabel(m.month)}</td><td className="px-4 py-2.5">{m.count}</td><td className="px-4 py-2.5 text-right font-semibold">{formatFcfa(m.total)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-[18px] font-bold text-ink">Derniers paiements</h2>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white" data-testid="admin-payments">
            {s.payments.length === 0 && <li className="px-4 py-4 text-[14px] text-ink-secondary">Aucun paiement.</li>}
            {s.payments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-[14px]">
                <span className={`rounded-full px-2 py-0.5 text-[12px] font-semibold ${STATUS_CLS[p.status] ?? ""}`}>{STATUS[p.status] ?? p.status}</span>
                <span className="font-semibold text-ink">{offerLabel(p.offer)}{p.test && <span className="ml-1.5 rounded bg-[#ECE8F6] px-1.5 py-0.5 text-[11px] font-semibold text-ink-secondary">TEST</span>}</span>
                <span className="text-ink">{formatFcfa(p.amount)} {p.currency === "XOF" ? "F" : p.currency}</span>
                <span className="text-ink-secondary">{p.email}</span>
                <span className="ml-auto text-[12.5px] text-ink-secondary">{dt(p.date)}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-8">
          <h2 className="text-[18px] font-bold text-ink">Inscriptions récentes</h2>
          <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-white" data-testid="admin-signups">
            {s.signups.map((u, i) => (
              <li key={i} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 text-[14px]">
                <span className="text-ink">{u.email}</span>
                <span className="rounded-full bg-surface px-2 py-0.5 text-[12px] font-semibold text-ink-body">{u.plan}</span>
                <span className="ml-auto text-[12.5px] text-ink-secondary">{dt(u.date)}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
