"use client";

import { useState, useTransition } from "react";
import { Pencil, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { updateCategory, deleteCategory } from "@/app/(dashboard)/categories/actions";
import type { Category } from "@/lib/supabase/types";

export function CategoryCardActions({ category }: { category: Category }) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteCategory(category.id);
      if (result.error) {
        toast.error(result.error);
        return;
      }
      toast.success(`"${category.name}" deleted.`);
      setDeleteOpen(false);
    });
  }

  return (
    <>
      <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 opacity-0 transition-opacity group-hover:opacity-100">
        <button
          type="button"
          onClick={() => setEditOpen(true)}
          aria-label={`Edit ${category.name}`}
          title="Edit category"
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white backdrop-blur-sm hover:bg-white/25"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => setDeleteOpen(true)}
          aria-label={`Delete ${category.name}`}
          title="Delete category"
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-white backdrop-blur-sm hover:bg-red/80"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {editOpen && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-ink/45 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !pending) setEditOpen(false);
          }}
        >
          <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-ink">Edit category</h2>
              <button
                type="button"
                onClick={() => setEditOpen(false)}
                disabled={pending}
                className="rounded-lg p-1 text-ink-faint hover:bg-ink/5 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <form
              action={(formData) => {
                startTransition(async () => {
                  const result = await updateCategory(category.id, formData);
                  if (result.error) {
                    toast.error(result.error);
                    return;
                  }
                  toast.success("Category updated.");
                  setEditOpen(false);
                });
              }}
              className="mt-4 flex flex-col gap-4"
            >
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-soft">Name</label>
                <input
                  name="name"
                  required
                  defaultValue={category.name}
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/25"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink-soft">
                  Subcategories (comma separated)
                </label>
                <input
                  name="subcategories"
                  defaultValue={category.subcategories.join(", ")}
                  className="w-full rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-brand/25"
                />
              </div>
              <div className="mt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  disabled={pending}
                  className="rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-ink-soft hover:bg-ink/3 disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={pending}
                  className="rounded-xl bg-brand px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-deep disabled:opacity-60"
                >
                  {pending ? "Saving…" : "Save changes"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      <ConfirmDialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleDelete}
        pending={pending}
        tone="danger"
        title="Delete category?"
        description={
          <>
            Deleting <span className="font-medium text-ink">{category.name}</span> can&apos;t be
            undone. Any products still using it must be moved or deleted first.
          </>
        }
        confirmLabel="Delete category"
      />
    </>
  );
}
