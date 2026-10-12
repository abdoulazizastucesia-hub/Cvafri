import { Sidebar, MobileNav } from "@/components/hub/Sidebar";
import { requirePageUser, initials, roleLabel } from "@/lib/auth";
import { ToastProvider } from "@/components/modules/ui";
import { PlanProvider } from "@/components/pricing/PlanContext";
import { clientPlan } from "@/lib/entitlements";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await requirePageUser();
  const plan = await clientPlan(user.id);
  const shellUser = { name: user.name, initials: initials(user.name), roleLabel: roleLabel(user.role), plan };
  return (
    <PlanProvider value={plan}>
      <div className="flex min-h-[100dvh] bg-white">
        <Sidebar user={shellUser} />
        <div className="min-w-0 flex-1 overflow-x-clip pb-[calc(96px+env(safe-area-inset-bottom))] lg:pb-0"><ToastProvider>{children}</ToastProvider></div>
        <MobileNav user={shellUser} />
      </div>
    </PlanProvider>
  );
}
