import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { getCurrentUser } from "@/lib/auth";
import { enabledProviders } from "@/lib/oauth/core";
import { OAuthButtons } from "@/components/auth/OAuthButtons";
import { OAuthError } from "@/components/auth/OAuthError";

export const metadata: Metadata = { title: "Inscription — CVafri" };
export const dynamic = "force-dynamic";

export default async function InscriptionPage(props: { searchParams: Promise<{ oauth?: string }> }) {
  const { oauth } = await props.searchParams;
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthShell title="Crée ton" accent="compte gratuit." intro="Ton CV, tes lettres et tes candidatures, enregistrés en toute sécurité.">
      <OAuthError code={oauth} />
      <OAuthButtons providers={enabledProviders()} mode="inscription" />
      <RegisterForm />
    </AuthShell>
  );
}
