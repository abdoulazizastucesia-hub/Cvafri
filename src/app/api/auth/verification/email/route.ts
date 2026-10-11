import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { readJson } from "@/lib/api";
import { verificationRoute } from "@/lib/verification-route";
import { sendWithQuota } from "@/lib/verification-send";
import { resendWait } from "@/lib/verification";
import { retryText } from "@/lib/throttle";

const schema = z.object({ email: z.string().trim().toLowerCase().email("Adresse e-mail invalide.").max(160) });

/** Corrige l'adresse d'un compte non vérifié puis envoie un nouveau code (mêmes quotas que le renvoi). */
export const POST = verificationRoute(async (user, req) => {
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Adresse invalide." }, { status: 400 });
  const email = parsed.data.email;
  if (email === user.email) return NextResponse.json({ error: "C'est déjà ton adresse actuelle." }, { status: 400 });
  const wait = await resendWait(user.id);
  if (wait > 0) return NextResponse.json({ error: `Patiente encore ${retryText(wait)} avant de demander un nouveau code.`, retryAfter: wait }, { status: 429 });
  const taken = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (taken) return NextResponse.json({ error: "Un compte existe déjà avec cette adresse e-mail." }, { status: 409 });
  await prisma.user.update({ where: { id: user.id }, data: { email } });
  return sendWithQuota({ ...user, email }, { email });
});
