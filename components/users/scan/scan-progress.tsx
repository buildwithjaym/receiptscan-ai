
"use client";

import {
  Check,
  Circle,
  LoaderCircle,
  Sparkles,
} from "lucide-react";

export type ProcessingStage =
  | "uploading"
  | "preparing"
  | "extracting"
  | "identifying"
  | "review";

const stages = [
  { id: "uploading", label: "Uploading receipt" },
  { id: "preparing", label: "Preparing image" },
  { id: "extracting", label: "Extracting receipt text" },
  { id: "identifying", label: "Identifying transaction details" },
  { id: "review", label: "Preparing your review" },
] as const;

type Props = {
  currentStage: ProcessingStage;
  progress?: number | null;
};


export default function ScanProgress({
  currentStage,
  progress = null,
}: Props) {
  const currentIndex = stages.findIndex(
    (stage) => stage.id === currentStage
  );

  const safeProgress =
    progress === null
      ? null
      : Math.min(100, Math.max(0, progress));

  const activeStage = stages[currentIndex];

  return (
    <section className="w-full space-y-6">
      {/* Progress heading */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Sparkles size={15} className="text-neutral-500" />
            <span className="text-xs font-bold text-neutral-950">
              Processing receipt
            </span>
          </div>

          <p className="mt-1 text-[11px] text-neutral-500">
            {activeStage?.label ?? "Processing"}
          </p>
        </div>

        <span className="text-xl font-bold tabular-nums tracking-tight text-neutral-950">
          {safeProgress === null ? (
            <LoaderCircle
              size={19}
              className="animate-spin"
            />
          ) : (
            `${Math.round(safeProgress)}%`
          )}
        </span>
      </div>

      {/* Progress bar */}
      <div
        className="h-2 overflow-hidden rounded-full bg-neutral-100"
        role="progressbar"
        aria-label="Receipt processing progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={safeProgress ?? undefined}
        aria-valuetext={
          safeProgress === null
            ? `${activeStage?.label ?? "Processing"} in progress`
            : `${Math.round(safeProgress)} percent`
        }
      >
        {safeProgress === null ? (
          <div className="h-full w-1/3 animate-[scan-progress_1.5s_ease-in-out_infinite] rounded-full bg-neutral-950" />
        ) : (
          <div
            className="h-full rounded-full bg-neutral-950 transition-[width] duration-300 ease-out"
            style={{ width: `${safeProgress}%` }}
          />
        )}
      </div>

      {/* Processing stages */}
      <div className="space-y-4">
        {stages.map((stage, index) => {
          const completed = index < currentIndex;
          const active = index === currentIndex;

          return (
            <div
              key={stage.id}
              className="flex items-center gap-3"
            >
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                  completed
                    ? "bg-neutral-950 text-white"
                    : active
                      ? "border border-neutral-950 bg-white text-neutral-950"
                      : "bg-neutral-100 text-neutral-400"
                }`}
              >
                {completed ? (
                  <Check size={15} />
                ) : active ? (
                  <LoaderCircle
                    size={16}
                    className="animate-spin"
                  />
                ) : (
                  <Circle size={13} />
                )}
              </span>

              <span
                className={`text-xs transition-colors duration-300 ${
                  active
                    ? "font-bold text-neutral-950"
                    : completed
                      ? "font-medium text-neutral-600"
                      : "text-neutral-400"
                }`}
              >
                {stage.label}
              </span>

              {completed && (
                <span className="ml-auto text-[10px] font-medium text-neutral-400">
                  Completed
                </span>
              )}

              {active && (
                <span className="ml-auto text-[10px] font-semibold text-neutral-700">
                  In progress
                </span>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
