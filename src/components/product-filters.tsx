"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, ChevronDown } from "lucide-react";

function useQueryUpdater() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(updates)) {
      if (!value || value === "all" || value === "any") next.delete(key);
      else next.set(key, value);
    }
    next.delete("page");
    const query = next.toString();
    router.push(query ? `${pathname}?${query}` : pathname);
  };
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-ink-soft">{label}</p>
      <div className="relative">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full appearance-none rounded-xl border border-border bg-surface px-3 py-2.5 pr-9 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/25 lg:w-44"
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-ink-faint" />
      </div>
    </div>
  );
}

export function ProductFilters() {
  const searchParams = useSearchParams();
  const update = useQueryUpdater();
  const [q, setQ] = useState(searchParams.get("q") ?? "");

  useEffect(() => {
    const current = searchParams.get("q") ?? "";
    if (q === current) return;
    const handle = setTimeout(() => update({ q: q || null }), 350);
    return () => clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
      <div className="relative flex-1">
        <p className="mb-1.5 text-sm font-medium text-ink-soft">&nbsp;</p>
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-faint" />
        <input
          value={q}
          onChange={(event) => setQ(event.target.value)}
          type="text"
          placeholder="Search by name or SKU"
          className="w-full rounded-xl border border-border bg-surface py-2.5 pr-3 pl-9 text-sm text-ink placeholder:text-ink-faint focus:outline-none focus:ring-2 focus:ring-brand/25"
        />
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:contents">
      <Select
        label="Status"
        value={searchParams.get("status") ?? "all"}
        onChange={(value) => update({ status: value })}
        options={[
          { value: "all", label: "All statuses" },
          { value: "draft", label: "Draft" },
          { value: "published", label: "Published" },
          { value: "archived", label: "Archived" },
        ]}
      />
      <Select
        label="Stock"
        value={searchParams.get("stock") ?? "any"}
        onChange={(value) => update({ stock: value })}
        options={[
          { value: "any", label: "Any stock" },
          { value: "low", label: "Low stock" },
          { value: "out", label: "Sold out" },
        ]}
      />
      <Select
        label="TracPay"
        value={searchParams.get("tracpay") ?? "any"}
        onChange={(value) => update({ tracpay: value })}
        options={[
          { value: "any", label: "Any" },
          { value: "eligible", label: "Eligible" },
          { value: "not-eligible", label: "Not eligible" },
        ]}
      />
      </div>
    </div>
  );
}
