
"use client";

import {
  X,
  Pencil,
  Trash2,
  ReceiptText,
  CalendarDays,
  CreditCard,
  MapPin,
  Tag,
  ShieldCheck,
  Clock3,
} from "lucide-react";

import type { Expense } from "./types";

type Props = {
  expense: Expense | null;
  open: boolean;
  onClose: () => void;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
};

function money(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: currency.trim(),
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function dateLabel(value: string | null) {
  if (!value) return "Not specified";

  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day).toLocaleDateString("en-PH", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function DetailRow({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
}) {
  return (
    <div className="flex items-center gap-3 py-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-600">
        <Icon size={16} />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-medium text-neutral-400">
          {label}
        </p>
        <p className="mt-1 break-words text-xs font-semibold text-neutral-900">
          {value}
        </p>
      </div>
    </div>
  );
}

export default function ExpenseDetailsDialog({
  expense,
  open,
  onClose,
  onEdit,
  onDelete,
}: Props) {
  if (!open || !expense) return null;

  const currency = expense.currency_code;

  const status =
    expense.verification_status === "verified"
      ? "Verified"
      : expense.verification_status === "needs_review"
        ? "Needs review"
        : "Unverified";

  return (
    <div
      className="fixed inset-0 z-[105] flex items-end justify-center bg-black/45 backdrop-blur-[3px] animate-in fade-in duration-200 sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-details-title"
        className="flex max-h-[90dvh] w-full max-w-[500px] flex-col overflow-hidden rounded-t-[26px] bg-white shadow-2xl animate-in slide-in-from-bottom-6 duration-300 sm:rounded-3xl"
      >
        <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <ReceiptText size={18} />
            </span>
            <div>
              <h2
                id="expense-details-title"
                className="text-sm font-bold text-neutral-950"
              >
                Expense details
              </h2>
              <p className="mt-0.5 text-[10px] text-neutral-400">
                Transaction information
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="flex size-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition hover:bg-neutral-100"
          >
            <X size={17} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5">
          <div className="rounded-2xl bg-neutral-950 p-5 text-white">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">
              Total purchase
            </p>

            <h3 className="mt-3 break-words text-3xl font-bold tracking-tight">
              {money(Number(expense.total_amount), currency)}
            </h3>

            <p className="mt-2 text-sm font-semibold text-white/80">
              {expense.merchant_name || "Unknown merchant"}
            </p>

            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] text-white/80">
              <ShieldCheck size={13} />
              {status}
            </div>
          </div>

          <div className="divide-y divide-neutral-100">
            <DetailRow
              label="Purchase date"
              value={dateLabel(expense.receipt_date)}
              icon={CalendarDays}
            />

            <DetailRow
              label="Category"
              value={expense.category_name || "Uncategorized"}
              icon={Tag}
            />

            <DetailRow
              label="Payment method"
              value={expense.payment_method || "Not specified"}
              icon={CreditCard}
            />

            <DetailRow
              label="Merchant address"
              value={expense.merchant_address || "Not specified"}
              icon={MapPin}
            />

            <DetailRow
              label="Record source"
              value={expense.source || "Not specified"}
              icon={ReceiptText}
            />

            <DetailRow
              label="Extraction status"
              value={expense.extraction_status || "Not specified"}
              icon={Clock3}
            />
          </div>

          <div className="rounded-2xl border border-neutral-200 p-4">
            <h3 className="mb-4 text-xs font-bold text-neutral-950">
              Amount breakdown
            </h3>

            {[
              ["Subtotal", expense.subtotal ?? 0],
              ["Tax", expense.tax_amount ?? 0],
              ["Discount", -(expense.discount_amount ?? 0)],
            ].map(([label, amount]) => (
              <div
                key={String(label)}
                className="flex justify-between gap-3 py-2 text-xs"
              >
                <span className="text-neutral-500">{label}</span>
                <span className="font-semibold text-neutral-800">
                  {money(Number(amount), currency)}
                </span>
              </div>
            ))}

            <div className="mt-2 flex justify-between gap-3 border-t border-neutral-100 pt-3 text-sm font-bold">
              <span>Total</span>
              <span>
                {money(Number(expense.total_amount), currency)}
              </span>
            </div>
          </div>

          {expense.notes && (
            <div className="rounded-2xl bg-neutral-50 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                Notes
              </p>
              <p className="mt-2 whitespace-pre-wrap text-xs leading-6 text-neutral-700">
                {expense.notes}
              </p>
            </div>
          )}
        </div>

        <div className="flex shrink-0 gap-3 border-t border-neutral-100 bg-white p-4 pb-[max(16px,env(safe-area-inset-bottom))] sm:p-5">
          <button
            type="button"
            onClick={() => onDelete(expense)}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-red-200 px-4 text-xs font-semibold text-red-600 transition hover:bg-red-50"
          >
            <Trash2 size={15} />
            Delete
          </button>

          <button
            type="button"
            onClick={() => onEdit(expense)}
            className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-neutral-950 text-xs font-bold text-white transition hover:bg-neutral-800 active:scale-[0.98]"
          >
            <Pencil size={15} />
            Edit expense
          </button>
        </div>
      </section>
    </div>
  );
}
