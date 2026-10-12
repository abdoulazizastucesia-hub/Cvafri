import Link from "next/link";
import { Check } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { HeroArt } from "@/components/landing/HeroArt";

export function AuthShell({ title, accent, intro, children }: { title: string; accent: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="grid min-h-[100dvh] lg:grid-cols-[1fr_1.05fr]">
      <main className="flex flex-col px-5 pb-[calc(20px+env(safe-area-inset-bottom))] pt-5 sm:px-12 sm:py-6 lg:px-20">
        <Link href="/" className="focus-ring w-fit rounded-xl"><Logo /></Link>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-6 sm:py-8">
          <h1 className="text-[clamp(28px,8vw,34px)] font-bold leading-tight tracking-[-0.02em] text-ink">
            {title} <span className="font-serif text-[clamp(36px,10.5vw,44px)] font-normal italic text-primary">{accent}</span>
          </h1>
          <p className="mt-2 text-[15px] text-ink-body/80">{intro}</p>
          <div className="mt-7">{children}</div>
        </div>
        <p className="text-center text-[13px] text-ink-secondary lg:text-left">© 2026 CVafri. Tous droits réservés.</p>
      </main>
      <aside className="relative hidden overflow-hidden lg:block">
        <HeroArt />
        <div className="absolute bottom-16 left-12 right-12 max-w-[440px]">
          <div className="rounded-[20px] border border-white bg-white/95 p-6 shadow-[0_24px_60px_-20px_rgba(76,47,175,0.35)]">
            <p className="text-[15px] font-semibold text-ink">Score ATS</p>
            <p className="mt-2 text-[46px] font-bold leading-none text-primary">92<span className="text-[22px] font-semibold">/100</span></p>
            <div className="mt-4 h-3 rounded-full bg-primary-muted"><div className="h-full w-[82%] rounded-full bg-primary" /></div>
            <ul className="mt-5 space-y-2 text-[13px] text-ink">
              {["CV guidé, modes Local & International", "Scores duals : technique + matching", "Lettres, e-mails et suivi des candidatures"].map((t) => (
                <li key={t} className="flex items-center gap-2"><span className="grid h-5 w-5 place-items-center rounded-full bg-primary"><Check size={12} strokeWidth={3} className="text-white" /></span>{t}</li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
}
