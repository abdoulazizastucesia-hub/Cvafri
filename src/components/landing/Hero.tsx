"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Check, Play } from "lucide-react";
import { Magnetic } from "@/components/ui/Magnetic";
import { LogoMark } from "@/components/ui/Logo";
import { HeroArt } from "./HeroArt";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  return (
    <section className="relative isolate overflow-hidden lg:h-[100dvh] lg:min-h-[760px]">
      <HeroArt />
      <div className="relative mx-auto h-full max-w-[1280px] px-5 pb-14 pt-[104px] sm:px-10 sm:pb-16 sm:pt-28 lg:px-[94px] lg:pb-0 lg:pt-[122px]">
        <h1 className="text-ink">
          <motion.span
            className="relative block max-w-[68vw] text-[clamp(34px,10.4vw,46px)] font-extrabold sm:max-w-none leading-[1.02] tracking-[-0.025em] sm:text-6xl lg:text-[79px]"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.05, ease }}
          >
            CVafri transforme
          </motion.span>
          <motion.span
            className="relative -mt-1 block font-serif text-[clamp(46px,14.5vw,64px)] font-normal italic leading-[1] tracking-[-0.01em] text-primary sm:text-7xl lg:text-[106px]"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.2, ease }}
          >
            ta candidature.
          </motion.span>
        </h1>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.35, ease }}
          className="relative mt-4 max-w-[480px] text-[17px] leading-[1.6] text-ink-body sm:text-[19px] lg:max-w-[500px]"
        >
          Le générateur de CV pensé pour passer les ATS et décrocher plus d&apos;entretiens en Afrique francophone.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.5, ease }}
          className="relative mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-5"
        >
          <Magnetic className="flex w-full sm:inline-flex sm:w-auto">
            <Link href="/inscription" className="btn-primary h-[52px] w-full justify-center gap-3 px-[22px] text-[16px] font-medium sm:h-[47px] sm:w-auto">
              Commencer gratuitement <ArrowRight size={20} strokeWidth={2} />
            </Link>
          </Magnetic>
          <Magnetic className="flex w-full sm:inline-flex sm:w-auto">
            <a href="#fonctionnalites" className="btn-ghost h-[52px] w-full justify-center gap-3 bg-white/80 px-[22px] text-[16px] font-medium sm:h-[47px] sm:w-auto">
              Voir la démo
              <span className="grid h-6 w-6 place-items-center rounded-full border-[1.5px] border-primary">
                <Play size={10} className="ml-0.5 fill-primary text-primary" />
              </span>
            </a>
          </Magnetic>
        </motion.div>

        {/* Cartes flottantes : empilées sur mobile, positionnées comme la maquette sur desktop */}
        <div className="relative mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 lg:absolute lg:inset-0 lg:mt-0 lg:block">
          <FloatCard delay={0.6} className="lg:absolute lg:left-[335px] lg:top-[458px] lg:w-[350px]" tilt="lg:-rotate-[2deg]">
            <CvCard />
          </FloatCard>
          <FloatCard delay={0.75} className="hidden lg:absolute lg:left-[684px] lg:top-[470px] lg:block lg:w-[218px]" tilt="lg:-rotate-[1.5deg] lg:!p-4">
            <ChecklistCard />
          </FloatCard>
          <FloatCard delay={0.9} className="lg:absolute lg:left-[908px] lg:top-[486px] lg:z-10 lg:w-[222px]" tilt="lg:rotate-[3deg]">
            <ScoreCard />
          </FloatCard>
        </div>
      </div>
    </section>
  );
}

