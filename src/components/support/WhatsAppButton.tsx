import { WhatsAppIcon } from "./WhatsAppIcon";
import { WhatsAppFloatClient } from "./WhatsAppFloatClient";

const SUPPORT_LINK = "https://wa.me/message/MHAVOOKBPMZQF1";

/** Lien court WhatsApp Business : aucun numéro dans le code ni à l'écran. */
export function supportWhatsappHref(): string | null {
  return SUPPORT_LINK;
}

/** Bouton flottant « Support WhatsApp » (composant serveur : lit la variable d'environnement). */
export function WhatsAppFloat() {
  const href = supportWhatsappHref();
  if (!href) return null;
  return <WhatsAppFloatClient href={href} />;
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
