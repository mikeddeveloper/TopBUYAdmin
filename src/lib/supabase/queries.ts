import { createClient } from "@/lib/supabase/server";
import type { Category, ProductStatus, ProductWithRelations } from "@/lib/supabase/types";

export async function getCategories(): Promise<Category[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name");

  if (error) throw error;
  return data ?? [];
}

export type ProductFilters = {
  q?: string;
  status?: ProductStatus | "all";
  categoryId?: string | "all";
  stock?: "low" | "out" | "any";
  tracpay?: "eligible" | "not-eligible" | "any";
  page?: number;
  pageSize?: number;
};

export async function getProducts(
  filters: ProductFilters = {}
): Promise<{ products: ProductWithRelations[]; total: number }> {
  const { q, status, categoryId, stock, tracpay, page = 1, pageSize = 20 } = filters;
  const supabase = await createClient();

  let query = supabase
    .from("products")
    .select("*, category:categories(id, name), product_images(*)", { count: "exact" })
    .order("created_at", { ascending: false });

  if (q) query = query.or(`name.ilike.%${q}%,sku.ilike.%${q}%`);
  if (status && status !== "all") query = query.eq("status", status);
  if (categoryId && categoryId !== "all") query = query.eq("category_id", categoryId);
  if (stock === "out") query = query.eq("stock", 0);
  if (tracpay === "eligible") query = query.eq("installment_enabled", true);
  if (tracpay === "not-eligible") query = query.eq("installment_enabled", false);

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  query = query.range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  let products = (data ?? []) as unknown as ProductWithRelations[];
  if (stock === "low") {
    products = products.filter((p) => p.stock > 0 && p.stock <= p.low_stock_threshold);
  }

  return { products, total: count ?? products.length };
}

export async function getAllProductsForCounts(): Promise<
  Pick<ProductWithRelations, "category_id" | "status">[]
> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("products").select("category_id, status");
  if (error) throw error;
  return data ?? [];
}
