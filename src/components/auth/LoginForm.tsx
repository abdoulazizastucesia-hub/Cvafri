"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/cn";

/** Formulaire de connexion (POST /api/auth/login → cookie httpOnly). */
export function LoginForm({ next, resetEnabled = false, notice }: { next?: string; resetEnabled?: boolean; notice?: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [lockUntil, setLockUntil] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!lockUntil) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [lockUntil]);
  const lockLeft = lockUntil ? Math.max(0, Math.ceil((lockUntil - now) / 1000)) : 0;
  const locked = lockLeft > 0;
  const lockText = lockLeft <= 60 ? `${lockLeft} s` : `${Math.max(1, Math.round(lockLeft / 60))} min`;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: typeof errors = {};
    if (!/^\S+@\S+\.\S+$/.test(email)) er.email = "Entre une adresse e-mail valide.";
    if (!password) er.password = "Entre ton mot de passe.";
    setErrors(er);
    setFormError("");
    if (Object.keys(er).length) return;
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        if (res.status === 429 && typeof j.retryAfter === "number") {
          setNow(Date.now());
          setLockUntil(Date.now() + j.retryAfter * 1000);
          return;
        }
        setFormError(j.error ?? "Connexion impossible.");
        return;
      }
      const j = await res.json().catch(() => ({}));
      if (j.verify) { window.location.assign("/verification"); return; }
      const dest = next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard";
      window.location.assign(dest);
    } catch {
      setFormError("Connexion impossible. Vérifie ton réseau.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {locked && (
        <div role="alert" data-testid="login-locked" className="flex gap-3 rounded-xl border border-danger/25 bg-danger/5 px-3.5 py-3 text-danger">
          <ShieldAlert size={22} className="mt-0.5 shrink-0" />
          <div className="text-[13px] leading-snug">
            <p className="font-bold">Trop de tentatives de connexion</p>
            <p className="mt-0.5 text-danger/90">Par sécurité, la connexion est temporairement bloquée. <b data-testid="login-locked-time">Réessaie dans {lockText}.</b></p>
          </div>
        </div>
      )}
      {notice && !formError && !locked && <p role="status" className="rounded-lg border border-success/30 bg-success-bg px-3 py-2.5 text-[13px] font-medium text-success-text">{notice}</p>}
      {formError && !locked && <p role="alert" className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2.5 text-[13px] font-medium text-danger">{formError}</p>}
      <div>
        <label htmlFor="email" className="text-[13px] font-semibold text-ink">Adresse e-mail</label>
        <div className="relative mt-1.5">
          <Mail size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-deep" />
          <input id="email" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ton.email@exemple.com" aria-invalid={!!errors.email} className={cn("input h-12 pl-11", errors.email && "border-danger")} />
        </div>
        {errors.email && <p className="mt-1 text-xs font-medium text-danger">{errors.email}</p>}
      </div>
      <div>
        <div className="flex items-center justify-between">
          <label htmlFor="password" className="text-[13px] font-semibold text-ink">Mot de passe</label>
          {resetEnabled ? (
            <Link href="/mot-de-passe-oublie" data-testid="forgot-link" className="focus-ring -my-2 inline-flex min-h-[44px] items-center rounded px-1 text-[14px] font-semibold text-primary hover:underline sm:min-h-0 sm:text-[12.5px]">Mot de passe oublié ?</Link>
          ) : (
            <span className="text-[14px] text-ink-secondary sm:text-[12.5px]">Mot de passe oublié ? Contacte le support.</span>
          )}
        </div>
        <div className="relative mt-1.5">
          <Lock size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-deep" />
          <input id="password" name="password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" aria-invalid={!!errors.password} className={cn("input h-12 pl-11 pr-11", errors.password && "border-danger")} />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="focus-ring absolute right-0.5 top-1/2 grid h-11 w-11 -translate-y-1/2 sm:right-2 sm:h-8 sm:w-8 place-items-center rounded-md text-ink-secondary hover:text-primary">
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password && <p className="mt-1 text-xs font-medium text-danger">{errors.password}</p>}
      </div>
      <button type="submit" disabled={loading || locked} className="btn-primary h-12 w-full text-[16px] font-medium disabled:cursor-not-allowed disabled:opacity-60">
        {loading ? <Loader2 size={18} className="animate-spin" /> : null} Se connecter {!loading && <ArrowRight size={18} />}
      </button>
      <div className="relative py-2 text-center text-xs text-ink-secondary">
        <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
        <span className="relative bg-white px-3">ou</span>
      </div>
      <p className="text-center text-[14px] text-ink-body">
        Pas encore de compte ?{" "}
        <Link href="/inscription" className="focus-ring rounded font-semibold text-primary hover:underline">Créer un compte gratuitement</Link>
      </p>
    </form>
  );
}
