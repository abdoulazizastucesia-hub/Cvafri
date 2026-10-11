import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CvWizard } from "@/components/cv/CvWizard";
import { getCurrentUser } from "@/lib/auth";
import { fromDbMode, getOwnedCv, toCvData } from "@/lib/cvs";

export const metadata: Metadata = { title: "Créer mon CV — CVafri" };
export const dynamic = "force-dynamic";

export default async function CvPage({ searchParams }: { searchParams: { id?: string } }) {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion?next=/dashboard/cv");
  if (!searchParams.id) return <CvWizard />;
  const cv = await getOwnedCv(user.id, searchParams.id);
  if (!cv) notFound();
  return <CvWizard key={cv.id} initial={{ id: cv.id, mode: fromDbMode(cv.mode), data: toCvData(cv) }} />;
}
