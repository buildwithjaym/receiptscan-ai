
"use client";

import {
  Search,
  SlidersHorizontal,
  CalendarDays,
  X,
} from "lucide-react";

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
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <Search
          size={17}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400"
        />

        <input
          type="search"
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search merchant or receipt..."
          className="h-12 w-full rounded-xl border border-neutral-200 bg-white pl-11 pr-10 text-sm outline-none transition placeholder:text-neutral-400 focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/5"
        />

        {search && (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-950"
          >
            <X size={15} />
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 sm:flex">
        <button
          type="button"
          onClick={onToggleFilters}
          aria-expanded={showFilters}
          className={`inline-flex h-12 items-center justify-center gap-2 rounded-xl border px-4 text-xs font-semibold transition ${
            showFilters
              ? "border-neutral-950 bg-neutral-950 text-white"
              : "border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-50"
          }`}
        >
          <SlidersHorizontal size={16} />
          Filters
        </button>

        <button
          type="button"
          onClick={() => {
            document.getElementById("expenses-calendar")?.scrollIntoView({
              behavior: "smooth",
              block: "center",
            });
          }}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 text-xs font-semibold text-neutral-700 transition hover:bg-neutral-50"
        >
          <CalendarDays size={16} />
          Calendar
        </button>
      </div>
    </div>
  );
}
