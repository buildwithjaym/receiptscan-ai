
import { Suspense } from "react";
import { connection } from "next/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import HistoryClient from "@/components/users/history/history-client";

import type {
  HistoryReceipt,
  HistoryCategory,
  HistoryReceiptItem,
} from "@/components/users/history/types";

export const metadata: Metadata = {
  title: "Receipt History",
  description: "View and organize your saved receipts.",
  robots: {
    index: false,
    follow: false,
  },
};

function getMonthKey() {
  const now = new Date();

  return `${now.getFullYear()}-${String(
    now.getMonth() + 1
  ).padStart(2, "0")}`;
}

function HistorySkeleton() {
  return (
    <main className="min-w-0 space-y-6 pb-28">
      <div className="space-y-3">
        <div className="h-3 w-32 animate-pulse rounded bg-neutral-100" />
        <div className="h-8 w-48 animate-pulse rounded bg-neutral-100" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded bg-neutral-100" />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-28 animate-pulse rounded-2xl bg-neutral-100"
          />
        ))}
      </div>

      <div className="h-16 animate-pulse rounded-2xl bg-neutral-100" />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-40 animate-pulse rounded-2xl bg-neutral-100"
          />
        ))}
      </div>
    </main>
  );
}

async function HistoryContent() {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/auth/login");
  }

  const [receiptsResult, categoriesResult] = await Promise.all([
    supabase
      .from("receipts")
      .select(`
        id,
        user_id,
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
        notes,
        created_at,
        updated_at
      `, { count: "exact" })
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),

    supabase
      .from("categories")
      .select("id, name, icon")
      .or(`is_system.eq.true,user_id.eq.${user.id}`)
      .order("name", { ascending: true }),
  ]);

  if (receiptsResult.error) {
    console.error(
      "[History] Receipt query failed:",
      receiptsResult.error.message
    );
  }

  if (categoriesResult.error) {
    console.error(
      "[History] Category query failed:",
      categoriesResult.error.message
    );
  }

  const receipts = receiptsResult.data ?? [];
  const categories = (categoriesResult.data ?? []) as HistoryCategory[];

  const receiptIds = receipts.map((receipt) => receipt.id);

  let receiptItems: HistoryReceiptItem[] = [];

  if (receiptIds.length > 0) {
    const { data, error } = await supabase
      .from("receipt_items")
      .select(
        "id, receipt_id, item_name, quantity, unit_price, total_price"
      )
      .in("receipt_id", receiptIds)
      .order("created_at", { ascending: true });

    if (error) {
      console.error(
        "[History] Receipt items query failed:",
        error.message
      );
    } else {
      receiptItems = (data ?? []) as HistoryReceiptItem[];
    }
  }

  const itemsMap = new Map<string, HistoryReceiptItem[]>();

  for (const item of receiptItems) {
    const existing = itemsMap.get(item.receipt_id) ?? [];
    existing.push(item);
    itemsMap.set(item.receipt_id, existing);
  }

  const categoryMap = new Map(
    categories.map((category) => [category.id, category.name])
  );

  const imageResults = await Promise.all(
    receipts.map(async (receipt) => {
      if (!receipt.image_path) {
        return [receipt.id, null] as const;
      }

      const { data, error } = await supabase.storage
        .from("receipt-images")
        .createSignedUrl(receipt.image_path, 3600);

      if (error) {
        console.error(
          "[History] Image URL error:",
          error.message
        );

        return [receipt.id, null] as const;
      }

      return [receipt.id, data.signedUrl] as const;
    })
  );

  const imageMap = new Map(imageResults);

  const initialReceipts: HistoryReceipt[] = receipts.map((receipt) => ({
    ...receipt,
    category_name: receipt.category_id
      ? categoryMap.get(receipt.category_id) ?? null
      : null,
    items: itemsMap.get(receipt.id) ?? [],
    image_url: imageMap.get(receipt.id) ?? null,
  })) as HistoryReceipt[];

  const currentMonth = getMonthKey();

  return (
    <HistoryClient
      initialReceipts={initialReceipts}
      categories={categories}
      initialMonth={currentMonth}
      totalReceipts={receiptsResult.count ?? receipts.length}
    />
  );
}

export default function HistoryPage() {
  return (
    <Suspense fallback={<HistorySkeleton />}>
      <HistoryContent />
    </Suspense>
  );
}
