
import { ScanLine, ShieldCheck, Sparkles } from "lucide-react";
import ScannerLauncher from "./scanner-launcher";

export default function ScannerPromo() {
  return (
    <section className="relative isolate overflow-hidden rounded-2xl bg-neutral-950 text-white">
      <div className="pointer-events-none absolute -right-24 -top-32 size-80 rounded-full border border-white/[0.08]" />
      <div className="pointer-events-none absolute -right-12 -top-20 size-60 rounded-full border border-white/[0.08]" />
      <div className="pointer-events-none absolute -bottom-36 right-1/4 size-72 rounded-full bg-white/[0.035] blur-3xl" />

      <div className="relative grid items-center gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_auto] lg:p-10">
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1.5">
            <Sparkles size={13} className="text-neutral-300" />
            <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-neutral-300">
              Your receipt workspace
            </span>
          </div>

          <h2 className="mt-5 text-2xl font-bold leading-tight tracking-tight sm:text-3xl lg:text-[38px]">
            Your next receipt.
            <br />
            One simple scan.
          </h2>

          <p className="mt-4 max-w-md text-sm leading-7 text-neutral-400">
            Capture purchases using your camera, extract
            information with AI, and keep your financial
            records organized.
          </p>

          <div className="mt-7">
            <ScannerLauncher />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[10px] text-neutral-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={13} />
              Private receipt storage
            </span>

            <span className="inline-flex items-center gap-1.5">
              <ScanLine size={13} />
              In-app camera scanning
            </span>
          </div>
        </div>

        <div className="hidden items-center justify-center lg:flex">
          <div className="relative flex size-44 items-center justify-center rounded-full border border-white/10 bg-white/[0.035]">
            <div className="absolute inset-5 rounded-full border border-white/10" />

            <div className="flex size-24 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.07] shadow-2xl">
              <ScanLine
                size={52}
                strokeWidth={1.15}
                className="text-white"
              />
            </div>

            <span className="absolute right-5 top-6 size-2 rounded-full bg-white shadow-[0_0_12px_rgba(255,255,255,0.8)]" />
          </div>
        </div>
      </div>
    </section>
  );
}
