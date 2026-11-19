
"use client";

import {
  Plus,
  Trash2,
  Package,
} from "lucide-react";

export type ScanReceiptItem = {
  id: string;
  item_name: string;
  quantity: string;
  unit_price: string;
  total_price: string;
};

type Props = {
  items: ScanReceiptItem[];
  onItemsChange: (items: ScanReceiptItem[]) => void;
  currencyCode?: string;
  disabled?: boolean;
};

const inputClass =
  "w-full min-w-0 rounded-lg border border-neutral-200 bg-white px-3 py-2.5 text-xs text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-neutral-950 focus:ring-1 focus:ring-neutral-950 disabled:bg-neutral-100 disabled:opacity-60";

const labelClass =
  "mb-1.5 block text-[10px] font-semibold uppercase tracking-wide text-neutral-500";

export default function ScanReceiptItems({
  items,
  onItemsChange,
  currencyCode = "",
  disabled = false,
}: Props) {
  function addItem() {
    if (items.length >= 500 || disabled) {
      return;
    }

    const newItem: ScanReceiptItem = {
      id: crypto.randomUUID(),
      item_name: "",
      quantity: "1",
      unit_price: "",
      total_price: "",
    };

    onItemsChange([...items, newItem]);
  }

  function updateItem(
    id: string,
    field: keyof Omit<ScanReceiptItem, "id">,
    value: string
  ) {
    const updatedItems = items.map((item) =>
      item.id === id
        ? { ...item, [field]: value }
        : item
    );

    onItemsChange(updatedItems);
  }

  function removeItem(id: string) {
    if (disabled) {
      return;
    }

    onItemsChange(
      items.filter((item) => item.id !== id)
    );
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 p-4">
        <div>
          <h3 className="flex items-center gap-2 text-sm font-bold text-neutral-950">
            <Package size={17} />
            Purchased Items
          </h3>

          <p className="mt-1 text-[11px] text-neutral-500">
            Review and edit the items extracted from your receipt.
          </p>
        </div>

        <span className="rounded-full bg-neutral-100 px-3 py-1 text-[10px] font-semibold text-neutral-600">
          {items.length} items
        </span>
      </div>

      <div className="space-y-3 p-4">
        {items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-200 px-4 py-8 text-center">
            <Package
              size={26}
              className="mx-auto text-neutral-300"
            />

            <p className="mt-3 text-xs font-semibold text-neutral-700">
              No purchased items found
            </p>

            <p className="mt-1 text-[11px] text-neutral-400">
              Add items manually if they are missing from the extraction.
            </p>
          </div>
        ) : (
          items.map((item, index) => (
            <div
              key={item.id}
              className="rounded-xl border border-neutral-200 p-3 transition hover:border-neutral-300"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[11px] font-bold text-neutral-700">
                  Item {index + 1}
                </span>

                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  disabled={disabled}
                  aria-label={`Remove item ${index + 1}`}
                  className="flex size-8 items-center justify-center rounded-lg text-neutral-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div className="space-y-3">
                <div>
                  <label
                    htmlFor={`item-name-${item.id}`}
                    className={labelClass}
                  >
                    Item Description
                  </label>

                  <input
                    id={`item-name-${item.id}`}
                    type="text"
                    maxLength={255}
                    value={item.item_name}
                    onChange={(event) =>
                      updateItem(
                        item.id,
                        "item_name",
                        event.target.value
                      )
                    }
                    placeholder="Enter item name"
                    disabled={disabled}
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor={`item-quantity-${item.id}`}
                      className={labelClass}
                    >
                      Quantity
                    </label>

                    <input
                      id={`item-quantity-${item.id}`}
                      type="number"
                      min="0"
                      step="any"
                      inputMode="decimal"
                      value={item.quantity}
                      onChange={(event) =>
                        updateItem(
                          item.id,
                          "quantity",
                          event.target.value
                        )
                      }
                      placeholder="0"
                      disabled={disabled}
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor={`item-unit-${item.id}`}
                      className={labelClass}
                    >
                      Unit Price ({currencyCode || "Currency"})
                    </label>

                    <input
                      id={`item-unit-${item.id}`}
                      type="number"
                      min="0"
                      step="any"
                      inputMode="decimal"
                      value={item.unit_price}
                      onChange={(event) =>
                        updateItem(
                          item.id,
                          "unit_price",
                          event.target.value
                        )
                      }
                      placeholder="0.00"
                      disabled={disabled}
                      className={inputClass}
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-1">
                    <label
                      htmlFor={`item-total-${item.id}`}
                      className={labelClass}
                    >
                      Total Price ({currencyCode || "Currency"})
                    </label>

                    <input
                      id={`item-total-${item.id}`}
                      type="number"
                      min="0"
                      step="any"
                      inputMode="decimal"
                      value={item.total_price}
                      onChange={(event) =>
                        updateItem(
                          item.id,
                          "total_price",
                          event.target.value
                        )
                      }
                      placeholder="0.00"
                      disabled={disabled}
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))
        )}

        <button
          type="button"
          onClick={addItem}
          disabled={disabled || items.length >= 500}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-neutral-300 text-xs font-semibold text-neutral-600 transition hover:border-neutral-950 hover:bg-neutral-50 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus size={16} />
          Add Purchased Item
        </button>
      </div>

      <div className="border-t border-neutral-100 bg-neutral-50 px-4 py-3">
        <p className="text-[10px] leading-5 text-neutral-500">
          Verify quantities and prices against the original receipt.
          Missing values are intentionally left blank rather than estimated.
        </p>
      </div>
    </section>
  );
}
