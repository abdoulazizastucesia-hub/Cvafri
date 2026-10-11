import { ProBanner } from "@/components/pricing/ProBanner";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { listApplications } from "@/lib/applications";
import { Tracker } from "@/components/modules/Tracker";

export const metadata: Metadata = { title: "Tracker candidatures — CVafri" };
export const dynamic = "force-dynamic";

export default async function SuiviPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const [apps, cvs, letters] = await Promise.all([
    listApplications(user.id),
    prisma.cv.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, select: { id: true, title: true } }),
    prisma.letter.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, select: { id: true, title: true } }),
  ]);
  return <><ProBanner feature="tracker" /><Tracker initial={apps} cvs={cvs} letters={letters} /></>;
}
