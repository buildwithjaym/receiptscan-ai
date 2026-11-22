
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  CalendarDays,
  ReceiptText,
  TrendingUp,
  RefreshCw,
} from "lucide-react";

import { toast } from "sonner";

import { getAllExpenses } from "@/app/users/expenses/actions";

import ExpenseDialog from "./expense-dialog";
import ExpenseDetailsDialog from "./expense-details-dialog";
import DeleteExpenseDialog from "./delete-expense-dialog";
import ExpensesCalendar from "./expenses-calendar";
import ExpensesHeader from "./expenses-header";
import ExpensesToolbar from "./expenses-toolbar";
import ExpenseFiltersPanel from "./expense-filters";
import ExpensesList from "./expenses-list";

import type { Expense, ExpenseFilters } from "./types";

type Category = {
  id: string;
  name: string;
  icon: string | null;
  is_system: boolean;
};

type Props = {
  initialExpenses: Expense[];
  categories: Category[];
  initialMonth: string;
};

const defaultFilters: ExpenseFilters = {
  search: "",
  category: "all",
  verification: "all",
  startDate: "",
  endDate: "",
  sort: "newest",
};

// Get the effective transaction date.
// Use receipt_date when available.
// Fall back to created_at for undated receipts.

function getExpenseDateKey(expense: Expense): string {
  if (expense.receipt_date) {
    return expense.receipt_date.slice(0, 10);
  }

  if (!expense.created_at) {
    return "";
  }

  const date = new Date(expense.created_at);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find(
    (part) => part.type === "year"
  )?.value;

  const month = parts.find(
    (part) => part.type === "month"
  )?.value;

  const day = parts.find(
    (part) => part.type === "day"
  )?.value;

  return year && month && day
    ? `${year}-${month}-${day}`
    : "";
}

// Count unique days with recorded transactions.

function getActiveDays(expenses: Expense[]) {
  return new Set(
    expenses
      .map(getExpenseDateKey)
      .filter(Boolean)
  ).size;
}

// Calculate spending separately for each currency.

function getCurrencyTotals(expenses: Expense[]) {
  const totals = new Map<string, number>();

  for (const expense of expenses) {
    const currency =
      expense.currency_code?.trim() || "PHP";

    totals.set(
      currency,
      (totals.get(currency) ?? 0) +
        Number(expense.total_amount || 0)
    );
  }

  return Array.from(totals.entries());
}

// Format the calendar month label.

function formatMonthLabel(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);

  return new Date(
    year,
    month - 1,
    1
  ).toLocaleDateString("en-PH", {
    month: "long",
    year: "numeric",
  });
}

// Format currency amounts.

function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

