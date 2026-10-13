import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { LetterEditor } from "@/components/modules/LetterEditor";
import { LETTER_TYPES, type LetterType } from "@/lib/templates/letters";
import type { Fields } from "@/lib/templates/common";
import { planOf, usageOf } from "@/lib/entitlements";
import { can } from "@/lib/entitlements-core";
import { QuotaReached } from "@/components/pricing/QuotaReached";

export const metadata: Metadata = { title: "Éditer une lettre — CVafri" };
export const dynamic = "force-dynamic";

export default async function EditLetterPage(props: { searchParams: Promise<{ id?: string; type?: string }> }) {
  const searchParams = await props.searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const cvs = await prisma.cv.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, select: { id: true, title: true } });
  if (searchParams.id) {
    const l = await prisma.letter.findFirst({ where: { id: searchParams.id, userId: user.id } });
    if (!l) notFound();
    return <LetterEditor key={l.id} cvs={cvs} initial={{ id: l.id, type: l.type, tone: l.tone, title: l.title, cvId: l.cvId, data: (l.data ?? {}) as Fields }} />;
  }
  const { plan } = await planOf(user.id);
  if (!can(plan, "letter", await usageOf(user.id))) return <QuotaReached feature="letter" back="/dashboard/lettres" backLabel="Retour à mes lettres" />;
  const type = (LETTER_TYPES.find((t) => t.id === searchParams.type)?.id ?? "MOTIVATION") as LetterType;
  return <LetterEditor key={type} cvs={cvs} initial={{ id: null, type, tone: "FORMEL", title: "", cvId: cvs[0]?.id ?? null, data: {} }} />;
}
