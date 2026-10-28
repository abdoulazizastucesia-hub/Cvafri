import type { Metadata } from "next";
import { Sidebar, MobileNav } from "@/components/hub/Sidebar";
import { requirePageUser, initials, roleLabel } from "@/lib/auth";
import { ToastProvider } from "@/components/modules/ui";
import { PlanProvider } from "@/components/pricing/PlanContext";
import { clientPlan } from "@/lib/entitlements";
import { renewalFor, bannerKey } from "@/lib/renewal";
import { RenewalBanner } from "@/components/billing/RenewalBanner";
import { prisma } from "@/lib/db";

export const metadata: Metadata = { robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser();
  const [plan, renewal, pw] = await Promise.all([clientPlan(user.id), renewalFor(user.id), prisma.user.findUnique({ where: { id: user.id }, select: { hasPassword: true } })]);
  const shellUser = { name: user.name, initials: initials(user.name), roleLabel: roleLabel(user.role), plan, isAdmin: user.role === "ADMIN", noPassword: pw?.hasPassword === false };
  return (
    <PlanProvider value={plan}>
      <div className="flex min-h-[100dvh] bg-white">
        <Sidebar user={shellUser} />
        <div className="min-w-0 flex-1 overflow-x-clip pb-[calc(96px+env(safe-area-inset-bottom))] lg:pb-0">{renewal && !renewal.bannerDismissed && <RenewalBanner r={{ stage: renewal.stage, title: renewal.title, body: renewal.body, href: renewal.href, dismissKey: bannerKey(renewal) }} />}<ToastProvider>{children}</ToastProvider></div>
        <MobileNav user={shellUser} />
      </div>
    </PlanProvider>
  );
}
