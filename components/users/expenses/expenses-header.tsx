
"use client";

import { Plus, ReceiptText } from "lucide-react";

type Props = {
  onAddExpense: () => void;
};

export default function ExpensesHeader({ onAddExpense }: Props) {
  return (
    <section className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="mb-2 flex items-center gap-2">
          <ReceiptText size={15} className="text-emerald-700" />
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400">
            Expense management
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
          Your expenses
        </h1>

        <p className="mt-2 max-w-lg text-sm leading-6 text-neutral-500">
          Manage your purchases, review receipts, and keep your spending organized.
        </p>
      </div>

      <button
        type="button"
        onClick={onAddExpense}
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800 active:scale-[0.98]"
      >
        <Plus size={17} />
        Add expense
      </button>
    </section>
  );
}
