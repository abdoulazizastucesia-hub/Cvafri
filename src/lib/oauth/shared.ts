// OAuth — éléments partagés client/serveur (aucune dépendance Node).
export const PROVIDER_LABEL = { google: "Google", github: "GitHub" } as const;

/** Messages d'erreur affichés sur /connexion (?oauth=…). */
export const OAUTH_ERRORS: Record<string, string> = {
  annule: "Connexion annulée. Tu peux réessayer ou utiliser ton e-mail et ton mot de passe.",
  etat: "La connexion a expiré ou n'est pas valide. Réessaie depuis cette page.",
  email: "Ton compte ne fournit aucune adresse e-mail vérifiée. Vérifie ton adresse principale chez le fournisseur, ou crée un compte avec ton e-mail.",
  echec: "La connexion avec le fournisseur a échoué. Réessaie dans un instant.",
  limite: "Trop de tentatives de connexion. Réessaie dans quelques minutes.",
  indisponible: "Ce mode de connexion n'est pas disponible pour le moment.",
  admin: "Ce compte doit se connecter avec son e-mail et son mot de passe.",
  inscription: "Ton inscription n'a pas pu être terminée à temps. Recommence avec Google ou GitHub.",
};

/** Navigateurs intégrés (WhatsApp, Facebook, Instagram…) : Google y refuse la connexion. */
const INAPP_OAUTH = /FBAN|FBAV|FB_IAB|FBIOS|Instagram|WhatsApp|Line\/|Snapchat|TikTok|musical_ly|Bytedance|Twitter|LinkedInApp|MicroMessenger|; wv\)/i;
export const isEmbeddedBrowser = (ua: string) => INAPP_OAUTH.test(ua);
