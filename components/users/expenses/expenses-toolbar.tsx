"use client";

import { CalendarDays, Search, SlidersHorizontal, X } from "lucide-react";

type Props = {
  search: string;
  onSearchChange: (value: string) => void;
  onToggleFilters: () => void;
  showFilters: boolean;
  onClear: () => void;
};

export default function ExpensesToolbar({
  search,
  onSearchChange,
  onToggleFilters,
  showFilters,
  onClear,
}: Props) {
  return (
    <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative min-w-0 flex-1">
        <Search
          size={17}
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
        />

        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search merchant, category, or receipt..."
          aria-label="Search expenses"
          className="h-12 w-full rounded-xl border border-neutral-200 bg-white pl-11 pr-11 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/5"
        />

        {search && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950"
          >
            <X size={16} />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex">
        <button
          type="button"
          onClick={onToggleFilters}
          aria-expanded={showFilters}
          className={`inline-flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2 ${
            showFilters
              ? "border-neutral-950 bg-neutral-950 text-white"
              : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
          }`}
        >
          <SlidersHorizontal size={16} className="shrink-0" />
          Filters
        </button>

        <button
          type="button"
          onClick={() => {
            document.getElementById("expenses-calendar")?.scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }}
          className="inline-flex min-h-12 min-w-0 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-950 focus-visible:ring-offset-2"
        >
          <CalendarDays size={16} className="shrink-0" />
          Calendar
        </button>
      </div>
    </div>
  );
}
