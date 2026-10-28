import { SITE_URL } from "@/lib/site";
import { rootSeo } from "@/lib/seo";

/** Données structurées JSON-LD (invisible dans l'UI). */
export function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: rootSeo.siteName,
        description: rootSeo.defaultDescription,
        inLanguage: "fr-FR",
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: rootSeo.siteName,
        url: SITE_URL,
        logo: `${SITE_URL}/icons/icon-192.png`,
        description: rootSeo.defaultDescription,
        areaServed: {
          "@type": "AdministrativeArea",
          name: "Afrique francophone",
        },
      },
      {
        "@type": "SoftwareApplication",
        name: rootSeo.siteName,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: SITE_URL,
        description: rootSeo.defaultDescription,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "XOF",
          description: "Offre gratuite disponible ; Pass et abonnements en FCFA",
        },
        inLanguage: "fr-FR",
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
