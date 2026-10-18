import "server-only";
import { NextResponse } from "next/server";
import { refundQuota, retryText, takeQuota } from "./throttle";
import { SECURITY as S } from "./security-config";
import { issueCode, resendWait } from "./verification";

/** Renvoi d'un code : 1 par minute (d'après le dernier envoi), 5 par heure (compteur en base). */
export async function sendWithQuota(user: { id: string; name: string; email: string }, extra: Record<string, unknown> = {}) {
  const wait = await resendWait(user.id);
  if (wait > 0) {
    return NextResponse.json({ error: `Patiente encore ${retryText(wait)} avant de demander un nouveau code.`, retryAfter: wait }, { status: 429, headers: { "Retry-After": String(wait) } });
  }
  const q = await takeQuota(`resend:hour:${user.id}`, S.RESEND_MAX_PER_HOUR, 3_600_000);
  if (!q.ok) {
    return NextResponse.json({ error: `Trop de codes demandés. Réessaie dans ${retryText(q.retryAfterSec)}.`, retryAfter: q.retryAfterSec, hourly: true }, { status: 429, headers: { "Retry-After": String(q.retryAfterSec) } });
  }
  const { sent } = await issueCode(user);
  if (!sent) {
    await refundQuota(`resend:hour:${user.id}`);
    return NextResponse.json({ error: "L'envoi de l'e-mail a échoué. Réessaie dans un instant." }, { status: 502 });
  }
  return NextResponse.json({ ok: true, nextIn: Math.round(S.RESEND_MIN_INTERVAL_MS / 1000), ...extra });
}

/** Renvoi « fantôme » : mêmes délais et mêmes réponses qu'un vrai renvoi, sans envoyer de code. */
export async function pendingResend(email: string, extra: Record<string, unknown> = {}) {
  const m = await takeQuota(`resend:pending-min:${email}`, 1, S.RESEND_MIN_INTERVAL_MS);
  if (!m.ok) return NextResponse.json({ error: `Patiente encore ${retryText(m.retryAfterSec)} avant de demander un nouveau code.`, retryAfter: m.retryAfterSec }, { status: 429, headers: { "Retry-After": String(m.retryAfterSec) } });
  const q = await takeQuota(`resend:pending:${email}`, S.RESEND_MAX_PER_HOUR, 3_600_000);
  if (!q.ok) return NextResponse.json({ error: `Trop de codes demandés. Réessaie dans ${retryText(q.retryAfterSec)}.`, retryAfter: q.retryAfterSec, hourly: true }, { status: 429, headers: { "Retry-After": String(q.retryAfterSec) } });
  return NextResponse.json({ ok: true, nextIn: Math.round(S.RESEND_MIN_INTERVAL_MS / 1000), ...extra });
}
