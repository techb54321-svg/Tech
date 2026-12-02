// Small shared building blocks for the pages.
import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-3xl border-2 border-ink/5 bg-white p-5 shadow-[0_6px_0_rgba(43,29,58,0.08)] sm:p-7 ${className}`}>
      {children}
    </div>
  );
}

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" }) {
  const styles = {
    primary:
      "bg-berry text-white shadow-[0_5px_0_var(--color-berry-dark)] hover:brightness-105 active:translate-y-[3px] active:shadow-[0_2px_0_var(--color-berry-dark)]",
    secondary:
      "bg-white text-ink border-2 border-ink/10 shadow-[0_4px_0_rgba(43,29,58,0.12)] hover:bg-cream active:translate-y-[2px] active:shadow-[0_2px_0_rgba(43,29,58,0.12)]",
    ghost: "bg-transparent text-ink-soft underline underline-offset-4 hover:text-ink",
  }[variant];
  return (
    <button
      className={`font-display inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl px-6 text-lg font-semibold transition disabled:pointer-events-none disabled:opacity-50 ${styles} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Notice({ tone, children }: { tone: "warn" | "error" | "info"; children: ReactNode }) {
  const styles = {
    warn: "bg-sunny/30 border-sunny",
    error: "bg-berry/10 border-berry/40",
    info: "bg-sky/10 border-sky/40",
  }[tone];
  return (
    <div role={tone === "info" ? "status" : "alert"} className={`rounded-2xl border-2 px-4 py-3 text-[15px] ${styles}`}>
      {children}
    </div>
  );
}

export function Spinner({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className="inline-block h-5 w-5 animate-spin rounded-full border-[3px] border-white/40 border-t-white" />
      {label}
    </span>
  );
}

export function Equalizer() {
  const colours = ["bg-berry", "bg-tangerine", "bg-sunny", "bg-mint", "bg-sky", "bg-grape"];
  return (
    <div className="flex h-16 items-end justify-center gap-1.5" aria-hidden>
      {colours.map((c, i) => (
        <span key={c} className={`eq-bar w-3 rounded-full ${c}`} style={{ height: "100%", animationDelay: `${i * 0.12}s` }} />
      ))}
    </div>
  );
}
