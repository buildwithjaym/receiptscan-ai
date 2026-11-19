
"use client";

import { Plus, Trash2, Package, Calculator } from "lucide-react";

export type ScanReceiptItem = {
  id: string;
  item_name: string;
  quantity: string;
  unit_price: string;
  total_price: string;
};

type Props = {
  items: ScanReceiptItem[];
  onChange: (items: ScanReceiptItem[]) => void;
  currencyCode?: string;
  disabled?: boolean;
};

export default function ScanReceiptItems({
  items,
  onChange,
  currencyCode = "PHP",
  disabled = false,
}: Props) {
  function updateItem(
    id: string,
    key: keyof ScanReceiptItem,
    value: string
  ) {
    onChange(
      items.map((item) => {
        if (item.id !== id) return item;

        const updated = { ...item, [key]: value };

        if (key === "quantity" || key === "unit_price") {
          const quantity = Number(updated.quantity);
          const unitPrice = Number(updated.unit_price);

          updated.total_price =
            Number.isFinite(quantity) &&
            Number.isFinite(unitPrice) &&
            quantity >= 0 &&
            unitPrice >= 0
              ? (quantity * unitPrice).toFixed(2)
              : "";
        }

        return updated;
      })
    );
  }

  function addItem() {
    onChange([
      ...items,
      {
        id: crypto.randomUUID(),
        item_name: "",
        quantity: "1",
        unit_price: "0.00",
        total_price: "0.00",
      },
    ]);
  }

  function removeItem(id: string) {
    onChange(items.filter((item) => item.id !== id));
  }

  const itemTotal = items.reduce(
    (total, item) => total + (Number(item.total_price) || 0),
    0
  );

  const currencyFormatter = new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: currencyCode,
  });

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-neutral-100">
            <Package size={19} className="text-neutral-700" />
          </span>

          <div>
            <h2 className="text-sm font-bold text-neutral-950">
              Receipt items
            </h2>
            <p className="mt-1 text-[11px] text-neutral-500">
              Review each purchased product.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={addItem}
          disabled={disabled}
          className="inline-flex min-h-9 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 text-[11px] font-semibold text-neutral-700 transition-all duration-200 hover:border-neutral-950 hover:bg-neutral-950 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={14} />
          Add item
        </button>
      </div>

      <div className="space-y-3 p-4 sm:p-6">
        {items.length === 0 && (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-neutral-200 bg-neutral-50 px-4 py-10 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-white shadow-sm">
              <Package size={21} className="text-neutral-400" />
            </span>

            <p className="mt-3 text-xs font-semibold text-neutral-700">
              No receipt items yet
            </p>

            <p className="mt-1 max-w-xs text-[11px] leading-5 text-neutral-500">
              Extracted products will appear here. You can also add them manually.
            </p>

            <button
              type="button"
              onClick={addItem}
              disabled={disabled}
              className="mt-4 text-xs font-bold text-neutral-950 underline underline-offset-4 transition hover:text-neutral-500 disabled:opacity-40"
            >
              Add your first item
            </button>
          </div>
        )}

        {items.map((item, index) => (
          <article
            key={item.id}
            className="animate-in fade-in slide-in-from-bottom-2 duration-300 rounded-xl border border-neutral-200 bg-white p-4"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="flex size-7 items-center justify-center rounded-lg bg-neutral-950 text-[10px] font-bold text-white">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <span className="text-[10px] font-bold tracking-wider text-neutral-500">
                  ITEM {index + 1}
                </span>
              </div>

              <button
                type="button"
                onClick={() => removeItem(item.id)}
                disabled={disabled}
                aria-label={`Remove item ${index + 1}`}
                className="flex size-9 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
              >
                <Trash2 size={15} />
              </button>
            </div>

            <div>
              <label
                htmlFor={`item-name-${item.id}`}
                className="mb-1.5 block text-[10px] font-semibold text-neutral-600"
              >
                Product name
              </label>

              <input
                id={`item-name-${item.id}`}
                value={item.item_name}
                onChange={(event) =>
                  updateItem(item.id, "item_name", event.target.value)
                }
                disabled={disabled}
                placeholder="Enter product name"
                className="h-11 w-full rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-xs outline-none transition focus:border-neutral-950 focus:bg-white focus:ring-2 focus:ring-neutral-950/5 disabled:opacity-50"
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor={`item-quantity-${item.id}`}
                  className="mb-1.5 block text-[10px] font-semibold text-neutral-600"
                >
                  Quantity
                </label>

                <input
                  id={`item-quantity-${item.id}`}
                  type="number"
                  min="0.001"
                  step="0.001"
                  value={item.quantity}
                  onChange={(event) =>
                    updateItem(item.id, "quantity", event.target.value)
                  }
                  disabled={disabled}
                  className="h-11 w-full min-w-0 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-xs outline-none transition focus:border-neutral-950 focus:bg-white disabled:opacity-50"
                />
              </div>

              <div>
                <label
                  htmlFor={`item-price-${item.id}`}
                  className="mb-1.5 block text-[10px] font-semibold text-neutral-600"
                >
                  Unit price
                </label>

                <input
                  id={`item-price-${item.id}`}
                  type="number"
                  min="0"
                  step="0.01"
                  value={item.unit_price}
                  onChange={(event) =>
                    updateItem(item.id, "unit_price", event.target.value)
                  }
                  disabled={disabled}
                  className="h-11 w-full min-w-0 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-xs outline-none transition focus:border-neutral-950 focus:bg-white disabled:opacity-50"
                />
              </div>

              <div className="col-span-2 sm:col-span-1">
                <label
                  htmlFor={`item-total-${item.id}`}
                  className="mb-1.5 block text-[10px] font-semibold text-neutral-600"
                >
                  Total price
                </label>

                <input
                  id={`item-total-${item.id}`}
                  type="number"
                  min="0"
                  step="0.01"
                  value={item.total_price}
                  onChange={(event) =>
                    updateItem(item.id, "total_price", event.target.value)
                  }
                  disabled={disabled}
                  className="h-11 w-full min-w-0 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-bold outline-none transition focus:border-neutral-950 disabled:opacity-50"
                />
              </div>
            </div>
          </article>
        ))}

        {items.length > 0 && (
          <div className="flex flex-col gap-2 rounded-xl bg-neutral-950 p-4 text-white sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Calculator size={16} className="text-neutral-400" />
              <span className="text-[11px] font-medium text-neutral-300">
                Items total
              </span>
            </div>

            <p className="text-lg font-bold tabular-nums">
              {currencyFormatter.format(itemTotal)}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
