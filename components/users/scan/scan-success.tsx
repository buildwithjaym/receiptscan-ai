
import Link from "next/link";
import { Check, ReceiptText, ArrowRight } from "lucide-react";

type Props = {
  merchantName?: string;
  receiptId?: string;
  onScanAnother: () => void;
};

export default function ScanSuccess({
  merchantName,
  receiptId,
  onScanAnother,
}: Props) {
  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-8 text-center shadow-sm sm:p-12">
      <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-neutral-950 text-white">
        <Check size={29} />
      </span>

      <h2 className="mt-6 text-xl font-bold">
        Receipt saved successfully!
      </h2>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-neutral-500">
        {merchantName
          ? `${merchantName} has been added to your expense records.`
          : "Your receipt has been added to your expense records."}
      </p>

      {receiptId && (
        <p className="mt-3 text-[10px] text-neutral-400">
          Reference: {receiptId}
        </p>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={onScanAnother}
          className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-5 text-xs font-bold text-white hover:bg-neutral-800"
        >
          <ReceiptText size={15} />
          Scan another receipt
        </button>

        <Link
          href="/users/expenses"
          className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-neutral-200 px-5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
        >
          View expenses
          <ArrowRight size={14} />
        </Link>
      </div>
    </section>
  );
}
