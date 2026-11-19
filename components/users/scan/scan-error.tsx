
"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

type Props = {
  message: string;
  onRetry: () => void;
};

export default function ScanError({
  message,
  onRetry,
}: Props) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-red-200 bg-red-50 p-5"
    >
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white text-red-600">
          <AlertTriangle size={19} />
        </span>

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-red-900">
            Something went wrong
          </h3>

          <p className="mt-1 text-xs leading-5 text-red-700">
            {message}
          </p>

          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex min-h-9 items-center gap-2 rounded-lg bg-neutral-950 px-3 text-[10px] font-semibold text-white transition hover:bg-neutral-800"
          >
            <RefreshCw size={13} />
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}
