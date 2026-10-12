"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

/** Vrai sous 640 px (mobile). Initialisé à false côté serveur. */
export function useIsMobile(query = "(max-width: 639px)") {
  const [m, setM] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [query]);
  return m;
}

/** Bloque le défilement de la page tant qu'une feuille est ouverte. */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, [active]);
}

/**
 * Feuille mobile : plein écran (`full`) ou glissée depuis le bas.
 * Rendue dans <body> (portail) pour échapper aux transformations des parents.
 */
export function Sheet({
  open, onClose, title, children, full = false, testid, footer, className,
}: {
  open: boolean; onClose: () => void; title: React.ReactNode; children: React.ReactNode; full?: boolean; testid?: string; footer?: React.ReactNode; className?: string;
}) {
  const [mounted, setMounted] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => setMounted(true), []);
  useScrollLock(open);
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => closeRef.current?.focus(), 50);
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => { window.clearTimeout(t); window.removeEventListener("keydown", k); };
  }, [open, onClose]);
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[75]">
          <motion.div className="absolute inset-0 bg-dark/45 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={typeof title === "string" ? title : undefined}
            data-testid={testid}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className={cn(
              "absolute inset-x-0 bottom-0 flex flex-col bg-white shadow-[0_-12px_40px_-12px_rgba(15,18,56,0.35)]",
              full ? "top-0" : "max-h-[92dvh] rounded-t-[28px]",
              className
            )}
          >
            {!full && <span aria-hidden className="mx-auto mt-2.5 h-1.5 w-11 shrink-0 rounded-full bg-[#DAD5E8]" />}
            <div className={cn("flex shrink-0 items-center justify-between gap-3 px-5", full ? "border-b border-[#ECE9F2] pb-2 pt-[max(10px,env(safe-area-inset-top))]" : "pb-1 pt-2")}>
              <p className="min-w-0 truncate text-[17px] font-bold text-ink">{title}</p>
              <button ref={closeRef} type="button" onClick={onClose} aria-label="Fermer" className="focus-ring -mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-full text-ink hover:bg-surface"><X size={22} /></button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(20px,env(safe-area-inset-bottom))] pt-2">{children}</div>
            {footer && <div className="shrink-0 border-t border-[#ECE9F2] bg-white px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
