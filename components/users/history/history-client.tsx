
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  ReceiptText,
  Wallet,
  CalendarDays,
  ArrowUpDown,
  ChevronRight,
  SlidersHorizontal,
  X,
  Package,
} from "lucide-react";

import type {
  HistoryReceipt,
  HistoryCategory,
} from "./types";

import ReceiptModal from "./receipt-modal";

type Props = {
  initialReceipts: HistoryReceipt[];
  categories: HistoryCategory[];
  initialMonth: string;
  totalReceipts: number;
};

type SortOption = "newest" | "oldest" | "highest" | "lowest";

function formatCurrency(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: /^[A-Z]{3}$/.test(currency) ? currency : "PHP",
    }).format(Number(amount) || 0);
  } catch {
    return `${currency} ${(Number(amount) || 0).toFixed(2)}`;
  }
}

function formatDate(date: string | null) {
  if (!date) return "Date unavailable";

  const parsed = new Date(`${date.slice(0, 10)}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return "Date unavailable";

  return parsed.toLocaleDateString("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function HistoryClient({
  initialReceipts,
  categories,
  initialMonth,
  totalReceipts,
}: Props) {
  const [receipts] = useState(initialReceipts);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [monthFilter, setMonthFilter] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");
  const [selectedReceipt, setSelectedReceipt] =
    useState<HistoryReceipt | null>(null);

 const summary = useMemo(() => {
  const spending = new Map<string, number>();

  for (const receipt of receipts) {
    const currency = receipt.currency_code || "PHP";

    spending.set(
      currency,
      (spending.get(currency) ?? 0) +
        Number(receipt.total_amount || 0)
    );
  }

  const totalSpent = Array.from(spending.entries())
    .map(([currency, amount]) => formatCurrency(amount, currency))
    .join(" · ");

  const monthlyReceipts = receipts.filter(
    (receipt) => receipt.receipt_date?.slice(0, 7) === initialMonth
  ).length;

  return {
    totalSpent: totalSpent || "No spending recorded",
    monthlyReceipts,
  };
}, [receipts, initialMonth]);

  const filteredReceipts = useMemo(() => {
    const query = search.trim().toLowerCase();

    const filtered = receipts.filter((receipt) => {
      const matchesSearch =
        !query ||
        [
          receipt.merchant_name,
          receipt.merchant_address,
          receipt.receipt_number,
          receipt.notes,
          ...receipt.items.map((item) => item.item_name),
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));

      const matchesCategory =
        categoryFilter === "all" ||
        receipt.category_id === categoryFilter;

      const matchesMonth =
        !monthFilter ||
        receipt.receipt_date?.startsWith(monthFilter);

      return matchesSearch && matchesCategory && matchesMonth;
    });

    return filtered.sort((a, b) => {
      switch (sort) {
        case "oldest":
          return (a.receipt_date ?? "").localeCompare(
            b.receipt_date ?? ""
          );
        case "highest":
          return Number(b.total_amount) - Number(a.total_amount);
        case "lowest":
          return Number(a.total_amount) - Number(b.total_amount);
        default:
          return (b.receipt_date ?? "").localeCompare(
            a.receipt_date ?? ""
          );
      }
    });
  }, [receipts, search, categoryFilter, monthFilter, sort]);

  const hasFilters =
    search.trim() !== "" ||
    categoryFilter !== "all" ||
    monthFilter !== "";

  function clearFilters() {
    setSearch("");
    setCategoryFilter("all");
    setMonthFilter("");
    setSort("newest");
  }

  return (
    <main className="min-w-0 space-y-6 pb-[calc(8rem+env(safe-area-inset-bottom))] sm:space-y-8">

      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400">
            <ReceiptText size={14} />
            Transaction management
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            Receipt history
          </h1>

          <p className="mt-2 max-w-lg text-sm leading-6 text-neutral-500">
            All your saved receipts, organized in one place.
            Open any receipt to view its complete transaction.
          </p>
        </div>

        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-2 text-[10px] font-semibold text-neutral-600">
          <span className="size-2 rounded-full bg-emerald-500" />
          {totalReceipts} saved receipts
        </span>
      </header>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">

        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-neutral-500">
              Total receipts
            </span>
            <span className="flex size-9 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
              <ReceiptText size={17} />
            </span>
          </div>

          <p className="mt-4 text-2xl font-bold tracking-tight text-neutral-950">
            {totalReceipts.toLocaleString("en-PH")}
          </p>

          <p className="mt-1 text-[10px] text-neutral-400">
            All saved transactions
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-neutral-500">
              Total recorded spending
            </span>
            <span className="flex size-9 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
              <Wallet size={17} />
            </span>
          </div>

         <p className="mt-4 break-words text-xl font-bold tracking-tight text-neutral-950">
  {summary.totalSpent}
</p>

<p className="mt-1 text-[10px] text-neutral-400">
  Grouped by currency
</p>

          <p className="mt-1 text-[10px] text-neutral-400">
            Based on loaded receipts
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-neutral-500">
              This month
            </span>
            <span className="flex size-9 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700">
              <CalendarDays size={17} />
            </span>
          </div>

          <p className="mt-4 text-2xl font-bold tracking-tight text-neutral-950">
            {summary.monthlyReceipts}
          </p>

          <p className="mt-1 text-[10px] text-neutral-400">
            Receipts recorded this month
          </p>
        </div>

      </section>

      <section className="space-y-4">

        <div>
          <h2 className="text-sm font-bold text-neutral-950">
            Your transactions
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            Search and open your saved digital receipts.
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-3 shadow-sm sm:p-4">

          <div className="relative">
            <Search
              size={17}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search merchant, item or receipt number..."
              className="h-12 w-full rounded-xl border border-neutral-200 bg-neutral-50 pl-10 pr-10 text-xs outline-none transition focus:border-neutral-950 focus:bg-white"
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-neutral-400 hover:bg-neutral-200"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">

            <label className="relative">
              <SlidersHorizontal
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
              />

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="h-11 w-full appearance-none rounded-xl border border-neutral-200 bg-white pl-9 pr-3 text-xs font-medium outline-none focus:border-neutral-950"
              >
                <option value="all">All categories</option>

                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="relative">
              <CalendarDays
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
              />

              <input
                type="month"
                value={monthFilter}
                onChange={(event) => setMonthFilter(event.target.value)}
                className="h-11 w-full rounded-xl border border-neutral-200 bg-white pl-9 pr-3 text-xs outline-none focus:border-neutral-950"
              />
            </label>

            <label className="relative">
              <ArrowUpDown
                size={14}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
              />

              <select
                value={sort}
                onChange={(event) =>
                  setSort(event.target.value as SortOption)
                }
                className="h-11 w-full appearance-none rounded-xl border border-neutral-200 bg-white pl-9 pr-3 text-xs font-medium outline-none focus:border-neutral-950"
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="highest">Highest amount</option>
                <option value="lowest">Lowest amount</option>
              </select>
            </label>

          </div>

          {hasFilters && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={clearFilters}
                className="text-[11px] font-semibold text-neutral-500 transition hover:text-neutral-950"
              >
                Clear filters
              </button>
            </div>
          )}

        </div>

        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold text-neutral-700">
            {filteredReceipts.length} transactions
          </p>

          <p className="text-[10px] text-neutral-400">
            Select a receipt to view
          </p>
        </div>

        {filteredReceipts.length > 0 ? (

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">

            {filteredReceipts.map((receipt) => (

              <button
                key={receipt.id}
                type="button"
                onClick={() => setSelectedReceipt(receipt)}
                className="group min-w-0 rounded-2xl border border-neutral-200 bg-white p-4 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-neutral-400 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
              >

                <div className="flex items-start justify-between gap-3">

                  <div className="flex min-w-0 items-center gap-3">

                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700 transition group-hover:bg-neutral-950 group-hover:text-white">
                      <ReceiptText size={19} />
                    </span>

                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-bold text-neutral-950">
                        {receipt.merchant_name || "Unknown merchant"}
                      </h3>

                      <p className="mt-1 truncate text-[10px] text-neutral-500">
                        {formatDate(receipt.receipt_date)}
                      </p>
                    </div>

                  </div>

                  <ChevronRight
                    size={17}
                    className="mt-1 shrink-0 text-neutral-300 transition group-hover:translate-x-1 group-hover:text-neutral-950"
                  />

                </div>

                <div className="my-4 border-t border-dashed border-neutral-200" />

                <div className="flex items-end justify-between gap-2">

                  <div className="min-w-0">
                    <p className="text-[10px] text-neutral-400">
                      {receipt.category_name || "Uncategorized"}
                    </p>

                    <p className="mt-1 truncate text-[10px] text-neutral-500">
                      {receipt.items.length} purchased items
                    </p>
                  </div>

                  <p className="shrink-0 text-base font-bold tracking-tight text-neutral-950">
                    {formatCurrency(
                      Number(receipt.total_amount),
                      receipt.currency_code
                    )}
                  </p>

                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span className="text-[9px] font-medium uppercase tracking-wider text-neutral-400">
                    Digital receipt
                  </span>

                  <span className="text-[10px] font-semibold text-neutral-600 transition group-hover:text-neutral-950">
                    View receipt
                  </span>
                </div>

              </button>

            ))}

          </div>

        ) : (

          <div className="rounded-2xl border border-dashed border-neutral-300 bg-white px-5 py-14 text-center">

            <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-500">
              {search || hasFilters ? (
                <Search size={23} />
              ) : (
                <Package size={23} />
              )}
            </span>

            <h3 className="mt-4 text-sm font-bold text-neutral-950">
              {hasFilters
                ? "No matching receipts"
                : "No receipts yet"}
            </h3>

            <p className="mx-auto mt-2 max-w-xs text-xs leading-5 text-neutral-500">
              {hasFilters
                ? "Try changing your search or filters to find your receipts."
                : "Your saved receipts will appear here after you scan or add an expense."}
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 rounded-xl bg-neutral-950 px-5 py-3 text-xs font-bold text-white transition hover:bg-neutral-800"
              >
                Clear filters
              </button>
            )}

          </div>

        )}

      </section>

      <ReceiptModal
        receipt={selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
      />

    </main>
  );
}
