
import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import ExpensesClient from "@/components/users/expenses/expenses-client";
import type { Expense } from "@/components/users/expenses/types";

export const metadata: Metadata = {
  title: "Expenses",
  description: "View, manage, and organize all your recorded expenses.",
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

const PAGE_SIZE = 1000;

const RECEIPT_COLUMNS = [
  "id",
  "category_id",
  "merchant_name",
  "merchant_address",
  "receipt_number",
  "receipt_date",
  "currency_code",
  "subtotal",
  "tax_amount",
  "discount_amount",
  "total_amount",
  "payment_method",
  "image_path",
  "source",
  "extraction_status",
  "verification_status",
  "notes",
  "created_at",
  "updated_at",
].join(", ");

function getCurrentMonthKey() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;

  return `${year}-${month}`;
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

  // Retrieve every receipt belonging to the authenticated user.
  // Pagination prevents the default Supabase row limit from
  // hiding older expense records.

  const receiptRows: ReceiptRow[] = [];

  let from = 0;
  let hasMore = true;
  let receiptError: string | null = null;

  while (hasMore) {
    const { data, error } = await supabase
      .from("receipts")
      .select(RECEIPT_COLUMNS)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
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

  if (receiptError) {
    console.error("Load all expenses error:", receiptError);
  }

  // Retrieve categories separately.
  const { data: categoryData, error: categoryError } =
    await supabase
      .from("categories")
      .select("id, name, icon, is_system")
      .or(`is_system.eq.true,user_id.eq.${user.id}`)
      .order("name", { ascending: true });

  if (categoryError) {
    console.error(
      "Load expense categories error:",
      categoryError.message
    );
  }

  const categories = (categoryData ?? []) as Category[];

  const categoryMap = new Map<string, string>(
    categories.map((category) => [
      category.id,
      category.name,
    ])
  );

  // Attach category names to all receipt transactions.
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
      initialMonth={getCurrentMonthKey()}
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
