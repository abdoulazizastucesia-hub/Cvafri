import { NextResponse } from "next/server";
import { providerById } from "@/lib/payments/service";
import { handleWebhookEvent } from "@/lib/payments/service";
import type { ProviderId } from "@/lib/payments/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Webhook prestataire (public, authentifié par signature HMAC).
 * URL à déclarer chez SasPay : https://cvafri.tech/api/paiements/webhook/saspay
 * (l'ancienne https://cvafri.vercel.app/api/paiements/webhook/saspay reste servie sans redirection).
 */
export async function POST(req: Request, props: { params: Promise<{ provider: string }> }) {
  const params = await props.params;
  const provider = providerById(params.provider);
  if (!provider) return NextResponse.json({ error: "inconnu" }, { status: 404 });
  const raw = await req.text(); // corps BRUT : la signature est calculée dessus
  const parsed = provider.parseWebhook(raw, req.headers);
  if (!parsed.ok) return NextResponse.json({ error: "signature invalide" }, { status: 401 });
  try {
    const r = await handleWebhookEvent(provider.id as ProviderId, parsed.event);
    return NextResponse.json({ received: true, ...r });
  } catch (e) {
    console.error("[webhook] traitement en échec :", e instanceof Error ? e.message : "erreur");
    return NextResponse.json({ error: "réessayer" }, { status: 500 }); // le prestataire retentera
  }
}
