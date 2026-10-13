"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, Clock, X } from "lucide-react";
import { cn } from "@/lib/cn";

export type RenewalBannerData = { stage: "j3" | "j1" | "expired"; title: string; body: string; href: string; dismissKey: string };

/** Bannière de renouvellement (J-3, J-1, expiration), masquable pour la période en cours. */
export function RenewalBanner({ r }: { r: RenewalBannerData }) {
  const [hidden, setHidden] = useState(false);
  if (hidden) return null;
  const urgent = r.stage !== "j3";
  const dismiss = () => {
    setHidden(true);
    void fetch("/api/notifications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ keys: [r.dismissKey] }) }).catch(() => {});
  };
  const Icon = urgent ? AlertTriangle : Clock;
  return (
    <div role="status" data-testid="renewal-banner" data-stage={r.stage}
      className={cn("mx-4 mt-3 flex items-start gap-3 rounded-2xl border px-4 py-3 sm:mx-6 lg:mx-8", urgent ? "border-[#F5C6C2] bg-[#FFF4F3]" : "border-[#E6DDFB] bg-[#F7F3FF]")}>
      <span className={cn("mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full", urgent ? "bg-danger/10 text-danger" : "bg-primary-tile text-primary-deep")}><Icon size={18} /></span>
      <div className="min-w-0 flex-1">
        <p className="text-[15px] font-semibold text-ink">{r.title}</p>
        <p className="mt-0.5 text-[13.5px] text-ink-secondary">{r.body}</p>
        <Link href={r.href} data-testid="renewal-cta" className="btn-primary mt-2.5 inline-flex h-11 px-5 text-[14px]">Renouveler</Link>
      </div>
      <button type="button" onClick={dismiss} aria-label="Masquer ce rappel" data-testid="renewal-dismiss" className="focus-ring -mr-2 -mt-1 grid h-11 w-11 shrink-0 place-items-center rounded-lg text-ink-secondary hover:bg-white/70"><X size={18} /></button>
    </div>
  );
}
