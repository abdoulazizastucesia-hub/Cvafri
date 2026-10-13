import type { Metadata } from "next";
import { LEGAL, LegalPage, LegalSection, ToConfirm } from "@/components/legal/LegalPage";
import { OFFERS, formatFcfa } from "@/lib/plans";

export const metadata: Metadata = { title: "CGU / CGV — CVafri", description: "Conditions générales d'utilisation et de vente du service CVafri : offres, prix en FCFA, paiement, durée, remboursement, responsabilité." };

const ROWS = [
  { name: "Gratuit", price: "0 FCFA", duration: "Sans limite de durée" },
  { name: "Pass Candidature", price: `${formatFcfa(OFFERS["pass-7j"].amount)} FCFA`, duration: "7 jours" },
  { name: "Pro mensuel", price: `${formatFcfa(OFFERS["pro-mensuel"].amount)} FCFA`, duration: "1 mois" },
  { name: "Pro annuel", price: `${formatFcfa(OFFERS["pro-annuel"].amount)} FCFA`, duration: "1 an (365 jours)" },
  { name: "Premium mensuel", price: `${formatFcfa(OFFERS["premium-mensuel"].amount)} FCFA`, duration: "1 mois" },
  { name: "Premium annuel", price: `${formatFcfa(OFFERS["premium-annuel"].amount)} FCFA`, duration: "1 an (365 jours)" },
];

