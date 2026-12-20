"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { deleteProduct } from "@/app/(dashboard)/products/[id]/actions";
import { formatNaira } from "@/lib/utils";

export function DeleteProductButton({
  id,
  name,
  imageUrl,
  sku,
  priceKobo,
}: {
  id: string;
  name: string;
  imageUrl?: string;
  sku?: string | null;
  priceKobo?: number;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirmOpen, setConfirmOpen] = useState(false);

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteProduct(id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(`"${name}" deleted.`);
      setConfirmOpen(false);
      router.refresh();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        aria-label={`Delete ${name}`}
        title={`Delete ${name}`}
        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-red/25 text-red hover:bg-red-wash disabled:opacity-50"
      >
        <Trash2 className="h-4 w-4" />
      </button>
      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleDelete}
        pending={pending}
        tone="danger"
        title="Delete product?"
        description="This removes the product and its uploaded photos for good. There's no undo."
        confirmLabel="Delete product"
        preview={
          <div className="flex items-center gap-3">
            {imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imageUrl}
                alt={name}
                className="h-11 w-11 shrink-0 rounded-[10px] object-cover ring-1 ring-ink/8"
              />
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] bg-ink/5 text-ink-faint">
                <Trash2 className="h-4 w-4" />
              </div>
            )}
            <div className="min-w-0 flex-1 text-left">
              <p className="truncate text-sm font-medium text-ink">{name}</p>
              <p className="truncate text-xs text-ink-soft">
                {sku ?? "No SKU"}
                {priceKobo != null ? ` · ${formatNaira(priceKobo / 100)}` : ""}
              </p>
            </div>
          </div>
        }
      />
    </>
  );
}
