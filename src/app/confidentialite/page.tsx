import type { Metadata } from "next";
import { LEGAL, LegalPage, LegalSection, ToConfirm } from "@/components/legal/LegalPage";

export const metadata: Metadata = { title: "Politique de confidentialité — CVafri", description: "Données collectées par CVafri, finalités, durées de conservation, sous-traitants et droits des utilisateurs." };

export default function Confidentialite() {
  return (
    <LegalPage
      title="Politique de confidentialité"
      intro={<p>Cette politique explique quelles données personnelles CVafri collecte, pourquoi, combien de temps elles sont conservées et comment exercer vos droits. Elle s&apos;applique conformément à la loi burkinabè n° 001-2021/AN du 30 mars 2021 portant protection des personnes à l&apos;égard du traitement des données à caractère personnel. <ToConfirm>référence de la loi applicable et formalités éventuelles auprès de la CIL (Commission de l&apos;Informatique et des Libertés)</ToConfirm></p>}
    >
      <LegalSection title="1. Responsable du traitement">
        <p>{LEGAL.editor}, particulier résidant au {LEGAL.country}, éditeur du Service. Contact : <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a> ou la page <a href="/contact">Contact</a>.</p>
      </LegalSection>
      <LegalSection title="2. Données collectées">
        <ul>
          <li><strong>Compte :</strong> nom, adresse e-mail, mot de passe (stocké uniquement sous forme chiffrée irréversible, jamais en clair), date de création, rôle.</li>
          <li><strong>Contenus que vous créez :</strong> CV (identité, coordonnées, photo éventuelle, parcours, compétences…), lettres et e-mails de candidature, suivi de candidatures, checklists, rapports de score ATS.</li>
          <li><strong>Abonnement et paiements :</strong> offre choisie, montant, devise, statut, dates de début et de fin, identifiants de transaction transmis par SasPay. CVafri ne voit ni ne stocke vos numéros de carte ni vos codes Mobile Money.</li>
          <li><strong>Sécurité :</strong> adresse IP et compteurs techniques temporaires, utilisés pour limiter les abus (tentatives de connexion, inscriptions, exports).</li>
          <li><strong>Liens de partage de CV :</strong> lien créé, date d&apos;expiration choisie, date de désactivation et nombre de consultations (aucune donnée sur les visiteurs n&apos;est enregistrée).</li>
          <li><strong>Parrainage :</strong> code de parrainage, compte parrain éventuel, et récompenses accordées (date, nombre de jours).</li>
          <li><strong>Cookie :</strong> un cookie technique de session (« cvafri_session »), sécurisé, nécessaire pour rester connecté, et, si vous arrivez par un lien de parrainage, un cookie « cvafri_ref » (30 jours) qui mémorise le code jusqu&apos;à l&apos;inscription. Aucun cookie publicitaire ni traceur tiers.</li>
        </ul>
      </LegalSection>
      <LegalSection title="3. Scanner d'offre : vos fichiers restent sur votre appareil">
        <p>Les photos et PDF d&apos;offres d&apos;emploi que vous analysez avec le Scanner (offre Premium) sont lus <strong>directement dans votre navigateur</strong> : le fichier n&apos;est jamais envoyé ni stocké sur nos serveurs. Seul le texte extrait est transmis pour être comparé à votre CV ; il n&apos;est pas conservé après l&apos;analyse. La lecture des images télécharge le moteur de reconnaissance de texte depuis un réseau de diffusion public (jsDelivr) ; aucune donnée vous concernant ne lui est transmise.</p>
      </LegalSection>
      <LegalSection title="3 bis. Partage de CV et parrainage">
        <p><strong>Liens de partage :</strong> lorsque vous créez un lien de partage, <strong>toute personne qui dispose du lien peut consulter ce CV</strong> (lecture seule), y compris les coordonnées qu&apos;il contient. Le lien est long et aléatoire, non référencé par les moteurs de recherche, et vous pouvez le désactiver à tout moment ou lui fixer une date d&apos;expiration. Aucune autre donnée de votre compte n&apos;est visible. Si vous partagez le lien par WhatsApp, la transmission est régie par les conditions de WhatsApp (Meta).</p>
        <p><strong>Parrainage :</strong> votre parrain voit uniquement le nombre de filleuls inscrits et de récompenses obtenues, jamais votre nom, votre adresse e-mail ni vos paiements.</p>
        <p><strong>Support WhatsApp :</strong> si vous nous contactez via WhatsApp, vos messages et votre numéro sont traités par WhatsApp (Meta) et par l&apos;éditeur uniquement pour vous répondre.</p>
      </LegalSection>
      <LegalSection title="4. Finalités et bases">
        <ul>
          <li>Fournir le Service (création, enregistrement et export de vos documents) — exécution du contrat.</li>
          <li>Gérer les offres payantes et les paiements — exécution du contrat et obligations comptables.</li>
          <li>Sécuriser le Service et prévenir la fraude — intérêt légitime.</li>
          <li>Vous écrire au sujet de votre compte (vérification d&apos;adresse, sécurité) — exécution du contrat.</li>
        </ul>
        <p>Vos données ne sont <strong>ni vendues, ni louées, ni utilisées pour de la publicité</strong>.</p>
      </LegalSection>
      <LegalSection title="5. Destinataires et sous-traitants">
        <ul>
          <li><strong>Vercel Inc.</strong> (États-Unis) — hébergement de l&apos;application.</li>
          <li><strong>Supabase Inc.</strong> — hébergement de la base de données. <ToConfirm>région de la base</ToConfirm></li>
          <li><strong>SasPay</strong> — traitement des paiements Mobile Money et carte, qui agit selon ses propres conditions pour les données de paiement que vous lui fournissez.</li>
          <li><strong>Resend</strong> — envoi des e-mails transactionnels, lorsqu&apos;ils seront activés. <ToConfirm>prestataire d&apos;e-mail retenu</ToConfirm></li>
        </ul>
        <p>Certains prestataires étant situés hors du Burkina Faso, vos données peuvent être transférées à l&apos;étranger ; ils sont choisis pour leurs garanties de sécurité (chiffrement en transit, contrôle d&apos;accès).</p>
      </LegalSection>
      <LegalSection title="6. Durées de conservation">
        <ul>
          <li>Compte et contenus : tant que le compte existe. Vous pouvez supprimer votre compte à tout moment depuis votre espace ; toutes vos données (CV, lettres, candidatures…) sont alors effacées immédiatement et définitivement.</li>
          <li>Historique des paiements : conservé après la suppression du compte, détaché de votre identité, pendant la durée nécessaire aux obligations comptables et au traitement des litiges. <ToConfirm>durée retenue, par ex. 10 ans</ToConfirm></li>
          <li>Données de sécurité (IP, compteurs) : effacées automatiquement en règle générale sous 24 heures après la fin d&apos;un blocage.</li>
          <li>Codes de vérification d&apos;e-mail : supprimés après utilisation ou expiration.</li>
        </ul>
      </LegalSection>
      <LegalSection title="7. Sécurité">
        <p>Connexions chiffrées (HTTPS), mots de passe hachés, session signée et révocable, accès aux documents limité à leur propriétaire, limitation des tentatives. Aucun système n&apos;est infaillible : en cas de violation de données vous concernant, vous serez informé dans les meilleurs délais.</p>
      </LegalSection>
      <LegalSection title="8. Vos droits">
        <p>Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement, d&apos;opposition et de portabilité de vos données. Vous pouvez déjà modifier vos contenus, les exporter (PDF/Word selon l&apos;offre) et supprimer votre compte vous-même. Pour toute autre demande, écrivez à <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a> ; une réponse vous sera apportée sous 30 jours. Vous pouvez également saisir la Commission de l&apos;Informatique et des Libertés (CIL) du Burkina Faso.</p>
      </LegalSection>
      <LegalSection title="9. Mineurs">
        <p>Le Service s&apos;adresse aux personnes en recherche d&apos;emploi ou de stage. Les mineurs doivent l&apos;utiliser avec l&apos;accord de leur représentant légal. <ToConfirm>âge minimum souhaité, par ex. 16 ans</ToConfirm></p>
      </LegalSection>
      <LegalSection title="10. Modifications">
        <p>Cette politique peut évoluer. La date de mise à jour figure en haut de page ; en cas de changement important, vous en serez informé dans votre espace.</p>
      </LegalSection>
    </LegalPage>
  );
}
