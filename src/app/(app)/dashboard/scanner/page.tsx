import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Camera, CheckCircle2, FileText, Lock, ScanLine, Sparkles } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { listCvs } from "@/lib/cvs";
import { planOf } from "@/lib/entitlements";
import { can } from "@/lib/entitlements-core";
import { Scanner } from "@/components/modules/Scanner";
import { HubTopBar } from "@/components/hub/HubDashboard";

export const metadata: Metadata = { title: "Scanner d'offre — CVafri" };
export const dynamic = "force-dynamic";

export default async function ScannerPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const { plan } = await planOf(user.id);
  if (!can(plan, "scanner")) return <ScannerUpsell />;
  const cvs = await listCvs(user.id);
  return <Scanner cvs={cvs.map((c) => ({ id: c.id, title: c.title, mode: c.mode }))} />;
}

function ScannerUpsell() {
  const points = [
    "Photo, image, PDF ou texte collé : l'offre est lue sur ton téléphone",
    "Poste, entreprise, lieu, contrat, date limite, diplôme, expérience, compétences, langues et pièces du dossier extraits automatiquement",
    "Comparaison avec ton CV : ce qui correspond, ce qui manque et un score",
    "Présentation, compétences, puces et début de lettre prêts à l'emploi",
    "En un clic : ajout au CV, lettre, tracker et checklist du dossier",
  ];
  return (
    <main className="px-4 pb-10 pt-6 sm:px-8 lg:pl-8 lg:pr-9 lg:pt-7">
      <HubTopBar title="Scanner d'offre" subtitle="Photographie une offre, CVafri fait le reste." />
      <section data-testid="scanner-upsell" className="noise relative mt-6 overflow-hidden rounded-[18px] bg-primary p-5 text-white shadow-glow sm:p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-mono text-[11px] uppercase tracking-wider"><Lock size={12} /> Premium</span>
        <div className="mt-4 flex items-center gap-3">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/15"><ScanLine size={26} /></span>
          <h2 className="text-[22px] font-bold leading-tight sm:text-[26px]">Le Scanner d&apos;offre est inclus dans Premium</h2>
        </div>
        <ul className="mt-5 space-y-2.5 text-[15px] sm:text-[14.5px]">
          {points.map((p) => <li key={p} className="flex gap-2.5"><CheckCircle2 size={18} className="mt-0.5 shrink-0 text-white/90" /><span className="text-white/90">{p}</span></li>)}
        </ul>
        <div className="mt-5 flex flex-wrap gap-2 text-[13px] text-white/80">
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1"><Camera size={13} /> Photo</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1"><FileText size={13} /> PDF</span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-1"><Sparkles size={13} /> Sans IA, résultats instantanés</span>
        </div>
        <Link href="/tarifs" data-testid="scanner-upsell-cta" className="focus-ring mt-6 inline-flex h-12 w-full items-center justify-center whitespace-nowrap rounded-xl bg-white px-4 text-[14.5px] font-semibold text-primary hover:bg-primary-muted sm:w-auto">Passer à Premium · 7 500 FCFA/mois</Link>
      </section>
    </main>
  );
}
