
import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

import DashboardHeader from "@/components/users/dashboard/dashboard-header";
import DashboardStats from "@/components/users/dashboard/dashboard-stats";
import ScannerPromo from "@/components/users/dashboard/scanner-promo";
import RecentReceipts, {
  type RecentReceipt,
} from "@/components/users/dashboard/recent-receipts";

import {
  ArrowRight,
  PiggyBank,
  Wallet,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Dashboard",
  description:
    "Manage your receipts, monitor expenses, and track your budgets with ReceiptScan AI.",
  robots: {
    index: false,
    follow: false,
  },
};

function formatCurrency(amount: number, code: string) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: code,
    maximumFractionDigits: 2,
  }).format(amount);
}

function DashboardFallback() {
  return (
    <div className="space-y-7 animate-pulse">
      <div className="h-16 w-full rounded-2xl bg-neutral-100" />
      <div className="h-44 w-full rounded-2xl bg-neutral-100" />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-28 rounded-2xl bg-neutral-100"
          />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <div className="h-56 rounded-2xl bg-neutral-100" />
        <div className="h-56 rounded-2xl bg-neutral-100" />
      </div>

      <div className="h-64 rounded-2xl bg-neutral-100" />
    </div>
  );
}

async function DashboardContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/auth/login");
  }

  const currentDate = new Date();

  const monthPrefix = [
    currentDate.getFullYear(),
    String(currentDate.getMonth() + 1).padStart(2, "0"),
  ].join("-");

  const [
    profileResult,
    countResult,
    receiptsResult,
    recentResult,
    budgetsResult,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("full_name, email")
      .eq("id", user.id)
      .maybeSingle(),

    supabase
      .from("receipts")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id),

    supabase
      .from("receipts")
      .select("total_amount, currency_code, receipt_date")
      .eq("user_id", user.id)
      .eq("currency_code", "PHP"),

    supabase
      .from("receipts")
      .select(
        "id, merchant_name, receipt_date, total_amount, currency_code, extraction_status, verification_status"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(5),

    supabase
      .from("budgets")
      .select("amount, currency_code")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .eq("currency_code", "PHP"),
  ]);

  const errors = [
    profileResult.error,
    countResult.error,
    receiptsResult.error,
    recentResult.error,
    budgetsResult.error,
  ].filter(Boolean);

  if (errors.length > 0) {
    
const queryResults = [
  { name: "Profile", error: profileResult.error },
  { name: "Receipt count", error: countResult.error },
  { name: "Receipts", error: receiptsResult.error },
  { name: "Recent receipts", error: recentResult.error },
  { name: "Budgets", error: budgetsResult.error },
];

for (const result of queryResults) {
  if (result.error) {
    console.warn(`[Dashboard] ${result.name} query failed:`, {
      message: result.error.message,
      code: result.error.code,
      details: result.error.details,
      hint: result.error.hint,
    });
  }
}

  }

  const profile = profileResult.data;
  const receipts = receiptsResult.data ?? [];
  const budgets = budgetsResult.data ?? [];

  const recentReceipts =
    (recentResult.data ?? []) as RecentReceipt[];

  const firstName =
    profile?.full_name?.trim().split(/\s+/)[0] || "there";

  const totalReceipts = countResult.count ?? 0;

  const totalExpenses = receipts.reduce(
    (total, receipt) =>
      total + Number(receipt.total_amount || 0),
    0
  );

  const monthlyExpenses = receipts.reduce(
    (total, receipt) => {
      if (
        !receipt.receipt_date ||
        !receipt.receipt_date.startsWith(monthPrefix)
      ) {
        return total;
      }

      return total + Number(receipt.total_amount || 0);
    },
    0
  );

  const totalBudget = budgets.reduce(
    (total, budget) =>
      total + Number(budget.amount || 0),
    0
  );

  const budgetUsed =
    totalBudget > 0
      ? Math.min((monthlyExpenses / totalBudget) * 100, 100)
      : 0;

  const budgetRemaining = Math.max(
    totalBudget - monthlyExpenses,
    0
  );

  const verifiedCount = recentReceipts.filter(
    (receipt) => receipt.verification_status === "verified"
  ).length;

  return (
    <main className="min-h-full text-neutral-950">
      <div className="mx-auto w-full max-w-[1600px] space-y-7 sm:space-y-9">

        <DashboardHeader
          fullName={firstName}
          email={profile?.email || user.email}
        />

        <ScannerPromo />

        <DashboardStats
          totalReceipts={totalReceipts}
          totalExpenses={totalExpenses}
          monthlyExpenses={monthlyExpenses}
          activeBudgets={budgets.length}
          currencyCode="PHP"
        />

        <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">

          <article className="group rounded-2xl border border-neutral-200 bg-white p-5 transition-all duration-300 hover:border-neutral-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.035)] sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold tracking-tight">
                  Budget overview
                </h2>

                <p className="mt-1 text-xs text-neutral-500">
                  Your active monthly budget allocation.
                </p>
              </div>

              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-800">
                <PiggyBank size={19} />
              </span>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-4">
              <div className="min-w-0">
                <p className="text-[11px] text-neutral-400">
                  Total budget
                </p>

                <p className="mt-2 break-words text-xl font-bold tracking-tight">
                  {formatCurrency(totalBudget, "PHP")}
                </p>
              </div>

              <div className="min-w-0">
                <p className="text-[11px] text-neutral-400">
                  Remaining
                </p>

                <p className="mt-2 break-words text-xl font-bold tracking-tight">
                  {formatCurrency(budgetRemaining, "PHP")}
                </p>
              </div>
            </div>

            <div
              className="mt-6 h-2 overflow-hidden rounded-full bg-neutral-100"
              role="progressbar"
              aria-label="Monthly budget usage"
              aria-valuenow={Math.round(budgetUsed)}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-neutral-950 transition-all duration-700"
                style={{ width: `${budgetUsed}%` }}
              />
            </div>

            <div className="mt-3 flex justify-between gap-2 text-[11px] text-neutral-400">
              <span>Monthly spending</span>

              <span className="font-semibold text-neutral-700">
                {Math.round(budgetUsed)}% used
              </span>
            </div>

            <Link
              href="/users/budget"
              className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 transition hover:text-black"
            >
              Manage budgets
              <ArrowRight size={14} />
            </Link>
          </article>

          <article className="group rounded-2xl border border-neutral-200 bg-white p-5 transition-all duration-300 hover:border-neutral-300 hover:shadow-[0_8px_30px_rgba(0,0,0,0.035)] sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold tracking-tight">
                  Receipt activity
                </h2>

                <p className="mt-1 text-xs text-neutral-500">
                  A quick look at your latest records.
                </p>
              </div>

              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-800">
                <Wallet size={19} />
              </span>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-4">
              <div>
                <p className="text-[11px] text-neutral-400">
                  Total saved
                </p>

                <p className="mt-2 text-2xl font-bold tracking-tight">
                  {totalReceipts.toLocaleString("en-PH")}
                </p>
              </div>

              <div>
                <p className="text-[11px] text-neutral-400">
                  Recently verified
                </p>

                <p className="mt-2 text-2xl font-bold tracking-tight">
                  {verifiedCount}
                  <span className="ml-1 text-[10px] font-normal text-neutral-400">
                    of {recentReceipts.length} latest
                  </span>
                </p>
              </div>
            </div>

            <p className="mt-5 text-xs leading-6 text-neutral-500">
              Verified receipts are those you have reviewed and
              confirmed. Keep your purchase records accurate by
              reviewing your recent transactions.
            </p>

            <Link
              href="/users/history"
              className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-neutral-700 transition hover:text-black"
            >
              Review receipts
              <ArrowRight size={14} />
            </Link>
          </article>
        </section>

        <RecentReceipts receipts={recentReceipts} />

        <footer className="flex flex-col gap-2 border-t border-neutral-200 pt-5 text-[11px] text-neutral-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 ReceiptScan AI. All rights reserved.</p>
          <p>Scan. Organize. Understand.</p>
        </footer>
      </div>
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <DashboardContent />
    </Suspense>
  );
}
