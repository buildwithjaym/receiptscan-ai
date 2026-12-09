"use client";

import {
  useEffect,
  useState,
  useTransition,
  type FormEvent,
} from "react";
import {
  CalendarRange,
  LoaderCircle,
  PiggyBank,
  Save,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  createBudget,
  updateBudget,
} from "@/app/users/budget/actions";
import {
  BUDGET_PERIODS,
  getPeriodRange,
  getTodayKey,
  type BudgetPeriod,
} from "@/lib/budget/periods";
import type {
  Budget,
  BudgetCategory,
} from "./types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  budget?: Budget | null;
  categories: BudgetCategory[];
  onSuccess: () => void;
};

const inputClass =
  "min-h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/5";

const labelClass =
  "mb-2 block text-xs font-semibold text-neutral-700";

function formatDateLabel(value: string) {
  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function BudgetDialog({
  open,
  onOpenChange,
  budget,
  categories,
  onSuccess,
}: Props) {
  const [loading, startTransition] = useTransition();

  const initialTodayKey = getTodayKey();
  const initialPeriod = budget?.period ?? "monthly";
  const initialRange = getPeriodRange(
    initialPeriod,
    initialTodayKey
  );

  const [name, setName] = useState(budget?.name ?? "");
  const [amount, setAmount] = useState(
    budget ? String(budget.amount) : ""
  );
  const [currency, setCurrency] = useState(
    budget?.currency_code || "PHP"
  );
  const [categoryId, setCategoryId] = useState(
    budget?.category_id ?? ""
  );
  const [period, setPeriod] =
    useState<BudgetPeriod>(initialPeriod);
  const [startDate, setStartDate] = useState(
    budget?.start_date?.slice(0, 10) ||
      initialRange.start
  );
  const [endDate, setEndDate] = useState(
    budget?.end_date?.slice(0, 10) || initialRange.end
  );
  const [threshold, setThreshold] = useState(
    String(budget?.alert_threshold || 80)
  );
  const [isActive, setIsActive] = useState(
    budget?.is_active ?? true
  );

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape" && !loading) {
        onOpenChange(false);
      }
    }

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, loading, onOpenChange]);

  if (!open) return null;

  function handlePeriodChange(next: BudgetPeriod) {
    setPeriod(next);

    if (next === "custom") {
      return;
    }

    const range = getPeriodRange(next, getTodayKey());

    setStartDate(range.start);
    setEndDate(range.end);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    if (budget) {
      formData.set("id", budget.id);
    }

    startTransition(async () => {
      const result = budget
        ? await updateBudget(formData)
        : await createBudget(formData);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      onOpenChange(false);
      onSuccess();
    });
  }

  const recurringRange = getPeriodRange(
    period === "custom" ? "monthly" : period,
    getTodayKey()
  );

  return (
    <div
      className="fixed inset-0 z-[115] flex items-end justify-center bg-black/45 p-0 backdrop-blur-[3px] animate-in fade-in duration-200 sm:items-center sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !loading) {
          onOpenChange(false);
        }
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="budget-dialog-title"
        className="flex max-h-[94dvh] w-full max-w-[600px] flex-col overflow-hidden rounded-t-[26px] border border-white/70 bg-white shadow-2xl animate-in slide-in-from-bottom-6 duration-300 sm:max-h-[90dvh] sm:rounded-3xl"
      >
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-neutral-100 px-4 py-3.5 sm:px-6 sm:py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <PiggyBank size={19} />
            </span>

            <div className="min-w-0">
              <h2
                id="budget-dialog-title"
                className="text-sm font-bold text-neutral-950 sm:text-base"
              >
                {budget ? "Edit budget" : "Create a budget"}
              </h2>

              <p className="mt-0.5 text-[10px] text-neutral-500 sm:text-[11px]">
                {budget
                  ? "Update your spending limit and tracking period."
                  : "Set a spending limit and keep your expenses within it."}
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={loading}
            onClick={() => onOpenChange(false)}
            aria-label="Close dialog"
            className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-neutral-200 text-neutral-500 transition hover:bg-neutral-100 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
          >
            <X size={17} />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5"
        >
          <div>
            <label htmlFor="budget-name" className={labelClass}>
              Budget name *
            </label>
            <input
              id="budget-name"
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Monthly groceries"
              required
              maxLength={120}
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1.2fr_1fr]">
            <div className="min-w-0">
              <label htmlFor="budget-amount" className={labelClass}>
                Budget amount *
              </label>
              <input
                id="budget-amount"
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                inputMode="decimal"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="0.00"
                required
                className={`${inputClass} font-bold`}
              />
            </div>

            <div className="min-w-0">
              <label
                htmlFor="budget-currency"
                className={labelClass}
              >
                Currency
              </label>
              <select
                id="budget-currency"
                name="currency_code"
                value={currency}
                onChange={(event) =>
                  setCurrency(event.target.value)
                }
                className={inputClass}
              >
                <option value="PHP">PHP — Philippine Peso</option>
                <option value="USD">USD — US Dollar</option>
                <option value="EUR">EUR — Euro</option>
                <option value="GBP">GBP — British Pound</option>
                <option value="JPY">JPY — Japanese Yen</option>
                <option value="SGD">SGD — Singapore Dollar</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="budget-category" className={labelClass}>
              Category
            </label>
            <select
              id="budget-category"
              name="category_id"
              value={categoryId}
              onChange={(event) =>
                setCategoryId(event.target.value)
              }
              className={inputClass}
            >
              <option value="">
                All categories (overall budget)
              </option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[10px] leading-4 text-neutral-400">
              Leave empty to track all spending in this
              currency.
            </p>
          </div>

          <div>
            <label htmlFor="budget-period" className={labelClass}>
              Tracking period
            </label>
            <select
              id="budget-period"
              name="period"
              value={period}
              onChange={(event) =>
                handlePeriodChange(
                  event.target.value as BudgetPeriod
                )
              }
              className={inputClass}
            >
              {BUDGET_PERIODS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>

            <p className="mt-1.5 text-[10px] leading-4 text-neutral-400">
              {
                BUDGET_PERIODS.find(
                  (item) => item.value === period
                )?.description
              }
            </p>
          </div>

          {period === "custom" ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="min-w-0">
                <label
                  htmlFor="budget-start"
                  className={labelClass}
                >
                  Start date *
                </label>
                <input
                  id="budget-start"
                  name="start_date"
                  type="date"
                  value={startDate}
                  onChange={(event) =>
                    setStartDate(event.target.value)
                  }
                  required
                  className={inputClass}
                />
              </div>

              <div className="min-w-0">
                <label
                  htmlFor="budget-end"
                  className={labelClass}
                >
                  End date *
                </label>
                <input
                  id="budget-end"
                  name="end_date"
                  type="date"
                  value={endDate}
                  min={startDate}
                  onChange={(event) =>
                    setEndDate(event.target.value)
                  }
                  required
                  className={inputClass}
                />
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
              <div className="flex items-start gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-white text-neutral-700 shadow-sm">
                  <CalendarRange size={17} />
                </span>

                <div className="min-w-0">
                  <p className="text-xs font-bold text-neutral-900">
                    Current tracking range
                  </p>

                  <p className="mt-1 text-[11px] leading-5 text-neutral-500">
                    {formatDateLabel(recurringRange.start)} —{" "}
                    {formatDateLabel(recurringRange.end)}
                  </p>
                </div>
              </div>

              <input
                type="hidden"
                name="start_date"
                value={recurringRange.start}
              />
              <input
                type="hidden"
                name="end_date"
                value={recurringRange.end}
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="min-w-0">
              <label
                htmlFor="budget-threshold"
                className={labelClass}
              >
                Alert threshold (%)
              </label>
              <input
                id="budget-threshold"
                name="alert_threshold"
                type="number"
                min="1"
                max="100"
                step="1"
                inputMode="numeric"
                value={threshold}
                onChange={(event) =>
                  setThreshold(event.target.value)
                }
                required
                className={inputClass}
              />
              <p className="mt-1.5 text-[10px] leading-4 text-neutral-400">
                Warn me when spending reaches this percentage.
              </p>
            </div>

            <div className="min-w-0">
              <span className={labelClass}>Status</span>

              <button
                type="button"
                onClick={() => setIsActive((value) => !value)}
                aria-pressed={isActive}
                className={`flex min-h-11 w-full items-center justify-between gap-3 rounded-xl border px-3 text-left text-sm transition ${
                  isActive
                    ? "border-neutral-950 bg-neutral-950 text-white"
                    : "border-neutral-200 bg-white text-neutral-700"
                }`}
              >
                <span className="text-xs font-semibold">
                  {isActive ? "Active" : "Paused"}
                </span>

                <span
                  className={`relative h-6 w-11 rounded-full transition ${
                    isActive ? "bg-white/25" : "bg-neutral-200"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 size-5 rounded-full bg-white shadow-sm transition-all ${
                      isActive ? "left-[22px]" : "left-0.5"
                    }`}
                  />
                </span>
              </button>

              <input
                type="hidden"
                name="is_active"
                value={isActive ? "true" : "false"}
              />
            </div>
          </div>

          <div className="sticky bottom-0 grid grid-cols-1 gap-2 border-t border-neutral-100 bg-white py-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:grid-cols-[1fr_1.5fr] sm:gap-3 sm:py-4">
            <button
              type="button"
              disabled={loading}
              onClick={() => onOpenChange(false)}
              className="min-h-12 rounded-xl border border-neutral-200 px-4 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-4 text-xs font-bold text-white transition hover:bg-neutral-800 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2"
            >
              {loading ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}
              {loading
                ? "Saving..."
                : budget
                  ? "Save changes"
                  : "Create budget"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
