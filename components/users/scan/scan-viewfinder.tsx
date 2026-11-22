
"use client";

import { ScanLine } from "lucide-react";

type ScanViewfinderProps = {
  active: boolean;
};

export default function ScanViewfinder({
  active,
}: ScanViewfinderProps) {
  if (!active) return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden px-4 py-8 sm:px-8 sm:py-12">
      <div className="relative flex h-[min(68dvh,480px)] w-[min(82vw,320px)] flex-col justify-between rounded-2xl border-2 border-white/80 shadow-[0_0_0_9999px_rgba(0,0,0,0.32),0_0_20px_rgba(255,255,255,0.15)]">

        <div className="absolute -inset-px overflow-hidden rounded-2xl">
          <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.04] to-transparent" />

          <div className="absolute inset-x-2 top-0 h-px animate-[scan_2.5s_ease-in-out_infinite] bg-white shadow-[0_0_15px_4px_rgba(255,255,255,0.8)]" />
        </div>

        <span className="absolute -left-0.5 -top-0.5 size-10 rounded-tl-2xl border-l-[4px] border-t-[4px] border-white shadow-[0_0_8px_rgba(0,0,0,0.5)] sm:size-12" />

        <span className="absolute -right-0.5 -top-0.5 size-10 rounded-tr-2xl border-r-[4px] border-t-[4px] border-white shadow-[0_0_8px_rgba(0,0,0,0.5)] sm:size-12" />

        <span className="absolute -bottom-0.5 -left-0.5 size-10 rounded-bl-2xl border-b-[4px] border-l-[4px] border-white shadow-[0_0_8px_rgba(0,0,0,0.5)] sm:size-12" />

        <span className="absolute -bottom-0.5 -right-0.5 size-10 rounded-br-2xl border-b-[4px] border-r-[4px] border-white shadow-[0_0_8px_rgba(0,0,0,0.5)] sm:size-12" />

        <div className="absolute inset-x-0 -top-11 flex justify-center">
          <span className="flex items-center gap-2 rounded-full border border-white/20 bg-black/75 px-4 py-2 text-[10px] font-bold tracking-[0.16em] text-white shadow-lg backdrop-blur-md sm:text-xs">
            <ScanLine size={14} />
            ALIGN YOUR RECEIPT
          </span>
        </div>

        <div className="absolute inset-x-2 bottom-4 flex justify-center sm:bottom-5">
          <span className="max-w-full rounded-full border border-white/20 bg-black/80 px-4 py-2.5 text-center text-[11px] font-semibold leading-relaxed text-white shadow-lg backdrop-blur-md sm:px-5 sm:text-xs">
            Keep the entire receipt inside the frame
          </span>
        </div>
      </div>
    </div>
  );
}
