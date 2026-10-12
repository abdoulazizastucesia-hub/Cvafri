"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2, LogOut, Mail, MailCheck, Pencil, RefreshCw, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/cn";

const LEN = 6;
const post = async (url: string, body?: unknown) => {
  const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  return { status: r.status, j: (await r.json().catch(() => ({}))) as { error?: string; retryAfter?: number; nextIn?: number; ok?: boolean; email?: string; expired?: boolean; locked?: boolean } };
};

/** Saisie du code à 6 cases (collage, flèches, retour arrière), renvoi avec compte à rebours, changement d'adresse. */
export function VerificationForm({ email: initialEmail, initialWait }: { email: string; initialWait: number }) {
  const [email, setEmail] = useState(initialEmail);
  const [digits, setDigits] = useState<string[]>(Array(LEN).fill(""));
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  const [success, setSuccess] = useState(false);
  const [waitUntil, setWaitUntil] = useState(() => Date.now() + initialWait * 1000);
  const [lockUntil, setLockUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [editing, setEditing] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => { const t = window.setInterval(() => setNow(Date.now()), 1000); return () => window.clearInterval(t); }, []);
  useEffect(() => { refs.current[0]?.focus(); }, []);
  const wait = Math.max(0, Math.ceil((waitUntil - now) / 1000));
  const lock = Math.max(0, Math.ceil((lockUntil - now) / 1000));
  const fmt = (s: number) => (s <= 60 ? `${s} s` : `${Math.max(1, Math.round(s / 60))} min`);

  const submit = async (code: string) => {
    if (code.length !== LEN || busy || lock) return;
    setBusy(true); setError(""); setInfo("");
    const { status, j } = await post("/api/auth/verification/verify", { code });
    setBusy(false);
    if (status === 200) { setSuccess(true); window.setTimeout(() => window.location.assign("/dashboard"), 900); return; }
    if (status === 429 && j.retryAfter) { setNow(Date.now()); setLockUntil(Date.now() + j.retryAfter * 1000); }
    setError(j.error ?? "Vérification impossible.");
    setDigits(Array(LEN).fill(""));
    window.setTimeout(() => refs.current[0]?.focus(), 0);
  };

  const setAt = (i: number, raw: string) => {
    const only = raw.replace(/\D/g, "");
    if (!only) { const d = [...digits]; d[i] = ""; setDigits(d); return; }
    const d = [...digits];
    for (let k = 0; k < only.length && i + k < LEN; k++) d[i + k] = only[k];
    setDigits(d);
    const nextIdx = Math.min(LEN - 1, i + only.length);
    refs.current[nextIdx]?.focus();
    const code = d.join("");
    if (code.length === LEN && !d.includes("")) void submit(code);
  };

  const onKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !digits[i] && i > 0) { e.preventDefault(); const d = [...digits]; d[i - 1] = ""; setDigits(d); refs.current[i - 1]?.focus(); }
    if (e.key === "ArrowLeft" && i > 0) { e.preventDefault(); refs.current[i - 1]?.focus(); }
    if (e.key === "ArrowRight" && i < LEN - 1) { e.preventDefault(); refs.current[i + 1]?.focus(); }
    if (e.key === "Enter") void submit(digits.join(""));
  };

  const resend = async () => {
    if (wait || busy) return;
    setBusy(true); setError(""); setInfo("");
    const { status, j } = await post("/api/auth/verification/resend");
    setBusy(false);
    if (status === 200) { setInfo(`Nouveau code envoyé à ${email}.`); setWaitUntil(Date.now() + (j.nextIn ?? 60) * 1000); setDigits(Array(LEN).fill("")); refs.current[0]?.focus(); return; }
    if (j.retryAfter) setWaitUntil(Date.now() + j.retryAfter * 1000);
    setError(j.error ?? "Envoi impossible.");
  };

  const changeEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(newEmail)) { setError("Entre une adresse e-mail valide."); return; }
    setBusy(true); setError(""); setInfo("");
    const { status, j } = await post("/api/auth/verification/email", { email: newEmail });
    setBusy(false);
    if (status === 200) { setEmail(j.email ?? newEmail); setEditing(false); setNewEmail(""); setInfo(`Adresse modifiée. Nouveau code envoyé à ${j.email ?? newEmail}.`); setWaitUntil(Date.now() + (j.nextIn ?? 60) * 1000); setDigits(Array(LEN).fill("")); return; }
    if (j.retryAfter) setWaitUntil(Date.now() + j.retryAfter * 1000);
    setError(j.error ?? "Modification impossible.");
  };

  const logout = async () => { await fetch("/api/auth/logout", { method: "POST" }); window.location.assign("/connexion"); };

  if (success) {
    return (
      <div role="status" data-testid="verify-success" className="flex flex-col items-center rounded-2xl border border-success/30 bg-success-bg px-6 py-8 text-center">
        <CheckCircle2 size={44} className="text-success-text" />
        <p className="mt-3 text-lg font-bold text-ink">Adresse e-mail vérifiée !</p>
        <p className="mt-1 text-sm text-ink-body/80">Redirection vers ton dashboard…</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3 rounded-xl border border-[#E8E5EF] bg-surface-2 px-4 py-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary-tile text-primary-deep"><MailCheck size={20} /></span>
        <div className="min-w-0 text-[13.5px]">
          <p className="text-ink-secondary">Code envoyé à</p>
          <p className="truncate font-semibold text-ink" data-testid="verify-email">{email}</p>
        </div>
        <button type="button" onClick={() => { setEditing((v) => !v); setError(""); }} data-testid="change-email" className="focus-ring ml-auto inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[14px] sm:min-h-0 sm:text-[12.5px] font-semibold text-primary hover:bg-primary-muted">
          <Pencil size={13} /> Modifier
        </button>
      </div>

      {editing && (
        <form onSubmit={changeEmail} className="rounded-xl border border-[#E8E5EF] p-4" data-testid="change-email-form">
          <label htmlFor="new-email" className="text-[13px] font-semibold text-ink">Nouvelle adresse e-mail</label>
          <div className="relative mt-1.5">
            <Mail size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-deep" />
            <input id="new-email" type="email" autoComplete="email" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="ton.email@exemple.com" className="input h-11 pl-11" />
          </div>
          <div className="mt-3 flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(false)} className="focus-ring h-10 rounded-lg border border-line px-4 text-sm font-medium hover:bg-surface">Annuler</button>
            <button type="submit" disabled={busy || wait > 0} className="btn-primary h-10 px-4 text-sm">{wait > 0 ? `Patiente ${fmt(wait)}` : "Changer et renvoyer"}</button>
          </div>
        </form>
      )}

      <fieldset>
        <legend className="text-[13px] font-semibold text-ink">Code de vérification</legend>
        <div className="mt-2 flex justify-between gap-2" onPaste={(e) => { const t = e.clipboardData.getData("text"); if (/\d/.test(t)) { e.preventDefault(); setAt(0, t); } }}>
          {digits.map((d, i) => (
            <input
              key={i}
              ref={(el) => { refs.current[i] = el; }}
              value={d}
              onChange={(e) => setAt(i, e.target.value)}
              onKeyDown={(e) => onKey(i, e)}
              onFocus={(e) => e.target.select()}
              inputMode="numeric"
              autoComplete={i === 0 ? "one-time-code" : "off"}
              maxLength={LEN}
              aria-label={`Chiffre ${i + 1} sur ${LEN}`}
              aria-invalid={!!error || undefined}
              disabled={busy || lock > 0}
              data-testid={`otp-${i}`}
              className={cn(
                "h-14 w-full min-w-0 rounded-xl border-2 bg-white text-center font-mono text-[26px] font-bold text-ink outline-none transition-colors focus:border-primary focus:ring-4 focus:ring-primary/15 disabled:opacity-60 sm:h-16",
                error ? "border-danger/60" : d ? "border-primary/60" : "border-[#E2DEEA]",
              )}
            />
          ))}
        </div>
      </fieldset>

      {lock > 0 ? (
        <div role="alert" data-testid="otp-locked" className="flex gap-3 rounded-xl border border-danger/25 bg-danger/5 px-3.5 py-3 text-danger">
          <ShieldAlert size={22} className="mt-0.5 shrink-0" />
          <p className="text-[13px] leading-snug"><b>Trop de codes incorrects.</b> Par sécurité, la saisie est bloquée. Réessaie dans {fmt(lock)}.</p>
        </div>
      ) : error ? (
        <p role="alert" data-testid="otp-error" className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2.5 text-[13px] font-medium text-danger">{error}</p>
      ) : info ? (
        <p role="status" data-testid="otp-info" className="rounded-lg border border-success/30 bg-success-bg px-3 py-2.5 text-[13px] font-medium text-success-text">{info}</p>
      ) : null}

      <button type="button" onClick={() => submit(digits.join(""))} disabled={busy || lock > 0 || digits.includes("")} data-testid="otp-submit" className="btn-primary h-12 w-full text-[16px] font-medium disabled:cursor-not-allowed disabled:opacity-60">
        {busy ? <Loader2 size={18} className="animate-spin" /> : null} Vérifier mon e-mail {!busy && <ArrowRight size={18} />}
      </button>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[13.5px]">
        <p className="text-ink-secondary">Pas reçu ? Vérifie tes spams.</p>
        <button type="button" onClick={resend} disabled={wait > 0 || busy} data-testid="otp-resend" className="focus-ring inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-semibold text-primary hover:bg-primary-muted disabled:cursor-not-allowed disabled:text-ink-secondary disabled:hover:bg-transparent">
          <RefreshCw size={14} /> {wait > 0 ? <span data-testid="otp-countdown">Renvoyer le code dans {wait} s</span> : "Renvoyer le code"}
        </button>
      </div>
      <p className="text-[14px] text-ink-secondary sm:text-[12.5px]">Le code est valable 10 minutes. <button type="button" onClick={logout} className="focus-ring inline-flex min-h-[44px] items-center gap-1 rounded font-medium sm:min-h-0 text-ink-body underline-offset-2 hover:underline"><LogOut size={12} /> Se déconnecter</button></p>
    </div>
  );
}
