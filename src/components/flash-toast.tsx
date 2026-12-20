"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";

type FlashEntry = { message: string; type?: "success" | "info" | "error" };

export function FlashToast({ param, map }: { param: string; map: Record<string, FlashEntry> }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const value = searchParams.get(param);

  useEffect(() => {
    if (!value) return;
    const entry = map[value];
    if (!entry) return;

    if (entry.type === "error") toast.error(entry.message);
    else if (entry.type === "info") toast(entry.message);
    else toast.success(entry.message);

    const next = new URLSearchParams(searchParams);
    next.delete(param);
    const query = next.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  return null;
}
