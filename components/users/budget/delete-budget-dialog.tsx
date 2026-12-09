"use client";

import { useEffect, useTransition } from "react";
import { LoaderCircle, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { deleteBudget } from "@/app/users/budget/actions";
import type { Budget } from "./types";

type Props = {
  open: boolean;
  budget: Budget | null;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
};

export default function DeleteBudgetDialog({
  open,
  budget,
  onOpenChange,
  onSuccess,
}: Props) {
  const [loading, startTransition] = useTransition();

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !loading) {
        onOpenChange(false);
      }
    }

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, loading, onOpenChange]);

  if (!open || !budget) return null;

  function handleDelete() {
    if (!budget) return;

    startTransition(async () => {
      const result = await deleteBudget(budget.id);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      onOpenChange(false);
      onSuccess();
    });
  }

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-black/45 p-0 backdrop-blur-[3px] animate-in fade-in duration-200 sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onOpenChange(false);
        }
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-budget-title"
        className="w-full max-w-[440px] rounded-t-[26px] border border-white/70 bg-white p-5 shadow-2xl animate-in slide-in-from-bottom-6 duration-300 sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-start justify-between gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <Trash2 size={20} />
          </span>

          <button
            type="button"
            disabled={loading}
            onClick={() => onOpenChange(false)}
            aria-label="Close dialog"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition hover:bg-neutral-100 disabled:opacity-50"
          >
            <X size={16} />
          </button>
        </div>

        <h2
          id="delete-budget-title"
          className="mt-4 text-base font-bold text-neutral-950"
        >
          Delete this budget?
        </h2>

        <p className="mt-2 text-xs leading-6 text-neutral-500">
          <span className="font-semibold text-neutral-800">
            {budget.name}
          </span>{" "}
          will be permanently removed. Your receipts and expenses
          will not be deleted.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => onOpenChange(false)}
            className="min-h-11 rounded-xl border border-neutral-200 px-4 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={loading}
            onClick={handleDelete}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-xs font-bold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Trash2 size={15} />
            )}
            {loading ? "Deleting..." : "Delete budget"}
          </button>
        </div>
      </section>
    </div>
  );
}
