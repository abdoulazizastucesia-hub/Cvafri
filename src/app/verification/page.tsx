import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerificationForm } from "@/components/auth/VerificationForm";
import { getSessionUser } from "@/lib/auth";
import { verificationEnabled } from "@/lib/email/config";
import { resendWait } from "@/lib/verification";
import { readPending } from "@/lib/pending";

export const metadata: Metadata = { title: "Vérifie ton e-mail — CVafri", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function VerificationPage() {
  const user = await getSessionUser();
  if (!user) {
    // Inscription avec une adresse déjà inscrite : même écran, sans session (voir lib/pending).
    const pending = verificationEnabled() ? await readPending() : null;
    if (!pending) redirect("/connexion");
    return (
      <AuthShell title="Vérifie ton" accent="adresse e-mail." intro="Encore une étape : saisis le code à 6 chiffres que nous venons de t'envoyer pour activer ton compte.">
        <VerificationForm email={pending.email} initialWait={60} />
      </AuthShell>
    );
  }
  if (user.verified || !verificationEnabled()) redirect("/dashboard");
  const wait = await resendWait(user.id);
  return (
    <AuthShell title="Vérifie ton" accent="adresse e-mail." intro="Encore une étape : saisis le code à 6 chiffres que nous venons de t'envoyer pour activer ton compte.">
      <VerificationForm email={user.email} initialWait={wait} />
    </AuthShell>
  );
}
