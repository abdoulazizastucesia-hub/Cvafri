import { redirect } from "next/navigation";
import { Sidebar, MobileNav } from "@/components/hub/Sidebar";
import { getCurrentUser, initials, roleLabel } from "@/lib/auth";
import { ToastProvider } from "@/components/modules/ui";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/connexion");
  const shellUser = { name: user.name, initials: initials(user.name), roleLabel: roleLabel(user.role) };
  return (
    <div className="flex min-h-[100dvh] bg-white">
      <Sidebar user={shellUser} />
      <div className="min-w-0 flex-1 overflow-x-clip pb-28 lg:pb-0"><ToastProvider>{children}</ToastProvider></div>
      <MobileNav user={shellUser} />
    </div>
  );
}
