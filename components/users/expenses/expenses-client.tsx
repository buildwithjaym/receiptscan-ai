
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

import { getExpensesForMonth } from "@/app/users/expenses/actions";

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

type MonthCacheEntry = {
  expenses: Expense[];
  cachedAt: number;
};

const CACHE_TTL = 60_000;

const defaultFilters: ExpenseFilters = {
  search: "",
  category: "all",
  verification: "all",
  startDate: "",
  endDate: "",
  sort: "newest",
};

function getActiveDays(expenses: Expense[]) {
  return new Set(
    expenses
      .map((expense) => expense.receipt_date)
      .filter((date): date is string => Boolean(date))
  ).size;
}

function getCurrencyTotals(expenses: Expense[]) {
  const totals = new Map<string, number>();

  for (const expense of expenses) {
    const currency = expense.currency_code?.trim() || "PHP";

    totals.set(
      currency,
      (totals.get(currency) ?? 0) +
        Number(expense.total_amount || 0)
    );
  }

  return Array.from(totals.entries());
}

function formatMonthLabel(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);

  return new Date(year, month - 1, 1).toLocaleDateString(
    "en-PH",
    {
      month: "long",
      year: "numeric",
    }
  );
}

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

function shiftMonth(monthKey: string, offset: number) {
  const [year, month] = monthKey.split("-").map(Number);
  const date = new Date(year, month - 1 + offset, 1);

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1
  ).padStart(2, "0")}`;
}

export default function ExpensesClient({
  initialExpenses,
  categories,
  initialMonth,
}: Props) {
  const [expenses, setExpenses] = useState(initialExpenses);
  const [activeMonth, setActiveMonth] = useState(initialMonth);
  const [monthLoading, setMonthLoading] = useState(false);
  const [monthError, setMonthError] = useState<string | null>(null);

  const cacheRef = useRef<Map<string, MonthCacheEntry>>(
    new Map()
  );

  const inFlightRef = useRef(
    new Map<string, Promise<Expense[] | null>>()
  );

  const requestIdsRef = useRef(new Map<string, number>());

  const activeMonthRef = useRef(initialMonth);

  if (!cacheRef.current.has(initialMonth)) {
    cacheRef.current.set(initialMonth, {
      expenses: initialExpenses,
      cachedAt: Number.POSITIVE_INFINITY,
    });
  }

  const [filters, setFilters] =
    useState<ExpenseFilters>(defaultFilters);

  const [showFilters, setShowFilters] = useState(false);

  const [expenseDialogOpen, setExpenseDialogOpen] =
    useState(false);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [selectedExpense, setSelectedExpense] =
    useState<Expense | null>(null);

  
const fetchMonth = useCallback(
  async (
    month: string,
    silent = false,
    force = false
  ): Promise<Expense[] | null> => {
    const existingRequest = inFlightRef.current.get(month);

    if (existingRequest && !force) {
      return existingRequest;
    }

    const requestId =
      (requestIdsRef.current.get(month) ?? 0) + 1;

    requestIdsRef.current.set(month, requestId);

    // Defer execution so the promise is registered
    // before the async operation starts.
    const request: Promise<Expense[] | null> = Promise.resolve().then(
      async () => {
        try {
          const result = await getExpensesForMonth(month);

          // Ignore outdated requests.
          if (requestIdsRef.current.get(month) !== requestId) {
            return null;
          }

          if (!result.success) {
            throw new Error(
              result.message || "Unable to load expenses."
            );
          }

          const nextExpenses = result.expenses;

          cacheRef.current.set(month, {
            expenses: nextExpenses,
            cachedAt: Date.now(),
          });

          if (activeMonthRef.current === month) {
            setExpenses(nextExpenses);
            setMonthLoading(false);
            setMonthError(null);
          }

          return nextExpenses;
        } catch (error) {
          if (
            requestIdsRef.current.get(month) === requestId &&
            activeMonthRef.current === month
          ) {
            const message =
              error instanceof Error
                ? error.message
                : "Unable to load expenses.";

            setMonthLoading(false);
            setMonthError(message);

            if (!silent) {
              toast.error(message);
            }
          }

          return null;
        } finally {
          // Only remove the currently active request.
          if (
            requestIdsRef.current.get(month) === requestId
          ) {
            inFlightRef.current.delete(month);
          }
        }
      }
    );

    inFlightRef.current.set(month, request);

    return request;
  },
  []
);

 

  const prefetchAdjacentMonths = useCallback(
    (month: string) => {
      const adjacentMonths = [
        shiftMonth(month, -1),
        shiftMonth(month, 1),
      ];

      for (const adjacentMonth of adjacentMonths) {
        const cached = cacheRef.current.get(adjacentMonth);

        const isFresh =
          cached &&
          Date.now() - cached.cachedAt < CACHE_TTL;

        if (!isFresh) {
          void fetchMonth(adjacentMonth, true);
        }
      }
    },
    [fetchMonth]
  );

  const loadMonth = useCallback(
    async (month: string, force = false) => {
      activeMonthRef.current = month;

      setActiveMonth(month);
      setMonthError(null);

      const cached = force
        ? undefined
        : cacheRef.current.get(month);

      if (cached) {
        setExpenses(cached.expenses);
        setMonthLoading(false);

        const isFresh =
          Date.now() - cached.cachedAt < CACHE_TTL;

        if (!isFresh) {
          void fetchMonth(month, true, true);
        }

        prefetchAdjacentMonths(month);

        return;
      }

      setExpenses([]);
      setMonthLoading(true);

      await fetchMonth(month, false, force);

      prefetchAdjacentMonths(month);
    },
    [fetchMonth, prefetchAdjacentMonths]
  );

  useEffect(() => {
    prefetchAdjacentMonths(initialMonth);
  }, [initialMonth, prefetchAdjacentMonths]);

  const handleMonthChange = useCallback(
    (month: string) => {
      if (month === activeMonthRef.current) return;

      void loadMonth(month);
    },
    [loadMonth]
  );

  const refreshData = useCallback(() => {
    cacheRef.current.clear();

    void loadMonth(activeMonthRef.current, true);
  }, [loadMonth]);

  const filteredExpenses = useMemo(() => {
    const query = filters.search.trim().toLowerCase();

    return expenses
      .filter((expense) => {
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
              String(value).toLowerCase().includes(query)
            );

        const matchesCategory =
          filters.category === "all" ||
          expense.category_id === filters.category;

        const matchesVerification =
          filters.verification === "all" ||
          (expense.verification_status || "unverified") ===
            filters.verification;

        const matchesStart =
          !filters.startDate ||
          Boolean(
            expense.receipt_date &&
              expense.receipt_date >= filters.startDate
          );

        const matchesEnd =
          !filters.endDate ||
          Boolean(
            expense.receipt_date &&
              expense.receipt_date <= filters.endDate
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
        if (filters.sort === "highest") {
          return (
            Number(b.total_amount) -
            Number(a.total_amount)
          );
        }

        if (filters.sort === "lowest") {
          return (
            Number(a.total_amount) -
            Number(b.total_amount)
          );
        }

        const dateA = a.receipt_date || "";
        const dateB = b.receipt_date || "";

        return filters.sort === "oldest"
          ? dateA.localeCompare(dateB)
          : dateB.localeCompare(dateA);
      });
  }, [expenses, filters]);

  const monthlyTotals = useMemo(
    () => getCurrencyTotals(expenses),
    [expenses]
  );

  const activeDays = useMemo(
    () => getActiveDays(expenses),
    [expenses]
  );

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

  function resetFilters() {
    setFilters(defaultFilters);
  }

  return (
    <main
      aria-busy={monthLoading}
      className="min-w-0 space-y-6 pb-[calc(8rem+env(safe-area-inset-bottom))] sm:space-y-7"
    >
      <ExpensesHeader onAddExpense={handleAddExpense} />

      <section
        aria-label="Monthly expense summary"
        className="grid min-w-0 grid-cols-2 gap-3 xl:grid-cols-3"
      >
        <article className="min-w-0 rounded-2xl border border-neutral-200 bg-white p-4 transition hover:shadow-sm sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-neutral-500 sm:text-xs">
              Monthly transactions
            </p>

            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700">
              <ReceiptText size={16} />
            </span>
          </div>

          <p className="mt-4 text-2xl font-bold tracking-tight tabular-nums text-neutral-950 sm:text-3xl">
            {expenses.length.toLocaleString("en-PH")}
          </p>

          <p className="mt-1 text-[10px] leading-4 text-neutral-400 sm:text-xs">
            Receipts recorded this month
          </p>
        </article>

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
            Days with recorded purchases
          </p>
        </article>

        <article className="col-span-2 min-w-0 rounded-2xl border border-neutral-200 bg-white p-4 transition hover:shadow-sm sm:col-span-2 sm:p-5 xl:col-span-1">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-medium text-neutral-500 sm:text-xs">
              Monthly spending
            </p>

            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-700">
              <TrendingUp size={16} />
            </span>
          </div>

          <div className="mt-3 space-y-1">
            {monthlyTotals.length > 0 ? (
              monthlyTotals.map(([currency, amount]) => (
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
            Total recorded spending for{" "}
            {formatMonthLabel(activeMonth)}
          </p>
        </article>
      </section>

      {monthError && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-xs text-red-700">
            {monthError}
          </p>

          <button
            type="button"
            onClick={() => void loadMonth(activeMonth, true)}
            disabled={monthLoading}
            className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-xs font-semibold text-red-700 transition hover:bg-red-100 disabled:opacity-50"
          >
            <RefreshCw
              size={14}
              className={monthLoading ? "animate-spin" : ""}
            />
            Retry
          </button>
        </div>
      )}

      <ExpensesCalendar
        expenses={expenses}
        initialMonth={initialMonth}
        isLoading={monthLoading}
        onMonthChange={handleMonthChange}
        onSelectExpense={handleViewExpense}
      />

      <section className="min-w-0 space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-sm font-bold text-neutral-950 sm:text-base">
              Expense transactions
            </h2>

            <p className="mt-1 text-xs text-neutral-500">
              Search, filter, and review receipts for the selected month.
            </p>
          </div>

          <span className="text-[10px] text-neutral-400">
            {formatMonthLabel(activeMonth)}
          </span>
        </div>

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

        {showFilters && (
          <ExpenseFiltersPanel
            filters={filters}
            categories={categories}
            onChange={setFilters}
            onReset={resetFilters}
          />
        )}

        <ExpensesList
          expenses={filteredExpenses}
          onView={handleViewExpense}
          onDelete={handleDeleteExpense}
        />

        <p className="text-center text-[10px] text-neutral-400">
          Showing {filteredExpenses.length} of{" "}
          {expenses.length} receipts
        </p>
      </section>

      <ExpenseDialog
        open={expenseDialogOpen}
        onOpenChange={setExpenseDialogOpen}
        expense={selectedExpense}
        categories={categories}
        onSuccess={refreshData}
      />

      <ExpenseDetailsDialog
        open={detailsOpen}
        expense={selectedExpense}
        onClose={() => setDetailsOpen(false)}
        onEdit={handleEditExpense}
        onDelete={handleDeleteExpense}
      />

      <DeleteExpenseDialog
        open={deleteOpen}
        expense={selectedExpense}
        onClose={() => setDeleteOpen(false)}
        onSuccess={refreshData}
      />
    </main>
  );
}
