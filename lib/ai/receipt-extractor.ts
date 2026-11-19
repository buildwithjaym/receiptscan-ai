
import "server-only";

import { analyzeReceiptImage } from "./gemini";
import type { ReceiptExtraction } from "./receipt-schema";

export type { ReceiptExtraction } from "./receipt-schema";

export async function extractReceipt(
  buffer: Buffer,
  mimeType: string
): Promise<ReceiptExtraction> {
  return analyzeReceiptImage(buffer, mimeType);
}
