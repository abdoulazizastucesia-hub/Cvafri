"use client";

import { useEffect, useRef, useState } from "react";
import { WhatsAppIcon } from "./WhatsAppIcon";

const CTA = "input,textarea,select,button,[role=button],[role=radio],a.btn-primary,a.btn-ghost,[data-cta]";

/** Retourne true si un champ / bouton se trouve sous le rectangle donné (hors élément ignoré). */
export function coversInteractive(r: DOMRect, self: Element): boolean {
  const pad = 6;
  for (const el of document.querySelectorAll(CTA)) {
    if (self.contains(el) || el.closest("[data-testid=install-banner]")) continue;
    const e = el.getBoundingClientRect();
    if (!e.width || !e.height) continue;
    if (e.right > r.left - pad && e.left < r.right + pad && e.bottom > r.top - pad && e.top < r.bottom + pad) {
      if (getComputedStyle(el).visibility !== "hidden") return true;
    }
  }
  return false;
}

/**
 * Bouton flottant « Support WhatsApp ». S'efface automatiquement (fondu, non cliquable) dès qu'il passerait
 * au-dessus d'un champ, d'un bouton ou d'un CTA — sur toutes les pages et toutes largeurs.
 */
export function WhatsAppFloatClient({ href }: { href: string }) {
  const ref = useRef<HTMLAnchorElement>(null);
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let raf = 0;
    const check = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = ref.current;
        if (el) setHidden(coversInteractive(el.getBoundingClientRect(), el));
      });
    };
    check();
    const iv = window.setInterval(check, 400); // contenus animés (démo, carrousels)
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    const mo = new MutationObserver(check);
    mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style"] });
    return () => { clearInterval(iv); cancelAnimationFrame(raf); window.removeEventListener("scroll", check); window.removeEventListener("resize", check); mo.disconnect(); };
  }, []);
  return (
    <a ref={ref} href={href} target="_blank" rel="noopener noreferrer" data-testid="whatsapp-support" data-hidden={hidden ? "1" : "0"}
      aria-label="Support WhatsApp" title="Support WhatsApp" aria-hidden={hidden || undefined} tabIndex={hidden ? -1 : undefined}
      className={"focus-ring fixed right-4 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-[#1FAF55] px-3.5 text-[14px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(16,120,60,0.7)] hover:bg-[#199a4a] bottom-[calc(96px+env(safe-area-inset-bottom)+var(--install-banner-h,0px))] lg:bottom-6 print:hidden motion-safe:transition-opacity motion-safe:duration-200 " + (hidden ? "pointer-events-none opacity-0" : "opacity-100")}>
      <WhatsAppIcon /> <span className="hidden sm:inline">Support WhatsApp</span>
    </a>
  );
}
