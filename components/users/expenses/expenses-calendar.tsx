
"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from "react";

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

const weekdays = [
  "Sun",
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
];

const TIME_ZONE = "Asia/Manila";

// --------------------------------------------------
// DATE UTILITIES
// --------------------------------------------------

function dateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getManilaDateKey(date: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return year && month && day
    ? `${year}-${month}-${day}`
    : dateKey(date);
}

// Use receipt_date first.
// Fall back to created_at when receipt_date is empty.

function getExpenseDateKey(expense: Expense): string | null {
  if (expense.receipt_date) {
    return expense.receipt_date.slice(0, 10);
  }

  if (!expense.created_at) {
    return null;
  }

  const createdAt = new Date(expense.created_at);

  if (Number.isNaN(createdAt.getTime())) {
    return null;
  }

  return getManilaDateKey(createdAt);
}

function parseDate(value: string): Date {
  const [year, month, day] = value.split("-").map(Number);

  return new Date(year, month - 1, day);
}

function parseMonth(value: string): Date {
  const match = /^(\d{4})-(0[1-9]|1[0-2])$/.exec(value);

  if (!match) {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  }

  return new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    1
  );
}

function monthKey(date: Date): string {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
  ].join("-");
}

// --------------------------------------------------
// FORMATTING
// --------------------------------------------------

function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: currency.trim() || "PHP",
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

