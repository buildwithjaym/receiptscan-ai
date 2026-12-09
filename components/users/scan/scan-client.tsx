
"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  Camera,
  Upload,
  Sparkles,
  RefreshCw,
  ShieldCheck,
  Check,
  Circle,
  LoaderCircle,
  Keyboard,
  ImagePlus,
} from "lucide-react";

import ScanCamera from "./scan-camera";
import ScanUpload from "./scan-upload";
import ScanPreview from "./scan-preview";
import ScanReview from "./scan-review";
import ScanSuccess from "./scan-success";
import ScanError from "./scan-error";
import ScanHeader from "./scan-header";
import { optimizeReceiptImage } from "@/lib/image/optimize-receipt-image";

import type { ReceiptDetails } from "./scan-receipt-details";
import type { ScanReceiptItem } from "./scan-receipt-items";

import {
  extractScannedReceipt,
  saveScannedReceipt,
} from "@/app/users/scan/actions";

type ReceiptExtraction = NonNullable<
  Awaited<ReturnType<typeof extractScannedReceipt>>["extraction"]
>;

type Category = {
  id: string;
  name: string;
  icon: string | null;
};

type Props = {
  categories: Category[];
  initialMode?: ScanMode;
};

export type ScanMode = "default" | "camera" | "upload" | "manual";

type Step =
  | "capture"
  | "manual"
  | "preview"
  | "processing"
  | "review"
  | "success";

type ImageSource = "camera" | "upload";

type ProcessingStage =
  | "preparing"
  | "optimizing"
  | "uploading"
  | "extracting"
  | "identifying"
  | "complete";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const PROCESSING_STAGES = [
  {
    id: "preparing",
    label: "Preparing receipt image",
    description: "Checking the selected image.",
  },
  {
    id: "optimizing",
    label: "Optimizing receipt image",
    description: "Resizing and compressing the image while preserving readability.",
  },
  {
    id: "uploading",
    label: "Sending receipt image",
    description: "Securely submitting the optimized image for analysis.",
  },
  {
    id: "extracting",
    label: "Analyzing with Gemini AI",
    description: "Reading merchant details, purchased items and financial amounts.",
  },
  {
    id: "identifying",
    label: "Organizing receipt information",
    description: "Validating and preparing the extracted transaction details.",
  },
  {
    id: "complete",
    label: "Receipt ready for review",
    description: "Your extracted receipt information is ready.",
  },
] as const;

const PROCESSING_STAGE_TARGETS: Record<
  Exclude<ProcessingStage, "complete">,
  number
> = {
  preparing: 8,
  optimizing: 20,
  uploading: 32,
  extracting: 92,
  identifying: 97,
};

const initialDetails: ReceiptDetails = {
  merchant_name: "",
  receipt_date: "",
  category_id: "",
  currency_code: "",
  subtotal: "",
  tax_amount: "",
  discount_amount: "",
  total_amount: "",
  payment_method: "",
  notes: "",
};

