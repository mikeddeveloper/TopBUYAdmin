"use client";

import { useState } from "react";
import { Menu, Search } from "lucide-react";
import { Sidebar } from "@/components/sidebar";
import { CommandPalette, OPEN_COMMAND_PALETTE_EVENT } from "@/components/command-palette";
import { cn } from "@/lib/utils";

export function DashboardShell({
  userEmail,
  children,
}: {
  userEmail: string;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-full min-h-screen">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-65 max-w-[80vw] transition-transform duration-200 lg:static lg:z-auto lg:h-screen lg:w-55 lg:max-w-none lg:shrink-0 lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <Sidebar userEmail={userEmail} onNavigate={() => setMobileOpen(false)} />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-border bg-surface px-4 py-3 lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="rounded-lg p-2 text-ink-soft hover:bg-ink/5"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand text-[11px] font-semibold text-white font-figure">
              TB
            </div>
            <span className="text-sm font-semibold text-ink">TOPBUY</span>
          </div>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent(OPEN_COMMAND_PALETTE_EVENT))}
            aria-label="Search"
            className="ml-auto rounded-lg p-2 text-ink-soft hover:bg-ink/5"
          >
            <Search className="h-5 w-5" />
          </button>
        </header>

        <main className="min-w-0 flex-1 overflow-y-auto">
          <div className="mx-auto max-w-350 px-4 py-5 sm:px-6 lg:px-10 lg:py-8">
            {children}
          </div>
        </main>
      </div>

      <CommandPalette />
    </div>
  );
}