export default function ExpensesClient({
  initialExpenses,
  categories,
  initialMonth,
}: Props) {
  // ALL EXPENSE RECORDS

  const [expenses, setExpenses] = useState<Expense[]>(
    initialExpenses
  );

  // Calendar navigation is independent
  // of the complete expense collection.

  const [activeMonth, setActiveMonth] =
    useState(initialMonth);

  // Loading and error states.

  const [isLoading, setIsLoading] = useState(false);

  const [loadError, setLoadError] =
    useState<string | null>(null);

  // Prevent outdated requests from overwriting newer data.

  const requestIdRef = useRef(0);

  // FILTERS

  const [filters, setFilters] =
    useState<ExpenseFilters>(defaultFilters);

  const [showFilters, setShowFilters] =
    useState(false);

  // DIALOG STATES

  const [expenseDialogOpen, setExpenseDialogOpen] =
    useState(false);

  const [detailsOpen, setDetailsOpen] =
    useState(false);

  const [deleteOpen, setDeleteOpen] =
    useState(false);

  const [selectedExpense, setSelectedExpense] =
    useState<Expense | null>(null);

  // Update the displayed records when server props refresh.

  useEffect(() => {
    setExpenses(initialExpenses);
  }, [initialExpenses]);

  // LOAD ALL EXPENSES

  const loadAllExpenses = useCallback(
    async (showToast = true) => {
      const requestId = ++requestIdRef.current;

      setIsLoading(true);
      setLoadError(null);

      try {
        const result = await getAllExpenses();

        // Ignore outdated requests.

        if (requestId !== requestIdRef.current) {
          return;
        }

        if (!result.success) {
          throw new Error(
            result.message || "Unable to load expenses."
          );
        }

        // Replace the complete expense collection.

        setExpenses(result.expenses);

        setLoadError(null);

      } catch (error) {
        if (requestId !== requestIdRef.current) {
          return;
        }

        const message =
          error instanceof Error
            ? error.message
            : "Unable to load your expenses.";

        setLoadError(message);

        if (showToast) {
          toast.error(message);
        }

      } finally {
        if (requestId === requestIdRef.current) {
          setIsLoading(false);
        }
      }
    },
    []
  );

  // CALENDAR MONTH NAVIGATION

  const handleMonthChange = useCallback(
    (month: string) => {
      // Changing the calendar month must not
      // filter or replace the complete expense list.

      setActiveMonth(month);
    },
    []
  );

  // REFRESH AFTER CREATE, UPDATE, OR DELETE

  const refreshData = useCallback(() => {
    void loadAllExpenses();
  }, [loadAllExpenses]);

  // FILTER AND SORT ALL EXPENSES

  const filteredExpenses = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    return expenses
      .filter((expense) => {
        // Search

        const matchesSearch =
          !query ||
          [
            expense.merchant_name,
            expense.receipt_number,
            expense.category_name,
            expense.notes,
          ]
            .filter(Boolean)
            .some((value) =>
              String(value)
                .toLowerCase()
                .includes(query)
            );

        // Category

        const matchesCategory =
          filters.category === "all" ||
          expense.category_id === filters.category;

        // Verification status

        const matchesVerification =
          filters.verification === "all" ||
          (expense.verification_status || "unverified") ===
            filters.verification;

        // Effective transaction date

        const expenseDate = getExpenseDateKey(expense);

        // Start date

        const matchesStart =
          !filters.startDate ||
          Boolean(
            expenseDate &&
              expenseDate >= filters.startDate
          );

        // End date

        const matchesEnd =
          !filters.endDate ||
          Boolean(
            expenseDate &&
              expenseDate <= filters.endDate
          );

        return (
          matchesSearch &&
          matchesCategory &&
          matchesVerification &&
          matchesStart &&
          matchesEnd
        );
      })
      .sort((a, b) => {
        // Highest amount first

        if (filters.sort === "highest") {
          return (
            Number(b.total_amount) -
            Number(a.total_amount)
          );
        }

        // Lowest amount first

        if (filters.sort === "lowest") {
          return (
            Number(a.total_amount) -
            Number(b.total_amount)
          );
        }

        // Newest or oldest transaction first

        const dateA = getExpenseDateKey(a);
        const dateB = getExpenseDateKey(b);

        const comparison = dateA.localeCompare(dateB);

        if (comparison !== 0) {
          return filters.sort === "oldest"
            ? comparison
            : -comparison;
        }

        // Use creation timestamp as a secondary sort.

        const createdA = a.created_at || "";
        const createdB = b.created_at || "";

        return filters.sort === "oldest"
          ? createdA.localeCompare(createdB)
          : createdB.localeCompare(createdA);
      });
  }, [expenses, filters]);

  // ALL-TIME SPENDING TOTALS

  const allTimeTotals = useMemo(
    () => getCurrencyTotals(expenses),
    [expenses]
  );

  // ALL-TIME ACTIVE SPENDING DAYS

  const activeDays = useMemo(
    () => getActiveDays(expenses),
    [expenses]
  );

  // DIALOG HANDLERS

  function handleAddExpense() {
    setSelectedExpense(null);
    setExpenseDialogOpen(true);
  }

  function handleViewExpense(expense: Expense) {
    setSelectedExpense(expense);
    setDetailsOpen(true);
  }

  function handleEditExpense(expense: Expense) {
    setDetailsOpen(false);
    setSelectedExpense(expense);
    setExpenseDialogOpen(true);
  }

  function handleDeleteExpense(expense: Expense) {
    setDetailsOpen(false);
    setSelectedExpense(expense);
    setDeleteOpen(true);
  }

  // RESET FILTERS

  function resetFilters() {
    setFilters(defaultFilters);
  }

  return (
    <main
      aria-busy={isLoading}
      className="min-w-0 space-y-6 pb-[calc(8rem+env(safe-area-inset-bottom))] sm:space-y-7"
    >
      {/* PAGE HEADER */}

      <ExpensesHeader
        onAddExpense={handleAddExpense}
      />

      {/* ALL-TIME EXPENSE SUMMARY */}

      <section
        aria-label="All-time expense summary"
        className="grid min-w-0 grid-cols-2 gap-3 xl:grid-cols-3"
      >
        {/* TOTAL TRANSACTIONS */}

        <article className="min-w-0 rounded-2xl border border-neutral-200 bg-white p-4 transition hover:shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-neutral-500 sm:text-xs">
              All transactions
            </p>

            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700">
              <ReceiptText size={16} />
            </span>
          </div>

          <p className="mt-4 text-2xl font-bold tracking-tight tabular-nums text-neutral-950 sm:text-3xl">
            {expenses.length.toLocaleString("en-PH")}
          </p>

          <p className="mt-1 text-[10px] leading-4 text-neutral-400 sm:text-xs">
            All receipts recorded in your account
          </p>
        </article>

        {/* ACTIVE SPENDING DAYS */}

        <article className="min-w-0 rounded-2xl border border-neutral-200 bg-white p-4 transition hover:shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-neutral-500 sm:text-xs">
              Active spending days
            </p>

            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700">
              <CalendarDays size={16} />
            </span>
          </div>

          <p className="mt-4 text-2xl font-bold tracking-tight tabular-nums text-neutral-950 sm:text-3xl">
            {activeDays.toLocaleString("en-PH")}
          </p>

          <p className="mt-1 text-[10px] leading-4 text-neutral-400 sm:text-xs">
            Days with recorded purchases across all dates
          </p>
        </article>

        {/* TOTAL SPENDING */}

        <article className="col-span-2 min-w-0 rounded-2xl border border-neutral-200 bg-white p-4 transition hover:shadow-sm sm:col-span-2 sm:p-5 xl:col-span-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-neutral-500 sm:text-xs">
              Total spending
            </p>

            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700">
              <TrendingUp size={16} />
            </span>
          </div>

          <div className="mt-3 space-y-1">
            {allTimeTotals.length > 0 ? (
              allTimeTotals.map(([currency, amount]) => (
                <p
                  key={currency}
                  className="break-words text-xl font-bold tracking-tight tabular-nums text-neutral-950 sm:text-2xl"
                >
                  {formatMoney(amount, currency)}
                </p>
              ))
            ) : (
              <p className="text-2xl font-bold tracking-tight text-neutral-950">
                {formatMoney(0, "PHP")}
              </p>
            )}
          </div>

          <p className="mt-1 text-[10px] leading-4 text-neutral-400 sm:text-xs">
            Combined spending across all saved receipts
          </p>
        </article>
      </section>

      {/* LOADING ERROR */}

      {loadError && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-xs text-red-700">
            {loadError}
          </p>

          <button
            type="button"
            onClick={() => void loadAllExpenses()}
            disabled={isLoading}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={isLoading ? "animate-spin" : ""}
            />

            Retry
          </button>
        </div>
      )}

      {/* EXPENSE CALENDAR */}

      <ExpensesCalendar
        expenses={expenses}
        initialMonth={initialMonth}
        isLoading={isLoading}
        onMonthChange={handleMonthChange}
        onSelectExpense={handleViewExpense}
      />

      {/* COMPLETE EXPENSE TRANSACTION HISTORY */}

      <section className="min-w-0 space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-neutral-950 sm:text-base">
              All expense transactions
            </h2>

            <p className="mt-1 text-xs text-neutral-500">
              Search, filter, and review all your saved receipts and expenses.
            </p>
          </div>

          <span className="text-[10px] text-neutral-400">
            All dates
          </span>
        </div>

        {/* SEARCH TOOLBAR */}

        <ExpensesToolbar
          search={filters.search}
          onSearchChange={(value) =>
            setFilters((current) => ({
              ...current,
              search: value,
            }))
          }
          onToggleFilters={() =>
            setShowFilters((value) => !value)
          }
          showFilters={showFilters}
          onClear={() =>
            setFilters((current) => ({
              ...current,
              search: "",
            }))
          }
        />

        {/* FILTER PANEL */}

        {showFilters && (
          <ExpenseFiltersPanel
            filters={filters}
            categories={categories}
            onChange={setFilters}
            onReset={resetFilters}
          />
        )}

        {/* EXPENSE LIST */}

        <ExpensesList
          expenses={filteredExpenses}
          onView={handleViewExpense}
          onDelete={handleDeleteExpense}
        />

        {/* RECORD COUNT */}

        <p className="text-center text-[10px] text-neutral-400">
          Showing{" "}
          {filteredExpenses.length.toLocaleString("en-PH")} of{" "}
          {expenses.length.toLocaleString("en-PH")} receipts across all dates.
        </p>
      </section>

      {/* ADD / EDIT EXPENSE */}

      <ExpenseDialog
        open={expenseDialogOpen}
        onOpenChange={setExpenseDialogOpen}
        expense={selectedExpense}
        categories={categories}
        onSuccess={refreshData}
      />

      {/* EXPENSE DETAILS */}

      <ExpenseDetailsDialog
        open={detailsOpen}
        expense={selectedExpense}
        onClose={() => setDetailsOpen(false)}
        onEdit={handleEditExpense}
        onDelete={handleDeleteExpense}
      />

      {/* DELETE EXPENSE */}

      <DeleteExpenseDialog
        open={deleteOpen}
        expense={selectedExpense}
        onClose={() => setDeleteOpen(false)}
        onSuccess={refreshData}
      />
    </main>
  );
}
