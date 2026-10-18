import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { getSessionUser } from "@/lib/auth";
import { passwordResetEnabled } from "@/lib/email/config";

export const metadata: Metadata = { title: "Connexion — CVafri" };
export const dynamic = "force-dynamic";

export default async function ConnexionPage(props: { searchParams: Promise<{ next?: string }> }) {
  const searchParams = await props.searchParams;
  const u = await getSessionUser();
  if (u) redirect(u.verified ? "/dashboard" : "/verification");
  return (
    <AuthShell title="Bon retour" accent="parmi nous." intro="Connecte-toi pour retrouver ton CV, tes scores et tes candidatures.">
      <LoginForm next={searchParams.next} resetEnabled={passwordResetEnabled()} />
    </AuthShell>
  );
}
