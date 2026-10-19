"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Loader2, UserRound } from "lucide-react";
import { cn } from "@/lib/cn";
import { GitHubLogo, GoogleLogo } from "./OAuthButtons";

/** Dernière étape d'une inscription Google/GitHub : nom affiché + acceptation des CGU/CGV (exigée côté serveur). */
export function OAuthFinishForm({ provider, email, name: initialName }: { provider: "google" | "github"; email: string; name: string }) {
  const [name, setName] = useState(initialName);
  const [accept, setAccept] = useState(false);
  const [error, setError] = useState("");
  const [expired, setExpired] = useState(false);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (name.trim().length < 2) return setError("Indique ton nom complet.");
    if (!accept) return setError("Coche la case pour accepter les CGU/CGV et la politique de confidentialité.");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/oauth/complete", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, acceptCgv: true }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) { setExpired(!!j.expired); return setError(j.error ?? "Inscription impossible."); }
      window.location.assign(typeof j.next === "string" ? j.next : "/dashboard");
    } catch {
      setError("Inscription impossible. Vérifie ton réseau.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4" data-testid="oauth-finish">
      <div className="flex items-center gap-3 rounded-xl border border-[#E8E5EF] bg-surface-2 px-4 py-3">
        <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-full", provider === "github" ? "bg-[#24292F] text-white" : "border border-[#DADCE0] bg-white")}>
          {provider === "github" ? <GitHubLogo /> : <GoogleLogo />}
        </span>
        <div className="min-w-0 text-[13.5px]">
          <p className="text-ink-secondary">Adresse vérifiée par {provider === "github" ? "GitHub" : "Google"}</p>
          <p className="truncate font-semibold text-ink" data-testid="oauth-email">{email}</p>
        </div>
      </div>
      {error && (
        <p role="alert" className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2.5 text-[13px] font-medium text-danger">
          {error} {expired && <Link href="/inscription" className="font-semibold underline">Recommencer</Link>}
        </p>
      )}
      <div>
        <label htmlFor="name" className="text-[13px] font-semibold text-ink">Nom complet</label>
        <div className="relative mt-1.5">
          <UserRound size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-primary-deep" />
          <input id="name" name="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className="input h-12 pl-11" />
        </div>
      </div>
      <label htmlFor="cgv" data-testid="oauth-cgv" className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-line bg-white px-4 py-3 text-[14px] leading-snug text-ink-secondary">
        <input id="cgv" type="checkbox" checked={accept} onChange={(e) => { setAccept(e.target.checked); if (e.target.checked) setError(""); }} className="peer sr-only" />
        <span aria-hidden="true" className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 border-line bg-white text-white peer-checked:border-primary peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/40">
          {accept && <Check className="h-4 w-4" strokeWidth={3} />}
        </span>
        <span>
          J&apos;accepte les <Link href="/cgu-cgv" target="_blank" className="font-semibold text-primary underline">CGU/CGV</Link> et la{" "}
          <Link href="/confidentialite" target="_blank" className="font-semibold text-primary underline">politique de confidentialité</Link>.
        </span>
      </label>
      <button type="submit" disabled={loading} className="btn-primary h-12 w-full text-[16px] font-medium disabled:cursor-not-allowed disabled:opacity-60">
        {loading ? <Loader2 size={18} className="animate-spin" /> : null} Créer mon compte {!loading && <ArrowRight size={18} />}
      </button>
    </form>
  );
}
