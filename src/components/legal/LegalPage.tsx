import Link from "next/link";
import type { ReactNode } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

export const LEGAL = {
  editor: "Abdoul Aziz Konan KABORE",
  contactEmail: "admin@cvafri.app",
  country: "Burkina Faso",
  updated: "12 octobre 2026",
  site: "https://cvafri.vercel.app",
};

/** Mention visible d'un point à faire confirmer par l'éditeur avant publication définitive. */
export function ToConfirm({ children }: { children: ReactNode }) {
  return (
    <span data-testid="to-confirm" className="rounded bg-[#FFF4D6] px-1.5 py-0.5 text-[0.95em] font-semibold text-[#7A5200] ring-1 ring-[#F2D27A]">
      [À confirmer : {children}]
    </span>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-9">
      <h2 className="text-[20px] font-extrabold tracking-[-0.02em] text-ink sm:text-[22px]">{title}</h2>
      <div className="mt-3 space-y-3 text-[15.5px] leading-relaxed text-ink-secondary [&_a]:font-semibold [&_a]:text-primary [&_a]:underline [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-ink">{children}</div>
    </section>
  );
}

export function LegalPage({ title, intro, children }: { title: string; intro?: ReactNode; children: ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="bg-[#FAF9FE]">
        <article className="mx-auto max-w-3xl px-5 pb-20 pt-28 sm:px-6 sm:pt-32">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">Informations légales</p>
          <h1 className="mt-3 text-[30px] font-extrabold tracking-[-0.03em] leading-tight text-ink sm:text-[38px]">{title}</h1>
          <p className="mt-3 text-sm text-ink-secondary">Dernière mise à jour : {LEGAL.updated}</p>
          {intro && <div className="mt-6 text-[15.5px] leading-relaxed text-ink-secondary">{intro}</div>}
          {children}
          <nav aria-label="Autres documents légaux" className="mt-14 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-6 text-sm">
            <Link className="font-semibold text-primary hover:underline" href="/mentions-legales">Mentions légales</Link>
            <Link className="font-semibold text-primary hover:underline" href="/confidentialite">Confidentialité</Link>
            <Link className="font-semibold text-primary hover:underline" href="/cgu-cgv">CGU / CGV</Link>
            <Link className="font-semibold text-primary hover:underline" href="/contact">Contact</Link>
          </nav>
        </article>
      </main>
      <Footer />
    </>
  );
}
