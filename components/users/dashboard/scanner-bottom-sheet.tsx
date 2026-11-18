
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Camera,
  Image as ImageIcon,
  Keyboard,
  X,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";

type ScannerBottomSheetProps = {
  open: boolean;
  onClose: () => void;
};

const options = [
  {
    title: "Scan with camera",
    description: "Capture a receipt directly inside the app.",
    icon: Camera,
    href: "/users/scan?mode=camera",
  },
  {
    title: "Upload receipt",
    description: "Choose an existing receipt image.",
    icon: ImageIcon,
    href: "/users/scan?mode=upload",
  },
  {
    title: "Enter manually",
    description: "Add a purchase without scanning.",
    icon: Keyboard,
    href: "/users/scan?mode=manual",
  },
];

export default function ScannerBottomSheet({
  open,
  onClose,
}: ScannerBottomSheetProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(open);

  useEffect(() => {
    if (open) {
      setVisible(true);
      document.body.style.overflow = "hidden";

      requestAnimationFrame(() => {
        closeButtonRef.current?.focus();
      });
    } else {
      document.body.style.overflow = "";
      const timer = window.setTimeout(() => {
        setVisible(false);
      }, 280);

      return () => window.clearTimeout(timer);
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex items-end justify-center transition-colors duration-300 motion-reduce:transition-none ${
        open ? "bg-black/45 backdrop-blur-[3px]" : "bg-black/0"
      }`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="scanner-sheet-title"
        className={`relative w-full max-w-[560px] rounded-t-[28px] border border-neutral-200 bg-white px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3 shadow-[0_-15px_70px_rgba(0,0,0,0.12)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:mb-6 sm:rounded-[28px] sm:border sm:px-7 sm:pb-7 ${
          open ? "translate-y-0" : "translate-y-full"
        }`}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-neutral-200 sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-400">
              RECEIPTSCAN AI
            </p>

            <h2
              id="scanner-sheet-title"
              className="mt-2 text-xl font-bold tracking-tight text-neutral-950 sm:text-2xl"
            >
              Add a receipt
            </h2>

            <p className="mt-2 text-sm leading-6 text-neutral-500">
              How would you like to record your purchase?
            </p>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close receipt options"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition hover:bg-neutral-100 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
          >
            <X size={17} />
          </button>
        </div>

        <div className="mt-7 space-y-3">
          {options.map((option, index) => {
            const Icon = option.icon;

            return (
              <Link
                key={option.title}
                href={option.href}
                onClick={onClose}
                className={`group flex min-h-[76px] items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-4 transition-all duration-200 hover:border-neutral-400 hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 ${
                  index === 0
                    ? "hover:shadow-[0_5px_20px_rgba(0,0,0,0.05)]"
                    : ""
                }`}
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-800 transition-colors group-hover:bg-neutral-950 group-hover:text-white">
                  <Icon size={20} />
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-neutral-950">
                    {option.title}
                  </span>

                  <span className="mt-1 block text-xs leading-5 text-neutral-500">
                    {option.description}
                  </span>
                </span>

                <ChevronRight
                  size={18}
                  className="shrink-0 text-neutral-400 transition-transform group-hover:translate-x-1 group-hover:text-neutral-900"
                />
              </Link>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 text-[11px] text-neutral-400">
          <ShieldCheck size={14} />
          Your receipt images are stored privately.
        </div>
      </section>
    </div>
  );
}
