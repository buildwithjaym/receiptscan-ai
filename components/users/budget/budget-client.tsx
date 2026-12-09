"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CalendarRange,
  Pause,
  Pencil,
  PiggyBank,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  TrendingDown,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";

import { setBudgetActive } from "@/app/users/budget/actions";
import {
  BUDGET_PERIODS,
  getPeriodRange,
  getTodayKey,
} from "@/lib/budget/periods";
import type {
  Budget,
  BudgetCategory,
  BudgetSummary,
} from "./types";
import BudgetDialog from "./budget-dialog";
import DeleteBudgetDialog from "./delete-budget-dialog";

type Props = {
  initialBudgets: Budget[];
  categories: BudgetCategory[];
  summary: BudgetSummary;
  loadError?: string | null;
};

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

function getPeriodLabel(period: string) {
  return (
    BUDGET_PERIODS.find((item) => item.value === period)
      ?.label ?? "Monthly"
  );
}

function getBudgetRangeLabel(budget: Budget, todayKey: string) {
  if (budget.period === "custom") {
    return {
      start: budget.start_date?.slice(0, 10) ?? todayKey,
      end: budget.end_date?.slice(0, 10) ?? todayKey,
    };
  }

  return getPeriodRange(budget.period, todayKey);
}

function getProgressColor(percent: number, threshold: number) {
  if (percent >= 100) return "bg-red-600";
  if (percent >= threshold) return "bg-amber-500";
  return "bg-neutral-950";
}