function getTodayKey() {
  const now = new Date();

  return [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
}

function createManualDetails(): ReceiptDetails {
  return {
    ...initialDetails,
    receipt_date: getTodayKey(),
    currency_code: "PHP",
    subtotal: "0",
    tax_amount: "0",
    discount_amount: "0",
    total_amount: "",
  };
}

function toInputValue(
  value: number | null | undefined
): string {
  return value === null || value === undefined
    ? ""
    : String(value);
}

function isValidNumber(value: string): boolean {
  return (
    value.trim() !== "" &&
    Number.isFinite(Number(value))
  );
}

function buildExtractionNotes(
  existingNotes: string,
  data: ReceiptExtraction
): string {
  const generatedPrefixes = [
    "Branch:",
    "Merchant address:",
    "Contact number:",
    "TIN:",
    "Receipt number:",
    "Transaction time:",
  ];

  const preservedNotes = existingNotes
    .split("\n")
    .filter(
      (line) =>
        !generatedPrefixes.some((prefix) =>
          line.startsWith(prefix)
        )
    );

  const extractedNotes = [
    data.merchant.branch
      ? `Branch: ${data.merchant.branch}`
      : "",
    data.merchant.address
      ? `Merchant address: ${data.merchant.address}`
      : "",
    data.merchant.contact_number
      ? `Contact number: ${data.merchant.contact_number}`
      : "",
    data.merchant.tin
      ? `TIN: ${data.merchant.tin}`
      : "",
    data.merchant.receipt_number
      ? `Receipt number: ${data.merchant.receipt_number}`
      : "",
    data.transaction.time
      ? `Transaction time: ${data.transaction.time}`
      : "",
  ].filter(Boolean);

  return [...preservedNotes, ...extractedNotes]
    .filter(Boolean)
    .join("\n");
}

function ProcessingView({
  stage,
  progress,
}: {
  stage: ProcessingStage;
  progress: number;
}) {
  const currentIndex = PROCESSING_STAGES.findIndex(
    (item) => item.id === stage
  );

  const isComplete = stage === "complete";
  const displayedProgress = Math.min(100, Math.max(0, Math.round(progress)));

  return (
    <section
      role="status"
      aria-live="polite"
      className="mx-auto flex min-h-[420px] w-full max-w-xl flex-col items-center justify-center rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-10"
    >
      <div className="relative flex size-16 items-center justify-center rounded-2xl bg-neutral-950 text-white shadow-lg">
        {isComplete ? (
          <Check size={28} className="animate-in zoom-in duration-300" />
        ) : (
          <Sparkles size={27} className="animate-pulse" />
        )}
        <span
          className={`absolute -right-1 -top-1 size-3 rounded-full border-2 border-white ${
            isComplete ? "bg-emerald-500" : "bg-amber-400 animate-pulse"
          }`}
        />
      </div>

      <h2 className="mt-6 text-center text-lg font-bold tracking-tight text-neutral-950">
        {isComplete ? "Your receipt is ready!" : "Analyzing your receipt"}
      </h2>

      <p className="mt-2 max-w-sm text-center text-xs leading-6 text-neutral-500">
        {isComplete
          ? "ReceiptScan AI has finished extracting your receipt information. You can now review the details."
          : "ReceiptScan AI is processing your receipt and extracting your transaction information."}
      </p>

      <div className="mt-8 w-full max-w-sm">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-semibold text-neutral-700">
            {isComplete ? "Processing complete" : "Processing progress"}
          </span>

          <span className="text-xs font-bold tabular-nums text-neutral-950">
            {displayedProgress}%
          </span>
        </div>

        <div
          className="h-2.5 overflow-hidden rounded-full bg-neutral-100"
          role="progressbar"
          aria-label="Receipt processing progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={displayedProgress}
        >
          <div
            className={`relative h-full rounded-full transition-[width] duration-300 ease-out ${
              isComplete ? "bg-emerald-600" : "bg-neutral-950"
            }`}
            style={{ width: `${displayedProgress}%` }}
          >
            {!isComplete && displayedProgress > 0 && (
              <span className="absolute inset-0 animate-pulse bg-white/15" />
            )}
          </div>
        </div>

        <div className="mt-7 space-y-4">
          {PROCESSING_STAGES.map((item, index) => {
            const completed = isComplete || index < currentIndex;
            const active = !isComplete && index === currentIndex;

            return (
              <div
                key={item.id}
                className="flex items-start gap-3"
              >
                <span
                  className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                    completed
                      ? "bg-neutral-950 text-white"
                      : active
                        ? "border border-neutral-950 bg-white text-neutral-950"
                        : "bg-neutral-100 text-neutral-400"
                  }`}
                >
                  {completed ? (
                    <Check size={14} />
                  ) : active ? (
                    <LoaderCircle
                      size={15}
                      className="animate-spin"
                    />
                  ) : (
                    <Circle size={13} />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-xs ${
                      active
                        ? "font-bold text-neutral-950"
                        : completed
                          ? "font-medium text-neutral-600"
                          : "text-neutral-400"
                    }`}
                  >
                    {item.label}
                  </p>

                  {active && (
                    <p className="mt-1 text-[10px] leading-5 text-neutral-500">
                      {item.description}
                    </p>
                  )}
                </div>

                {completed && (
                  <Check
                    size={15}
                    className="mt-1 shrink-0 text-emerald-600"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <p className="mt-8 text-center text-[10px] text-neutral-400">
        {isComplete
          ? "Opening your receipt review..."
          : "Please keep this page open while your receipt is being processed."}
      </p>
    </section>
  );
}

export default function ScanClient({
  categories,
  initialMode = "default",
}: Props) {
  const isManualMode = initialMode === "manual";

  const [step, setStep] = useState<Step>(
    isManualMode ? "manual" : "capture"
  );

  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState<ImageSource>("camera");
  const [imageUrl, setImageUrl] = useState("");

  const [details, setDetails] = useState<ReceiptDetails>(() =>
    isManualMode ? createManualDetails() : initialDetails
  );

  const [items, setItems] = useState<ScanReceiptItem[]>([]);

  const [extraction, setExtraction] =
    useState<ReceiptExtraction | null>(null);

  const [receiptId, setReceiptId] = useState("");
  const [error, setError] = useState("");

  const [isRotating, setIsRotating] = useState(false);

  const [processingStage, setProcessingStage] =
    useState<ProcessingStage>("preparing");
  const [processingProgress, setProcessingProgress] = useState(0);

  const [isExtracting, startExtraction] = useTransition();
  const [isSaving, startSaving] = useTransition();

  const isBusy = isExtracting || isSaving;

  useEffect(() => {
    if (step !== "processing") {
      return;
    }

    if (processingStage === "complete") {
      setProcessingProgress(100);
      return;
    }

    const target = PROCESSING_STAGE_TARGETS[processingStage];

    const intervalId = window.setInterval(() => {
      setProcessingProgress((current) => {
        if (current >= target) {
          return current;
        }

        const increment = current < 60 ? 2 : 1;
        return Math.min(target, current + increment);
      });
    }, 140);

    return () => window.clearInterval(intervalId);
  }, [step, processingStage]);

  useEffect(() => {
    if (!file) {
      setImageUrl("");
      return;
    }

    const url = URL.createObjectURL(file);

    setImageUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  function waitForPaint(): Promise<void> {
    return new Promise((resolve) => {
      requestAnimationFrame(() => resolve());
    });
  }

  async function handleRotate() {
    if (!file || isRotating || isBusy) return;

    setIsRotating(true);

    const originalUrl = URL.createObjectURL(file);

    try {
      const image = new Image();
      image.src = originalUrl;

      await image.decode();

      const canvas = document.createElement("canvas");

      canvas.width = image.naturalHeight;
      canvas.height = image.naturalWidth;

      const context = canvas.getContext("2d");

      if (!context) {
        throw new Error("Unable to create image canvas.");
      }

      context.translate(
        canvas.width / 2,
        canvas.height / 2
      );

      context.rotate(Math.PI / 2);

      context.drawImage(
        image,
        -image.naturalWidth / 2,
        -image.naturalHeight / 2
      );

      const outputType =
        file.type === "image/png"
          ? "image/png"
          : "image/jpeg";

      const blob = await new Promise<Blob>(
        (resolve, reject) => {
          canvas.toBlob(
            (result) => {
              if (result) {
                resolve(result);
              } else {
                reject(new Error("Image rotation failed."));
              }
            },
            outputType,
            0.94
          );
        }
      );

      if (blob.size > MAX_FILE_SIZE) {
        throw new Error(
          "The rotated image exceeds the 10 MB limit."
        );
      }

      const extension =
        outputType === "image/png" ? "png" : "jpg";

      const rotatedFile = new File(
        [blob],
        `receipt-${Date.now()}.${extension}`,
        {
          type: outputType,
          lastModified: Date.now(),
        }
      );

      setFile(rotatedFile);

      toast.success("Receipt rotated successfully.");
    } catch (error) {
      console.error("[ReceiptScan] Rotation error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to rotate receipt image."
      );
    } finally {
      URL.revokeObjectURL(originalUrl);
      setIsRotating(false);
    }
  }

  function handleFile(
    selectedFile: File,
    selectedSource: ImageSource
  ) {
    if (!ALLOWED_TYPES.includes(selectedFile.type)) {
      toast.error(
        "Please select a JPG, PNG or WebP receipt image."
      );
      return;
    }

    if (selectedFile.size === 0) {
      toast.error("The selected image is empty.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      toast.error("Receipt images must not exceed 10 MB.");
      return;
    }

    setError("");
    setExtraction(null);
    setItems([]);
    setReceiptId("");
    setDetails(initialDetails);

    setFile(selectedFile);
    setSource(selectedSource);
    setStep("preview");
  }

  function clearSelectedFile() {
    setFile(null);
    setExtraction(null);
    setItems([]);
    setReceiptId("");
    setError("");
    setDetails(initialDetails);
    setProcessingProgress(0);
    setProcessingStage("preparing");
    setStep("capture");
  }

  function resetScan() {
    setFile(null);
    setItems([]);
    setExtraction(null);
    setReceiptId("");
    setError("");
    setDetails(isManualMode ? createManualDetails() : initialDetails);
    setSource("camera");
    setProcessingStage("preparing");
    setProcessingProgress(0);
    setStep(isManualMode ? "manual" : "capture");
  }

  function handleExtraction() {
    if (!file || isBusy || isRotating) return;

    const selectedFile = file;

    setError("");
    setProcessingProgress(0);
    setProcessingStage("preparing");
    setStep("processing");

    startExtraction(async () => {
      let imageForRequest = selectedFile;

      try {
        await waitForPaint();

        setProcessingStage("optimizing");
        await waitForPaint();

        imageForRequest = await optimizeReceiptImage(selectedFile);

        if (imageForRequest.size > MAX_FILE_SIZE) {
          throw new Error(
            "The optimized receipt image still exceeds the 10 MB limit."
          );
        }

        // Keep the optimized image as the selected file so the same
        // image is later sent to Supabase when the user saves the receipt.
        if (imageForRequest !== selectedFile) {
          setFile(imageForRequest);
        }

        console.info("[ReceiptScan] Image prepared for extraction.", {
          originalSize: selectedFile.size,
          optimizedSize: imageForRequest.size,
          fileName: imageForRequest.name,
          fileType: imageForRequest.type,
        });

        setProcessingStage("uploading");
        await waitForPaint();

        const formData = new FormData();
        formData.append("image", imageForRequest, imageForRequest.name);

        setProcessingStage("extracting");
        await waitForPaint();

        console.info("[ReceiptScan] Starting extraction.", {
          fileName: imageForRequest.name,
          fileSize: imageForRequest.size,
          fileType: imageForRequest.type,
        });

        const result = await extractScannedReceipt(formData);

        if (!result.success || !result.extraction) {
          throw new Error(
            result.message || "Receipt extraction failed."
          );
        }

        const data = result.extraction;

        setProcessingStage("identifying");
        setExtraction(data);

        setDetails((previous) => ({
          ...previous,
          merchant_name: data.merchant.name ?? "",
          receipt_date: data.transaction.date ?? "",
          currency_code: data.transaction.currency_code ?? "",
          payment_method: data.transaction.payment_method ?? "",
          subtotal: toInputValue(data.amounts.subtotal),
          tax_amount: toInputValue(data.amounts.tax_amount),
          discount_amount: toInputValue(data.amounts.discount_amount),
          total_amount: toInputValue(data.amounts.total_amount),
          notes: buildExtractionNotes(previous.notes, data),
        }));

        setItems(
          data.items.map((item) => ({
            id: crypto.randomUUID(),
            item_name: item.item_name ?? "",
            quantity: toInputValue(item.quantity),
            unit_price: toInputValue(item.unit_price),
            total_price: toInputValue(item.total_price),
          }))
        );

        // Let React apply the extracted details before marking the
        // operation complete.
        await waitForPaint();

        setProcessingStage("complete");
        setProcessingProgress(100);

        // Keep the completed state visible so users can actually see 100%.
        await new Promise((resolve) => window.setTimeout(resolve, 650));

        setStep("review");

        toast.success("Receipt extracted successfully.");

        if (data.quality.warnings.length > 0) {
          toast.warning(
            "Some receipt information needs manual verification."
          );
        }
      } catch (error) {
        console.error("[ReceiptScan] Extraction failed:", {
          error,
          fileName: imageForRequest.name,
          fileSize: imageForRequest.size,
          fileType: imageForRequest.type,
        });

        const message =
          error instanceof Error
            ? error.message
            : "Unknown extraction error.";

        setError(
          process.env.NODE_ENV === "development"
            ? `Extraction failed: ${message}`
            : "Unable to analyze your receipt. Please try again."
        );

        setProcessingProgress(0);
        setProcessingStage("preparing");
        setStep("preview");

        toast.error("Receipt extraction failed.");
      }
    });
  }

  function handleSave() {
    const isManualEntry = step === "manual" || isManualMode;

    if (isBusy) {
      return;
    }

    if (!isManualEntry && !file) {
      toast.error("Receipt image is missing.");
      return;
    }

    if (!details.merchant_name.trim()) {
      toast.error("Please enter the merchant name.");
      return;
    }

    if (!details.receipt_date) {
      toast.error("Please verify the receipt date.");
      return;
    }

    if (
      !/^[A-Z]{3}$/.test(
        details.currency_code.trim().toUpperCase()
      )
    ) {
      toast.error("Please provide a valid currency code.");
      return;
    }

    const amounts = [
      details.subtotal,
      details.tax_amount,
      details.discount_amount,
      details.total_amount,
    ];

    if (amounts.some((value) => !isValidNumber(value) || Number(value) < 0)) {
      toast.error("Please check all receipt amounts.");
      return;
    }

    const invalidItem = items.find(
      (item) =>
        !item.item_name.trim() ||
        !isValidNumber(item.quantity) ||
        Number(item.quantity) <= 0 ||
        !isValidNumber(item.unit_price) ||
        Number(item.unit_price) < 0 ||
        !isValidNumber(item.total_price) ||
        Number(item.total_price) < 0
    );

    if (invalidItem) {
      toast.error(
        "Please complete and verify all receipt item information."
      );
      return;
    }

    const formData = new FormData();

    if (!isManualEntry && file) {
      formData.append("image", file);
    }

    formData.append("source", isManualEntry ? "manual" : source);

    formData.append(
      "details",
      JSON.stringify({
        ...details,
        currency_code: details.currency_code.toUpperCase(),
      })
    );

    formData.append(
      "items",
      JSON.stringify(
        items.map((item) => ({
          item_name: item.item_name.trim(),
          quantity: Number(item.quantity),
          unit_price: Number(item.unit_price),
          total_price: Number(item.total_price),
        }))
      )
    );

    if (extraction?.quality) {
      formData.append(
        "extractionMetadata",
        JSON.stringify(extraction.quality)
      );
    }

    setError("");

    startSaving(async () => {
      try {
        const result = await saveScannedReceipt(formData);

        if (!result.success) {
          setError(result.message);
          toast.error(result.message);
          return;
        }

        setReceiptId(result.receiptId ?? "");
        setStep("success");

        toast.success(result.message);
      } catch (error) {
        console.error("[ReceiptScan] Save failed:", error);

        setError(
          "Unable to save your receipt. Please try again."
        );

        toast.error("Something went wrong while saving.");
      }
    });
  }

  return (
    <div className="min-w-0 space-y-6 sm:space-y-7">
      <ScanHeader />

      {error && (
        <ScanError
          message={error}
          onRetry={() => {
            setError("");

            if (step === "preview") {
              handleExtraction();
            }
          }}
        />
      )}

      {step === "capture" && initialMode === "upload" && (
        <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[1fr_320px]">
          <section className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-neutral-950 text-white">
                <ImagePlus size={20} />
              </span>

              <div className="min-w-0">
                <h2 className="text-sm font-bold text-neutral-950">
                  Upload a receipt
                </h2>

                <p className="mt-1 text-xs leading-6 text-neutral-500">
                  Choose a JPG, PNG or WebP photo of your receipt.
                  The image will be analyzed automatically after
                  upload.
                </p>
              </div>
            </div>

            <div className="mt-5">
              <ScanUpload
                autoOpen
                onSelect={(selectedFile) =>
                  handleFile(selectedFile, "upload")
                }
              />
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-neutral-100 pt-4 text-xs font-semibold">
              <Link
                href="/users/scan?mode=camera"
                className="inline-flex items-center gap-2 text-neutral-600 transition hover:text-neutral-950"
              >
                <Camera size={15} />
                Use camera instead
              </Link>

              <Link
                href="/users/scan?mode=manual"
                className="inline-flex items-center gap-2 text-neutral-600 transition hover:text-neutral-950"
              >
                <Keyboard size={15} />
                Enter manually
              </Link>
            </div>
          </section>

          <aside className="space-y-4">
            <div className="rounded-2xl border border-neutral-200 bg-white p-5">
              <h2 className="text-sm font-bold text-neutral-950">
                Before uploading
              </h2>

              <p className="mt-2 text-xs leading-6 text-neutral-500">
                Use a clear, well-lit photo. Keep the entire
                receipt visible and avoid glare or shadows.
              </p>

              <div className="mt-5 space-y-3 text-xs text-neutral-600">
                <div className="flex items-center gap-3">
                  <Check size={16} />
                  Entire receipt is in frame
                </div>

                <div className="flex items-center gap-3">
                  <Check size={16} />
                  Text is readable
                </div>

                <div className="flex items-center gap-3">
                  <Check size={16} />
                  Image is under 10 MB
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {step === "capture" && initialMode !== "upload" && (
        <div className="grid min-w-0 items-start gap-5 xl:grid-cols-[1fr_320px]">
          <ScanCamera
            autoStart={initialMode === "camera"}
            onCapture={(selectedFile) =>
              handleFile(selectedFile, "camera")
            }
          />

          <aside className="space-y-4">
            <div className="rounded-2xl border border-neutral-200 bg-white p-5">
              <h2 className="text-sm font-bold text-neutral-950">
                Scan your receipt
              </h2>

              <p className="mt-2 text-xs leading-6 text-neutral-500">
                Position your receipt within the camera frame.
                Make sure the entire receipt is visible, flat,
                well-lit and readable.
              </p>

              <div className="mt-5 space-y-3">
                <div className="flex items-center gap-3 text-xs text-neutral-600">
                  <Camera size={17} />
                  Capture using your camera
                </div>

                <div className="flex items-center gap-3 text-xs text-neutral-600">
                  <Upload size={17} />
                  Upload an existing receipt
                </div>
              </div>

              <div className="mt-5 border-t border-neutral-100 pt-4">
                <Link
                  href="/users/scan?mode=manual"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-600 transition hover:text-neutral-950"
                >
                  <Keyboard size={15} />
                  Enter a purchase manually
                </Link>
              </div>
            </div>

            <ScanUpload
              onSelect={(selectedFile) =>
                handleFile(selectedFile, "upload")
              }
            />
          </aside>
        </div>
      )}

      {step === "manual" && (
        <div className="min-w-0 space-y-4">
          <div className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-neutral-950 text-white">
                <Keyboard size={20} />
              </span>

              <div className="min-w-0">
                <h2 className="text-sm font-bold text-neutral-950">
                  Enter a purchase manually
                </h2>

                <p className="mt-1 text-xs leading-6 text-neutral-500">
                  Add a purchase without scanning a receipt. Enter
                  the merchant, date and amount, then save it to
                  your expenses.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-neutral-100 pt-4 text-xs font-semibold">
              <Link
                href="/users/scan?mode=camera"
                className="inline-flex items-center gap-2 text-neutral-600 transition hover:text-neutral-950"
              >
                <Camera size={15} />
                Scan with camera
              </Link>

              <Link
                href="/users/scan?mode=upload"
                className="inline-flex items-center gap-2 text-neutral-600 transition hover:text-neutral-950"
              >
                <ImagePlus size={15} />
                Upload receipt
              </Link>
            </div>
          </div>

          <ScanReview
            details={details}
            items={items}
            categories={categories}
            onDetailsChange={setDetails}
            onItemsChange={setItems}
            onSave={handleSave}
            saving={isSaving}
            manual
          />
        </div>
      )}

      {step === "preview" && imageUrl && (
        <div className="mx-auto w-full max-w-2xl space-y-4">
          <button
            type="button"
            onClick={() => setStep("capture")}
            className="flex min-h-10 items-center gap-2 text-xs font-semibold text-neutral-500 transition hover:text-neutral-950"
          >
            <ArrowLeft size={15} />
            Back to scanner
          </button>

          <ScanPreview
            imageUrl={imageUrl}
            onRetake={clearSelectedFile}
            onRotate={handleRotate}
            onReplace={clearSelectedFile}
            onContinue={handleExtraction}
            rotating={isRotating}
          />

          <p className="flex items-center justify-center gap-2 text-[11px] text-neutral-400">
            <Sparkles size={14} />
            Powered by Gemini AI receipt extraction
          </p>
        </div>
      )}

      {step === "processing" && (
        <ProcessingView
          stage={processingStage}
          progress={processingProgress}
        />
      )}

      {step === "review" && (
        <div className="min-w-0 space-y-4">
          <button
            type="button"
            onClick={() => setStep("preview")}
            className="flex min-h-10 items-center gap-2 text-xs font-semibold text-neutral-500 transition hover:text-neutral-950"
          >
            <ArrowLeft size={15} />
            Back to preview
          </button>

          {extraction && (
            <div className="rounded-2xl border border-neutral-200 bg-white p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="flex items-center gap-2 text-xs font-bold text-neutral-900">
                    <ShieldCheck size={16} />
                    AI extraction complete
                  </p>

                  <p className="mt-1 text-[11px] text-neutral-500">
                    Confidence:{" "}
                    {Math.round(
                      extraction.quality.overall_confidence * 100
                    )}
                    % · Image quality:{" "}
                    {extraction.quality.image_quality}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={handleExtraction}
                  className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-neutral-200 px-4 text-xs font-semibold transition hover:bg-neutral-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RefreshCw size={14} />
                  Extract again
                </button>
              </div>

              {extraction.quality.warnings.length > 0 && (
                <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <p className="text-xs font-bold text-amber-900">
                    Please verify these details
                  </p>

                  <ul className="mt-2 list-disc space-y-1 pl-4 text-[11px] leading-5 text-amber-800">
                    {extraction.quality.warnings.map(
                      (warning, index) => (
                        <li key={index}>{warning}</li>
                      )
                    )}
                  </ul>
                </div>
              )}
            </div>
          )}

          <div className="grid min-w-0 items-start gap-5 xl:grid-cols-2">
            <div className="min-w-0 overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 p-3">
              <p className="px-2 py-2 text-xs font-bold text-neutral-800">
                Original receipt
              </p>

              <img
                src={imageUrl}
                alt="Original receipt for review"
                className="mx-auto max-h-[650px] w-full rounded-xl object-contain"
              />
            </div>

            <ScanReview
              details={details}
              items={items}
              categories={categories}
              onDetailsChange={setDetails}
              onItemsChange={setItems}
              onSave={handleSave}
              saving={isSaving}
            />
          </div>
        </div>
      )}

      {step === "success" && (
        <ScanSuccess
          merchantName={details.merchant_name}
          receiptId={receiptId}
          onScanAnother={resetScan}
        />
      )}
    </div>
  );
}
