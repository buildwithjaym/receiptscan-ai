
"use client";

import {
  ArrowLeft,
  Check,
  ImagePlus,
  RotateCw,
  ScanLine,
  Trash2,
} from "lucide-react";

type Props = {
  imageUrl: string;
  onRetake: () => void;
  onRotate: () => void;
  onReplace: () => void;
  onContinue: () => void;
  rotating?: boolean;
};

export default function ScanPreview({
  imageUrl,
  onRetake,
  onRotate,
  onReplace,
  onContinue,
  rotating = false,
}: Props) {
  return (
    <section className="overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm transition-shadow duration-300 hover:shadow-md">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-neutral-100 px-5 py-4 sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <ScanLine size={16} className="text-neutral-500" />
            <h2 className="text-sm font-bold text-neutral-950">
              Receipt preview
            </h2>
          </div>

          <p className="mt-1 text-[11px] text-neutral-500">
            Check the image before processing.
          </p>
        </div>

        <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-[10px] font-semibold text-emerald-700">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          Ready for review
        </span>
      </div>

      {/* Image */}
      <div className="relative flex min-h-[280px] items-center justify-center bg-neutral-100 p-4 sm:min-h-[400px] sm:p-7">
        <div className="relative flex w-full items-center justify-center overflow-hidden rounded-xl border border-neutral-200/80 bg-white shadow-sm">
          <img
            src={imageUrl}
            alt="Captured receipt preview"
            className={`max-h-[65vh] w-full object-contain transition-all duration-300 ${
              rotating ? "scale-[0.98] opacity-50" : "opacity-100"
            }`}
          />

          {rotating && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/50 backdrop-blur-sm">
              <RotateCw size={25} className="animate-spin text-neutral-800" />
            </div>
          )}
        </div>
      </div>

      {/* Main controls */}
      <div className="space-y-4 p-4 sm:p-5">
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onRetake}
            disabled={rotating}
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-2 text-[11px] font-semibold text-neutral-700 transition-all duration-200 hover:border-neutral-400 hover:bg-neutral-50 active:scale-[0.98] disabled:opacity-50"
          >
            <ArrowLeft size={15} />
            Retake
          </button>

          <button
            type="button"
            onClick={onRotate}
            disabled={rotating}
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl border border-neutral-200 bg-white px-2 text-[11px] font-semibold text-neutral-700 transition-all duration-200 hover:border-neutral-400 hover:bg-neutral-50 active:scale-[0.98] disabled:opacity-50"
          >
            <RotateCw
              size={15}
              className={rotating ? "animate-spin" : ""}
            />
            Rotate
          </button>

          <button
            type="button"
            onClick={onContinue}
            disabled={rotating}
            className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-neutral-950 px-2 text-[11px] font-bold text-white transition-all duration-200 hover:bg-neutral-800 active:scale-[0.98] disabled:opacity-50"
          >
            <Check size={15} />
            Continue
          </button>
        </div>

        <div className="flex justify-center border-t border-neutral-100 pt-3">
          <button
            type="button"
            onClick={onReplace}
            disabled={rotating}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-[11px] font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 disabled:opacity-50"
          >
            <ImagePlus size={14} />
            Replace image
          </button>
        </div>
      </div>
    </section>
  );
}
