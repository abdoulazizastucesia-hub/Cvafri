import Link from "next/link";
import { ArrowLeft, Hammer } from "lucide-react";
import { modules, navItems } from "@/lib/hub-data";

export default async function ModulePlaceholder(props: { params: Promise<{ module: string }> }) {
  const params = await props.params;
  const nav = navItems.find((n) => n.href === `/dashboard/${params.module}`);
  const mod = modules.find((m) => m.slug === params.module);
  const title = nav?.label ?? mod?.title ?? "Module";
  return (
    <main className="mx-auto grid min-h-[80dvh] max-w-xl place-items-center px-6 text-center">
      <div>
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-primary-muted text-primary"><Hammer /></span>
        <h1 className="mt-6 text-3xl font-extrabold tracking-tight">{title}</h1>
        <p className="mt-3 text-ink-secondary">Ce module arrive dans la prochaine étape de construction de CVafri.</p>
        <Link href="/dashboard" className="btn-primary mt-8"><ArrowLeft size={16} /> Retour au dashboard</Link>
      </div>
    </main>
  );
}
