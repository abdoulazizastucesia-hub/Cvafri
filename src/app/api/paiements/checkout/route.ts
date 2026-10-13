import { NextResponse } from "next/server";
import { z } from "zod";
import { authed, body } from "@/lib/route";
import { jsonError } from "@/lib/api";
import { isOfferId } from "@/lib/plans";
import { appUrl } from "@/lib/payments/config";
import { startCheckout } from "@/lib/payments/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  offer: z.string().refine(isOfferId, "Offre inconnue."),
  // Acceptation explicite des CGU/CGV, exigée côté serveur avant tout paiement.
  acceptCgv: z.literal(true, { errorMap: () => ({ message: "Accepte les conditions générales (CGU/CGV) pour continuer." }) }),
});

/** Crée une session de paiement pour une offre et renvoie l'URL de la page de paiement hébergée. */
export const POST = authed(async (user, req) => {
  const b = await body(req, schema);
  if ("error" in b) return b.error;
  if (!isOfferId(b.data.offer)) return jsonError("Offre inconnue.");
  const r = await startCheckout(user, b.data.offer, { appUrl: appUrl(req) });
  if (!r.ok) return jsonError(r.error, r.status);
  return NextResponse.json({ paymentId: r.paymentId, checkoutUrl: r.checkoutUrl }, { status: 201 });
});
