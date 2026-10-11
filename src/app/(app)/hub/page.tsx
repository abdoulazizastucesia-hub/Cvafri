import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { HubDashboard } from "@/components/hub/HubDashboard";
import { getCurrentUser } from "@/lib/auth";
import { cvSummaries } from "@/lib/hub-server";

export const metadata: Metadata = { title: "Hub — CVafri" };
export const dynamic = "force-dynamic";

export default async function HubPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const firstName = user.name.split(/\s+/).slice(0, 2).join(" ");
  return <HubDashboard firstName={firstName} cvs={await cvSummaries(user.id)} />;
}
