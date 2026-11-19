
import {
  CheckCircle2,
  ScanLine,
  Sparkles,
  ShieldCheck,
} from "lucide-react";

import ScanProgress, {
  type ProcessingStage,
} from "./scan-progress";

type Props = {
  stage: ProcessingStage;
};

const stageContent: Record<
  ProcessingStage,
  { title: string; description: string }
> = {
  uploading: {
    title: "Uploading your receipt",
    description:
      "Securely sending your receipt image for AI processing.",
  },
  preparing: {
    title: "Preparing your image",
    description:
      "Getting the image ready for accurate text recognition.",
  },
  extracting: {
    title: "Gemini is analyzing your receipt",
    description:
      "Reading the receipt and identifying merchant information, purchased items, prices, and transaction details.",
  },
  identifying: {
    title: "Checking extracted information",
    description:
      "Organizing receipt details and checking financial values for consistency.",
  },
  review: {
    title: "Your receipt is ready!",
    description:
      "Receipt information has been extracted. You can now review and edit the details.",
  },
};

export default function ScanProcessing({ stage }: Props) {
  const content = stageContent[stage];
  const completed = stage === "review";

  return (
    <section
      aria-live="polite"
      aria-busy={!completed}
      className="mx-auto w-full max-w-xl overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-sm"
    >
      <div className="border-b border-neutral-100 px-5 py-5 sm:px-7">
        <div className="flex items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-neutral-950 text-white">
            {completed ? (
              <CheckCircle2 size={22} />
            ) : (
              <Sparkles size={21} className="animate-pulse" />
            )}
          </span>

          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-neutral-400">
              ReceiptScan AI
            </p>
            <h2 className="mt-1 text-sm font-bold text-neutral-950">
              {completed ? "Analysis completed" : "AI receipt analysis"}
            </h2>
          </div>

          <span className="ml-auto shrink-0 rounded-full bg-neutral-100 px-3 py-1.5 text-[9px] font-semibold text-neutral-600">
            {completed ? "Completed" : "In progress"}
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-7">
        <div className="relative flex h-36 items-center justify-center overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50 sm:h-44">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e5e5_1px,transparent_1px),linear-gradient(to_bottom,#e5e5e5_1px,transparent_1px)] bg-[size:24px_24px] opacity-40" />

          <div className="relative flex size-20 items-center justify-center rounded-2xl border border-neutral-200 bg-white shadow-sm">
            <ScanLine
              size={38}
              strokeWidth={1.4}
              className="text-neutral-900"
            />

            {!completed && (
              <div className="receipt-scan-line absolute inset-x-2 h-0.5 rounded-full bg-neutral-950 shadow-[0_0_10px_rgba(0,0,0,0.4)]" />
            )}
          </div>

          <div className="absolute bottom-3 flex items-center gap-2 rounded-full border border-neutral-200 bg-white/90 px-3 py-1.5 backdrop-blur-sm">
            <Sparkles
              size={12}
              className={completed ? "text-neutral-900" : "animate-pulse text-neutral-700"}
            />
            <span className="text-[9px] font-semibold text-neutral-600">
              {completed
                ? "Extraction successful"
                : "Powered by Gemini AI"}
            </span>
          </div>
        </div>

        <div className="mt-6 text-center">
          <h3 className="text-lg font-bold tracking-tight text-neutral-950">
            {content.title}
          </h3>

          <p className="mx-auto mt-2 max-w-sm text-xs leading-6 text-neutral-500">
            {content.description}
          </p>
        </div>

        <div className="mt-8">
          <ScanProgress currentStage={stage} />
        </div>

        <div className="mt-6 flex items-center justify-center gap-2 border-t border-neutral-100 pt-4">
          <ShieldCheck size={13} className="text-neutral-400" />
          <span className="text-[10px] text-neutral-400">
            Your receipt is processed securely
          </span>
        </div>
      </div>
    </section>
  );
}
