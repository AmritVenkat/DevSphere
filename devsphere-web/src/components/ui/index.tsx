import type React from "react";
import { forwardRef } from "react";
import { cn } from "../../lib/utils";

export function Button({
  className,
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-card px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50",
        variant === "primary" && "bg-signal text-white shadow-sm hover:bg-[#0f47a8]",
        variant === "secondary" && "border border-line bg-white text-bone hover:border-signal/60 hover:bg-blue-50",
        variant === "ghost" && "text-mist hover:bg-blue-50 hover:text-signal",
        variant === "danger" && "bg-danger text-white hover:bg-red-700",
        className,
      )}
      {...props}
    />
  );
}

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className, ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      className={cn(
        "w-full rounded-card border border-line bg-white px-3 py-2 text-sm text-bone placeholder:text-mist/60 shadow-sm",
        className,
      )}
      {...props}
    />
  );
});

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className="min-h-24 w-full rounded-card border border-line bg-white px-3 py-2 text-sm text-bone placeholder:text-mist/60 shadow-sm" {...props} />;
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className="w-full rounded-card border border-line bg-white px-3 py-2 text-sm text-bone shadow-sm" {...props} />;
}

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-1 block text-sm font-semibold text-mist", className)} {...props} />;
}

export function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label>{label}</Label>
      {children}
      {error ? <p className="mt-1 text-xs text-danger">{error}</p> : null}
    </div>
  );
}

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-card border border-line bg-panel/90 p-5 shadow-glow", className)} {...props} />;
}

export function Alert({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "error" | "success" }) {
  return (
    <div
      className={cn(
        "rounded-card border px-4 py-3 text-sm",
        tone === "info" && "border-line bg-blue-50 text-bone",
        tone === "error" && "border-danger/30 bg-red-50 text-red-800",
        tone === "success" && "border-emerald-300 bg-emerald-50 text-emerald-800",
      )}
    >
      {children}
    </div>
  );
}

export function StatusPill({ verified }: { verified?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold", verified ? "border-signal/40 text-signal" : "border-amber/40 text-amber")}>
      <span className={cn("h-2 w-2 rounded-full", verified ? "bg-signal" : "bg-amber")} />
      {verified ? "Verified" : "Pending"}
    </span>
  );
}

export function MetricCard({ label, value }: { label: string; value: number | string }) {
  return (
    <Card className="transition hover:-translate-y-0.5 hover:border-signal/50">
      <div className="font-display text-4xl font-extrabold text-ink">{value}</div>
      <div className="mt-1 text-sm font-semibold text-mist">{label}</div>
    </Card>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-card bg-slate-200", className || "h-24")} />;
}

export function EmptyState({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <Card className="border-dashed text-center">
      <p className="text-mist">{title}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </Card>
  );
}

export function Dialog({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/35 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-card border border-line bg-white p-5 shadow-glow">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-bold">{title}</h2>
          <Button type="button" variant="ghost" onClick={onClose}>
            Close
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
}
