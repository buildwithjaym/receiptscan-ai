"use client";

import type { ExpenseFilters } from "./types";
import { RotateCcw } from "lucide-react";

type Props = {
  filters: ExpenseFilters;
  categories: { id: string; name: string }[];
  onChange: (filters: ExpenseFilters) => void;
  onReset: () => void;
};

export default function ExpenseFiltersPanel({
  filters,
  categories,
  onChange,
  onReset,
}: Props) {
  function update<K extends keyof ExpenseFilters>(
    key: K,
    value: ExpenseFilters[K]
  ) {
    onChange({ ...filters, [key]: value });
  }

  const fieldClass =
    "min-h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm text-neutral-800 outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/5";

  return (
    <section
      aria-label="Expense filters"
      className="grid min-w-0 grid-cols-1 gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:grid-cols-2 xl:grid-cols-5"
    >
      <div className="min-w-0">
        <label
          htmlFor="expense-category-filter"
          className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-neutral-400"
        >
          Category
        </label>
        <select
          id="expense-category-filter"
          value={filters.category}
          onChange={(event) => update("category", event.target.value)}
          className={fieldClass}
        >
          <option value="all">All categories</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <div className="min-w-0">
        <label
          htmlFor="expense-verification-filter"
          className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-neutral-400"
        >
          Verification
        </label>
        <select
          id="expense-verification-filter"
          value={filters.verification}
          onChange={(event) => update("verification", event.target.value)}
          className={fieldClass}
        >
          <option value="all">All statuses</option>
          <option value="verified">Verified</option>
          <option value="unverified">Unverified</option>
          <option value="needs_review">Needs review</option>
        </select>
      </div>

      <div className="min-w-0">
        <label
          htmlFor="expense-start-date"
          className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-neutral-400"
        >
          From date
        </label>
        <input
          id="expense-start-date"
          type="date"
          value={filters.startDate}
          onChange={(event) => update("startDate", event.target.value)}
          className={fieldClass}
        />
      </div>

      <div className="min-w-0">
        <label
          htmlFor="expense-end-date"
          className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-neutral-400"
        >
          To date
        </label>
        <input
          id="expense-end-date"
          type="date"
          value={filters.endDate}
          min={filters.startDate || undefined}
          onChange={(event) => update("endDate", event.target.value)}
          className={fieldClass}
        />
      </div>

      <div className="min-w-0">
        <label
          htmlFor="expense-sort"
          className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-neutral-400"
        >
          Sort by
        </label>
        <select
          id="expense-sort"
          value={filters.sort}
          onChange={(event) =>
            update("sort", event.target.value as ExpenseFilters["sort"])
          }
          className={fieldClass}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="highest">Highest amount</option>
          <option value="lowest">Lowest amount</option>
        </select>
      </div>

      <div className="sm:col-span-2 xl:col-span-5">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-3 text-xs font-semibold text-neutral-500 transition hover:bg-neutral-50 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 sm:w-auto"
        >
          <RotateCcw size={14} />
          Reset all filters
        </button>
      </div>
    </section>
  );
}
