// Paramètres anti-bruteforce et vérification e-mail (modifiables ici, en un seul endroit).
const MIN = 60_000;

export const SECURITY = {
  /** Connexion : échecs autorisés par e-mail avant verrouillage. */
  LOGIN_MAX_FAILURES_PER_EMAIL: 5,
  /** Connexion : échecs autorisés par adresse IP avant verrouillage. */
  LOGIN_MAX_FAILURES_PER_IP: 30,
  /** Fenêtre de comptage des échecs. */
  LOGIN_FAILURE_WINDOW_MS: 30 * MIN,
  /** Durée du verrouillage. */
  LOGIN_LOCK_MS: 30 * MIN,

  /** Code de vérification : essais faux avant verrouillage, par compte… */
  OTP_MAX_FAILURES: 5,
  /** …et par adresse IP (plus large : IP partagées des opérateurs mobiles). */
  OTP_MAX_FAILURES_PER_IP: 30,
  OTP_FAILURE_WINDOW_MS: 30 * MIN,
  OTP_LOCK_MS: 30 * MIN,
  /** Durée de validité d'un code. */
  OTP_TTL_MS: 10 * MIN,
  OTP_LENGTH: 6,

  /** Renvoi de code : 1 par minute, 5 par heure. */
  RESEND_MIN_INTERVAL_MS: 1 * MIN,
  RESEND_MAX_PER_HOUR: 5,

  /** Mot de passe oublié : validité du lien, demandes par e-mail et par IP (par heure). */
  RESET_TTL_MS: 30 * MIN,
  RESET_MAX_PER_EMAIL_HOUR: 3,
  RESET_MAX_PER_IP_HOUR: 10,
  /** Validation d'un nouveau mot de passe : essais par IP (par heure). */
  RESET_SUBMIT_MAX_PER_IP_HOUR: 20,
  /** Avis « un compte existe déjà » envoyé au titulaire : au plus 1 par heure et par adresse. */
  EXISTING_NOTICE_PER_HOUR: 1,

  /** OAuth (Google/GitHub) : démarrages et retours par IP et par heure (IP partagées des opérateurs mobiles). */
  OAUTH_MAX_PER_IP_HOUR: 40,

  /** Inscriptions par IP et par heure. */
  REGISTER_MAX_PER_IP_HOUR: 10,
} as const;
