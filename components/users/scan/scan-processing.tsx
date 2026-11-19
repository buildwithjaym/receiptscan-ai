
import { ScanLine } from "lucide-react";
import ScanProgress, { type ProcessingStage } from "./scan-progress";

type ScanProcessingProps = {
  stage: ProcessingStage;
};

export default function ScanProcessing({
  stage,
}: ScanProcessingProps) {
  return (
    <section
      aria-live="polite"
      className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="mx-auto max-w-sm text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-neutral-950 text-white">
          <ScanLine size={25} />
        </span>

        <h2 className="mt-5 text-lg font-bold tracking-tight">
          Processing your receipt
        </h2>

        <p className="mt-2 text-xs leading-6 text-neutral-500">
          Please keep this window open while your receipt
          is being processed.
        </p>
      </div>

      <div className="mx-auto mt-8 max-w-sm">
        <ScanProgress currentStage={stage} />
      </div>
    </section>
  );
}
