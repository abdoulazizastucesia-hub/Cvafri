import { ProBanner } from "@/components/pricing/ProBanner";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { EMAIL_TYPES } from "@/lib/templates/emails";
import { DocsHome } from "@/components/modules/DocsHome";

export const metadata: Metadata = { title: "Mails pro — CVafri" };
export const dynamic = "force-dynamic";

export default async function EmailsPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const rows = await prisma.emailDraft.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, select: { id: true, type: true, tone: true, title: true, updatedAt: true } });
  return (
    <>
    <ProBanner feature="email" />
    <DocsHome kind="emails" title="Mails pro" subtitle="Candidature, relance, remerciement, réponse à une offre : objet + message prêts à envoyer."
      types={EMAIL_TYPES} rows={rows.map((r) => ({ ...r, updatedAt: r.updatedAt.toISOString() }))} />
    </>
  );
}
