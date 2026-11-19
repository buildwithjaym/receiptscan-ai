
"use client";

import ScanCategorySelect from "./scan-category-select";

type Category = {
  id: string;
  name: string;
  icon: string | null;
};

export type ReceiptDetails = {
  merchant_name: string;
  receipt_date: string;
  category_id: string;
  currency_code: string;
  subtotal: string;
  tax_amount: string;
  discount_amount: string;
  total_amount: string;
  payment_method: string;
  notes: string;
};

type Props = {
  details: ReceiptDetails;
  categories: Category[];
  onChange: (details: ReceiptDetails) => void;
};

export default function ScanReceiptDetails({
  details,
  categories,
  onChange,
}: Props) {
  function update<K extends keyof ReceiptDetails>(
    key: K,
    value: ReceiptDetails[K]
  ) {
    onChange({ ...details, [key]: value });
  }

  const fields: {
    key: "subtotal" | "tax_amount" | "discount_amount" | "total_amount";
    label: string;
  }[] = [
    { key: "subtotal", label: "Subtotal" },
    { key: "tax_amount", label: "Tax amount" },
    { key: "discount_amount", label: "Discount" },
    { key: "total_amount", label: "Total amount" },
  ];

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6">
        <h2 className="text-sm font-bold">Receipt information</h2>
        <p className="mt-1 text-xs text-neutral-500">
          Review and correct the extracted transaction details.
        </p>
      </div>

      <div className="space-y-5">
        <div className="space-y-2">
          <label htmlFor="merchant" className="text-xs font-semibold">
            Merchant name
          </label>
          <input
            id="merchant"
            value={details.merchant_name}
            onChange={(e) => update("merchant_name", e.target.value)}
            placeholder="Enter merchant name"
            className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none transition focus:border-neutral-950"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="receipt-date" className="text-xs font-semibold">
              Receipt date
            </label>
            <input
              id="receipt-date"
              type="date"
              value={details.receipt_date}
              onChange={(e) => update("receipt_date", e.target.value)}
              className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-neutral-950"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="currency" className="text-xs font-semibold">
              Currency
            </label>
            <select
              id="currency"
              value={details.currency_code}
              onChange={(e) => update("currency_code", e.target.value)}
              className="h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-neutral-950"
            >
              <option value="PHP">PHP – Philippine Peso</option>
              <option value="USD">USD – US Dollar</option>
              <option value="EUR">EUR – Euro</option>
              <option value="JPY">JPY – Japanese Yen</option>
              <option value="SGD">SGD – Singapore Dollar</option>
            </select>
          </div>
        </div>

        <ScanCategorySelect
          categories={categories}
          value={details.category_id}
          onChange={(value) => update("category_id", value)}
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {fields.map((field) => (
            <div key={field.key} className="space-y-2">
              <label htmlFor={field.key} className="text-xs font-semibold">
                {field.label}
              </label>
              <input
                id={field.key}
                type="number"
                min="0"
                step="0.01"
                value={details[field.key]}
                onChange={(e) => update(field.key, e.target.value)}
                className="h-11 w-full rounded-xl border border-neutral-200 px-3 text-sm outline-none focus:border-neutral-950"
              />
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <label htmlFor="payment-method" className="text-xs font-semibold">
            Payment method
          </label>
          <select
            id="payment-method"
            value={details.payment_method}
            onChange={(e) => update("payment_method", e.target.value)}
            className="h-11 w-full rounded-xl border border-neutral-200 bg-white px-3 text-sm outline-none focus:border-neutral-950"
          >
            <option value="">Select payment method</option>
            <option value="Cash">Cash</option>
            <option value="Credit Card">Credit Card</option>
            <option value="Debit Card">Debit Card</option>
            <option value="GCash">GCash</option>
            <option value="Maya">Maya</option>
            <option value="Bank Transfer">Bank Transfer</option>
            <option value="Other">Other</option>
          </select>
        </div>

        <div className="space-y-2">
          <label htmlFor="receipt-notes" className="text-xs font-semibold">
            Notes
          </label>
          <textarea
            id="receipt-notes"
            value={details.notes}
            onChange={(e) => update("notes", e.target.value)}
            rows={3}
            placeholder="Additional information..."
            className="w-full resize-y rounded-xl border border-neutral-200 p-3 text-sm outline-none focus:border-neutral-950"
          />
        </div>
      </div>
    </section>
  );
}
