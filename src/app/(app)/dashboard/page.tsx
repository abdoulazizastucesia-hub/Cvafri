import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { HubDashboard } from "@/components/hub/HubDashboard";
import { getCurrentUser } from "@/lib/auth";
import { cvSummaries } from "@/lib/hub-server";
import { hubStats } from "@/lib/applications";

export const metadata: Metadata = { title: "Dashboard — CVafri" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const firstName = user.name.split(/\s+/).slice(0, 2).join(" ");
  const [cvs, stats] = await Promise.all([cvSummaries(user.id), hubStats(user.id)]);
  return <HubDashboard firstName={firstName} cvs={cvs} stats={stats} />;
}
