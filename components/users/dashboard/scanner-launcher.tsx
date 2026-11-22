
"use client";

import { useState } from "react";
import { Camera, ArrowRight } from "lucide-react";
import ScannerBottomSheet from "./scanner-bottom-sheet";

export default function ScannerLauncher() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="group inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-white px-5 text-sm font-semibold text-neutral-950 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-neutral-100 hover:shadow-lg active:translate-y-0 sm:w-auto"
      >
        <Camera
          size={17}
          strokeWidth={2}
          className="transition-transform duration-200 group-hover:scale-110"
        />

        Start scanning

        <ArrowRight
          size={16}
          className="transition-transform duration-200 group-hover:translate-x-1"
        />
      </button>

      <ScannerBottomSheet
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  );
}
