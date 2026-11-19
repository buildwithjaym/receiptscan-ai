"use client";

import Link from "next/link";
import { Plus, ReceiptText, ScanLine } from "lucide-react";

type Props = {
  onAddExpense: () => void;
};

export default function ExpensesHeader({ onAddExpense }: Props) {
  return (
    <section className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <div className="mb-2 flex items-center gap-2">
          <ReceiptText size={15} className="shrink-0 text-neutral-500" />
          <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400">
            Financial management
          </span>
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
          Expenses
        </h1>

        <p className="mt-2 max-w-lg text-sm leading-6 text-neutral-500">
          Keep track of your purchases, review daily transactions, and understand
          where your money goes.
        </p>
      </div>

      <div className="grid w-full grid-cols-1 gap-2 sm:w-auto sm:grid-cols-2">
        <button
          type="button"
          onClick={onAddExpense}
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 active:scale-[0.99] sm:w-auto"
        >
          <Plus size={17} className="shrink-0" />
          Add expense
        </button>

        <Link
          href="/users/scan"
          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-5 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 active:scale-[0.99] sm:w-auto"
        >
          <ScanLine size={17} className="shrink-0" />
          Scan receipt
        </Link>
      </div>
    </section>
  );
}
