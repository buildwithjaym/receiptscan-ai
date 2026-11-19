
import { Check, Circle, LoaderCircle } from "lucide-react";

export type ProcessingStage =
  | "uploading"
  | "preparing"
  | "extracting"
  | "identifying"
  | "review";

const stages: {
  id: ProcessingStage;
  label: string;
}[] = [
  { id: "uploading", label: "Upload" },
  { id: "preparing", label: "Prepare" },
  { id: "extracting", label: "Analyze" },
  { id: "identifying", label: "Verify" },
  { id: "review", label: "Review" },
];

const progressValues: Record<ProcessingStage, number> = {
  uploading: 10,
  preparing: 28,
  extracting: 62,
  identifying: 85,
  review: 100,
};

type ScanProgressProps = {
  currentStage: ProcessingStage;
};

export default function ScanProgress({
  currentStage,
}: ScanProgressProps) {
  const currentIndex = stages.findIndex(
    (stage) => stage.id === currentStage
  );

  const progress = progressValues[currentStage];

  return (
    <div className="w-full space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold text-neutral-900">
            Processing progress
          </p>
          <p className="mt-1 text-[10px] text-neutral-400">
            {currentStage === "review"
              ? "Receipt analysis completed"
              : `Step ${currentIndex + 1} of ${stages.length}`}
          </p>
        </div>

        <span
          className="text-sm font-bold tabular-nums text-neutral-950"
          aria-live="polite"
        >
          {progress}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Receipt processing progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
        className="h-2.5 overflow-hidden rounded-full bg-neutral-100"
      >
        <div
          className="relative h-full rounded-full bg-neutral-950 transition-[width] duration-700 ease-in-out"
          style={{ width: `${progress}%` }}
        >
          {currentStage !== "review" && (
            <div className="absolute inset-0 animate-pulse rounded-full bg-white/25" />
          )}
        </div>
      </div>

      <div className="grid grid-cols-5 gap-1">
        {stages.map((stage, index) => {
          const completed =
            index < currentIndex || currentStage === "review";

          const active =
            index === currentIndex && currentStage !== "review";

          return (
            <div
              key={stage.id}
              className="flex min-w-0 flex-col items-center gap-2"
            >
              <span
                className={`flex size-7 items-center justify-center rounded-full transition-all duration-500 ${
                  completed
                    ? "bg-neutral-950 text-white"
                    : active
                      ? "border-2 border-neutral-950 bg-white text-neutral-950 shadow-sm"
                      : "bg-neutral-100 text-neutral-400"
                }`}
              >
                {completed ? (
                  <Check size={13} strokeWidth={3} />
                ) : active ? (
                  <LoaderCircle size={14} className="animate-spin" />
                ) : (
                  <Circle size={11} />
                )}
              </span>

              <span
                className={`truncate text-[9px] sm:text-[10px] ${
                  completed || active
                    ? "font-bold text-neutral-900"
                    : "font-medium text-neutral-400"
                }`}
              >
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
