import { ProBanner } from "@/components/pricing/ProBanner";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { listChecklists } from "@/lib/applications";
import { Checklists } from "@/components/modules/Checklists";

export const metadata: Metadata = { title: "Checklist dossier — CVafri" };
export const dynamic = "force-dynamic";

export default async function ChecklistPage(props: { searchParams: Promise<{ id?: string }> }) {
  const searchParams = await props.searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const [lists, apps] = await Promise.all([
    listChecklists(user.id),
    prisma.application.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, select: { id: true, company: true, position: true } }),
  ]);
  return <><ProBanner feature="checklist" /><Checklists initial={lists} applications={apps} initialId={searchParams.id ?? null} /></>;
}
