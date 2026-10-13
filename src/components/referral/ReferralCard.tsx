"use client";

import { useState } from "react";
import { Check, Copy, Gift, Users } from "lucide-react";
import { WhatsAppIcon } from "@/components/support/WhatsAppIcon";

export function ReferralCard({ link, code, stats }: { link: string; code: string; stats: { referees: number; rewardsGranted: number; daysEarned: number; max: number; rewardDays: number } }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* presse-papiers indisponible */ }
  };
  const text = `Je prépare mes candidatures avec CVafri (CV, lettres, scores ATS). Inscris-toi avec mon lien : ${link}`;
  return (
    <section className="mt-7 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
      <div className="rounded-2xl border border-primary bg-[linear-gradient(135deg,#6542DC,#8A63F5)] p-6 text-white">
        <p className="flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wider text-white/80"><Gift size={16} /> Ton lien de parrainage</p>
        <p data-testid="referral-link" className="mt-3 break-all rounded-xl bg-white/15 px-3 py-2.5 font-mono text-[14px]">{link}</p>
        <p className="mt-2 text-[13px] text-white/80">Code : <b data-testid="referral-code" className="font-mono tracking-wider">{code}</b></p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" onClick={copy} data-testid="referral-copy" className="focus-ring inline-flex h-11 items-center gap-2 rounded-xl bg-white px-4 text-[14px] font-semibold text-primary hover:bg-primary-muted">
            {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? "Lien copié" : "Copier le lien"}
          </button>
          <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" data-testid="referral-whatsapp" className="focus-ring inline-flex h-11 items-center gap-2 rounded-xl bg-[#1FAF55] px-4 text-[14px] font-semibold text-white hover:bg-[#199a4a]">
            <WhatsAppIcon size={18} /> Partager sur WhatsApp
          </a>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
        <div className="rounded-2xl border border-[#EEEBF3] bg-white p-5" data-testid="referral-count">
          <p className="flex items-center gap-2 text-[13px] text-ink-secondary"><Users size={15} /> Filleuls inscrits</p>
          <p className="mt-1 text-[28px] font-extrabold text-ink">{stats.referees}</p>
        </div>
        <div className="rounded-2xl border border-[#EEEBF3] bg-white p-5" data-testid="referral-rewards">
          <p className="flex items-center gap-2 text-[13px] text-ink-secondary"><Gift size={15} /> Récompenses</p>
          <p className="mt-1 text-[28px] font-extrabold text-ink">{stats.rewardsGranted} <span className="text-[15px] font-semibold text-ink-secondary">/ {stats.max}</span></p>
          <p className="text-[12.5px] text-ink-secondary">{stats.daysEarned} jour{stats.daysEarned > 1 ? "s" : ""} de Pro gagné{stats.daysEarned > 1 ? "s" : ""}</p>
        </div>
      </div>
    </section>
  );
}
