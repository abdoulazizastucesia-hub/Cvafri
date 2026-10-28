import type { Metadata } from "next";
import { LEGAL, LegalPage, LegalSection } from "@/components/legal/LegalPage";
import { WhatsAppInline, supportWhatsappHref } from "@/components/support/WhatsAppButton";

import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact — CVafri",
  description: "Contacter l'éditeur de CVafri : questions, paiement, remboursement, données personnelles.",
  path: "/contact",
});

export default function Contact() {
  return (
    <LegalPage title="Contact" intro={<p>Une question, un problème de paiement, une demande de remboursement ou concernant vos données personnelles ? Écrivez-nous sur WhatsApp, nous répondons en général sous 72 heures ouvrées.</p>}>
      {supportWhatsappHref() && (
        <LegalSection title="Sur WhatsApp">
          <p>Le moyen le plus rapide pour une question ou un problème de paiement :</p>
          <p><WhatsAppInline /></p>
        </LegalSection>
      )}
      <LegalSection title="Paiement ou remboursement">
        <p>Pour un paiement, indiquez l&apos;adresse e-mail de votre compte et la référence visible dans « Mon abonnement ». <strong>Ne communiquez jamais votre mot de passe ni un code Mobile Money.</strong></p>
      </LegalSection>
      <LegalSection title="Éditeur">
        <p>{LEGAL.editor}, particulier — {LEGAL.city}. Voir les <a href="/mentions-legales">mentions légales</a>.</p>
      </LegalSection>
    </LegalPage>
  );
}
