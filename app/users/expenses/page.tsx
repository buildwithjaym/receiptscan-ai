
import { connection } from "next/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  CalendarDays,
  ReceiptText,
  Wallet,
  ArrowUpRight,
  Plus,
  ChevronRight,
  X,
  ShoppingBag,
  TrendingUp,
} from "lucide-react";

import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Expenses",
  description: "Manage, review, and organize your expenses.",
  robots: {
    index: false,
    follow: false,
  },
};

type Receipt = {
  id: string;
  merchant_name: string | null;
  receipt_date: string | null;
  total_amount: number;
  currency_code: string;
  category_id: string | null;
  payment_method: string | null;
  notes: string | null;
  verification_status: string;
  source: string;
};

type Category = {
  id: string;
  name: string;
  icon: string | null;
};

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatCurrency(amount: number, currency: string) {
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

function formatDate(date: string) {
  return new Intl.DateTimeFormat("en-PH", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(new Date(`${date}T00:00:00`));
}

function getCalendarDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const totalCells = Math.ceil(
    (startOffset + daysInMonth) / 7
  ) * 7;

  return Array.from({ length: totalCells }, (_, index) => {
    const day = index - startOffset + 1;

    if (day < 1 || day > daysInMonth) {
      return null;
    }

    return new Date(year, month, day);
  });
}

export default async function ExpensesPage() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/auth/login");
  }

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const monthStart = getDateKey(new Date(year, month, 1));
  const monthEnd = getDateKey(new Date(year, month + 1, 0));

  const [
    receiptsResult,
    recentResult,
    categoriesResult,
  ] = await Promise.all([
    supabase
      .from("receipts")
      .select(
        "id, merchant_name, receipt_date, total_amount, currency_code, category_id, payment_method, notes, verification_status, source"
      )
      .eq("user_id", user.id)
      .gte("receipt_date", monthStart)
      .lte("receipt_date", monthEnd)
      .order("receipt_date", { ascending: false }),

    supabase
      .from("receipts")
      .select(
        "id, merchant_name, receipt_date, total_amount, currency_code, category_id, payment_method, notes, verification_status, source"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(8),

    supabase
      .from("categories")
      .select("id, name, icon")
      .or(`is_system.eq.true,user_id.eq.${user.id}`)
      .order("name"),
  ]);

  if (receiptsResult.error) {
    console.error(
      "Expenses query error:",
      receiptsResult.error.message
    );
  }

  if (recentResult.error) {
    console.error(
      "Recent expenses query error:",
      recentResult.error.message
    );
  }

  if (categoriesResult.error) {
    console.error(
      "Categories query error:",
      categoriesResult.error.message
    );
  }

  const receipts = (receiptsResult.data ?? []) as Receipt[];
  const recentReceipts = (recentResult.data ?? []) as Receipt[];
  const categories = (categoriesResult.data ?? []) as Category[];

  const categoryMap = new Map(
    categories.map((category) => [
      category.id,
      category,
    ])
  );

  const monthlyTotals = receipts.reduce<Record<string, number>>(
    (totals, receipt) => {
      const currency = receipt.currency_code || "PHP";

      totals[currency] =
        (totals[currency] || 0) +
        Number(receipt.total_amount || 0);

      return totals;
    },
    {}
  );

  const totalTransactions = receipts.length;

  const calendarDays = getCalendarDays(year, month);

  const expensesByDate = new Map<string, Receipt[]>();

  receipts.forEach((receipt) => {
    if (!receipt.receipt_date) return;

    const existing =
      expensesByDate.get(receipt.receipt_date) ?? [];

    existing.push(receipt);

    expensesByDate.set(receipt.receipt_date, existing);
  });

  const activeDays = expensesByDate.size;

  const totalMonthlyTransactions = receipts.length;

  const todayKey = getDateKey(now);

  return (
    <main className="min-w-0 space-y-7 pb-8">

      {/* Page heading */}

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400">
            <Wallet size={13} />
            Financial management
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            Expenses
          </h1>

          <p className="mt-2 max-w-lg text-sm leading-6 text-neutral-500">
            Keep track of your purchases, review daily
            transactions, and understand where your money goes.
          </p>
        </div>

      <Link
  href="/users/scan"
  className="mt-5 inline-flex min-h-12 w-full max-w-[240px] items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 py-3 text-xs font-bold !text-white shadow-md transition-all duration-200 hover:bg-neutral-800 hover:shadow-lg active:scale-[0.98]"
>
  <Plus size={16} className="shrink-0 !text-white" />
  <span className="!text-white">
    Add Expense
  </span>
</Link>
      </section>

      {/* Summary */}

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">

        <article className="rounded-2xl border border-neutral-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">
              Monthly transactions
            </span>

            <span className="flex size-9 items-center justify-center rounded-xl bg-neutral-100">
              <ReceiptText size={17} />
            </span>
          </div>

          <p className="mt-5 text-3xl font-bold tracking-tight">
            {totalTransactions.toLocaleString("en-PH")}
          </p>

          <p className="mt-1 text-[11px] text-neutral-400">
            Receipts recorded this month
          </p>
        </article>

        <article className="rounded-2xl border border-neutral-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">
              Active spending days
            </span>

            <span className="flex size-9 items-center justify-center rounded-xl bg-neutral-100">
              <CalendarDays size={17} />
            </span>
          </div>

          <p className="mt-5 text-3xl font-bold tracking-tight">
            {activeDays}
          </p>

          <p className="mt-1 text-[11px] text-neutral-400">
            Days with recorded purchases
          </p>
        </article>

        <article className="rounded-2xl border border-neutral-200 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-md sm:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">
              Monthly spending
            </span>

            <span className="flex size-9 items-center justify-center rounded-xl bg-neutral-100">
              <TrendingUp size={17} />
            </span>
          </div>

          <div className="mt-4 space-y-1">
            {Object.entries(monthlyTotals).length > 0 ? (
              Object.entries(monthlyTotals).map(
                ([currency, amount]) => (
                  <p
                    key={currency}
                    className="break-words text-2xl font-bold tracking-tight"
                  >
                    {formatCurrency(amount, currency)}
                  </p>
                )
              )
            ) : (
              <p className="text-3xl font-bold">₱0.00</p>
            )}
          </div>

          <p className="mt-2 text-[11px] text-neutral-400">
            Total recorded spending this month
          </p>
        </article>
      </section>

      {/* Calendar */}

      <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">

        <div className="flex flex-col gap-3 border-b border-neutral-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <div className="flex items-center gap-2">
              <CalendarDays size={18} />
              <h2 className="text-sm font-bold">
                Expense calendar
              </h2>
            </div>

            <p className="mt-1 text-xs text-neutral-500">
              Select a date to review its transactions.
            </p>
          </div>

          <span className="w-fit rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-[11px] font-semibold text-neutral-600">
            {new Intl.DateTimeFormat("en-PH", {
              month: "long",
              year: "numeric",
            }).format(now)}
          </span>
        </div>

        <div className="p-3 sm:p-6">

          <div className="grid grid-cols-7 gap-1 sm:gap-2">

            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(
              (day) => (
                <div
                  key={day}
                  className="py-3 text-center text-[10px] font-bold uppercase tracking-wider text-neutral-400"
                >
                  <span className="sm:hidden">
                    {day.charAt(0)}
                  </span>
                  <span className="hidden sm:inline">
                    {day}
                  </span>
                </div>
              )
            )}

            {calendarDays.map((date, index) => {
              if (!date) {
                return (
                  <div
                    key={`empty-${index}`}
                    className="min-h-[65px] rounded-xl sm:min-h-[90px]"
                  />
                );
              }

              const dateKey = getDateKey(date);
              const dayExpenses =
                expensesByDate.get(dateKey) ?? [];

              const count = dayExpenses.length;

              const dailyTotals = dayExpenses.reduce<
                Record<string, number>
              >((totals, expense) => {
                const currency = expense.currency_code || "PHP";

                totals[currency] =
                  (totals[currency] || 0) +
                  Number(expense.total_amount || 0);

                return totals;
              }, {});

              const isToday = dateKey === todayKey;

              return (
                <Link
                  key={dateKey}
                  href={`#day-${dateKey}`}
                  aria-label={`${formatDate(dateKey)}, ${count} transactions`}
                  className={`group flex min-h-[65px] flex-col items-center justify-start rounded-xl border p-1.5 text-center transition-all duration-200 hover:border-neutral-950 hover:bg-neutral-50 sm:min-h-[90px] sm:items-start sm:p-3 ${
                    count
                      ? "border-neutral-200 bg-neutral-50"
                      : "border-transparent bg-white hover:border-neutral-200"
                  } ${isToday ? "ring-1 ring-neutral-950 ring-inset" : ""}`}
                >
                  <span
                    className={`flex size-7 items-center justify-center rounded-full text-[11px] font-semibold sm:size-8 sm:text-xs ${
                      isToday
                        ? "bg-neutral-950 text-white"
                        : "text-neutral-700 group-hover:bg-neutral-200"
                    }`}
                  >
                    {date.getDate()}
                  </span>

                  {count > 0 && (
                    <div className="mt-1.5 w-full">
                      <span className="hidden truncate text-left text-[10px] font-semibold text-neutral-700 sm:block">
                        {Object.entries(dailyTotals)
                          .map(([currency, amount]) =>
                            formatCurrency(amount, currency)
                          )
                          .join(" · ")}
                      </span>

                      <span className="mx-auto flex w-fit items-center gap-1 text-[9px] font-semibold text-neutral-500 sm:mx-0 sm:mt-1">
                        <span className="size-1.5 rounded-full bg-neutral-950" />
                        {count}
                      </span>
                    </div>
                  )}
                </Link>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-neutral-100 pt-4 text-[10px] text-neutral-500">
            <span className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-neutral-950" />
              Has transactions
            </span>

            <span className="flex items-center gap-2">
              <span className="size-2 rounded-full border border-neutral-400" />
              No transactions
            </span>
          </div>
        </div>
      </section>

      {/* Recent expenses */}

      <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">

        <div className="flex items-center justify-between gap-3 border-b border-neutral-100 p-5 sm:px-6">
          <div>
            <h2 className="text-sm font-bold">
              Recent expenses
            </h2>

            <p className="mt-1 text-xs text-neutral-500">
              Your latest recorded transactions.
            </p>
          </div>

          <span className="rounded-full bg-neutral-100 px-3 py-1.5 text-[10px] font-semibold text-neutral-600">
            {recentReceipts.length} records
          </span>
        </div>

        {recentReceipts.length === 0 ? (
          <div className="flex flex-col items-center px-5 py-14 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-neutral-100">
              <ReceiptText size={23} />
            </span>

            <h3 className="mt-4 text-sm font-bold">
              No expenses yet
            </h3>

            <p className="mt-2 max-w-xs text-xs leading-5 text-neutral-500">
              Your recorded expenses will appear here once
              you add or scan your first receipt.
            </p>

            
<Link
  href="/users/scan"
  className="mt-5 inline-flex min-h-12 w-full max-w-[240px] items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 py-3 text-xs font-bold !text-white shadow-md transition-all duration-200 hover:bg-neutral-800 hover:shadow-lg active:scale-[0.98]"
>
  <Plus size={16} className="shrink-0 !text-white" />
  <span className="!text-white">
    Add your first receipt
  </span>
</Link>

          </div>
        ) : (
          <div className="divide-y divide-neutral-100">
            {recentReceipts.map((receipt) => {
              const category = receipt.category_id
                ? categoryMap.get(receipt.category_id)
                : null;

              return (
                <article
                  key={receipt.id}
                  className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-neutral-50 sm:px-6"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-neutral-200 bg-white">
                    <ShoppingBag size={17} />
                  </span>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-bold text-neutral-900">
                      {receipt.merchant_name || "Unknown merchant"}
                    </p>

                    <p className="mt-1 truncate text-[10px] text-neutral-500">
                      {category?.name || "Uncategorized"}
                      {receipt.receipt_date
                        ? ` · ${formatDate(receipt.receipt_date)}`
                        : ""}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-xs font-bold text-neutral-950">
                      {formatCurrency(
                        Number(receipt.total_amount || 0),
                        receipt.currency_code || "PHP"
                      )}
                    </p>

                    <p className="mt-1 text-[9px] capitalize text-neutral-400">
                      {receipt.verification_status.replace("_", " ")}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        )}

      </section>

      {/* Date transaction modals */}

      {Array.from(expensesByDate.entries()).map(
        ([dateKey, dayExpenses]) => (
          <section
            key={dateKey}
            id={`day-${dateKey}`}
            className="pointer-events-none fixed inset-0 z-[100] hidden items-end justify-center bg-black/40 p-0 backdrop-blur-sm target:pointer-events-auto target:flex sm:items-center sm:p-5"
          >
            <Link
              href="#"
              aria-label="Close expense details"
              className="absolute inset-0 cursor-default"
            />

            <div className="relative z-10 max-h-[85svh] w-full max-w-lg animate-in slide-in-from-bottom-4 overflow-hidden rounded-t-[28px] border border-neutral-200 bg-white shadow-2xl duration-300 sm:rounded-3xl">

              <div className="flex justify-center pt-3 sm:hidden">
                <span className="h-1 w-10 rounded-full bg-neutral-300" />
              </div>

              <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4 sm:px-6">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                    Daily transactions
                  </p>

                  <h3 className="mt-1 text-base font-bold">
                    {formatDate(dateKey)}
                  </h3>

                  <p className="mt-1 text-[11px] text-neutral-500">
                    {dayExpenses.length} transaction(s)
                  </p>
                </div>

                <Link
                  href="#"
                  aria-label="Close"
                  className="flex size-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition hover:bg-neutral-200"
                >
                  <X size={17} />
                </Link>
              </div>

              <div className="max-h-[60svh] space-y-3 overflow-y-auto p-5 sm:p-6">
                {dayExpenses.map((receipt) => {
                  const category = receipt.category_id
                    ? categoryMap.get(receipt.category_id)
                    : null;

                  return (
                    <div
                      key={receipt.id}
                      className="flex items-center gap-3 rounded-xl border border-neutral-200 p-4"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100">
                        <ShoppingBag size={17} />
                      </span>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold">
                          {receipt.merchant_name || "Unknown merchant"}
                        </p>

                        <p className="mt-1 text-[10px] text-neutral-500">
                          {category?.name || "Uncategorized"}
                        </p>
                      </div>

                      <p className="shrink-0 text-xs font-bold">
                        {formatCurrency(
                          Number(receipt.total_amount || 0),
                          receipt.currency_code || "PHP"
                        )}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-neutral-100 bg-neutral-50 px-5 py-4 sm:px-6">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-neutral-500">
                    Daily total
                  </span>

                  <div className="text-right">
                    {Object.entries(
                      dayExpenses.reduce<Record<string, number>>(
                        (totals, receipt) => {
                          const currency = receipt.currency_code || "PHP";

                          totals[currency] =
                            (totals[currency] || 0) +
                            Number(receipt.total_amount || 0);

                          return totals;
                        },
                        {}
                      )
                    ).map(([currency, amount]) => (
                      <p
                        key={currency}
                        className="text-base font-bold"
                      >
                        {formatCurrency(amount, currency)}
                      </p>
                    ))}
                  </div>
                </div>

                <Link
                  href="#"
                  className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 text-xs font-semibold text-white transition hover:bg-neutral-800"
                >
                  Close details
                  <ChevronRight size={15} />
                </Link>
              </div>
            </div>
          </section>
        )
      )}
    </main>
  );
}
