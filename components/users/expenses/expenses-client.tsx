"use client";

import { useMemo, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  ReceiptText,
  CalendarDays,
  Search,
} from "lucide-react";

import { toast } from "sonner";

import ExpenseDialog from "./expense-dialog";
import ExpenseDetailsDialog from "./expense-details-dialog";
import DeleteExpenseDialog from "./delete-expense-dialog";

import type { Expense } from "./types";

type Category = {
  id: string;
  name: string;
  icon: string | null;
  is_system: boolean;
};

type Props = {
  initialExpenses: Expense[];
  categories: Category[];
};

export default function ExpensesClient({
  initialExpenses,
  categories,
}: Props) {
  const router = useRouter();

  const [expenses, setExpenses] = useState(initialExpenses);
  const [search, setSearch] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedExpense, setSelectedExpense] =
    useState<Expense | null>(null);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [selectedDate, setSelectedDate] = useState("");

  const refreshData = useCallback(() => {
    router.refresh();
  }, [router]);

  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      const matchesSearch =
        (expense.merchant_name ?? "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesDate =
        !selectedDate || expense.receipt_date === selectedDate;

      return matchesSearch && matchesDate;
    });
  }, [expenses, search, selectedDate]);

  const totalExpenses = useMemo(() => {
    return expenses
      .filter((expense) => expense.currency_code.trim() === "PHP")
      .reduce(
        (sum, expense) => sum + Number(expense.total_amount),
        0
      );
  }, [expenses]);

  const handleEdit = (expense: Expense) => {
    setDetailsOpen(false);
    setSelectedExpense(expense);
    setDialogOpen(true);
  };

  const handleDelete = (expense: Expense) => {
    setDetailsOpen(false);
    setSelectedExpense(expense);
    setDeleteOpen(true);
  };

  const handleCreate = () => {
    setSelectedExpense(null);
    setDialogOpen(true);
  };

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: "PHP",
    }).format(amount);

  return (
    <div className="space-y-7 pb-8 animate-in fade-in duration-500">

      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400">
            Financial management
          </p>

          <h1 className="mt-2 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            Expenses
          </h1>

          <p className="mt-1 text-sm text-neutral-500">
            Track, organize, and manage your purchases.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 text-xs font-bold text-white shadow-sm transition hover:bg-neutral-800 active:scale-[0.98]"
        >
          <Plus size={17} />
          Add expense
        </button>
      </header>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-neutral-200 bg-white p-5 transition hover:shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-neutral-500">
              Total expenses recorded
            </p>
            <ReceiptText size={19} className="text-neutral-400" />
          </div>

          <p className="mt-4 text-2xl font-bold tracking-tight text-neutral-950">
            {formatCurrency(totalExpenses)}
          </p>

          <p className="mt-2 text-[11px] text-neutral-400">
            PHP transactions
          </p>
        </article>

        <article className="rounded-2xl border border-neutral-200 bg-white p-5 transition hover:shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-neutral-500">
              Total transactions
            </p>
            <CalendarDays size={19} className="text-neutral-400" />
          </div>

          <p className="mt-4 text-2xl font-bold tracking-tight text-neutral-950">
            {expenses.length.toLocaleString("en-PH")}
          </p>

          <p className="mt-2 text-[11px] text-neutral-400">
            Saved expense records
          </p>
        </article>
      </section>

      <section className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-neutral-950">
              All expenses
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Your recorded transactions.
            </p>
          </div>

          <div className="relative w-full sm:max-w-[280px]">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search merchant..."
              className="h-10 w-full rounded-xl border border-neutral-200 bg-white pl-9 pr-3 text-xs outline-none transition focus:border-neutral-950"
            />
          </div>
        </div>

        <div className="mt-5 space-y-2">
          {filteredExpenses.length > 0 ? (
            filteredExpenses.map((expense) => (
              <button
                key={expense.id}
                type="button"
                onClick={() => {
                  setSelectedExpense(expense);
                  setDetailsOpen(true);
                }}
                className="flex w-full items-center justify-between gap-3 rounded-xl border border-transparent p-3 text-left transition hover:border-neutral-200 hover:bg-neutral-50"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
                    <ReceiptText size={18} />
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-neutral-900">
                      {expense.merchant_name || "Unknown merchant"}
                    </p>

                    <p className="mt-1 text-[10px] text-neutral-400">
                      {expense.receipt_date || "No date"} ·{" "}
                      {expense.category_name || "Uncategorized"}
                    </p>
                  </div>
                </div>

                <span className="shrink-0 text-xs font-bold text-neutral-950">
                  {expense.currency_code.trim()}{" "}
                  {Number(expense.total_amount).toLocaleString("en-PH", {
                    minimumFractionDigits: 2,
                  })}
                </span>
              </button>
            ))
          ) : (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <span className="flex size-14 items-center justify-center rounded-2xl bg-neutral-100">
                <ReceiptText size={23} className="text-neutral-400" />
              </span>

              <h3 className="mt-4 text-sm font-bold text-neutral-900">
                No expenses found
              </h3>

              <p className="mt-1 max-w-[260px] text-xs leading-5 text-neutral-500">
                {search
                  ? "Try another merchant name."
                  : "Start recording your purchases to see them here."}
              </p>

              {!search && (
                <button
                  type="button"
                  onClick={handleCreate}
                  className="mt-4 text-xs font-bold text-neutral-950 underline underline-offset-4"
                >
                  Add your first expense
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      <ExpenseDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        expense={selectedExpense}
        categories={categories}
        onSuccess={refreshData}
      />

      <ExpenseDetailsDialog
        open={detailsOpen}
        expense={selectedExpense}
        onClose={() => setDetailsOpen(false)}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      <DeleteExpenseDialog
        open={deleteOpen}
        expense={selectedExpense}
        onClose={() => setDeleteOpen(false)}
        onSuccess={refreshData}
      />

    </div>
  );
}
