"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";

const words =
  "Ton talent ne devrait pas être filtré par un robot. À Dakar, Abidjan, Ouagadougou ou Douala, chaque candidature mérite d'être lue. CVafri met les outils des grands cabinets entre tes mains.".split(" ");

export function Manifesto() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.4"] });

  return (
    <section className="noise relative overflow-hidden bg-dark py-20 text-white sm:py-28 md:py-40">
      <div aria-hidden className="absolute -left-32 top-0 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(122,82,239,0.35),transparent_65%)]" />
      <div aria-hidden className="absolute -bottom-40 right-0 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(98,54,232,0.45),transparent_65%)]" />
      <div ref={ref} className="relative mx-auto max-w-5xl px-6">
        <p className="eyebrow text-[#C9B2FA]">Manifeste</p>
        <p className="mt-8 text-[clamp(24px,7vw,30px)] font-semibold sm:text-3xl leading-[1.2] tracking-[-0.02em] sm:text-5xl">
          {words.map((w, i) => (
            <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} italic={["filtré", "lue.", "mains."].includes(w)}>
              {w}
            </Word>
          ))}
        </p>
        <div className="mt-16 grid gap-6 border-t border-white/10 pt-10 sm:grid-cols-3">
          {[
            ["14", "pays francophones visés"],
            ["2", "modes : Local & International"],
            ["0", "jargon, 100 % en français"],
          ].map(([n, l]) => (
            <div key={l}>
              <p className="font-mono text-5xl font-semibold text-[#C9B2FA]">{n}</p>
              <p className="mt-2 text-sm text-white/60">{l}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Word({ children, progress, range, italic }: { children: string; progress: MotionValue<number>; range: [number, number]; italic?: boolean }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <motion.span style={{ opacity }} className={italic ? "mr-[0.25em] inline-block font-serif font-normal italic text-[#C9B2FA]" : "mr-[0.25em] inline-block"}>
      {children}
    </motion.span>
  );
}
