import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { readJson } from "@/lib/api";
import { verificationRoute } from "@/lib/verification-route";
import { pendingResend, sendWithQuota } from "@/lib/verification-send";
import { PENDING_COOKIE, pendingCookieOptions, signPending } from "@/lib/pending";
import { getMailer } from "@/lib/email/mailer";
import { existingAccountEmail } from "@/lib/email/templates";
import { passwordResetEnabled } from "@/lib/email/config";
import { requestOrigin } from "@/lib/site";
import { takeQuota } from "@/lib/throttle";
import { SECURITY as S } from "@/lib/security-config";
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
  const taken = await prisma.user.findUnique({ where: { email }, select: { id: true, name: true } });
  if (taken) {
    // Pas d'énumération : même réponse qu'un changement réussi ; le titulaire de l'adresse est prévenu.
    const n = await takeQuota(`exists-notice:${taken.id}`, S.EXISTING_NOTICE_PER_HOUR, 3_600_000);
    if (n.ok) await getMailer()?.send({ to: email, ...existingAccountEmail({ name: taken.name, appUrl: requestOrigin(req), resetAvailable: passwordResetEnabled() }) });
    return pendingResend(`${user.id}:${email}`, { email });
  }
  await prisma.user.update({ where: { id: user.id }, data: { email } });
  return sendWithQuota({ ...user, email }, { email });
}, async (p, req) => {
  const parsed = schema.safeParse(await readJson(req));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Adresse invalide." }, { status: 400 });
  const email = parsed.data.email;
  if (email === p.email) return NextResponse.json({ error: "C'est déjà ton adresse actuelle." }, { status: 400 });
  const res = await pendingResend(p.email, { email });
  if (res.ok) res.cookies.set(PENDING_COOKIE, await signPending(email), pendingCookieOptions);
  return res;
});
