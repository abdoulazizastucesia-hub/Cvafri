"use client";

import { useEffect, useState } from "react";
import { Download, ExternalLink, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { chromeIntentUrl, installMode, installSteps, type InstallMode } from "@/lib/install-core";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
type W = Window & { __cvafriBip?: BIPEvent | null };

// L'événement est capturé au plus tôt par un script en ligne (layout) dans window.__cvafriBip ;
// on l'écoute aussi ici au cas où il arrive plus tard.
export const listeners = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    (window as W).__cvafriBip = e as BIPEvent;
    listeners.forEach((l) => l());
  });
  window.addEventListener("appinstalled", () => {
    (window as W).__cvafriBip = null;
    try { localStorage.setItem("cvafri_installed", "1"); } catch {}
    listeners.forEach((l) => l());
  });
}

export function currentMode(): InstallMode {
  const nav = navigator as Navigator & { standalone?: boolean };
  return installMode({
    ua: navigator.userAgent,
    standalone: window.matchMedia("(display-mode: standalone)").matches || nav.standalone === true,
    hasPrompt: !!(window as W).__cvafriBip,
    maxTouchPoints: navigator.maxTouchPoints,
    platform: navigator.platform,
  });
}

/**
 * « Installer l'application » — visible partout (mobile compris) sauf si l'app est déjà installée.
 * Invite native si le navigateur la propose ; sinon, instructions adaptées (Android Chrome/Samsung, iPhone,
 * navigateurs intégrés WhatsApp/Facebook → « Ouvrir dans Chrome / Safari »).
 */
/** Invite native si dispo ; sinon renvoie le mode d'aide à afficher. */
export async function runInstall(): Promise<{ installed: boolean; help: InstallMode | null }> {
  const m = currentMode();
  const ev = (window as W).__cvafriBip;
  if (m === "prompt" && ev) {
    try {
      await ev.prompt();
      const r = await ev.userChoice.catch(() => null);
      (window as W).__cvafriBip = null;
      if (r?.outcome === "accepted") { try { localStorage.setItem("cvafri_installed", "1"); } catch {} return { installed: true, help: null }; }
      return { installed: false, help: null };
    } catch { (window as W).__cvafriBip = null; }
  }
  return { installed: false, help: m === "prompt" ? "android-chrome" : m };
}

export function InstallApp({ className, variant = "card" }: { className?: string; variant?: "card" | "button" | "dark" | "menu" }) {
  const [mode, setMode] = useState<InstallMode | null>(null);
  const [help, setHelp] = useState<InstallMode | null>(null);
  useEffect(() => {
    const update = () => setMode(currentMode());
    update();
    listeners.add(update);
    const mq = window.matchMedia("(display-mode: standalone)");
    mq.addEventListener?.("change", update);
    return () => { listeners.delete(update); mq.removeEventListener?.("change", update); };
  }, []);
  if (!mode || mode === "installed") return null;

  const click = async () => {
    const m = currentMode();
    const ev = (window as W).__cvafriBip;
    if (m === "prompt" && ev) {
      try {
        await ev.prompt();
        const r = await ev.userChoice.catch(() => null);
        (window as W).__cvafriBip = null;
        setMode(r?.outcome === "accepted" ? "installed" : currentMode());
        return;
      } catch {
        (window as W).__cvafriBip = null;
      }
    }
    setHelp(m === "prompt" ? "android-chrome" : m);
  };

  const btn = (
    <button type="button" onClick={click} data-testid="install-app" data-mode={mode}
      className={cn(
        "focus-ring inline-flex items-center justify-center gap-2 font-semibold",
        variant === "menu" ? "h-12 w-full rounded-2xl border border-[#E6DDFB] bg-white px-4 text-[16px] text-primary" : "h-11 rounded-2xl px-4 text-[15px]",
        variant === "dark" ? "bg-white text-primary hover:bg-primary-muted" : variant === "menu" ? "" : "bg-primary text-white hover:bg-primary/90",
      )}>
      <Download size={18} /> Installer l&apos;application
    </button>
  );

  return (
    <>
      {variant === "card" ? (
        <div data-testid="install-card" className={cn("flex flex-col gap-3 rounded-2xl border border-[#E6DDFB] bg-[#F7F3FF] p-4 sm:flex-row sm:items-center sm:justify-between", className)}>
          <div>
            <p className="text-[15px] font-semibold text-ink">CVafri sur ton écran d&apos;accueil</p>
            <p className="text-[13.5px] text-ink-secondary">Ouvre l&apos;app en un geste, comme une application, sans passer par le navigateur.</p>
          </div>
          {btn}
        </div>
      ) : (
        <div className={className}>{btn}</div>
      )}
      {help && <InstallHelp mode={help} onClose={() => setHelp(null)} />}
    </>
  );
}

export function InstallHelp({ mode, onClose }: { mode: InstallMode; onClose: () => void }) {
  const { title, steps } = installSteps(mode);
  const href = typeof window !== "undefined" ? window.location.href : "";
  return (
    <div className="fixed inset-0 z-[80] sheet-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="install-help-title" data-testid="install-help" data-mode={mode} className="sheet-panel p-6 sm:max-w-sm">
        <div className="flex items-start justify-between gap-3">
          <p id="install-help-title" className="text-lg font-bold text-ink">{title}</p>
          <button onClick={onClose} aria-label="Fermer" className="focus-ring -mr-2 -mt-2 grid h-11 w-11 place-items-center rounded-lg text-ink-secondary hover:bg-surface"><X size={18} /></button>
        </div>
        <ol className="mt-4 space-y-3.5 text-[15px] leading-relaxed text-ink-body">
          {steps.map((s, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary-muted text-[13px] font-bold text-primary">{i + 1}</span>
              <span>{s}</span>
            </li>
          ))}
        </ol>
        {mode === "inapp-android" && (
          <a href={chromeIntentUrl(href)} data-testid="open-in-chrome" className="btn-primary mt-6 inline-flex h-12 w-full items-center justify-center gap-2 text-[16px]">
            <ExternalLink size={18} /> Ouvrir dans Chrome
          </a>
        )}
        {mode === "inapp-ios" && (
          <button type="button" onClick={() => void navigator.clipboard?.writeText(href).catch(() => {})} className="btn-ghost mt-6 h-12 w-full justify-center text-[15px]">Copier le lien pour Safari</button>
        )}
        <button onClick={onClose} className={cn("mt-3 h-12 w-full justify-center text-[15px]", mode.startsWith("inapp") ? "btn-ghost" : "btn-primary mt-6")}>J&apos;ai compris</button>
      </div>
    </div>
  );
}
