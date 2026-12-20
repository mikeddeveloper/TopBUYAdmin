"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { Checkbox } from "@/components/checkbox";
import { StatusBadge } from "@/components/status-badge";
import { ProductArt } from "@/components/product-art";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { DeleteProductButton } from "@/components/delete-product-button";
import { productIcon } from "@/lib/product-icon";
import { cn, formatNaira } from "@/lib/utils";
import { bulkDeleteProducts, bulkUpdateStatus } from "@/app/(dashboard)/products/bulk-actions";
import type { ProductStatus, ProductWithRelations } from "@/lib/supabase/types";

const statusLabel: Record<ProductStatus, string> = {
  draft: "Draft",
  published: "Published",
  archived: "Archived",
};

export function ProductsTable({ products }: { products: ProductWithRelations[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [pending, startTransition] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const allSelected = products.length > 0 && selected.size === products.length;
  const someSelected = selected.size > 0;

  function toggleAll(checked: boolean) {
    setSelected(checked ? new Set(products.map((p) => p.id)) : new Set());
  }

  function toggleOne(id: string, checked: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function runBulkStatus(status: ProductStatus) {
    const ids = Array.from(selected);
    startTransition(async () => {
      const result = await bulkUpdateStatus(ids, status);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      const verb = status === "published" ? "published" : status === "archived" ? "archived" : "moved to draft";
      toast.success(`${ids.length} product${ids.length === 1 ? "" : "s"} ${verb}.`);
      setSelected(new Set());
      router.refresh();
    });
  }

  function runBulkDelete() {
    const ids = Array.from(selected);
    startTransition(async () => {
      const result = await bulkDeleteProducts(ids);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(`${ids.length} product${ids.length === 1 ? "" : "s"} deleted.`);
      setSelected(new Set());
      setConfirmDelete(false);
      router.refresh();
    });
  }

  return (
    <div>
      {someSelected && (
        <div className="mb-3 flex flex-col gap-3 rounded-2xl border border-brand/25 bg-brand-wash px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-brand-deep">
              {selected.size} selected
            </span>
            <button
              onClick={() => setSelected(new Set())}
              className="text-xs font-medium text-brand-deep/70 hover:text-brand-deep"
            >
              Clear
            </button>
          </div>
          <div className="-mx-5 flex items-center gap-2 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            <button
              disabled={pending}
              onClick={() => runBulkStatus("published")}
              className="shrink-0 rounded-lg border border-brand/30 bg-surface px-3 py-1.5 text-xs font-medium text-brand-deep hover:bg-brand-wash disabled:opacity-50"
            >
              Publish
            </button>
            <button
              disabled={pending}
              onClick={() => runBulkStatus("draft")}
              className="shrink-0 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink-soft hover:bg-ink/5 disabled:opacity-50"
            >
              Move to draft
            </button>
            <button
              disabled={pending}
              onClick={() => runBulkStatus("archived")}
              className="shrink-0 rounded-lg border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink-soft hover:bg-ink/5 disabled:opacity-50"
            >
              Archive
            </button>
            <button
              disabled={pending}
              onClick={() => setConfirmDelete(true)}
              className="flex shrink-0 items-center gap-1.5 rounded-lg border border-red/30 bg-surface px-3 py-1.5 text-xs font-medium text-red hover:bg-red-wash disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>
      )}

      <div className="w-full overflow-x-auto rounded-2xl border border-border bg-surface">
        <table className="w-full min-w-[1120px] table-fixed border-collapse text-sm">
          <colgroup>
            <col className="w-[3%]" />
            <col className="w-[26%]" />
            <col className="w-[13%]" />
            <col className="w-[12%]" />
            <col className="w-[11%]" />
            <col className="w-[12%]" />
            <col className="w-[11%]" />
            <col className="w-[12%]" />
          </colgroup>
          <thead>
            <tr className="border-b border-border-soft text-left text-xs font-medium text-ink-faint">
              <th className="py-4 pl-6">
                <Checkbox checked={allSelected} onCheckedChange={toggleAll} />
              </th>
              <th className="px-4 py-4 font-medium">Product</th>
              <th className="px-4 py-4 font-medium">Category</th>
              <th className="px-4 py-4 text-right font-medium">Price</th>
              <th className="px-4 py-4 font-medium">Stock</th>
              <th className="px-4 py-4 font-medium">TracPay</th>
              <th className="px-4 py-4 font-medium">Status</th>
              <th className="py-4 pr-6 pl-4 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-soft">
            {products.map((product, index) => {
              const cover =
                product.product_images.find((img) => img.is_cover) ?? product.product_images[0];
              const stockUrgent = product.stock === 0 || product.stock <= product.low_stock_threshold;
              const stockLabel = product.stock === 0 ? "Sold out" : `${product.stock} in stock`;
              const installmentsLabel = product.installment_enabled
                ? `Up to ${Math.max(...product.installment_months, 0)} months`
                : "Not eligible";
              const isSelected = selected.has(product.id);

              return (
                <tr
                  key={product.id}
                  className={cn("transition-colors hover:bg-ink/3", isSelected && "bg-brand-wash/40")}
                >
                  <td className="py-4 pl-6">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked) => toggleOne(product.id, checked)}
                    />
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      {cover ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cover.url}
                          alt={product.name}
                          className="h-10 w-10 shrink-0 rounded-[10px] object-cover ring-1 ring-ink/8"
                        />
                      ) : (
                        <ProductArt icon={productIcon(product.name)} index={index} size="sm" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-medium text-ink">{product.name}</p>
                        <p className="truncate text-xs text-ink-soft">{product.sku ?? "No SKU"}</p>
                      </div>
                    </div>
                  </td>
                  <td className="truncate px-4 py-4 text-ink-soft">
                    {product.category?.name ?? "Uncategorized"}
                  </td>
                  <td className="font-figure px-4 py-4 text-right font-medium text-ink">
                    {formatNaira(product.price_kobo / 100)}
                  </td>
                  <td className={stockUrgent ? "px-4 py-4 font-medium text-red" : "px-4 py-4 text-ink-soft"}>
                    {stockLabel}
                  </td>
                  <td className="truncate px-4 py-4 text-ink-soft">{installmentsLabel}</td>
                  <td className="px-4 py-4">
                    <StatusBadge status={statusLabel[product.status]} />
                  </td>
                  <td className="py-4 pr-6 pl-4">
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/products/${product.id}`}
                        className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-ink-soft hover:bg-ink/5"
                      >
                        Edit
                      </Link>
                      <DeleteProductButton
                        id={product.id}
                        name={product.name}
                        imageUrl={cover?.url}
                        sku={product.sku}
                        priceKobo={product.price_kobo}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={runBulkDelete}
        pending={pending}
        tone="danger"
        title={`Delete ${selected.size} product${selected.size === 1 ? "" : "s"}?`}
        description="These products and their uploaded photos will be permanently deleted. This can't be undone."
        confirmLabel={`Delete ${selected.size}`}
      />
    </div>
  );
}
