import "server-only";

export type Mail = { to: string; subject: string; html: string; text: string };
export type SendResult = { ok: true; id?: string } | { ok: false; error: string };

/** Interface d'envoi : remplaçable (Resend, SMTP, console…). */
export interface Mailer {
  readonly name: string;
  send(mail: Mail): Promise<SendResult>;
}

/** Resend (https://resend.com) via son API HTTP — aucune dépendance supplémentaire. */
export class ResendMailer implements Mailer {
  readonly name = "resend";
  constructor(private apiKey: string, private from: string, private replyTo?: string) {}
  async send(mail: Mail): Promise<SendResult> {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: this.from, to: [mail.to], subject: mail.subject, html: mail.html, text: mail.text, ...(this.replyTo ? { reply_to: this.replyTo } : {}) }),
        signal: AbortSignal.timeout(10_000),
      });
      const j = (await res.json().catch(() => ({}))) as { id?: string; message?: string; name?: string };
      if (!res.ok) {
        console.error("[mail] Resend a refusé l'envoi :", res.status, j.name ?? "", j.message ?? "");
        return { ok: false, error: `resend_${res.status}` };
      }
      return { ok: true, id: j.id };
    } catch (e) {
      console.error("[mail] Resend injoignable :", e instanceof Error ? e.message : e);
      return { ok: false, error: "network" };
    }
  }
}

/** Développement : affiche l'e-mail dans les logs du serveur (jamais en production sans EMAIL_DEV_LOG=1). */
export class ConsoleMailer implements Mailer {
  readonly name = "console";
  async send(mail: Mail): Promise<SendResult> {
    console.log(`[mail:dev] À : ${mail.to} | Objet : ${mail.subject}\n${mail.text}`);
    return { ok: true, id: "console" };
  }
}

export function getMailer(env: Record<string, string | undefined> = process.env): Mailer | null {
  if (env.RESEND_API_KEY && env.EMAIL_FROM) return new ResendMailer(env.RESEND_API_KEY, env.EMAIL_FROM, env.EMAIL_REPLY_TO);
  if (env.NODE_ENV !== "production" || env.EMAIL_DEV_LOG === "1") return new ConsoleMailer();
  return null;
}
