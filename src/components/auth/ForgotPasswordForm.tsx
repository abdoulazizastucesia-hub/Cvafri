"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, Loader2, Mail, MailCheck } from "lucide-react";
import { cn } from "@/lib/cn";

/** Demande d'un lien « Mot de passe oublié » (réponse identique que le compte existe ou non). */
export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!/^\S+@\S+\.\S+$/.test(email)) return setError("Entre une adresse e-mail valide.");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/password/forgot", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) return setError(j.error ?? "Demande impossible. Réessaie.");
      setDone(j.message ?? "Si un compte existe avec cette adresse, tu vas recevoir un e-mail.");
    } catch {
      setError("Demande impossible. Vérifie ton réseau.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="space-y-5">
        <div role="status" data-testid="forgot-done" className="flex flex-col items-center rounded-2xl border border-success/30 bg-success-bg px-5 py-7 text-center">
          <MailCheck size={42} className="text-success-text" />
          <p className="mt-3 text-[17px] font-bold text-ink">Vérifie ta boîte mail</p>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-ink-body/85">{done}</p>
          <p className="mt-3 text-[13px] text-ink-secondary">Le lien est valable 30 minutes. Pense à regarder dans les spams.</p>
        </div>
        <Link href="/connexion" className="btn-primary flex h-12 w-full items-center justify-center gap-2 text-[16px] font-medium">Retour à la connexion</Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {error && <p role="alert" className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2.5 text-[13px] font-medium text-danger">{error}</p>}
      <div>
        <label htmlFor="email" className="text-[13px] font-semibold text-ink">Adresse e-mail du compte</label>
        <div className="relative mt-1.5">
          <Mail size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-deep" />
          <input id="email" name="email" type="email" inputMode="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ton.email@exemple.com" aria-invalid={!!error} className={cn("input h-12 pl-11", error && "border-danger")} />
        </div>
      </div>
      <button type="submit" disabled={loading} className="btn-primary h-12 w-full text-[16px] font-medium disabled:cursor-not-allowed disabled:opacity-60">
        {loading ? <Loader2 size={18} className="animate-spin" /> : null} Recevoir le lien {!loading && <ArrowRight size={18} />}
      </button>
      <Link href="/connexion" className="focus-ring mx-auto flex min-h-[44px] w-fit items-center gap-1.5 rounded-md px-2 text-[14px] font-semibold text-primary hover:underline">
        <ArrowLeft size={16} /> Retour à la connexion
      </Link>
    </form>
  );
}
