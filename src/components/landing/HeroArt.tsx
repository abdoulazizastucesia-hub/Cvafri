"use client";

import { motion, useScroll, useTransform } from "framer-motion";

/**
 * Décor du hero, calqué sur la maquette validée : dégradé lavande, rubans fluides,
 * grilles de points et feuille violette brillante (SVG pur).
 * Coordonnées dans un repère 1280×800 (= viewport desktop de référence).
 */
export function HeroArt() {
  const { scrollY } = useScroll();
  const leafY = useTransform(scrollY, [0, 600], [0, 60]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* fond : blanc en haut à gauche → lavande à droite / en bas */}
      <div className="absolute inset-0 bg-[linear-gradient(115deg,#FFFFFF_0%,#FFFFFF_38%,#F3ECFD_62%,#D9C8FB_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0)_55%,rgba(224,208,253,0.85)_100%)]" />

      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1280 800" preserveAspectRatio="xMaxYMid slice">
        <defs>
          <linearGradient id="rib1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#F4EEFE" />
            <stop offset="1" stopColor="#CDB6FA" />
          </linearGradient>
          <linearGradient id="rib2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#EEE6FD" stopOpacity="0.2" />
            <stop offset="1" stopColor="#B99BF7" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="rib3" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E7DCFD" />
            <stop offset="1" stopColor="#A98AF5" />
          </linearGradient>
          <radialGradient id="dotfade" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#fff" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <pattern id="dots" width="11" height="11" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.6" fill="#B79CF4" />
          </pattern>
          <mask id="dotmask1"><rect x="1110" y="120" width="160" height="230" fill="url(#dotfade)" /></mask>
          <mask id="dotmask2"><rect x="1120" y="560" width="150" height="150" fill="url(#dotfade)" /></mask>
          <linearGradient id="leafMain" x1="0.2" y1="0" x2="0.8" y2="1">
            <stop offset="0" stopColor="#C9A9FB" />
            <stop offset="0.45" stopColor="#8B5CF6" />
            <stop offset="1" stopColor="#5B2EE0" />
          </linearGradient>
          <linearGradient id="leafSide" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#B48CF9" />
            <stop offset="1" stopColor="#6236E8" />
          </linearGradient>
          <linearGradient id="leafShine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
            <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="leafBack" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#E3D3FD" />
            <stop offset="1" stopColor="#B597F7" />
          </linearGradient>
        </defs>

        {/* rubans fluides */}
        <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.4 }}>
          <path d="M860 420 C 960 300, 1090 300, 1280 250 L1280 800 L700 800 C 760 640, 780 520, 860 420 Z" fill="url(#rib1)" opacity="0.75" />
          <path d="M700 800 C 860 560, 1040 470, 1280 420 L1280 800 Z" fill="url(#rib3)" opacity="0.55" />
          <path d="M380 800 C 640 660, 960 600, 1280 540 L1280 800 Z" fill="url(#rib2)" opacity="0.7" />
          <path d="M1000 800 C 1080 690, 1170 640, 1280 610 L1280 800 Z" fill="#9F7BF3" opacity="0.35" />
        </motion.g>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <motion.path
            key={i}
            d={`M${300 + i * 40} 800 C ${620 + i * 30} ${640 - i * 22}, ${930 + i * 20} ${560 - i * 30}, 1280 ${470 - i * 34}`}
            fill="none"
            stroke="#FFFFFF"
            strokeOpacity={0.55 - i * 0.05}
            strokeWidth={1.3}
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 2.4, delay: 0.2 + i * 0.1, ease: "easeInOut" }}
          />
        ))}

      </svg>

      <svg className="absolute inset-0 hidden h-full w-full lg:block" viewBox="0 0 1280 800" preserveAspectRatio="xMaxYMid slice">
        {/* grilles de points */}
        <rect x="1110" y="120" width="160" height="230" fill="url(#dots)" mask="url(#dotmask1)" opacity="0.7" />
        <rect x="1120" y="560" width="150" height="150" fill="url(#dots)" mask="url(#dotmask2)" opacity="0.7" />

        {/* feuille */}
        <motion.g style={{ y: leafY }} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.3, ease: [0.22, 1, 0.36, 1] }}>
          <motion.g animate={{ rotate: [0, 1.2, 0] }} transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }} style={{ transformOrigin: "1080px 380px" }}>
            <Leaf base={[1078, 372]} tip={[1000, 292]} width={26} bend={-0.15} fill="url(#leafBack)" opacity={0.85} />
            <Leaf base={[1076, 374]} tip={[893, 252]} width={44} bend={0.28} fill="url(#leafSide)" />
            <Leaf base={[1080, 372]} tip={[962, 122]} width={62} bend={0.22} fill="url(#leafMain)" />
            <Leaf base={[1084, 374]} tip={[1122, 100]} width={56} bend={-0.18} fill="url(#leafMain)" />
            <path d="M1080 372 C 1082 392, 1086 405, 1090 418" stroke="#7A52EF" strokeWidth="3" fill="none" strokeLinecap="round" />
          </motion.g>
        </motion.g>
      </svg>

      {/* feuille réduite (mobile / tablette) */}
      <svg data-testid="hero-leaf-mobile" className="absolute -right-3 top-[64px] h-auto w-[clamp(120px,38vw,240px)] opacity-80 lg:hidden" viewBox="860 80 300 360">
        <motion.g initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1.1 }} style={{ transformOrigin: "1080px 380px" }}>
          <Leaf base={[1078, 372]} tip={[1000, 292]} width={26} bend={-0.15} fill="url(#leafBack)" opacity={0.85} />
          <Leaf base={[1076, 374]} tip={[893, 252]} width={44} bend={0.28} fill="url(#leafSide)" />
          <Leaf base={[1080, 372]} tip={[962, 122]} width={62} bend={0.22} fill="url(#leafMain)" />
          <Leaf base={[1084, 374]} tip={[1122, 100]} width={56} bend={-0.18} fill="url(#leafMain)" />
          <path d="M1080 372 C 1082 392, 1086 405, 1090 418" stroke="#7A52EF" strokeWidth="3" fill="none" strokeLinecap="round" />
        </motion.g>
      </svg>
    </div>
  );
}

