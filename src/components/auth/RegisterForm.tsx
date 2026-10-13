"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Loader2, Lock, Mail, UserRound } from "lucide-react";
import { cn } from "@/lib/cn";

type Errors = { name?: string; email?: string; password?: string; confirm?: string };

export function RegisterForm() {
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const er: Errors = {};
    if (form.name.trim().length < 2) er.name = "Indique ton nom complet.";
    if (!/^\S+@\S+\.\S+$/.test(form.email)) er.email = "Entre une adresse e-mail valide.";
    if (form.password.length < 8 || !/[A-Za-z]/.test(form.password) || !/[0-9]/.test(form.password)) er.password = "8 caractères minimum, avec au moins une lettre et un chiffre.";
    if (form.confirm !== form.password) er.confirm = "Les mots de passe ne correspondent pas.";
    setErrors(er);
    setFormError("");
    if (Object.keys(er).length) return;
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: form.name, email: form.email, password: form.password, ref: new URLSearchParams(window.location.search).get("ref") ?? undefined }) });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        setFormError(j.error ?? "Inscription impossible.");
        return;
      }
      const ok = await res.json().catch(() => ({}));
      window.location.assign(ok.verify ? "/verification" : "/dashboard");
    } catch {
      setFormError("Inscription impossible. Vérifie ton réseau.");
    } finally {
      setLoading(false);
    }
  };

  const field = (id: keyof typeof form, label: string, Icon: typeof Mail, type: string, placeholder: string, autoComplete: string) => (
    <div>
      <label htmlFor={id} className="text-[13px] font-semibold text-ink">{label}</label>
      <div className="relative mt-1.5">
        <Icon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-deep" />
        <input id={id} name={id} type={type} autoComplete={autoComplete} value={form[id]} onChange={set(id)} placeholder={placeholder} aria-invalid={!!errors[id]} className={cn("input h-12 pl-11", (id === "password") && "pr-11", errors[id] && "border-danger")} />
        {id === "password" && (
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Masquer le mot de passe" : "Afficher le mot de passe"} className="focus-ring absolute right-0.5 top-1/2 grid h-11 w-11 -translate-y-1/2 sm:right-2 sm:h-8 sm:w-8 place-items-center rounded-md text-ink-secondary hover:text-primary">
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {errors[id] && <p className="mt-1 text-xs font-medium text-danger">{errors[id]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className="space-y-3.5">
      {formError && <p role="alert" className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2.5 text-[13px] font-medium text-danger">{formError}</p>}
      {field("name", "Nom complet", UserRound, "text", "Ex. : Aïcha Kaboré", "name")}
      {field("email", "Adresse e-mail", Mail, "email", "ton.email@exemple.com", "email")}
      {field("password", "Mot de passe", Lock, show ? "text" : "password", "8 caractères minimum", "new-password")}
      {field("confirm", "Confirmer le mot de passe", Lock, show ? "text" : "password", "Retape ton mot de passe", "new-password")}
      <button type="submit" disabled={loading} className="btn-primary mt-1 h-12 w-full text-[16px] font-medium">
        {loading ? <Loader2 size={18} className="animate-spin" /> : null} Créer mon compte {!loading && <ArrowRight size={18} />}
      </button>
      <p className="pt-2 text-center text-[14px] text-ink-body">
        Déjà inscrit ?{" "}
        <Link href="/connexion" className="focus-ring rounded font-semibold text-primary hover:underline">Se connecter</Link>
      </p>
    </form>
  );
}
