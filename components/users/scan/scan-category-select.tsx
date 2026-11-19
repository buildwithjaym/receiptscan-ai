
"use client";

type Category = {
  id: string;
  name: string;
  icon: string | null;
};

type Props = {
  categories: Category[];
  value: string;
  onChange: (value: string) => void;
};

export default function ScanCategorySelect({
  categories,
  value,
  onChange,
}: Props) {
  return (
    <div className="space-y-2">
      <label htmlFor="scan-category" className="text-xs font-semibold">
        Expense category
      </label>

      <select
        id="scan-category"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none transition focus:border-neutral-950 focus:ring-2 focus:ring-neutral-950/5"
      >
        <option value="">Select category</option>

        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>
    </div>
  );
}
