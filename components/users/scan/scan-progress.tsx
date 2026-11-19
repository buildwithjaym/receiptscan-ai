
import { Check, Circle, LoaderCircle } from "lucide-react";

export type ProcessingStage =
  | "uploading"
  | "preparing"
  | "extracting"
  | "identifying"
  | "review";

const stages = [
  { id: "uploading", label: "Uploading receipt" },
  { id: "preparing", label: "Preparing image" },
  { id: "extracting", label: "Extracting text" },
  { id: "identifying", label: "Identifying receipt details" },
  { id: "review", label: "Preparing review" },
] as const;

type ScanProgressProps = {
  currentStage: ProcessingStage;
};

export default function ScanProgress({
  currentStage,
}: ScanProgressProps) {
  const currentIndex = stages.findIndex(
    (stage) => stage.id === currentStage
  );

  return (
    <div className="space-y-4">
      {stages.map((stage, index) => {
        const completed = index < currentIndex;
        const active = index === currentIndex;

        return (
          <div key={stage.id} className="flex items-center gap-3">
            <span
              className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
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
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <Circle size={14} />
              )}
            </span>

            <span
              className={`text-xs ${
                active
                  ? "font-bold text-neutral-950"
                  : completed
                    ? "font-medium text-neutral-700"
                    : "text-neutral-400"
              }`}
            >
              {stage.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
