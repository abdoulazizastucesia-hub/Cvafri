import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { publicCvByToken } from "@/lib/shares";
import { PublicCv } from "./PublicCv";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "CV partagé — CVafri", robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } }, referrer: "no-referrer" };

/** Vue publique en lecture seule d'un CV partagé (lien révocable). */
export default async function SharedCvPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const cv = await publicCvByToken(token);
  if (!cv) notFound();
  return (
    <main className="min-h-[100dvh] bg-[#F3F1F8] px-3 pb-16 pt-5 sm:px-6">
      <div className="mx-auto max-w-[640px]">
        <p className="mb-3 text-center text-[13px] text-ink-secondary">CV partagé en lecture seule{cv.expiresAt ? ` · lien valable jusqu'au ${new Date(cv.expiresAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}` : ""}</p>
        <div className="overflow-hidden rounded-xl shadow-[0_10px_40px_-20px_rgba(15,18,56,0.35)]" data-testid="public-cv">
          <PublicCv data={cv.data} mode={cv.mode} />
        </div>
        <p className="mt-6 text-center text-[13px] text-ink-secondary">
          Créé avec <Link href="/" className="font-semibold text-primary hover:underline">CVafri</Link> — le dossier de candidature pour l&apos;Afrique francophone.
        </p>
      </div>
    </main>
  );
}
