"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { updateProductStock } from "@/app/(dashboard)/products/stock-actions";

export function StockCell({
  productId,
  stock,
  urgent,
}: {
  productId: string;
  stock: number;
  urgent: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(String(stock));
  const [pending, startTransition] = useTransition();
  const inputRef = useRef<HTMLInputElement>(null);

  function startEditing() {
    setValue(String(stock));
    setEditing(true);
    requestAnimationFrame(() => inputRef.current?.select());
  }

  function save() {
    const next = Number(value);
    if (!Number.isFinite(next) || next < 0) {
      toast.error("Enter a stock number of 0 or more.");
      return;
    }
    if (next === stock) {
      setEditing(false);
      return;
    }
    startTransition(async () => {
      const result = await updateProductStock(productId, next);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success("Stock updated.");
      setEditing(false);
      router.refresh();
    });
  }

  if (editing) {
    return (
      <input
        ref={inputRef}
        type="number"
        min={0}
        value={value}
        disabled={pending}
        onChange={(event) => setValue(event.target.value)}
        onBlur={save}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            save();
          }
          if (event.key === "Escape") {
            event.preventDefault();
            setEditing(false);
          }
        }}
        className="w-20 rounded-lg border border-brand/40 bg-surface px-2 py-1 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/25 disabled:opacity-60"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={startEditing}
      className={cn(
        "group inline-flex items-center gap-1.5 rounded-lg px-2 py-1 -mx-2 hover:bg-ink/5",
        urgent ? "font-medium text-red" : "text-ink-soft"
      )}
      title="Click to edit stock"
    >
      {stock === 0 ? "Sold out" : `${stock} in stock`}
      <Pencil className="h-3 w-3 shrink-0 text-ink-faint opacity-0 transition-opacity group-hover:opacity-100" />
    </button>
  );
}
