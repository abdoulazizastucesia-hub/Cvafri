"use client";

import { useEffect, useState } from "react";
import { Copy, ExternalLink, ShieldAlert, X } from "lucide-react";
import { isEmbeddedBrowser, PROVIDER_LABEL } from "@/lib/oauth/shared";
import { chromeIntentUrl, isAndroid, isIos } from "@/lib/install-core";

type Provider = "google" | "github";

export function GoogleLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
      <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
      <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
    </svg>
  );
}

export function GitHubLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" fill="currentColor">
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.39-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
    </svg>
  );
}

/** Boutons « Continuer avec Google / GitHub » (affichés seulement si le fournisseur est configuré). */
export function OAuthButtons({ providers, mode, next }: { providers: Provider[]; mode: "connexion" | "inscription"; next?: string }) {
  const [ref, setRef] = useState<string | null>(null);
  const [blocked, setBlocked] = useState<Provider | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => { setRef(new URLSearchParams(window.location.search).get("ref")); }, []);
  if (!providers.length) return null;

  const href = (p: Provider) => {
    const q = new URLSearchParams({ mode });
    if (next) q.set("next", next);
    if (ref) q.set("ref", ref);
    return `/api/auth/oauth/${p}?${q.toString()}`;
  };
  const onClick = (p: Provider) => (e: React.MouseEvent) => {
    // Google refuse la connexion dans les navigateurs intégrés (WhatsApp, Facebook…) : on explique plutôt que d'échouer.
    if (p === "google" && isEmbeddedBrowser(navigator.userAgent)) { e.preventDefault(); setBlocked(p); }
  };
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const android = isAndroid(ua);
  const ios = isIos({ ua, maxTouchPoints: typeof navigator !== "undefined" ? navigator.maxTouchPoints : 0, platform: typeof navigator !== "undefined" ? navigator.platform : "" });
  const copy = async () => { try { await navigator.clipboard.writeText(window.location.href); setCopied(true); } catch { setCopied(false); } };

  return (
    <div className="space-y-3" data-testid="oauth-buttons">
      {providers.includes("google") && (
        <a href={href("google")} onClick={onClick("google")} data-testid="oauth-google" className="focus-ring flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#DADCE0] bg-white px-4 text-[15.5px] font-semibold text-[#1F1F1F] shadow-sm transition-colors hover:bg-[#F8F9FA] active:bg-[#F1F3F4]">
          <GoogleLogo /> Continuer avec Google
        </a>
      )}
      {providers.includes("github") && (
        <a href={href("github")} onClick={onClick("github")} data-testid="oauth-github" className="focus-ring flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-[#24292F] px-4 text-[15.5px] font-semibold text-white shadow-sm transition-colors hover:bg-[#32383F] active:bg-[#1B1F23]">
          <GitHubLogo /> Continuer avec GitHub
        </a>
      )}
      {blocked && (
        <div role="alert" data-testid="oauth-inapp" className="relative rounded-xl border border-[#F5C26B] bg-[#FFF8E6] px-4 py-3.5 text-[14px] text-ink">
          <button type="button" onClick={() => setBlocked(null)} aria-label="Fermer" className="focus-ring absolute right-1 top-1 grid h-11 w-11 place-items-center rounded-md text-ink-secondary"><X size={18} /></button>
          <p className="flex items-center gap-2 pr-10 font-bold"><ShieldAlert size={18} className="shrink-0 text-[#B26A00]" /> Ouvre CVafri dans ton navigateur</p>
          <p className="mt-1.5 leading-relaxed text-ink-body">
            {PROVIDER_LABEL[blocked]} n&apos;autorise pas la connexion dans le navigateur de WhatsApp, Facebook ou Instagram.
            {ios ? " Touche « ••• » ou l'icône de partage, puis « Ouvrir dans Safari »." : android ? " Ouvre la page dans Chrome avec le bouton ci-dessous." : " Ouvre cette page dans Chrome ou Safari."}
            {" "}Tu peux aussi utiliser ton e-mail et ton mot de passe.
          </p>
          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            {android && (
              <a href={chromeIntentUrl(window.location.href)} data-testid="oauth-open-chrome" className="btn-primary flex h-11 items-center justify-center gap-2 px-4 text-[15px]"><ExternalLink size={16} /> Ouvrir dans Chrome</a>
            )}
            <button type="button" onClick={copy} data-testid="oauth-copy" className="focus-ring flex h-11 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-[15px] font-semibold text-ink">
              <Copy size={16} /> {copied ? "Lien copié !" : "Copier le lien"}
            </button>
          </div>
        </div>
      )}
      <div className="relative py-1.5 text-center text-xs text-ink-secondary">
        <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
        <span className="relative bg-white px-3">ou avec ton e-mail</span>
      </div>
    </div>
  );
}
