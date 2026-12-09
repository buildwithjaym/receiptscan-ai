
"use client";

import { CheckCircle2, AlertCircle, ShieldCheck } from "lucide-react";

import ScanReceiptDetails, {
  type ReceiptDetails,
} from "./scan-receipt-details";

import ScanReceiptItems, {
  type ScanReceiptItem,
} from "./scan-receipt-items";

type Category = {
  id: string;
  name: string;
  icon: string | null;
};

type Props = {
  details: ReceiptDetails;
  items: ScanReceiptItem[];
  categories: Category[];
  onDetailsChange: (details: ReceiptDetails) => void;
  onItemsChange: (items: ScanReceiptItem[]) => void;
  onSave: () => void;
  saving?: boolean;
  manual?: boolean;
};

function isValidDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
}

export default function ScanReview({
  details,
  items,
  categories,
  onDetailsChange,
  onItemsChange,
  onSave,
  saving = false,
  manual = false,
}: Props) {
  const amountFields = [
    details.subtotal,
    details.tax_amount,
    details.discount_amount,
    details.total_amount,
  ];

  const validAmounts = amountFields.every((value) => {
    if (value.trim() === "") return false;

    const amount = Number(value);

    return Number.isFinite(amount) && amount >= 0;
  });

  const validItems = items.every((item) => {
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unit_price);
    const totalPrice = Number(item.total_price);

    return (
      item.item_name.trim().length > 0 &&
      Number.isFinite(quantity) &&
      quantity > 0 &&
      Number.isFinite(unitPrice) &&
      unitPrice >= 0 &&
      Number.isFinite(totalPrice) &&
      totalPrice >= 0
    );
  });

  const valid =
    details.merchant_name.trim().length > 0 &&
    isValidDate(details.receipt_date) &&
    /^[A-Z]{3}$/.test(details.currency_code) &&
    validAmounts &&
    validItems;

  return (
    <div className="min-w-0 space-y-5">
      {/* Review information */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-950 text-white">
            <CheckCircle2 size={19} />
          </span>

          <div className="min-w-0">
            <h2 className="text-sm font-bold text-neutral-950">
              {manual ? "Review your entry" : "Review your receipt"}
            </h2>

            <p className="mt-1 text-xs leading-5 text-neutral-500">
              {manual
                ? "Check the purchase information you entered. You can edit any field before saving."
                : "Check the information extracted from your receipt. You can edit any field before saving."}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 border-t border-neutral-100 pt-3">
          <ShieldCheck size={14} className="text-neutral-500" />
          <p className="text-[10px] text-neutral-500">
            {manual
              ? "Your purchase will remain unverified until you confirm it."
              : "Your receipt will remain unverified until you confirm it."}
          </p>
        </div>
      </div>

      {/* Receipt details */}
      <ScanReceiptDetails
        details={details}
        categories={categories}
        onChange={onDetailsChange}
      />

     <ScanReceiptItems
  items={items}
  onItemsChange={onItemsChange}
  currencyCode={details.currency_code}
  disabled={saving}
/>

      {/* Validation */}
      {!valid && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4"
        >
          <AlertCircle
            size={17}
            className="mt-0.5 shrink-0 text-amber-700"
          />

          <div>
            <p className="text-xs font-bold text-amber-900">
              Information needs attention
            </p>

            <p className="mt-1 text-[11px] leading-5 text-amber-800">
              Please provide a valid merchant name, receipt date,
              currency and amounts. Check any incomplete receipt
              items before saving.
            </p>
          </div>
        </div>
      )}

      {/* Save */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-5">
        <button
          type="button"
          onClick={onSave}
          disabled={!valid || saving}
          className="group flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 text-xs font-bold text-white shadow-sm transition-all duration-300 hover:bg-neutral-800 hover:shadow-md active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:shadow-none"
        >
          {saving ? (
            <>
              <span className="size-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Saving receipt...
            </>
          ) : (
            <>
              <CheckCircle2 size={17} />
              {manual
                ? "Confirm and save purchase"
                : "Confirm and save receipt"}
            </>
          )}
        </button>

        <p className="mt-3 text-center text-[10px] leading-5 text-neutral-400">
          {manual
            ? "Please verify the information before adding this purchase to your expenses."
            : "Please verify the extracted information before adding this receipt to your expense records."}
        </p>
      </div>
    </div>
  );
}
