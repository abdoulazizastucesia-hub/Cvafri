import { cn } from "@/lib/cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={cn("h-8 w-8", className)}>
      <defs>
        <linearGradient id="cvafri-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7A52EF" />
          <stop offset="1" stopColor="#5B2EE0" />
        </linearGradient>
      </defs>
      <path d="M8 3h11l7 7v16a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z" fill="url(#cvafri-g)" />
      <path d="M19 3v5a2 2 0 0 0 2 2h5z" fill="#EFE9FD" opacity=".9" />
      <path d="M18.5 14.6a5 5 0 1 0 0 6.8" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ className, dark = false, app = false }: { className?: string; dark?: boolean; app?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className="h-9 w-9" />
      <span className={cn("text-[26px] font-bold tracking-[-0.02em]", dark ? "text-white" : app ? "text-primary" : "text-ink")}>CVafri</span>
    </span>
  );
}
