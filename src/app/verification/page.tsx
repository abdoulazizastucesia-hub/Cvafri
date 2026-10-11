import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerificationForm } from "@/components/auth/VerificationForm";
import { getSessionUser } from "@/lib/auth";
import { verificationEnabled } from "@/lib/email/config";
import { resendWait } from "@/lib/verification";

export const metadata: Metadata = { title: "Vérifie ton e-mail — CVafri" };
export const dynamic = "force-dynamic";

export default async function VerificationPage() {
  const user = await getSessionUser();
  if (!user) redirect("/connexion");
  if (user.verified || !verificationEnabled()) redirect("/dashboard");
  const wait = await resendWait(user.id);
  return (
    <AuthShell title="Vérifie ton" accent="adresse e-mail." intro="Encore une étape : saisis le code à 6 chiffres que nous venons de t'envoyer pour activer ton compte.">
      <VerificationForm email={user.email} initialWait={wait} />
    </AuthShell>
  );
}
