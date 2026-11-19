
"use client";

import { useTransition } from "react";
import { deleteExpense } from "@/app/users/expenses/actions";
import { toast } from "sonner";
import {
  AlertTriangle,
  LoaderCircle,
  Trash2,
  X,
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

  const expenseId = expense.id;
  const merchantName = expense.merchant_name || "Unknown";
  const currencyCode = expense.currency_code || "PHP";
  const totalAmount = Number(expense.total_amount);

  function handleDelete() {
    startTransition(async () => {
      try {
        const result = await deleteExpense(expenseId);

        if (!result.success) {
          toast.error(result.message);
          return;
        }

        toast.success(result.message);
        onClose();
        onSuccess();
      } catch {
        toast.error("Unable to delete this expense. Please try again.");
      }
    });
  }

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-black/45 p-0 backdrop-blur-[3px] animate-in fade-in duration-200 sm:items-center sm:p-5"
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
        className="w-full max-w-[420px] rounded-t-[26px] border border-white/70 bg-white p-4 shadow-2xl animate-in slide-in-from-bottom-6 duration-300 sm:rounded-3xl sm:p-6"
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
            className="flex size-11 items-center justify-center rounded-xl border border-neutral-200 text-neutral-500 transition hover:bg-neutral-100 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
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
            {merchantName}
          </span>
          . This action cannot be undone.
        </p>

        <div className="mt-5 rounded-xl border border-neutral-200 bg-neutral-50 p-4">
          <div className="flex justify-between gap-3 text-xs">
            <span className="text-neutral-500">Merchant</span>
            <span className="max-w-[65%] truncate text-right font-semibold text-neutral-900">
              {merchantName}
            </span>
          </div>

          <div className="mt-3 flex justify-between gap-3 text-xs">
            <span className="text-neutral-500">Amount</span>
            <span className="text-right font-bold text-neutral-950">
              {currencyCode}{" "}
              {totalAmount.toLocaleString("en-PH", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2 pb-[env(safe-area-inset-bottom)] sm:gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="min-h-12 rounded-xl border border-neutral-200 px-2 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
          >
            Keep expense
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={loading}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-red-600 px-2 text-xs font-bold text-white transition hover:bg-red-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2"
          >
            {loading ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Trash2 size={15} />
            )}
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      </section>
    </div>
  );
}
