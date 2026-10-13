"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { InstallHelp, currentMode, listeners, runInstall } from "./InstallApp";
import type { InstallMode } from "@/lib/install-core";

export const BANNER_PATHS = ["/", "/inscription", "/connexion"];
export const DISMISS_KEY = "cvafri_ib_dismissed";
export const DISMISS_MS = 7 * 24 * 3600 * 1000;

export function bannerAllowed(now: number, dismissedAt: string | null, installedFlag: string | null, mode: InstallMode): boolean {
  if (mode === "installed" || installedFlag === "1") return false;
  const t = dismissedAt ? Number(dismissedAt) : 0;
  return !(t && now - t < DISMISS_MS);
}

/** Bannière d'installation pour les nouveaux visiteurs (accueil, inscription, connexion). */
export function InstallBanner() {
  const path = usePathname();
  const [mode, setMode] = useState<InstallMode | null>(null);
  const [show, setShow] = useState(false);
  const [entered, setEntered] = useState(false);
  const [help, setHelp] = useState<InstallMode | null>(null);
  const [h, setH] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  // Accueil : feuille en bas. Inscription / connexion (formulaire + bouton en bas d'écran) : bandeau en haut
  // qui pousse la page vers le bas, pour ne jamais recouvrir un champ ni le bouton « Créer mon compte ».
  const top = path !== "/";

  useEffect(() => {
    const update = () => {
      const m = currentMode();
      setMode(m);
      let d: string | null = null, i: string | null = null;
      try { d = localStorage.getItem(DISMISS_KEY); i = localStorage.getItem("cvafri_installed"); } catch {}
      setShow(BANNER_PATHS.includes(path) && bannerAllowed(Date.now(), d, i, m));
    };
    update();
    listeners.add(update);
    return () => { listeners.delete(update); };
  }, [path]);

  useEffect(() => {
    if (!show) { setEntered(false); return; }
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, [show]);

  // Hauteur réservée en bas de page (mobile) pour ne rien masquer + décale le bouton WhatsApp.
  useLayoutEffect(() => {
    const el = ref.current;
    const root = document.documentElement;
    if (!show || !el) { root.style.removeProperty("--install-banner-h"); setH(0); return; }
    const ro = new ResizeObserver(() => {
      const mobile = !window.matchMedia("(min-width: 1024px)").matches;
      const v = mobile ? el.offsetHeight : 0;
      if (top) { setH(0); root.style.removeProperty("--install-banner-h"); document.body.style.paddingTop = v ? `${v}px` : ""; }
      else { setH(v); root.style.setProperty("--install-banner-h", `${v}px`); }
    });
    ro.observe(el);
    return () => { ro.disconnect(); root.style.removeProperty("--install-banner-h"); document.body.style.paddingTop = ""; };
  }, [show, top]);

  if (!show || !mode) return help ? <InstallHelp mode={help} onClose={() => setHelp(null)} /> : null;

  const close = () => {
    try { localStorage.setItem(DISMISS_KEY, String(Date.now())); } catch {}
    setShow(false);
  };
  const install = async () => {
    const r = await runInstall();
    if (r.installed) setShow(false);
    else if (r.help) setHelp(r.help);
  };

  return (
    <>
      <div aria-hidden="true" data-testid="install-banner-spacer" style={{ height: h }} className="lg:hidden" />
      <div ref={ref} role="region" aria-label="Installer l'application CVafri" data-testid="install-banner" data-mode={mode} data-placement={top ? "top" : "bottom"}
        className={[
          "fixed z-[60] print:hidden motion-safe:transition-[transform,opacity] motion-safe:duration-300 motion-safe:ease-out",
          top
            ? "max-lg:absolute inset-x-0 max-lg:top-0 border-b border-[#E6DDFB] bg-[#F7F3FF] px-4 pb-3 pt-[max(12px,env(safe-area-inset-top))]"
            : "inset-x-0 bottom-0 border-t border-[#E6DDFB] bg-white/95 px-4 pt-3 shadow-[0_-10px_30px_-18px_rgba(40,20,90,0.45)] backdrop-blur pb-[max(12px,env(safe-area-inset-bottom))]",
          "lg:inset-x-auto lg:top-auto lg:left-5 lg:bottom-5 lg:w-[410px] lg:rounded-2xl lg:border lg:bg-white lg:p-3 lg:shadow-[0_10px_30px_-18px_rgba(40,20,90,0.45)]",
          entered ? "translate-y-0 opacity-100" : top ? "-translate-y-full opacity-0 lg:translate-y-4" : "translate-y-full opacity-0 lg:translate-y-4",
        ].join(" ")}>
        <div className="mx-auto flex max-w-xl items-center gap-2.5 min-[400px]:gap-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/icons/icon-192.png" alt="" width={44} height={44} className="h-10 w-10 shrink-0 rounded-xl lg:h-9 lg:w-9" />
          <p className="min-w-0 flex-1 text-[13.5px] leading-snug text-ink min-[400px]:text-[14px] lg:text-[13px]">
            <span className="font-semibold">Installe CVafri sur ton téléphone</span>
            <span className="text-ink-secondary"> : plus rapide, comme une vraie appli</span>
          </p>
          <button type="button" onClick={install} data-testid="install-banner-btn"
            className="focus-ring h-11 shrink-0 rounded-xl bg-primary px-3.5 text-[15px] font-semibold text-white hover:bg-primary/90 lg:h-9 lg:px-3 lg:text-[13.5px]">Installer</button>
          <button type="button" onClick={close} aria-label="Fermer la bannière d'installation" data-testid="install-banner-close"
            className="focus-ring -mr-2 grid h-11 w-11 shrink-0 place-items-center rounded-lg text-ink-secondary hover:bg-surface lg:h-9 lg:w-9"><X size={20} /></button>
        </div>
      </div>
      {help && <InstallHelp mode={help} onClose={() => setHelp(null)} />}
    </>
  );
}
