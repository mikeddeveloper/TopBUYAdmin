"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ProductStatus } from "@/lib/supabase/types";

type ImportRow = Record<string, string>;

function letters(value: string, length: number) {
  const clean = value.replace(/[^a-zA-Z]/g, "").toUpperCase();
  return (clean || "GEN").slice(0, length).padEnd(length, "X");
}

function randomSku(name: string) {
  const suffix = crypto.randomUUID().replace(/-/g, "").slice(0, 4).toUpperCase();
  return `${letters(name, 3)}-${suffix}`;
}

export async function importProductsCsv(
  rows: ImportRow[]
): Promise<{ inserted: number; errors: string[] }> {
  if (!rows.length) return { inserted: 0, errors: ["The file has no rows."] };

  const supabase = await createClient();
  const { data: categories, error: categoriesError } = await supabase
    .from("categories")
    .select("id, name");
  if (categoriesError) return { inserted: 0, errors: [categoriesError.message] };

  const categoryByName = new Map((categories ?? []).map((c) => [c.name.toLowerCase(), c.id]));
  const errors: string[] = [];
  const toInsert: Record<string, unknown>[] = [];

  rows.forEach((row, index) => {
    const line = index + 2;
    const name = (row.name ?? "").trim();
    if (!name) {
      errors.push(`Row ${line}: missing product name, skipped.`);
      return;
    }

    const price = Number(row.price ?? "");
    if (!Number.isFinite(price) || price < 0) {
      errors.push(`Row ${line}: missing or invalid price, skipped.`);
      return;
    }

    const categoryNameRaw = (row.category ?? "").trim();
    const categoryId = categoryNameRaw ? categoryByName.get(categoryNameRaw.toLowerCase()) ?? null : null;
    if (categoryNameRaw && !categoryId) {
      errors.push(`Row ${line}: category "${categoryNameRaw}" not found, left uncategorized.`);
    }

    const salePriceRaw = (row.sale_price ?? "").trim();
    const statusRaw = (row.status ?? "").trim().toLowerCase();
    const status: ProductStatus =
      statusRaw === "published" || statusRaw === "archived" ? statusRaw : "draft";
    const sku = (row.sku ?? "").trim() || randomSku(name);

    toInsert.push({
      name,
      description: (row.description ?? "").trim() || null,
      category_id: categoryId,
      brand: (row.brand ?? "").trim() || null,
      sku,
      price_kobo: Math.round(price * 100),
      sale_price_kobo: salePriceRaw ? Math.round(Number(salePriceRaw) * 100) : null,
      stock: Number(row.stock ?? 0) || 0,
      low_stock_threshold: Number(row.low_stock_threshold ?? 5) || 5,
      status,
      show_on_home: false,
      installment_enabled: false,
      installment_months: [],
      min_deposit_percent: null,
    });
  });

  if (!toInsert.length) return { inserted: 0, errors };

  const { data, error } = await supabase.from("products").insert(toInsert).select("id");
  if (error) {
    errors.push(error.message);
    return { inserted: 0, errors };
  }

  revalidatePath("/products");
  revalidatePath("/");
  return { inserted: data?.length ?? 0, errors };
}
