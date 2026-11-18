
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  X,
  ReceiptText,
  ArrowUpRight,
  CalendarCheck,
  MoveDown,
} from "lucide-react";

export type CalendarExpense = {
  id: string;
  merchant_name: string | null;
  receipt_date: string | null;
  total_amount: number;
  currency_code: string;
  category_name?: string | null;
  verification_status?: string;
};

type ExpensesCalendarProps = {
  expenses: CalendarExpense[];
  initialMonth: string;
  onSelectExpense?: (expense: CalendarExpense) => void;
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
  onSelectExpense,
}: ExpensesCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const [year, month] = initialMonth.split("-").map(Number);
    return new Date(year, month - 1, 1);
  });

  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const dragStart = useRef<number | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const today = dateKey(parseDate(initialMonth + "-01"));

  const actualToday = useMemo(() => {
    return dateKey(new Date());
  }, []);

  const expensesByDate = useMemo(() => {
    const grouped = new Map<string, CalendarExpense[]>();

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
    const totals = new Map<
      string,
      { amount: number; currency: string; count: number }
    >();

    expenses.forEach((expense) => {
      if (!expense.receipt_date) return;

      const key = expense.receipt_date;
      const currency = expense.currency_code.trim();

      const previous = totals.get(key);

      if (!previous) {
        totals.set(key, {
          amount: Number(expense.total_amount),
          currency,
          count: 1,
        });
      } else if (previous.currency === currency) {
        totals.set(key, {
          amount: previous.amount + Number(expense.total_amount),
          currency,
          count: previous.count + 1,
        });
      } else {
        totals.set(key, {
          amount: 0,
          currency: "MULTIPLE",
          count: previous.count + 1,
        });
      }
    });

    return totals;
  }, [expenses]);

  const monthlyExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      if (!expense.receipt_date) return false;

      const date = parseDate(expense.receipt_date);

      return (
        date.getMonth() === currentMonth.getMonth() &&
        date.getFullYear() === currentMonth.getFullYear()
      );
    });
  }, [expenses, currentMonth]);

  const monthlyCurrencies = useMemo(() => {
    const totals = new Map<string, number>();

    monthlyExpenses.forEach((expense) => {
      const currency = expense.currency_code.trim();

      totals.set(
        currency,
        (totals.get(currency) ?? 0) + Number(expense.total_amount)
      );
    });

    return Array.from(totals.entries());
  }, [monthlyExpenses]);

  function changeMonth(direction: number) {
    setCurrentMonth(
      (previous) =>
        new Date(
          previous.getFullYear(),
          previous.getMonth() + direction,
          1
        )
    );

    setSelectedDate(null);
  }

  function goToToday() {
    const now = new Date();

    setCurrentMonth(
      new Date(now.getFullYear(), now.getMonth(), 1)
    );

    setSelectedDate(dateKey(now));
  }

  function closeSheet() {
    setSelectedDate(null);
    setDragOffset(0);
    setIsDragging(false);
    dragStart.current = null;
  }

  function handlePointerDown(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    dragStart.current = event.clientY;
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(
    event: React.PointerEvent<HTMLDivElement>
  ) {
    if (dragStart.current === null) return;

    const distance = event.clientY - dragStart.current;

    setDragOffset(Math.max(0, distance));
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

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closeSheet();
    }

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedDate]);

  return (
    <>
      <section className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-[0_4px_24px_rgba(0,0,0,0.035)]">

        {/* Calendar header */}
        <div className="flex flex-col gap-4 border-b border-neutral-100 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">

          <div>
            <div className="flex items-center gap-2">
              <CalendarDays size={18} />
              <h2 className="text-base font-bold tracking-tight text-neutral-950">
                Expense calendar
              </h2>
            </div>

            <p className="mt-1 text-xs text-neutral-500">
              Select a date to view your transactions.
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 sm:justify-end">
            <button
              type="button"
              onClick={goToToday}
              className="rounded-full border border-neutral-200 px-4 py-2 text-xs font-semibold transition hover:bg-neutral-100 active:scale-95"
            >
              Today
            </button>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
                className="flex size-9 items-center justify-center rounded-full border border-neutral-200 transition hover:bg-neutral-100 active:scale-90"
              >
                <ChevronLeft size={17} />
              </button>

              <span className="min-w-[125px] text-center text-sm font-bold">
                {formatMonth(currentMonth)}
              </span>

              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                className="flex size-9 items-center justify-center rounded-full border border-neutral-200 transition hover:bg-neutral-100 active:scale-90"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        </div>

        {/* Monthly totals */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 bg-neutral-50/60 px-5 py-4 sm:px-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
              Transactions this month
            </p>
            <p className="mt-1 text-xl font-bold tabular-nums">
              {monthlyExpenses.length}
            </p>
          </div>

          <div className="text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
              Monthly spending
            </p>
            {monthlyCurrencies.length ? (
              monthlyCurrencies.map(([currency, amount]) => (
                <p
                  key={currency}
                  className="mt-1 text-sm font-bold tabular-nums"
                >
                  {formatMoney(amount, currency)}
                </p>
              ))
            ) : (
              <p className="mt-1 text-sm font-bold">₱0.00</p>
            )}
          </div>
        </div>

        {/* Calendar grid */}
        <div className="p-3 sm:p-6">
          <div className="grid grid-cols-7 gap-1 sm:gap-2">

            {weekdays.map((day) => (
              <div
                key={day}
                className="py-3 text-center text-[10px] font-bold uppercase tracking-wide text-neutral-400 sm:text-xs"
              >
                {day}
              </div>
            ))}

            {calendarDays.map(({ date, key, currentMonth: isCurrent }) => {
              const selected = selectedDate === key;
              const isToday = actualToday === key;
              const daily = dailyTotals.get(key);
              const hasExpenses = Boolean(daily);

              return (
                <button
                  key={key}
                  type="button"
                  disabled={!isCurrent}
                  onClick={() => setSelectedDate(key)}
                  aria-label={`${key}${hasExpenses ? `, ${daily?.count} expenses` : ", no expenses"}`}
                  aria-pressed={selected}
                  className={`group relative flex min-h-[65px] flex-col items-center justify-center gap-1 rounded-xl border transition-all duration-200 sm:min-h-[88px] sm:rounded-2xl ${
                    !isCurrent
                      ? "cursor-default border-transparent opacity-20"
                      : selected
                        ? "border-neutral-950 bg-neutral-950 text-white shadow-md"
                        : "border-transparent text-neutral-800 hover:border-neutral-200 hover:bg-neutral-50 active:scale-95"
                  }`}
                >
                  <span
                    className={`flex size-7 items-center justify-center rounded-full text-xs font-semibold sm:size-8 sm:text-sm ${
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
                        className={`hidden max-w-[65px] truncate text-[9px] font-medium sm:block ${
                          selected ? "text-white/70" : "text-neutral-400"
                        }`}
                      >
                        {daily?.count} {daily?.count === 1 ? "item" : "items"}
                      </span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4">
            <div className="flex items-center gap-2 text-[10px] text-neutral-500">
              <span className="size-2 rounded-full bg-neutral-950" />
              Dates with expenses
            </div>

            <p className="text-[10px] text-neutral-400">
              Tap a date to see details
            </p>
          </div>
        </div>
      </section>

      {/* Selected date bottom sheet */}
      {selectedDate && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/40 backdrop-blur-[3px] animate-in fade-in duration-200 sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeSheet();
          }}
        >
          <div
            ref={sheetRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="expense-sheet-title"
            className={`relative flex max-h-[88dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-t-[28px] border border-white/70 bg-white shadow-[0_20px_80px_rgba(0,0,0,0.22)] sm:rounded-[28px] ${
              isDragging ? "" : "animate-in slide-in-from-bottom-8 duration-300 sm:slide-in-from-bottom-3"
            }`}
            style={{
              transform:
                dragOffset > 0
                  ? `translateY(${dragOffset}px)`
                  : undefined,
              transition: isDragging
                ? "none"
                : "transform 250ms ease",
            }}
          >
            {/* Drag handle */}
            <div
              className="flex shrink-0 cursor-grab touch-none flex-col items-center px-5 pb-3 pt-3 active:cursor-grabbing"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            >
              <span className="h-1.5 w-11 rounded-full bg-neutral-300" />
              <span className="sr-only">
                Drag down to close
              </span>
            </div>

            {/* Sheet heading */}
            <div className="flex shrink-0 items-start justify-between border-b border-neutral-100 px-5 pb-5 sm:px-7">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex size-8 items-center justify-center rounded-lg bg-neutral-100">
                    <CalendarCheck size={16} />
                  </span>

                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-neutral-400">
                    Daily expenses
                  </span>
                </div>

                <h2
                  id="expense-sheet-title"
                  className="mt-3 text-xl font-bold tracking-tight text-neutral-950 sm:text-2xl"
                >
                  {formatLongDate(selectedDate)}
                </h2>

                <p className="mt-1 text-xs text-neutral-500">
                  {selectedExpenses.length}{" "}
                  {selectedExpenses.length === 1
                    ? "transaction"
                    : "transactions"}{" "}
                  recorded
                </p>
              </div>

              <button
                type="button"
                onClick={closeSheet}
                aria-label="Close expenses"
                className="flex size-9 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950 active:scale-90"
              >
                <X size={17} />
              </button>
            </div>

            {/* Daily total */}
            <div className="shrink-0 bg-neutral-50 px-5 py-5 sm:px-7">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                Daily spending
              </p>

              {selectedExpenses.length > 0 ? (
                (() => {
                  const totals = new Map<string, number>();

                  selectedExpenses.forEach((expense) => {
                    const currency = expense.currency_code.trim();
                    totals.set(
                      currency,
                      (totals.get(currency) ?? 0) +
                        Number(expense.total_amount)
                    );
                  });

                  return Array.from(totals.entries()).map(
                    ([currency, amount]) => (
                      <p
                        key={currency}
                        className="mt-1 text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl"
                      >
                        {formatMoney(amount, currency)}
                      </p>
                    )
                  );
                })()
              ) : (
                <p className="mt-1 text-2xl font-bold text-neutral-950">
                  No spending
                </p>
              )}
            </div>

            {/* Transactions */}
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7">
              {selectedExpenses.length > 0 ? (
                <div className="space-y-3">
                  {selectedExpenses.map((expense) => (
                    <button
                      key={expense.id}
                      type="button"
                      onClick={() => onSelectExpense?.(expense)}
                      className="group flex w-full items-center gap-3 rounded-2xl border border-neutral-200 bg-white p-3.5 text-left transition-all duration-200 hover:border-neutral-400 hover:shadow-sm active:scale-[0.99]"
                    >
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700 transition group-hover:bg-neutral-950 group-hover:text-white">
                        <ReceiptText size={19} />
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-neutral-950">
                          {expense.merchant_name || "Untitled expense"}
                        </span>

                        <span className="mt-1 block truncate text-[11px] text-neutral-500">
                          {expense.category_name || "Uncategorized"}
                        </span>

                        {expense.verification_status && (
                          <span className="mt-1 block text-[10px] text-neutral-400">
                            {expense.verification_status === "verified"
                              ? "Verified"
                              : "Needs review"}
                          </span>
                        )}
                      </span>

                      <span className="flex shrink-0 items-center gap-1">
                        <span className="text-sm font-bold tabular-nums text-neutral-950">
                          {formatMoney(
                            Number(expense.total_amount),
                            expense.currency_code
                          )}
                        </span>
                        <ArrowUpRight
                          size={14}
                          className="text-neutral-300 transition group-hover:text-neutral-950"
                        />
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex min-h-[190px] flex-col items-center justify-center text-center">
                  <span className="flex size-14 items-center justify-center rounded-2xl bg-neutral-100">
                    <ReceiptText
                      size={23}
                      className="text-neutral-400"
                    />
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

            {/* Bottom hint */}
            <div className="flex shrink-0 items-center justify-center gap-2 border-t border-neutral-100 bg-white px-5 py-4 pb-[max(16px,env(safe-area-inset-bottom))] text-[10px] text-neutral-400 sm:pb-4">
              <MoveDown size={12} />
              Swipe down to close
            </div>
          </div>
        </div>
      )}
    </>
  );
}