function CvCard() {
  return (
    <div className="text-ink">
      <div className="flex items-start justify-between">
        <span className="inline-flex items-center gap-1.5 text-[17px] font-bold"><LogoMark className="h-6 w-6" /> CVafri</span>
        <span className="rounded-lg bg-primary-muted px-2.5 py-1 text-[11px] font-semibold text-ink">Compatible ATS</span>
      </div>
      <p className="mt-2 text-[20px] font-bold leading-tight">Amadou Koné</p>
      <p className="text-[12.5px] text-ink-body">Développeur Full Stack</p>
      <p className="mt-3 text-[9px] font-bold uppercase tracking-wider">Compétences</p>
      <div className="mt-1 flex flex-wrap gap-1">
        {["JavaScript", "TypeScript", "React", "Node.js", "Python"].map((s) => (
          <span key={s} className="rounded-md bg-primary-muted px-1.5 py-0.5 text-[10px] font-medium text-ink">{s}</span>
        ))}
      </div>
      <div className="mt-2.5 border-t border-line pt-2 text-[11px] leading-snug">
        <p className="text-[9px] font-bold uppercase tracking-wider">Expérience</p>
        <p className="font-semibold">Développeur Full Stack</p>
        <p className="text-ink-body">Koome Solutions · Abidjan, Côte d&apos;Ivoire</p>
        <p className="text-ink-body">2022 – Présent</p>
      </div>
      <div className="mt-2.5 border-t border-line pt-2 text-[11px] leading-snug">
        <p className="text-[9px] font-bold uppercase tracking-wider">Formation</p>
        <p className="font-semibold">Ingénieur en Informatique</p>
        <p className="text-ink-body">Institut National Polytechnique, Abidjan</p>
        <p className="text-ink-body">2018 – 2022</p>
      </div>
    </div>
  );
}

function ChecklistCard() {
  return (
    <div className="text-ink">
      <p className="flex items-center gap-2 whitespace-nowrap text-[13px] font-semibold">
        <span className="grid h-7 w-7 place-items-center rounded-full bg-primary"><Check size={15} strokeWidth={3} className="text-white" /></span>
        Optimisé pour les ATS
      </p>
      <ul className="mt-4 overflow-hidden rounded-xl border border-line">
        {["Mots-clés détectés", "Format ATS-friendly", "Structure claire et professionnelle"].map((t) => (
          <li key={t} className="flex items-center justify-between gap-2 border-b border-line px-2.5 py-2.5 text-[10.5px] last:border-0">
            <span className="flex items-center gap-2">
              <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-primary"><Check size={10} strokeWidth={3} className="text-white" /></span>
              {t}
            </span>
            <Check size={13} className="shrink-0 text-primary" />
          </li>
        ))}
      </ul>
      <div aria-hidden className="mt-4 flex h-6 items-end gap-[3px] opacity-50">
        {[8, 14, 20, 12, 22, 16, 10, 18, 6, 14, 20, 9, 15, 11, 7, 13].map((h, i) => (
          <span key={i} className="w-[3px] rounded-full bg-lavender-300" style={{ height: h }} />
        ))}
      </div>
    </div>
  );
}

function ScoreCard() {
  return (
    <div className="text-ink">
      <p className="text-[15px] font-semibold">Score ATS</p>
      <p className="mt-3 text-[46px] font-bold leading-none text-primary">
        92<span className="text-[22px] font-semibold">/100</span>
      </p>
      <div className="mt-4 h-3 rounded-full bg-primary-muted">
        <motion.div className="h-full rounded-full bg-primary" initial={{ width: 0 }} animate={{ width: "82%" }} transition={{ duration: 1.6, delay: 1.1, ease }} />
      </div>
      <p className="mt-4 text-[11px] font-medium">Excellent ! Votre CV est bien optimisé.</p>
    </div>
  );
}

function FloatCard({ children, delay, className = "", tilt = "" }: { children: React.ReactNode; delay: number; className?: string; tilt?: string }) {
  return (
    <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay, ease }} className={className}>
      <div className={`rounded-[20px] border border-white bg-white p-4 shadow sm:p-5-[0_24px_60px_-20px_rgba(76,47,175,0.35),0_2px_6px_rgba(15,18,56,0.05)] transition-transform duration-500 hover:-translate-y-1.5 ${tilt}`}>
        {children}
      </div>
    </motion.div>
  );
}
