"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function updateProductStock(
  id: string,
  stock: number
): Promise<{ error?: string }> {
  if (!Number.isFinite(stock) || stock < 0) {
    return { error: "Enter a stock number of 0 or more." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update({ stock: Math.round(stock) })
    .eq("id", id);
  if (error) return { error: error.message };

  revalidatePath("/products");
  revalidatePath("/");
  return {};
}