export default function CguCgv() {
  return (
    <LegalPage
      title="Conditions générales d'utilisation et de vente"
      intro={<p>Les présentes conditions (« CGU/CGV ») régissent l&apos;utilisation du service CVafri et l&apos;achat de ses offres payantes. Elles sont conclues entre l&apos;utilisateur et <strong>{LEGAL.editor}</strong>, particulier résidant au {LEGAL.country}, éditeur du Service (« l&apos;Éditeur »). Créer un compte implique l&apos;acceptation des CGU ; tout achat implique l&apos;acceptation expresse des CGV, matérialisée par une case à cocher avant le paiement.</p>}
    >
      <LegalSection title="1. Le Service">
        <p>CVafri est un outil en ligne d&apos;aide à la candidature : création de CV, scores ATS, lettres et e-mails de motivation, suivi de candidatures, checklists et, en Premium, Scanner d&apos;offre. Le Service fournit des outils et suggestions ; il ne garantit pas l&apos;obtention d&apos;un entretien ou d&apos;un emploi.</p>
      </LegalSection>
      <LegalSection title="2. Compte">
        <p>L&apos;inscription est gratuite. Vous vous engagez à fournir des informations exactes, à garder votre mot de passe confidentiel et à ne pas partager votre compte. Vous pouvez supprimer votre compte à tout moment depuis votre espace.</p>
      </LegalSection>
      <LegalSection title="3. Utilisation acceptable">
        <p>Il est interdit d&apos;utiliser le Service pour publier des contenus illicites, trompeurs (faux diplômes, fausses expériences), haineux ou portant atteinte aux droits de tiers, de tenter d&apos;accéder aux données d&apos;autres utilisateurs, de contourner les limites techniques ou d&apos;automatiser massivement l&apos;utilisation. L&apos;Éditeur peut suspendre un compte en cas de manquement grave, après information de l&apos;utilisateur sauf urgence.</p>
      </LegalSection>
      <LegalSection title="3 bis. Partage de CV">
        <p>Vous pouvez créer un lien public en lecture seule vers un de vos CV. Vous êtes seul responsable des personnes à qui vous le transmettez ; le lien peut être désactivé à tout moment depuis « Mon CV ».</p>
      </LegalSection>
      <LegalSection title="3 ter. Parrainage">
        <p>Chaque utilisateur dispose d&apos;un lien de parrainage. Lorsqu&apos;une personne crée <strong>un nouveau compte</strong> avec ce lien puis effectue son <strong>premier paiement confirmé</strong>, le parrain reçoit <strong>7 jours d&apos;offre Pro</strong> (ou la prolongation de 7 jours de son offre Pro ou Premium en cours), dans la limite de <strong>10 récompenses</strong> par compte. Une simple inscription ne donne droit à rien. Le bonus n&apos;a pas de valeur monétaire, n&apos;est ni échangeable ni remboursable. Toute fraude (comptes multiples, auto-parrainage, paiement annulé) entraîne l&apos;annulation des récompenses concernées. L&apos;Éditeur peut modifier ou arrêter le programme pour l&apos;avenir. <ToConfirm>conditions du programme de parrainage (7 jours, 10 récompenses max)</ToConfirm></p>
      </LegalSection>
      <LegalSection title="4. Offres et prix">
        <div className="overflow-x-auto">
          <table data-testid="cgv-prices" className="w-full min-w-[300px] border-collapse text-left text-[14.5px]">
            <thead><tr className="border-b border-line text-ink"><th className="py-2 pr-3">Offre</th><th className="py-2 pr-3">Prix TTC</th><th className="py-2">Durée</th></tr></thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.name} className="border-b border-line/60"><td className="py-2 pr-3 font-semibold text-ink">{r.name}</td><td className="py-2 pr-3">{r.price}</td><td className="py-2">{r.duration}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>Les prix sont exprimés en francs CFA (XOF), toutes taxes comprises. Le contenu de chaque offre est détaillé sur la page <a href="/tarifs">Tarifs</a>. L&apos;Éditeur peut modifier ses prix à tout moment ; le prix applicable est celui affiché au moment de l&apos;achat, et une période déjà payée n&apos;est jamais refacturée.</p>
      </LegalSection>
      <LegalSection title="5. Paiement">
        <p>Le paiement s&apos;effectue en une fois, par Mobile Money ou carte bancaire, sur la page de paiement sécurisée du prestataire <strong>SasPay</strong>. <strong>Les frais de transaction Mobile Money ou de paiement appliqués par l&apos;opérateur ou par SasPay sont à la charge du client</strong> et s&apos;ajoutent au prix de l&apos;offre au moment du paiement.</p>
        <p>L&apos;offre est activée dès la confirmation du paiement par SasPay. Un paiement abandonné, refusé ou expiré n&apos;entraîne aucun débit ni activation.</p>
      </LegalSection>
      <LegalSection title="6. Durée — pas de renouvellement automatique">
        <p>Chaque paiement couvre <strong>une seule période</strong> (7 jours, 1 mois ou 1 an). <strong>Aucune offre ne se renouvelle automatiquement</strong> et aucun prélèvement n&apos;est effectué sans action de votre part. À l&apos;échéance, le compte repasse en offre Gratuite ; vos documents restent consultables et téléchargeables en PDF.</p>
        <p>Si vous rachetez <strong>la même offre</strong> avant l&apos;échéance, la nouvelle période s&apos;ajoute au temps restant. Si vous passez à une <strong>offre supérieure</strong>, celle-ci démarre immédiatement et remplace l&apos;offre en cours (le temps restant de l&apos;offre inférieure n&apos;est ni reporté ni remboursé). L&apos;achat d&apos;une offre inférieure pendant une période en cours n&apos;est pas proposé.</p>
      </LegalSection>
      <LegalSection title="7. Exécution immédiate et remboursement">
        <p>Le Service est un contenu numérique fourni immédiatement après le paiement. En cochant la case d&apos;acceptation, vous demandez l&apos;exécution immédiate de l&apos;offre.</p>
        <p>Vous pouvez toutefois obtenir un remboursement intégral :</p>
        <ul>
          <li>en cas de <strong>double paiement</strong> ou de paiement débité sans activation de l&apos;offre ;</li>
          <li>en cas d&apos;<strong>indisponibilité du Service</strong> imputable à l&apos;Éditeur empêchant l&apos;usage des fonctions payantes pendant plus de 72 heures consécutives (remboursement au prorata) ;</li>
          <li>sur demande formulée <strong>dans les 48 heures</strong> suivant l&apos;achat, si aucune fonction payante n&apos;a été utilisée.</li>
        </ul>
        <p>La demande se fait à <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a> avec la référence de paiement visible dans « Mon abonnement ». Le remboursement est effectué via le moyen de paiement d&apos;origine sous 14 jours ; les frais de transaction de l&apos;opérateur peuvent ne pas être remboursables. <ToConfirm>politique de remboursement (délais de 48 h / 72 h / 14 jours) et faisabilité des remboursements via SasPay</ToConfirm></p>
      </LegalSection>
      <LegalSection title="8. Disponibilité">
        <p>L&apos;Éditeur s&apos;efforce d&apos;assurer l&apos;accès au Service 24 h/24, sans garantie d&apos;absence d&apos;interruption (maintenance, panne d&apos;un prestataire, réseau). Nous vous conseillons de conserver une copie (PDF/Word) de vos documents importants.</p>
      </LegalSection>
      <LegalSection title="9. Responsabilité">
        <p>Vous êtes seul responsable de l&apos;exactitude des informations figurant dans vos documents et de l&apos;usage que vous en faites. Les scores, suggestions et analyses (dont le Scanner d&apos;offre) sont indicatifs. La responsabilité de l&apos;Éditeur, qui exerce à titre individuel, est limitée aux dommages directs et prouvés et ne peut excéder le montant payé par l&apos;utilisateur au cours des 12 derniers mois. Rien dans les présentes n&apos;exclut une responsabilité qui ne peut l&apos;être légalement.</p>
      </LegalSection>
      <LegalSection title="10. Données personnelles">
        <p>Voir la <a href="/confidentialite">Politique de confidentialité</a>.</p>
      </LegalSection>
      <LegalSection title="11. Modification des conditions">
        <p>Les CGU/CGV peuvent être mises à jour ; la version applicable à un achat est celle acceptée lors de cet achat. Les changements importants vous seront signalés.</p>
      </LegalSection>
      <LegalSection title="12. Droit applicable et litiges">
        <p>Les présentes sont soumises au droit burkinabè. En cas de difficulté, contactez d&apos;abord l&apos;Éditeur pour rechercher une solution amiable. À défaut, le litige sera porté devant les juridictions compétentes de <ToConfirm>ville, par ex. Ouagadougou</ToConfirm>.</p>
      </LegalSection>
    </LegalPage>
  );
}
