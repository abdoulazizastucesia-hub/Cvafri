import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { passwordResetEnabled } from "@/lib/email/config";

export const metadata: Metadata = { title: "Mot de passe oublié — CVafri", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function ForgotPasswordPage() {
  if (!passwordResetEnabled()) redirect("/connexion");
  return (
    <AuthShell title="Mot de passe" accent="oublié ?" intro="Entre l'adresse e-mail de ton compte : nous t'envoyons un lien pour choisir un nouveau mot de passe.">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