function formatLongDate(value: string): string {
  return parseDate(value).toLocaleDateString("en-PH", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function formatMonth(value: Date): string {
  return value.toLocaleDateString("en-PH", {
    month: "long",
    year: "numeric",
  });
}

// --------------------------------------------------
// COMPONENT
// --------------------------------------------------

export default function ExpensesCalendar({
  expenses,
  initialMonth,
  isLoading = false,
  onMonthChange,
  onSelectExpense,
}: Props) {
  const [currentMonth, setCurrentMonth] = useState(
    () => parseMonth(initialMonth)
  );

  const [selectedDate, setSelectedDate] = useState<string | null>(
    null
  );

  // Drag handling

  const dragStart = useRef<number | null>(null);
  const dragOffsetRef = useRef(0);

  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Current Philippine date

  const actualToday = getManilaDateKey(new Date());

  // --------------------------------------------------
  // GROUP EXPENSES BY DATE
  // --------------------------------------------------

  const expensesByDate = useMemo(() => {
    const grouped = new Map<string, Expense[]>();

    for (const expense of expenses) {
      const key = getExpenseDateKey(expense);

      if (!key) continue;

      const existing = grouped.get(key) ?? [];

      grouped.set(key, [...existing, expense]);
    }

    return grouped;
  }, [expenses]);

  // --------------------------------------------------
  // CALENDAR GENERATION
  // --------------------------------------------------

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
        currentMonth:
          date.getMonth() === currentMonth.getMonth() &&
          date.getFullYear() === currentMonth.getFullYear(),
      };
    });
  }, [currentMonth]);

  // --------------------------------------------------
  // SELECTED DAY
  // --------------------------------------------------

  const selectedExpenses = useMemo(() => {
    if (!selectedDate) return [];

    return expensesByDate.get(selectedDate) ?? [];
  }, [selectedDate, expensesByDate]);

  // --------------------------------------------------
  // DAILY TRANSACTION COUNTS
  // --------------------------------------------------

  const dailyTotals = useMemo(() => {
    const totals = new Map<string, number>();

    expenses.forEach((expense) => {
      const key = getExpenseDateKey(expense);

      if (!key) return;

      totals.set(key, (totals.get(key) ?? 0) + 1);
    });

    return totals;
  }, [expenses]);

  // --------------------------------------------------
  // MONTHLY EXPENSES
  // --------------------------------------------------

  const monthlyExpenses = useMemo(() => {
    const selectedMonth = monthKey(currentMonth);

    return expenses.filter((expense) => {
      const key = getExpenseDateKey(expense);

      return key?.slice(0, 7) === selectedMonth;
    });
  }, [expenses, currentMonth]);

  // --------------------------------------------------
  // MONTHLY SPENDING BY CURRENCY
  // --------------------------------------------------

  const monthlyCurrencies = useMemo(() => {
    const totals = new Map<string, number>();

    monthlyExpenses.forEach((expense) => {
      const currency = expense.currency_code?.trim() || "PHP";

      totals.set(
        currency,
        (totals.get(currency) ?? 0) +
          Number(expense.total_amount || 0)
      );
    });

    return Array.from(totals.entries());
  }, [monthlyExpenses]);

  // --------------------------------------------------
  // NAVIGATION
  // --------------------------------------------------

  const changeMonth = useCallback(
    (direction: number) => {
      const nextMonth = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth() + direction,
        1
      );

      setCurrentMonth(nextMonth);
      setSelectedDate(null);

      onMonthChange(monthKey(nextMonth));
    },
    [currentMonth, onMonthChange]
  );

  const goToToday = useCallback(() => {
    const today = actualToday;
    const nextMonth = parseMonth(today.slice(0, 7));

    setCurrentMonth(nextMonth);
    setSelectedDate(today);

    onMonthChange(monthKey(nextMonth));
  }, [actualToday, onMonthChange]);

  // --------------------------------------------------
  // BOTTOM SHEET
  // --------------------------------------------------

  const closeSheet = useCallback(() => {
    setSelectedDate(null);
    setDragOffset(0);
    setIsDragging(false);

    dragStart.current = null;
    dragOffsetRef.current = 0;
  }, []);

  // --------------------------------------------------
  // SWIPE TO CLOSE
  // --------------------------------------------------

  function handlePointerDown(
    event: PointerEvent<HTMLDivElement>
  ) {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    dragStart.current = event.clientY;
    dragOffsetRef.current = 0;

    setDragOffset(0);
    setIsDragging(true);

    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(
    event: PointerEvent<HTMLDivElement>
  ) {
    if (dragStart.current === null) return;

    const offset = Math.max(
      0,
      event.clientY - dragStart.current
    );

    dragOffsetRef.current = offset;
    setDragOffset(offset);
  }

  function handlePointerUp() {
    if (dragStart.current === null) return;

    if (dragOffsetRef.current > 100) {
      closeSheet();
      return;
    }

    dragStart.current = null;
    dragOffsetRef.current = 0;

    setDragOffset(0);
    setIsDragging(false);
  }

  // --------------------------------------------------
  // KEYBOARD AND BODY SCROLL MANAGEMENT
  // --------------------------------------------------

  useEffect(() => {
    if (!selectedDate) return;

    const previousOverflow = document.body.style.overflow;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        closeSheet();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedDate, closeSheet]);

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <>
      <section
        id="expenses-calendar"
        aria-labelledby="expenses-calendar-title"
        className="relative scroll-mt-24 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm"
      >
        {/* CALENDAR HEADER */}

        <div className="flex flex-col gap-4 border-b border-neutral-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <CalendarDays
                size={18}
                className="shrink-0 text-neutral-700"
              />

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

          {/* MONTH CONTROLS */}

          <div className="flex w-full items-center justify-between gap-2 sm:w-auto sm:justify-end">
            <button
              type="button"
              onClick={goToToday}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-neutral-200 px-3 text-xs font-semibold text-neutral-700 transition hover:border-neutral-950 hover:bg-neutral-950 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2"
            >
              Today
            </button>

            <div className="flex min-w-0 items-center gap-1">
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
                className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-neutral-200 text-neutral-700 transition hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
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
                className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-neutral-200 text-neutral-700 transition hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>

        {/* MONTHLY SUMMARY */}

        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 bg-neutral-50/70 px-4 py-3 sm:px-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
              Transactions this month
            </p>

            <p className="mt-1 text-lg font-bold tabular-nums text-neutral-950">
              {monthlyExpenses.length.toLocaleString("en-PH")}
            </p>
          </div>

          <div className="min-w-0 text-right">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
              Monthly spending
            </p>

            {monthlyCurrencies.length > 0 ? (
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

        {/* CALENDAR GRID */}

        <div className="relative p-2.5 sm:p-5">
          <div
            className="grid grid-cols-7 gap-1 sm:gap-2"
            aria-busy={isLoading}
          >
            {/* WEEKDAYS */}

            {weekdays.map((day) => (
              <div
                key={day}
                className="py-2 text-center text-[9px] font-bold uppercase tracking-wide text-neutral-400 sm:py-3 sm:text-xs"
              >
                <span className="sm:hidden">
                  {day.slice(0, 1)}
                </span>

                <span className="hidden sm:inline">
                  {day}
                </span>
              </div>
            ))}

            {/* DATES */}

            {calendarDays.map(({ date, key, currentMonth: isCurrent }) => {
              const selected = selectedDate === key;
              const isToday = actualToday === key;

              const count = dailyTotals.get(key) ?? 0;
              const hasExpenses = count > 0;

              // Both today and selected dates use
              // a black background and white text.

              const highlighted = selected || isToday;

              return (
                <button
                  key={key}
                  type="button"
                  disabled={!isCurrent || isLoading}
                  onClick={() => {
                    const dayExpenses =
                      expensesByDate.get(key) ?? [];

                    if (dayExpenses.length === 1) {
                      onSelectExpense(dayExpenses[0]);
                    } else {
                      setSelectedDate(key);
                    }
                  }}
                  aria-label={`${formatLongDate(key)}${
                    hasExpenses
                      ? `, ${count} expenses`
                      : ", no expenses"
                  }${isToday ? ", today" : ""}`}
                  aria-pressed={selected}
                  className={`
                    group flex min-h-[58px] min-w-0 flex-col
                    items-center justify-center gap-1 rounded-xl
                    border p-1 transition-all duration-200
                    focus-visible:outline-none focus-visible:ring-2
                    focus-visible:ring-neutral-950
                    focus-visible:ring-offset-2
                    sm:min-h-[88px] sm:rounded-2xl sm:p-2

                    ${
                      !isCurrent
                        ? "cursor-default border-transparent opacity-20"
                        : highlighted
                          ? "border-neutral-950 bg-neutral-950 text-white shadow-sm"
                          : "border-transparent bg-white text-neutral-800 hover:border-neutral-200 hover:bg-neutral-50 active:scale-[0.98]"
                    }

                    ${
                      isLoading && isCurrent
                        ? "cursor-wait opacity-60"
                        : ""
                    }
                  `}
                >
                  {/* DATE NUMBER */}

                  <span
                    className={`
                      flex size-7 items-center justify-center
                      rounded-full text-[11px] font-bold
                      transition sm:size-8 sm:text-sm

                      ${
                        highlighted
                          ? "bg-white/15 text-white"
                          : "text-neutral-800"
                      }
                    `}
                  >
                    {date.getDate()}
                  </span>

                  {/* RECEIPT INDICATOR */}

                  {hasExpenses && isCurrent && (
                    <span className="flex items-center gap-1">
                      <span
                        className={`
                          size-1.5 rounded-full
                          ${
                            highlighted
                              ? "bg-white"
                              : "bg-neutral-950"
                          }
                        `}
                      />

                      <span
                        className={`
                          hidden max-w-[66px] truncate
                          text-[9px] font-medium sm:block
                          ${
                            highlighted
                              ? "text-white/75"
                              : "text-neutral-400"
                          }
                        `}
                      >
                        {count} {count === 1 ? "receipt" : "receipts"}
                      </span>
                    </span>
                  )}

                  {/* TODAY LABEL */}

                  {isToday && isCurrent && (
                    <span className="text-[8px] font-bold uppercase tracking-wider text-white/70">
                      Today
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* LOADING OVERLAY */}

          {isLoading && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/65 backdrop-blur-[1px]">
              <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-700 shadow-sm">
                <LoaderCircle
                  size={15}
                  className="animate-spin"
                />
                Loading expenses...
              </span>
            </div>
          )}

          {/* CALENDAR LEGEND */}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-4">
            <div className="flex flex-wrap items-center gap-4 text-[10px] text-neutral-500">
              <span className="flex items-center gap-2">
                <span className="size-2 rounded-full bg-neutral-950" />
                Dates with receipts
              </span>

              <span className="flex items-center gap-2">
                <span className="size-3 rounded bg-neutral-950" />
                Today / Selected
              </span>
            </div>

            <p className="text-[10px] text-neutral-400">
              Tap any date to view details
            </p>
          </div>
        </div>
      </section>

      {/* ------------------------------------------ */}
      {/* DAILY RECEIPTS BOTTOM SHEET */}
      {/* ------------------------------------------ */}

      {selectedDate && (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/45 p-0 backdrop-blur-[3px] animate-in fade-in duration-200 sm:items-center sm:p-5"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeSheet();
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="expense-day-title"
            className={`
              flex max-h-[88dvh] w-full max-w-[560px]
              flex-col overflow-hidden rounded-t-[26px]
              border border-white/70 bg-white shadow-2xl
              sm:rounded-3xl
              ${
                isDragging
                  ? ""
                  : "animate-in slide-in-from-bottom-6 duration-300"
              }
            `}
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
            {/* DRAG HANDLE */}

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

            {/* DAILY HEADER */}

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
                  {selectedExpenses.length === 1
                    ? "transaction"
                    : "transactions"}{" "}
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

            {/* DAILY SPENDING */}

            <div className="shrink-0 bg-neutral-50 px-4 py-4 sm:px-6">
              <p className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                Daily spending
              </p>

              {selectedExpenses.length > 0 ? (
                (() => {
                  const totals = new Map<string, number>();

                  selectedExpenses.forEach((expense) => {
                    const currency =
                      expense.currency_code?.trim() || "PHP";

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

            {/* RECEIPT LIST */}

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

            {/* BOTTOM SHEET FOOTER */}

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
