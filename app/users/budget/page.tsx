import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import BudgetClient from "@/components/users/budget/budget-client";
import type {
  Budget,
  BudgetCategory,
  BudgetSummary,
} from "@/components/users/budget/types";
import {
  getPeriodRange,
  getTodayKey,
  isBudgetPeriod,
} from "@/lib/budget/periods";

export const metadata: Metadata = {
  title: "Budget management",
  description:
    "Create, monitor, and manage your spending budgets with ReceiptScan AI.",
  robots: {
    index: false,
    follow: false,
  },
};

type BudgetRow = {
  id: string;
  category_id: string | null;
  name: string;
  amount: number | string;
  currency_code: string;
  period: string;
  start_date: string | null;
  end_date: string | null;
  alert_threshold: number | string;
  is_active: boolean;
  created_at: string | null;
};

type ReceiptRow = {
  category_id: string | null;
  receipt_date: string | null;
  total_amount: number | string;
  currency_code: string | null;
};

const PAGE_SIZE = 1000;

function BudgetsSkeleton() {
  return (
    <main className="min-w-0 space-y-6 pb-[calc(8rem+env(safe-area-inset-bottom))]">
      <div className="space-y-3">
        <div className="h-3 w-36 animate-pulse rounded bg-neutral-100" />
        <div className="h-8 w-52 animate-pulse rounded bg-neutral-100" />
        <div className="h-4 w-full max-w-md animate-pulse rounded bg-neutral-100" />
        <div className="h-12 w-full max-w-xs animate-pulse rounded-xl bg-neutral-100" />
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-32 animate-pulse rounded-2xl border border-neutral-100 bg-neutral-50"
          />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {[1, 2, 3, 4].map((item) => (
          <div
            key={item}
            className="h-64 animate-pulse rounded-2xl border border-neutral-100 bg-neutral-50"
          />
        ))}
      </div>
    </main>
  );
}

function getBudgetRange(
  budget: BudgetRow,
  todayKey: string
) {
  const period = isBudgetPeriod(budget.period)
    ? budget.period
    : "monthly";

  const fallback = getPeriodRange(period, todayKey);

  if (period === "custom") {
    return {
      start:
        budget.start_date?.slice(0, 10) ?? fallback.start,
      end: budget.end_date?.slice(0, 10) ?? fallback.end,
    };
  }

  return fallback;
}

function calculateSpent(
  budget: BudgetRow,
  receipts: ReceiptRow[],
  todayKey: string
) {
  const { start, end } = getBudgetRange(budget, todayKey);
  const currency = budget.currency_code?.trim().toUpperCase();

  return receipts.reduce((total, receipt) => {
    const date = receipt.receipt_date?.slice(0, 10);

    if (!date || date < start || date > end) {
      return total;
    }

    if (
      budget.category_id &&
      receipt.category_id !== budget.category_id
    ) {
      return total;
    }

    if (
      currency &&
      receipt.currency_code?.trim().toUpperCase() !== currency
    ) {
      return total;
    }

    return total + Number(receipt.total_amount || 0);
  }, 0);
}

async function BudgetPageContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/auth/login");
  }

  const todayKey = getTodayKey();

  const [budgetsResult, categoriesResult] = await Promise.all([
    supabase
      .from("budgets")
      .select(
        "id, category_id, name, amount, currency_code, period, start_date, end_date, alert_threshold, is_active, created_at"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("categories")
      .select("id, name, icon, is_system")
      .or(`is_system.eq.true,user_id.eq.${user.id}`)
      .order("name", { ascending: true }),
  ]);

  if (budgetsResult.error) {
    console.error(
      "[Budget] Budget query failed:",
      budgetsResult.error.message
    );
  }

  if (categoriesResult.error) {
    console.error(
      "[Budget] Category query failed:",
      categoriesResult.error.message
    );
  }

  const budgetRows = (budgetsResult.data as unknown as
    | BudgetRow[]
    | null) ?? [];

  const receiptRows: ReceiptRow[] = [];

  let receiptError: string | null = null;

  if (budgetRows.length > 0) {
    const earliestStart = budgetRows.reduce(
      (earliest, row) => {
        const { start } = getBudgetRange(row, todayKey);

        return !earliest || start < earliest ? start : earliest;
      },
      ""
    );

    let from = 0;
    let hasMore = true;

    while (hasMore) {
      const { data, error } = await supabase
        .from("receipts")
        .select(
          "category_id, receipt_date, total_amount, currency_code"
        )
        .eq("user_id", user.id)
        .gte("receipt_date", earliestStart)
        .order("receipt_date", { ascending: false })
        .order("id", { ascending: true })
        .range(from, from + PAGE_SIZE - 1);

      if (error) {
        receiptError = error.message;
        break;
      }

      const rows = (data ?? []) as unknown as ReceiptRow[];

      receiptRows.push(...rows);

      hasMore = rows.length === PAGE_SIZE;
      from += PAGE_SIZE;
    }
  }

  if (receiptError) {
    console.error(
      "[Budget] Receipt query failed:",
      receiptError
    );
  }

  const categories: BudgetCategory[] =
    (categoriesResult.data as BudgetCategory[] | null) ?? [];

  const categoryMap = new Map(
    categories.map((category) => [
      category.id,
      category.name,
    ])
  );

  const budgets: Budget[] = budgetRows
    .map((row) => ({
      id: row.id,
      category_id: row.category_id,
      category_name: row.category_id
        ? categoryMap.get(row.category_id) ?? null
        : null,
      name: row.name,
      amount: Number(row.amount || 0),
      currency_code: row.currency_code?.trim() || "PHP",
      period: isBudgetPeriod(row.period)
        ? row.period
        : "monthly",
      start_date: row.start_date,
      end_date: row.end_date,
      alert_threshold: Number(row.alert_threshold || 80),
      is_active: Boolean(row.is_active),
      created_at: row.created_at,
      spent: calculateSpent(row, receiptRows, todayKey),
    }))
    .sort((a, b) => {
      if (a.is_active !== b.is_active) {
        return a.is_active ? -1 : 1;
      }

      return (b.created_at ?? "").localeCompare(
        a.created_at ?? ""
      );
    });

  const activeBudgets = budgets.filter(
    (budget) => budget.is_active
  );

  const summaryCurrency =
    activeBudgets.find(
      (budget) => budget.currency_code === "PHP"
    )?.currency_code ??
    activeBudgets[0]?.currency_code ??
    "PHP";

  const summaryBudgets = activeBudgets.filter(
    (budget) => budget.currency_code === summaryCurrency
  );

  const totalAllocated = summaryBudgets.reduce(
    (total, budget) => total + budget.amount,
    0
  );

  const totalSpent = summaryBudgets.reduce(
    (total, budget) => total + budget.spent,
    0
  );

  const summary: BudgetSummary = {
    totalAllocated,
    totalSpent,
    remaining: Math.max(totalAllocated - totalSpent, 0),
    activeCount: activeBudgets.length,
    usagePercent:
      totalAllocated > 0
        ? (totalSpent / totalAllocated) * 100
        : 0,
    currencyCode: summaryCurrency,
  };

  const loadError =
    budgetsResult.error?.message ||
    receiptError ||
    null;

  return (
    <BudgetClient
      initialBudgets={budgets}
      categories={categories}
      summary={summary}
      loadError={loadError}
    />
  );
}

export default function BudgetPage() {
  return (
    <Suspense fallback={<BudgetsSkeleton />}>
      <BudgetPageContent />
    </Suspense>
  );
}
