
"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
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
  const [portalReady, setPortalReady] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);

  const panelRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const onCloseRef = useRef(onClose);

  onCloseRef.current = onClose;

  // Prevent portal rendering during server-side rendering.
  useEffect(() => {
    setPortalReady(true);
  }, []);

  // Handle entrance and exit animations.
  useEffect(() => {
    if (!portalReady) return;

    if (open) {
      setMounted(true);

      const frame = window.requestAnimationFrame(() => {
        setVisible(true);
      });

      return () => window.cancelAnimationFrame(frame);
    }

    setVisible(false);

    const timeout = window.setTimeout(() => {
      setMounted(false);
    }, 320);

    return () => window.clearTimeout(timeout);
  }, [open, portalReady]);

  // Prevent background scrolling.
  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  // Keyboard accessibility and focus management.
  useEffect(() => {
    if (!open || !portalReady) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const frame = window.requestAnimationFrame(() => {
      closeButtonRef.current?.focus();
    });

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable =
        panelRef.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );

      if (!focusable?.length) {
        event.preventDefault();
        panelRef.current?.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        document.activeElement === last
      ) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.cancelAnimationFrame(frame);
      document.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [open, portalReady]);

  if (!portalReady || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex min-h-svh items-end justify-center overflow-y-auto sm:items-center sm:p-6"
      data-scanner-modal
    >
      {/* Background overlay */}
      <button
        type="button"
        aria-label="Close receipt options"
        tabIndex={-1}
        onClick={() => onCloseRef.current()}
        className={`absolute inset-0 cursor-default bg-black/50 backdrop-blur-[4px] transition-opacity duration-300 motion-reduce:transition-none ${
          visible ? "opacity-100" : "opacity-0"
        }`}
      />

      {/* Modal */}
      <section
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="scanner-sheet-title"
        tabIndex={-1}
        className={`relative z-10 my-0 flex max-h-[88dvh] w-full max-w-[560px] flex-col overflow-y-auto rounded-t-[28px] border border-neutral-200 bg-white px-5 pb-[calc(24px+env(safe-area-inset-bottom))] pt-3 shadow-[0_-15px_70px_rgba(0,0,0,0.16)] transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none sm:my-auto sm:max-h-[85dvh] sm:rounded-[28px] sm:px-7 sm:pb-7 sm:pt-7 ${
          visible
            ? "translate-y-0 opacity-100 sm:scale-100"
            : "translate-y-full opacity-0 sm:translate-y-4 sm:scale-[0.98]"
        }`}
      >
        {/* Mobile drag indicator */}
        <div className="mx-auto mb-5 h-1 w-10 shrink-0 rounded-full bg-neutral-200 sm:hidden" />

        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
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
            onClick={() => onCloseRef.current()}
            aria-label="Close receipt options"
            className="flex size-9 shrink-0 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition-all duration-200 hover:rotate-90 hover:bg-neutral-100 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
          >
            <X size={17} />
          </button>
        </div>

        {/* Receipt options */}
        <div className="mt-7 space-y-3">
          {options.map((option) => {
            const Icon = option.icon;

            return (
              <Link
                key={option.title}
                href={option.href}
                onClick={() => onCloseRef.current()}
                className="group flex min-h-[76px] items-center gap-4 rounded-2xl border border-neutral-200 bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-neutral-400 hover:bg-neutral-50 hover:shadow-[0_5px_20px_rgba(0,0,0,0.05)] active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-800 transition-all duration-200 group-hover:bg-neutral-950 group-hover:text-white">
                  <Icon size={20} strokeWidth={1.9} />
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
                  className="shrink-0 text-neutral-400 transition-transform duration-200 group-hover:translate-x-1 group-hover:text-neutral-900"
                />
              </Link>
            );
          })}
        </div>

        {/* Security footer */}
        <div className="mt-6 flex shrink-0 items-center justify-center gap-2 border-t border-neutral-100 pt-5 text-[11px] text-neutral-400">
          <ShieldCheck size={14} />
          Your receipt images are stored privately.
        </div>
      </section>
    </div>,
    document.body
  );
}
