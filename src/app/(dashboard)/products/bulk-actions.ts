"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ProductStatus } from "@/lib/supabase/types";

export async function bulkUpdateStatus(
  ids: string[],
  status: ProductStatus
): Promise<{ error?: string }> {
  if (!ids.length) return {};
  const supabase = await createClient();
  const { error } = await supabase.from("products").update({ status }).in("id", ids);
  if (error) return { error: error.message };

  revalidatePath("/products");
  revalidatePath("/");
  return {};
}

export async function bulkDeleteProducts(ids: string[]): Promise<{ error?: string }> {
  if (!ids.length) return {};
  const supabase = await createClient();

  const { data: images, error: imagesError } = await supabase
    .from("product_images")
    .select("url")
    .in("product_id", ids);
  if (imagesError) return { error: imagesError.message };

  const storagePaths = (images ?? [])
    .map(({ url }) => {
      const marker = "/storage/v1/object/public/product-images/";
      const markerIndex = url.indexOf(marker);
      return markerIndex >= 0 ? decodeURIComponent(url.slice(markerIndex + marker.length)) : null;
    })
    .filter((path): path is string => Boolean(path));

  if (storagePaths.length) {
    const { error } = await supabase.storage.from("product-images").remove(storagePaths);
    if (error) return { error: `Could not delete product images: ${error.message}` };
  }

  const { error: deleteError } = await supabase.from("products").delete().in("id", ids);
  if (deleteError) return { error: deleteError.message };

  revalidatePath("/products");
  revalidatePath("/");
  return {};
}
