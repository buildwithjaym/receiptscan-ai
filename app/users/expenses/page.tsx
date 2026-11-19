
import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import ExpensesClient from "@/components/users/expenses/expenses-client";
import type { Expense } from "@/components/users/expenses/types";

export const metadata: Metadata = {
  title: "Expenses",
  description: "Manage, review, and organize your expenses.",
  robots: {
    index: false,
    follow: false,
  },
};

type Category = {
  id: string;
  name: string;
  icon: string | null;
  is_system: boolean;
};

type ReceiptRow = Omit<Expense, "category_name"> & {
  category_id: string | null;
};

function getCurrentMonthKey() {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
  ].join("-");
}

function getMonthRange(monthKey: string) {
  const [year, month] = monthKey.split("-").map(Number);
  const lastDay = new Date(year, month, 0).getDate();

  return {
    start: `${monthKey}-01`,
    end: `${monthKey}-${String(lastDay).padStart(2, "0")}`,
  };
}

function ExpensesPageSkeleton() {
  return (
    <main className="min-w-0 space-y-6 pb-[calc(8rem+env(safe-area-inset-bottom))]">
      <div className="space-y-3">
        <div className="h-3 w-36 animate-pulse rounded bg-neutral-100" />
        <div className="h-8 w-44 animate-pulse rounded bg-neutral-100" />
        <div className="h-4 w-full max-w-md animate-pulse rounded bg-neutral-100" />
        <div className="h-12 w-full max-w-xs animate-pulse rounded-xl bg-neutral-100" />
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-32 animate-pulse rounded-2xl border border-neutral-100 bg-neutral-50"
          />
        ))}
      </div>

      <div className="h-[470px] animate-pulse rounded-2xl border border-neutral-100 bg-neutral-50" />
      <div className="h-72 animate-pulse rounded-2xl border border-neutral-100 bg-neutral-50" />
    </main>
  );
}

async function ExpensesPageContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/auth/login");
  }

  const initialMonth = getCurrentMonthKey();
  const { start, end } = getMonthRange(initialMonth);

  const [receiptsResult, categoriesResult] = await Promise.all([
    supabase
      .from("receipts")
      .select(
        `
          id,
          category_id,
          merchant_name,
          merchant_address,
          receipt_number,
          receipt_date,
          currency_code,
          subtotal,
          tax_amount,
          discount_amount,
          total_amount,
          payment_method,
          image_path,
          source,
          extraction_status,
          verification_status,
          notes,
          created_at,
          updated_at
        `
      )
      .eq("user_id", user.id)
      .gte("receipt_date", start)
      .lte("receipt_date", end)
      .order("receipt_date", { ascending: false }),

    supabase
      .from("categories")
      .select("id, name, icon, is_system")
      .or(`is_system.eq.true,user_id.eq.${user.id}`)
      .order("name", { ascending: true }),
  ]);

  if (receiptsResult.error) {
    console.error(
      "Expenses query error:",
      receiptsResult.error.message
    );
  }

  if (categoriesResult.error) {
    console.error(
      "Categories query error:",
      categoriesResult.error.message
    );
  }

  const categories = (
    categoriesResult.data ?? []
  ) as Category[];

  const categoryMap = new Map<string, string>(
    categories.map((category) => [
      category.id,
      category.name,
    ])
  );

  const receiptRows = (
    receiptsResult.data ?? []
  ) as unknown as ReceiptRow[];

  const initialExpenses: Expense[] = receiptRows.map(
    (receipt) => ({
      ...receipt,
      category_name: receipt.category_id
        ? categoryMap.get(receipt.category_id) ?? null
        : null,
    })
  );

  return (
    <ExpensesClient
      initialExpenses={initialExpenses}
      categories={categories}
      initialMonth={initialMonth}
    />
  );
}

export default function ExpensesPage() {
  return (
    <Suspense fallback={<ExpensesPageSkeleton />}>
      <ExpensesPageContent />
    </Suspense>
  );
}
