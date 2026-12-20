"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  LayoutGrid,
  Shapes,
  Layers,
  ClipboardList,
  Users,
  CalendarClock,
  Zap,
  CreditCard,
  Megaphone,
  UserCog,
  Settings,
  Plus,
  LogOut,
  CornerDownLeft,
  type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

export const OPEN_COMMAND_PALETTE_EVENT = "open-command-palette";

type Item = {
  id: string;
  label: string;
  group: "Navigate" | "Actions";
  icon: LucideIcon;
  run: () => void;
};

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const openRef = useRef(false);
  useEffect(() => {
    openRef.current = open;
  }, [open]);

  const items: Item[] = useMemo(
    () => [
      { id: "dashboard", label: "Dashboard", group: "Navigate", icon: LayoutGrid, run: () => router.push("/") },
      { id: "products", label: "Products", group: "Navigate", icon: Shapes, run: () => router.push("/products") },
      { id: "categories", label: "Categories", group: "Navigate", icon: Layers, run: () => router.push("/categories") },
      { id: "orders", label: "Orders", group: "Navigate", icon: ClipboardList, run: () => router.push("/orders") },
      { id: "customers", label: "Customers", group: "Navigate", icon: Users, run: () => router.push("/customers") },
      { id: "tracpay", label: "TracPay", group: "Navigate", icon: CalendarClock, run: () => router.push("/tracpay") },
      { id: "bill-payments", label: "Bill payments", group: "Navigate", icon: Zap, run: () => router.push("/bill-payments") },
      { id: "payments", label: "Payments", group: "Navigate", icon: CreditCard, run: () => router.push("/payments") },
      { id: "promotions", label: "Promotions", group: "Navigate", icon: Megaphone, run: () => router.push("/promotions") },
      { id: "staff", label: "Staff and roles", group: "Navigate", icon: UserCog, run: () => router.push("/staff") },
      { id: "settings", label: "Settings", group: "Navigate", icon: Settings, run: () => router.push("/settings") },
      { id: "add-product", label: "Add product", group: "Actions", icon: Plus, run: () => router.push("/products/new") },
      { id: "add-category", label: "Add category", group: "Actions", icon: Plus, run: () => router.push("/categories") },
      {
        id: "sign-out",
        label: "Sign out",
        group: "Actions",
        icon: LogOut,
        run: () => {
          const supabase = createClient();
          supabase.auth.signOut().then(() => {
            toast.success("Signed out.");
            router.replace("/login");
            router.refresh();
          });
        },
      },
    ],
    [router]
  );

  const filtered = items.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()));

  function openPalette() {
    setQuery("");
    setActiveIndex(0);
    setOpen(true);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (openRef.current) setOpen(false);
        else openPalette();
      }
      if (event.key === "Escape" && openRef.current) setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_COMMAND_PALETTE_EVENT, openPalette);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_COMMAND_PALETTE_EVENT, openPalette);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [open]);

  function handleQueryChange(value: string) {
    setQuery(value);
    setActiveIndex(0);
  }

  function runItem(item: Item) {
    setOpen(false);
    item.run();
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => Math.min(index + 1, filtered.length - 1));
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
    }
    if (event.key === "Enter" && filtered[activeIndex]) {
      event.preventDefault();
      runItem(filtered[activeIndex]);
    }
  }

  if (!open) return null;

  const groups = ["Navigate", "Actions"] as const;

  return (
    <div
      className="fixed inset-0 z-200 flex items-start justify-center bg-ink/45 pt-[12vh]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-surface shadow-2xl">
        <div className="flex items-center gap-3 border-b border-border-soft px-4 py-3.5">
          <Search className="h-4 w-4 shrink-0 text-ink-faint" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => handleQueryChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump to a page or run a command…"
            className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-faint focus:outline-none"
          />
          <kbd className="rounded border border-border px-1.5 py-0.5 text-[10px] font-medium text-ink-faint">
            ESC
          </kbd>
        </div>
        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 && (
            <p className="px-3 py-6 text-center text-sm text-ink-faint">No matches</p>
          )}
          {groups.map((group) => {
            const groupItems = filtered.filter((item) => item.group === group);
            if (!groupItems.length) return null;
            return (
              <div key={group} className="mb-1">
                <p className="px-3 py-1.5 text-[11px] font-medium tracking-wide text-ink-faint uppercase">
                  {group}
                </p>
                {groupItems.map((item) => {
                  const globalIndex = filtered.indexOf(item);
                  const Icon = item.icon;
                  const isActive = globalIndex === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(globalIndex)}
                      onClick={() => runItem(item)}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm",
                        isActive ? "bg-brand-wash text-brand-deep" : "text-ink hover:bg-ink/4"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {item.label}
                      {isActive && <CornerDownLeft className="ml-auto h-3.5 w-3.5 opacity-60" />}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
