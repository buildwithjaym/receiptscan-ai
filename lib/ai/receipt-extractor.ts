
import "server-only";

import { analyzeReceiptImage } from "./gemini";
import type { ReceiptExtraction } from "./receipt-schema";

export type { ReceiptExtraction } from "./receipt-schema";

const SUPPORTED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export async function extractReceipt(
  buffer: Buffer,
  mimeType: string
): Promise<ReceiptExtraction> {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error("The receipt image is empty or invalid.");
  }

  if (!SUPPORTED_MIME_TYPES.has(mimeType)) {
    throw new Error(`Unsupported image format: ${mimeType}`);
  }

  if (buffer.length > 10 * 1024 * 1024) {
    throw new Error("The receipt image exceeds the 10 MB limit.");
  }

  return analyzeReceiptImage(buffer, mimeType);
}
