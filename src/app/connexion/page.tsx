import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { getSessionUser } from "@/lib/auth";
import { passwordResetEnabled } from "@/lib/email/config";
import { enabledProviders, safeNext } from "@/lib/oauth/core";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { OAuthError } from "@/components/auth/OAuthError";

export const metadata: Metadata = { title: "Connexion — CVafri" };
export const dynamic = "force-dynamic";

export default async function ConnexionPage(props: { searchParams: Promise<{ next?: string; oauth?: string }> }) {
  const searchParams = await props.searchParams;
  const u = await getSessionUser();
  if (u) redirect(u.verified ? "/dashboard" : "/verification");
  return (
    <AuthShell title="Bon retour" accent="parmi nous." intro="Connecte-toi pour retrouver ton CV, tes scores et tes candidatures.">
      <OAuthError code={searchParams.oauth} />
      <OAuthButtons providers={enabledProviders()} mode="connexion" next={searchParams.next ? safeNext(searchParams.next) : undefined} />
      <LoginForm next={searchParams.next} resetEnabled={passwordResetEnabled()} />
    </AuthShell>
  );
}
