
type ScanViewfinderProps = {
  active: boolean;
};

export default function ScanViewfinder({
  active,
}: ScanViewfinderProps) {
  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 sm:p-10">
      <div
        className={`relative aspect-[3/4] w-full max-w-[300px] rounded-2xl border border-white/70 transition-all duration-500 ${
          active
            ? "opacity-100"
            : "opacity-50"
        }`}
      >
        <span className="absolute -left-px -top-px size-8 rounded-tl-2xl border-l-[3px] border-t-[3px] border-white" />
        <span className="absolute -right-px -top-px size-8 rounded-tr-2xl border-r-[3px] border-t-[3px] border-white" />
        <span className="absolute -bottom-px -left-px size-8 rounded-bl-2xl border-b-[3px] border-l-[3px] border-white" />
        <span className="absolute -bottom-px -right-px size-8 rounded-br-2xl border-b-[3px] border-r-[3px] border-white" />

        {active && (
          <div className="absolute inset-x-3 top-1/2 h-px animate-pulse bg-white/70 shadow-[0_0_12px_rgba(255,255,255,0.8)]" />
        )}

        <div className="absolute -bottom-10 left-0 right-0 text-center">
          <span className="rounded-full bg-black/45 px-3 py-1.5 text-[10px] font-medium text-white backdrop-blur-md">
            Align your receipt within the frame
          </span>
        </div>
      </div>
    </div>
  );
}
