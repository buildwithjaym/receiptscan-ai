
"use client";

type ScanViewfinderProps = {
  active: boolean;
};

export default function ScanViewfinder({
  active,
}: ScanViewfinderProps) {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-8 py-14 sm:px-12 sm:py-16">
      <div
        className={`relative aspect-[3/4] w-full max-w-[320px] overflow-hidden rounded-xl border border-white/30 transition-opacity duration-500 ${
          active ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="absolute left-0 top-0 size-9 rounded-tl-xl border-l-[3px] border-t-[3px] border-white" />

        <span className="absolute right-0 top-0 size-9 rounded-tr-xl border-r-[3px] border-t-[3px] border-white" />

        <span className="absolute bottom-0 left-0 size-9 rounded-bl-xl border-b-[3px] border-l-[3px] border-white" />

        <span className="absolute bottom-0 right-0 size-9 rounded-br-xl border-b-[3px] border-r-[3px] border-white" />

        {active && (
          <div className="absolute inset-x-2 top-0 h-px animate-[scan_3s_ease-in-out_infinite] bg-white shadow-[0_0_12px_2px_rgba(255,255,255,0.65)]" />
        )}

        <div className="absolute inset-x-0 bottom-4 text-center">
          <span className="rounded-full bg-black/50 px-3 py-2 text-[10px] font-medium text-white backdrop-blur-md">
            Keep the entire receipt inside the frame
          </span>
        </div>
      </div>
    </div>
  );
}
