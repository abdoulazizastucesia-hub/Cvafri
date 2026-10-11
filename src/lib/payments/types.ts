export type ProviderId = "saspay" | "mock";

export type CheckoutInput = {
  paymentId: string;
  amount: number; // XOF entier
  currency: "XOF";
  description: string;
  customerEmail: string;
  customerName: string;
  returnUrl: string;
  appUrl: string;
  metadata: Record<string, string>;
};

/** Résultat d'une vérification serveur auprès du prestataire (source de vérité). */
export type ProviderStatus = {
  status: "PENDING" | "SUCCEEDED" | "FAILED";
  txnId: string | null;
  amount: number | null; // montant demandé, XOF
  currency: string | null;
  detail?: string;
};

export type WebhookEvent = { event: string; txnId: string | null; status: string | null };

export interface PaymentProvider {
  id: ProviderId;
  /** Crée une page de paiement hébergée ; renvoie l'id de session (providerRef) et l'URL de redirection. */
  createCheckout(input: CheckoutInput): Promise<{ providerRef: string; checkoutUrl: string }>;
  /** Interroge le prestataire côté serveur — ne jamais se fier à l'URL de retour seule. */
  fetchStatus(providerRef: string): Promise<ProviderStatus>;
  /** Vérifie la signature d'un webhook et en extrait l'essentiel (null si invalide). */
  parseWebhook(rawBody: string, headers: Headers): { ok: true; event: WebhookEvent } | { ok: false; reason: string };
}
