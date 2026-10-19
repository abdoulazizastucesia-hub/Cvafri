import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { OAuthFinishForm } from "@/components/auth/OAuthFinishForm";
import { readSignup, SIGNUP_COOKIE } from "@/lib/oauth/server";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Termine ton inscription — CVafri", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function FinishOAuthSignupPage() {
  if (await getCurrentUser()) redirect("/dashboard");
  const su = await readSignup((await cookies()).get(SIGNUP_COOKIE)?.value);
  if (!su) redirect("/inscription?oauth=inscription");
  return (
    <AuthShell title="Plus qu'une" accent="étape." intro="Vérifie ton nom et accepte les conditions pour créer ton compte CVafri.">
      <OAuthFinishForm provider={su.p} email={su.email} name={su.name} />
    </AuthShell>
  );
}
