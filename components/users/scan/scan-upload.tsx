
"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, FileImage } from "lucide-react";

type ScanUploadProps = {
  onSelect: (file: File) => void;
  disabled?: boolean;
  autoOpen?: boolean;
};

const MAX_FILE_SIZE = 10 * 1024 * 1024;

export default function ScanUpload({
  onSelect,
  disabled = false,
  autoOpen = false,
}: ScanUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const autoOpenAttemptedRef = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!autoOpen) return;

    const timeout = window.setTimeout(() => {
      if (autoOpenAttemptedRef.current) {
        return;
      }

      autoOpenAttemptedRef.current = true;

      try {
        inputRef.current?.click();
      } catch {
        // Browsers may block a picker that is not opened by a
        // direct user gesture. The upload button remains available.
      }
    }, 250);

    return () => window.clearTimeout(timeout);
  }, [autoOpen]);

  function handleFile(file?: File) {
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please upload a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      setError("Image must not exceed 10 MB.");
      return;
    }

    setError("");
    onSelect(file);
  }

  return (
    <div className="w-full">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        disabled={disabled}
        onChange={(event) => {
          handleFile(event.target.files?.[0]);
          event.currentTarget.value = "";
        }}
      />

      <button
        type="button"
        disabled={disabled}
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!disabled) handleFile(event.dataTransfer.files?.[0]);
        }}
        className={`group flex min-h-[125px] w-full flex-col items-center justify-center rounded-2xl border border-dashed p-5 text-center transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-50 ${
          dragging
            ? "border-neutral-950 bg-neutral-100"
            : "border-neutral-300 bg-neutral-50/70 hover:border-neutral-500 hover:bg-neutral-100"
        }`}
      >
        <span className="flex size-11 items-center justify-center rounded-xl border border-neutral-200 bg-white shadow-sm transition group-hover:scale-105">
          {dragging ? (
            <FileImage size={20} />
          ) : (
            <ImagePlus size={20} />
          )}
        </span>

        <span className="mt-3 text-xs font-bold text-neutral-900">
          {dragging ? "Drop your receipt here" : "Upload a receipt"}
        </span>

        <span className="mt-1 text-[10px] text-neutral-500">
          Browse files or drag and drop
        </span>

        <span className="mt-2 text-[9px] text-neutral-400">
          JPG, PNG, WebP · Maximum 10 MB
        </span>
      </button>

      {error && (
        <p role="alert" className="mt-2 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}