export default function BudgetClient({
  initialBudgets,
  categories,
  summary,
  loadError,
}: Props) {
  const router = useRouter();
  const todayKey = getTodayKey();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingBudget, setEditingBudget] =
    useState<Budget | null>(null);
  const [deletingBudget, setDeletingBudget] =
    useState<Budget | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const budgets = initialBudgets;

  const activeCount = budgets.filter(
    (budget) => budget.is_active
  ).length;

  const summaryCards = [
    {
      title: "Total allocated",
      value: formatMoney(
        summary.totalAllocated,
        summary.currencyCode
      ),
      description: "Across active budgets",
      icon: PiggyBank,
    },
    {
      title: "Spent",
      value: formatMoney(
        summary.totalSpent,
        summary.currencyCode
      ),
      description: "Across active budgets",
      icon: Wallet,
    },
    {
      title: "Remaining",
      value: formatMoney(
        summary.remaining,
        summary.currencyCode
      ),
      description: "Available to spend",
      icon: TrendingDown,
    },
    {
      title: "Active budgets",
      value: activeCount.toString(),
      description:
        budgets.length === activeCount
          ? "All budgets active"
          : `${budgets.length - activeCount} paused`,
      icon: CalendarRange,
    },
  ];

  function openCreateDialog() {
    setEditingBudget(null);
    setDialogOpen(true);
  }

  function openEditDialog(budget: Budget) {
    setEditingBudget(budget);
    setDialogOpen(true);
  }

  function handleSuccess() {
    startTransition(() => {
      router.refresh();
    });
  }

  function handleToggle(budget: Budget) {
    if (pendingId) return;

    setPendingId(budget.id);

    startTransition(async () => {
      const result = await setBudgetActive(
        budget.id,
        !budget.is_active
      );

      setPendingId(null);

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      router.refresh();
    });
  }

  return (
    <main className="min-w-0 space-y-6 pb-[calc(8rem+env(safe-area-inset-bottom))]">
      {/* Header */}
      <section className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2">
            <PiggyBank
              size={15}
              className="shrink-0 text-neutral-500"
            />
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400">
              Financial planning
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            Budget management
          </h1>

          <p className="mt-2 max-w-lg text-sm leading-6 text-neutral-500">
            Set spending limits, track how much you have used,
            and stay ahead of your monthly expenses.
          </p>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={() =>
              startTransition(() => router.refresh())
            }
            disabled={isPending}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-5 py-3 text-sm font-semibold text-neutral-700 transition hover:bg-neutral-50 disabled:opacity-50 sm:w-auto"
          >
            <RefreshCw
              size={16}
              className={isPending ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateDialog}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-neutral-800 active:scale-[0.99] sm:w-auto"
          >
            <Plus size={17} />
            Create budget
          </button>
        </div>
      </section>

      {loadError && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4"
        >
          <AlertTriangle
            size={17}
            className="mt-0.5 shrink-0 text-amber-700"
          />

          <div>
            <p className="text-xs font-bold text-amber-900">
              Some budget data could not be loaded
            </p>
            <p className="mt-1 text-[11px] leading-5 text-amber-800">
              Refresh the page to try again. Existing budgets and
              receipts are still safe.
            </p>
          </div>
        </div>
      )}

      {/* Summary */}
      <section aria-labelledby="budget-summary-heading">
        <div className="mb-4">
          <h2
            id="budget-summary-heading"
            className="text-base font-bold tracking-tight text-neutral-950"
          >
            Budget overview
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            Spending totals are calculated from your saved
            receipts.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {summaryCards.map((card) => {
            const Icon = card.icon;

            return (
              <article
                key={card.title}
                className="group min-w-0 rounded-2xl border border-neutral-200 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-300 hover:shadow-[0_10px_30px_rgba(0,0,0,0.04)] sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-[11px] font-medium text-neutral-500">
                    {card.title}
                  </p>

                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700 transition-colors group-hover:bg-neutral-950 group-hover:text-white">
                    <Icon size={15} />
                  </span>
                </div>

                <p className="mt-4 break-words text-lg font-bold tracking-tight text-neutral-950 sm:text-xl">
                  {card.value}
                </p>

                <p className="mt-1 truncate text-[10px] text-neutral-400">
                  {card.description}
                </p>
              </article>
            );
          })}
        </div>

        {summary.totalAllocated > 0 && (
          <div className="mt-4 rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-neutral-800">
                Overall allocation used
              </p>

              <p className="text-xs font-bold tabular-nums text-neutral-950">
                {Math.round(summary.usagePercent)}%
              </p>
            </div>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-100">
              <div
                className={`h-full rounded-full transition-[width] duration-500 ${
                  summary.usagePercent >= 100
                    ? "bg-red-600"
                    : summary.usagePercent >= 80
                      ? "bg-amber-500"
                      : "bg-neutral-950"
                }`}
                style={{
                  width: `${Math.min(
                    summary.usagePercent,
                    100
                  )}%`,
                }}
              />
            </div>

            <p className="mt-2 text-[10px] text-neutral-400">
              {formatMoney(
                summary.totalSpent,
                summary.currencyCode
              )}{" "}
              spent of{" "}
              {formatMoney(
                summary.totalAllocated,
                summary.currencyCode
              )}{" "}
              in active {summary.currencyCode} budgets.
            </p>
          </div>
        )}
      </section>

      {/* Budget list */}
      <section aria-labelledby="budget-list-heading">
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2
              id="budget-list-heading"
              className="text-base font-bold tracking-tight text-neutral-950"
            >
              Your budgets
            </h2>
            <p className="mt-1 text-xs text-neutral-500">
              Category budgets update as new receipts are saved.
            </p>
          </div>

          <span className="shrink-0 rounded-full bg-neutral-100 px-3 py-1 text-[10px] font-semibold text-neutral-600">
            {budgets.length} total
          </span>
        </div>

        {budgets.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50/60 px-5 py-12 text-center">
            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl border border-neutral-200 bg-white text-neutral-500 shadow-sm">
              <PiggyBank size={25} />
            </span>

            <h3 className="mt-4 text-sm font-bold text-neutral-950">
              No budgets yet
            </h3>

            <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-neutral-500">
              Create a budget to set a spending limit for all
              purchases or a specific category, then watch your
              progress as you add receipts.
            </p>

            <button
              type="button"
              onClick={openCreateDialog}
              className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 text-xs font-bold text-white transition hover:bg-neutral-800"
            >
              <Plus size={16} />
              Create your first budget
            </button>
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {budgets.map((budget) => {
              const range = getBudgetRangeLabel(
                budget,
                todayKey
              );

              const percent =
                budget.amount > 0
                  ? (budget.spent / budget.amount) * 100
                  : 0;

              const remaining =
                budget.amount - budget.spent;

              const overThreshold =
                percent >= budget.alert_threshold;

              const isOver = percent >= 100;
              const toggling =
                pendingId === budget.id && isPending;

              return (
                <article
                  key={budget.id}
                  className={`rounded-2xl border bg-white p-4 transition-all duration-200 hover:shadow-[0_10px_30px_rgba(0,0,0,0.04)] sm:p-5 ${
                    budget.is_active
                      ? "border-neutral-200"
                      : "border-neutral-200 bg-neutral-50/60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-sm font-bold text-neutral-950">
                          {budget.name}
                        </h3>

                        {!budget.is_active && (
                          <span className="rounded-full bg-neutral-200 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-neutral-600">
                            Paused
                          </span>
                        )}

                        {isOver && budget.is_active && (
                          <span className="rounded-full bg-red-50 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-red-700">
                            Over budget
                          </span>
                        )}
                      </div>

                      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] text-neutral-400">
                        <span className="font-semibold text-neutral-600">
                          {budget.category_name ?? "All categories"}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {getPeriodLabel(budget.period)}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {formatDateLabel(range.start)} —{" "}
                          {formatDateLabel(range.end)}
                        </span>
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleToggle(budget)}
                        disabled={isPending}
                        aria-label={
                          budget.is_active
                            ? `Pause ${budget.name}`
                            : `Activate ${budget.name}`
                        }
                        title={
                          budget.is_active
                            ? "Pause budget"
                            : "Activate budget"
                        }
                        className="flex size-9 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-900 disabled:opacity-40"
                      >
                        {toggling ? (
                          <span className="size-4 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-700" />
                        ) : budget.is_active ? (
                          <Pause size={15} />
                        ) : (
                          <Play size={15} />
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditDialog(budget)}
                        aria-label={`Edit ${budget.name}`}
                        title="Edit budget"
                        className="flex size-9 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-neutral-100 hover:text-neutral-900"
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setDeletingBudget(budget)
                        }
                        aria-label={`Delete ${budget.name}`}
                        title="Delete budget"
                        className="flex size-9 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] text-neutral-400">
                        Spent
                      </p>
                      <p className="mt-1 break-words text-xl font-bold tracking-tight text-neutral-950">
                        {formatMoney(
                          budget.spent,
                          budget.currency_code
                        )}
                      </p>
                    </div>

                    <div className="min-w-0 text-right">
                      <p className="text-[10px] text-neutral-400">
                        Budget
                      </p>
                      <p className="mt-1 break-words text-sm font-bold text-neutral-700">
                        {formatMoney(
                          budget.amount,
                          budget.currency_code
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div
                      className="h-2 overflow-hidden rounded-full bg-neutral-100"
                      role="progressbar"
                      aria-label={`${budget.name} usage`}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(
                        Math.min(percent, 100)
                      )}
                    >
                      <div
                        className={`h-full rounded-full transition-[width] duration-500 ${getProgressColor(
                          percent,
                          budget.alert_threshold
                        )}`}
                        style={{
                          width: `${Math.min(
                            percent,
                            100
                          )}%`,
                        }}
                      />
                    </div>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px]">
                      <span className="font-semibold text-neutral-600">
                        {Math.round(percent)}% used
                      </span>

                      <span
                        className={
                          isOver
                            ? "font-semibold text-red-600"
                            : overThreshold
                              ? "font-semibold text-amber-700"
                              : "text-neutral-400"
                        }
                      >
                        {isOver
                          ? `${formatMoney(
                              Math.abs(remaining),
                              budget.currency_code
                            )} over budget`
                          : `${formatMoney(
                              remaining,
                              budget.currency_code
                            )} remaining`}
                      </span>
                    </div>
                  </div>

                  {overThreshold && budget.is_active && (
                    <p className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50 px-3 py-2 text-[10px] leading-5 text-amber-800">
                      <AlertTriangle
                        size={13}
                        className="mt-0.5 shrink-0"
                      />
                      You have reached your{" "}
                      {budget.alert_threshold}% alert threshold
                      for this budget.
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>

      {dialogOpen && (
        <BudgetDialog
          open
          onOpenChange={setDialogOpen}
          budget={editingBudget}
          categories={categories}
          onSuccess={handleSuccess}
        />
      )}

      <DeleteBudgetDialog
        open={Boolean(deletingBudget)}
        budget={deletingBudget}
        onOpenChange={(open) => {
          if (!open) setDeletingBudget(null);
        }}
        onSuccess={handleSuccess}
      />
    </main>
  );
}
