import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { EmailEditor } from "@/components/modules/EmailEditor";
import { EMAIL_TYPES, type EmailType } from "@/lib/templates/emails";
import type { Fields } from "@/lib/templates/common";
import { planOf } from "@/lib/entitlements";
import { QuotaReached } from "@/components/pricing/QuotaReached";

export const metadata: Metadata = { title: "Éditer un e-mail — CVafri" };
export const dynamic = "force-dynamic";

export default async function EditEmailPage(props: { searchParams: Promise<{ id?: string; type?: string }> }) {
  const searchParams = await props.searchParams;
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const cvs = await prisma.cv.findMany({ where: { userId: user.id }, orderBy: { updatedAt: "desc" }, select: { id: true, title: true } });
  if (searchParams.id) {
    const m = await prisma.emailDraft.findFirst({ where: { id: searchParams.id, userId: user.id } });
    if (!m) notFound();
    return <EmailEditor key={m.id} cvs={cvs} initial={{ id: m.id, type: m.type, tone: m.tone, title: m.title, data: (m.data ?? {}) as Fields }} />;
  }
  if ((await planOf(user.id)).plan === "FREE") return <QuotaReached feature="email" back="/dashboard/emails" backLabel="Retour aux mails" />;
  const type = (EMAIL_TYPES.find((t) => t.id === searchParams.type)?.id ?? "CANDIDATURE") as EmailType;
  return <EmailEditor key={type} cvs={cvs} initial={{ id: null, type, tone: "FORMEL", title: "", data: {} }} />;
}
