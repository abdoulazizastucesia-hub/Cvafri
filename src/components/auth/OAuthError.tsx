import { OAUTH_ERRORS } from "@/lib/oauth/shared";

/** Message d'erreur de retour OAuth (?oauth=code), uniquement pour des codes connus. */
export function OAuthError({ code }: { code?: string }) {
  const msg = code ? OAUTH_ERRORS[code] : undefined;
  if (!msg) return null;
  return <p role="alert" data-testid="oauth-error" className="mb-4 rounded-lg border border-danger/20 bg-danger/5 px-3 py-2.5 text-[13.5px] font-medium leading-snug text-danger">{msg}</p>;
}
