
"use client";

import Image from "next/image";
import {
  RotateCcw,
  RefreshCw,
  Trash2,
  Check,
} from "lucide-react";

type ScanPreviewProps = {
  imageUrl: string;
  onRetake: () => void;
  onReplace: () => void;
  onContinue: () => void;
  onRotate?: () => void;
};

export default function ScanPreview({
  imageUrl,
  onRetake,
  onReplace,
  onContinue,
  onRotate,
}: ScanPreviewProps) {
  return (
    <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-neutral-100 px-5 py-4">
        <div>
          <h2 className="text-sm font-bold text-neutral-950">
            Receipt preview
          </h2>
          <p className="mt-1 text-[10px] text-neutral-500">
            Check the image before processing.
          </p>
        </div>

        <span className="rounded-full bg-neutral-100 px-3 py-1.5 text-[10px] font-semibold text-neutral-600">
          Ready for review
        </span>
      </div>

      <div className="relative flex min-h-[300px] items-center justify-center bg-neutral-100 p-5 sm:min-h-[420px]">
        <Image
          src={imageUrl}
          alt="Captured receipt preview"
          fill
          unoptimized
          sizes="(max-width: 640px) 100vw, 700px"
          className="object-contain p-5"
        />
      </div>

      <div className="grid grid-cols-3 gap-2 p-4">
        <button
          type="button"
          onClick={onRetake}
          className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-neutral-200 text-[10px] font-semibold text-neutral-700 transition hover:bg-neutral-50"
        >
          <RefreshCw size={14} />
          Retake
        </button>

        <button
          type="button"
          onClick={() => {
            if (onRotate) onRotate();
            else onReplace();
          }}
          className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-neutral-200 text-[10px] font-semibold text-neutral-700 transition hover:bg-neutral-50"
        >
          <RotateCcw size={14} />
          Rotate
        </button>

        <button
          type="button"
          onClick={onContinue}
          className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-neutral-950 text-[10px] font-semibold text-white transition hover:bg-neutral-800"
        >
          <Check size={14} />
          Continue
        </button>
      </div>

      <button
        type="button"
        onClick={onReplace}
        className="mb-4 flex w-full items-center justify-center gap-2 text-[10px] font-medium text-neutral-500 hover:text-neutral-950"
      >
        <Trash2 size={13} />
        Replace image
      </button>
    </section>
  );
}
