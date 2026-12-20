import Link from "next/link";
import { Suspense } from "react";
import { Plus, Package } from "lucide-react";
import { Card } from "@/components/card";
import { ProductFilters } from "@/components/product-filters";
import { ProductsTable } from "@/components/products-table";
import { FlashToast } from "@/components/flash-toast";
import { ImportProductsButton } from "@/components/import-products-button";
import { getAllProductsForCounts, getCategories, getProducts } from "@/lib/supabase/queries";
import type { ProductStatus } from "@/lib/supabase/types";

const PAGE_SIZE = 20;

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    category?: string;
    stock?: string;
    tracpay?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);

  const [{ products, total }, categories, allForCounts] = await Promise.all([
    getProducts({
      q: params.q,
      status: (params.status as ProductStatus | "all") ?? "all",
      categoryId: params.category ?? "all",
      stock: (params.stock as "low" | "out" | "any") ?? "any",
      tracpay: (params.tracpay as "eligible" | "not-eligible" | "any") ?? "any",
      page,
      pageSize: PAGE_SIZE,
    }),
    getCategories(),
    getAllProductsForCounts(),
  ]);

  const activeCategory = params.category ?? "all";
  const categoryTabs = [
    { id: "all", label: "All", count: allForCounts.length },
    ...categories.map((category) => ({
      id: category.id,
      label: category.name,
      count: allForCounts.filter((p) => p.category_id === category.id).length,
    })),
  ];

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(total, page * PAGE_SIZE);

  function hrefWithPage(targetPage: number) {
    const next = new URLSearchParams();
    if (params.q) next.set("q", params.q);
    if (params.status) next.set("status", params.status);
    if (params.category) next.set("category", params.category);
    if (params.stock) next.set("stock", params.stock);
    if (params.tracpay) next.set("tracpay", params.tracpay);
    if (targetPage > 1) next.set("page", String(targetPage));
    const query = next.toString();
    return query ? `/products?${query}` : "/products";
  }

  function hrefWithCategory(categoryId: string) {
    const next = new URLSearchParams();
    if (params.q) next.set("q", params.q);
    if (params.status) next.set("status", params.status);
    if (categoryId !== "all") next.set("category", categoryId);
    if (params.stock) next.set("stock", params.stock);
    if (params.tracpay) next.set("tracpay", params.tracpay);
    const query = next.toString();
    return query ? `/products?${query}` : "/products";
  }

  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={null}>
        <FlashToast
          param="created"
          map={{
            published: { message: "Product published. It's now visible to customers.", type: "success" },
            draft: { message: "Product saved as a draft.", type: "info" },
            updated: { message: "Product updated.", type: "success" },
          }}
        />
      </Suspense>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight text-ink">
            Products
          </h1>
          <p className="mt-1 text-sm text-ink-soft">{allForCounts.length} products</p>
        </div>
        <div className="flex items-center gap-3">
          <ImportProductsButton />
          <Link
            href="/products/new"
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-deep sm:flex-none"
          >
            <Plus className="h-4 w-4" />
            Add product
          </Link>
        </div>
      </div>

      <div className="-mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {categoryTabs.map((tab) => (
          <Link
            key={tab.id}
            href={hrefWithCategory(tab.id)}
            className={
              activeCategory === tab.id
                ? "flex shrink-0 items-center gap-1.5 rounded-xl bg-ink px-4 py-2 text-sm font-medium text-white"
                : "flex shrink-0 items-center gap-1.5 rounded-xl border border-border bg-surface px-4 py-2 text-sm font-medium text-ink-soft hover:bg-ink/3"
            }
          >
            {tab.label}
            <span className={activeCategory === tab.id ? "text-xs text-white/50" : "text-xs text-ink-faint"}>
              {tab.count}
            </span>
          </Link>
        ))}
      </div>

      <Card className="p-5">
        <Suspense fallback={<div className="h-16.5" />}>
          <ProductFilters />
        </Suspense>
      </Card>

      {products.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 py-20 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-wash text-brand-deep">
            <Package className="h-6 w-6" strokeWidth={1.75} />
          </div>
          <p className="text-base font-semibold text-ink">
            {total === 0 && !params.q && activeCategory === "all" ? "No products yet" : "No products match these filters"}
          </p>
          <p className="max-w-sm text-sm text-ink-soft">
            {total === 0 && !params.q && activeCategory === "all"
              ? "Add your first product — with real photos — to get started."
              : "Try adjusting your search or filters."}
          </p>
          <Link
            href="/products/new"
            className="mt-2 flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-deep"
          >
            <Plus className="h-4 w-4" />
            Add product
          </Link>
        </Card>
      ) : (
        <>
          <ProductsTable products={products} />

          <div className="flex flex-col gap-3 px-1 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-ink-soft">
              Showing {from} to {to} of {total} product{total === 1 ? "" : "s"}
            </p>
            <div className="flex items-center gap-2">
              {page <= 1 ? (
                <span className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-ink-faint opacity-50">
                  Previous
                </span>
              ) : (
                <Link
                  href={hrefWithPage(page - 1)}
                  className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-ink-soft hover:bg-ink/3"
                >
                  Previous
                </Link>
              )}
              {page >= totalPages ? (
                <span className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-ink-faint opacity-50">
                  Next
                </span>
              ) : (
                <Link
                  href={hrefWithPage(page + 1)}
                  className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium text-ink-soft hover:bg-ink/3"
                >
                  Next
                </Link>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
