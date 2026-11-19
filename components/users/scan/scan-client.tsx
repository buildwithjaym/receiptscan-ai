
"use client";

import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  Camera,
  Upload,
  Sparkles,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

import ScanCamera from "./scan-camera";
import ScanUpload from "./scan-upload";
import ScanPreview from "./scan-preview";
import ScanReview from "./scan-review";
import ScanSuccess from "./scan-success";
import ScanError from "./scan-error";
import ScanHeader from "./scan-header";

import type { ReceiptDetails } from "./scan-receipt-details";
import type { ScanReceiptItem } from "./scan-receipt-items";
import type { ReceiptExtraction } from "@/lib/ai/receipt-schema";

import {
  extractScannedReceipt,
  saveScannedReceipt,
} from "@/app/users/scan/actions";

type Category = {
  id: string;
  name: string;
  icon: string | null;
};

type Props = {
  categories: Category[];
};

type Step =
  | "capture"
  | "preview"
  | "processing"
  | "review"
  | "success";

type ImageSource = "camera" | "upload";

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

export default function ScanClient({ categories }: Props) {
  const [step, setStep] = useState<Step>("capture");

  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState<ImageSource>("camera");
  const [imageUrl, setImageUrl] = useState("");

  const [details, setDetails] =
    useState<ReceiptDetails>(initialDetails);

  const [items, setItems] = useState<ScanReceiptItem[]>([]);
  const [extraction, setExtraction] =
    useState<ReceiptExtraction | null>(null);

  const [receiptId, setReceiptId] = useState("");
  const [error, setError] = useState("");

  const [isExtracting, startExtraction] = useTransition();
  const [isSaving, startSaving] = useTransition();

  const isBusy = isExtracting || isSaving;

  useEffect(() => {
    if (!file) {
      setImageUrl("");
      return;
    }

    const url = URL.createObjectURL(file);
    setImageUrl(url);

    return () => URL.revokeObjectURL(url);
  }, [file]);

  function handleFile(
    selectedFile: File,
    selectedSource: ImageSource
  ) {
    const supportedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!supportedTypes.includes(selectedFile.type)) {
      toast.error("Please use a JPG, PNG or WebP image.");
      return;
    }

    if (selectedFile.size === 0) {
      toast.error("The selected image is empty.");
      return;
    }

    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error("Receipt images must not exceed 10 MB.");
      return;
    }

    setError("");
    setExtraction(null);
    setFile(selectedFile);
    setSource(selectedSource);
    setStep("preview");
  }

  function resetScan() {
    setFile(null);
    setItems([]);
    setExtraction(null);
    setReceiptId("");
    setError("");
    setDetails({ ...initialDetails });
    setSource("camera");
    setStep("capture");
  }

  function handleExtraction() {
    if (!file || isBusy) {
      return;
    }

    setError("");
    setStep("processing");

    const formData = new FormData();
    formData.append("image", file);

    startExtraction(async () => {
      try {
        const result = await extractScannedReceipt(formData);

        if (!result.success || !result.extraction) {
          setError(result.message);
          setStep("preview");
          toast.error(result.message);
          return;
        }

        const data = result.extraction;

        setExtraction(data);

        setDetails((previous) => ({
          ...previous,

          merchant_name:
            data.merchant.name ?? "",

          receipt_date:
            data.transaction.date ?? "",

          currency_code:
            data.transaction.currency_code ?? "",

          payment_method:
            data.transaction.payment_method ?? "",

          subtotal:
            data.amounts.subtotal === null
              ? ""
              : String(data.amounts.subtotal),

          tax_amount:
            data.amounts.tax_amount === null
              ? ""
              : String(data.amounts.tax_amount),

          discount_amount:
            data.amounts.discount_amount === null
              ? ""
              : String(data.amounts.discount_amount),

          total_amount:
            data.amounts.total_amount === null
              ? ""
              : String(data.amounts.total_amount),

          notes: [
            previous.notes,
            data.merchant.branch
              ? `Branch: ${data.merchant.branch}`
              : "",
            data.merchant.address
              ? `Merchant address: ${data.merchant.address}`
              : "",
            data.merchant.receipt_number
              ? `Receipt number: ${data.merchant.receipt_number}`
              : "",
            data.transaction.time
              ? `Transaction time: ${data.transaction.time}`
              : "",
          ]
            .filter(Boolean)
            .join("\n"),
        }));

        setItems(
          data.items.map((item) => ({
            id: crypto.randomUUID(),
            item_name: item.item_name,
            quantity:
              item.quantity === null
                ? ""
                : String(item.quantity),
            unit_price:
              item.unit_price === null
                ? ""
                : String(item.unit_price),
            total_price:
              item.total_price === null
                ? ""
                : String(item.total_price),
          }))
        );

        setStep("review");

        toast.success("Receipt extracted successfully.");

        if (data.quality.warnings.length > 0) {
          toast.warning(
            "Some information needs manual verification."
          );
        }
      } catch (error) {
        console.error("Receipt extraction failed:", error);

        setError("Unable to analyze your receipt. Please try again.");
        setStep("preview");
        toast.error("Receipt extraction failed.");
      }
    });
  }

  function handleSave() {
    if (!file || isBusy) {
      toast.error("Receipt image is missing.");
      return;
    }

    const formData = new FormData();

    formData.append("image", file);
    formData.append("source", source);
    formData.append("details", JSON.stringify(details));
    formData.append("items", JSON.stringify(items));

    formData.append(
      "extractionMetadata",
      JSON.stringify(extraction?.quality ?? null)
    );

    startSaving(async () => {
      try {
        const result = await saveScannedReceipt(formData);

        if (!result.success) {
          setError(result.message);
          toast.error(result.message);
          return;
        }

        setError("");
        setReceiptId(result.receiptId ?? "");
        setStep("success");

        toast.success(result.message);
      } catch (error) {
        console.error("Receipt save failed:", error);

        setError("Unable to save your receipt. Please try again.");
        toast.error("Something went wrong while saving.");
      }
    });
  }

  return (
    <div className="space-y-6 sm:space-y-7">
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

      {step === "capture" && (
        <div className="grid items-start gap-5 xl:grid-cols-[1fr_320px]">
          <ScanCamera
            onCapture={(selectedFile) =>
              handleFile(selectedFile, "camera")
            }
          />

          <aside className="space-y-4">
            <div className="rounded-2xl border border-neutral-200 bg-white p-5">
              <h2 className="text-sm font-bold">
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
            </div>

            <ScanUpload
              onSelect={(selectedFile) =>
                handleFile(selectedFile, "upload")
              }
            />
          </aside>
        </div>
      )}

      {step === "preview" && imageUrl && (
        <div className="mx-auto max-w-2xl space-y-4">
          <button
            type="button"
            onClick={() => setStep("capture")}
            className="flex items-center gap-2 text-xs font-semibold text-neutral-500 transition hover:text-neutral-950"
          >
            <ArrowLeft size={15} />
            Back to scanner
          </button>

          <ScanPreview
            imageUrl={imageUrl}
            onRetake={() => {
              setFile(null);
              setExtraction(null);
              setStep("capture");
            }}
            onReplace={() => {
              setFile(null);
              setExtraction(null);
              setStep("capture");
            }}
            onContinue={handleExtraction}
          />

          <div className="flex items-center justify-center gap-2 text-[11px] text-neutral-400">
            <Sparkles size={14} />
            Powered by Gemini AI receipt extraction
          </div>
        </div>
      )}

      {step === "processing" && (
        <div className="mx-auto flex min-h-[380px] max-w-lg flex-col items-center justify-center rounded-3xl border border-neutral-200 bg-white p-8 text-center shadow-sm">
          <span className="flex size-16 items-center justify-center rounded-2xl bg-neutral-950 text-white shadow-lg">
            <Sparkles size={27} className="animate-pulse" />
          </span>

          <h2 className="mt-6 text-lg font-bold">
            Analyzing your receipt
          </h2>

          <p className="mt-2 max-w-xs text-xs leading-6 text-neutral-500">
            Gemini is identifying your merchant, transaction
            information, purchased items and financial amounts.
          </p>

          <div className="mt-7 h-1.5 w-full max-w-[220px] overflow-hidden rounded-full bg-neutral-100">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-neutral-950" />
          </div>

          <p className="mt-4 text-[10px] text-neutral-400">
            Please keep this page open while processing.
          </p>
        </div>
      )}

      {step === "review" && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setStep("preview")}
            className="flex items-center gap-2 text-xs font-semibold text-neutral-500 transition hover:text-neutral-950"
          >
            <ArrowLeft size={15} />
            Back to preview
          </button>

          {extraction && (
            <div className="rounded-2xl border border-neutral-200 bg-white p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="flex items-center gap-2 text-xs font-bold">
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
                  className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-neutral-200 px-3 text-[11px] font-semibold transition hover:bg-neutral-50 disabled:opacity-40"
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

          <div className="grid items-start gap-5 xl:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-100 p-3">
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
