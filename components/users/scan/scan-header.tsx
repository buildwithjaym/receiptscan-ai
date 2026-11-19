
import { ScanLine, ShieldCheck } from "lucide-react";

export default function ScanHeader() {
  return (
    <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-neutral-400">
          <ScanLine size={14} />
          Receipt management
        </div>

        <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
          Scan receipt
        </h1>

        <p className="mt-2 max-w-lg text-sm leading-6 text-neutral-500">
          Capture or upload a receipt and let ReceiptScan AI
          prepare its details for your review.
        </p>
      </div>

      <div className="flex items-center gap-2 self-start rounded-full border border-neutral-200 bg-white px-3 py-2 sm:self-auto">
        <ShieldCheck size={14} className="text-neutral-600" />
        <span className="text-[10px] font-semibold text-neutral-600">
          Secure receipt handling
        </span>
      </div>
    </header>
  );
}
