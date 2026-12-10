// Shared form pieces for the site. Server-safe: no hooks.

export const inputClass =
  "block w-full rounded-2xl border border-line bg-white/90 px-4 py-3 text-base text-ink shadow-[inset_0_1px_2px_rgba(29,42,58,0.04)] outline-none " +
  "transition-all duration-300 placeholder:text-steel/60 hover:border-steel/30 " +
  "focus:border-gold focus:bg-white focus:ring-4 focus:ring-gold/15 " +
  "aria-[invalid=true]:border-red-500 aria-[invalid=true]:ring-red-500/15";

export const primaryButtonClass =
  "btn-shine rounded-full bg-gradient-to-br from-gold to-gold-dark px-6 py-3 text-base font-semibold text-white " +
  "shadow-[0_10px_24px_-12px_rgba(138,116,20,0.85)] transition-all duration-300 " +
  "hover:-translate-y-0.5 hover:shadow-[0_14px_28px_-12px_rgba(138,116,20,0.95)] active:translate-y-0 active:scale-[0.98] " +
  "disabled:pointer-events-none disabled:opacity-60";

export function FormMessage({ id, kind, children }: { id?: string; kind: "error" | "ok"; children: React.ReactNode }) {
  return (
    <p
      id={id}
      role={kind === "error" ? "alert" : "status"}
      className={`animate-pop-in rounded-2xl px-4 py-3 text-sm ${kind === "error" ? "bg-red-50 text-red-700 ring-1 ring-red-100" : "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-100"}`}
    >
      {children}
    </p>
  );
}

export function Field({ id, label, hint, children }: { id: string; label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-steel">
          {hint}
        </p>
      )}
    </div>
  );
}
