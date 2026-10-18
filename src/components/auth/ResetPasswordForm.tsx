"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, CheckCircle2, Eye, EyeOff, Loader2, Lock } from "lucide-react";
import { cn } from "@/lib/cn";

/** Choix du nouveau mot de passe depuis le lien reçu par e-mail. */
export function ResetPasswordForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) return setError("Au moins 8 caractères, avec au moins une lettre et un chiffre.");
    if (password !== confirm) return setError("Les deux mots de passe ne sont pas identiques.");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/password/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) { setInvalid(!!j.invalid); return setError(j.error ?? "Changement impossible. Réessaie."); }
      setDone(true);
    } catch {
      setError("Changement impossible. Vérifie ton réseau.");
    } finally {
      setLoading(false);
    }
  };

  if (done) {
    return (
      <div className="space-y-5">
        <div role="status" data-testid="reset-done" className="flex flex-col items-center rounded-2xl border border-success/30 bg-success-bg px-5 py-7 text-center">
          <CheckCircle2 size={44} className="text-success-text" />
          <p className="mt-3 text-[17px] font-bold text-ink">Mot de passe modifié !</p>
          <p className="mt-1.5 text-[14.5px] text-ink-body/85">Par sécurité, tu as été déconnecté de tous tes appareils. Connecte-toi avec ton nouveau mot de passe.</p>
        </div>
        <Link href="/connexion" className="btn-primary flex h-12 w-full items-center justify-center gap-2 text-[16px] font-medium">Me connecter <ArrowRight size={18} /></Link>
      </div>
    );
  }

  const input = (id: string, label: string, value: string, set: (v: string) => void, autoComplete: string) => (
    <div>
      <label htmlFor={id} className="text-[13px] font-semibold text-ink">{label}</label>
      <div className="relative mt-1.5">
        <Lock size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-deep" />
        <input id={id} type={show ? "text" : "password"} autoComplete={autoComplete} value={value} onChange={(e) => set(e.target.value)} placeholder="••••••••" className={cn("input h-12 pl-11 pr-11", error && !invalid && "border-danger")} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="focus-ring absolute right-0.5 top-1/2 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-md text-ink-secondary hover:text-primary sm:right-2 sm:h-8 sm:w-8">
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {error && (
        <div role="alert" className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2.5 text-[13px] font-medium text-danger">
          {error}
          {invalid && <Link href="/mot-de-passe-oublie" className="mt-1 block font-semibold underline">Demander un nouveau lien</Link>}
        </div>
      )}
      {input("password", "Nouveau mot de passe", password, setPassword, "new-password")}
      {input("confirm", "Confirme le mot de passe", confirm, setConfirm, "new-password")}
      <p className="text-[13px] text-ink-secondary">Au moins 8 caractères, avec une lettre et un chiffre.</p>
      <button type="submit" disabled={loading} className="btn-primary h-12 w-full text-[16px] font-medium disabled:cursor-not-allowed disabled:opacity-60">
        {loading ? <Loader2 size={18} className="animate-spin" /> : null} Enregistrer le mot de passe
      </button>
    </form>
  );
}
