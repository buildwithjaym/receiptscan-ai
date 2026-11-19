"use client";

import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import {
  CalendarCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  MoveDown,
  ReceiptText,
  X,
} from "lucide-react";

import type { Expense } from "./types";

type Props = {
  expenses: Expense[];
  initialMonth: string;
  isLoading?: boolean;
  onMonthChange: (month: string) => void;
  onSelectExpense: (expense: Expense) => void;
};

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatMoney(amount: number, currency: string) {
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

function formatLongDate(value: string) {
  return parseDate(value).toLocaleDateString("en-PH", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatMonth(value: Date) {
  return value.toLocaleDateString("en-PH", {
    month: "long",
    year: "numeric",
  });
}

export default function ExpensesCalendar({
  expenses,
  initialMonth,
  isLoading = false,
  onMonthChange,
  onSelectExpense,
}: Props) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const [year, month] = initialMonth.split("-").map(Number);
    return new Date(year, month - 1, 1);
  });
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef<number | null>(null);

  const actualToday = useMemo(() => dateKey(new Date()), []);

  const expensesByDate = useMemo(() => {
    const grouped = new Map<string, Expense[]>();

    expenses.forEach((expense) => {
      if (!expense.receipt_date) return;
      const existing = grouped.get(expense.receipt_date) ?? [];
      grouped.set(expense.receipt_date, [...existing, expense]);
    });

    return grouped;
  }, [expenses]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth(),
      1
    );
    const start = new Date(
      firstDay.getFullYear(),
      firstDay.getMonth(),
      1 - firstDay.getDay()
    );

    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(
        start.getFullYear(),
        start.getMonth(),
        start.getDate() + index
      );

      return {
        date,
        key: dateKey(date),
        currentMonth: date.getMonth() === currentMonth.getMonth(),
      };
    });
  }, [currentMonth]);

  const selectedExpenses = selectedDate
    ? expensesByDate.get(selectedDate) ?? []
    : [];

  const dailyTotals = useMemo(() => {
    const totals = new Map<string, number>();

    expenses.forEach((expense) => {
      if (!expense.receipt_date) return;
      totals.set(
        expense.receipt_date,
        (totals.get(expense.receipt_date) ?? 0) + 1
      );
    });

    return totals;
  }, [expenses]);

  const monthlyExpenses = useMemo(
    () =>
      expenses.filter(
        (expense) =>
          expense.receipt_date?.slice(0, 7) === monthKey(currentMonth)
      ),
    [expenses, currentMonth]
  );

  const monthlyCurrencies = useMemo(() => {
    const totals = new Map<string, number>();

    monthlyExpenses.forEach((expense) => {
      const currency = expense.currency_code?.trim() || "PHP";
      totals.set(
        currency,
        (totals.get(currency) ?? 0) + Number(expense.total_amount || 0)
      );
    });

    return Array.from(totals.entries());
  }, [monthlyExpenses]);

  function changeMonth(direction: number) {
    const nextMonth = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + direction,
      1
    );

    setCurrentMonth(nextMonth);
    setSelectedDate(null);
    onMonthChange(monthKey(nextMonth));
  }

  function goToToday() {
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    setCurrentMonth(nextMonth);
    setSelectedDate(null);
    onMonthChange(monthKey(nextMonth));
  }

  function closeSheet() {
    setSelectedDate(null);
    setDragOffset(0);
    setIsDragging(false);
    dragStart.current = null;
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    dragStart.current = event.clientY;
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (dragStart.current === null) return;
    setDragOffset(Math.max(0, event.clientY - dragStart.current));
  }

  function handlePointerUp() {
    if (dragStart.current === null) return;

    if (dragOffset > 100) {
      closeSheet();
    } else {
      setDragOffset(0);
      setIsDragging(false);
      dragStart.current = null;
    }
  }

  useEffect(() => {
    if (!selectedDate) return;

    const previousOverflow = document.body.style.overflow;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeSheet();
    }

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedDate]);

  return (
    <>
      <section
        id="expenses-calendar"
        aria-labelledby="expenses-calendar-title"
        className="relative scroll-mt-24 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm"
      >
        <div className="flex flex-col gap-4 border-b border-neutral-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <CalendarDays size={18} className="shrink-0 text-neutral-700" />
              <h2
                id="expenses-calendar-title"
                className="text-sm font-bold tracking-tight text-neutral-950 sm:text-base"
              >
                Expense calendar
              </h2>
            </div>
            <p className="mt-1 text-xs text-neutral-500">
              Select a date to review its receipts and daily spending.
            </p>
          </div>

          <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
            <button
              type="button"
              onClick={goToToday}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-neutral-200 px-3 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2"
            >
              Today
            </button>

            <div className="flex min-w-0 items-center gap-1">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
                className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-neutral-200 text-neutral-700 transition hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2"
              >
                <ChevronLeft size={18} />
              </button>

              <span
                aria-live="polite"
                className="min-w-[112px] px-1 text-center text-xs font-bold text-neutral-950 sm:min-w-[140px] sm:text-sm"
              >
                {formatMonth(currentMonth)}
              </span>

              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-neutral-200 text-neutral-700 transition hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 bg-neutral-50/70 px-4 py-3 sm:px-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
              Transactions this month
            </p>
            <p className="mt-1 text-lg font-bold tabular-nums text-neutral-950">
              {monthlyExpenses.length}
            </p>
          </div>

          <div className="min-w-0 text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
              Monthly spending
            </p>
            {monthlyCurrencies.length ? (
              monthlyCurrencies.map(([currency, amount]) => (
                <p
                  key={currency}
                  className="mt-1 break-words text-sm font-bold tabular-nums text-neutral-950"
                >
                  {formatMoney(amount, currency)}
                </p>
              ))
            ) : (
              <p className="mt-1 text-sm font-bold text-neutral-950">
                No spending
              </p>
            )}
          </div>
        </div>

        <div className="relative p-2.5 sm:p-5">
          <div className="grid grid-cols-7 gap-1 sm:gap-2" aria-busy={isLoading}>
            {weekdays.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-[9px] font-bold uppercase tracking-wide text-neutral-400 sm:py-3 sm:text-xs"
              >
                <span className="sm:hidden">{day.slice(0, 1)}</span>
                <span className="hidden sm:inline">{day}</span>
              </div>
            ))}

            {calendarDays.map(({ date, key, currentMonth: isCurrent }) => {
              const selected = selectedDate === key;
              const isToday = actualToday === key;
              const count = dailyTotals.get(key) ?? 0;
              const hasExpenses = count > 0;

              return (
                <button
                  key={key}
                  type="button"
                  disabled={!isCurrent || isLoading}
                  onClick={() => {
                    const dayExpenses = expensesByDate.get(key) ?? [];
                    if (dayExpenses.length === 1) {
                      onSelectExpense(dayExpenses[0]);
                    } else {
                      setSelectedDate(key);
                    }
                  }}
                  aria-label={`${formatLongDate(key)}${hasExpenses ? `, ${count} expenses` : ", no expenses"}`}
                  aria-pressed={selected}
                  className={`group flex min-h-[58px] min-w-0 flex-col items-center justify-center gap-1 rounded-xl border p-1 transition sm:min-h-[88px] sm:rounded-2xl sm:p-2 ${
                    !isCurrent
                      ? "cursor-default border-transparent opacity-20"
                      : selected
                        ? "border-neutral-950 bg-neutral-950 text-white shadow-sm"
                        : "border-transparent text-neutral-800 hover:border-neutral-200 hover:bg-neutral-50 active:scale-[0.98]"
                  } ${isLoading && isCurrent ? "cursor-wait opacity-60" : ""}`}
                >
                  <span
                    className={`flex size-7 items-center justify-center rounded-full text-[11px] font-semibold sm:size-8 sm:text-sm ${
                      isToday && !selected
                        ? "border border-neutral-950"
                        : ""
                    }`}
                  >
                    {date.getDate()}
                  </span>

                  {hasExpenses && isCurrent && (
                    <span className="flex items-center gap-1">
                      <span
                        className={`size-1.5 rounded-full ${
                          selected ? "bg-white" : "bg-neutral-950"
                        }`}
                      />
                      <span
                        className={`hidden max-w-[66px] truncate text-[9px] font-medium sm:block ${
                          selected ? "text-white/75" : "text-neutral-400"
                        }`}
                      >
                        {count} {count === 1 ? "receipt" : "receipts"}
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {isLoading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/65 backdrop-blur-[1px]">
              <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 shadow-sm">
                <LoaderCircle size={15} className="animate-spin" />
                Loading month...
              </span>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4">
            <div className="flex items-center gap-2 text-[10px] text-neutral-500">
              <span className="size-2 rounded-full bg-neutral-950" />
              Dates with receipts
            </div>
            <p className="text-[10px] text-neutral-400">
              Tap any date to view details
            </p>
          </div>
        </div>
      </section>

      {selectedDate && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/45 p-0 backdrop-blur-[3px] animate-in fade-in duration-200 sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeSheet();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="expense-day-title"
            className={`flex max-h-[88dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-t-[26px] border border-white/70 bg-white shadow-2xl sm:rounded-3xl ${
              isDragging ? "" : "animate-in slide-in-from-bottom-6 duration-300"
            }`}
            style={{
              transform: dragOffset > 0 ? `translateY(${dragOffset}px)` : undefined,
              transition: isDragging ? "none" : "transform 250ms ease",
            }}
          >
            <div
              className="flex shrink-0 cursor-grab touch-none flex-col items-center px-5 pb-3 pt-3 active:cursor-grabbing"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              <span className="h-1.5 w-11 rounded-full bg-neutral-300" />
              <span className="sr-only">Drag down to close</span>
            </div>

            <div className="flex shrink-0 items-start justify-between border-b border-neutral-100 px-4 pb-4 sm:px-6">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-neutral-100">
                    <CalendarCheck size={16} />
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-400">
                    Daily receipts
                  </span>
                </div>

                <h2
                  id="expense-day-title"
                  className="mt-3 break-words text-lg font-bold tracking-tight text-neutral-950 sm:text-xl"
                >
                  {formatLongDate(selectedDate)}
                </h2>
                <p className="mt-1 text-xs text-neutral-500">
                  {selectedExpenses.length}{" "}
                  {selectedExpenses.length === 1 ? "transaction" : "transactions"}{" "}
                  recorded
                </p>
              </div>

              <button
                type="button"
                onClick={closeSheet}
                aria-label="Close daily receipts"
                className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-neutral-200 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
              >
                <X size={17} />
              </button>
            </div>

            <div className="shrink-0 bg-neutral-50 px-4 py-4 sm:px-6">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                Daily spending
              </p>

              {selectedExpenses.length > 0 ? (
                (() => {
                  const totals = new Map<string, number>();
                  selectedExpenses.forEach((expense) => {
                    const currency = expense.currency_code?.trim() || "PHP";
                    totals.set(
                      currency,
                      (totals.get(currency) ?? 0) +
                        Number(expense.total_amount || 0)
                    );
                  });

                  return Array.from(totals.entries()).map(
                    ([currency, amount]) => (
                      <p
                        key={currency}
                        className="mt-1 break-words text-xl font-bold tracking-tight text-neutral-950 sm:text-2xl"
                      >
                        {formatMoney(amount, currency)}
                      </p>
                    )
                  );
                })()
              ) : (
                <p className="mt-1 text-xl font-bold text-neutral-950">
                  No spending
                </p>
              )}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6">
              {selectedExpenses.length > 0 ? (
                <div className="space-y-2">
                  {selectedExpenses.map((expense) => (
                    <button
                      key={expense.id}
                      type="button"
                      onClick={() => {
                        closeSheet();
                        onSelectExpense(expense);
                      }}
                      className="group flex min-h-[68px] w-full items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-3 text-left transition hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2"
                    >
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700 transition group-hover:bg-neutral-950 group-hover:text-white sm:size-11">
                        <ReceiptText size={18} />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-xs font-bold text-neutral-950 sm:text-sm">
                          {expense.merchant_name || "Untitled expense"}
                        </span>
                        <span className="mt-1 block truncate text-[10px] text-neutral-500 sm:text-xs">
                          {expense.category_name || "Uncategorized"}
                        </span>
                        <span className="mt-1 block text-[10px] text-neutral-400">
                          {expense.verification_status === "verified"
                            ? "Verified"
                            : expense.verification_status === "needs_review"
                              ? "Needs review"
                              : "Unverified"}
                        </span>
                      </span>

                      <span className="shrink-0 text-right">
                        <span className="block text-xs font-bold tabular-nums text-neutral-950 sm:text-sm">
                          {formatMoney(
                            Number(expense.total_amount || 0),
                            expense.currency_code || "PHP"
                          )}
                        </span>
                        <span className="mt-1 block text-[10px] text-neutral-400">
                          View receipt
                        </span>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex min-h-[180px] flex-col items-center justify-center text-center">
                  <span className="flex size-14 items-center justify-center rounded-2xl bg-neutral-100">
                    <ReceiptText size={23} className="text-neutral-400" />
                  </span>
                  <h3 className="mt-4 text-sm font-bold text-neutral-900">
                    No expenses on this date
                  </h3>
                  <p className="mt-1 max-w-[250px] text-xs leading-5 text-neutral-500">
                    There are no recorded receipts for this day.
                  </p>
                </div>
              )}
            </div>

            <div className="flex shrink-0 items-center justify-center gap-2 border-t border-neutral-100 bg-white px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))] text-[10px] text-neutral-400 sm:pb-4">
              <MoveDown size={12} />
              Swipe down or tap outside to close
            </div>
          </section>
        </div>
      )}
    </>
  );
}
