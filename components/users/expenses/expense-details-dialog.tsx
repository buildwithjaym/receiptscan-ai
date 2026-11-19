"use client";

import { useEffect, type ElementType } from "react";
import {
  CalendarDays,
  CreditCard,
  MapPin,
  Pencil,
  ReceiptText,
  ShieldCheck,
  Tag,
  Trash2,
  X,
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
      maximumFractionDigits: 2,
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
  icon: ElementType;
}) {
  return (
    <div className="flex min-w-0 items-center gap-3 py-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-600">
        <Icon size={16} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-medium text-neutral-400">{label}</p>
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
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open || !expense) return null;

  const currency = expense.currency_code || "PHP";
  const status =
    expense.verification_status === "verified"
      ? "Verified"
      : expense.verification_status === "needs_review"
        ? "Needs review"
        : "Unverified";

  const breakdown = [
    ["Subtotal", Number(expense.subtotal ?? 0)],
    ["Tax", Number(expense.tax_amount ?? 0)],
    ["Discount", -Number(expense.discount_amount ?? 0)],
  ] as const;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end justify-center bg-black/45 p-0 backdrop-blur-[3px] animate-in fade-in duration-200 sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-details-title"
        className="flex max-h-[92dvh] w-full max-w-[540px] flex-col overflow-hidden rounded-t-[26px] bg-white shadow-2xl animate-in slide-in-from-bottom-6 duration-300 sm:rounded-3xl"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-neutral-100 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <ReceiptText size={18} />
            </span>
            <div className="min-w-0">
              <h2
                id="expense-details-title"
                className="text-sm font-bold text-neutral-950"
              >
                Receipt details
              </h2>
              <p className="mt-0.5 text-[10px] text-neutral-400">
                Complete transaction information
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt details"
            className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-neutral-200 text-neutral-500 transition hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
          >
            <X size={17} />
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 sm:p-6">
          <div className="rounded-2xl bg-neutral-950 p-4 text-white sm:p-5">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">
              Total purchase
            </p>
            <h3 className="mt-2 break-words text-2xl font-bold tracking-tight sm:text-3xl">
              {money(Number(expense.total_amount || 0), currency)}
            </h3>
            <p className="mt-2 break-words text-sm font-semibold text-white/80">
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
            {expense.receipt_number && (
              <DetailRow
                label="Receipt number"
                value={expense.receipt_number}
                icon={ReceiptText}
              />
            )}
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
              icon={ShieldCheck}
            />
          </div>

          <div className="rounded-2xl border border-neutral-200 p-4">
            <h3 className="mb-3 text-xs font-bold text-neutral-950">
              Amount breakdown
            </h3>

            {breakdown.map(([label, amount]) => (
              <div
                key={label}
                className="flex items-center justify-between gap-3 py-2 text-xs"
              >
                <span className="text-neutral-500">{label}</span>
                <span className="font-semibold text-neutral-800">
                  {money(amount, currency)}
                </span>
              </div>
            ))}

            <div className="mt-2 flex items-center justify-between gap-3 border-t border-neutral-100 pt-3 text-sm font-bold">
              <span>Total</span>
              <span className="text-right">
                {money(Number(expense.total_amount || 0), currency)}
              </span>
            </div>
          </div>

          {expense.notes && (
            <div className="rounded-2xl bg-neutral-50 p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                Notes
              </p>
              <p className="mt-2 whitespace-pre-wrap break-words text-xs leading-6 text-neutral-700">
                {expense.notes}
              </p>
            </div>
          )}
        </div>

        <div className="grid shrink-0 grid-cols-2 gap-2 border-t border-neutral-100 bg-white p-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:gap-3 sm:p-5">
          <button
            type="button"
            onClick={() => onDelete(expense)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-red-200 px-3 text-xs font-semibold text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <Trash2 size={15} />
            Delete
          </button>

          <button
            type="button"
            onClick={() => onEdit(expense)}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-3 text-xs font-bold text-white transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 active:scale-[0.99]"
          >
            <Pencil size={15} />
            Edit expense
          </button>
        </div>
      </section>
    </div>
  );
}
