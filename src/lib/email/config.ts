// Configuration de la vérification d'e-mail — module pur (utilisable dans le middleware Edge).

/** Un fournisseur d'envoi est-il disponible ? (Resend en prod ; console en développement.) */
export function mailerAvailable(env: Record<string, string | undefined> = process.env) {
  if (env.RESEND_API_KEY && env.EMAIL_FROM) return true;
  return env.NODE_ENV !== "production" || env.EMAIL_DEV_LOG === "1";
}

/**
 * Vérification active seulement si le drapeau est allumé ET qu'un envoi est possible :
 * sans clé Resend en production, l'inscription continue de fonctionner sans vérification.
 */
export function verificationEnabled(env: Record<string, string | undefined> = process.env) {
  return env.EMAIL_VERIFICATION_ENABLED === "true" && mailerAvailable(env);
}

/** « Mot de passe oublié » : actif seulement si le drapeau est allumé ET qu'un envoi est possible. */
export function passwordResetEnabled(env: Record<string, string | undefined> = process.env) {
  return env.PASSWORD_RESET_ENABLED === "true" && mailerAvailable(env);
}
