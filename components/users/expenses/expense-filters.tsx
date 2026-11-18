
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
    "h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-xs text-neutral-800 outline-none focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/5";

  return (
    <section className="grid grid-cols-1 gap-4 rounded-2xl border border-neutral-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-5">
      <div>
        <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
          Category
        </label>
        <select
          value={filters.category}
          onChange={(e) => update("category", e.target.value)}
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

      <div>
        <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
          Verification
        </label>
        <select
          value={filters.verification}
          onChange={(e) => update("verification", e.target.value)}
          className={fieldClass}
        >
          <option value="all">All statuses</option>
          <option value="verified">Verified</option>
          <option value="unverified">Unverified</option>
          <option value="needs_review">Needs review</option>
        </select>
      </div>

      <div>
        <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
          From date
        </label>
        <input
          type="date"
          value={filters.startDate}
          onChange={(e) => update("startDate", e.target.value)}
          className={fieldClass}
        />
      </div>

      <div>
        <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
          To date
        </label>
        <input
          type="date"
          value={filters.endDate}
          min={filters.startDate || undefined}
          onChange={(e) => update("endDate", e.target.value)}
          className={fieldClass}
        />
      </div>

      <div>
        <label className="mb-2 block text-[10px] font-bold uppercase tracking-wider text-neutral-400">
          Sort by
        </label>
        <select
          value={filters.sort}
          onChange={(e) =>
            update("sort", e.target.value as ExpenseFilters["sort"])
          }
          className={fieldClass}
        >
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="highest">Highest amount</option>
          <option value="lowest">Lowest amount</option>
        </select>
      </div>

      <div className="sm:col-span-2 lg:col-span-5">
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-500 transition hover:text-neutral-950"
        >
          <RotateCcw size={14} />
          Reset all filters
        </button>
      </div>
    </section>
  );
}
