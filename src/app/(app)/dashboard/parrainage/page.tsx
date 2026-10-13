import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { referralStats } from "@/lib/referral";
import { HubTopBar } from "@/components/hub/HubDashboard";
import { ReferralCard } from "@/components/referral/ReferralCard";

export const metadata: Metadata = { title: "Parrainage — CVafri" };
export const dynamic = "force-dynamic";

export default async function ParrainagePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const s = await referralStats(user.id);
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "cvafri.vercel.app";
  const proto = h.get("x-forwarded-proto") ?? "https";
  const link = `${proto}://${host}/r/${s.code}`;
  return (
    <main className="px-4 pb-10 pt-6 sm:px-8 lg:pl-8 lg:pr-9 lg:pt-7">
      <HubTopBar title="Parrainage" subtitle="Invite tes proches : gagne 7 jours de Pro à chaque filleul qui active une offre." />
      <ReferralCard link={link} code={s.code} stats={{ referees: s.referees, rewardsGranted: s.rewardsGranted, daysEarned: s.daysEarned, max: s.max, rewardDays: s.rewardDays }} />
      <section className="mt-6 rounded-2xl border border-[#EEEBF3] bg-white p-6">
        <h2 className="text-[16px] font-semibold text-ink">Comment ça marche ?</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-[14.5px] text-ink-body">
          <li>Partage ton lien (WhatsApp, SMS, réseaux…).</li>
          <li>Ton filleul crée son compte CVafri avec ce lien.</li>
          <li>Dès que son <b>premier paiement</b> est confirmé (Pass, Pro ou Premium), tu reçois <b>+{s.rewardDays} jours de Pro</b> — ou ton offre actuelle est prolongée de {s.rewardDays} jours.</li>
        </ol>
        <p className="mt-3 text-[13px] text-ink-secondary">Jusqu&apos;à {s.max} récompenses par compte. Une inscription seule ne donne pas de bonus ; le parrainage de soi-même ou d&apos;un compte existant n&apos;est pas possible.</p>
      </section>
    </main>
  );
}
