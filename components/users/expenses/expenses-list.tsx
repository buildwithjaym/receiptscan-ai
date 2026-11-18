
"use client";

import {
  ReceiptText,
  ChevronRight,
  CalendarDays,
  Eye,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Clock3,
} from "lucide-react";

import type { Expense } from "./types";

type Props = {
  expenses: Expense[];
  onView: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
};

function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: currency.trim(),
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function formatDate(value: string | null) {
  if (!value) return "No receipt date";

  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ExpensesList({
  expenses,
  onView,
  onDelete,
}: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between border-b border-neutral-100 p-5">
        <div>
          <h2 className="text-sm font-bold text-neutral-950">
            All transactions
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            Your recorded purchases and receipts.
          </p>
        </div>

        <span className="rounded-full bg-neutral-100 px-3 py-1.5 text-[10px] font-bold text-neutral-600">
          {expenses.length} records
        </span>
      </div>

      {expenses.length === 0 ? (
        <div className="flex flex-col items-center px-5 py-14 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-neutral-100">
            <ReceiptText size={24} className="text-neutral-400" />
          </span>

          <h3 className="mt-4 text-sm font-bold text-neutral-900">
            No expenses found
          </h3>

          <p className="mt-2 max-w-xs text-xs leading-5 text-neutral-500">
            Your receipts will appear here once you scan, upload, or manually add a purchase.
          </p>
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left">
              <thead className="bg-neutral-50">
                <tr className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                  <th className="px-5 py-4">Merchant</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Category</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4 text-right">Amount</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-neutral-100">
                {expenses.map((expense) => (
                  <tr
                    key={expense.id}
                    className="group transition hover:bg-neutral-50/70"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-xl bg-neutral-100">
                          <ReceiptText size={16} />
                        </span>
                        <span className="min-w-0">
                          <span className="block max-w-[180px] truncate text-xs font-bold text-neutral-900">
                            {expense.merchant_name || "Unknown merchant"}
                          </span>
                          <span className="mt-1 block text-[10px] text-neutral-400">
                            {expense.source || "Receipt"}
                          </span>
                        </span>
                      </div>
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-xs text-neutral-500">
                      {formatDate(expense.receipt_date)}
                    </td>

                    <td className="px-5 py-4 text-xs text-neutral-600">
                      {expense.category_name || "Uncategorized"}
                    </td>

                    <td className="px-5 py-4">
                      <Status status={expense.verification_status} />
                    </td>

                    <td className="whitespace-nowrap px-5 py-4 text-right text-xs font-bold text-neutral-950">
                      {formatMoney(
                        Number(expense.total_amount),
                        expense.currency_code
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onView(expense)}
                          aria-label="View expense"
                          className="rounded-lg p-2 text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-950"
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete(expense)}
                          aria-label="Delete expense"
                          className="rounded-lg p-2 text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-0 divide-y divide-neutral-100 md:hidden">
            {expenses.map((expense) => (
              <article
                key={expense.id}
                className="flex items-center gap-3 p-4 transition active:bg-neutral-50"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-neutral-100">
                  <ReceiptText size={19} />
                </span>

                <button
                  type="button"
                  onClick={() => onView(expense)}
                  className="min-w-0 flex-1 text-left"
                >
                  <span className="block truncate text-xs font-bold text-neutral-950">
                    {expense.merchant_name || "Unknown merchant"}
                  </span>

                  <span className="mt-1 flex items-center gap-1 text-[10px] text-neutral-400">
                    <CalendarDays size={11} />
                    {formatDate(expense.receipt_date)}
                    <span>·</span>
                    {expense.category_name || "Uncategorized"}
                  </span>

                  <span className="mt-2 block">
                    <Status status={expense.verification_status} />
                  </span>
                </button>

                <div className="flex shrink-0 flex-col items-end gap-2">
                  <span className="text-xs font-bold text-neutral-950">
                    {formatMoney(
                      Number(expense.total_amount),
                      expense.currency_code
                    )}
                  </span>

                  <button
                    type="button"
                    onClick={() => onDelete(expense)}
                    aria-label="Delete expense"
                    className="rounded-lg p-1.5 text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <ChevronRight
                  size={14}
                  className="hidden text-neutral-300"
                />
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function Status({ status }: { status?: string }) {
  const config = {
    verified: {
      label: "Verified",
      icon: CheckCircle2,
      className: "bg-emerald-50 text-emerald-700",
    },
    needs_review: {
      label: "Needs review",
      icon: AlertCircle,
      className: "bg-amber-50 text-amber-700",
    },
    unverified: {
      label: "Unverified",
      icon: Clock3,
      className: "bg-neutral-100 text-neutral-600",
    },
  };

  const selected =
    config[status as keyof typeof config] ?? config.unverified;

  const Icon = selected.icon;

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[9px] font-semibold ${selected.className}`}>
      <Icon size={11} />
      {selected.label}
    </span>
  );
}
