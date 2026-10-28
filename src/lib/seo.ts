import type { Metadata } from "next";
import { SITE_URL } from "@/lib/site";

const SITE_NAME = "CVafri";
const DEFAULT_TITLE = "CVafri — Ton dossier de candidature, en un seul endroit";
const DEFAULT_DESCRIPTION =
  "CV guidé, scores ATS duals, lettres, e-mails et suivi des candidatures. Pensé pour l'Afrique francophone.";

/** Métadonnées partagées (Open Graph, Twitter, canonique) sans changer le rendu visible. */
export function pageMetadata(opts: {
  title: string;
  description: string;
  path?: string;
  robots?: Metadata["robots"];
}): Metadata {
  const path = opts.path ?? "";
  const url = `${SITE_URL}${path}`;
  return {
    title: opts.title,
    description: opts.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      locale: "fr_FR",
      url,
      siteName: SITE_NAME,
      title: opts.title,
      description: opts.description,
    },
    twitter: {
      card: "summary",
      title: opts.title,
      description: opts.description,
    },
    ...(opts.robots ? { robots: opts.robots } : {}),
  };
}

export const rootSeo = {
  siteName: SITE_NAME,
  defaultTitle: DEFAULT_TITLE,
  defaultDescription: DEFAULT_DESCRIPTION,
  locale: "fr_FR",
} as const;

/** Vérification Search Console via variable d'environnement (jamais de secret en dur). */
export function googleSiteVerification(): Metadata["verification"] | undefined {
  const code = process.env.GOOGLE_SITE_VERIFICATION?.trim();
  return code ? { google: code } : undefined;
}
