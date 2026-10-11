import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { LETTER_TYPES } from "@/lib/templates/letters";
import { DocsHome } from "@/components/modules/DocsHome";

export const metadata: Metadata = { title: "Lettres — CVafri" };
export const dynamic = "force-dynamic";

export default async function LettresPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const rows = await prisma.letter.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, select: { id: true, type: true, tone: true, title: true, updatedAt: true } });
  return (
    <DocsHome kind="lettres" title="Lettres" subtitle="Motivation, stage, candidature spontanée, recommandation : des modèles éprouvés, pré-remplis depuis ton CV."
      types={LETTER_TYPES} rows={rows.map((r) => ({ ...r, updatedAt: r.updatedAt.toISOString() }))} />
  );
}
