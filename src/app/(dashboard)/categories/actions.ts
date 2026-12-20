"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function parseSubcategories(formData: FormData) {
  return String(formData.get("subcategories") ?? "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean);
}

export async function createCategory(formData: FormData) {
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  if (!name) {
    throw new Error("Category name is required");
  }

  const { error } = await supabase
    .from("categories")
    .insert({ name, subcategories: parseSubcategories(formData) });
  if (error) throw new Error(error.message);

  revalidatePath("/categories");
  revalidatePath("/products/new");
  revalidatePath("/products");
}

export async function updateCategory(
  id: string,
  formData: FormData
): Promise<{ error?: string }> {
  const supabase = await createClient();

  const name = String(formData.get("name") ?? "").trim();
  if (!name) return { error: "Category name is required" };

  const { error } = await supabase
    .from("categories")
    .update({ name, subcategories: parseSubcategories(formData) })
    .eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/categories");
  revalidatePath("/products/new");
  revalidatePath("/products");
  return {};
}

export async function deleteCategory(id: string): Promise<{ error?: string }> {
  const supabase = await createClient();

  const { count, error: countError } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true })
    .eq("category_id", id);
  if (countError) return { error: countError.message };
  if (count && count > 0) {
    return {
      error: `${count} product${count === 1 ? " uses" : "s use"} this category. Move or delete ${count === 1 ? "it" : "them"} first.`,
    };
  }

  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/categories");
  revalidatePath("/products/new");
  revalidatePath("/products");
  return {};
}
