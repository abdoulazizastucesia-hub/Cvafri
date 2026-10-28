import type { Metadata } from "next";
import { LEGAL, LegalPage, LegalSection } from "@/components/legal/LegalPage";

import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Mentions légales — CVafri",
  description: "Éditeur, hébergement et informations légales du service CVafri.",
  path: "/mentions-legales",
});

export default function MentionsLegales() {
  return (
    <LegalPage title="Mentions légales" intro={<p>Les présentes mentions légales identifient l&apos;éditeur et les prestataires techniques du service CVafri, accessible à l&apos;adresse <a className="font-semibold text-primary underline" href={LEGAL.site}>{LEGAL.site.replace("https://", "")}</a> (ci-après « le Service »).</p>}>
      <LegalSection title="1. Éditeur du Service">
        <p>Le Service est édité par <strong>{LEGAL.editor}</strong>, personne physique agissant à titre individuel (particulier), résidant au {LEGAL.country}. L&apos;éditeur n&apos;exploite pas le Service au travers d&apos;une société : il n&apos;est donc pas immatriculé au RCCM et ne dispose pas d&apos;IFU au titre de cette activité.</p>
        <p>Adresse postale : {LEGAL.city}</p>
        <p>Contact : via la <a href="/contact">page Contact</a> (bouton « Support WhatsApp »).</p>
        <p>Directeur de la publication : {LEGAL.editor}.</p>
      </LegalSection>
      <LegalSection title="2. Hébergement">
        <p><strong>Application :</strong> Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis — <a href="https://vercel.com" rel="noopener">vercel.com</a>.</p>
        <p><strong>Base de données :</strong> Supabase Inc. — <a href="https://supabase.com" rel="noopener">supabase.com</a>.</p>
        <p><strong>Paiements :</strong> les paiements sont traités par le prestataire SasPay (<a href="https://saspay.me" rel="noopener">saspay.me</a>). CVafri ne reçoit ni ne conserve aucun numéro de carte bancaire ni code Mobile Money.</p>
      </LegalSection>
      <LegalSection title="3. Propriété intellectuelle">
        <p>La marque CVafri, le logo, la charte graphique, les textes, modèles de CV et de lettres et le code du Service sont la propriété de l&apos;éditeur, sauf mention contraire. Toute reproduction ou réutilisation non autorisée est interdite.</p>
        <p>Les contenus que vous saisissez (CV, lettres, candidatures) restent votre propriété. Vous accordez seulement à l&apos;éditeur le droit technique de les stocker et de les traiter pour vous fournir le Service.</p>
      </LegalSection>
      <LegalSection title="4. Données personnelles et cookies">
        <p>Le traitement de vos données est décrit dans la <a href="/confidentialite">Politique de confidentialité</a>. Le Service utilise uniquement un cookie technique de session, indispensable à la connexion ; aucun cookie publicitaire ni de mesure d&apos;audience tierce n&apos;est déposé.</p>
      </LegalSection>
      <LegalSection title="5. Droit applicable">
        <p>Les présentes mentions sont régies par le droit burkinabè. Voir aussi les <a href="/cgu-cgv">Conditions générales d&apos;utilisation et de vente</a>.</p>
      </LegalSection>
    </LegalPage>
  );
}
