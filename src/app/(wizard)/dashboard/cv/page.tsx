import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CvWizard } from "@/components/cv/CvWizard";
import { getCurrentUser } from "@/lib/auth";
import { fromDbMode, getOwnedCv, toCvData } from "@/lib/cvs";
import { clientPlan, usageOf } from "@/lib/entitlements";
import { can } from "@/lib/entitlements-core";
import { PlanProvider } from "@/components/pricing/PlanContext";
import { QuotaReached } from "@/components/pricing/QuotaReached";

export const metadata: Metadata = { title: "Créer mon CV — CVafri", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function CvPage(props: { searchParams: Promise<{ id?: string }> }) {
  const searchParams = await props.searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/connexion?next=/dashboard/cv");
  const plan = await clientPlan(user.id);
  if (!searchParams.id) {
    // Compte gratuit qui a déjà son CV : on propose l'offre plutôt qu'un assistant qui ne pourra pas enregistrer.
    if (!can(plan.plan, "cv", await usageOf(user.id))) return <PlanProvider value={plan}><QuotaReached feature="cv" back="/dashboard/mes-cv" backLabel="Retour à mes CV" /></PlanProvider>;
    return <PlanProvider value={plan}><CvWizard /></PlanProvider>;
  }
  const cv = await getOwnedCv(user.id, searchParams.id);
  if (!cv) notFound();
  return <PlanProvider value={plan}><CvWizard key={cv.id} initial={{ id: cv.id, mode: fromDbMode(cv.mode), data: toCvData(cv) }} /></PlanProvider>;
}
