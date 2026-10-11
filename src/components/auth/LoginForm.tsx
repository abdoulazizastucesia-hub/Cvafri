"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail } from "lucide-react";
import { cn } from "@/lib/cn";

/** Formulaire de connexion (POST /api/auth/login → cookie httpOnly). */
export function LoginForm({ next }: { next?: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);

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
        setFormError(j.error ?? "Connexion impossible.");
        return;
      }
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
      {formError && <p role="alert" className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2.5 text-[13px] font-medium text-danger">{formError}</p>}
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
          <span className="text-[12.5px] text-ink-secondary">Mot de passe oublié ? Contacte le support.</span>
        </div>
        <div className="relative mt-1.5">
          <Lock size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-deep" />
          <input id="password" name="password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" aria-invalid={!!errors.password} className={cn("input h-12 pl-11 pr-11", errors.password && "border-danger")} />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="focus-ring absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-ink-secondary hover:text-primary">
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </div>
        {errors.password && <p className="mt-1 text-xs font-medium text-danger">{errors.password}</p>}
      </div>
      <button type="submit" disabled={loading} className="btn-primary h-12 w-full text-[16px] font-medium">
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
