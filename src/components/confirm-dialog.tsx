"use client";

import { useEffect } from "react";
import { LoaderCircle, X, type LucideIcon, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

const toneStyles = {
  danger: {
    glow: "bg-red/35",
    iconWrap: "bg-red-wash text-red ring-red/15",
    button: "bg-red hover:bg-red/90 shadow-[0_8px_20px_-6px_rgba(191,59,48,0.55)]",
  },
  brand: {
    glow: "bg-brand/35",
    iconWrap: "bg-brand-wash text-brand-deep ring-brand/15",
    button: "bg-brand hover:bg-brand-deep shadow-[0_8px_20px_-6px_rgba(15,122,92,0.5)]",
  },
} as const;

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  preview,
  confirmLabel = "Confirm",
  pending = false,
  tone = "danger",
  icon: Icon = AlertTriangle,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: React.ReactNode;
  preview?: React.ReactNode;
  confirmLabel?: string;
  pending?: boolean;
  tone?: "danger" | "brand";
  icon?: LucideIcon;
}) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape" && !pending) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, pending, onClose]);

  if (!open) return null;

  const styles = toneStyles[tone];

  return (
    <div
      className="animate-backdrop-fade fixed inset-0 z-100 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !pending) onClose();
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        className="animate-modal-pop relative w-full max-w-sm rounded-3xl border border-border bg-surface p-7 pt-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          disabled={pending}
          aria-label="Close dialog"
          className="absolute top-4 right-4 rounded-lg p-1.5 text-ink-faint hover:bg-ink/5 disabled:opacity-50"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative mx-auto flex h-14 w-14 items-center justify-center">
          <div className={cn("absolute inset-0 rounded-full opacity-70 blur-lg", styles.glow)} />
          <div
            className={cn(
              "relative flex h-14 w-14 items-center justify-center rounded-full ring-4",
              styles.iconWrap
            )}
          >
            <Icon className="h-6 w-6" strokeWidth={2} />
          </div>
        </div>

        <h2 className="mt-4 text-center text-lg font-semibold text-ink">{title}</h2>
        <div className="mt-1.5 text-center text-sm leading-relaxed text-ink-soft">
          {description}
        </div>

        {preview && (
          <div className="mt-4 rounded-2xl border border-border-soft bg-canvas p-3">{preview}</div>
        )}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="flex-1 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-ink-soft hover:bg-ink/3 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-60 disabled:shadow-none",
              styles.button
            )}
          >
            {pending ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Working
              </>
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </section>
    </div>
  );
}
