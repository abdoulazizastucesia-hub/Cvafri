import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { passwordResetEnabled } from "@/lib/email/config";
import { findValidReset } from "@/lib/password-reset";

export const metadata: Metadata = { title: "Nouveau mot de passe — CVafri", referrer: "no-referrer", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function NewPasswordPage(props: { searchParams: Promise<{ t?: string }> }) {
  if (!passwordResetEnabled()) redirect("/connexion");
  const token = (await props.searchParams).t ?? "";
  const valid = !!(await findValidReset(token));
  return (
    <AuthShell title="Choisis un" accent="nouveau mot de passe." intro={valid ? "Ton ancien mot de passe ne fonctionnera plus. Tous tes appareils seront déconnectés." : "Ce lien n'est plus valable."}>
      {valid ? (
        <ResetPasswordForm token={token} />
      ) : (
        <div className="space-y-4" data-testid="reset-invalid">
          <p role="alert" className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-[14.5px] text-danger">Ce lien a expiré ou a déjà été utilisé. Les liens sont valables 30 minutes et une seule fois.</p>
          <Link href="/mot-de-passe-oublie" className="btn-primary flex h-12 w-full items-center justify-center text-[16px] font-medium">Demander un nouveau lien</Link>
          <Link href="/connexion" className="focus-ring mx-auto flex min-h-[44px] w-fit items-center rounded-md px-2 text-[14px] font-semibold text-primary hover:underline">Retour à la connexion</Link>
        </div>
      )}
    </AuthShell>
  );
}
