import Link from "next/link";
import type { ReactNode } from "react";
import { Navbar } from "@/components/landing/Navbar";
import { Footer } from "@/components/landing/Footer";

export function BlogShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="bg-[#FAF9FE]">{children}</main>
      <Footer />
    </>
  );
}

export function BlogCta() {
  return (
    <aside className="mt-12 rounded-3xl border border-line bg-white p-5 shadow-soft sm:p-6">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-primary">CVafri</p>
      <p className="mt-2 text-[17px] font-bold tracking-[-0.02em] text-ink">Passe du guide à ton dossier</p>
      <p className="mt-2 text-[14.5px] leading-relaxed text-ink-secondary">
        CV guidé, scores ATS, lettres et suivi des candidatures — pensé pour l&apos;Afrique francophone.
      </p>
      <Link href="/inscription" className="btn-primary mt-4 h-12 w-full justify-center sm:w-auto sm:px-6">
        Commencer gratuitement
      </Link>
    </aside>
  );
}
