
"use client";

import { useTransition } from "react";
import { deleteExpense } from "@/app/users/expenses/actions";
import { toast } from "sonner";
import {
  AlertTriangle,
  Trash2,
  X,
  LoaderCircle,
} from "lucide-react";

import type { Expense } from "./types";

type Props = {
  expense: Expense | null;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
};

export default function DeleteExpenseDialog({
  expense,
  open,
  onClose,
  onSuccess,
}: Props) {
  const [loading, startTransition] = useTransition();

  if (!open || !expense) return null;

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteExpense(expense!.id);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      onClose();
      onSuccess();
    });
  }

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-black/45 backdrop-blur-[3px] animate-in fade-in duration-200 sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onClose();
        }
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-expense-title"
        className="w-full max-w-[420px] rounded-t-[26px] border border-white/70 bg-white p-6 shadow-2xl animate-in slide-in-from-bottom-6 duration-300 sm:rounded-3xl"
      >
        <div className="flex items-start justify-between">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <AlertTriangle size={23} />
          </span>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close confirmation"
            className="flex size-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition hover:bg-neutral-100 disabled:opacity-50"
          >
            <X size={16} />
          </button>
        </div>

        <h2
          id="delete-expense-title"
          className="mt-5 text-lg font-bold tracking-tight text-neutral-950"
        >
          Delete this expense?
        </h2>

        <p className="mt-2 text-sm leading-6 text-neutral-500">
          You are about to permanently delete the record for{" "}
          <span className="font-semibold text-neutral-900">
            {expense.merchant_name || "this transaction"}
          </span>
          . This action cannot be undone.
        </p>

        <div className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
          <div className="flex justify-between gap-3 text-xs">
            <span className="text-neutral-500">Merchant</span>
            <span className="max-w-[60%] truncate font-semibold text-neutral-900">
              {expense.merchant_name || "Unknown"}
            </span>
          </div>

          <div className="mt-3 flex justify-between gap-3 text-xs">
            <span className="text-neutral-500">Amount</span>
            <span className="font-bold text-neutral-950">
              {expense.currency_code}{" "}
              {Number(expense.total_amount).toLocaleString("en-PH", {
                minimumFractionDigits: 2,
              })}
            </span>
          </div>
        </div>

        <div className="mt-6 flex gap-3 pb-[env(safe-area-inset-bottom)]">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="h-12 flex-1 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50"
          >
            Keep expense
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 text-xs font-bold text-white transition hover:bg-red-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Trash2 size={15} />
            )}

            {loading ? "Deleting..." : "Delete permanently"}
          </button>
        </div>
      </section>
    </div>
  );
}
