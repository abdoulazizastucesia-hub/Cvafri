import { normalizeWhatsappNumber } from "@/lib/share-core";
import { WhatsAppIcon } from "./WhatsAppIcon";

const MESSAGE = "Bonjour, j'ai besoin d'aide sur CVafri.";

/** Lien de support WhatsApp : le numéro n'apparaît que dans l'URL wa.me, jamais à l'écran. null si non configuré. */
export function supportWhatsappHref(): string | null {
  const n = normalizeWhatsappNumber(process.env.WHATSAPP_SUPPORT_NUMBER);
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(MESSAGE)}` : null;
}

/** Bouton flottant « Support WhatsApp » (composant serveur : lit la variable d'environnement). */
export function WhatsAppFloat() {
  const href = supportWhatsappHref();
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" data-testid="whatsapp-support" aria-label="Support WhatsApp" title="Support WhatsApp"
      className="focus-ring fixed right-4 z-40 inline-flex h-12 items-center gap-2 rounded-full bg-[#1FAF55] px-3.5 text-[14px] font-semibold text-white shadow-[0_10px_24px_-10px_rgba(16,120,60,0.7)] hover:bg-[#199a4a] bottom-[calc(96px+env(safe-area-inset-bottom)+var(--install-banner-h,0px))] lg:bottom-6 print:hidden">
      <WhatsAppIcon /> <span className="hidden sm:inline">Support WhatsApp</span>
    </a>
  );
}

/** Variante en ligne (page Contact). */
export function WhatsAppInline() {
  const href = supportWhatsappHref();
  if (!href) return null;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" data-testid="whatsapp-contact" className="focus-ring inline-flex h-12 items-center gap-2 rounded-2xl bg-[#1FAF55] px-5 text-[15px] font-semibold !text-white !no-underline hover:bg-[#199a4a]">
      <WhatsAppIcon /> Support WhatsApp
    </a>
  );
}