/** Feuille pointue générée entre une base et une pointe (largeur max + courbure). */
function Leaf({ base, tip, width, bend, fill, opacity = 1 }: { base: [number, number]; tip: [number, number]; width: number; bend: number; fill: string; opacity?: number }) {
  const [bx, by] = base;
  const [tx, ty] = tip;
  const dx = tx - bx;
  const dy = ty - by;
  const len = Math.hypot(dx, dy);
  const nx = -dy / len;
  const ny = dx / len;
  const at = (t: number, off: number) => [bx + dx * t + nx * (off + bend * len * Math.sin(Math.PI * t) * 0.5), by + dy * t + ny * (off + bend * len * Math.sin(Math.PI * t) * 0.5)] as const;
  const w = width;
  const [a1x, a1y] = at(0.25, w * 0.95);
  const [a2x, a2y] = at(0.72, w * 0.75);
  const [b1x, b1y] = at(0.72, -w * 0.55);
  const [b2x, b2y] = at(0.25, -w * 0.7);
  const [m1x, m1y] = at(0.35, 0);
  const [m2x, m2y] = at(0.75, 0);
  const d = `M${bx} ${by} C ${a1x} ${a1y}, ${a2x} ${a2y}, ${tx} ${ty} C ${b1x} ${b1y}, ${b2x} ${b2y}, ${bx} ${by} Z`;
  const vein = `M${bx} ${by} C ${m1x} ${m1y}, ${m2x} ${m2y}, ${tx} ${ty}`;
  return (
    <g opacity={opacity}>
      <path d={d} fill={fill} />
      <path d={d} fill="url(#leafShine)" opacity="0.5" />
      <path d={vein} fill="none" stroke="#fff" strokeOpacity="0.45" strokeWidth="1.6" />
    </g>
  );
}
