import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { HubTopBar } from "@/components/hub/HubDashboard";
import { CvList } from "@/components/hub/CvList";
import { getCurrentUser } from "@/lib/auth";
import { cvSummaries } from "@/lib/hub-server";

export const metadata: Metadata = { title: "Mes CV — CVafri" };
export const dynamic = "force-dynamic";

export default async function MesCvPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const cvs = await cvSummaries(user.id);
  return (
    <main className="px-4 pb-10 pt-6 sm:px-8 lg:pl-8 lg:pr-9 lg:pt-7">
      <HubTopBar title="Mes CV" subtitle={cvs.length ? `${cvs.length} CV enregistré${cvs.length > 1 ? "s" : ""} — ouvre, modifie, exporte ou supprime.` : "Tes CV enregistrés apparaîtront ici."} />
      <section className="mt-7 rounded-[14px] border border-[#EEEBF3] bg-white p-5 shadow-[0_2px_10px_rgba(15,18,56,0.04)] sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-semibold text-ink">Tous mes CV</h2>
          <Link href="/dashboard/cv" className="focus-ring inline-flex h-11 items-center gap-1.5 rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover sm:h-10">
            <Plus size={16} /> Nouveau CV
          </Link>
        </div>
        <div className="mt-3"><CvList cvs={cvs} /></div>
      </section>
    </main>
  );
}
