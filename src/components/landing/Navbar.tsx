"use client";

import Link from "next/link";
import { InstallApp } from "@/components/pwa/InstallApp";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X, ChevronRight } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { Magnetic } from "@/components/ui/Magnetic";
import { cn } from "@/lib/cn";

const links = [
  { href: "/#fonctionnalites", label: "Fonctionnalités" },
  { href: "/#protocole", label: "Comment ça marche" },
  { href: "/blog", label: "Blog" },
  { href: "/tarifs", label: "Tarifs" },
];

export function Navbar({ loggedIn = false }: { loggedIn?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-4 md:top-4">
      <motion.nav
        initial={{ y: -40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className={cn(
          "mx-auto flex max-w-[908px] items-center justify-between rounded-[24px] border border-white bg-white/90 py-2 pl-7 pr-2.5 backdrop-blur-xl transition-shadow md:h-[66px]",
          scrolled ? "shadow-card" : "shadow-soft"
        )}
        aria-label="Navigation principale"
      >
        <Link href="/" className="focus-ring flex min-h-[44px] items-center rounded-xl" aria-label="CVafri, accueil">
          <Logo />
        </Link>
        <ul className="hidden items-center gap-9 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} className="focus-ring rounded-lg text-[15px] font-medium text-ink transition-colors hover:text-primary">
                {l.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="hidden items-center gap-5 md:flex">
          {!loggedIn && (
            <Link href="/connexion" className="focus-ring rounded-lg text-[15px] font-medium text-ink transition-colors hover:text-primary">
              Connexion
            </Link>
          )}
          <Magnetic>
            <Link href={loggedIn ? "/dashboard" : "/inscription"} className="btn-primary h-[46px] rounded-xl px-[22px] text-[16px] font-medium">
              {loggedIn ? "Mon espace" : "Commencer gratuitement"}
            </Link>
          </Magnetic>
        </div>
        <button
          className="focus-ring grid h-11 w-11 place-items-center rounded-full bg-primary-muted text-primary md:hidden"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </motion.nav>
      <AnimatePresence>
        {open && (
          <>
            <motion.div aria-hidden className="fixed inset-0 -z-10 bg-dark/30 backdrop-blur-[2px] md:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
            <motion.div
              data-testid="mobile-menu"
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              className="mx-auto mt-2 max-w-5xl rounded-3xl border border-line bg-white p-3 shadow-card md:hidden"
            >
              <ul className="divide-y divide-line/70">
                {links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} onClick={() => setOpen(false)} className="focus-ring flex min-h-[52px] items-center justify-between rounded-2xl px-4 text-[17px] font-semibold text-ink active:bg-surface">
                      {l.label} <ChevronRight size={18} className="text-primary" />
                    </a>
                  </li>
                ))}
              </ul>
              <div className="mt-2 grid gap-2">
                <InstallApp variant="menu" />
                {!loggedIn && <Link href="/connexion" onClick={() => setOpen(false)} className="btn-ghost h-12 w-full justify-center text-[16px]">Connexion</Link>}
                <Link href={loggedIn ? "/dashboard" : "/inscription"} onClick={() => setOpen(false)} className="btn-primary h-12 w-full justify-center text-[16px]">{loggedIn ? "Mon espace" : "Commencer gratuitement"}</Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
