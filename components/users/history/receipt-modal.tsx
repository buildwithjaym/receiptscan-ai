
"use client";

import { useEffect } from "react";
import {
  X,
  Image as ImageIcon,
  ExternalLink,
  ReceiptText,
} from "lucide-react";

import type { HistoryReceipt } from "./types";
import ReceiptPaper from "./receipt-paper";

type Props = {
  receipt: HistoryReceipt | null;
  onClose: () => void;
};

export default function ReceiptModal({
  receipt,
  onClose,
}: Props) {
  useEffect(() => {
    if (!receipt) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [receipt, onClose]);

  if (!receipt) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm animate-in fade-in duration-200 sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="receipt-modal-title"
        className="flex max-h-[95dvh] w-full max-w-[560px] flex-col overflow-hidden rounded-t-[26px] border border-white/60 bg-neutral-50 shadow-2xl animate-in slide-in-from-bottom-8 duration-300 sm:rounded-3xl"
      >
        <header className="flex shrink-0 items-center justify-between border-b border-neutral-200 bg-white px-4 py-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <ReceiptText size={19} />
            </span>

            <div className="min-w-0">
              <h2
                id="receipt-modal-title"
                className="text-sm font-bold text-neutral-950"
              >
                Digital receipt
              </h2>

              <p className="mt-1 text-[10px] text-neutral-500">
                Complete transaction details
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-neutral-200 text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-950"
          >
            <X size={18} />
          </button>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">

          <div className="mx-auto max-w-[420px]">

            <div className="mb-4 text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-[9px] font-bold uppercase tracking-wider text-neutral-500">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Saved transaction
              </span>
            </div>

            <ReceiptPaper receipt={receipt} />

            {receipt.image_url && (
              <div className="mt-5 overflow-hidden rounded-2xl border border-neutral-200 bg-white">

                <div className="flex items-center justify-between gap-3 border-b border-neutral-100 p-3">
                  <div className="flex items-center gap-2">
                    <ImageIcon size={15} className="text-neutral-500" />
                    <span className="text-xs font-bold text-neutral-800">
                      Original receipt image
                    </span>
                  </div>

                 
                </div>

                <a
                  href={receipt.image_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block bg-neutral-100 p-3"
                >
                  <img
                    src={receipt.image_url}
                    alt={`Original receipt from ${receipt.merchant_name || "merchant"}`}
                    className="mx-auto max-h-[320px] w-full rounded-lg object-contain"
                  />
                </a>

              </div>
            )}

          </div>

        </div>

        <footer className="shrink-0 border-t border-neutral-200 bg-white p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="min-h-12 w-full rounded-xl bg-neutral-950 px-5 text-xs font-bold text-white transition hover:bg-neutral-800 active:scale-[0.99]"
          >
            Close receipt
          </button>
        </footer>

      </section>
    </div>
  );
}
