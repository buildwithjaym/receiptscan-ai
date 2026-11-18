
import Link from "next/link";
import {
  ArrowRight,
  ReceiptText,
  CircleCheck,
  Clock3,
} from "lucide-react";

export type RecentReceipt = {
  id: string;
  merchant_name: string | null;
  receipt_date: string | null;
  total_amount: number;
  currency_code: string;
  extraction_status: string;
  verification_status: string;
};

type RecentReceiptsProps = {
  receipts: RecentReceipt[];
};

function formatCurrency(amount: number, code: string) {
  return new Intl.NumberFormat("en-PH", {
    style: "currency",
    currency: code,
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(value: string | null) {
  if (!value) return "Date unavailable";

  const date = new Date(`${value}T00:00:00`);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-PH", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export default function RecentReceipts({
  receipts,
}: RecentReceiptsProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between gap-3 border-b border-neutral-100 px-5 py-5 sm:px-6">
        <div>
          <h2 className="text-base font-bold tracking-tight">
            Recent receipts
          </h2>
          <p className="mt-1 text-xs text-neutral-500">
            Your latest saved purchases.
          </p>
        </div>

        <Link
          href="/users/history"
          className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-neutral-600 transition hover:text-black"
        >
          View all
          <ArrowRight size={14} />
        </Link>
      </div>

      {receipts.length > 0 ? (
        <div className="divide-y divide-neutral-100">
          {receipts.map((receipt) => {
            const verified =
              receipt.verification_status === "verified";

            return (
              <Link
                key={receipt.id}
                href={`/users/receipts/${receipt.id}`}
                className="group flex items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-neutral-50 sm:px-6"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-700 transition-colors group-hover:bg-neutral-200">
                    <ReceiptText size={18} />
                  </span>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-neutral-900">
                      {receipt.merchant_name || "Unknown merchant"}
                    </p>

                    <p className="mt-1 text-[11px] text-neutral-400">
                      {formatDate(receipt.receipt_date)}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  <p className="text-sm font-bold text-neutral-950">
                    {formatCurrency(
                      Number(receipt.total_amount),
                      receipt.currency_code
                    )}
                  </p>

                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[9px] font-semibold ${
                      verified
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-neutral-100 text-neutral-500"
                    }`}
                  >
                    {verified ? (
                      <CircleCheck size={11} />
                    ) : (
                      <Clock3 size={11} />
                    )}

                    {verified ? "Verified" : "Needs review"}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center px-6 py-12 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-400">
            <ReceiptText size={24} />
          </span>

          <h3 className="mt-4 text-sm font-bold">
            No receipts yet
          </h3>

          <p className="mt-2 max-w-xs text-xs leading-6 text-neutral-500">
            Your scanned and saved receipts will appear here.
            Start with your first purchase record.
          </p>
        </div>
      )}
    </section>
  );
}
