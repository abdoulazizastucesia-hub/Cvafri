import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/AuthShell";
import { LoginForm } from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Connexion — CVafri" };
export const dynamic = "force-dynamic";

export default async function ConnexionPage({ searchParams }: { searchParams: { next?: string } }) {
  if (await getCurrentUser()) redirect("/dashboard");
  return (
    <AuthShell title="Bon retour" accent="parmi nous." intro="Connecte-toi pour retrouver ton CV, tes scores et tes candidatures.">
      <LoginForm next={searchParams.next} />
    </AuthShell>
  );
}
