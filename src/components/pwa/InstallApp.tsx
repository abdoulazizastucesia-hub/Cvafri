"use client";

import { useEffect, useState } from "react";
import { Download, Share, SquarePlus, X } from "lucide-react";
import { cn } from "@/lib/cn";

type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };

let deferred: BIPEvent | null = null;
const listeners = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as BIPEvent;
    listeners.forEach((l) => l());
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    listeners.forEach((l) => l());
  });
}

const isStandalone = () =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

/**
 * « Installer l'application » : invite native (Android/Chrome/Edge) ou instructions iOS (Safari : Partager → Sur l'écran d'accueil).
 * Masqué si l'application est déjà installée ou si le navigateur ne permet pas l'installation.
 */
export function InstallApp({ className, variant = "card" }: { className?: string; variant?: "card" | "button" | "dark" }) {
  const [mode, setMode] = useState<"none" | "prompt" | "ios">("none");
  const [iosOpen, setIosOpen] = useState(false);
  useEffect(() => {
    const update = () => setMode(isStandalone() ? "none" : deferred ? "prompt" : isIos() ? "ios" : "none");
    update();
    listeners.add(update);
    return () => void listeners.delete(update);
  }, []);
  if (mode === "none") return null;

  const click = async () => {
    if (mode === "ios") return setIosOpen(true);
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice.catch(() => null);
    deferred = null;
    setMode("none");
  };

  const button = (
    <button type="button" onClick={click} data-testid="install-app"
      className={cn(
        "focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-2xl px-4 text-[15px] font-semibold",
        variant === "dark" ? "bg-white text-primary hover:bg-primary-muted" : "bg-primary text-white hover:bg-primary/90",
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
          {button}
        </div>
      ) : (
        <div className={className}>{button}</div>
      )}
      {iosOpen && (
        <div className="fixed inset-0 z-[70] sheet-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setIosOpen(false); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="ios-install-title" data-testid="ios-install" className="sheet-panel p-6 sm:max-w-sm">
            <div className="flex items-start justify-between gap-3">
              <p id="ios-install-title" className="text-lg font-bold text-ink">Ajouter à l&apos;écran d&apos;accueil</p>
              <button onClick={() => setIosOpen(false)} aria-label="Fermer" className="focus-ring grid h-11 w-11 place-items-center rounded-lg text-ink-secondary hover:bg-surface"><X size={18} /></button>
            </div>
            <ol className="mt-4 space-y-4 text-[15px] text-ink-body">
              <li className="flex items-start gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-muted text-primary"><Share size={17} /></span><span>Dans <b>Safari</b>, touche le bouton <b>Partager</b> (le carré avec une flèche vers le haut).</span></li>
              <li className="flex items-start gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-muted text-primary"><SquarePlus size={17} /></span><span>Fais défiler puis choisis <b>« Sur l&apos;écran d&apos;accueil »</b>.</span></li>
              <li className="flex items-start gap-3"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-primary-muted text-primary font-bold">3</span><span>Touche <b>Ajouter</b> : l&apos;icône CVafri apparaît sur ton écran d&apos;accueil.</span></li>
            </ol>
            <button onClick={() => setIosOpen(false)} className="btn-primary mt-6 h-11 w-full justify-center">J&apos;ai compris</button>
          </div>
        </div>
      )}
    </>
  );
}
