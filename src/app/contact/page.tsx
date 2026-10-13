import type { Metadata } from "next";
import { LEGAL, LegalPage, LegalSection, ToConfirm } from "@/components/legal/LegalPage";
import { WhatsAppInline, supportWhatsappHref } from "@/components/support/WhatsAppButton";

export const metadata: Metadata = { title: "Contact — CVafri", description: "Contacter l'éditeur de CVafri : questions, paiement, remboursement, données personnelles." };

export default function Contact() {
  return (
    <LegalPage title="Contact" intro={<p>Une question, un problème de paiement, une demande de remboursement ou concernant vos données personnelles ? Écrivez-nous, nous répondons en général sous 72 heures ouvrées.</p>}>
      {supportWhatsappHref() && (
        <LegalSection title="Sur WhatsApp">
          <p>Le moyen le plus rapide pour une question ou un problème de paiement :</p>
          <p><WhatsAppInline /></p>
        </LegalSection>
      )}
      <LegalSection title="Par e-mail">
        <p>
          <a data-testid="contact-email" className="text-[17px]" href={`mailto:${LEGAL.contactEmail}?subject=${encodeURIComponent("Contact CVafri")}`}>{LEGAL.contactEmail}</a>{" "}
          <ToConfirm>adresse active : le domaine cvafri.app et la boîte e-mail doivent être mis en place</ToConfirm>
        </p>
        <p>Pour un paiement, indiquez l&apos;adresse e-mail de votre compte et la référence visible dans « Mon abonnement ». <strong>Ne communiquez jamais votre mot de passe ni un code Mobile Money.</strong></p>
      </LegalSection>
      <LegalSection title="Éditeur">
        <p>{LEGAL.editor}, particulier — {LEGAL.country}. Voir les <a href="/mentions-legales">mentions légales</a>.</p>
      </LegalSection>
    </LegalPage>
  );
}
