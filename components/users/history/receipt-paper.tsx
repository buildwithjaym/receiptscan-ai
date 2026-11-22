
import {
  ReceiptText,
  Scissors,
} from "lucide-react";

import type { HistoryReceipt } from "./types";

type Props = {
  receipt: HistoryReceipt;
};

function formatMoney(value: number | null | undefined, currency: string) {
  try {
    return new Intl.NumberFormat("en-PH", {
      style: "currency",
      currency: /^[A-Z]{3}$/.test(currency) ? currency : "PHP",
    }).format(Number(value) || 0);
  } catch {
    return `${currency} ${(Number(value) || 0).toFixed(2)}`;
  }
}

function formatDate(value: string | null) {
  if (!value) return "Not available";

  const date = new Date(`${value.slice(0, 10)}T00:00:00`);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-PH", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function DetailRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex justify-between gap-3 text-[11px]">
      <span className="text-neutral-500">{label}</span>
      <span className="max-w-[65%] break-words text-right font-semibold text-neutral-800">
        {value}
      </span>
    </div>
  );
}

export default function ReceiptPaper({ receipt }: Props) {
  const currency = receipt.currency_code || "PHP";

  return (
    <article
      className="relative origin-top overflow-hidden border border-neutral-200 bg-[#fffefa] px-5 py-7 text-neutral-950 shadow-[0_12px_35px_rgba(0,0,0,0.09)] animate-in fade-in slide-in-from-top-5 duration-500 sm:px-8 sm:py-9"
    >
      <div className="text-center">

        <span className="mx-auto flex size-11 items-center justify-center rounded-full border border-neutral-200">
          <ReceiptText size={20} />
        </span>

        <h2 className="mt-4 break-words text-xl font-black uppercase tracking-tight">
          {receipt.merchant_name || "Unknown merchant"}
        </h2>

        {receipt.merchant_address && (
          <p className="mx-auto mt-2 max-w-[260px] text-[10px] leading-5 text-neutral-500">
            {receipt.merchant_address}
          </p>
        )}

        <p className="mt-3 text-[9px] font-bold uppercase tracking-[0.2em] text-neutral-400">
          Digital transaction receipt
        </p>

      </div>

      <div className="my-6 border-t border-dashed border-neutral-300" />

      <div className="space-y-3">
        <DetailRow
          label="Receipt number"
          value={receipt.receipt_number || "Not available"}
        />

        <DetailRow
          label="Transaction date"
          value={formatDate(receipt.receipt_date)}
        />

        <DetailRow
          label="Category"
          value={receipt.category_name || "Uncategorized"}
        />

        <DetailRow
          label="Payment method"
          value={receipt.payment_method || "Not available"}
        />

        <DetailRow
          label="Currency"
          value={currency}
        />
      </div>

      <div className="my-6 border-t border-dashed border-neutral-300" />

      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-[10px] font-black uppercase tracking-[0.15em]">
            Purchased items
          </h3>

          <span className="text-[9px] text-neutral-400">
            {receipt.items.length} items
          </span>
        </div>

        {receipt.items.length > 0 ? (
          <div className="space-y-4">

            {receipt.items.map((item) => (
              <div key={item.id} className="space-y-1">

                <div className="flex justify-between gap-3 text-[11px]">
                  <span className="min-w-0 break-words font-semibold">
                    {item.item_name}
                  </span>

                  <span className="shrink-0 font-bold">
                    {formatMoney(item.total_price, currency)}
                  </span>
                </div>

                <p className="text-[9px] text-neutral-400">
                  {item.quantity} × {formatMoney(item.unit_price, currency)}
                </p>

              </div>
            ))}

          </div>
        ) : (
          <p className="py-4 text-center text-[10px] text-neutral-400">
            No individual items were recorded.
          </p>
        )}
      </div>

      <div className="my-6 border-t border-dashed border-neutral-300" />

      <div className="space-y-3">

        <DetailRow
          label="Subtotal"
          value={formatMoney(receipt.subtotal, currency)}
        />

        <DetailRow
          label="Tax"
          value={formatMoney(receipt.tax_amount, currency)}
        />

        <DetailRow
          label="Discount"
          value={`-${formatMoney(receipt.discount_amount, currency)}`}
        />

        <div className="border-t border-dashed border-neutral-300 pt-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-black uppercase tracking-wider">
              Total amount
            </span>

            <span className="text-xl font-black tracking-tight">
              {formatMoney(receipt.total_amount, currency)}
            </span>
          </div>
        </div>

      </div>

      {receipt.notes && (
        <>
          <div className="my-6 border-t border-dashed border-neutral-300" />

          <div>
            <p className="text-[9px] font-black uppercase tracking-wider text-neutral-400">
              Notes
            </p>

            <p className="mt-2 whitespace-pre-wrap text-[11px] leading-5 text-neutral-600">
              {receipt.notes}
            </p>
          </div>
        </>
      )}

      <div className="my-6 border-t border-dashed border-neutral-300" />

      <div className="text-center">
        <p className="text-[11px] font-bold">
          THANK YOU!
        </p>

        <p className="mt-2 text-[9px] text-neutral-400">
          Recorded with ReceiptScan AI
        </p>

        <div className="mt-5 flex items-center justify-center gap-2 text-neutral-300">
          <Scissors size={12} />
          <span className="text-[8px] font-bold uppercase tracking-[0.2em]">
            End of receipt
          </span>
        </div>
      </div>

    </article>
  );
}
